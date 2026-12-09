import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");

// ElevenLabs voices known for warm, human narration
const RECOMMENDED_VOICES: Record<string, { name: string; id: string }> = {
  "rachel": { name: "Rachel", id: "21m00Tcm4TlvDq8ikWAM" },
  "domi": { name: "Domi", id: "AZnzlk1XvdvUeBnXmlld" },
  "bella": { name: "Bella", id: "EXAVITQu4vr4xnSDxMaL" },
  "antoni": { name: "Antoni", id: "ErXwobaYiN019PkySvjV" },
  "elli": { name: "Elli", id: "MF3mGyEYCl7XYWbV9V6O" },
  "josh": { name: "Josh", id: "TxGEqnHWrfWFTfGW9XjX" },
  "arnold": { name: "Arnold", id: "VR6AewLTigWG4xSOukaG" },
  "adam": { name: "Adam", id: "pNInz6obpgDQGcFmaJgB" },
  "sam": { name: "Sam", id: "yoZ06aMxZJJ28mfd3POQ" },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!ELEVENLABS_API_KEY) {
      return new Response(
        JSON.stringify({
          error: "ELEVENLABS_API_KEY is not configured in Supabase secrets",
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

    const requestedVoice = typeof body?.voice === "string" ? body.voice.trim() : "bella";
    const voiceInfo = RECOMMENDED_VOICES[requestedVoice.toLowerCase()];
    // If it's a known preset name, use its ID; otherwise treat requestedVoice as a custom ElevenLabs voice ID
    const voiceId = voiceInfo ? voiceInfo.id : requestedVoice;

    const instructions =
      typeof body?.instructions === "string" && body.instructions.trim()
        ? body.instructions.trim()
        : "Speak warmly, slowly and naturally, like a kind human companion.";

    const stability = typeof body?.stability === "number" ? Math.min(1, Math.max(0, body.stability)) : 0.4;
    const similarityBoost = typeof body?.similarityBoost === "number"
      ? Math.min(1, Math.max(0, body.similarityBoost))
      : 0.75;

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: input,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability,
            similarity_boost: similarityBoost,
            style: 0.2,
            use_speaker_boost: true,
          },
        }),
      }
    );

    const contentType = upstream.headers.get("content-type") ?? "";

    if (upstream.ok && !contentType.includes("application/json")) {
      return new Response(upstream.body, {
        headers: {
          ...corsHeaders,
          "Content-Type": contentType || "audio/mpeg",
          "Cache-Control": "no-store",
        },
      });
    }

    const errText = await upstream.text().catch(() => `status ${upstream.status}`);
    console.error("ElevenLabs TTS failed:", upstream.status, errText);

    return new Response(
      JSON.stringify({ error: errText || "Text-to-speech failed" }),
      {
        status: upstream.status || 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("elevenlabs-tts error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});