import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple PDF generation using PDFKit-like approach (returns base64)
function generatePDFBase64(content: string): string {
  // Minimal PDF structure - in production use a proper PDF library
  const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length ${content.length} >>
stream
${content}
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f
0000000010 00000 n
0000000060 00000 n
0000000117 00000 n
0000000250 00000 n
0000000360 00000 n
trailer
<< /Size 6 /Root 1 0 R >>
startxref
450
%%EOF`;
  return btoa(pdfContent);
}

function escapePDFText(text: string): string {
  return text.replace(/[\\()]/g, '\\$&');
}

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
    const weekOffset = body.weekOffset || 0; // 0 = this week, 1 = last week, etc.

    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() - (weekOffset * 7));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekStartStr = weekStart.toISOString().split('T')[0];
    const weekEndStr = weekEnd.toISOString().split('T')[0];

    // Fetch all data for the week
    const [
      { data: moods },
      { data: gratitude },
      { data: courses },
      { data: meditation },
      { data: xp },
      { data: profile }
    ] = await Promise.all([
      supabase.from('mood_entries').select('mood, logged_at, note').eq('user_id', user.id).gte('logged_at', weekStartStr).lte('logged_at', weekEndStr).order('logged_at'),
      supabase.from('gratitude_entries').select('entry_text, logged_at').eq('user_id', user.id).gte('logged_at', weekStartStr).lte('logged_at', weekEndStr).order('logged_at'),
      supabase.from('course_progress').select('course_id, lesson_id, completed_at').eq('user_id', user.id).gte('completed_at', weekStartStr + 'T00:00:00Z').lte('completed_at', weekEndStr + 'T23:59:59Z'),
      supabase.from('course_progress').select('course_id, lesson_id, completed_at').eq('user_id', user.id).gte('completed_at', weekStartStr + 'T00:00:00Z').lte('completed_at', weekEndStr + 'T23:59:59Z').ilike('course_id', '%meditat%'),
      supabase.from('user_xp').select('xp_total, level, streak_days, longest_streak').eq('user_id', user.id).maybeSingle(),
      supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle()
    ]);

    const moodValues: Record<string, number> = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };
    const moodLabels: Record<string, string> = { great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', struggling: 'Struggling' };

    const avgMood = moods && moods.length > 0
      ? moods.reduce((sum, m) => sum + (moodValues[m.mood] || 3), 0) / moods.length
      : 0;

    const moodDistribution = Object.keys(moodValues).reduce((acc, mood) => {
      acc[mood] = moods?.filter(m => m.mood === mood).length || 0;
      return acc;
    }, {} as Record<string, number>);

    const uniqueCourses = new Set(courses?.map(c => c.course_id) || []);
    const totalLessons = courses?.length || 0;

    // Generate report content
    const displayName = profile?.display_name || 'Friend';
    const weekLabel = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    let pdfText = `BT /F1 14 Tf 50 720 Td (Mindful Path - Weekly Wellness Report) Tj ET
BT /F1 12 Tf 50 700 Td (${escapePDFText(displayName)}'s Week: ${escapePDFText(weekLabel)}) Tj ET
BT /F1 12 Tf 50 680 Td (Generated: ${escapePDFText(new Date().toLocaleDateString())}) Tj ET

BT /F1 12 Tf 50 650 Td (MOOD SUMMARY) Tj ET
BT /F1 10 Tf 50 630 Td (Total Entries: ${moods?.length || 0}) Tj ET
BT /F1 10 Tf 50 615 Td (Average Mood: ${avgMood.toFixed(1)}/5.0) Tj ET
BT /F1 10 Tf 50 600 Td (Mood Distribution:) Tj ET`;

    let y = 585;
    Object.entries(moodDistribution).forEach(([mood, count]) => {
      pdfText += `
BT /F1 10 Tf 70 ${y} Td (  ${escapePDFText(moodLabels[mood])}: ${count}) Tj ET`;
      y -= 15;
    });

    y -= 10;
    pdfText += `
BT /F1 12 Tf 50 ${y} Td (GRATITUDE PRACTICE) Tj ET`;
    y -= 20;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Total Entries: ${gratitude?.length || 0}) Tj ET`;
    y -= 15;
    if (gratitude && gratitude.length > 0) {
      gratitude.slice(0, 3).forEach((g, i) => {
        pdfText += `
BT /F1 10 Tf 70 ${y} Td (${i + 1}. ${escapePDFText(g.entry_text.substring(0, 80))}${g.entry_text.length > 80 ? '...' : ''}) Tj ET`;
        y -= 15;
      });
    }

    y -= 10;
    pdfText += `
BT /F1 12 Tf 50 ${y} Td (LEARNING PROGRESS) Tj ET`;
    y -= 20;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Courses Active: ${uniqueCourses.size}) Tj ET`;
    y -= 15;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Lessons Completed: ${totalLessons}) Tj ET`;

    y -= 10;
    pdfText += `
BT /F1 12 Tf 50 ${y} Td (XP & STREAKS) Tj ET`;
    y -= 20;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Current Level: ${xp?.level || 1}) Tj ET`;
    y -= 15;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Total XP: ${xp?.xp_total || 0}) Tj ET`;
    y -= 15;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Current Streak: ${xp?.streak_days || 0} days) Tj ET`;
    y -= 15;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Longest Streak: ${xp?.longest_streak || 0} days) Tj ET`;

    y -= 20;
    pdfText += `
BT /F1 10 Tf 50 ${y} Td (Keep growing. Every small step matters.) Tj ET`;

    const pdfBase64 = generatePDFBase64(pdfText);
    const filename = `mindful-path-weekly-report-${weekStartStr}.pdf`;

    // In production, upload to Supabase Storage and return signed URL
    // For now return base64
    return new Response(JSON.stringify({ 
      pdfBase64, 
      filename,
      weekStart: weekStartStr,
      weekEnd: weekEndStr,
      stats: {
        moodEntries: moods?.length || 0,
        avgMood: Math.round(avgMood * 10) / 10,
        gratitudeEntries: gratitude?.length || 0,
        lessonsCompleted: totalLessons,
        xpEarned: xp?.xp_total || 0,
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error('generate-report error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});