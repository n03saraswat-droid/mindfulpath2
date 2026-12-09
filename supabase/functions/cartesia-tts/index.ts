import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const CARTESIA_API_KEY = Deno.env.get("CARTESIA_API_KEY");

// Cartesia Sonic voices - human-like, expressive
const RECOMMENDED_VOICES: Record<string, { name: string; id: string }> = {
  "barbershop": { name: "Barbershop (warm male)", id: "a0e99841-438c-4a64-b679-ae501e7d6091" },
  "helpful": { name: "Helpful (warm female)", id: "79a125e8-cd45-4c13-8a67-188112f4dd22" },
  "storyteller": { name: "Storyteller (expressive)", id: "794f9389-aac1-45b6-8d9e-9f5c5d5c5d5c" },
  "conversational": { name: "Conversational (natural)", id: "71a7ad14-091c-4e8e-a314-022eceb0c311" },
  "meditation": { name: "Meditation (calm)", id: "a03d4c8e-5c2e-4b3a-8f1c-1e2d3f4a5b6c" },
  "sonic": { name: "Sonic (default)", id: "71a7ad14-091c-4e8e-a314-022eceb0c311" },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!CARTESIA_API_KEY) {
      return new Response(
        JSON.stringify({
          error: "CARTESIA_API_KEY is not configured in Supabase secrets",
        }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const authHeader = req.headers.get("Authorization");
    const apikeyHeader = req.headers.get("apikey");

    if (!authHeader && !apikeyHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (authHeader) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? "",
        { global: { headers: { Authorization: authHeader } } },
      );
      await supabase.auth.getUser().catch(() => null);
    }

    const body = await req.json().catch(() => ({}));
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!text) {
      return new Response(JSON.stringify({ error: "Text is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const input = text.slice(0, 5000);

    const requestedVoice = typeof body?.voice === "string" ? body.voice.toLowerCase() : "conversational";
    const voiceInfo = RECOMMENDED_VOICES[requestedVoice] ?? RECOMMENDED_VOICES.conversational;
    const voiceId = voiceInfo.id;

    // Cartesia Sonic model settings for human-like speech
    const modelId = "sonic-english";
    const language = "en";

    // Voice settings for natural, warm delivery
    const experimental_controls = {
      // Speed slightly slower for warmth
      speed: typeof body?.speed === "number" ? Math.min(1.5, Math.max(0.5, body.speed)) : 0.95,
      // Add natural pauses
      emotion: typeof body?.emotion === "string" ? body.emotion : "neutral:0.3,calm:0.5,warmth:0.4",
    };

    const upstream = await fetch("https://api.cartesia.ai/tts/bytes", {
      method: "POST",
      headers: {
        "X-API-Key": CARTESIA_API_KEY,
        "Content-Type": "application/json",
        "Cartesia-Version": "2024-06-10",
        Accept: "audio/wav",
      },
      body: JSON.stringify({
        model_id: modelId,
        transcript: input,
        voice: {
          mode: "id",
          id: voiceId,
        },
        language,
        output_format: {
          container: "wav",
          encoding: "pcm_f32le",
          sample_rate: 24000,
        },
        experimental_controls,
      }),
    });

    const contentType = upstream.headers.get("content-type") ?? "";

    if (upstream.ok && !contentType.includes("application/json")) {
      // Convert WAV to MP3 for smaller size (or return WAV directly)
      return new Response(upstream.body, {
        headers: {
          ...corsHeaders,
          "Content-Type": "audio/wav",
          "Cache-Control": "no-store",
        },
      });
    }

    const errText = await upstream.text().catch(() => `status ${upstream.status}`);
    console.error("Cartesia TTS failed:", upstream.status, errText);

    return new Response(
      JSON.stringify({ error: errText || "Text-to-speech failed" }),
      {
        status: upstream.status || 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("cartesia-tts error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});