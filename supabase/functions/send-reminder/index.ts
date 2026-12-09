import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// This function is designed to be called by pg_cron every hour
// It checks for users who should receive reminders based on their preferences

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Service role for admin access
    );

    const now = new Date();
    const currentHour = now.getUTCHours();
    const currentMinute = now.getUTCMinutes();
    const currentTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    const currentDay = now.getUTCDay(); // 0 = Sunday

    // Get all users with notification preferences enabled
    const { data: preferences, error } = await supabase
      .from('notification_preferences')
      .select('user_id, mood_reminder, mood_reminder_time, gratitude_reminder, gratitude_reminder_time, streak_reminder, course_reminder, course_reminder_time, weekly_report, weekly_report_day, push_enabled, timezone')
      .eq('push_enabled', true);

    if (error) throw error;

    let sentCount = 0;
    let failedCount = 0;

    for (const pref of preferences || []) {
      try {
        // Convert user's timezone
        const userTime = new Date(now.toLocaleString('en-US', { timeZone: pref.timezone || 'UTC' }));
        const userHour = userTime.getHours();
        const userMinute = userTime.getMinutes();
        const userTimeStr = `${userHour.toString().padStart(2, '0')}:${userMinute.toString().padStart(2, '0')}`;
        const userDay = userTime.getDay();

        const notifications: Array<{ type: string; title: string; body: string; data?: any }> = [];

        // Mood reminder
        if (pref.mood_reminder && pref.mood_reminder_time === userTimeStr) {
          // Check if mood already logged today
          const today = userTime.toISOString().split('T')[0];
          const { data: moodToday } = await supabase
            .from('mood_entries')
            .select('id')
            .eq('user_id', pref.user_id)
            .eq('logged_at', today)
            .maybeSingle();

          if (!moodToday) {
            notifications.push({
              type: 'mood_reminder',
              title: 'How are you feeling? 🌿',
              body: 'Take a moment to check in with yourself. Your mood matters.',
              data: { section: 'mood' },
            });
          }
        }

        // Gratitude reminder
        if (pref.gratitude_reminder && pref.gratitude_reminder_time === userTimeStr) {
          const today = userTime.toISOString().split('T')[0];
          const { data: gratitudeToday } = await supabase
            .from('gratitude_entries')
            .select('id')
            .eq('user_id', pref.user_id)
            .eq('logged_at', today)
            .maybeSingle();

          if (!gratitudeToday) {
            notifications.push({
              type: 'gratitude_reminder',
              title: 'What went well today? ✨',
              body: 'Even small moments count. Write one thing you\'re grateful for.',
              data: { section: 'gratitude' },
            });
          }
        }

        // Streak reminder (if streak > 0 and no activity today)
        if (pref.streak_reminder) {
          const { data: xp } = await supabase
            .from('user_xp')
            .select('streak_days, last_activity_date')
            .eq('user_id', pref.user_id)
            .maybeSingle();

          const today = userTime.toISOString().split('T')[0];
          if (xp && xp.streak_days > 0 && xp.last_activity_date !== today) {
            // Check if any activity today
            const [{ data: mood }, { data: gratitude }] = await Promise.all([
              supabase.from('mood_entries').select('id').eq('user_id', pref.user_id).eq('logged_at', today).maybeSingle(),
              supabase.from('gratitude_entries').select('id').eq('user_id', pref.user_id).eq('logged_at', today).maybeSingle(),
            ]);

            if (!mood && !gratitude) {
              notifications.push({
                type: 'streak_reminder',
                title: `🔥 ${xp.streak_days}-day streak!`,
                body: 'Don\'t let it break. Log your mood or gratitude to keep it going.',
                data: { section: 'mood' },
              });
            }
          }
        }

        // Course reminder
        if (pref.course_reminder && pref.course_reminder_time === userTimeStr) {
          const { data: inProgress } = await supabase
            .from('course_progress')
            .select('course_id')
            .eq('user_id', pref.user_id)
            .gte('completed_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
            .limit(1);

          if (inProgress && inProgress.length > 0) {
            notifications.push({
              type: 'course_reminder',
              title: 'Ready for your next lesson? 📚',
              body: 'Your course is waiting. Just 10 minutes can make a difference.',
              data: { section: 'courses' },
            });
          }
        }

        // Weekly report
        if (pref.weekly_report && pref.weekly_report_day === userDay && userTimeStr === '09:00') {
          notifications.push({
            type: 'weekly_report',
            title: 'Your Weekly Wellness Report 📊',
            body: 'See your mood trends, streak progress, and insights from this week.',
            data: { section: 'dashboard', report: true },
          });
        }

        // Send notifications (in production: use push service like Expo, Firebase, OneSignal)
        for (const notif of notifications) {
          try {
            // Log notification for in-app display
            await supabase.from('notifications').insert({
              user_id: pref.user_id,
              type: notif.type,
              title: notif.title,
              body: notif.body,
              data: notif.data,
              read: false,
            });

            // TODO: Send actual push notification via Expo/Firebase/OneSignal
            // await sendPushNotification(pref.user_id, notif.title, notif.body, notif.data);

            sentCount++;
          } catch (e) {
            console.error('Failed to send notification:', e);
            failedCount++;
          }
        }

      } catch (e) {
        console.error(`Error processing user ${pref.user_id}:`, e);
        failedCount++;
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      sentCount, 
      failedCount,
      timestamp: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error('send-reminder error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});