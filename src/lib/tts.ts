/**
 * Shared text-to-speech helpers built on the operating system's native
 * `speechSynthesis`. No network, no API keys, works offline.
 *
 * Centralising voice selection here guarantees every surface (chat, live
 * mode, breathing, greeting) prefers an English, natural-sounding voice
 * instead of accidentally picking a non-English system voice.
 */

/** Warm, natural-sounding voices, in rough order of preference. */
export const PREFERRED_VOICES = [
  "Microsoft Aria", "Microsoft Jenny", "Microsoft Michelle", "Microsoft Ana",
  "Google US English", "Google UK English Female", "Samantha", "Microsoft Zira",
  "Google UK English Male", "Microsoft Guy",
];

export function isEnglishVoice(voice: SpeechSynthesisVoice): boolean {
  return (voice.lang || "").toLowerCase().startsWith("en");
}

/**
 * English voices when any exist (the app UI is English), otherwise every
 * available voice so the user is never left without speech.
 */
export function getVoicePool(available: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const english = available.filter(isEnglishVoice);
  return english.length > 0 ? english : available;
}

/** Best default English voice: natural/neural first, then curated names. */
export function pickPreferredVoice(
  available: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  if (available.length === 0) return undefined;
  const pool = getVoicePool(available);
  const natural = pool.find((v) => /natural|neural|online/i.test(v.name));
  if (natural) return natural;
  for (const name of PREFERRED_VOICES) {
    const match = pool.find((v) => v.name.includes(name));
    if (match) return match;
  }
  return pool[0];
}

/**
 * Resolve a saved voice name to an actual voice. Falls back to a preferred
 * English voice when the saved name is missing or no longer available.
 */
export function resolveVoice(
  available: SpeechSynthesisVoice[],
  savedName?: string | null,
): SpeechSynthesisVoice | undefined {
  const pool = getVoicePool(available);
  if (savedName) {
    // Only honour a saved voice if it is in the preferred (English) pool.
    const saved = pool.find((v) => v.name === savedName);
    if (saved) return saved;
  }
  return pickPreferredVoice(available);
}

/** Split long text into sentence-sized chunks (some browsers cut off long utterances). */
export function chunkText(text: string, maxLength = 220): string[] {
  if (text.length <= maxLength) return [text];
  const parts = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const part of parts) {
    if (current && current.length + part.length > maxLength) {
      chunks.push(current.trim());
      current = part;
    } else {
      current += part;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

/** Strip markdown / emoji so the narration sounds natural. */
export function stripForSpeech(text: string): string {
  return text
    .replace(/[*_`#>\[\]]/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[•·]/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SpeakOptions {
  voice?: SpeechSynthesisVoice;
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
  onStart?: () => void;
  onEnd?: () => void;
}

/** Speak text with the given voice, chunking automatically. */
export function speakWithDeviceVoice(text: string, opts: SpeakOptions = {}): void {
  const synth = window.speechSynthesis;
  if (!synth) {
    opts.onEnd?.();
    return;
  }
  const chunks = chunkText(text);
  if (chunks.length === 0) {
    opts.onEnd?.();
    return;
  }
  chunks.forEach((chunk, index) => {
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = opts.voice?.lang || opts.lang || "en-US";
    if (opts.voice) utterance.voice = opts.voice;
    utterance.rate = opts.rate ?? 1;
    utterance.pitch = opts.pitch ?? 1;
    utterance.volume = opts.volume ?? 0.9;
    utterance.onstart = () => opts.onStart?.();
    utterance.onend = () => {
      if (index === chunks.length - 1) opts.onEnd?.();
    };
    utterance.onerror = () => {
      if (index === chunks.length - 1) opts.onEnd?.();
    };
    synth.speak(utterance);
  });
}
