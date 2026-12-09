import { useNavigate } from "react-router-dom";
import { BookOpen, Clock, Users, ChevronRight, Brain, Heart, Frown, Zap, Moon, AlertTriangle, Flame, Shield, Wind, Leaf, Star, Circle, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ScrollReveal";

const courses = [
  {
    id: 1,
    title: "Understanding Anxiety",
    description: "Learn to recognize anxiety triggers, understand your body's response, and develop effective coping strategies.",
    icon: Zap,
    duration: "4 weeks",
    lessons: 12,
    level: "Beginner",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    quiz: true,
  },
  {
    id: 2,
    title: "Managing Depression",
    description: "Explore evidence-based techniques to manage depressive symptoms and build resilience for better mental health.",
    icon: Frown,
    duration: "6 weeks",
    lessons: 18,
    level: "Beginner",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    quiz: true,
  },
  {
    id: 3,
    title: "Stress Management Mastery",
    description: "Master practical stress-reduction techniques including mindfulness, time management, and relaxation methods.",
    icon: Brain,
    duration: "3 weeks",
    lessons: 9,
    level: "All Levels",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    quiz: true,
  },
  {
    id: 4,
    title: "Building Self-Esteem",
    description: "Develop a healthier self-image through cognitive restructuring and positive psychology practices.",
    icon: Heart,
    duration: "5 weeks",
    lessons: 15,
    level: "Beginner",
    color: "text-rose-500",
    bgColor: "bg-rose-500/10",
    quiz: true,
  },
  {
    id: 5,
    title: "Sleep & Mental Health",
    description: "Understand the connection between sleep and mental wellness, and learn techniques for better sleep hygiene.",
    icon: Moon,
    duration: "2 weeks",
    lessons: 6,
    level: "Beginner",
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    quiz: true,
  },
  {
    id: 6,
    title: "Anger Management",
    description: "Learn to identify anger triggers, develop healthy expression techniques, and build emotional regulation skills.",
    icon: Flame,
    duration: "4 weeks",
    lessons: 12,
    level: "Intermediate",
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    quiz: true,
  },
  {
    id: 7,
    title: "Trauma & Healing",
    description: "Understand trauma responses and explore gentle, evidence-based approaches to processing and healing.",
    icon: Shield,
    duration: "8 weeks",
    lessons: 24,
    level: "Intermediate",
    color: "text-teal-500",
    bgColor: "bg-teal-500/10",
    quiz: true,
  },
  {
    id: 8,
    title: "Panic Attack Recovery",
    description: "Learn grounding techniques, breathing exercises, and cognitive strategies to manage and prevent panic attacks.",
    icon: AlertTriangle,
    duration: "3 weeks",
    lessons: 9,
    level: "All Levels",
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    quiz: true,
  },
  {
    id: 9,
    title: "Mindfulness Essentials",
    description: "Cultivate present-moment awareness with core meditation practices for daily life.",
    icon: Wind,
    duration: "3 weeks",
    lessons: 9,
    level: "Beginner",
    color: "text-teal-500",
    bgColor: "bg-teal-500/10",
    quiz: true,
  },
  {
    id: 10,
    title: "Social Anxiety",
    description: "Build confidence in social settings through CBT, exposure techniques, and practical social skills.",
    icon: Users,
    duration: "5 weeks",
    lessons: 15,
    level: "Intermediate",
    color: "text-violet-500",
    bgColor: "bg-violet-500/10",
    quiz: true,
  },
  {
    id: 11,
    title: "Understanding OCD",
    description: "Learn about obsessions, compulsions, and ERP therapy for managing OCD effectively.",
    icon: Circle,
    duration: "5 weeks",
    lessons: 15,
    level: "Intermediate",
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    quiz: true,
  },
  {
    id: 12,
    title: "Eating Disorders Awareness",
    description: "Understand different eating disorders, warning signs, body image, and paths to recovery.",
    icon: Leaf,
    duration: "4 weeks",
    lessons: 12,
    level: "Beginner",
    color: "text-lime-500",
    bgColor: "bg-lime-500/10",
    quiz: true,
  },
  {
    id: 13,
    title: "Grief & Loss",
    description: "Navigate the grieving process, understand its stages, and find healthy ways to cope with loss.",
    icon: Star,
    duration: "4 weeks",
    lessons: 12,
    level: "All Levels",
    color: "text-slate-500",
    bgColor: "bg-slate-500/10",
    quiz: true,
  },
  {
    id: 14,
    title: "Healthy Relationships",
    description: "Build stronger connections through communication skills, boundaries, and attachment awareness.",
    icon: Heart,
    duration: "4 weeks",
    lessons: 12,
    level: "All Levels",
    color: "text-pink-500",
    bgColor: "bg-pink-500/10",
    quiz: true,
  },
];

const CoursesSection = () => {
  const navigate = useNavigate();
  
  return (
    <section id="courses" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <BookOpen className="w-3 h-3 mr-1" />
            14 Learning Courses
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Mental Health Learning Paths
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Self-paced courses designed by mental health professionals. Each includes video lessons, quizzes, and certificates.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {courses.map((course, index) => (
            <ScrollReveal key={course.id} delay={index * 60} variant="scale">
            <Card 
              className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50 h-full"
            >
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-lg ${course.bgColor} flex items-center justify-center mb-3`}>
                  <course.icon className={`w-6 h-6 ${course.color}`} />
                </div>
                <CardTitle className="text-lg group-hover:text-primary transition-colors">
                  {course.title}
                </CardTitle>
                <CardDescription className="text-sm line-clamp-2">
                  {course.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {course.duration}
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {course.lessons} lessons
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {course.level}
                  </Badge>
                  <div className="flex items-center gap-1">
                    {course.quiz && <Badge variant="secondary" className="text-[10px] gap-1"><Search className="w-2.5 h-2.5" />Quiz</Badge>}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs group-hover:text-primary"
                      onClick={() => navigate("/app?section=courses")}
                    >
                      Start
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            </ScrollReveal>
          ))}
        </div>

        <div className="text-center mt-10">
          <p className="text-sm text-muted-foreground mb-4">
            All courses free for students • Self-paced • Include quizzes & certificates
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>10,000+ learners</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>180+ lessons</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              <span>4.8 avg rating</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CoursesSection;