import { Timer, EyeOff, Zap, Radar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ScrollReveal from "@/components/ScrollReveal";

const differentiators = [
  {
    icon: Timer,
    tag: "Reverse-engagement",
    title: "The 5-Minute Exit Rule",
    description:
      "Every other app fights to keep you scrolling. Mindful Path is built to calm you fast and send you back to your desk — in under five minutes.",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: EyeOff,
    tag: "Stealth architecture",
    title: "Zero-Trace by Design",
    description:
      "No app-store icon on a parent-checked phone, no notification trail, no visible history. It runs quietly in any browser and leaves nothing behind.",
    color: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: Zap,
    tag: "One-tap relief",
    title: "Zero-Typing Panic Reset",
    description:
      "At 1 a.m., typing paragraphs is impossible. One mood tap launches a matched 3–5 minute reset built for board exams and coaching mock-test panic.",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    icon: Radar,
    tag: "For schools",
    title: "Privacy-First Stress Radar",
    description:
      "Students stay completely anonymous. Schools only see aggregate, identity-free timing trends — like Class 10 stress spiking before pre-boards.",
    color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
];

const Differentiators = () => {
  return (
    <section id="different" className="py-24 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] rounded-full bg-primary/5 blur-[100px]" />
      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Not Another Mental Health App
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Built for the Way Indian Students Actually Live
            </h2>
            <p className="text-muted-foreground text-lg">
              Four design choices separate Mindful Path from every app that treats
              "chatbot + mood tracker" as the whole idea.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {differentiators.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 80} variant="scale">
              <Card className="h-full border-border/50 bg-card/80 backdrop-blur-sm hover:shadow-card transition-all duration-300 hover:-translate-y-0.5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center flex-shrink-0`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Differentiators;
