import { HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import ScrollReveal from "@/components/ScrollReveal";

const faqs = [
  {
    question: "Is MindfulPath really free?",
    answer:
      "Yes — Mindful Path is ₹0 for every student, always. No ads, no paywall, no credit card, no trial. Schools and coaching institutes fund the platform through an affordable annual wellness license, so students never pay.",
  },
  {
    question: "How is MindfulPath different from other mental health apps?",
    answer:
      "Most wellness apps fight to keep you scrolling. Mindful Path is built around a 5-Minute Exit Rule: one mood tap launches a matched 3–5 minute reset for board-exam or coaching stress, then sends you back to your desk. It is zero-typing, zero-trace, and designed to be used briefly — not endlessly.",
  },
  {
    question: "Is my data private? My parents check my phone.",
    answer:
      "Mindful Path runs inside any browser, so there is no app-store icon, no notification trail, and no visible history to find. Your journal, mood logs and chats stay private and encrypted. Unlike social feeds, nothing here is built to pull you back in.",
  },
  {
    question: "What is the Campus Stress Pulse?",
    answer:
      "It is an aggregate, 100% anonymized view for schools — for example, 'Class 10 stress rises 60% during pre-board week.' Schools see timing trends by grade, never a single student's name, private chat or individual mood log.",
  },
  {
    question: "How does MindfulPath sustain itself?",
    answer:
      "Through an Annual Institutional Wellness License for schools and coaching institutes — typically ₹15,000–₹25,000 per institution per year, or about ₹20–₹30 per student per year. Just 1–2 partner schools cover AI and hosting costs for thousands of free students, with no investors required.",
  },
  {
    question: "How does the AI chat work?",
    answer:
      "Our AI companion is powered by advanced language models trained to provide empathetic, supportive conversations. It can help you process emotions, suggest coping strategies, and guide you through mindfulness exercises. It's available 24/7 but is not a replacement for professional mental health care.",
  },
  {
    question: "Can I track my mental health progress over time?",
    answer:
      "Absolutely! MindfulPath includes a mood tracker with gentle analytics, gratitude journaling, and progress milestones that celebrate consistency without addictive streak pressure. You can view trends and insights over days, weeks, and months.",
  },
  {
    question: "What types of meditation are available?",
    answer:
      "We offer guided meditation, breathing exercises (including box breathing), body scans, loving-kindness meditation, chakra alignment, sleep stories, and focus sessions — all with ambient soundscapes like rain, ocean, and forest.",
  },
  {
    question: "What are the Bhagavad Gita Shlokas?",
    answer:
      "MindfulPath features curated verses from the Bhagavad Gita with translations and explanations, offering timeless wisdom for modern mental wellness. These shlokas provide perspective on stress, purpose, and inner peace.",
  },
  {
    question: "Does it work on school or shared computers?",
    answer:
      "Yes. Mindful Path is fully browser-based, so there is nothing to install and no app icon left behind. It works on shared lab computers and low-end devices, and signs out cleanly when you're done.",
  },
  {
    question: "Can I use MindfulPath alongside therapy?",
    answer:
      "Yes, MindfulPath is designed to complement professional mental health care, not replace it. Many therapists recommend mindfulness apps as supplementary tools. If you're in crisis, reach out to a licensed professional or call Tele-MANAS 14416 (India).",
  },
];

const FAQSection = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 gradient-serenity opacity-50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/3 blur-[100px]" />

      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/50 text-accent-foreground text-sm font-medium mb-4">
              <HelpCircle className="w-4 h-4" />
              Got Questions?
            </div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know about MindfulPath and your journey to mental wellness.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`faq-${index}`}
                  className="border border-border/50 rounded-xl px-6 bg-card/60 backdrop-blur-sm shadow-sm hover:shadow-card transition-shadow data-[state=open]:shadow-card"
                >
                  <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5 text-base">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default FAQSection;
