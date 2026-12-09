import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  BookOpen, Users, Brain, Heart, Shield, Flame, ExternalLink, 
  Search, Filter, ChevronDown, ChevronUp, 
  Globe, Smartphone, Headphones, FileText, Video, Layers, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ScrollReveal from "@/components/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ResourceItem {
  label: string;
  url: string;
  type: 'article' | 'video' | 'audio' | 'tool' | 'community' | 'course';
  description?: string;
}

interface ResourceCategory {
  icon: typeof BookOpen;
  title: string;
  description: string;
  color: string;
  items: ResourceItem[];
}

const typeIcons: Record<ResourceItem['type'], typeof BookOpen> = {
  article: FileText,
  video: Video,
  audio: Headphones,
  tool: Smartphone,
  community: Users,
  course: Layers,
};

const typeLabels: Record<ResourceItem['type'], string> = {
  article: 'Article',
  video: 'Video',
  audio: 'Audio',
  tool: 'Tool/App',
  community: 'Community',
  course: 'Course',
};

const typeColors: Record<ResourceItem['type'], string> = {
  article: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  video: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  audio: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  tool: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  community: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  course: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
};

const resources: ResourceCategory[] = [
  {
    icon: Shield,
    title: "Crisis Support — India",
    description: "Free, confidential helplines available across India",
    color: "bg-destructive/10 text-destructive",
    items: [
      { label: "Tele-MANAS", url: "https://telemanas.mohfw.gov.in/", type: "tool", description: "Call 14416 — 24/7, 20+ Indian languages" },
      { label: "KIRAN Helpline", url: "https://www.mohfw.gov.in/", type: "tool", description: "Call 1800-599-0019 — 24/7 mental health support, 13 languages" },
      { label: "AASRA", url: "http://www.aasra.info/", type: "tool", description: "Call +91 98204 66726 — 24/7 crisis support" },
      { label: "Vandrevala Foundation", url: "https://www.vandrevalafoundation.com/", type: "tool", description: "Call 1860-2662-345 / 1800-2333-330 — 24/7 counselling" },
      { label: "iCall (TISS)", url: "https://icallhelpline.org/", type: "tool", description: "Call +91 9152987821 — Mon–Sat, 10am–8pm, email support" },
      { label: "Emergency Services", url: "https://112.gov.in/", type: "tool", description: "Call 112 (all emergencies) or 108 (ambulance)" },
      { label: "NIMHANS Helpline", url: "https://nimhans.ac.in/", type: "tool", description: "Call 080-46110007 — Mon–Fri, 9am–4:30pm" },
      { label: "Sneha Foundation", url: "https://snehaindia.org/", type: "tool", description: "Call +91 44 24640050 — Suicide prevention, Chennai" },
      { label: "Sumaitri (Delhi)", url: "https://www.sumaitri.net/", type: "tool", description: "Call +91 11 23389090 — 2pm–10pm, crisis support" },
      { label: "Lifeline Foundation (Kolkata)", url: "https://www.lifelinekolkata.org/", type: "tool", description: "Call +91 33 24637401 / 7432 — Emotional support" },
      { label: "Samaritans Mumbai", url: "https://www.samaritansmumbai.org/", type: "tool", description: "Call +91 8422984528 / 8422984529 — 5pm–8pm" },
      { label: "Connecting NGO (Pune)", url: "https://connectingngo.org/", type: "tool", description: "Call +91 9922001122 — 12pm–8pm, multilingual" },
      { label: "Roshni (Hyderabad)", url: "https://www.roshnihelp.com/", type: "tool", description: "Call +91 40 66202000 — 11am–9pm" },
      { label: "Sahai (Bangalore)", url: "https://www.sahai.in/", type: "tool", description: "Call +91 80 25497777 — 10am–8pm, counselling" },
      { label: "National Helpline for Students", url: "https://www.education.gov.in/", type: "tool", description: "Call 1800-11-8000 — UGC student helpline" },
      { label: "Child Helpline", url: "https://childlineindia.org.in/", type: "tool", description: "Call 1098 — 24/7 child protection & support" },
      { label: "Women Helpline", url: "https://wcd.nic.in/", type: "tool", description: "Call 181 — 24/7 women's safety & support" },
    ],
  },
  {
    icon: Flame,
    title: "Anger Management",
    description: "Learn to understand and manage anger effectively",
    color: "bg-destructive/10 text-destructive",
    items: [
      { label: "Recognizing anger triggers", url: "https://www.apa.org/topics/anger/control", type: "article", description: "APA guide to identifying what sets off your anger" },
      { label: "Healthy expression techniques", url: "https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/anger-management/art-20045434", type: "article", description: "Mayo Clinic's evidence-based strategies" },
      { label: "Cooling down strategies", url: "https://www.helpguide.org/articles/relationships-communication/anger-management.htm", type: "article", description: "Step-by-step de-escalation techniques" },
      { label: "Communication skills", url: "https://www.mind.org.uk/information-support/types-of-mental-health-problems/anger/managing-outbursts/", type: "article", description: "How to express anger constructively" },
      { label: "Anger management workbook", url: "https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself", type: "tool", description: "Free printable worksheets from CCI" },
      { label: "Calm app - Anger series", url: "https://www.calm.com/", type: "audio", description: "Guided meditations for anger (subscription)" },
    ],
  },
  {
    icon: Brain,
    title: "Understanding Mental Health",
    description: "Learn about common conditions and treatments",
    color: "bg-primary/10 text-primary",
    items: [
      { label: "Depression fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/depression", type: "article", description: "WHO comprehensive overview" },
      { label: "Anxiety disorders guide", url: "https://www.nimh.nih.gov/health/topics/anxiety-disorders", type: "article", description: "NIMH detailed information" },
      { label: "PTSD & Trauma", url: "https://www.nimh.nih.gov/health/topics/post-traumatic-stress-disorder-ptsd", type: "article", description: "Understanding trauma responses" },
      { label: "Bipolar Disorder", url: "https://www.nami.org/About-Mental-Illness/Mental-Health-Conditions/Bipolar-Disorder", type: "article", description: "NAMI's complete guide" },
      { label: "OCD & Related Disorders", url: "https://iocdf.org/about-ocd/", type: "article", description: "International OCD Foundation" },
      { label: "Mental Health First Aid", url: "https://www.mentalhealthfirstaid.org/", type: "course", description: "Certification training program" },
      { label: "Psych Hub videos", url: "https://psychhub.com/", type: "video", description: "Free mental health education library" },
    ],
  },
  {
    icon: Users,
    title: "Support Communities",
    description: "Connect with others who understand",
    color: "bg-serenity text-serenity-foreground",
    items: [
      { label: "NAMI Support Groups", url: "https://www.nami.org/Support-Education/Support-Groups", type: "community", description: "Free peer-led groups nationwide" },
      { label: "7 Cups - Online Therapy", url: "https://www.7cups.com/", type: "community", description: "Free emotional support chat" },
      { label: "NAMI Family Support", url: "https://www.nami.org/Support-Education/Support-Groups/NAMI-Family-Support-Group", type: "community", description: "For family members/caregivers" },
      { label: "Caregiver Action Network", url: "https://www.caregiver.org/connecting-caregivers", type: "community", description: "Resources for caregivers" },
      { label: "Reddit r/mentalhealth", url: "https://www.reddit.com/r/mentalhealth/", type: "community", description: "Large anonymous community" },
      { label: "Discord mental health servers", url: "https://discord.gg/mentalhealth", type: "community", description: "Real-time chat communities" },
      { label: "Snehi", url: "https://snehi.org/", type: "tool", description: "Call +91 95822 08181 — 10am–10pm emotional support" },
    ],
  },
  {
    icon: BookOpen,
    title: "Educational Resources",
    description: "Evidence-based information and guides",
    color: "bg-warmth text-warmth-foreground",
    items: [
      { label: "CCI Self-Help Workbooks", url: "https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself", type: "tool", description: "Free CBT workbooks for anxiety, depression, etc." },
      { label: "NIH Research Database", url: "https://www.ncbi.nlm.nih.gov/pmc/journals/901/", type: "article", description: "Peer-reviewed mental health research" },
      { label: "Coursera Mental Health Courses", url: "https://www.coursera.org/courses?query=mental%20health", type: "course", description: "University-level courses (audit free)" },
      { label: "Mental Health Foundation Podcasts", url: "https://www.mentalhealth.org.uk/podcasts", type: "audio", description: "Expert interviews and stories" },
      { label: "Therapy for Black Girls", url: "https://therapyforblackgirls.com/", type: "article", description: "Culturally relevant resources" },
      { label: "Asian Mental Health Collective", url: "https://www.asianmhc.org/", type: "community", description: "Asian-focused mental health directory" },
      { label: "Latinx Therapy", url: "https://latinxtherapy.com/", type: "community", description: "Bilingual resources & directory" },
    ],
  },
  {
    icon: Heart,
    title: "Self-Care Tools",
    description: "Practical techniques for daily wellness",
    color: "bg-hope/20 text-primary",
    items: [
      { label: "Headspace Meditation", url: "https://www.headspace.com/meditation/techniques", type: "audio", description: "Guided techniques library" },
      { label: "Breathing Exercises", url: "https://www.healthline.com/health/breathing-exercises", type: "article", description: "Science-backed techniques" },
      { label: "Journaling Prompts", url: "https://positivepsychology.com/journaling-for-mindfulness/", type: "article", description: "100+ prompts for reflection" },
      { label: "Sleep Hygiene Guide", url: "https://www.sleepfoundation.org/sleep-hygiene", type: "article", description: "Evidence-based sleep tips" },
      { label: "Insight Timer", url: "https://insighttimer.com/", type: "tool", description: "Free meditation app (100k+ tracks)" },
      { label: "Finch - Self Care Pet", url: "https://finchcare.com/", type: "tool", description: "Gamified self-care companion" },
      { label: "Daylio Mood Tracker", url: "https://daylio.net/", type: "tool", description: "Micro-journaling & mood tracking" },
      { label: "Yoga with Adriene", url: "https://yogawithadriene.com/", type: "video", description: "Free yoga for all levels" },
    ],
  },
  {
    icon: Shield,
    title: "Professional Help",
    description: "Finding the right care for you",
    color: "bg-accent text-accent-foreground",
    items: [
      { label: "Psychology Today Directory", url: "https://www.psychologytoday.com/intl/counsellors", type: "tool", description: "Filter by location, insurance, specialty" },
      { label: "Types of Therapy Explained", url: "https://www.apa.org/topics/psychotherapy/understanding", type: "article", description: "APA guide to therapy modalities" },
      { label: "What to Expect in Therapy", url: "https://www.mind.org.uk/information-support/drugs-and-treatments/talking-therapy-and-counselling/what-to-expect/", type: "article", description: "First session walkthrough" },
      { label: "Therapy Costs & Insurance", url: "https://www.mhanational.org/finding-therapy", type: "article", description: "Mental Health America guide" },
      { label: "BetterHelp Online Therapy", url: "https://www.betterhelp.com/", type: "tool", description: "Licensed therapists via video/chat" },
      { label: "Open Path Collective", url: "https://openpathcollective.org/", type: "tool", description: "Affordable therapy ($40-70/session)" },
      { label: "Inclusive Therapists", url: "https://www.inclusivetherapists.com/", type: "tool", description: "Culturally responsive directory" },
    ],
  },
  {
    icon: Brain,
    title: "Workplace Wellness",
    description: "Mental health in the workplace",
    color: "bg-primary/10 text-primary",
    items: [
      { label: "WHO Burnout Guidelines", url: "https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon", type: "article", description: "Official occupational definition" },
      { label: "Work-Life Balance", url: "https://www.mentalhealth.org.uk/explore-mental-health/a-z-topics/work-life-balance", type: "article", description: "Practical boundary-setting tips" },
      { label: "Managing Work Stress", url: "https://www.apa.org/topics/healthy-workplaces/work-stress", type: "article", description: "APA workplace resources" },
      { label: "Headspace for Work", url: "https://www.headspace.com/work", type: "tool", description: "Enterprise meditation platform" },
      { label: "Remote Work Wellness", url: "https://www.mentalhealth.org.uk/explore-mental-health/a-z-topics/working-home", type: "article", description: "WFH mental health guide" },
      { label: "Manager Mental Health Training", url: "https://www.mind.org.uk/workplace/training-consultancy/", type: "course", description: "Workplace training programs" },
    ],
  },
  {
    icon: Heart,
    title: "Grief & Loss",
    description: "Navigating loss and bereavement",
    color: "bg-warmth text-warmth-foreground",
    items: [
      { label: "Understanding Grief Stages", url: "https://www.helpguide.org/articles/grief/coping-with-grief-and-loss.htm", type: "article", description: "Comprehensive grief guide" },
      { label: "GriefShare Support Groups", url: "https://www.griefshare.org/", type: "community", description: "Faith-based grief groups" },
      { label: "Cruse Bereavement Support", url: "https://www.cruse.org.uk/get-support", type: "community", description: "UK-based free support" },
      { label: "Child Bereavement UK", url: "https://www.childbereavementuk.org/", type: "community", description: "Supporting grieving children" },
      { label: "The Dougy Center", url: "https://www.dougy.org/", type: "community", description: "Grief support for children/families" },
      { label: "What's Your Grief", url: "https://whatsyourgrief.com/", type: "article", description: "Modern grief education" },
    ],
  },
  {
    icon: Users,
    title: "Youth Mental Health",
    description: "Resources for teens and young adults",
    color: "bg-serenity text-serenity-foreground",
    items: [
      { label: "YoungMinds", url: "https://www.youngminds.org.uk/", type: "community", description: "UK youth mental health charity" },
      { label: "StopBullying.gov", url: "https://www.stopbullying.gov/cyberbullying", type: "tool", description: "Cyberbullying prevention" },
      { label: "Student Minds", url: "https://www.studentminds.org.uk/", type: "community", description: "University student support" },
      { label: "Child Mind Institute", url: "https://childmind.org/audience/for-families/", type: "article", description: "Parent guides & resources" },
      { label: "Teen Line", url: "https://teenline.org/", type: "tool", description: "Teen-to-teen hotline" },
      { label: "The Trevor Project", url: "https://www.thetrevorproject.org/", type: "community", description: "LGBTQ+ youth crisis support" },
      { label: "Active Minds", url: "https://www.activeminds.org/", type: "community", description: "College mental health advocacy" },
    ],
  },
  {
    icon: BookOpen,
    title: "Substance & Addiction",
    description: "Recovery and support resources",
    color: "bg-hope/20 text-primary",
    items: [
      { label: "NIDA Drug Topics", url: "https://www.drugabuse.gov/drug-topics", type: "article", description: "Science-based drug info" },
      { label: "SAMHSA Treatment Locator", url: "https://www.samhsa.gov/find-help", type: "tool", description: "Find treatment near you" },
      { label: "Dual Diagnosis (NAMI)", url: "https://www.nami.org/About-Mental-Illness/Common-with-Mental-Illness/Substance-Use-Disorders", type: "article", description: "Co-occurring disorders guide" },
      { label: "Al-Anon Family Groups", url: "https://al-anon.org/", type: "community", description: "Support for families of alcoholics" },
      { label: "SMART Recovery", url: "https://www.smartrecovery.org/", type: "community", description: "Science-based recovery program" },
      { label: "I Am Sober App", url: "https://iamsober.com/", type: "tool", description: "Sobriety tracker & community" },
      { label: "Recovery Dharma", url: "https://recoverydharma.org/", type: "community", description: "Buddhist-inspired recovery" },
    ],
  },
  {
    icon: Globe,
    title: "Eating Disorders",
    description: "Specialized support and treatment",
    color: "bg-purple-500/10 text-purple-500",
    items: [
      { label: "NEDA Helpline", url: "https://www.nationaleatingdisorders.org/help-support/contact-helpline", type: "tool", description: "Call/text/chat support" },
      { label: "Eating Disorder Hope", url: "https://www.eatingdisorderhope.com/", type: "article", description: "Comprehensive resource hub" },
      { label: "Project HEAL", url: "https://www.theprojectheal.org/", type: "community", description: "Treatment access grants" },
      { label: "FEAST", url: "https://www.feast-ed.org/", type: "community", description: "Family-based treatment support" },
      { label: "Recovery Record App", url: "https://www.recoveryrecord.com/", type: "tool", description: "ED recovery tracking app" },
    ],
  },
  {
    icon: Brain,
    title: "Neurodivergent Mental Health",
    description: "ADHD, Autism, and related support",
    color: "bg-cyan-500/10 text-cyan-500",
    items: [
      { label: "CHADD ADHD Resources", url: "https://chadd.org/", type: "community", description: "ADHD education & support" },
      { label: "ADDitude Magazine", url: "https://www.additudemag.com/", type: "article", description: "Expert ADHD strategies" },
      { label: "Autistic Self Advocacy Network", url: "https://autisticadvocacy.org/", type: "community", description: "Autistic-led advocacy" },
      { label: "Neurodivergent Insights", url: "https://neurodivergentinsights.com/", type: "article", description: "Mental health for neurodivergent adults" },
      { label: "Inflow ADHD App", url: "https://getinflow.io/", type: "tool", description: "CBT-based ADHD coaching app" },
    ],
  },
  {
    icon: Heart,
    title: "LGBTQ+ Mental Health",
    description: "Affirming and specialized resources",
    color: "bg-rose-500/10 text-rose-500",
    items: [
      { label: "The Trevor Project", url: "https://www.thetrevorproject.org/", type: "community", description: "Crisis support for LGBTQ+ youth" },
      { label: "Trans Lifeline", url: "https://translifeline.org/", type: "tool", description: "Peer support by trans people" },
      { label: "GLMA Provider Directory", url: "https://www.glma.org/", type: "tool", description: "LGBTQ+-affirming healthcare" },
      { label: "PFLAG", url: "https://pflag.org/", type: "community", description: "Family & ally support" },
      { label: "LGBT National Help Center", url: "https://www.lgbthotline.org/", type: "tool", description: "Peer counseling & resources" },
    ],
  },
  {
    icon: Shield,
    title: "Trauma & PTSD",
    description: "Specialized trauma recovery resources",
    color: "bg-amber-500/10 text-amber-500",
    items: [
      { label: "NCTSN Resources", url: "https://www.nctsn.org/resources", type: "article", description: "Child & adolescent trauma" },
      { label: "Sidran Institute", url: "https://www.sidran.org/", type: "article", description: "Trauma education & advocacy" },
      { label: "EMDR International Association", url: "https://www.emdria.org/", type: "tool", description: "Find EMDR therapists" },
      { label: "CPTSD Foundation", url: "https://cptsdfoundation.org/", type: "community", description: "Complex PTSD support" },
      { label: "Trauma Recovery App", url: "https://www.ptsd.va.gov/appvid/mobile/ptsdcoach.asp", type: "tool", description: "VA's PTSD Coach app" },
    ],
  },
  {
    icon: Smartphone,
    title: "Indian Mental Health Apps",
    description: "Homegrown apps for wellness and therapy",
    color: "bg-teal-500/10 text-teal-500",
    items: [
      { label: "Wysa", url: "https://www.wysa.com/", type: "tool", description: "AI chatbot + human therapists, CBT-based, used by millions in India" },
      { label: "InnerHour", url: "https://www.innerhour.com/", type: "tool", description: "Self-care programs, therapy matching, mood tracking" },
      { label: "YourDOST", url: "https://yourdost.com/", type: "tool", description: "Online counselling platform with 900+ experts, student discounts" },
      { label: "MindPeers", url: "https://www.mindpeers.co/", type: "tool", description: "Neuroscience-backed mental strength app, corporate wellness" },
      { label: "JoyScore", url: "https://joyscore.com/", type: "tool", description: "Holistic wellness score, meditation, journaling, habit tracking" },
      { label: "Tara - AI Mental Health", url: "https://www.tarahealth.ai/", type: "tool", description: "AI companion for anxiety/depression, voice journaling" },
      { label: "Amaha (formerly InnerHour)", url: "https://amahahealth.com/", type: "tool", description: "Psychiatry + therapy + self-care, insurance partnerships" },
      { label: "Mann Ki Baat", url: "https://mannkibaat.in/", type: "tool", description: "Government mental health awareness initiative" },
      { label: "Let's Talk (NIMHANS)", url: "https://nimhans.ac.in/", type: "tool", description: "Official NIMHANS tele-counselling service" },
      { label: "Mental Health India", url: "https://mentalhealthindia.org/", type: "tool", description: "Directory of Indian mental health professionals" },
    ],
  },
  {
    icon: Users,
    title: "Indian NGOs & Community Support",
    description: "Grassroots organizations making a difference",
    color: "bg-emerald-500/10 text-emerald-500",
    items: [
      { label: "The Banyan", url: "https://thebanyan.org/", type: "community", description: "Homeless women with mental illness — Chennai-based, national reach" },
      { label: "Sangath", url: "https://sangath.in/", type: "community", description: "Goa-based, community mental health, task-shifting model" },
      { label: "Schizophrenia Research Foundation (SCARF)", url: "https://scarfindia.org/", type: "community", description: "Chennai — rehab, research, advocacy for severe mental illness" },
      { label: "Anjali Mental Health Rights", url: "https://anjali.org.in/", type: "community", description: "Kolkata — rights-based approach, institutional care reform" },
      { label: "Manas Foundation", url: "https://manasfoundation.in/", type: "community", description: "Delhi — school mental health, gender, community programs" },
      { label: "Centre for Mental Health Law & Policy (CMHLP)", url: "https://cmhlp.org/", type: "community", description: "Pune — law, policy, implementation of Mental Healthcare Act" },
      { label: "Mariwala Health Initiative", url: "https://mariwalahealthinitiative.org/", type: "community", description: "Funding & advocacy for community mental health in India" },
      { label: "LiveLoveLaugh Foundation", url: "https://www.livelovelaughfoundation.org/", type: "community", description: "Deepika Padukone's foundation — awareness, destigmatization" },
      { label: "Mpower", url: "https://www.mpower-minds.com/", type: "community", description: "Neerja Birla's initiative — clinical services, outreach, youth" },
      { label: "Fortis School Mental Health", url: "https://www.fortishealthcare.com/mental-health", type: "community", description: "School programs, teacher training, student counselling" },
      { label: "TISS iCall", url: "https://icallhelpline.org/", type: "community", description: "Tata Institute of Social Sciences — psychosocial helpline" },
      { label: "Arpan", url: "https://arpan.org.in/", type: "community", description: "Child sexual abuse prevention, healing, Mumbai-based" },
      { label: "SNM Rehabilitation", url: "https://snmrehab.org/", type: "community", description: "Mental health rehab, vocational training, Kerala" },
      { label: "Ashadeep", url: "https://ashadeep.org/", type: "community", description: "Assam — mental health care, rehab, homeless outreach" },
      { label: "Swayam (Kolkata)", url: "https://swayam.info/", type: "community", description: "Women's mental health, violence survivor support" },
    ],
  },
  {
    icon: Globe,
    title: "Government of India Initiatives",
    description: "Official mental health programs and policies",
    color: "bg-saffron/20 text-orange-600 dark:text-orange-400",
    items: [
      { label: "National Mental Health Programme (NMHP)", url: "https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=892&lid=298", type: "article", description: "District Mental Health Programme (DMHP) in 700+ districts" },
      { label: "Mental Healthcare Act 2017", url: "https://www.indiacode.nic.in/handle/123456789/2159", type: "article", description: "Rights-based law — access, consent, decriminalization of suicide" },
      { label: "Tele-MANAS", url: "https://telemanas.mohfw.gov.in/", type: "tool", description: "National tele-mental health network — 14416, 51 cells across states" },
      { label: "KIRAN Helpline", url: "https://www.mohfw.gov.in/", type: "tool", description: "1800-599-0019 — Ministry of Social Justice & Empowerment" },
      { label: "Ayushman Bharat — Health & Wellness Centres", url: "https://pmjay.gov.in/", type: "tool", description: "Mental health services at 1.5L+ HWCs, screenings, referrals" },
      { label: "National Institute of Mental Health & Neurosciences (NIMHANS)", url: "https://nimhans.ac.in/", type: "article", description: "Apex institute — training, research, clinical services, helpline" },
      { label: "Central Institute of Psychiatry (CIP Ranchi)", url: "https://cipranchi.nic.in/", type: "article", description: "Premier institute — clinical care, training, research" },
      { label: "Lokpriya Gopinath Bordoloi Regional Institute of Mental Health (LGBRIMH)", url: "https://lgbrimh.gov.in/", type: "article", description: "Tezpur, Assam — Northeast mental health hub" },
      { label: "National Tele-Mental Health Helpline Numbers", url: "https://www.mohfw.gov.in/pdf/TeleMANASHelplineNumbers.pdf", type: "tool", description: "State-wise Tele-MANAS numbers PDF" },
      { label: "District Mental Health Programme Directory", url: "https://nhm.gov.in/", type: "tool", description: "Find your district's DMHP contact" },
      { label: "Rashtriya Kishor Swasthya Karyakram (RKSK)", url: "https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=819&lid=226", type: "article", description: "Adolescent health programme — includes mental health" },
      { label: "School Mental Health Programme", url: "https://ncert.nic.in/", type: "article", description: "NCERT guidelines, teacher training, student wellbeing" },
      { label: "Elderly Mental Health — NPHCE", url: "https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=152&lid=293", type: "article", description: "National Programme for Health Care of Elderly" },
      { label: "Drug De-addiction Programme", url: "https://www.mohfw.gov.in/", type: "article", description: "National Drug Dependence Treatment Centre (NDDTC), AIIMS" },
      { label: "National Suicide Prevention Strategy", url: "https://www.mohfw.gov.in/", type: "article", description: "India's first national suicide prevention strategy (2022)" },
    ],
  },
  {
    icon: FileText,
    title: "Indian Mental Health Articles & Research",
    description: "Evidence-based reading for the Indian context",
    color: "bg-indigo-500/10 text-indigo-500",
    items: [
      { label: "The Lancet Psychiatry — India Mental Health", url: "https://www.thelancet.com/journals/lanpsy/article/PIIS2215-0366(22)00392-9/fulltext", type: "article", description: "Burden of mental disorders across Indian states (GBD 2019)" },
      { label: "WHO India Mental Health Country Profile", url: "https://www.who.int/india/health-topics/mental-health", type: "article", description: "Policy, epidemiology, service gaps" },
      { label: "NIMHANS Annual Reports", url: "https://nimhans.ac.in/annual-reports/", type: "article", description: "Clinical data, research output, training statistics" },
      { label: "Indian Journal of Psychiatry", url: "https://www.indianjpsychiatry.org/", type: "article", description: "Peer-reviewed research — free access to many articles" },
      { label: "Mental Healthcare Act 2017 — Simplified Guide", url: "https://cmhlp.org/resources/", type: "article", description: "CMHLP's plain-language explanation of your rights" },
      { label: "Community Mental Health in India — Sangath Model", url: "https://sangath.in/resources/", type: "article", description: "Task-shifting, lay counsellors, stepped care evidence" },
      { label: "Stigma & Mental Health in India — SCARF Studies", url: "https://scarfindia.org/publications/", type: "article", description: "Cultural context of stigma, help-seeking barriers" },
      { label: "Youth Mental Health — Lok Foundation Survey", url: "https://www.lokfoundation.org/", type: "article", description: "Large-scale survey on student mental health" },
      { label: "Perinatal Mental Health in India", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9836521/", type: "article", description: "Depression, anxiety in pregnancy & postpartum — Indian data" },
      { label: "Farmer Suicides — Mental Health Interventions", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7486573/", type: "article", description: "Context, risk factors, community interventions" },
      { label: "Digital Mental Health India — Landscape Review", url: "https://www.orfonline.org/research/digital-mental-health-india/", type: "article", description: "Apps, telehealth, policy gaps, opportunities" },
      { label: "Caste, Gender & Mental Health Intersectionality", url: "https://www.epw.in/journal/2021/26/special-articles/mental-health-caste-gender.html", type: "article", description: "EPW article on structural determinants" },
      { label: "Traditional Healing & Mental Health", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6475831/", type: "article", description: "Ayurveda, yoga, faith healing — integration with psychiatry" },
      { label: "Workplace Mental Health — India Inc Studies", url: "https://www.deloitte.com/insights/in/en/focus/human-capital-trends/2023/mental-health-workplace-india.html", type: "article", description: "Deloitte, ASSOCHAM reports on corporate mental health" },
      { label: "COVID-19 Mental Health Impact — India Studies", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8985234/", type: "article", description: "Systematic reviews of pandemic mental health effects" },
    ],
  },
];

const ResourcesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<ResourceItem['type'][]>([]);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    resources.map(r => r.title)
  );

  const filteredResources = useMemo(() => {
    return resources
      .map(category => {
        let filteredItems = category.items;

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filteredItems = filteredItems.filter(item => 
            item.label.toLowerCase().includes(query) ||
            item.description?.toLowerCase().includes(query) ||
            typeLabels[item.type].toLowerCase().includes(query)
          );
        }

        if (selectedTypes.length > 0) {
          filteredItems = filteredItems.filter(item => selectedTypes.includes(item.type));
        }

        return { ...category, items: filteredItems, visible: filteredItems.length > 0 };
      })
      .filter(cat => cat.visible);
  }, [searchQuery, selectedTypes]);

  const allTypes = useMemo(() => {
    const types = new Set<ResourceItem['type']>();
    resources.forEach(cat => cat.items.forEach(item => types.add(item.type)));
    return Array.from(types);
  }, []);

  const toggleCategory = (title: string) => {
    setExpandedCategories(prev => 
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  const toggleType = (type: ResourceItem['type']) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <ScrollReveal className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full mb-4">
            <Layers className="w-4 h-4" />
            <span className="text-sm font-medium">Resource Library</span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Mental Health Resources
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our curated collection of 150+ evidence-based resources across 15 categories.
            Filter by topic, type, or search to find exactly what you need.
          </p>
        </ScrollReveal>

        {/* Search & Filters */}
        <ScrollReveal delay={100} variant="up">
          <Card className="glass-card mb-8">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search resources... (e.g., 'anxiety', 'meditation', 'therapy')"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <Filter className="w-3 h-3" />
                    {selectedTypes.length} types
                    {selectedTypes.length > 0 && (
                      <Button variant="ghost" size="icon" className="h-5 w-5 p-0" onClick={() => setSelectedTypes([])}>
                        <ChevronUp className="w-3 h-3" />
                      </Button>
                    )}
                  </Badge>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by resource type">
                    {allTypes.map(type => {
                      const TypeIcon = typeIcons[type];
                      return (
                        <Button
                          key={type}
                          variant={selectedTypes.includes(type) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleType(type)}
                          className={cn("gap-1.5 text-xs", selectedTypes.includes(type) && "gradient-calm text-primary-foreground")}
                        >
                          <TypeIcon className="w-3.5 h-3.5" />
                          {typeLabels[type]}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Categories */}
        <div className="space-y-6">
          {filteredResources.map((category, catIndex) => (
            <ScrollReveal key={category.title} delay={catIndex * 50} variant="up">
              <Card className="glass-card overflow-hidden">
                <CardHeader className="p-4 md:p-6 cursor-pointer" onClick={() => toggleCategory(category.title)}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className={`w-12 h-12 rounded-xl ${category.color} flex items-center justify-center flex-shrink-0`}>
                        <category.icon className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <CardTitle className="font-serif text-xl">{category.title}</CardTitle>
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                            {category.items.length} resources
                          </Badge>
                        </div>
                        <CardDescription className="mt-1 line-clamp-1">{category.description}</CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn("flex-shrink-0", expandedCategories.includes(category.title) && "rotate-180")}
                      aria-label={expandedCategories.includes(category.title) ? "Collapse" : "Expand"}
                    >
                      <ChevronDown className="w-5 h-5 transition-transform duration-200" />
                    </Button>
                  </div>
                </CardHeader>
                <AnimatePresence>
                  {expandedCategories.includes(category.title) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <CardContent className="p-0 md:p-6 pt-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 md:p-6 pt-0">
                          {category.items.map((item, itemIndex) => (
                            <ScrollReveal key={`${category.title}-${item.label}`} delay={itemIndex * 30} variant="scale">
                              <div className="group bg-card/50 rounded-xl p-4 border border-border/50 hover:border-primary/30 hover:shadow-soft transition-all duration-300 h-full flex flex-col">
                                <div className="flex items-start gap-3 mb-3">
                                  <div className={`p-2 rounded-lg ${typeColors[item.type]} flex-shrink-0`}>
                                    {(() => {
                                      const TypeIcon = typeIcons[item.type];
                                      return <TypeIcon className="w-5 h-5" />;
                                    })()}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-foreground text-sm line-clamp-2 group-hover:text-primary transition-colors">
                                      {item.label}
                                    </h4>
                                    {item.description && (
                                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center justify-between pt-3 mt-auto border-t border-border/30">
                                  <Badge variant="secondary" className={cn("text-[10px] gap-1", typeColors[item.type])}>
                                    {(() => {
                                      const TypeIcon = typeIcons[item.type];
                                      return <TypeIcon className="w-3 h-3" />;
                                    })()}
                                    {typeLabels[item.type]}
                                  </Badge>
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary inline-flex items-center gap-1 hover:underline font-medium"
                                  >
                                    Open <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            </ScrollReveal>
                          ))}
                        </div>
                      </CardContent>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </ScrollReveal>
          ))}

          {filteredResources.length === 0 && (
            <ScrollReveal variant="scale">
              <Card className="glass-card p-12 text-center">
                <CardContent className="max-w-md mx-auto">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="font-serif text-2xl font-bold text-foreground mb-2">No resources found</h3>
                  <p className="text-muted-foreground mb-6">Try adjusting your search or filters.</p>
                  <Button variant="outline" onClick={() => { setSearchQuery(""); setSelectedTypes([]); }}>
                    Clear all filters
                  </Button>
                </CardContent>
              </Card>
            </ScrollReveal>
          )}
        </div>

        {/* CTA */}
        <ScrollReveal delay={200} variant="up">
          <div className="text-center mt-16 p-8 bg-gradient-to-r from-primary/10 to-accent/20 rounded-3xl">
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-3">
              Can't find what you're looking for?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Our AI companion can help you discover personalized resources based on your needs.
            </p>
            <Link to="/app?section=chat">
              <Button size="lg" className="gradient-calm text-primary-foreground gap-2">
                <Sparkles className="w-4 h-4" />
                Ask MindfulAI
              </Button>
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};

export default ResourcesPage;