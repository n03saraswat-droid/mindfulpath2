import { useNavigate } from "react-router-dom";
import {
  GraduationCap, School, Leaf, ShieldCheck, TrendingUp, Check, Sparkles, ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ScrollReveal";

const studentBenefits = [
  "Full access — AI companion, courses, check-ins and breathing resets",
  "No ads, no paywall, no credit card, ever",
  "Indian crisis resources built in (Tele-MANAS, KIRAN, AASRA)",
];

const schoolBenefits = [
  "100% anonymized Campus Stress Pulse — aggregate trends only",
  "Identity-free timing alerts, e.g. Class 10 stress before pre-boards",
  "Never exposes a single student's name, mood log or private chat",
  "Works on shared school and lab computers — nothing to install",
];

const sustainability = [
  {
    icon: Leaf,
    title: "Zero physical waste",
    text: "Browser-based by design — no printing, no paper workbooks, no plastic devices to discard.",
  },
  {
    icon: ShieldCheck,
    title: "Protects the mental environment",
    text: "No infinite feed, no ads and no streak guilt — unlike the social apps students already carry.",
  },
  {
    icon: TrendingUp,
    title: "Amul-style long-term trust",
    text: "Built to support the same student from Class 9 through Class 12, not for a single viral week.",
  },
];

const impactStats = [
  { value: "SDG 3", label: "UN Good Health & Well-being" },
  { value: "NEP 2020", label: "Holistic student well-being" },
  { value: "Crores", label: "Class 9–12 students across Tier 1–3 India" },
  { value: "25+", label: "Classmate testers in our pilot" },
  { value: "1st", label: "Prize — KHMS Conclave 2026" },
  { value: "₹0", label: "Current prototype run cost" },
];

const SustainabilitySection = () => {
  const navigate = useNavigate();

  return (
    <section id="schools" className="py-24 bg-secondary/30 relative overflow-hidden">
      <div className="absolute top-10 right-10 w-56 h-56 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-10 left-10 w-64 h-64 rounded-full bg-accent/10 blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Built to Last
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Free for Students. Funded by Schools.
            </h2>
            <p className="text-muted-foreground text-lg">
              Mindful Path is <span className="font-semibold text-foreground">₹0 for every student, always</span>.
              Schools and coaching institutes fund it through an affordable annual
              wellness license — so support never depends on students paying.
            </p>
          </div>
        </ScrollReveal>

        {/* Consumer vs. customer */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <ScrollReveal variant="left">
            <Card className="h-full border-primary/30 bg-card/90 backdrop-blur-sm shadow-soft">
              <CardContent className="p-7 flex flex-col h-full">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Free consumers
                    </p>
                    <h3 className="font-serif text-xl font-bold text-foreground">Students</h3>
                  </div>
                </div>

                <div className="mb-5">
                  <span className="font-serif text-4xl font-bold text-foreground">₹0</span>
                  <span className="ml-2 text-sm text-muted-foreground">always — no card, no trial</span>
                </div>

                <ul className="space-y-2.5 mb-7 flex-1">
                  {studentBenefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => navigate("/auth")}
                  className="w-full gap-2 gradient-calm text-primary-foreground"
                >
                  Start Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </ScrollReveal>

          <ScrollReveal variant="right">
            <Card className="h-full border-border/50 bg-card/90 backdrop-blur-sm shadow-soft">
              <CardContent className="p-7 flex flex-col h-full">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-accent/20 text-accent-foreground flex items-center justify-center">
                    <School className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Paying customers
                    </p>
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      Schools & Coaching Institutes
                    </h3>
                  </div>
                </div>

                <div className="mb-5">
                  <span className="font-serif text-3xl font-bold text-foreground">₹15,000–₹25,000</span>
                  <span className="ml-2 text-sm text-muted-foreground">per year, per institution</span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Roughly ₹20–₹30 per student per year.
                  </p>
                </div>

                <ul className="space-y-2.5 mb-7 flex-1">
                  {schoolBenefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <Button asChild variant="outline" className="w-full gap-2 border-primary/40 text-primary hover:bg-primary/10">
                  <a href="mailto:partners@mindfulpath.in?subject=School%20Wellness%20License">
                    Request a Pilot
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>

        {/* Sustainability checklist */}
        <ScrollReveal delay={0.1}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto mt-10">
            {sustainability.map((item) => (
              <Card key={item.title} className="border-border/50 bg-card/70 backdrop-blur-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2.5 mb-2">
                    <item.icon className="w-4 h-4 text-primary" />
                    <h4 className="font-semibold text-sm text-foreground">{item.title}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <p className="text-center text-sm text-muted-foreground max-w-2xl mx-auto mt-8">
            The maths is simple: <span className="font-medium text-foreground">1–2 partner schools</span> cover
            AI and hosting costs for <span className="font-medium text-foreground">thousands of free students</span> —
            no investors or vague grants required.
          </p>
        </ScrollReveal>

        {/* Impact strip */}
        <ScrollReveal delay={0.2}>
          <div className="mt-12 rounded-2xl border border-border/50 bg-card/70 backdrop-blur-sm p-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="font-serif text-lg font-bold text-foreground">Impact & proof</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
              {impactStats.map((stat) => (
                <div key={stat.label}>
                  <div className="font-serif text-xl font-bold text-primary">{stat.value}</div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs text-muted-foreground leading-relaxed">
              Most Tier-2 and Tier-3 schools have no full-time counsellor. Mindful Path
              reaches students in the years and places where support simply doesn't exist yet.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default SustainabilitySection;
