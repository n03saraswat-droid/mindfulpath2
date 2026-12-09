import { Star, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ScrollReveal from "@/components/ScrollReveal";

const reviews = [
  {
    name: "Priya S.",
    role: "Class 12, CBSE",
    rating: 5,
    text: "During pre-boards I'd open Mindful Path, do a 4-7-8 reset, and get back to studying. Five minutes, no spiral.",
    avatar: "PS",
  },
  {
    name: "Rahul M.",
    role: "JEE Aspirant",
    rating: 5,
    text: "The 1 a.m. panic reset is real. One tap, no typing, and I could actually breathe again before a mock test.",
    avatar: "RM",
  },
  {
    name: "Ananya K.",
    role: "NEET Aspirant",
    rating: 5,
    text: "I love that there's no app icon. My parents check my phone and there's nothing to explain — it just runs in the browser.",
    avatar: "AK",
  },
  {
    name: "Aditya K.",
    role: "Class 10, ICSE",
    rating: 5,
    text: "No streak guilt. It doesn't try to keep me scrolling, which is exactly why I actually use it.",
    avatar: "AK",
  },
  {
    name: "Dr. Meera R.",
    role: "School Counsellor",
    rating: 5,
    text: "The anonymized stress trends help us plan support before exams, without ever exposing a student's private conversations.",
    avatar: "MR",
  },
  {
    name: "Sneha T.",
    role: "Coaching Faculty",
    rating: 4,
    text: "Students won't download another app. A browser link they can open between classes is what makes this work.",
    avatar: "ST",
  },
];

const ReviewsSection = () => {
  return (
    <section className="py-20 bg-secondary/30 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full bg-accent/10 blur-3xl" />

      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Feedback from 25+ student testers
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              What Early Testers Say
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Real reactions from our pilot with classmates and educators — and 1st Prize at KHMS Conclave 2026.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <ScrollReveal key={index} delay={index * 0.1}>
              <Card className="h-full border-border/50 bg-card/80 backdrop-blur-sm hover:shadow-card transition-all duration-300 group">
                <CardContent className="p-6 flex flex-col h-full">
                  {/* Quote icon */}
                  <Quote className="w-8 h-8 text-primary/20 mb-3 group-hover:text-primary/40 transition-colors" />

                  {/* Review text */}
                  <p className="text-muted-foreground leading-relaxed flex-1 mb-5 italic">
                    "{review.text}"
                  </p>

                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? "text-yellow-500 fill-yellow-500"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Reviewer */}
                  <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                    <div className="w-10 h-10 rounded-full gradient-calm flex items-center justify-center text-sm font-semibold text-primary-foreground">
                      {review.avatar}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{review.name}</p>
                      <p className="text-xs text-muted-foreground">{review.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
