import { useState, useEffect, useCallback } from "react";
import { 
  Wind, Leaf, Moon, Sun, Coffee, Dumbbell, Heart, Brain, 
  Music, BookOpen, Zap, Droplet, Sparkles, Timer, Users,
  Play, Pause, RotateCcw, Volume2, VolumeX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "@/components/ScrollReveal";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface SelfCarePractice {
  id: string;
  icon: typeof Wind;
  title: string;
  description: string;
  longDescription: string;
  color: string;
  category: 'physical' | 'mental' | 'emotional' | 'social' | 'spiritual';
  duration: string;
  difficulty: 'easy' | 'medium' | 'hard';
  steps: string[];
  benefits: string[];
  audioUrl?: string;
}

const practices: SelfCarePractice[] = [
  {
    id: "breathing-478",
    icon: Wind,
    title: "4-7-8 Breathing",
    description: "Calm your nervous system in 2 minutes",
    longDescription: "The 4-7-8 breathing technique, developed by Dr. Andrew Weil, acts as a natural tranquilizer for the nervous system. It helps reduce anxiety, lower heart rate, and prepare for sleep.",
    color: "bg-calm/10 text-calm",
    category: "mental",
    duration: "2 min",
    difficulty: "easy",
    steps: [
      "Sit comfortably with your back straight",
      "Place tip of tongue against ridge behind upper front teeth",
      "Exhale completely through mouth, making a whoosh sound",
      "Close mouth, inhale quietly through nose for 4 counts",
      "Hold breath for 7 counts",
      "Exhale through mouth for 8 counts (whoosh sound)",
      "Repeat 4 cycles total"
    ],
    benefits: ["Reduces anxiety", "Lowers blood pressure", "Improves sleep", "Manages stress response"],
  },
  {
    id: "box-breathing",
    icon: Wind,
    title: "Box Breathing",
    description: "Equal-count breathing for focus and calm",
    longDescription: "Used by Navy SEALs and elite athletes, box breathing creates rhythm and balance. Each phase is equal, creating a 'box' pattern that regulates the autonomic nervous system.",
    color: "bg-primary/10 text-primary",
    category: "mental",
    duration: "3 min",
    difficulty: "easy",
    steps: [
      "Sit upright, feet flat on floor",
      "Exhale completely",
      "Inhale through nose for 4 counts",
      "Hold for 4 counts",
      "Exhale through mouth for 4 counts",
      "Hold empty for 4 counts",
      "Repeat for 4-5 minutes"
    ],
    benefits: ["Improves focus", "Reduces stress", "Regulates emotions", "Enhances performance"],
  },
  {
    id: "body-scan",
    icon: Brain,
    title: "Body Scan Meditation",
    description: "Progressive relaxation from head to toe",
    longDescription: "Body scanning builds interoceptive awareness—your ability to sense internal body states. This practice reduces physical tension and helps you recognize stress signals early.",
    color: "bg-purple/10 text-purple",
    category: "mental",
    duration: "10 min",
    difficulty: "easy",
    steps: [
      "Lie down or sit comfortably",
      "Close eyes, take 3 deep breaths",
      "Bring attention to crown of head",
      "Notice sensations: tingling, warmth, pressure",
      "Slowly move down: forehead, eyes, jaw, neck",
      "Continue: shoulders, arms, hands, chest, abdomen",
      "Hips, thighs, knees, calves, feet, toes",
      "Rest in whole-body awareness for 1 minute"
    ],
    benefits: ["Reduces chronic pain", "Improves sleep", "Increases body awareness", "Lowers cortisol"],
  },
  {
    id: "gratitude-journal",
    icon: Heart,
    title: "Gratitude Journaling",
    description: "Rewire your brain for positivity",
    longDescription: "Regular gratitude practice increases dopamine and serotonin, literally rewiring neural pathways. Research shows 3 weeks of daily gratitude increases happiness by 25% and reduces depression symptoms.",
    color: "bg-rose-500/10 text-rose-500",
    category: "emotional",
    duration: "5 min",
    difficulty: "easy",
    steps: [
      "Set aside 5 minutes (morning or evening)",
      "Write 3 specific things you're grateful for",
      "Include WHY each matters to you",
      "Feel the appreciation as you write",
      "Review weekly to notice patterns",
      "Share one with someone when possible"
    ],
    benefits: ["Increases happiness", "Improves relationships", "Better sleep", "Reduces materialism"],
  },
  {
    id: "morning-pages",
    icon: BookOpen,
    title: "Morning Pages",
    description: "Stream-of-consciousness writing for clarity",
    longDescription: "From Julia Cameron's 'The Artist's Way', morning pages are 3 pages of longhand, stream-of-consciousness writing done first thing. They clear mental clutter and unlock creativity.",
    color: "bg-warmth text-warmth-foreground",
    category: "mental",
    duration: "15 min",
    difficulty: "medium",
    steps: [
      "Wake up, get pen and paper (not digital)",
      "Write 3 full pages without stopping",
      "Don't edit, judge, or censor",
      "Write whatever comes: complaints, dreams, lists",
      "If stuck, write 'I don't know what to write'",
      "Don't re-read for at least 8 weeks",
      "Trust the process"
    ],
    benefits: ["Clears mental clutter", "Unlocks creativity", "Reduces anxiety", "Identifies patterns"],
  },
  {
    id: "progressive-relaxation",
    icon: Sparkles,
    title: "Progressive Muscle Relaxation",
    description: "Tense and release each muscle group",
    longDescription: "PMR teaches you to recognize the difference between tension and relaxation. By deliberately tensing muscles, you can achieve deeper relaxation than trying to relax directly.",
    color: "bg-amber/10 text-amber",
    category: "physical",
    duration: "12 min",
    difficulty: "easy",
    steps: [
      "Sit or lie down comfortably",
      "Start with feet: curl toes tight (5 sec), release (10 sec)",
      "Calves: point toes, tense, release",
      "Thighs: squeeze, release",
      "Glutes: tighten, release",
      "Abdomen: suck in, release",
      "Hands: make fists, release",
      "Arms: flex biceps, release",
      "Shoulders: shrug to ears, release",
      "Face: scrunch face, release",
      "Rest in full-body relaxation"
    ],
    benefits: ["Reduces physical tension", "Improves sleep", "Lowers anxiety", "Manages chronic pain"],
  },
  {
    id: "nature-walk",
    icon: Leaf,
    title: "Mindful Nature Walk",
    description: "Forest bathing for mental restoration",
    longDescription: "Shinrin-yoku (forest bathing) reduces cortisol, lowers blood pressure, and boosts NK cells. Even 20 minutes in nature significantly improves mood and cognitive function.",
    color: "bg-emerald/10 text-emerald",
    category: "spiritual",
    duration: "20 min",
    difficulty: "easy",
    steps: [
      "Find a natural setting (park, trail, garden)",
      "Leave phone on silent or at home",
      "Walk slowly, no destination",
      "Engage 5 senses: see colors, hear birds, smell air",
      "Feel ground under feet, breeze on skin",
      "Notice details: bark texture, leaf patterns",
      "If mind wanders, gently return to senses",
      "End with 3 deep breaths of gratitude"
    ],
    benefits: ["Boosts immune function", "Reduces rumination", "Improves attention", "Increases vitality"],
  },
  {
    id: "digital-sunset",
    icon: Moon,
    title: "Digital Sunset",
    description: "Screen-free hour before bed",
    longDescription: "Blue light suppresses melatonin by 50%. A digital sunset protects your circadian rhythm, improves sleep quality, and creates space for reflection and connection.",
    color: "bg-indigo/10 text-indigo",
    category: "physical",
    duration: "60 min",
    difficulty: "medium",
    steps: [
      "Set alarm for 1 hour before bedtime",
      "Put phone on charger outside bedroom",
      "Dim lights or use warm/red bulbs",
      "Choose analog activity: read, stretch, journal",
      "If needed, use blue-light blocking glasses",
      "Notice sleep quality improvement after 1 week"
    ],
    benefits: ["Better sleep quality", "Faster sleep onset", "More vivid dreams", "Morning alertness"],
  },
  {
    id: "movement-snack",
    icon: Dumbbell,
    title: "Movement Snacks",
    description: "2-minute micro-workouts throughout day",
    longDescription: "Sitting for 8+ hours increases mortality risk similar to smoking. Movement snacks—brief bursts of activity—improve glucose metabolism, mood, and focus without requiring a gym session.",
    color: "bg-orange/10 text-orange",
    category: "physical",
    duration: "2 min x 5/day",
    difficulty: "easy",
    steps: [
      "Set timer for every 90 minutes",
      "Choose 1: squats, pushups, jumping jacks, stairs",
      "Do for 2 minutes at comfortable intensity",
      "Breathe deeply throughout",
      "Notice energy shift afterward",
      "Track streak in habit app"
    ],
    benefits: ["Improves metabolism", "Boosts mood", "Increases focus", "Reduces stiffness"],
  },
  {
    id: "loving-kindness",
    icon: Heart,
    title: "Loving-Kindness Meditation",
    description: "Cultivate compassion for self and others",
    longDescription: "Metta meditation increases positive emotions, social connection, and self-compassion. Research shows it reduces PTSD symptoms, chronic pain, and implicit bias while increasing telomere length.",
    color: "bg-rose/10 text-rose",
    category: "emotional",
    duration: "10 min",
    difficulty: "medium",
    steps: [
      "Sit comfortably, close eyes",
      "Start with yourself: 'May I be safe, healthy, happy, at ease'",
      "Repeat slowly, feeling each wish",
      "Extend to loved one: 'May you be...'",
      "Extend to neutral person (cashier, neighbor)",
      "Extend to difficult person (if ready)",
      "Extend to all beings everywhere",
      "Rest in open-hearted awareness"
    ],
    benefits: ["Increases compassion", "Reduces self-criticism", "Improves relationships", "Lowers inflammation"],
  },
  {
    id: "cold-exposure",
    icon: Droplet,
    title: "Cold Exposure",
    description: "Cold shower or face plunge for resilience",
    longDescription: "Brief cold exposure activates brown fat, increases norepinephrine 200-300%, and builds stress resilience through hormesis. Start with 30 seconds cold at end of shower.",
    color: "bg-cyan/10 text-cyan",
    category: "physical",
    duration: "1-3 min",
    difficulty: "hard",
    steps: [
      "Start with normal warm shower",
      "Last 30 seconds: turn to coldest setting",
      "Focus on slow, controlled breathing",
      "Gradually increase duration weekly",
      "Try face plunge: bowl of ice water, 10 sec",
      "Always warm up gradually afterward",
      "Consult doctor if heart condition"
    ],
    benefits: ["Boosts alertness", "Improves circulation", "Reduces inflammation", "Builds mental toughness"],
  },
  {
    id: "social-connection",
    icon: Users,
    title: "Intentional Connection",
    description: "Quality time with people who matter",
    longDescription: "Social connection is the #1 predictor of longevity and happiness—stronger than exercise or diet. Prioritizing deep connection over breadth protects against depression and cognitive decline.",
    color: "bg-sky/10 text-sky",
    category: "social",
    duration: "30 min",
    difficulty: "easy",
    steps: [
      "Identify 3 people you want closer connection with",
      "Schedule weekly 30-min call/meetup (no multitasking)",
      "Ask meaningful questions: 'What's been on your mind?'",
      "Listen without fixing or judging",
      "Share vulnerably yourself",
      "Express appreciation specifically",
      "Follow up on previous conversations"
    ],
    benefits: ["Increases longevity", "Reduces depression risk", "Improves immune function", "Buffers stress"],
  },
  {
    id: "creative-expression",
    icon: Sparkles,
    title: "Creative Expression",
    description: "Art, music, or writing without judgment",
    longDescription: "Creative flow states reduce cortisol, increase dopamine, and access parts of the brain that verbal processing can't reach. The goal isn't art—it's expression.",
    color: "bg-violet/10 text-violet",
    category: "emotional",
    duration: "20 min",
    difficulty: "easy",
    steps: [
      "Choose medium: doodling, coloring, music, clay",
      "Set timer for 20 minutes",
      "No audience, no evaluation",
      "Focus on process, not product",
      "If inner critic appears, thank it and continue",
      "Notice how you feel before vs after"
    ],
    benefits: ["Reduces stress", "Processes emotions", "Increases flow states", "Builds self-trust"],
  },
];

const categories = [
  { id: 'all', label: 'All', icon: Sparkles },
  { id: 'physical', label: 'Physical', icon: Dumbbell },
  { id: 'mental', label: 'Mental', icon: Brain },
  { id: 'emotional', label: 'Emotional', icon: Heart },
  { id: 'social', label: 'Social', icon: Users },
  { id: 'spiritual', label: 'Spiritual', icon: Leaf },
];

const SelfCarePage = () => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'physical' | 'mental' | 'emotional' | 'social' | 'spiritual'>('all');
  const [selectedPractice, setSelectedPractice] = useState<SelfCarePractice | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'running' | 'paused' | 'complete'>('idle');
  const [timer, setTimer] = useState(0);

  const filteredPractices = activeCategory === 'all' 
    ? practices 
    : practices.filter(p => p.category === activeCategory);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startGuided = (practice: SelfCarePractice) => {
    setSelectedPractice(practice);
    setPhase('running');
    setCurrentStep(0);
    setTimer(0);
    setIsPlaying(true);
  };

  const nextStep = () => {
    if (selectedPractice && currentStep < selectedPractice.steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setPhase('complete');
      setIsPlaying(false);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  useEffect(() => {
    if (phase === 'running') {
      const interval = setInterval(() => setTimer(t => t + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [phase]);

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <ScrollReveal className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full mb-4">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Self-Care Practices</span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Nurture Every Dimension
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore {practices.length} evidence-based practices across 6 dimensions of wellness.
            Filter by category, start guided sessions, and build your personal toolkit.
          </p>
        </ScrollReveal>

        {/* Category Tabs */}
        <ScrollReveal delay={100} variant="up">
          <div className="mb-8">
            <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
              <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 gap-2 bg-muted/50 p-1 rounded-xl">
                {categories.map(cat => (
                  <TabsTrigger 
                    key={cat.id} 
                    value={cat.id}
                    className="gap-2 px-3 py-2 text-sm data-[state=active]:bg-background data-[state=active]:shadow-soft"
                  >
                    <cat.icon className="w-4 h-4" />
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </ScrollReveal>

        {/* Practice Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPractices.map((practice, index) => (
            <ScrollReveal key={practice.id} delay={index * 50} variant="scale">
              <Card className="glass-card h-full flex flex-col hover:border-primary/30 transition-all duration-300 group">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl ${practice.color} flex items-center justify-center flex-shrink-0`}>
                        <practice.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="font-serif text-lg">{practice.title}</CardTitle>
                          <Badge variant="secondary" className={cn("text-[10px]", 
                            practice.difficulty === 'easy' && 'bg-emerald-500/10 text-emerald-500',
                            practice.difficulty === 'medium' && 'bg-amber-500/10 text-amber-500',
                            practice.difficulty === 'hard' && 'bg-destructive/10 text-destructive'
                          )}>
                            {practice.difficulty}
                          </Badge>
                        </div>
                        <CardDescription className="mt-1">{practice.description}</CardDescription>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs text-muted-foreground">{practice.duration}</div>
                      <Badge variant="outline" className="mt-1 text-[10px] capitalize">{practice.category}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="flex-1 space-y-3">
                    <div>
                      <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Benefits</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {practice.benefits.map((benefit, i) => (
                          <Badge key={i} variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/10">
                            {benefit}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-border/30 flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 gap-1.5"
                      onClick={() => startGuided(practice)}
                    >
                      <Play className="w-4 h-4" />
                      Start
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => setSelectedPractice(practice)}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        {filteredPractices.length === 0 && (
          <ScrollReveal variant="scale">
            <Card className="glass-card p-12 text-center">
              <CardContent className="max-w-md mx-auto">
                <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="font-serif text-2xl font-bold text-foreground mb-2">No practices in this category</h3>
                <p className="text-muted-foreground mb-6">Try selecting a different category.</p>
                <Button variant="outline" onClick={() => setActiveCategory('all')}>View All</Button>
              </CardContent>
            </Card>
          </ScrollReveal>
        )}

        {/* Guided Session Modal */}
        <AnimatePresence>
          {selectedPractice && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => { setSelectedPractice(null); setPhase('idle'); }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-background rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
                onClick={e => e.stopPropagation()}
              >
                <div className="p-6 md:p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl ${selectedPractice.color} flex items-center justify-center`}>
                        <selectedPractice.icon className="w-7 h-7" />
                      </div>
                      <div>
                        <h2 className="font-serif text-2xl font-bold text-foreground">{selectedPractice.title}</h2>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> {selectedPractice.duration}</span>
                          <span className="flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> {selectedPractice.steps.length} steps</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => { setSelectedPractice(null); setPhase('idle'); }} className="p-2 rounded-xl hover:bg-muted transition-colors">
                      <RotateCcw className="w-5 h-5 text-muted-foreground" />
                    </button>
                  </div>

                  {phase === 'idle' && (
                    <div className="space-y-6">
                      <div className="bg-muted/50 rounded-xl p-6">
                        <h3 className="font-serif text-lg font-semibold mb-3">About this practice</h3>
                        <p className="text-muted-foreground mb-4">{selectedPractice.longDescription}</p>
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div className="p-3 bg-background rounded-lg">
                            <div className="text-2xl font-bold text-foreground">{selectedPractice.steps.length}</div>
                            <div className="text-xs text-muted-foreground">Steps</div>
                          </div>
                          <div className="p-3 bg-background rounded-lg">
                            <div className="text-2xl font-bold text-foreground">{selectedPractice.duration}</div>
                            <div className="text-xs text-muted-foreground">Duration</div>
                          </div>
                          <div className="p-3 bg-background rounded-lg">
                            <div className="text-2xl font-bold text-foreground capitalize">{selectedPractice.difficulty}</div>
                            <div className="text-xs text-muted-foreground">Difficulty</div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-serif text-lg font-semibold mb-3">Benefits</h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedPractice.benefits.map((b, i) => (
                            <Badge key={i} variant="secondary" className="bg-primary/10 text-primary">{b}</Badge>
                          ))}
                        </div>
                      </div>

                      <Button 
                        onClick={() => { setPhase('running'); setTimer(0); }}
                        className="w-full gradient-calm text-primary-foreground py-3 text-lg"
                        size="lg"
                      >
                        <Play className="w-5 h-5 mr-2" />
                        Begin Guided Session
                      </Button>
                    </div>
                  )}

                  {(phase === 'running' || phase === 'paused' || phase === 'complete') && (
                    <div className="space-y-6">
                      {/* Progress */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Step {currentStep + 1} of {selectedPractice.steps.length}</span>
                          <span className="text-sm text-muted-foreground font-mono">{formatTime(timer)}</span>
                        </div>
                        <Progress value={((currentStep + 1) / selectedPractice.steps.length) * 100} className="h-2" />
                      </div>

                      {/* Current Step */}
                      <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-muted/50 rounded-2xl p-8 text-center"
                      >
                        <div className="text-4xl font-serif font-bold text-foreground mb-2">
                          {currentStep + 1}
                        </div>
                        <p className="text-lg text-foreground leading-relaxed whitespace-pre-line">
                          {selectedPractice.steps[currentStep]}
                        </p>
                      </motion.div>

                      {/* Controls */}
                      <div className="flex items-center justify-center gap-4">
                        {phase !== 'complete' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="lg"
                              onClick={prevStep}
                              disabled={currentStep === 0}
                              className="gap-2"
                            >
                              <RotateCcw className="w-5 h-5" />
                              Previous
                            </Button>
                            <Button 
                              variant={phase === 'running' ? "secondary" : "default"}
                              size="lg"
                              onClick={() => setPhase(phase === 'running' ? 'paused' : 'running')}
                              className="gap-2 w-24"
                            >
                              {phase === 'running' ? (
                                <>
                                  <Pause className="w-5 h-5" />
                                  Pause
                                </>
                              ) : (
                                <>
                                  <Play className="w-5 h-5" />
                                  Resume
                                </>
                              )}
                            </Button>
                            <Button 
                              size="lg"
                              onClick={nextStep}
                              className="gap-2 gradient-calm text-primary-foreground"
                            >
                              Next
                              <RotateCcw className="w-5 h-5" />
                            </Button>
                          </>
                        )}

                        {phase === 'complete' && (
                          <div className="flex flex-col items-center gap-4 w-full">
                            <motion.div
                              initial={{ scale: 0.8 }}
                              animate={{ scale: 1 }}
                              className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center"
                            >
                              <Sparkles className="w-10 h-10 text-emerald-500" />
                            </motion.div>
                            <h3 className="font-serif text-2xl font-bold">Practice Complete!</h3>
                            <p className="text-muted-foreground">You completed {selectedPractice.title}. Great work! 🎉</p>
                            <div className="flex gap-3 w-full">
                              <Button 
                                variant="outline" 
                                onClick={() => { setSelectedPractice(null); setPhase('idle'); }}
                                className="flex-1"
                              >
                                Done
                              </Button>
                              <Button 
                                onClick={() => { setCurrentStep(0); setPhase('running'); setTimer(0); }}
                                className="flex-1 gradient-calm text-primary-foreground"
                              >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Repeat
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SelfCarePage;