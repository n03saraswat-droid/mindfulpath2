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
    const action = body.action; // 'check' | 'use' | 'earn'

    if (action === 'check') {
      const { data: xp } = await supabase
        .from('user_xp')
        .select('streak_freezes, streak_days, last_freeze_used')
        .eq('user_id', user.id)
        .maybeSingle();

      return new Response(JSON.stringify({ 
        freezes: xp?.streak_freezes || 0,
        streak: xp?.streak_days || 0,
        lastUsed: xp?.last_freeze_used
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (action === 'use') {
      // Check if streak would break today (no gratitude entry today)
      const today = new Date().toISOString().split('T')[0];
      const { data: gratitudeToday } = await supabase
        .from('gratitude_entries')
        .select('id')
        .eq('user_id', user.id)
        .eq('logged_at', today)
        .maybeSingle();

      if (gratitudeToday) {
        return new Response(JSON.stringify({ 
          success: false, 
          message: 'You already logged gratitude today — streak is safe!' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Use RPC to atomically use freeze
      const { data, error } = await supabase.rpc('use_streak_freeze', { _user_id: user.id });
      if (error) throw error;

      return new Response(JSON.stringify({ 
        success: data, 
        message: data ? 'Streak freeze used! Your streak is protected for today. ❄️' : 'No freezes available.'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (action === 'earn') {
      // Earn a freeze (e.g., for 14-day streak, or XP purchase)
      const { data: xp } = await supabase
        .from('user_xp')
        .select('streak_freezes, total_freezes_earned, streak_days')
        .eq('user_id', user.id)
        .maybeSingle();

      const currentFreezes = xp?.streak_freezes || 0;
      const totalEarned = xp?.total_freezes_earned || 0;
      const streak = xp?.streak_days || 0;

      // Award freezes at milestones
      let newFreezes = 0;
      if (streak >= 14 && totalEarned < 1) newFreezes = 1; // First at 14 days
      else if (streak >= 30 && totalEarned < 2) newFreezes = 1; // Second at 30 days
      else if (streak >= 60 && totalEarned < 3) newFreezes = 1; // Third at 60 days
      else if (streak >= 100 && totalEarned < 4) newFreezes = 1; // Fourth at 100 days

      if (newFreezes > 0) {
        await supabase.from('user_xp').update({
          streak_freezes: currentFreezes + newFreezes,
          total_freezes_earned: totalEarned + newFreezes
        }).eq('user_id', user.id);

        return new Response(JSON.stringify({ 
          success: true, 
          earned: newFreezes,
          total: currentFreezes + newFreezes,
          message: `🎉 You earned ${newFreezes} streak freeze${newFreezes > 1 ? 's' : ''}!`
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ 
        success: false, 
        message: 'No new freezes earned yet. Keep building your streak!' 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error('streak-freeze error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});