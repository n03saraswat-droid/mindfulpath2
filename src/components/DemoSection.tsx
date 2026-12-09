import { MessageCircle, Wind, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

const demos = [
  {
    id: "ai-chat",
    title: "AI Mental Health Companion",
    description:
      "Meet MindfulAI — a compassionate 24/7 companion for the moments when typing feels impossible. One mood tap can start a guided reset instead of a blank chat box, with Indian crisis resources always one tap away.",
    video: "/videos/ai-demo.mp4",
    icon: MessageCircle,
    features: ["Zero-typing panic reset", "Coping strategies", "Indian crisis resources", "Mood-aware responses"],
    color: "from-primary to-accent",
  },
  {
    id: "meditation",
    title: "Guided Meditation & Breathing",
    description:
      "From box breathing to a 4-7-8 reset — short, guided exercises built around a 5-minute exit. Calm down, then get back to your desk instead of scrolling for an hour.",
    video: "/videos/meditation-demo.mp4",
    icon: Wind,
    features: ["3–5 minute resets", "Breathing visualizations", "Ambient soundscapes", "Gentle progress, no streak guilt"],
    color: "from-violet-500 to-indigo-500",
  },
];

const DemoSection = () => {
  const navigate = useNavigate();

  return (
    <section id="demos" className="py-24 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            <Sparkles className="w-3 h-3 mr-1" /> Feature Demos
          </Badge>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            See It in Action
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore the core experiences — each designed to end in minutes, not hours.
          </p>
        </ScrollReveal>

        <div className="space-y-24">
          {demos.map((demo, index) => (
            <ScrollReveal
              key={demo.id}
              variant={index % 2 === 0 ? "left" : "right"}
            >
              <div
                className={`flex flex-col ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                } gap-8 lg:gap-16 items-center`}
              >
                {/* Video Player */}
                <div className="flex-1 w-full">
                  <div className="relative rounded-2xl overflow-hidden shadow-card border border-border/50">
                    <video
                      src={demo.video}
                      className="w-full h-auto aspect-video object-cover"
                      controls
                      preload="metadata"
                      playsInline
                      muted
                    >
                      Your browser does not support the video tag.
                    </video>
                    {/* Badge */}
                    <div className="absolute top-4 left-4 pointer-events-none">
                      <Badge className="bg-card/80 backdrop-blur-sm text-foreground border-0 shadow-soft">
                        <demo.icon className="w-3 h-3 mr-1" />
                        Demo Video
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Text Content */}
                <div className="flex-1 w-full space-y-6">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r ${demo.color} text-primary-foreground text-sm font-medium`}
                  >
                    <demo.icon className="w-4 h-4" />
                    {demo.title}
                  </div>

                  <h3 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                    {demo.title}
                  </h3>

                  <p className="text-muted-foreground text-lg leading-relaxed">
                    {demo.description}
                  </p>

                  <ul className="grid grid-cols-2 gap-3">
                    {demo.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 text-sm text-foreground"
                      >
                        <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    size="lg"
                    onClick={() => navigate("/auth")}
                    className="gradient-calm text-primary-foreground hover:opacity-90 shadow-soft"
                  >
                    Try It Free — ₹0 for Students
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DemoSection;
