import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action; // 'get-preferences', 'update-preferences', 'find-matches', 'accept-match', 'decline-match', 'get-my-matches'

    // Get or create preferences
    if (action === 'get-preferences' || action === 'update-preferences') {
      if (action === 'update-preferences') {
        const updates = {
          timezone: body.timezone,
          preferred_checkin_time: body.preferred_checkin_time,
          goals: body.goals || [],
          interests: body.interests || [],
          communication_style: body.communication_style || 'both',
          looking_for: body.looking_for || 'any',
          is_active: body.is_active ?? true,
          updated_at: new Date().toISOString(),
        };

        const { data, error } = await supabase
          .from('buddy_preferences')
          .upsert({ user_id: user.id, ...updates }, { onConflict: 'user_id' })
          .select()
          .single();

        if (error) throw error;
        return new Response(JSON.stringify({ preferences: data }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const { data, error } = await supabase
        .from('buddy_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      // Return defaults if not set
      return new Response(JSON.stringify({ 
        preferences: data || {
          user_id: user.id,
          timezone: 'UTC',
          preferred_checkin_time: '20:00',
          goals: [],
          interests: [],
          communication_style: 'both',
          looking_for: 'any',
          is_active: true,
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Find potential matches
    if (action === 'find-matches') {
      // Get current user's preferences
      const { data: myPrefs } = await supabase
        .from('buddy_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!myPrefs || !myPrefs.is_active) {
        return new Response(JSON.stringify({ matches: [], message: 'Please set up your buddy preferences first' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Get existing matches to exclude
      const { data: existingMatches } = await supabase
        .from('buddy_matches')
        .select('user1_id, user2_id')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      const excludedIds = new Set([user.id]);
      existingMatches?.forEach(m => {
        excludedIds.add(m.user1_id);
        excludedIds.add(m.user2_id);
      });

      // Find compatible users
      const { data: candidates } = await supabase
        .from('buddy_preferences')
        .select('user_id, timezone, goals, interests, communication_style, looking_for')
        .eq('is_active', true)
        .not('user_id', 'in', `(${Array.from(excludedIds).join(',')})`)
        .limit(50);

      if (!candidates || candidates.length === 0) {
        return new Response(JSON.stringify({ matches: [], message: 'No compatible buddies found yet. Check back later!' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Score candidates
      const scored = candidates.map(candidate => {
        let score = 0;
        const reasons: string[] = [];

        // Timezone compatibility (within 3 hours)
        const myTz = parseInt(myPrefs.timezone?.replace('UTC', '') || '0');
        const theirTz = parseInt(candidate.timezone?.replace('UTC', '') || '0');
        const tzDiff = Math.abs(myTz - theirTz);
        if (tzDiff <= 3) {
          score += 30;
          reasons.push(`Similar timezone (${tzDiff}h difference)`);
        } else if (tzDiff <= 6) {
          score += 15;
          reasons.push(`Manageable timezone difference (${tzDiff}h)`);
        }

        // Shared goals
        const sharedGoals = myPrefs.goals?.filter(g => candidate.goals?.includes(g)) || [];
        if (sharedGoals.length > 0) {
          score += sharedGoals.length * 15;
          reasons.push(`Shared goals: ${sharedGoals.join(', ')}`);
        }

        // Shared interests
        const sharedInterests = myPrefs.interests?.filter(i => candidate.interests?.includes(i)) || [];
        if (sharedInterests.length > 0) {
          score += sharedInterests.length * 10;
          reasons.push(`Common interests: ${sharedInterests.join(', ')}`);
        }

        // Communication style match
        if (myPrefs.communication_style === candidate.communication_style || 
            myPrefs.communication_style === 'both' || 
            candidate.communication_style === 'both') {
          score += 10;
          reasons.push('Compatible communication style');
        }

        // Looking for compatibility
        if (myPrefs.looking_for === candidate.looking_for || 
            myPrefs.looking_for === 'any' || 
            candidate.looking_for === 'any') {
          score += 10;
          reasons.push('Aligned expectations');
        }

        return { candidate, score, reasons };
      });

      // Sort by score, take top 5
      const topMatches = scored
        .filter(s => s.score > 20)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      // Create match records
      const createdMatches = [];
      for (const match of topMatches) {
        const { data, error } = await supabase
          .from('buddy_matches')
          .insert({
            user1_id: user.id,
            user2_id: match.candidate.user_id,
            status: 'pending',
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          })
          .select()
          .single();

        if (!error && data) {
          createdMatches.push({
            ...data,
            matchScore: match.score,
            matchReasons: match.reasons,
            buddy: match.candidate,
          });
        }
      }

      return new Response(JSON.stringify({ matches: createdMatches }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get my matches
    if (action === 'get-my-matches') {
      const { data, error } = await supabase
        .from('buddy_matches')
        .select(`
          *,
          user1:profiles!buddy_matches_user1_id_fkey(display_name, email),
          user2:profiles!buddy_matches_user2_id_fkey(display_name, email)
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Response(JSON.stringify({ matches: data || [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Accept match
    if (action === 'accept-match') {
      const matchId = body.matchId;
      if (!matchId) {
        return new Response(JSON.stringify({ error: 'matchId required' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const { data, error } = await supabase
        .from('buddy_matches')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('id', matchId)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .select()
        .single();

      if (error) throw error;
      if (!data) {
        return new Response(JSON.stringify({ error: 'Match not found or unauthorized' }), {
          status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ match: data, message: 'Match accepted! 🎉' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Decline match
    if (action === 'decline-match') {
      const matchId = body.matchId;
      if (!matchId) {
        return new Response(JSON.stringify({ error: 'matchId required' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const { error } = await supabase
        .from('buddy_matches')
        .update({ status: 'declined' })
        .eq('id', matchId)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      if (error) throw error;

      return new Response(JSON.stringify({ success: true, message: 'Match declined' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error('buddy-matching error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});