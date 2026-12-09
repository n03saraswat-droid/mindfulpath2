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

    // Check cache first
    const { data: cached } = await supabase
      .from('mood_insights_cache')
      .select('insights, expires_at')
      .eq('user_id', user.id)
      .maybeSingle();

    if (cached && new Date(cached.expires_at) > new Date()) {
      return new Response(JSON.stringify({ insights: cached.insights, cached: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Fetch data for analysis
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const [
      { data: moods },
      { data: gratitude },
      { data: meditation },
      { data: courses },
      { data: sleep }
    ] = await Promise.all([
      supabase.from('mood_entries').select('mood, logged_at, note').eq('user_id', user.id).gte('logged_at', thirtyDaysAgo).order('logged_at'),
      supabase.from('gratitude_entries').select('logged_at').eq('user_id', user.id).gte('logged_at', thirtyDaysAgo),
      supabase.from('course_progress').select('completed_at, course_id').eq('user_id', user.id).gte('completed_at', thirtyDaysAgo + 'T00:00:00Z'),
      supabase.from('course_progress').select('course_id').eq('user_id', user.id),
      supabase.from('user_xp').select('streak_days').eq('user_id', user.id).maybeSingle()
    ]);

    if (!moods || moods.length === 0) {
      return new Response(JSON.stringify({ insights: null, message: 'Not enough data yet. Log moods for a few days!' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Mood value mapping
    const moodValues: Record<string, number> = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };
    const moodLabels: Record<string, string> = { great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', struggling: 'Struggling' };

    // Calculate averages
    const avgMood = moods.reduce((sum, m) => sum + moodValues[m.mood], 0) / moods.length;
    
    // Gratitude correlation
    const gratitudeDates = new Set(gratitude?.map(g => g.logged_at) || []);
    const moodsWithGratitude = moods.filter(m => gratitudeDates.has(m.logged_at));
    const moodsWithoutGratitude = moods.filter(m => !gratitudeDates.has(m.logged_at));
    
    const avgWithGratitude = moodsWithGratitude.length > 0 
      ? moodsWithGratitude.reduce((sum, m) => sum + moodValues[m.mood], 0) / moodsWithGratitude.length 
      : 0;
    const avgWithoutGratitude = moodsWithoutGratitude.length > 0
      ? moodsWithoutGratitude.reduce((sum, m) => sum + moodValues[m.mood], 0) / moodsWithoutGratitude.length
      : 0;

    // Day of week patterns
    const dayOfWeekMoods: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    moods.forEach(m => {
      const day = new Date(m.logged_at).getDay();
      dayOfWeekMoods[day].push(moodValues[m.mood]);
    });
    
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayAverages = Object.entries(dayOfWeekMoods)
      .filter(([, vals]) => vals.length > 0)
      .map(([day, vals]) => ({ day: dayNames[parseInt(day)], avg: vals.reduce((a, b) => a + b, 0) / vals.length, count: vals.length }))
      .sort((a, b) => b.avg - a.avg);

    // Best/worst days
    const bestDay = moods.reduce((best, curr) => moodValues[curr.mood] > moodValues[best.mood] ? curr : best);
    const worstDay = moods.reduce((worst, curr) => moodValues[curr.mood] < moodValues[worst.mood] ? curr : worst);

    // Mood distribution
    const distribution = Object.entries(moodValues).map(([mood, value]) => ({
      mood, label: moodLabels[mood], value,
      count: moods.filter(m => m.mood === mood).length,
      percentage: Math.round((moods.filter(m => m.mood === mood).length / moods.length) * 100)
    }));

    // Streak analysis
    const streakDays = sleep?.streak_days || 0;

    // Generate insights
    const insights = {
      summary: {
        avgMood: Math.round(avgMood * 10) / 10,
        totalEntries: moods.length,
        dateRange: { start: moods[0]?.logged_at, end: moods[moods.length - 1]?.logged_at },
        currentStreak: streakDays
      },
      correlations: {
        gratitude: {
          boost: Math.round((avgWithGratitude - avgWithoutGratitude) * 10) / 10,
          withGratitude: Math.round(avgWithGratitude * 10) / 10,
          withoutGratitude: Math.round(avgWithoutGratitude * 10) / 10,
          insight: avgWithGratitude > avgWithoutGratitude && moodsWithGratitude.length > 2
            ? `Your mood averages ${(avgWithGratitude - avgWithoutGratitude).toFixed(1)} points higher on days you practice gratitude! 📈`
            : moodsWithGratitude.length > 2
              ? 'Gratitude days show similar mood levels. Keep practicing!'
              : 'Not enough gratitude entries yet to compare.'
        },
        meditation: {
          // Could add meditation session correlation if we track meditation sessions
          insight: 'Add meditation tracking to see correlations!'
        }
      },
      patterns: {
        bestDay: { day: dayAverages[0]?.day, avg: dayAverages[0]?.avg },
        worstDay: { day: dayAverages[dayAverages.length - 1]?.day, avg: dayAverages[dayAverages.length - 1]?.avg },
        bestMoodDay: { date: bestDay.logged_at, mood: moodLabels[bestDay.mood], value: moodValues[bestDay.mood] },
        worstMoodDay: { date: worstDay.logged_at, mood: moodLabels[worstDay.mood], value: moodValues[worstDay.mood] },
        dayAverages
      },
      distribution,
      recommendations: [] as string[]
    };

    // Add recommendations
    if (insights.correlations.gratitude.boost > 0.3) {
      insights.recommendations.push('🌟 Gratitude strongly boosts your mood — try daily practice!');
    }
    if (moods.filter(m => m.mood === 'struggling' || m.mood === 'low').length / moods.length > 0.3) {
      insights.recommendations.push('💙 Consider the "Managing Difficult Emotions" course for support.');
    }
    if (streakDays < 7) {
      insights.recommendations.push('🔥 Build a 7-day streak to unlock the "Consistency Champion" badge!');
    }
    if (moods.length < 14) {
      insights.recommendations.push('📊 Log moods for 2 weeks to unlock deeper pattern analysis.');
    }

    // Cache for 6 hours
    const expiresAt = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();
    await supabase.from('mood_insights_cache').upsert({
      user_id: user.id,
      insights,
      expires_at: expiresAt
    }, { onConflict: 'user_id' });

    return new Response(JSON.stringify({ insights, cached: false }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error('analyze-moods error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});