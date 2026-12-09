import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AppSidebar from "@/components/AppSidebar";
import MobileBottomNav from "@/components/MobileBottomNav";
import IntegratedDashboard from "@/components/IntegratedDashboard";
import IntegratedMoodTracker from "@/components/IntegratedMoodTracker";
import IntegratedChat from "@/components/IntegratedChat";
import ResourcesSection from "@/components/ResourcesSection";
import SelfCareSection from "@/components/SelfCareSection";
import MeditationSection from "@/components/MeditationSection";
import RecommendationsSection from "@/components/RecommendationsSection";
import ProfileSettings from "@/components/ProfileSettings";
import { motion, AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { speakWelcomeGreeting, greetOnFirstGesture } from "@/lib/voiceGreeting";
import { toast } from "sonner";

// Heavy components - lazy loaded with ErrorBoundary
const IntegratedGratitude = lazy(() => import("@/components/IntegratedGratitude"));
const IntegratedCourses = lazy(() => import("@/components/IntegratedCourses"));
const EmotionEngine = lazy(() => import("@/components/EmotionEngine"));
const RealMoodAnalytics = lazy(() => import("@/components/RealMoodAnalytics"));
const AudioLibrary = lazy(() => import("@/components/AudioLibrary"));
const XPSystem = lazy(() => import("@/components/XPSystem"));
const CommunityForum = lazy(() => import("@/components/CommunityForum"));

const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-64">
    <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
  </div>
);

const WrappedComponent = ({ children }: { children: React.ReactNode }) => (
  <ErrorBoundary>
    <Suspense fallback={<LoadingSpinner />}>
      {children}
    </Suspense>
  </ErrorBoundary>
);

const MainApp = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState(searchParams.get("section") || "dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { isOnline } = useOfflineSync();

  // Gate: redirect to onboarding if the user has no preferences row yet.
  const { data: prefs, isLoading: prefsLoading } = useQuery({
    queryKey: ["user-preferences", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("user_preferences").select("user_id").eq("user_id", user!.id).maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!loading && !user) navigate("/auth", { replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && !prefsLoading && prefs === null) {
      navigate("/onboarding", { replace: true });
    }
  }, [user, prefs, prefsLoading, navigate]);

  // Sync ?section= param
  useEffect(() => {
    const s = searchParams.get("section");
    if (s && s !== activeSection) setActiveSection(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSectionChange = (id: string) => {
    setActiveSection(id);
    const next = new URLSearchParams(searchParams);
    next.set("section", id);
    setSearchParams(next, { replace: true });
  };

  useEffect(() => { window.scrollTo(0, 0); }, [activeSection]);

  // Automatic spoken welcome after login — no manual setup needed. The flag is
  // in-memory, so each fresh load / login greets once, then stays quiet for the
  // rest of the visit. Also retries on the first user gesture, since Chrome
  // blocks autoplay speech until the page has been interacted with.
  useEffect(() => {
    if (loading || !user) return;
    // If narration is muted, let the user know once per session instead of
    // leaving them wondering why it's silent.
    try {
      if (localStorage.getItem("mp-tts-enabled") === "false" && !sessionStorage.getItem("mp-mute-notice")) {
        sessionStorage.setItem("mp-mute-notice", "1");
        toast("Voice narration is off", {
          description: "Turn it on with the speaker icon in Chat to hear MindfulAI.",
        });
      }
    } catch {
      /* ignore storage errors */
    }
    const timer = setTimeout(() => { speakWelcomeGreeting(); }, 900);
    const cleanupGesture = greetOnFirstGesture();
    return () => {
      clearTimeout(timer);
      cleanupGesture();
    };
  }, [loading, user]);

  if (loading || prefsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return null;

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard": return <IntegratedDashboard />;
      case "recommendations": return <RecommendationsSection onNavigateSection={handleSectionChange} />;
      case "mood": return <IntegratedMoodTracker />;
      case "emotion-engine": return <WrappedComponent><EmotionEngine /></WrappedComponent>;
      case "analytics": return <WrappedComponent><RealMoodAnalytics /></WrappedComponent>;
      case "chat": return <IntegratedChat />;
      case "audio": return <WrappedComponent><AudioLibrary /></WrappedComponent>;
      case "xp": return <WrappedComponent><XPSystem /></WrappedComponent>;
      case "community": return <WrappedComponent><CommunityForum /></WrappedComponent>;
      case "courses": return <WrappedComponent><IntegratedCourses /></WrappedComponent>;
      case "resources": return <ResourcesSection />;
      case "self-care": return <SelfCareSection />;
      case "meditation": return <MeditationSection />;
      case "gratitude": return <WrappedComponent><IntegratedGratitude /></WrappedComponent>;
      case "settings": return <ProfileSettings />;
      default: return <IntegratedDashboard />;
    }
  };

  return (
    <div className="min-h-screen relative gradient-hero overflow-hidden">
      {/* Decorative ambient blurs — same language as the landing hero */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-10 -left-24 w-[26rem] h-[26rem] bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute top-1/3 -right-24 w-[30rem] h-[30rem] bg-accent/25 rounded-full blur-3xl animate-float" style={{ animationDelay: "3s" }} />
        <div className="absolute bottom-10 left-1/4 w-[24rem] h-[24rem] bg-primary/15 rounded-full blur-3xl animate-float" style={{ animationDelay: "5s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[22rem] h-[22rem] bg-accent/10 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "2s" }} />
      </div>

      {/* Desktop sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <AppSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile bottom nav — hidden on desktop */}
      <MobileBottomNav
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />

      <motion.main
        initial={false}
        animate={{ marginLeft: typeof window !== "undefined" && window.innerWidth >= 768 ? (sidebarCollapsed ? 72 : 260) : 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="min-h-screen pb-20 md:pb-0 relative z-10"
      >
        <div className="container mx-auto px-4 md:px-8 py-6 md:py-8 max-w-6xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderSection()}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.main>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
      
      {/* Offline indicator toast */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50">
          <div className="bg-amber-500/90 text-amber-900 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-slide-up">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            <span className="text-sm font-medium">You're offline</span>
            <span className="text-xs opacity-80">Changes will sync when online</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainApp;