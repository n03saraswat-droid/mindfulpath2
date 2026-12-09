import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, X, Square, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { getVoicePool } from "@/lib/tts";

interface MindfulAILiveProps {
  open: boolean;
  onClose: () => void;
  isListening: boolean;
  isSpeaking: boolean;
  isLoading: boolean;
  transcript: string;
  lastReply: string;
  voices: SpeechSynthesisVoice[];
  voiceName: string;
  voiceNotice?: string | null;
  onVoiceChange: (name: string) => void;
  onToggleMic: () => void;
  onStopSpeaking: () => void;
  onSend: (text: string) => void;
}

const MindfulAILive = ({
  open,
  onClose,
  isListening,
  isSpeaking,
  isLoading,
  transcript,
  lastReply,
  voices,
  voiceName,
  voiceNotice,
  onVoiceChange,
  onToggleMic,
  onStopSpeaking,
  onSend,
}: MindfulAILiveProps) => {
  const active = isListening || isSpeaking || isLoading;
  const bars = useMemo(() => Array.from({ length: 32 }, (_, i) => i), []);

  // Lock background scrolling and allow Escape to close while live.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const status = voiceNotice ?? (isLoading
    ? "MindfulAI is thinking…"
    : isSpeaking
      ? "MindfulAI is speaking…"
      : isListening
        ? "Listening… speak naturally"
        : "Tap the mic and speak");

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-gradient-to-b from-background via-background to-secondary"
          role="dialog"
          aria-modal="true"
          aria-label="MindfulAI Live voice mode"
        >
          {/* Soft aurora in the site's sage / sky palette */}
          <motion.div
            className="pointer-events-none absolute -left-32 -top-40 h-[36rem] w-[36rem] rounded-full bg-primary/20 blur-[120px]"
            animate={{ x: [0, 60, 0], y: [0, 40, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="pointer-events-none absolute -bottom-48 -right-32 h-[38rem] w-[38rem] rounded-full bg-accent/70 blur-[130px]"
            animate={{ x: [0, -50, 0], y: [0, -30, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/3 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-serenity/50 blur-[140px]"
            animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Top bar */}
          <div className="relative z-10 flex items-center justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center gap-2.5 text-foreground">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className={cn(
                    "absolute inline-flex h-full w-full rounded-full opacity-75",
                    active ? "animate-ping bg-primary" : "bg-muted-foreground/40",
                  )}
                />
                <span
                  className={cn(
                    "relative inline-flex h-2.5 w-2.5 rounded-full",
                    active ? "bg-primary" : "bg-muted-foreground/40",
                  )}
                />
              </span>
              <span className="font-serif text-base font-semibold tracking-wide">MindfulAI Live</span>
            </div>

            <div className="flex items-center gap-2">
              <Select value={voiceName} onValueChange={onVoiceChange}>
                <SelectTrigger className="hidden h-9 w-[250px] border-border bg-card/80 text-foreground shadow-sm sm:flex">
                  <SelectValue placeholder="Choose voice" />
                </SelectTrigger>
                <SelectContent>
                  {getVoicePool(voices).map(voice => (
                    <SelectItem key={voice.name} value={voice.name}>
                      {voice.name}
                      {/natural|neural|online/i.test(voice.name) ? " ✨" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                aria-label="Close live mode"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Orb + waveform */}
          <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-4">
            <div className="relative flex h-48 w-48 items-center justify-center sm:h-72 sm:w-72">
              {/* Expanding rings while listening */}
              {isListening &&
                [0, 1, 2].map(i => (
                  <motion.span
                    key={i}
                    className="absolute inset-0 rounded-full border border-primary/40"
                    animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
                  />
                ))}

              {/* Glow */}
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/35 via-calm/30 to-serenity/60 blur-2xl"
                animate={{
                  scale: active ? [1, 1.12, 1] : [1, 1.05, 1],
                  opacity: active ? [0.7, 1, 0.7] : [0.4, 0.65, 0.4],
                }}
                transition={{ duration: active ? 2.2 : 5, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Core */}
              <motion.div
                className="relative flex h-32 w-32 items-center justify-center rounded-full sm:h-44 sm:w-44"
                style={{
                  background:
                    "radial-gradient(circle at 32% 28%, hsl(152 48% 72%), hsl(var(--primary)) 46%, hsl(188 52% 52%) 100%)",
                  boxShadow:
                    "0 0 90px hsl(var(--primary) / 0.35), inset 0 0 46px rgba(255,255,255,0.28)",
                }}
                animate={{
                  scale: isListening ? [1, 1.08, 1] : isSpeaking ? [1, 1.05, 1] : [1, 1.03, 1],
                }}
                transition={{
                  duration: isListening ? 1.1 : isSpeaking ? 1.6 : 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="absolute inset-3 rounded-full bg-white/20 backdrop-blur-sm" />
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-white sm:h-10 sm:w-10" />
                ) : (
                  <Sparkles className="h-8 w-8 text-white sm:h-10 sm:w-10" />
                )}
              </motion.div>
            </div>

            {/* Waveform */}
            <div className="mt-4 flex h-12 items-center justify-center gap-1.5 sm:h-16">
              {bars.map(i => (
                <motion.span
                  key={i}
                  className="w-1 rounded-full bg-gradient-to-t from-primary/35 to-primary"
                  animate={{
                    height: active ? [6, 8 + ((i * 37) % 44), 6] : 6,
                    opacity: active ? 0.9 : 0.4,
                  }}
                  transition={{
                    duration: 0.6 + (i % 5) * 0.12,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: (i % 7) * 0.06,
                  }}
                />
              ))}
            </div>

            <p className="mt-5 text-center text-sm text-muted-foreground">{status}</p>
          </div>

          {/* Live transcript */}
          <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-3">
            <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur-xl">
              <div className="flex items-start gap-3">
                <div className="mt-1.5 h-2 w-2 flex-none rounded-full bg-primary" />
                <p
                  className={cn(
                    "min-h-[1.5rem] text-sm leading-relaxed",
                    transcript ? "text-foreground" : "text-muted-foreground/70",
                  )}
                >
                  {transcript || "Your words will appear here…"}
                </p>
              </div>
              {lastReply && (
                <div className="mt-3 flex items-start gap-3 border-t border-border pt-3">
                  <div className="mt-1.5 h-2 w-2 flex-none rounded-full bg-calm" />
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {lastReply.replace(/[*_`#>]/g, "")}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="relative z-10 flex items-center justify-center gap-3 pb-5 sm:gap-4 sm:pb-8">
            {isSpeaking && (
              <Button
                size="icon"
                variant="outline"
                onClick={onStopSpeaking}
                className="h-12 w-12 rounded-full border-border bg-card/80 text-foreground shadow-sm hover:bg-secondary"
                aria-label="Stop speaking"
              >
                <Square className="h-5 w-5" />
              </Button>
            )}
            <Button
              onClick={onToggleMic}
              disabled={isLoading}
              className={cn(
                "h-16 w-16 rounded-full shadow-xl transition-transform hover:scale-105 sm:h-20 sm:w-20",
                isListening
                  ? "bg-primary text-primary-foreground ring-4 ring-primary/25"
                  : "bg-primary text-primary-foreground shadow-primary/30",
              )}
              aria-label={isListening ? "Stop listening" : "Start listening"}
            >
              {isListening ? <MicOff className="h-7 w-7 sm:h-8 sm:w-8" /> : <Mic className="h-7 w-7 sm:h-8 sm:w-8" />}
            </Button>
            <Button
              onClick={() => transcript.trim() && onSend(transcript)}
              disabled={!transcript.trim() || isLoading}
              variant="outline"
              className="h-12 rounded-full border-border bg-card/80 px-5 text-foreground shadow-sm hover:bg-secondary disabled:opacity-30"
            >
              <Send className="mr-1.5 h-4 w-4" /> Send
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </>,
  document.body,
);
};

export default MindfulAILive;
