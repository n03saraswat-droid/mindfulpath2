import { CourseQuizData } from "@/components/CourseQuiz";

export const courseQuizzes: CourseQuizData[] = [
  {
    courseId: "anxiety",
    title: "Understanding Anxiety Quiz",
    questions: [
      {
        id: "anx-1",
        question: "What is anxiety primarily characterized by?",
        options: [
          "A constant feeling of happiness",
          "Persistent worry and fear about everyday situations",
          "Complete absence of emotions",
          "Only physical symptoms without mental effects"
        ],
        correctAnswer: 1,
        explanation: "Anxiety is characterized by persistent worry and fear about everyday situations, often accompanied by physical symptoms like increased heart rate and tension."
      },
      {
        id: "anx-2",
        question: "Which breathing technique is commonly used to reduce anxiety?",
        options: [
          "Breathing as fast as possible",
          "Holding your breath for long periods",
          "Deep, slow diaphragmatic breathing",
          "Shallow chest breathing"
        ],
        correctAnswer: 2,
        explanation: "Deep, slow diaphragmatic breathing activates the parasympathetic nervous system, which helps calm the body's stress response."
      },
      {
        id: "anx-3",
        question: "What is cognitive restructuring?",
        options: [
          "A type of brain surgery",
          "Rearranging furniture to reduce stress",
          "Identifying and challenging negative thought patterns",
          "Memorizing positive affirmations"
        ],
        correctAnswer: 2,
        explanation: "Cognitive restructuring is a CBT technique that involves identifying, challenging, and changing unhelpful thought patterns that contribute to anxiety."
      },
      {
        id: "anx-4",
        question: "Which of these is a common physical symptom of anxiety?",
        options: [
          "Decreased heart rate",
          "Muscle relaxation",
          "Increased appetite always",
          "Rapid heartbeat and muscle tension"
        ],
        correctAnswer: 3,
        explanation: "Anxiety often manifests physically with symptoms like rapid heartbeat, muscle tension, sweating, and shortness of breath as part of the body's fight-or-flight response."
      },
      {
        id: "anx-5",
        question: "What is an anxiety trigger?",
        options: [
          "A button that stops anxiety instantly",
          "A situation, thought, or event that causes anxiety to increase",
          "A medication for anxiety",
          "A type of therapy"
        ],
        correctAnswer: 1,
        explanation: "An anxiety trigger is any situation, thought, memory, or event that causes an increase in anxiety symptoms. Identifying triggers is key to managing anxiety."
      }
    ]
  },
  {
    courseId: "depression",
    title: "Overcoming Depression Quiz",
    questions: [
      {
        id: "dep-1",
        question: "How does depression differ from normal sadness?",
        options: [
          "Depression only lasts a few hours",
          "Depression is persistent, lasting weeks or more, and affects daily functioning",
          "They are exactly the same thing",
          "Sadness is more severe than depression"
        ],
        correctAnswer: 1,
        explanation: "Unlike normal sadness, depression is persistent (lasting two weeks or more), affects multiple areas of life, and significantly impairs daily functioning."
      },
      {
        id: "dep-2",
        question: "What is behavioral activation?",
        options: [
          "A type of medication",
          "Waiting for motivation before doing activities",
          "Engaging in meaningful activities even when not feeling motivated",
          "Avoiding all activities until feeling better"
        ],
        correctAnswer: 2,
        explanation: "Behavioral activation involves scheduling and engaging in meaningful activities even when not feeling motivated, which can help break the cycle of depression."
      },
      {
        id: "dep-3",
        question: "How does physical health impact depression?",
        options: [
          "Physical health has no connection to mental health",
          "Exercise, sleep, and nutrition significantly affect mood and depression",
          "Only medication can affect depression",
          "Physical activity makes depression worse"
        ],
        correctAnswer: 1,
        explanation: "Physical health significantly impacts depression. Regular exercise, adequate sleep, and proper nutrition can help improve mood and reduce depressive symptoms."
      },
      {
        id: "dep-4",
        question: "What are negative automatic thoughts?",
        options: [
          "Thoughts that are always true",
          "Positive self-talk",
          "Involuntary negative thoughts that pop up and affect mood",
          "Thoughts that only occur during sleep"
        ],
        correctAnswer: 2,
        explanation: "Negative automatic thoughts are involuntary, often distorted thoughts that pop up quickly and can worsen depressive symptoms. Learning to identify and challenge them is a key part of CBT."
      },
      {
        id: "dep-5",
        question: "Why is social connection important in depression recovery?",
        options: [
          "It isn't important at all",
          "Social isolation improves depression",
          "Connection reduces isolation, provides support, and improves mood",
          "Only professional help matters"
        ],
        correctAnswer: 2,
        explanation: "Social connection is crucial because isolation often worsens depression. Connecting with others provides emotional support, reduces loneliness, and can improve overall well-being."
      }
    ]
  },
  {
    courseId: "stress",
    title: "Stress Management Quiz",
    questions: [
      {
        id: "str-1",
        question: "What happens to the body during the stress response?",
        options: [
          "The body becomes completely relaxed",
          "Cortisol and adrenaline are released, increasing heart rate and alertness",
          "Blood pressure decreases significantly",
          "The digestive system speeds up"
        ],
        correctAnswer: 1,
        explanation: "During stress, the body releases cortisol and adrenaline, which increase heart rate, blood pressure, and alertness as part of the 'fight or flight' response."
      },
      {
        id: "str-2",
        question: "What is an effective time management strategy for reducing stress?",
        options: [
          "Doing everything at the last minute",
          "Never saying no to requests",
          "Prioritizing tasks and breaking them into smaller steps",
          "Multitasking on everything simultaneously"
        ],
        correctAnswer: 2,
        explanation: "Prioritizing tasks and breaking them into manageable steps helps prevent overwhelm and makes large tasks feel more achievable, reducing stress."
      },
      {
        id: "str-3",
        question: "What is progressive muscle relaxation?",
        options: [
          "Exercising until exhausted",
          "Tensing and then releasing muscle groups to reduce physical tension",
          "Avoiding all physical activity",
          "A type of massage therapy"
        ],
        correctAnswer: 1,
        explanation: "Progressive muscle relaxation involves systematically tensing and then releasing different muscle groups, which helps reduce physical tension and promotes relaxation."
      },
      {
        id: "str-4",
        question: "Why is setting boundaries important for stress management?",
        options: [
          "Boundaries aren't related to stress",
          "It helps protect your time and energy from being overextended",
          "You should always say yes to everything",
          "Boundaries make stress worse"
        ],
        correctAnswer: 1,
        explanation: "Setting healthy boundaries protects your time and energy, prevents burnout, and helps maintain a sustainable balance between responsibilities and self-care."
      }
    ]
  },
  {
    courseId: "anger",
    title: "Anger Management Quiz",
    questions: [
      {
        id: "ang-1",
        question: "Is anger a normal emotion?",
        options: [
          "No, anger should never be felt",
          "Yes, but it's how we express it that matters",
          "Only some people feel anger",
          "Anger is always harmful"
        ],
        correctAnswer: 1,
        explanation: "Anger is a normal, healthy emotion. The key is learning to express and manage it in healthy ways that don't harm yourself or others."
      },
      {
        id: "ang-2",
        question: "What are early warning signs of anger?",
        options: [
          "Feeling calm and relaxed",
          "Decreased heart rate",
          "Physical tension, clenched fists, increased heart rate, racing thoughts",
          "Improved concentration"
        ],
        correctAnswer: 2,
        explanation: "Early warning signs of anger include physical changes like muscle tension, clenched fists, increased heart rate, and mental changes like racing or hostile thoughts."
      },
      {
        id: "ang-3",
        question: "What is an effective 'cooling down' strategy when angry?",
        options: [
          "Immediately confronting the person who upset you",
          "Suppressing all emotions",
          "Taking a timeout to breathe and calm down before responding",
          "Breaking objects to release tension"
        ],
        correctAnswer: 2,
        explanation: "Taking a timeout allows you to calm down physiologically and think more clearly before responding, leading to more constructive outcomes."
      },
      {
        id: "ang-4",
        question: "What is assertive communication?",
        options: [
          "Yelling to make your point",
          "Staying silent to avoid conflict",
          "Expressing your needs clearly and respectfully without aggression",
          "Agreeing with everything others say"
        ],
        correctAnswer: 2,
        explanation: "Assertive communication means expressing your thoughts, feelings, and needs clearly and respectfully, without being passive or aggressive."
      },
      {
        id: "ang-5",
        question: "How can you prevent anger from building up over time?",
        options: [
          "Ignore all frustrations until they explode",
          "Address issues early, practice regular stress relief, and communicate openly",
          "Avoid all potentially frustrating situations",
          "Keep all feelings to yourself"
        ],
        correctAnswer: 1,
        explanation: "Preventing chronic anger involves addressing issues when they're small, practicing regular stress management, and maintaining open communication about your needs."
      }
    ]
  },
  {
    courseId: "sleep",
    title: "Better Sleep Habits Quiz",
    questions: [
      {
        id: "slp-1",
        question: "What is sleep hygiene?",
        options: [
          "Showering before bed",
          "Habits and practices that promote consistent, quality sleep",
          "Cleaning your bedroom daily",
          "Using special pillows"
        ],
        correctAnswer: 1,
        explanation: "Sleep hygiene refers to the habits, behaviors, and environmental factors that promote consistent, quality sleep."
      },
      {
        id: "slp-2",
        question: "How does screen time affect sleep?",
        options: [
          "Blue light from screens has no effect on sleep",
          "Blue light suppresses melatonin, making it harder to fall asleep",
          "Screens always improve sleep quality",
          "Only TV screens affect sleep"
        ],
        correctAnswer: 1,
        explanation: "Blue light from electronic screens suppresses the production of melatonin, the hormone that regulates sleep, making it harder to fall asleep."
      },
      {
        id: "slp-3",
        question: "What is an effective wind-down routine?",
        options: [
          "Vigorous exercise right before bed",
          "Drinking coffee to relax",
          "Calming activities like reading, gentle stretching, or meditation",
          "Checking work emails"
        ],
        correctAnswer: 2,
        explanation: "An effective wind-down routine includes calming activities that signal to your body it's time for sleep, such as reading, gentle stretching, or meditation."
      },
      {
        id: "slp-4",
        question: "What bedroom conditions are best for sleep?",
        options: [
          "Warm, bright, and noisy",
          "Cool, dark, and quiet",
          "Very cold and completely silent",
          "Bright with TV on for background noise"
        ],
        correctAnswer: 1,
        explanation: "Optimal sleep conditions include a cool temperature (around 65-68°F), darkness to promote melatonin production, and minimal noise disruption."
      }
    ]
  },
  {
    courseId: "self-esteem",
    title: "Building Self-Esteem Quiz",
    questions: [
      {
        id: "est-1",
        question: "What is self-esteem?",
        options: [
          "Thinking you're better than everyone else",
          "Your overall sense of personal value and self-worth",
          "Never having any negative thoughts",
          "Being perfect at everything"
        ],
        correctAnswer: 1,
        explanation: "Self-esteem is your overall subjective sense of personal worth or value. It's how much you appreciate and like yourself regardless of circumstances."
      },
      {
        id: "est-2",
        question: "What is the 'inner critic'?",
        options: [
          "A helpful voice that always gives good advice",
          "The negative self-talk that judges and criticizes you harshly",
          "Your conscience",
          "Feedback from others"
        ],
        correctAnswer: 1,
        explanation: "The inner critic is the internal voice of negative self-talk that judges, criticizes, and often holds us to impossible standards."
      },
      {
        id: "est-3",
        question: "How can you build self-esteem through goal-setting?",
        options: [
          "Set impossible goals to challenge yourself",
          "Avoid all goals to prevent failure",
          "Set achievable goals and celebrate small wins",
          "Only focus on what you can't do"
        ],
        correctAnswer: 2,
        explanation: "Setting achievable goals and celebrating small wins builds self-efficacy and confidence, gradually strengthening self-esteem over time."
      },
      {
        id: "est-4",
        question: "What is self-compassion?",
        options: [
          "Making excuses for bad behavior",
          "Being lazy and unproductive",
          "Treating yourself with the same kindness you'd offer a good friend",
          "Ignoring all your flaws"
        ],
        correctAnswer: 2,
        explanation: "Self-compassion means treating yourself with the same kindness, care, and understanding that you would offer to a good friend, especially during difficult times."
      },
      {
        id: "est-5",
        question: "Why is recognizing your strengths important for self-esteem?",
        options: [
          "It makes you arrogant",
          "It's not important at all",
          "It provides a realistic, balanced view of yourself and builds confidence",
          "You should only focus on weaknesses"
        ],
        correctAnswer: 2,
        explanation: "Recognizing strengths provides a balanced self-view, counters the negativity bias of low self-esteem, and builds genuine confidence."
      }
    ]
  },
  {
    courseId: "relationships",
    title: "Healthy Relationships Quiz",
    questions: [
      {
        id: "rel-1",
        question: "What is active listening?",
        options: [
          "Waiting for your turn to speak",
          "Fully focusing on the speaker and seeking to understand their message",
          "Giving advice immediately",
          "Multitasking while someone talks"
        ],
        correctAnswer: 1,
        explanation: "Active listening means fully concentrating on what someone is saying, understanding their message, and responding thoughtfully."
      },
      {
        id: "rel-2",
        question: "What are attachment styles?",
        options: [
          "How physically close you sit to others",
          "Patterns of relating to others formed from early experiences",
          "How attached you are to material things",
          "Preference for certain activities"
        ],
        correctAnswer: 1,
        explanation: "Attachment styles are patterns of relating to others that develop based on early life experiences with caregivers and influence adult relationships."
      },
      {
        id: "rel-3",
        question: "What is a healthy approach to conflict in relationships?",
        options: [
          "Avoid all disagreements at any cost",
          "Win every argument",
          "Address issues calmly, listen to understand, and seek solutions together",
          "Give the silent treatment"
        ],
        correctAnswer: 2,
        explanation: "Healthy conflict resolution involves addressing issues calmly, listening to understand (not just to respond), and working together to find solutions."
      },
      {
        id: "rel-4",
        question: "What builds trust in relationships?",
        options: [
          "Keeping secrets",
          "Consistency, honesty, and following through on commitments",
          "Never disagreeing",
          "Constantly checking on your partner"
        ],
        correctAnswer: 1,
        explanation: "Trust is built through consistency, honesty, reliability, and following through on commitments over time."
      }
    ]
  },
  {
    courseId: "mindfulness",
    title: "Mindfulness Essentials Quiz",
    questions: [
      {
        id: "mnd-1",
        question: "What is mindfulness?",
        options: [
          "Thinking about the past",
          "Planning for the future",
          "Paying attention to the present moment without judgment",
          "Emptying your mind completely"
        ],
        correctAnswer: 2,
        explanation: "Mindfulness is the practice of paying attention to the present moment intentionally and without judgment."
      },
      {
        id: "mnd-2",
        question: "What is the purpose of focusing on breath in meditation?",
        options: [
          "To hyperventilate",
          "It serves as an anchor to the present moment",
          "To hold your breath as long as possible",
          "To breathe as fast as possible"
        ],
        correctAnswer: 1,
        explanation: "The breath serves as an anchor to the present moment. When your mind wanders, you can always return attention to the breath."
      },
      {
        id: "mnd-3",
        question: "What is a body scan meditation?",
        options: [
          "Getting an MRI",
          "Systematically bringing awareness to different parts of the body",
          "Checking for physical injuries",
          "Exercising different muscle groups"
        ],
        correctAnswer: 1,
        explanation: "A body scan meditation involves systematically bringing awareness to different parts of the body, noticing sensations without trying to change them."
      },
      {
        id: "mnd-4",
        question: "How can you practice mindfulness in daily life?",
        options: [
          "Only during formal meditation sessions",
          "By bringing full attention to everyday activities like eating or walking",
          "By multitasking as much as possible",
          "By thinking about multiple things at once"
        ],
        correctAnswer: 1,
        explanation: "Mindfulness can be practiced during any daily activity by bringing full, non-judgmental attention to what you're doing in the present moment."
      },
      {
        id: "mnd-5",
        question: "What should you do when your mind wanders during meditation?",
        options: [
          "Get frustrated and give up",
          "Force yourself to stop thinking",
          "Gently notice the wandering and return attention to your focus point",
          "Meditation isn't working if your mind wanders"
        ],
        correctAnswer: 2,
        explanation: "Mind wandering is normal and expected. The practice is to gently notice when it happens and kindly redirect attention back to your focus point."
      }
    ]
  },
  {
    courseId: "social-anxiety",
    title: "Social Anxiety Quiz",
    questions: [
      {
        id: "soc-1",
        question: "What is social anxiety disorder?",
        options: [
          "Being shy occasionally",
          "Intense fear of being judged or embarrassed in social situations",
          "Disliking all people",
          "Being introverted"
        ],
        correctAnswer: 1,
        explanation: "Social anxiety disorder involves intense, persistent fear of being watched, judged, or embarrassed in social situations, going beyond normal shyness."
      },
      {
        id: "soc-2",
        question: "What cognitive distortion is common in social anxiety?",
        options: [
          "Optimism bias",
          "Mind reading — assuming others are thinking negatively about you",
          "Always seeing the bright side",
          "Ignoring social cues"
        ],
        correctAnswer: 1,
        explanation: "Mind reading is a common cognitive distortion where you assume you know what others are thinking, usually assuming it's negative."
      },
      {
        id: "soc-3",
        question: "What is exposure therapy for social anxiety?",
        options: [
          "Avoiding all feared situations permanently",
          "Gradually and repeatedly facing feared social situations in a safe way",
          "Forcing yourself into the most terrifying situation immediately",
          "Only talking about fears without acting"
        ],
        correctAnswer: 1,
        explanation: "Exposure therapy involves gradually and systematically facing feared social situations, starting with less anxiety-provoking ones and building up."
      },
      {
        id: "soc-4",
        question: "Which safety behavior can maintain social anxiety?",
        options: [
          "Making eye contact",
          "Speaking clearly",
          "Avoiding speaking up, rehearsing every word, or staying near exits",
          "Being yourself"
        ],
        correctAnswer: 2,
        explanation: "Safety behaviors like avoiding participation, over-rehearsing, or positioning near exits provide short-term relief but maintain anxiety long-term by preventing learning."
      },
      {
        id: "soc-5",
        question: "How does self-focused attention affect social anxiety?",
        options: [
          "It reduces anxiety",
          "It has no effect",
          "It increases anxiety by making you hyper-aware of your own perceived flaws",
          "It helps you perform better socially"
        ],
        correctAnswer: 2,
        explanation: "Excessive self-focused attention increases social anxiety by making you overly aware of your own sensations and perceived shortcomings rather than engaging with others."
      }
    ]
  },
  {
    courseId: "trauma",
    title: "Trauma & Healing Quiz",
    questions: [
      {
        id: "trm-1",
        question: "What is a trauma response?",
        options: [
          "Choosing to be dramatic",
          "The body and mind's automatic reaction to a threatening or overwhelming event",
          "A sign of weakness",
          "Something only soldiers experience"
        ],
        correctAnswer: 1,
        explanation: "A trauma response is the body and mind's automatic, protective reaction to a threatening or overwhelming event. It is not a choice or a sign of weakness."
      },
      {
        id: "trm-2",
        question: "What does 'The Body Keeps the Score' mean?",
        options: [
          "You should exercise more",
          "Trauma is stored in the body and manifests as physical symptoms",
          "Your body counts how many bad things happen",
          "Physical health is unrelated to mental health"
        ],
        correctAnswer: 1,
        explanation: "This concept means that trauma is not just a psychological experience — it gets stored in the body and can manifest as physical symptoms, tension, and pain."
      },
      {
        id: "trm-3",
        question: "What is a grounding technique?",
        options: [
          "Standing barefoot on the ground",
          "A strategy that uses the senses to bring you back to the present moment",
          "Lying flat on the floor",
          "Gardening"
        ],
        correctAnswer: 1,
        explanation: "Grounding techniques use sensory awareness (like the 5-4-3-2-1 method) to anchor you in the present moment when triggered by trauma memories."
      },
      {
        id: "trm-4",
        question: "What is a trauma trigger?",
        options: [
          "The original traumatic event",
          "A stimulus that reminds you of the trauma and activates a stress response",
          "A type of gun",
          "Something that only affects you if you let it"
        ],
        correctAnswer: 1,
        explanation: "A trauma trigger is any sensory input (sound, smell, sight, etc.) that reminds the brain of the traumatic event and activates the body's stress response."
      },
      {
        id: "trm-5",
        question: "Why is safety important in trauma recovery?",
        options: [
          "It's not important",
          "Because establishing physical and emotional safety is the foundation for healing",
          "Only physical safety matters",
          "Safety prevents all triggers"
        ],
        correctAnswer: 1,
        explanation: "Establishing safety — both physical and emotional — is the critical first stage of trauma recovery, as healing cannot occur when someone still feels threatened."
      }
    ]
  },
  {
    courseId: "panic",
    title: "Panic Attack Recovery Quiz",
    questions: [
      {
        id: "pan-1",
        question: "What is a panic attack?",
        options: [
          "A heart attack",
          "A sudden episode of intense fear with physical symptoms like racing heart and shortness of breath",
          "Being slightly nervous",
          "A permanent condition"
        ],
        correctAnswer: 1,
        explanation: "A panic attack is a sudden surge of intense fear or discomfort that peaks within minutes, accompanied by physical symptoms like racing heart, sweating, and shortness of breath."
      },
      {
        id: "pan-2",
        question: "What is the 5-4-3-2-1 grounding technique?",
        options: [
          "Counting backwards from 5",
          "Identifying 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste",
          "Taking 5 deep breaths",
          "A type of exercise"
        ],
        correctAnswer: 1,
        explanation: "The 5-4-3-2-1 technique engages all five senses to anchor you in the present moment, helping interrupt the panic cycle."
      },
      {
        id: "pan-3",
        question: "Can a panic attack cause actual physical harm?",
        options: [
          "Yes, they can be fatal",
          "No, while extremely uncomfortable, panic attacks are not physically dangerous",
          "Only if they last more than an hour",
          "They always lead to fainting"
        ],
        correctAnswer: 1,
        explanation: "While panic attacks feel terrifying and produce real physical symptoms, they are not physically dangerous and will pass on their own."
      },
      {
        id: "pan-4",
        question: "What is 'fear of fear' in panic disorder?",
        options: [
          "Being afraid of horror movies",
          "The anxiety about having another panic attack, which can trigger more attacks",
          "A rare phobia",
          "Something that goes away on its own"
        ],
        correctAnswer: 1,
        explanation: "Fear of fear (anticipatory anxiety) is the dread of having another panic attack, which creates a cycle where anxiety about panicking can itself trigger panic attacks."
      },
      {
        id: "pan-5",
        question: "What breathing technique helps during a panic attack?",
        options: [
          "Breathing as fast as possible",
          "Holding your breath",
          "Slow, controlled breathing — inhale 4 counts, hold 4, exhale 6",
          "Breathing into a paper bag always works"
        ],
        correctAnswer: 2,
        explanation: "Slow, controlled breathing (like box breathing or extended exhale) activates the parasympathetic nervous system, counteracting the panic response."
      }
    ]
  },
  {
    courseId: "ocd",
    title: "Understanding OCD Quiz",
    questions: [
      {
        id: "ocd-1",
        question: "What does OCD stand for?",
        options: [
          "Obsessive Cleaning Disorder",
          "Obsessive-Compulsive Disorder",
          "Over-Cautious Disorder",
          "Occasional Checking Disorder"
        ],
        correctAnswer: 1,
        explanation: "OCD stands for Obsessive-Compulsive Disorder, characterized by unwanted, intrusive thoughts (obsessions) and repetitive behaviors (compulsions)."
      },
      {
        id: "ocd-2",
        question: "What is the difference between obsessions and compulsions?",
        options: [
          "They are the same thing",
          "Obsessions are unwanted thoughts; compulsions are behaviors performed to reduce the anxiety",
          "Obsessions are behaviors; compulsions are thoughts",
          "Only one of them is part of OCD"
        ],
        correctAnswer: 1,
        explanation: "Obsessions are unwanted, intrusive thoughts or urges that cause distress. Compulsions are repetitive behaviors or mental acts performed to reduce the anxiety caused by obsessions."
      },
      {
        id: "ocd-3",
        question: "What is ERP therapy?",
        options: [
          "Emergency Response Protocol",
          "Exposure and Response Prevention — facing fears without performing compulsions",
          "Emotional Reprocessing Plan",
          "A type of medication"
        ],
        correctAnswer: 1,
        explanation: "ERP (Exposure and Response Prevention) is the gold-standard treatment for OCD, involving gradual exposure to anxiety triggers while resisting compulsive behaviors."
      },
      {
        id: "ocd-4",
        question: "Is OCD just about being neat and organized?",
        options: [
          "Yes, OCD is just being very tidy",
          "No, OCD involves distressing intrusive thoughts and can manifest in many ways",
          "OCD only involves hand-washing",
          "OCD is a personality trait, not a disorder"
        ],
        correctAnswer: 1,
        explanation: "OCD is far more than tidiness. It involves distressing, unwanted thoughts and can manifest as fears about harm, contamination, symmetry, religious/moral concerns, and many other themes."
      },
      {
        id: "ocd-5",
        question: "Why do compulsions make OCD worse over time?",
        options: [
          "They don't — compulsions cure OCD",
          "They provide temporary relief but reinforce the cycle of obsession and anxiety",
          "Compulsions have no effect",
          "They only make it worse if done incorrectly"
        ],
        correctAnswer: 1,
        explanation: "Compulsions provide temporary relief but reinforce the brain's belief that the obsession was a real threat, strengthening the OCD cycle over time."
      }
    ]
  },
  {
    courseId: "eating-disorders",
    title: "Eating Disorders Awareness Quiz",
    questions: [
      {
        id: "ed-1",
        question: "Which of these is an eating disorder?",
        options: [
          "Being a picky eater",
          "Anorexia nervosa, bulimia nervosa, and binge eating disorder",
          "Only anorexia",
          "Choosing to diet occasionally"
        ],
        correctAnswer: 1,
        explanation: "Eating disorders include anorexia nervosa, bulimia nervosa, binge eating disorder (BED), ARFID, and others. They are serious mental health conditions, not lifestyle choices."
      },
      {
        id: "ed-2",
        question: "Can you tell if someone has an eating disorder by looking at them?",
        options: [
          "Yes, they always look underweight",
          "No, eating disorders affect people of all body sizes",
          "Only overweight people have eating disorders",
          "You can always tell by their behavior at meals"
        ],
        correctAnswer: 1,
        explanation: "Eating disorders affect people of all body sizes, ages, genders, and backgrounds. You cannot determine someone's health or eating disorder status based on appearance."
      },
      {
        id: "ed-3",
        question: "How does media influence body image?",
        options: [
          "Media has no effect on body image",
          "Media always promotes healthy body image",
          "Unrealistic beauty standards in media can contribute to body dissatisfaction",
          "Only social media affects body image"
        ],
        correctAnswer: 2,
        explanation: "Media often promotes unrealistic and narrow beauty standards, which research shows can contribute to body dissatisfaction and disordered eating behaviors."
      },
      {
        id: "ed-4",
        question: "What is the first step toward eating disorder recovery?",
        options: [
          "Going on a different diet",
          "Seeking professional help from specialists trained in eating disorders",
          "Trying to recover completely on your own",
          "Ignoring the problem"
        ],
        correctAnswer: 1,
        explanation: "The first step is seeking professional help from healthcare providers trained in eating disorders, as these are complex conditions requiring specialized treatment."
      },
      {
        id: "ed-5",
        question: "Are eating disorders a choice?",
        options: [
          "Yes, people choose to have eating disorders",
          "No, they are complex mental illnesses influenced by genetic, psychological, and social factors",
          "Only some eating disorders are choices",
          "They are just phases that people grow out of"
        ],
        correctAnswer: 1,
        explanation: "Eating disorders are not choices. They are serious mental illnesses with biological, psychological, and social contributing factors that require professional treatment."
      }
    ]
  },
  {
    courseId: "grief",
    title: "Grief & Loss Quiz",
    questions: [
      {
        id: "grf-1",
        question: "Are the 'stages of grief' a linear process?",
        options: [
          "Yes, everyone goes through them in order",
          "No, grief is unique and people may experience stages in any order or revisit them",
          "There are exactly 5 stages everyone experiences",
          "The stages only apply to death"
        ],
        correctAnswer: 1,
        explanation: "Grief is not linear. People may experience stages in any order, skip some, or revisit them. Everyone's grief journey is unique."
      },
      {
        id: "grf-2",
        question: "What types of loss can cause grief?",
        options: [
          "Only the death of a loved one",
          "Death, divorce, job loss, health changes, and other significant losses",
          "Only sudden losses",
          "Only losses that others consider important"
        ],
        correctAnswer: 1,
        explanation: "Grief can result from many types of loss: death, relationship endings, job loss, health changes, loss of identity, moving, and other significant life changes."
      },
      {
        id: "grf-3",
        question: "What is 'complicated grief'?",
        options: [
          "Normal grief",
          "Grief that is prolonged and significantly impairs daily functioning for an extended period",
          "Grief about a complicated person",
          "Feeling multiple emotions at once"
        ],
        correctAnswer: 1,
        explanation: "Complicated (prolonged) grief is when intense grief symptoms persist for an extended period and significantly impair a person's ability to function in daily life."
      },
      {
        id: "grf-4",
        question: "Is there a 'right' way to grieve?",
        options: [
          "Yes, you must cry and talk about it",
          "You should get over it within a few weeks",
          "No, everyone grieves differently and there is no single right way",
          "You should grieve alone"
        ],
        correctAnswer: 2,
        explanation: "There is no single right way to grieve. People express and process grief differently based on their personality, culture, relationship with what was lost, and support system."
      },
      {
        id: "grf-5",
        question: "How can you support someone who is grieving?",
        options: [
          "Tell them to move on",
          "Avoid mentioning the loss",
          "Be present, listen without judgment, and let them grieve at their own pace",
          "Try to fix their feelings"
        ],
        correctAnswer: 2,
        explanation: "The best support is being present, listening without judgment, acknowledging their pain, and allowing them to grieve at their own pace without pressure to 'get over it.'"
      }
    ]
  },
  {
    courseId: "burnout",
    title: "Burnout Recovery Quiz",
    questions: [
      {
        id: "bo-1",
        question: "How does the WHO define burnout?",
        options: [
          "A medical condition requiring medication",
          "An occupational phenomenon resulting from chronic workplace stress that has not been successfully managed",
          "The same as depression",
          "Just being tired after a long week"
        ],
        correctAnswer: 1,
        explanation: "WHO classifies burnout as an occupational phenomenon (not a medical condition) resulting from chronic workplace stress that has not been successfully managed."
      },
      {
        id: "bo-2",
        question: "What are the three dimensions of burnout?",
        options: [
          "Tiredness, hunger, thirst",
          "Exhaustion, cynicism/detachment, reduced professional efficacy",
          "Sadness, anger, fear",
          "Physical pain, mental fog, insomnia"
        ],
        correctAnswer: 1,
        explanation: "The three dimensions are: 1) Feelings of energy depletion/exhaustion, 2) Increased mental distance from job/cynicism, 3) Reduced professional efficacy."
      },
      {
        id: "bo-3",
        question: "What is a key difference between stress and burnout?",
        options: [
          "Stress is over-engagement; burnout is disengagement",
          "Stress is physical; burnout is mental",
          "Stress is short-term; burnout is permanent",
          "There is no difference"
        ],
        correctAnswer: 0,
        explanation: "Stress typically involves over-engagement, frantic energy, and hyper-arousal. Burnout involves disengagement, emotional blunting, and depletion."
      },
      {
        id: "bo-4",
        question: "Which is NOT a recommended recovery strategy?",
        options: [
          "Setting firm work boundaries",
          "Complete isolation from all people",
          "Gradual re-engagement with meaningful activities",
          "Prioritizing rest and sleep"
        ],
        correctAnswer: 1,
        explanation: "While solitude can help, complete isolation worsens burnout. Recovery involves connection, boundaries, rest, and gradual re-engagement with what matters."
      },
      {
        id: "bo-5",
        question: "What prevents burnout relapse?",
        options: [
          "Working harder to prove yourself",
          "Sustainable habits: boundaries, self-awareness, regular recovery, value alignment",
          "Ignoring early warning signs",
          "Changing jobs repeatedly"
        ],
        correctAnswer: 1,
        explanation: "Sustainable prevention requires ongoing boundary-setting, self-monitoring for warning signs, regular recovery practices, and aligning work with personal values."
      }
    ]
  },
  {
    courseId: "panic",
    title: "Panic Attack Management Quiz",
    questions: [
      {
        id: "pa-1",
        question: "What happens during a panic attack physiologically?",
        options: [
          "The body shuts down completely",
          "The fight-or-flight system activates intensely without real danger",
          "Heart stops beating temporarily",
          "Brain stops producing neurotransmitters"
        ],
        correctAnswer: 1,
        explanation: "Panic attacks involve sudden activation of the fight-or-flight response (sympathetic nervous system) — racing heart, rapid breathing, sweating, trembling — despite no actual threat."
      },
      {
        id: "pa-2",
        question: "How long do panic attacks typically peak?",
        options: [
          "Several hours",
          "10 minutes or less",
          "Days",
          "Exactly 30 minutes"
        ],
        correctAnswer: 1,
        explanation: "Panic attacks typically reach peak intensity within 10 minutes and then gradually subside, though residual anxiety may linger."
      },
      {
        id: "pa-3",
        question: "What is interoceptive exposure?",
        options: [
          "Avoiding all physical sensations",
          "Deliberately inducing feared bodily sensations to learn they aren't dangerous",
          "Exposing yourself to external triggers only",
          "Taking medication to stop sensations"
        ],
        correctAnswer: 1,
        explanation: "Interoceptive exposure involves deliberately bringing on feared physical sensations (like dizziness, racing heart) in a controlled way to learn they're not dangerous."
      },
      {
        id: "pa-4",
        question: "Which breathing technique helps during panic?",
        options: [
          "Rapid, shallow breathing",
          "Holding breath as long as possible",
          "Slow, diaphragmatic breathing with longer exhales",
          "Breathing into a paper bag (always recommended)"
        ],
        correctAnswer: 2,
        explanation: "Slow diaphragmatic breathing with extended exhales activates the parasympathetic nervous system, countering the hyperventilation common in panic."
      },
      {
        id: "pa-5",
        question: "When should someone seek professional help for panic?",
        options: [
          "Only after 10+ attacks",
          "When attacks interfere with daily life, cause avoidance, or create fear of future attacks",
          "Never — panic always goes away on its own",
          "Only if medication is wanted"
        ],
        correctAnswer: 1,
        explanation: "Professional help is recommended when panic attacks cause significant distress, lead to avoidance behaviors, create anticipatory anxiety, or interfere with daily functioning."
      }
    ]
  },
  {
    courseId: "ocd",
    title: "Understanding OCD Quiz",
    questions: [
      {
        id: "ocd-1",
        question: "What are the two core components of OCD?",
        options: [
          "Sadness and anxiety",
          "Obsessions (intrusive thoughts) and compulsions (repetitive behaviors/mental acts)",
          "Worry and stress",
          "Fear and avoidance"
        ],
        correctAnswer: 1,
        explanation: "OCD involves obsessions (unwanted intrusive thoughts, images, urges) and compulsions (repetitive behaviors or mental acts performed to reduce distress)."
      },
      {
        id: "ocd-2",
        question: "What is ERP (Exposure and Response Prevention)?",
        options: [
          "Avoiding all triggers",
          "The gold-standard treatment: facing fears without doing compulsions",
          "Taking medication only",
          "Talking about childhood trauma"
        ],
        correctAnswer: 1,
        explanation: "ERP is the most effective treatment for OCD. It involves gradual exposure to feared situations/thoughts while deliberately NOT performing compulsions."
      },
      {
        id: "ocd-3",
        question: "Which is a common OCD theme?",
        options: [
          "Enjoying organization",
          "Contamination fears, harm obsessions, symmetry/ordering, taboo thoughts",
          "Being a perfectionist at work",
          "Liking things clean"
        ],
        correctAnswer: 1,
        explanation: "Common OCD themes include contamination, harm (to self/others), symmetry/exactness, taboo/sexual/religious thoughts, and checking — all causing significant distress."
      },
      {
        id: "ocd-4",
        question: "Why do compulsions temporarily reduce anxiety but worsen OCD long-term?",
        options: [
          "They're addictive",
          "They prevent learning that the feared outcome won't happen, reinforcing the obsession-compulsion cycle",
          "They damage the brain",
          "They're a sign of weakness"
        ],
        correctAnswer: 1,
        explanation: "Compulsions provide short-term relief but prevent 'disconfirmation' — learning that the feared consequence doesn't occur without the ritual — thus maintaining the cycle."
      },
      {
        id: "ocd-5",
        question: "Can people with OCD live fulfilling lives?",
        options: [
          "No, OCD is permanently disabling",
          "Yes, with proper treatment (ERP, medication) many achieve significant symptom reduction and live full lives",
          "Only if they hide their symptoms",
          "Only with lifelong hospitalization"
        ],
        correctAnswer: 1,
        explanation: "With evidence-based treatment (especially ERP), many people with OCD achieve substantial symptom reduction and live rich, meaningful lives. Recovery is possible."
      }
    ]
  },
  {
    courseId: "ptsd",
    title: "Trauma & PTSD Recovery Quiz",
    questions: [
      {
        id: "ptsd-1",
        question: "What distinguishes PTSD from normal stress reactions?",
        options: [
          "PTSD only happens to soldiers",
          "Symptoms persist >1 month and significantly impair functioning after trauma exposure",
          "PTSD means you're weak",
          "It only happens immediately after trauma"
        ],
        correctAnswer: 1,
        explanation: "PTSD involves persistent symptoms (intrusion, avoidance, negative cognition/mood, arousal) lasting over 1 month that cause significant distress or functional impairment."
      },
      {
        id: "ptsd-2",
        question: "What are the four symptom clusters of PTSD?",
        options: [
          "Sadness, anger, fear, guilt",
          "Intrusion, avoidance, negative alterations in cognition/mood, alterations in arousal/reactivity",
          "Headaches, insomnia, nausea, fatigue",
          "Denial, bargaining, depression, acceptance"
        ],
        correctAnswer: 1,
        explanation: "DSM-5 criteria: 1) Intrusion (flashbacks, nightmares), 2) Avoidance, 3) Negative cognitions/mood, 4) Arousal/reactivity (hypervigilance, startle)."
      },
      {
        id: "ptsd-3",
        question: "What is a grounding technique for flashbacks?",
        options: [
          "Closing eyes and imagining the trauma",
          "5-4-3-2-1 sensory technique: name 5 things you see, 4 feel, 3 hear, 2 smell, 1 taste",
          "Running away from the situation",
          "Arguing with the flashback"
        ],
        correctAnswer: 1,
        explanation: "The 5-4-3-2-1 technique uses sensory awareness to anchor in the present moment, helping interrupt flashback/dissociation episodes."
      },
      {
        id: "ptsd-4",
        question: "Which are evidence-based trauma treatments?",
        options: [
          "Only medication",
          "EMDR, CPT (Cognitive Processing Therapy), PE (Prolonged Exposure), TF-CBT",
          "Hypnosis only",
          "Avoiding all trauma reminders forever"
        ],
        correctAnswer: 1,
        explanation: "EMDR, CPT, PE, and Trauma-Focused CBT are all evidence-based, first-line treatments for PTSD with strong research support."
      },
      {
        id: "ptsd-5",
        question: "What is post-traumatic growth?",
        options: [
          "Forgetting the trauma happened",
          "Positive psychological changes that can emerge from struggling with trauma — new perspectives, strength, appreciation",
          "Pretending to be fine",
          "The trauma was actually good"
        ],
        correctAnswer: 1,
        explanation: "Post-traumatic growth refers to positive changes (greater appreciation, new possibilities, personal strength, spiritual change, deeper relationships) that can coexist with — not replace — the pain of trauma."
      }
    ]
  },
  {
    courseId: "adhd",
    title: "ADHD & Focus Strategies Quiz",
    questions: [
      {
        id: "adhd-1",
        question: "What is 'time blindness' in ADHD?",
        options: [
          "Cannot read clocks",
          "Difficulty sensing the passage of time, estimating duration, and planning for future deadlines",
          "Being late once",
          "Refusing to use calendars"
        ],
        correctAnswer: 1,
        explanation: "Time blindness is a core executive function challenge — difficulty intuitively feeling time passing, estimating how long tasks take, and connecting present actions to future consequences."
      },
      {
        id: "adhd-2",
        question: "What is 'body doubling'?",
        options: [
          "Having a twin",
          "Working alongside another person (physically or virtually) to improve focus and accountability",
          "Doing two tasks at once",
          "Mirroring someone's movements"
        ],
        correctAnswer: 1,
        explanation: "Body doubling uses another person's presence as an external anchor for attention, reducing distraction and increasing task initiation/completion."
      },
      {
        id: "adhd-3",
        question: "What is RSD (Rejection Sensitive Dysphoria)?",
        options: [
          "Enjoying rejection",
          "Intense emotional pain triggered by perceived or real rejection/criticism, common in ADHD",
          "Not caring what others think",
          "A personality disorder"
        ],
        correctAnswer: 1,
        explanation: "RSD involves extreme emotional sensitivity to perceived rejection or criticism, causing intense shame, rage, or despair — a common but underrecognized ADHD experience."
      },
      {
        id: "adhd-4",
        question: "Which strategy helps with ADHD task initiation?",
        options: [
          "Waiting for motivation",
          "Breaking tasks into micro-steps, using timers (Pomodoro), and reducing friction to start",
          "Doing the hardest task last",
          "Multitasking"
        ],
        correctAnswer: 1,
        explanation: "ADHD brains struggle with activation energy. Micro-steps, external structure (timers), and lowering the barrier to start are evidence-based initiation strategies."
      },
      {
        id: "adhd-5",
        question: "Is ADHD a deficit or difference?",
        options: [
          "Pure deficit — nothing positive",
          "Neurodivergent difference with challenges AND strengths (creativity, hyperfocus, problem-solving, resilience)",
          "Just an excuse for laziness",
          "Only affects children"
        ],
        correctAnswer: 1,
        explanation: "ADHD is a neurodevelopmental difference. While it brings real challenges, it also comes with strengths: creativity, hyperfocus on interests, crisis management, divergent thinking, and resilience."
      }
    ]
  },
  {
    courseId: "perinatal",
    title: "Perinatal Mental Health Quiz",
    questions: [
      {
        id: "pn-1",
        question: "What is the difference between 'baby blues' and postpartum depression?",
        options: [
          "No difference — same thing",
          "Baby blues: mild, peaks day 3-5, resolves by 2 weeks. PPD: more severe, lasts longer, impairs functioning",
          "Baby blues only happen to first-time moms",
          "PPD only happens with C-sections"
        ],
        correctAnswer: 1,
        explanation: "Baby blues affect ~80% of birthing people, peak days 3-5, resolve by 2 weeks. PPD affects ~15%, is more severe, persists beyond 2 weeks, and impairs daily functioning."
      },
      {
        id: "pn-2",
        question: "Can partners/fathers experience postpartum depression?",
        options: [
          "No, only birthing parents",
          "Yes — ~10% of partners experience paternal postpartum depression",
          "Only if they're the primary caregiver",
          "It's not real"
        ],
        correctAnswer: 1,
        explanation: "Paternal postpartum depression affects ~10% of partners, often peaking at 3-6 months. Hormonal changes, sleep deprivation, role transition, and relationship stress all contribute."
      },
      {
        id: "pn-3",
        question: "What is a key risk factor for perinatal mood disorders?",
        options: [
          "Having a girl baby",
          "Personal or family history of depression/anxiety, lack of support, birth trauma, sleep deprivation",
          "Breastfeeding",
          "Being over 35"
        ],
        correctAnswer: 1,
        explanation: "Key risk factors include personal/family psychiatric history, inadequate social support, birth complications/trauma, relationship stress, financial strain, and severe sleep deprivation."
      },
      {
        id: "pn-4",
        question: "When should someone seek help for perinatal mental health?",
        options: [
          "Only if they have thoughts of harming the baby",
          "Any time symptoms interfere with daily life, bonding, or cause distress — earlier is better",
          "Wait until the baby is 1 year old",
          "Only if a doctor says so"
        ],
        correctAnswer: 1,
        explanation: "Early intervention improves outcomes. Seek help if symptoms persist beyond 2 weeks, impair functioning, affect bonding, or cause significant distress — don't wait for crisis."
      },
      {
        id: "pn-5",
        question: "What helps build a postpartum support system?",
        options: [
          "Doing everything alone to prove capability",
          "Identifying specific helpers for meals, childcare, emotional support, and professional resources BEFORE birth",
          "Declining all help",
          "Only relying on one person"
        ],
        correctAnswer: 1,
        explanation: "Proactive planning — mapping out who helps with meals, baby care, emotional check-ins, and professional contacts (therapist, lactation, pediatrician) — significantly reduces postpartum overwhelm."
      }
    ]
  },
  {
    courseId: "addiction",
    title: "Addiction Recovery Foundations Quiz",
    questions: [
      {
        id: "add-1",
        question: "What is the 'cycle of addiction'?",
        options: [
          "Using → feeling good → stopping forever",
          "Trigger → craving → use → temporary relief → guilt/shame → trigger repeats",
          "Use → immediate recovery → no more cravings",
          "Detox → cured → never think about it again"
        ],
        correctAnswer: 1,
        explanation: "The cycle: trigger/cue → craving → use → temporary relief/reward → negative consequences (guilt, shame, withdrawal) → increased vulnerability → trigger repeats."
      },
      {
        id: "add-2",
        question: "What are the Stages of Change (Transtheoretical Model)?",
        options: [
          "Denial → Anger → Bargaining → Depression → Acceptance",
          "Precontemplation → Contemplation → Preparation → Action → Maintenance → (Relapse possible at any stage)",
          "Unaware → Aware → Fixed → Perfect",
          "Using → Sober → Relapse → Using"
        ],
        correctAnswer: 1,
        explanation: "Prochaska & DiClemente's model: Precontemplation (not ready), Contemplation (thinking), Preparation (planning), Action (changing), Maintenance (sustaining). Relapse is common and part of the process, not failure."
      },
      {
        id: "add-3",
        question: "What is 'urge surfing'?",
        options: [
          "Riding a surfboard while craving",
          "Mindfully observing cravings like waves — rising, peaking, passing — without acting on them",
          "Giving in to every urge",
          "Suppressing urges completely"
        ],
        correctAnswer: 1,
        explanation: "Urge surfing (from MBRP) involves noticing cravings as temporary sensations, breathing through them, and recognizing they peak and subside like waves — typically within 20-30 minutes."
      },
      {
        id: "add-4",
        question: "What does HALT stand for in relapse prevention?",
        options: [
          "Stop immediately",
          "Hungry, Angry, Lonely, Tired — high-risk states to address proactively",
          "Help, Accept, Listen, Talk",
          "Have A Little Taste"
        ],
        correctAnswer: 1,
        explanation: "HALT reminds us to check: Am I Hungry, Angry, Lonely, or Tired? These states lower coping capacity and increase relapse risk. Addressing them is a core prevention strategy."
      },
      {
        id: "add-5",
        question: "Is relapse a sign of treatment failure?",
        options: [
          "Yes — it means treatment didn't work",
          "No — relapse rates for addiction (40-60%) are similar to other chronic diseases (diabetes, hypertension); it signals need for treatment adjustment",
          "Only if it happens more than once",
          "It means the person doesn't want recovery"
        ],
        correctAnswer: 1,
        explanation: "Addiction is a chronic relapsing condition. Relapse rates (40-60%) mirror other chronic diseases. It indicates treatment needs adjustment, not failure. Many achieve long-term recovery after relapse."
      }
    ]
  },
  {
    courseId: "eating-disorders",
    title: "Eating Disorder Recovery Quiz",
    questions: [
      {
        id: "ed-1",
        question: "Which statement about eating disorders is TRUE?",
        options: [
          "They only affect young, thin, white women",
          "They affect people of all genders, ages, races, body sizes, and socioeconomic backgrounds",
          "They're a choice or vanity",
          "You can tell by looking at someone"
        ],
        correctAnswer: 1,
        explanation: "Eating disorders are serious mental illnesses affecting diverse populations. They occur across all demographics and body sizes — you cannot diagnose by appearance."
      },
      {
        id: "ed-2",
        question: "What is 'refeeding syndrome' risk?",
        options: [
          "A myth",
          "Dangerous electrolyte shifts when nutrition is reintroduced too quickly after starvation — requires medical monitoring",
          "Just feeling full",
          "Gaining weight too fast"
        ],
        correctAnswer: 1,
        explanation: "Refeeding syndrome is a potentially fatal condition where rapid reintroduction of nutrition causes dangerous electrolyte imbalances (especially phosphate). Medical supervision is essential in early recovery."
      },
      {
        id: "ed-3",
        question: "What is 'fear food' exposure?",
        options: [
          "Eating only safe foods forever",
          "Gradually reintroducing avoided foods to reduce anxiety and normalize eating — a core recovery practice",
          "Eating huge amounts of feared foods at once",
          "Never eating feared foods again"
        ],
        correctAnswer: 1,
        explanation: "Fear food exposure (systematic desensitization) involves gradually eating avoided foods in a planned way to reduce anxiety, challenge food rules, and expand dietary variety."
      },
      {
        id: "ed-4",
        question: "What is body neutrality?",
        options: [
          "Loving every part of your body always",
          "Accepting your body without requiring positive feelings — focusing on function over appearance",
          "Hating your body less",
          "Ignoring your body completely"
        ],
        correctAnswer: 1,
        explanation: "Body neutrality shifts focus from appearance to function ('my legs carry me') without demanding constant positivity. It's often more accessible than body positivity in early recovery."
      },
      {
        id: "ed-5",
        question: "What supports long-term eating disorder recovery?",
        options: [
          "Strict meal plans forever",
          "Ongoing support team (therapist, dietitian, doctor), relapse prevention plan, weight maintenance, identity beyond the eating disorder",
          "Weighing daily",
          "Avoiding all trigger foods permanently"
        ],
        correctAnswer: 1,
        explanation: "Sustained recovery involves: professional support team, personalized relapse prevention, medical stability, weight restoration/maintenance, developing identity/values beyond the ED, and flexible eating."
      }
    ]
  },
  {
    courseId: "grief",
    title: "Navigating Grief & Loss Quiz",
    questions: [
      {
        id: "grf-1",
        question: "Is grief only about death?",
        options: [
          "Yes, only death causes grief",
          "No — grief can result from any significant loss: relationships, jobs, health, identity, pets, dreams, moves, etc.",
          "Only death of immediate family",
          "Only if you were close to the person"
        ],
        correctAnswer: 1,
        explanation: "Grief is the natural response to ANY significant loss — death, divorce, job loss, health changes, loss of identity, pet loss, moving, unfulfilled dreams, and more."
      },
      {
        id: "grf-2",
        question: "Do the 'five stages of grief' happen in order?",
        options: [
          "Yes — everyone goes through denial, anger, bargaining, depression, acceptance in that order",
          "No — Kübler-Ross's stages are non-linear; people move back and forth, skip stages, or experience them differently",
          "Only for certain cultures",
          "Only if you're emotionally healthy"
        ],
        correctAnswer: 1,
        explanation: "The stages (denial, anger, bargaining, depression, acceptance) were never meant to be linear or universal. Grief is highly individual — people oscillate, revisit, skip, or experience unique patterns."
      },
      {
        id: "grf-3",
        question: "What is 'complicated grief'?",
        options: [
          "Normal grief",
          "Grief that is prolonged and significantly impairs daily functioning for an extended period",
          "Grief about a complicated person",
          "Feeling multiple emotions at once"
        ],
        correctAnswer: 1,
        explanation: "Complicated (prolonged) grief is when intense grief symptoms persist for an extended period and significantly impair a person's ability to function in daily life."
      },
      {
        id: "grf-4",
        question: "Is there a 'right' way to grieve?",
        options: [
          "Yes, you must cry and talk about it",
          "You should get over it within a few weeks",
          "No, everyone grieves differently and there is no single right way",
          "You should grieve alone"
        ],
        correctAnswer: 2,
        explanation: "There is no single right way to grieve. People express and process grief differently based on their personality, culture, relationship with what was lost, and support system."
      },
      {
        id: "grf-5",
        question: "How can you support someone who is grieving?",
        options: [
          "Tell them to move on",
          "Avoid mentioning the loss",
          "Be present, listen without judgment, and let them grieve at their own pace",
          "Try to fix their feelings"
        ],
        correctAnswer: 2,
        explanation: "The best support is being present, listening without judgment, acknowledging their pain, and allowing them to grieve at their own pace without pressure to 'get over it.'"
      }
    ]
  }
];
