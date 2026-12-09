import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const EXPORT_TABLES = [
  'profiles',
  'user_preferences',
  'mood_entries',
  'gratitude_entries',
  'course_progress',
  'resource_bookmarks',
  'user_xp',
  'xp_events',
  'user_badges',
  'chat_conversations',
  'chat_messages',
  'community_posts',
  'community_comments',
  'post_likes',
  'circle_members',
  'circle_posts',
  'circle_comments',
  'buddy_preferences',
  'buddy_matches',
  'notification_preferences',
  'data_export_requests',
  'crisis_detections',
  'mood_insights_cache',
  'journal_prompts_cache',
  'user_recommendations',
  'recommendation_feedback',
];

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
    const format = body.format || 'json'; // 'json' or 'csv'
    const tables = body.tables || EXPORT_TABLES;

    // Create export request record
    const { data: exportRequest, error: exportError } = await supabase
      .from('data_export_requests')
      .insert({
        user_id: user.id,
        format,
        status: 'processing',
      })
      .select('id')
      .single();

    if (exportError) throw exportError;

    try {
      const exportData: Record<string, any[]> = {};
      let totalRows = 0;

      // Fetch data from each table
      for (const table of tables) {
        try {
          const { data, error } = await supabase
            .from(table)
            .select('*')
            .eq('user_id', user.id);

          if (error) {
            console.warn(`Export warning for ${table}:`, error.message);
            continue;
          }

          if (data && data.length > 0) {
            exportData[table] = data;
            totalRows += data.length;
          }
        } catch (e) {
          console.warn(`Export error for ${table}:`, e);
        }
      }

      // Also get auth user info (non-sensitive)
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        exportData['auth_user'] = [{
          id: authData.user.id,
          email: authData.user.email,
          created_at: authData.user.created_at,
          last_sign_in_at: authData.user.last_sign_in_at,
          email_confirmed_at: authData.user.email_confirmed_at,
        }];
      }

      let output: string;
      let mimeType: string;
      let filename: string;

      if (format === 'csv') {
        // Convert to CSV (simplified - each table as separate section)
        const csvParts: string[] = [];
        csvParts.push('# Mindful Path Data Export');
        csvParts.push(`# User: ${user.id}`);
        csvParts.push(`# Generated: ${new Date().toISOString()}`);
        csvParts.push(`# Tables: ${Object.keys(exportData).join(', ')}`);
        csvParts.push(`# Total Rows: ${totalRows}`);
        csvParts.push('');

        for (const [table, rows] of Object.entries(exportData)) {
          if (!rows.length) continue;
          csvParts.push(`--- TABLE: ${table} ---`);
          const headers = Object.keys(rows[0]);
          csvParts.push(headers.join(','));
          for (const row of rows) {
            const values = headers.map(h => {
              const val = row[h];
              if (val === null || val === undefined) return '';
              if (typeof val === 'object') return JSON.stringify(val).replace(/"/g, '""');
              return String(val).replace(/"/g, '""');
            });
            csvParts.push(values.map(v => `"${v}"`).join(','));
          }
          csvParts.push('');
        }
        output = csvParts.join('\n');
        mimeType = 'text/csv';
        filename = `mindful-path-export-${user.id}-${Date.now()}.csv`;
      } else {
        // JSON format
        const jsonOutput = {
          meta: {
            exportVersion: '1.0',
            userId: user.id,
            generatedAt: new Date().toISOString(),
            tables: Object.keys(exportData),
            totalRows,
          },
          data: exportData,
        };
        output = JSON.stringify(jsonOutput, null, 2);
        mimeType = 'application/json';
        filename = `mindful-path-export-${user.id}-${Date.now()}.json`;
      }

      // In production: upload to Supabase Storage with signed URL
      // For now, return base64
      const base64 = btoa(output);

      // Update request status
      await supabase
        .from('data_export_requests')
        .update({
          status: 'ready',
          file_url: `data:${mimeType};base64,${base64}`,
          completed_at: new Date().toISOString(),
        })
        .eq('id', exportRequest.id);

      return new Response(JSON.stringify({
        success: true,
        exportId: exportRequest.id,
        format,
        filename,
        mimeType,
        stats: {
          tables: Object.keys(exportData).length,
          totalRows,
          sizeBytes: output.length,
        },
        // Include base64 for immediate download
        data: `data:${mimeType};base64,${base64}`,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (e) {
      // Mark as failed
      await supabase
        .from('data_export_requests')
        .update({
          status: 'failed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', exportRequest.id);
      throw e;
    }

  } catch (e) {
    console.error('export-user-data error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});