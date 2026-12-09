import { useState, useRef, useEffect, useCallback } from "react";
import { 
  Send, Bot, User, AlertCircle, Loader2, LogIn, Plus, MessageSquare, 
  Trash2, Copy, Check, Clock, Sparkles, Pencil, Mic, MicOff, Volume2, VolumeX,
  SlidersHorizontal, Play, Waves, Sun, Moon, Zap, Heart, RotateCcw, Activity, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import ReactMarkdown from "react-markdown";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import MindfulAILive from "@/components/MindfulAILive";
import { CRISIS_RESOURCES } from "@/lib/crisisResources";
import { speakWelcomeGreeting, greetOnFirstGesture } from "@/lib/voiceGreeting";
import { pickPreferredVoice, chunkText, stripForSpeech, resolveVoice, getVoicePool } from "@/lib/tts";
import GuidedBreathing from "@/components/GuidedBreathing";

type Message = { 
  role: "user" | "assistant"; 
  content: string; 
  id?: string; 
  created_at?: string;
  isCrisisResource?: boolean;
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mental-health-chat`;

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end it all', 'hurt myself', 'self harm', 'self-harm',
  'want to die', 'no reason to live', 'better off dead', 'ending it', 'take my life',
  'overdose', 'cutting', 'cut myself', 'harm myself'
];

const QUICK_ACTIONS = [
  { icon: "💭", label: "I'm anxious", message: "I'm feeling anxious right now and could use some support." },
  { icon: "😔", label: "I'm feeling low", message: "I've been feeling down lately and I'm not sure why." },
  { icon: "🧘", label: "Breathing exercise", message: "Can you guide me through a calming breathing exercise?" },
  { icon: "😤", label: "Work stress", message: "I'm really stressed about work and it's affecting my well-being." },
  { icon: "😴", label: "Sleep issues", message: "I've been having trouble sleeping. Can you help?" },
  { icon: "💪", label: "Build confidence", message: "I want to work on building my self-confidence. Where do I start?" },
  { icon: "🌅", label: "Morning routine", message: "Help me create a gentle morning routine for better mental health." },
  { icon: "🌙", label: "Evening wind-down", message: "What's a good evening routine to reduce anxiety before bed?" },
];

const MOOD_GREETINGS: Record<string, { emoji: string; greeting: string }> = {
  great: { emoji: "🌟", greeting: "You're feeling great today! That's wonderful. Want to explore what's fueling your positivity?" },
  good: { emoji: "😊", greeting: "Glad you're doing well! Let's keep that momentum going. What's on your mind?" },
  okay: { emoji: "🌤️", greeting: "Doing okay is perfectly fine. I'm here if you want to talk through anything." },
  low: { emoji: "💙", greeting: "I see you've been feeling a bit low. I'm here for you — let's talk about it." },
  struggling: { emoji: "🤗", greeting: "I know things have been tough. You're not alone — I'm right here with you. Take your time." },
};

const IntegratedChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<{ id: string; title: string; updated_at: string }[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [latestMood, setLatestMood] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(() => localStorage.getItem("mp-tts-enabled") !== "false");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState(() => localStorage.getItem("mp-tts-voice-v2") || "");
  const [speechRate, setSpeechRate] = useState(() => Number(localStorage.getItem("mp-tts-rate")) || 0.95);
  const [speechPitch, setSpeechPitch] = useState(() => Number(localStorage.getItem("mp-tts-pitch")) || 1);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [showLive, setShowLive] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [showGuidedBreathing, setShowGuidedBreathing] = useState(false);
  const [showDailyCheckin, setShowDailyCheckin] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef(false);
  const speechTokenRef = useRef(0);
  const { toast } = useToast();
  const { user } = useAuth();

  // Initialize speech recognition (dictation)
  useEffect(() => {
    const SpeechRecognitionImpl =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionImpl) return;

    const recognition = new SpeechRecognitionImpl();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalTranscript += result[0]?.transcript ?? "";
      }
      if (finalTranscript.trim()) {
        setInput(prev => `${prev ? prev + " " : ""}${finalTranscript.trim()}`);
      }
    };

    recognition.onerror = (event: any) => {
      const error = event?.error as string;
      // These are routine: the user paused, or we stopped recognition ourselves.
      if (error === "aborted" || error === "no-speech") return;

      shouldListenRef.current = false;
      setIsListening(false);

      const descriptions: Record<string, string> = {
        "not-allowed": "Microphone access was blocked. Allow microphone permissions in your browser and try again.",
        "service-not-allowed": "Speech recognition is unavailable. Check your browser or operating system speech settings.",
        "audio-capture": "No microphone was found. Connect a microphone and try again.",
        "network": "Speech recognition needs an internet connection. Check your connection and retry.",
      };
      toast({
        variant: "destructive",
        title: "Voice input error",
        description: descriptions[error] ?? "Please try again or type your message.",
      });
    };

    recognition.onend = () => {
      setIsListening(false);
      // Keep listening across natural pauses until the user explicitly stops.
      if (shouldListenRef.current) {
        try {
          recognition.start();
          setIsListening(true);
        } catch {
          shouldListenRef.current = false;
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      try { recognition.stop(); } catch { /* already stopped */ }
    };
  }, [toast]);

  // Load system voices — most browsers populate them asynchronously.
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;

    const loadVoices = () => {
      const available = synth.getVoices();
      if (available.length === 0) return;
      setVoices(available);
      setVoiceName(prev => {
        const saved = localStorage.getItem("mp-tts-voice-v2");
        // resolveVoice is English-first, so a previously saved non-English
        // voice is replaced with a natural English one.
        return resolveVoice(available, prev || saved)?.name ?? available[0]?.name ?? "";
      });
    };

    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener?.("voiceschanged", loadVoices);
      synth.cancel();
    };
  }, []);

  // Persist narration preferences between sessions.
  useEffect(() => { localStorage.setItem("mp-tts-enabled", String(ttsEnabled)); }, [ttsEnabled]);
  useEffect(() => { if (voiceName) localStorage.setItem("mp-tts-voice-v2", voiceName); }, [voiceName]);
  useEffect(() => { localStorage.setItem("mp-tts-rate", String(speechRate)); }, [speechRate]);
  useEffect(() => { localStorage.setItem("mp-tts-pitch", String(speechPitch)); }, [speechPitch]);

  const stopSpeaking = useCallback(() => {
    speechTokenRef.current += 1;
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  const speakWithDeviceVoice = useCallback((clean: string) => {
    const synth = window.speechSynthesis;
    if (!synth) {
      setIsSpeaking(false);
      return;
    }
    const voice =
      voices.find(v => v.name === voiceName) ??
      pickPreferredVoice(voices);
    const chunks = chunkText(clean);
    setIsSpeaking(true);

    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = voice?.lang || "en-US";
      if (voice) utterance.voice = voice;
      utterance.rate = speechRate;
      utterance.pitch = speechPitch;
      utterance.volume = 0.9;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => { if (index === chunks.length - 1) setIsSpeaking(false); };
      utterance.onerror = () => { if (index === chunks.length - 1) setIsSpeaking(false); };
      synth.speak(utterance);
    });
  }, [voices, voiceName, speechRate, speechPitch]);

  const speakText = useCallback(async (text: string, force = false) => {
    if (!ttsEnabled && !force) return;
    stopSpeaking();

    const clean = stripForSpeech(text);
    if (!clean) return;

    // Use OS built-in speech synthesis only
    speakWithDeviceVoice(clean);
  }, [ttsEnabled, stopSpeaking, speakWithDeviceVoice]);

  // Release audio resources if the chat unmounts mid-sentence.
  useEffect(() => () => {
    speechTokenRef.current += 1;
    window.speechSynthesis?.cancel();
  }, []);

  // Auto-greeting on chat mount. Uses the shared in-memory guard so it won't
  // repeat if the login greeting already played this load. Retries on the first
  // gesture to satisfy Chrome's autoplay policy.
  useEffect(() => {
    if (!user || !ttsEnabled) return;
    const timer = setTimeout(() => { speakWelcomeGreeting(); }, 800);
    const cleanupGesture = greetOnFirstGesture();
    return () => {
      clearTimeout(timer);
      cleanupGesture();
    };
  }, [user, ttsEnabled]);

  // Daily check-in logic (must come after speakText is defined)
  useEffect(() => {
    if (!user) return;
    const lastCheckin = localStorage.getItem("mp-last-checkin");
    const today = new Date().toDateString();
    if (lastCheckin !== today) {
      const hour = new Date().getHours();
      const isMorning = hour >= 5 && hour < 12;
      // Show check-in after a short delay
      const timer = setTimeout(() => {
        setShowDailyCheckin(true);
        localStorage.setItem("mp-last-checkin", today);
        if (ttsEnabled) {
          speakText(
            isMorning
              ? "Good morning! Time for your daily check-in. How are you feeling today?"
              : "Good evening! Time for your evening reflection. How was your day?",
            true
          );
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [user, ttsEnabled, speakText]);

  const previewVoice = () =>
    speakText(
      "Hi, I'm MindfulAI. This is how I'll sound when reading your wellness guidance.",
      true,
    );

  const toggleListening = async () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      toast({
        variant: "destructive",
        title: "Voice input not supported",
        description: "Use a modern browser like Chrome or Edge, and make sure you're on HTTPS or localhost.",
      });
      return;
    }

    if (isListening || shouldListenRef.current) {
      shouldListenRef.current = false;
      try { recognition.stop(); } catch { /* already stopped */ }
      setIsListening(false);
      // In Live mode, stopping the mic sends what you said automatically.
      if (showLive) {
        const spoken = input.trim();
        if (spoken) setTimeout(() => sendMessage(spoken), 250);
      }
      return;
    }

    // If the browser has already blocked the mic, explain how to fix it instead
    // of silently failing. (getUserMedia can hang on an unanswered prompt, so we
    // rely on the permissions API here and let SpeechRecognition ask for access.)
    try {
      const status = await navigator.permissions?.query({ name: "microphone" as PermissionName });
      if (status?.state === "denied") {
        toast({
          variant: "destructive",
          title: "Microphone blocked",
          description: "Click the lock/microphone icon in your browser's address bar, set Microphone to Allow, then reload the page.",
        });
        return;
      }
    } catch {
      // Permissions API unsupported — continue and let SpeechRecognition prompt.
    }

    setInput("");
    shouldListenRef.current = true;
    try {
      recognition.start();
      setIsListening(true);
    } catch (error: any) {
      shouldListenRef.current = false;
      setIsListening(false);
      if (error?.name !== "InvalidStateError") {
        toast({
          variant: "destructive",
          title: "Could not start voice input",
          description: "Please try again, or type your message.",
        });
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  useEffect(() => { if (messages.length > 0) scrollToBottom(); }, [messages]);

  // Load latest mood
  useEffect(() => {
    if (!user) return;
    const fetchMood = async () => {
      const { data } = await supabase
        .from("mood_entries")
        .select("mood")
        .eq("user_id", user.id)
        .order("logged_at", { ascending: false })
        .limit(1)
        .single();
      if (data) setLatestMood(data.mood);
    };
    fetchMood();
  }, [user]);

  // Load conversation list
  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("chat_conversations")
      .select("id, title, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(20);
    if (data) setConversations(data);
  };

  const loadConversation = async (conversationId: string) => {
    const { data } = await supabase
      .from("chat_messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    if (data) {
      setMessages(data.map(m => ({ role: m.role as "user" | "assistant", content: m.content, id: m.id, created_at: m.created_at })));
      setActiveConversationId(conversationId);
      setShowHistory(false);
      setShowQuickActions(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setActiveConversationId(null);
    setShowHistory(false);
    setShowQuickActions(true);
  };

  const deleteConversation = async (id: string) => {
    await supabase.from("chat_conversations").delete().eq("id", id);
    if (activeConversationId === id) startNewChat();
    loadConversations();
  };

  const renameConversation = async (id: string) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) { setEditingConvId(null); return; }
    await supabase.from("chat_conversations").update({ title: trimmed }).eq("id", id);
    setEditingConvId(null);
    loadConversations();
  };

  const copyMessage = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const generateTitle = (userMessage: string) => {
    return userMessage.length > 40 ? userMessage.slice(0, 40) + "…" : userMessage;
  };

  const saveMessage = async (conversationId: string, role: string, content: string) => {
    if (!user) return;
    await supabase.from("chat_messages").insert({
      conversation_id: conversationId,
      user_id: user.id,
      role,
      content,
    });
    await supabase.from("chat_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);
  };

  const detectCrisis = (text: string): string[] => {
    const lower = text.toLowerCase();
    return CRISIS_KEYWORDS.filter(k => lower.includes(k));
  };

  const logCrisisDetection = async (conversationId: string | null, messageText: string, keywords: string[]) => {
    if (!user) return;
    await supabase.from("crisis_detections").insert({
      user_id: user.id,
      conversation_id: conversationId,
      message_content: messageText,
      detected_keywords: keywords,
      resources_shown: true,
    });
  };

  const sendMessage = async (overrideInput?: string) => {
    const messageText = overrideInput || input.trim();
    if (!messageText || isLoading) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { toast({ variant: "destructive", title: "Please sign in" }); return; }

    // Crisis detection
    const crisisKeywords = detectCrisis(messageText);
    if (crisisKeywords.length > 0) {
      // Show crisis resources immediately
      const crisisMessage: Message = { 
        role: "assistant", 
        content: CRISIS_RESOURCES, 
        isCrisisResource: true 
      };
      setMessages(prev => [...prev, { role: "user", content: messageText }, crisisMessage]);
      setInput("");
      
      // Log crisis detection
      let convId = activeConversationId;
      if (!convId) {
        const { data: conv } = await supabase
          .from("chat_conversations")
          .insert({ user_id: user!.id, title: generateTitle(messageText) })
          .select("id")
          .single();
        if (conv) convId = conv.id;
      }
      if (convId) {
        await logCrisisDetection(convId, messageText, crisisKeywords);
        await saveMessage(convId, "user", messageText);
        await saveMessage(convId, "assistant", CRISIS_RESOURCES);
      }
      setShowQuickActions(false);
      return;
    }

    // Create or get conversation
    let convId = activeConversationId;
    if (!convId) {
      const { data: conv } = await supabase
        .from("chat_conversations")
        .insert({ user_id: user!.id, title: generateTitle(messageText) })
        .select("id")
        .single();
      if (!conv) return;
      convId = conv.id;
      setActiveConversationId(convId);
    }

    const userMessage: Message = { role: "user", content: messageText };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setShowQuickActions(false);
    let assistantContent = "";

    // Save user message
    await saveMessage(convId, "user", messageText);

    try {
      const response = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })) }),
      });

      if (!response.ok) {
        if (response.status === 429) throw new Error("Too many requests. Please wait a moment. 🙏");
        if (response.status === 402) throw new Error("Service temporarily unavailable.");
        throw new Error("Failed to connect.");
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, nl);
          textBuffer = textBuffer.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ") || line.startsWith(":") || line.trim() === "") continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const content = JSON.parse(jsonStr).choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
                return [...prev, { role: "assistant", content: assistantContent }];
              });
            }
          } catch { textBuffer = line + "\n" + textBuffer; break; }
        }
      }

      // Save assistant response
      if (assistantContent) {
        await saveMessage(convId, "assistant", assistantContent);
        loadConversations();
        // Speak the response
        speakText(assistantContent);
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: error instanceof Error ? error.message : "Failed to send." });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 86400000) return "Today";
    if (diff < 172800000) return "Yesterday";
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  const lastAssistantReply =
    [...messages].reverse().find(m => m.role === "assistant" && !m.isCrisisResource)?.content ?? "";

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-3xl font-bold text-foreground mb-1 flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-primary" />
              MindfulAI
              {isSpeaking && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="flex items-center gap-1 ml-1"
                >
                  <motion.div
                    className="w-2 h-2 rounded-full bg-primary"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                  />
                  <motion.div
                    className="w-2 h-2 rounded-full bg-primary"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div
                    className="w-2 h-2 rounded-full bg-primary"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                  />
                </motion.span>
              )}
            </h2>
            <p className="text-muted-foreground text-sm">Your compassionate AI wellness companion</p>
          </div>
          {user && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowLive(true);
                  setTtsEnabled(true);
                }}
                className="gap-1.5 border-primary/40 bg-gradient-to-r from-primary/10 to-accent/10 text-primary hover:from-primary/20 hover:to-accent/20"
              >
                <Waves className="w-4 h-4" />
                Live
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTtsEnabled(!ttsEnabled)}
                    className={cn("gap-1.5", ttsEnabled ? "text-primary" : "text-muted-foreground")}
                  >
                    {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">{ttsEnabled ? "Disable voice responses" : "Enable voice responses"}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowVoiceSettings(v => !v)}
                    className={cn("gap-1.5", showVoiceSettings && "text-primary")}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Voice & narration settings</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowGuidedBreathing(true)}
                    className="gap-1.5 border-calm/40 bg-calm/10 text-calm hover:bg-calm/20"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Breathe
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Guided breathing exercise</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDailyCheckin(true)}
                    className="gap-1.5 border-warmth/40 bg-warmth/10 text-warmth hover:bg-warmth/20"
                  >
                    <Activity className="w-4 h-4" />
                    Check-in
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Daily wellness check-in</TooltipContent>
              </Tooltip>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHistory(!showHistory)}
                className="gap-1.5"
              >
                <MessageSquare className="w-4 h-4" />
                History
                {conversations.length > 0 && (
                  <span className="ml-1 text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                    {conversations.length}
                  </span>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={startNewChat} className="gap-1.5">
                <Plus className="w-4 h-4" /> New Chat
              </Button>
            </div>
          )}
        </motion.div>

        {/* Voice & narration settings */}
        <AnimatePresence>
          {showVoiceSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Card className="glass-card p-4 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">Narrator voice</p>
                    <p className="text-xs text-muted-foreground">
                      Using your device's built-in voices ({voices.length} available)
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={previewVoice} className="gap-1.5">
                    <Play className="w-3.5 h-3.5" /> Preview
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Voice</label>
                  <Select value={voiceName} onValueChange={setVoiceName}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {getVoicePool(voices).map(voice => (
                        <SelectItem key={voice.name} value={voice.name}>
                          {voice.name} ({voice.lang})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground flex justify-between">
                      <span>Speed</span>
                      <span>{speechRate.toFixed(2)}×</span>
                    </label>
                    <Slider
                      value={[speechRate]}
                      min={0.5}
                      max={1.5}
                      step={0.05}
                      onValueChange={([value]) => setSpeechRate(value ?? 0.95)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground flex justify-between">
                      <span>Pitch</span>
                      <span>{speechPitch.toFixed(2)}</span>
                    </label>
                    <Slider
                      value={[speechPitch]}
                      min={0.5}
                      max={1.5}
                      step={0.05}
                      onValueChange={([value]) => setSpeechPitch(value ?? 1)}
                    />
                  </div>
                </div>

                {/* Voice Presets */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground">Quick Presets</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "calm", label: "Calm", icon: Heart, rate: 0.85, pitch: 0.95 },
                      { id: "morning", label: "Morning", icon: Sun, rate: 1.0, pitch: 1.05 },
                      { id: "bedtime", label: "Bedtime", icon: Moon, rate: 0.8, pitch: 0.9 },
                      { id: "motivated", label: "Motivated", icon: Zap, rate: 1.1, pitch: 1.1 },
                    ].map(preset => (
                      <Button
                        key={preset.id}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSpeechRate(preset.rate);
                          setSpeechPitch(preset.pitch);
                          speakText(`This is the ${preset.label.toLowerCase()} voice preset.`, true);
                        }}
                        className="gap-1.5 py-2 text-xs h-auto"
                      >
                        <preset.icon className="w-3.5 h-3.5" />
                        <span>{preset.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Uses your operating system's built-in text-to-speech voices. No internet required.
                </p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conversation History Sidebar */}
        <AnimatePresence>
          {showHistory && conversations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Card className="glass-card p-3">
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {conversations.map(conv => (
                    <div
                      key={conv.id}
                      className={cn(
                        "flex items-center justify-between gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors group",
                        activeConversationId === conv.id ? "bg-primary/10 text-primary" : "hover:bg-accent"
                      )}
                    >
                      <div className="flex-1 min-w-0" onClick={() => { if (editingConvId !== conv.id) loadConversation(conv.id); }}>
                        {editingConvId === conv.id ? (
                          <input
                            autoFocus
                            className="text-sm font-medium w-full bg-transparent border-b border-primary outline-none py-0.5"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={() => renameConversation(conv.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") renameConversation(conv.id);
                              if (e.key === "Escape") setEditingConvId(null);
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <p className="text-sm font-medium truncate">{conv.title}</p>
                        )}
                        <p className="text-[10px] text-muted-foreground">{formatDate(conv.updated_at)}</p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
                          onClick={(e) => { e.stopPropagation(); setEditingConvId(conv.id); setEditingTitle(conv.title); }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                          onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="glass-card overflow-hidden">
          {/* Disclaimer */}
          <div className="bg-warmth/30 p-2.5 flex items-start gap-2 text-xs border-b border-border/30">
            <AlertCircle className="w-3.5 h-3.5 text-warmth-foreground flex-shrink-0 mt-0.5" />
            <p className="text-warmth-foreground">MindfulAI is for support only — not a replacement for professional care. In crisis, call Tele-MANAS 14416 or KIRAN 1800-599-0019 (India).</p>
          </div>

          {!user && (
            <div className="bg-primary/10 p-3 flex items-center justify-between gap-3 border-b border-border">
              <div className="flex items-center gap-2">
                <LogIn className="w-4 h-4 text-primary" />
                <p className="text-sm text-foreground">Sign in to chat with MindfulAI</p>
              </div>
              <Link to="/auth"><Button size="sm" className="gradient-calm text-primary-foreground">Sign In</Button></Link>
            </div>
          )}

          {/* Messages */}
          <div className="h-[500px] overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="w-20 h-20 rounded-2xl gradient-calm flex items-center justify-center mb-5 shadow-glow"
                >
                  <Bot className="w-10 h-10 text-primary-foreground" />
                </motion.div>
                <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                  {latestMood && MOOD_GREETINGS[latestMood] ? `${MOOD_GREETINGS[latestMood].emoji} Hello` : "Hello, I'm MindfulAI"}
                </h3>
                <p className="text-muted-foreground max-w-md text-sm mb-6">
                  {!user
                    ? "Sign in to start a conversation."
                    : latestMood && MOOD_GREETINGS[latestMood]
                      ? MOOD_GREETINGS[latestMood].greeting
                      : "Your safe space to explore thoughts and feelings. Everything here stays between us. How can I support you today?"}
                </p>

                {/* Quick Action Chips */}
                {user && showQuickActions && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="w-full max-w-md"
                  >
                    <p className="text-xs text-muted-foreground mb-3 text-center">Quick start:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {QUICK_ACTIONS.map((action, i) => (
                        <motion.button
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.05 }}
                          onClick={() => sendMessage(action.message)}
                          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border/50 bg-card/50 hover:bg-accent hover:border-primary/30 transition-all text-left text-sm group"
                        >
                          <span className="text-lg">{action.icon}</span>
                          <span className="text-muted-foreground group-hover:text-foreground transition-colors">{action.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={cn("flex gap-3 group", message.role === "user" ? "flex-row-reverse" : "")}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm",
                  message.role === "user" ? "bg-primary" : "gradient-calm"
                )}>
                  {message.role === "user" ? <User className="w-4 h-4 text-primary-foreground" /> : <Bot className="w-4 h-4 text-primary-foreground" />}
                </div>
                <div className="flex flex-col gap-1 max-w-[80%]">
                  <div className={cn(
                    "rounded-2xl px-4 py-3 relative",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : message.isCrisisResource
                        ? "bg-destructive/10 text-destructive border border-destructive/20 rounded-tl-sm"
                        : "bg-secondary text-secondary-foreground rounded-tl-sm"
                  )}>
                    {message.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                  <div className={cn(
                    "flex items-center gap-2 px-1 opacity-0 group-hover:opacity-100 transition-opacity",
                    message.role === "user" ? "flex-row-reverse" : ""
                  )}>
                    {message.created_at && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {formatTime(message.created_at)}
                      </span>
                    )}
                    {message.role === "assistant" && !message.isCrisisResource && (
                      <>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => copyMessage(message.content, `msg-${index}`)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                              {copiedId === `msg-${index}` ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top">Copy</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => (isSpeaking ? stopSpeaking() : speakText(message.content))}
                              disabled={!ttsEnabled}
                              className={cn("text-muted-foreground hover:text-foreground transition-colors", isSpeaking && "text-primary")}
                            >
                              {isSpeaking ? <VolumeX className="w-3.5 h-3.5 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top">{isSpeaking ? "Stop reading" : "Read aloud"}</TooltipContent>
                        </Tooltip>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="w-8 h-8 rounded-full gradient-calm flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Bot className="w-4 h-4 text-primary-foreground" />
                </div>
                <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1.5 items-center">
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 rounded-full bg-muted-foreground/50"
                          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground ml-1">MindfulAI is thinking...</span>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border/50 bg-card/50">
            <div className="flex gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={toggleListening}
                    disabled={isLoading || !user}
                    aria-label={isListening ? "Stop voice input" : "Start voice input"}
                    className={cn("h-[50px] w-[50px] transition-colors", isListening && "bg-primary/10 text-primary border-primary/30")}
                  >
                    {isListening ? <MicOff className="w-5 h-5 animate-pulse text-primary" /> : <Mic className="w-5 h-5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">{isListening ? "Listening... click to stop" : "Voice input (dictation)"}</TooltipContent>
              </Tooltip>
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder={user ? (isListening ? "Listening..." : "Share what's on your mind...") : "Sign in to chat..."}
                className="min-h-[50px] max-h-[120px] resize-none bg-background flex-1"
                disabled={isLoading || !user}
              />
              <Button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading || !user}
                size="icon"
                className="h-[50px] w-[50px] gradient-calm text-primary-foreground shadow-md hover:shadow-lg transition-shadow"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
            </div>
            {isListening && (
              <p className="text-xs text-primary mt-2 flex items-center gap-1">
                <Mic className="w-3.5 h-3.5 animate-pulse" />
                Listening... speak naturally. Click microphone again to stop.
              </p>
            )}
          </div>
        </Card>
      </div>

      <MindfulAILive
        open={showLive}
        onClose={() => setShowLive(false)}
        isListening={isListening}
        isSpeaking={isSpeaking}
        isLoading={isLoading}
        transcript={input}
        lastReply={lastAssistantReply}
        voices={voices}
        voiceName={voiceName}
        voiceNotice={null}
        onVoiceChange={setVoiceName}
        onToggleMic={toggleListening}
        onStopSpeaking={stopSpeaking}
        onSend={(text) => { sendMessage(text); }}
      />

      {/* Guided Breathing Modal */}
      <GuidedBreathing
        open={showGuidedBreathing}
        onClose={() => setShowGuidedBreathing(false)}
      />

      {/* Daily Check-in Modal */}
      <AnimatePresence>
        {showDailyCheckin && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowDailyCheckin(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Daily Check-in"
          >
            <motion.div
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-card rounded-2xl shadow-2xl border border-border"
            >
              <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-warmth/10 to-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warmth to-primary flex items-center justify-center">
                    <Activity className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Daily Check-in</h3>
                    <p className="text-xs text-muted-foreground">How are you feeling right now?</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setShowDailyCheckin(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="p-6 space-y-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">Tap a mood to log your check-in</p>
                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {[
                      { mood: "great", label: "Great", emoji: "🌟", color: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300" },
                      { mood: "good", label: "Good", emoji: "😊", color: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300" },
                      { mood: "okay", label: "Okay", emoji: "🌤️", color: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300" },
                      { mood: "low", label: "Low", emoji: "💙", color: "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300" },
                      { mood: "struggling", label: "Hard", emoji: "🤗", color: "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300" },
                    ].map(m => (
                      <button
                        key={m.mood}
                        type="button"
                        onClick={() => {
                          setShowDailyCheckin(false);
                          toast({
                            title: "Check-in logged",
                            description: `You're feeling ${m.label.toLowerCase()}. Thanks for sharing!`,
                          });
                          // Could save to database here
                        }}
                        className={`relative aspect-square rounded-xl ${m.color} flex flex-col items-center justify-center gap-0.5 transition-all hover:scale-105 hover:shadow-lg active:scale-95`}
                      >
                        <span className="text-xl sm:text-2xl">{m.emoji}</span>
                        <span className="text-[10px] sm:text-xs font-medium">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground text-center mb-3">
                    Need more support? You can always chat with MindfulAI or reach out to a helpline.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setShowDailyCheckin(false)}
                    >
                      Maybe later
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 gradient-calm text-primary-foreground"
                      onClick={() => { setShowDailyCheckin(false); sendMessage("I'd like to talk about how I'm feeling"); }}
                    >
                      Chat with MindfulAI
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </TooltipProvider>
  );
};

export default IntegratedChat;