import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  X, Play, Pause, RotateCcw, Volume2, VolumeX, Moon, Square, Sparkles, Wind,
  Settings2, Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  getVoicePool, resolveVoice, speakWithDeviceVoice,
} from "@/lib/tts";

interface BreathingPhase {
  name: string;
  duration: number; // seconds
}

const BREATHING_PATTERNS = {
  "4-7-8": {
    name: "4-7-8 Relaxing Breath",
    short: "4-7-8",
    icon: Moon,
    phases: [
      { name: "Inhale", duration: 4 },
      { name: "Hold", duration: 7 },
      { name: "Exhale", duration: 8 },
    ],
    description: "Calms the nervous system, eases anxiety, and helps with sleep.",
  },
  box: {
    name: "Box Breathing",
    short: "Box",
    icon: Square,
    phases: [
      { name: "Inhale", duration: 4 },
      { name: "Hold", duration: 4 },
      { name: "Exhale", duration: 4 },
      { name: "Hold", duration: 4 },
    ],
    description: "Steadies focus and lowers stress — used by Navy SEALs.",
  },
  coherent: {
    name: "Coherent Breathing",
    short: "Coherent",
    icon: Sparkles,
    phases: [
      { name: "Inhale", duration: 5.5 },
      { name: "Exhale", duration: 5.5 },
    ],
    description: "Balances heart-rate variability for calm, clear alertness.",
  },
  "physiological-sigh": {
    name: "Physiological Sigh",
    short: "Sigh",
    icon: Wind,
    phases: [
      { name: "Double Inhale", duration: 2 },
      { name: "Long Exhale", duration: 6 },
    ],
    description: "Fastest way to release stress — a double inhale, then a long sigh.",
  },
} as const;

type PatternKey = keyof typeof BREATHING_PATTERNS;

const GuidedBreathing = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [pattern, setPattern] = useState<PatternKey>("4-7-8");
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);
  const [orbScale, setOrbScale] = useState(1);
  const [showSettings, setShowSettings] = useState(false);

  const [ttsEnabled, setTtsEnabled] = useState(
    () => localStorage.getItem("mp-breathing-tts") !== "false",
  );
  const [speechRate, setSpeechRate] = useState(
    () => Number(localStorage.getItem("mp-breathing-rate")) || 0.9,
  );
  const [speechPitch, setSpeechPitch] = useState(
    () => Number(localStorage.getItem("mp-tts-pitch")) || 1,
  );
  const [voiceName, setVoiceName] = useState(
    () => localStorage.getItem("mp-tts-voice-v2") || "",
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const intervalRef = useRef<number | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const isRunningRef = useRef(false);
  const lastCountdownRef = useRef<number | null>(null);

  const phases = BREATHING_PATTERNS[pattern].phases;
  const currentPhase = phases[currentPhaseIndex];

  // Load available system voices.
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synthRef.current = synth;
    const load = () => {
      const available = synth.getVoices();
      if (available.length === 0) return;
      setVoices(available);
      setVoiceName((prev) => resolveVoice(available, prev)?.name ?? "");
    };
    load();
    synth.addEventListener?.("voiceschanged", load);
    return () => {
      synth.removeEventListener?.("voiceschanged", load);
      synth.cancel();
    };
  }, []);

  // Persist settings.
  useEffect(() => { localStorage.setItem("mp-breathing-tts", String(ttsEnabled)); }, [ttsEnabled]);
  useEffect(() => { localStorage.setItem("mp-breathing-rate", String(speechRate)); }, [speechRate]);
  useEffect(() => { localStorage.setItem("mp-tts-pitch", String(speechPitch)); }, [speechPitch]);
  useEffect(() => {
    if (voiceName) localStorage.setItem("mp-tts-voice-v2", voiceName);
  }, [voiceName]);

  // Stop everything when the modal closes.
  useEffect(() => {
    if (!open) {
      isRunningRef.current = false;
      setIsRunning(false);
      setOrbScale(1);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      synthRef.current?.cancel();
    }
  }, [open]);

  // Keep the orb in sync with the current phase (grow on inhale, shrink on exhale).
  useEffect(() => {
    if (!isRunning) {
      setOrbScale(1);
      return;
    }
    const name = (currentPhase?.name || "").toLowerCase();
    if (name.includes("inhale")) setOrbScale(1.22);
    else if (name.includes("exhale") || name.includes("sigh")) setOrbScale(0.82);
    // Holds keep the previous scale.
  }, [currentPhaseIndex, isRunning, currentPhase?.name]);

  const speak = useCallback(
    (text: string) => {
      if (!ttsEnabled || !synthRef.current) return;
      synthRef.current.cancel();
      const voice = resolveVoice(voices, voiceName);
      speakWithDeviceVoice(text, {
        voice,
        rate: speechRate,
        pitch: speechPitch,
        volume: 0.9,
      });
    },
    [ttsEnabled, voices, voiceName, speechRate, speechPitch],
  );

  const runPhase = (phaseIndex: number) => {
    if (!isRunningRef.current) return;
    const phase = phases[phaseIndex];
    setCurrentPhaseIndex(phaseIndex);
    setPhaseProgress(0);
    lastCountdownRef.current = null;

    // Concise spoken cue for the phase.
    speak(phase.name);

    let elapsed = 0;
    const totalDuration = phase.duration * 1000;
    const tick = 100;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = window.setInterval(() => {
      elapsed += tick;
      const progress = Math.min(elapsed / totalDuration, 1);
      setPhaseProgress(progress);

      // Countdown only for phases long enough, and only once per second.
      const remaining = Math.ceil((totalDuration - elapsed) / 1000);
      if (
        phase.duration >= 4 &&
        remaining <= 3 &&
        remaining >= 1 &&
        remaining !== lastCountdownRef.current
      ) {
        lastCountdownRef.current = remaining;
        speak(String(remaining));
      }

      if (progress >= 1) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
        if (!isRunningRef.current) return;
        const nextIndex = (phaseIndex + 1) % phases.length;
        if (nextIndex === 0) setCycleCount((c) => c + 1);
        runPhase(nextIndex);
      }
    }, tick);
  };

  const startBreathing = () => {
    isRunningRef.current = true;
    setIsRunning(true);
    setCurrentPhaseIndex(0);
    setPhaseProgress(0);
    setCycleCount(0);
    runPhase(0);
  };

  const pauseBreathing = () => {
    isRunningRef.current = false;
    setIsRunning(false);
    setOrbScale(1);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    synthRef.current?.cancel();
  };

  const resetBreathing = () => {
    pauseBreathing();
    setCurrentPhaseIndex(0);
    setPhaseProgress(0);
    setCycleCount(0);
  };

  const cycleNumber = cycleCount + 1;
  const hasStarted = isRunning || cycleCount > 0 || currentPhaseIndex > 0 || phaseProgress > 0;
  const voicePool = getVoicePool(voices);
  const secondsLeft = Math.max(0, Math.ceil((currentPhase?.duration || 0) * (1 - phaseProgress)));

  // Render nothing while closed — after all hooks so hook order stays stable.
  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Guided Breathing Exercise"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-lg max-h-[92vh] flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-gradient-to-r from-primary/10 via-accent/10 to-transparent px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-md">
              <Wind className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-tight text-foreground">Guided Breathing</h2>
              <p className="text-xs text-muted-foreground">{BREATHING_PATTERNS[pattern].name}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          {/* Pattern selector */}
          <div className="px-5 pt-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(BREATHING_PATTERNS) as PatternKey[]).map((p) => {
                const P = BREATHING_PATTERNS[p];
                const Icon = P.icon;
                const active = pattern === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => { setPattern(p); resetBreathing(); }}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-xl border px-3 py-2 text-left transition-all",
                      active
                        ? "border-primary/60 bg-primary/10 shadow-sm"
                        : "border-border/60 bg-background/40 hover:border-primary/40 hover:bg-primary/5",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} />
                    <span className={cn("text-xs font-medium", active ? "text-foreground" : "text-muted-foreground")}>
                      {P.short}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {BREATHING_PATTERNS[pattern].description}
            </p>
          </div>

          {/* Orb */}
          <div className="flex flex-col items-center px-5 py-5">
            <motion.div
              key={`${currentPhase?.name}-${currentPhaseIndex}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 text-center"
            >
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                {isRunning ? "Current Phase" : "Ready"}
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-foreground">
                {isRunning ? currentPhase?.name : "Let's breathe"}
              </p>
            </motion.div>

            <div className="relative grid h-[220px] w-[220px] place-items-center">
              {/* Soft glow */}
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/25 via-accent/15 to-transparent blur-2xl"
                animate={{ opacity: isRunning ? [0.6, 1, 0.6] : 0.5 }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Breathing orb */}
              <motion.div
                className="absolute h-[180px] w-[180px] rounded-full bg-gradient-to-br from-primary/30 via-accent/20 to-transparent"
                animate={{ scale: orbScale }}
                transition={{ duration: currentPhase?.duration || 4, ease: "easeInOut" }}
              />

              {/* Progress ring */}
              <svg className="absolute h-[220px] w-[220px] -rotate-90" viewBox="0 0 220 220">
                <circle cx="110" cy="110" r="100" fill="none" strokeWidth="6" className="stroke-border" />
                <motion.circle
                  cx="110"
                  cy="110"
                  r="100"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  stroke="url(#breathing-gradient)"
                  strokeDasharray={2 * Math.PI * 100}
                  animate={{ strokeDashoffset: 2 * Math.PI * 100 * (1 - phaseProgress) }}
                  transition={{ duration: 0.1, ease: "linear" }}
                />
                <defs>
                  <linearGradient id="breathing-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="50%" stopColor="hsl(var(--accent))" />
                    <stop offset="100%" stopColor="hsl(var(--calm))" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Center count */}
              <div className="relative z-10 flex flex-col items-center">
                <span className="font-mono text-5xl font-bold tabular-nums text-foreground">
                  {isRunning ? secondsLeft : "—"}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {isRunning ? "seconds" : "press start"}
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              {hasStarted
                ? `Cycle ${cycleNumber} · Phase ${currentPhaseIndex + 1} of ${phases.length}`
                : "Find a comfortable seat and relax your shoulders."}
            </p>
          </div>

          {/* Settings */}
          <div className="px-5 pb-5">
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className="flex w-full items-center justify-between rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/40"
            >
              <span className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-muted-foreground" />
                Voice & pacing
              </span>
              <span className="text-xs text-muted-foreground">
                {ttsEnabled ? `${speechRate.toFixed(2)}× · ${voices.length ? "voice on" : "loading"}` : "muted"}
              </span>
            </button>

            {showSettings && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-3 space-y-4 overflow-hidden rounded-xl border border-border/60 bg-muted/20 p-4"
              >
                {/* TTS toggle + voice */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {ttsEnabled ? (
                      <Volume2 className="h-4 w-4 text-primary" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="text-sm font-medium text-foreground">Voice guidance</span>
                  </div>
                  <Button
                    variant={ttsEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTtsEnabled((v) => !v)}
                    className="h-8 gap-1.5"
                  >
                    {ttsEnabled ? "On" : "Off"}
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Voice</span>
                  </label>
                  <Select value={voiceName} onValueChange={setVoiceName} disabled={!ttsEnabled}>
                    <SelectTrigger className="h-9 w-full bg-background">
                      <SelectValue placeholder="Choose a voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {voicePool.map((v) => (
                        <SelectItem key={v.name} value={v.name}>
                          {v.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Gauge className="h-3.5 w-3.5" /> Speed</span>
                    <span>{speechRate.toFixed(2)}×</span>
                  </label>
                  <Slider
                    value={[speechRate]}
                    min={0.5}
                    max={1.3}
                    step={0.05}
                    onValueChange={([v]) => setSpeechRate(v ?? 0.9)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Pitch</span>
                    <span>{speechPitch.toFixed(2)}</span>
                  </label>
                  <Slider
                    value={[speechPitch]}
                    min={0.5}
                    max={1.5}
                    step={0.05}
                    onValueChange={([v]) => setSpeechPitch(v ?? 1)}
                  />
                </div>

                <p className="text-[11px] text-muted-foreground">
                  Uses your device's built-in voices. Works fully offline.
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Fixed footer controls */}
        <div className="border-t border-border/60 bg-muted/20 px-5 py-4">
          {!isRunning && !hasStarted ? (
            <Button
              onClick={startBreathing}
              size="lg"
              className="w-full gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-6 text-base font-semibold text-primary-foreground shadow-lg transition-shadow hover:shadow-xl"
            >
              <Play className="h-5 w-5" />
              Start Breathing
            </Button>
          ) : isRunning ? (
            <div className="flex gap-3">
              <Button
                onClick={pauseBreathing}
                size="lg"
                variant="outline"
                className="flex-1 gap-2 rounded-xl border-primary/40 py-6 text-base font-semibold text-primary hover:bg-primary/10"
              >
                <Pause className="h-5 w-5" />
                Pause
              </Button>
              <Button
                onClick={resetBreathing}
                size="lg"
                variant="outline"
                className="gap-2 rounded-xl py-6 text-base"
                aria-label="Reset"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button
                onClick={startBreathing}
                size="lg"
                className="flex-1 gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-6 text-base font-semibold text-primary-foreground"
              >
                <Play className="h-5 w-5" />
                Resume
              </Button>
              <Button
                onClick={resetBreathing}
                size="lg"
                variant="outline"
                className="flex-1 gap-2 rounded-xl py-6 text-base"
              >
                <RotateCcw className="h-5 w-5" />
                Reset
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default GuidedBreathing;
