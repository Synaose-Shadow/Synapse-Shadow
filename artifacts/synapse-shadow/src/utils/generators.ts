export const generateQuote = () => {
  const quotes = [
    "Discipline is the bridge between goals and accomplishment.",
    "The successful warrior is the average man, with laser-like focus.",
    "We suffer one of two things. Either the pain of discipline or the pain of regret.",
    "Your future is created by what you do today, not tomorrow.",
    "Do not wait to strike till the iron is hot; but make it hot by striking.",
    "The only limit to our realization of tomorrow is our doubts of today.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The price of excellence is discipline. The cost of mediocrity is disappointment.",
    "Master your mindset, master your reality.",
    "Action without vision is only passing time, vision without action is merely day dreaming, but vision with action can change the world.",
    "Starve your distractions. Feed your focus.",
    "Do what you have to do until you can do what you want to do.",
  ];
  return quotes[Math.floor(Math.random() * quotes.length)];
};

export const generateCaption = (topic: string) => {
  if (!topic) return "No topic provided.";
  const variants = [
    `Unlocking the next level of ${topic}. Stay disciplined, stay focused.`,
    `They see the results, not the hours spent on ${topic}. Keep grinding.`,
    `Mastering ${topic} requires strategy and execution. Let's get to work.`,
    `Elevating my approach to ${topic} today. No excuses.`,
  ];
  const shuffled = variants.sort(() => 0.5 - Math.random());
  return `${shuffled[0]}\n\n${shuffled[1]}\n\n${shuffled[2]}`;
};

export const generateStudyAdvice = (subject: string) => {
  if (!subject) return "No subject provided.";
  return `### Strategic Approach to ${subject}

1. Deconstruct the Core Principles
Break down ${subject} into its fundamental axioms. Understand the 'why' before the 'how'.

2. Active Recall System
Stop reading passively. Test yourself on ${subject} every 25 minutes using flashcards or verbal explanations.

3. Interleaved Practice
Mix different topics within ${subject} rather than focusing on one area for hours. It builds stronger neural connections.

4. The Feynman Technique
Try to explain the most complex concept in ${subject} as if teaching a beginner. Where you stumble is where you need to review.`;
};

export const generateBusinessIdea = (interest: string) => {
  if (!interest) return "No interest provided.";
  const adjectives = ["AI-driven", "Decentralized", "Premium", "Automated", "Next-gen"];
  const models = ["SaaS subscription", "B2B licensing", "Freemium marketplace", "Pay-per-use API"];
  
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const model = models[Math.floor(Math.random() * models.length)];

  return `### Project Name: ${interest.charAt(0).toUpperCase() + interest.slice(1)} Nexus

**Problem:** Existing solutions in ${interest} are inefficient, fragmented, and lack strategic optimization for high-performers.

**Solution:** A ${adj} platform that streamlines ${interest} workflows, utilizing advanced analytics to compound user growth over time.

**Revenue Model:** ${model} targeting professionals who value time and leverage.

**Execution Step 1:** Build a landing page validating the core assumption of the ${adj} feature.`;
};
