import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const systemPrompt = `You are a compassionate journaling coach for Mindful Path.
Generate 3 personalized journaling prompts based on the user's recent mood patterns, gratitude themes, and wellness goals.

Guidelines:
- Warm, encouraging tone — like a thoughtful friend
- Specific and actionable — not generic
- Tie to their actual data (mood trends, gratitude entries, goals)
- Vary the type: reflection, gratitude, intention-setting, emotional processing
- Keep each prompt to 1-2 sentences
- Include a "why this helps" note for each`;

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

    // Check cache first
    const { data: cached } = await supabase
      .from('journal_prompts_cache')
      .select('prompts, generated_at')
      .eq('user_id', user.id)
      .maybeSingle();

    if (cached && new Date(cached.generated_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)) {
      return new Response(JSON.stringify({ prompts: cached.prompts, cached: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Fetch user context
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const [
      { data: moods },
      { data: gratitude },
      { data: prefs },
      { data: xp }
    ] = await Promise.all([
      supabase.from('mood_entries').select('mood, logged_at, note').eq('user_id', user.id).gte('logged_at', sevenDaysAgo).order('logged_at'),
      supabase.from('gratitude_entries').select('entry_text, logged_at').eq('user_id', user.id).gte('logged_at', sevenDaysAgo).order('logged_at', { ascending: false }).limit(10),
      supabase.from('user_preferences').select('goals, interests, biggest_challenge, typical_mood').eq('user_id', user.id).maybeSingle(),
      supabase.from('user_xp').select('streak_days, level').eq('user_id', user.id).maybeSingle()
    ]);

    const moodValues: Record<string, number> = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };
    const moodLabels: Record<string, string> = { great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', struggling: 'Struggling' };

    const avgMood = moods && moods.length > 0
      ? moods.reduce((sum, m) => sum + (moodValues[m.mood] || 3), 0) / moods.length
      : 3;

    const recentGratitudeThemes = gratitude?.map(g => g.entry_text).slice(0, 5) || [];
    const moodTrend = moods && moods.length >= 2
      ? (moodValues[moods[moods.length - 1].mood] - moodValues[moods[0].mood])
      : 0;

    const userContext = {
      avgMood: Math.round(avgMood * 10) / 10,
      moodTrend: moodTrend > 0 ? 'improving' : moodTrend < 0 ? 'declining' : 'stable',
      recentMoods: moods?.slice(-3).map(m => moodLabels[m.mood]) || [],
      gratitudeThemes: recentGratitudeThemes,
      goals: prefs?.goals || [],
      interests: prefs?.interests || [],
      biggestChallenge: prefs?.biggest_challenge || 'general wellness',
      typicalMood: prefs?.typical_mood || 'okay',
      streakDays: xp?.streak_days || 0,
      level: xp?.level || 1,
    };

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Generate 3 personalized journaling prompts for this user context:\n\n${JSON.stringify(userContext, null, 2)}\n\nReturn as JSON array with objects: { "prompt": "...", "type": "reflection|gratitude|intention|processing", "why": "..." }`
          },
        ],
        temperature: 0.8,
      }),
    });

    if (!aiResp.ok) {
      const err = await aiResp.text();
      console.error("AI error:", aiResp.status, err);
      // Fallback prompts
      const fallbackPrompts = [
        { prompt: `What's one small thing that went well today, and why did it matter to you?`, type: "gratitude", why: "Shifts focus to positive moments, boosting dopamine" },
        { prompt: `If your current mood could speak, what would it say it needs right now?`, type: "processing", why: "Externalizes emotions, reducing their intensity" },
        { prompt: `What's one tiny step you could take tomorrow toward ${userContext.biggestChallenge}?`, type: "intention", why: "Micro-commitments build momentum without overwhelm" },
      ];
      return new Response(JSON.stringify({ prompts: fallbackPrompts, cached: false }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const aiJson = await aiResp.json();
    const content = aiJson.choices?.[0]?.message?.content || '[]';
    
    let prompts;
    try {
      prompts = JSON.parse(content);
    } catch {
      prompts = [
        { prompt: `What's one small thing that went well today, and why did it matter to you?`, type: "gratitude", why: "Shifts focus to positive moments, boosting dopamine" },
        { prompt: `If your current mood could speak, what would it say it needs right now?`, type: "processing", why: "Externalizes emotions, reducing their intensity" },
        { prompt: `What's one tiny step you could take tomorrow toward ${userContext.biggestChallenge}?`, type: "intention", why: "Micro-commitments build momentum without overwhelm" },
      ];
    }

    // Cache for 24 hours
    await supabase.from('journal_prompts_cache').upsert({
      user_id: user.id,
      prompts,
      generated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });

    return new Response(JSON.stringify({ prompts, cached: false }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error('generate-journal-prompt error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});