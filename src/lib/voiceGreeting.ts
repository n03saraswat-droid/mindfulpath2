/**
 * Spoken welcome greeting.
 *
 * Uses only the operating system's built-in speech synthesis (no network,
 * no API keys, works offline).
 *
 * Everything is automatic — there is never a need to clear storage by hand:
 *   • The "already greeted" flag is held in memory, so it resets on every page
 *     load and on logout. A fresh load / login greets again on its own.
 *   • Within a single load it greets exactly once, so navigating between
 *     sections (or login + chat both mounting) never double-speaks.
 *   • Chrome blocks `speechSynthesis.speak()` until the page has had a user
 *     gesture. We therefore only mark the greeting "done" once speech really
 *     starts, and `greetOnFirstGesture()` retries on the first click/keypress
 *     until it succeeds.
 */

import { resolveVoice, speakWithDeviceVoice } from "@/lib/tts";

const GREETING_TEXT =
  "Welcome to MindfulPath. I'm here to support your mental wellness journey. How can I help you today?";

/** In-flight guard so overlapping calls can't stack utterances. */
let inFlight = false;

/** In-memory (not persisted) so it resets on every page load automatically. */
let greetedThisLoad = false;

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function hasGreetedThisSession(): boolean {
  return greetedThisLoad;
}

export function markGreetedThisSession(): void {
  greetedThisLoad = true;
}

/**
 * Reset greeting state so the next login can greet again.
 * Call this on sign-out.
 */
export function resetGreeting(): void {
  greetedThisLoad = false;
  inFlight = false;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
}

function ttsAllowed(): boolean {
  // Respect the user's narration preference (default: enabled).
  return safeGet("mp-tts-enabled") !== "false";
}

function readNumber(key: string, fallback: number): number {
  const n = Number(safeGet(key));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Speak the welcome greeting once per page load.
 * Returns true if an attempt was made, false if skipped.
 */
export function speakWelcomeGreeting(): boolean {
  if (inFlight) return false;
  if (!ttsAllowed()) return false;
  if (greetedThisLoad) return false;

  const synth = window.speechSynthesis;
  if (!synth) return false;

  inFlight = true;

  const voices = synth.getVoices();
  const voice = resolveVoice(voices, safeGet("mp-tts-voice-v2"));
  const rate = readNumber("mp-tts-rate", 0.95);
  const pitch = readNumber("mp-tts-pitch", 1);

  let started = false;

  // Clear any stale queue only if something is actually pending; calling
  // cancel() unconditionally in the same task can swallow the new utterance.
  try {
    if (synth.speaking || synth.pending) synth.cancel();
    if (synth.paused) synth.resume();
  } catch {
    /* ignore */
  }

  // Speak synchronously so Chrome's user-activation requirement is satisfied.
  speakWithDeviceVoice(GREETING_TEXT, {
    voice,
    rate,
    pitch,
    volume: 0.9,
    onStart: () => {
      started = true;
      inFlight = false;
      greetedThisLoad = true;
    },
    onEnd: () => {
      inFlight = false;
    },
  });

  // If nothing started (blocked by autoplay), release the lock so a later
  // user gesture can retry.
  setTimeout(() => {
    if (!started) inFlight = false;
  }, 2500);

  return true;
}

/**
 * Retry the greeting on user gestures until it succeeds (needed for Chrome's
 * autoplay policy). Keeps listening until the greeting has actually played,
 * then cleans itself up. Returns a cleanup function.
 */
export function greetOnFirstGesture(): () => void {
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.removeEventListener("pointerdown", handler);
    window.removeEventListener("keydown", handler);
    window.removeEventListener("touchstart", handler);
  };
  const handler = () => {
    if (greetedThisLoad) {
      cleanup();
      return;
    }
    speakWelcomeGreeting();
  };

  window.addEventListener("pointerdown", handler);
  window.addEventListener("keydown", handler);
  window.addEventListener("touchstart", handler, { passive: true });
  return cleanup;
}
