import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Gemini TTS voices exposed by the Lovable AI gateway. These sound far more
// human than the operating-system speech voices.
const GEMINI_MODELS = [
  "google/gemini-3.1-flash-preview-tts",
  "google/gemini-3.1-flash-tts-preview",
  "google/gemini-2.5-flash-preview-tts",
  "google/gemini-2.5-pro-preview-tts",
  "google/gemini-2.5-flash-tts",
  "google/gemini-2.5-pro-tts",
];

const ALLOWED_VOICES = new Set([
  "Kore", "Aoede", "Leda", "Puck", "Charon", "Fenrir",
  "Zephyr", "Orus", "Callirrhoe", "Autonoe", "Enceladus",
]);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!text) {
      return new Response(JSON.stringify({ error: "Text is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Keep requests within the gateway's speech limits.
    const input = text.slice(0, 3500);
    const requestedVoice = typeof body?.voice === "string" ? body.voice : "Kore";
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Kore";
    const instructions =
      typeof body?.instructions === "string" && body.instructions.trim()
        ? body.instructions.trim()
        : "Speak warmly, slowly and naturally, like a kind human companion.";

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY is not configured" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let lastError = "";

    for (const model of GEMINI_MODELS) {
      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          input,
          voice,
          instructions,
          response_format: "mp3",
        }),
      });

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

      lastError = await upstream.text().catch(() => `status ${upstream.status}`);
      console.error(`TTS model ${model} failed:`, upstream.status, lastError);

      // A rate-limit or credit problem won't be fixed by trying another model.
      if (upstream.status === 429 || upstream.status === 402) {
        return new Response(JSON.stringify({ error: lastError || "TTS rate limited" }), {
          status: upstream.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    return new Response(JSON.stringify({ error: lastError || "Text-to-speech failed" }), {
      status: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("text-to-speech error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
