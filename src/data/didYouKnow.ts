/** Personalized "Do You Know?" educational facts, curated by topic. */

interface TopicFacts {
  /** FeedOnboarding interest values, lowercased, that map to this topic. */
  interests: string[];
  topic: string;
  facts: string[];
}

const TOPICS: TopicFacts[] = [
  {
    interests: ["ai", "data science"],
    topic: "AI & Data",
    facts: [
      "Neural networks used today were inspired by a 1943 paper that modelled a single brain neuron with simple maths.",
      "Training data quality usually matters more than model size — a clean small dataset often beats a huge noisy one.",
      "A recommendation system is just pattern-finding: it learns which items people with behaviour like yours chose next.",
      "The 'gradient' in gradient descent is the slope of the error curve — the model slides downhill to make fewer mistakes.",
      "Overfitting means a model memorised its practice examples instead of learning the pattern — like mugging up answers without understanding.",
    ],
  },
  {
    interests: ["web development"],
    topic: "Web",
    facts: [
      "Every time you open a website, your browser and the server agree on rules called HTTP — the same rules power the apps you build.",
      "CSS 'flexbox' and 'grid' were invented because developers were stretching tables and floats to do layout jobs they were never made for.",
      "The first website ever (1991) is still online at info.cern.ch — it explains what the World Wide Web is.",
      "A 'responsive' website is one layout that reshapes itself with CSS, not a separate mobile app.",
      "Web browsers can run your code at 60 frames per second — smooth animation is mostly about doing less work per frame.",
    ],
  },
  {
    interests: ["app development"],
    topic: "Apps",
    facts: [
      "Most app screens are just lists, cards and forms — master those three patterns and you can build almost any app.",
      "Push notifications use a long-lived connection from your phone to the maker's server, which is why they arrive even when the app is closed.",
      "Android apps today commonly use Kotlin, iOS uses Swift — but the design thinking (state, screens, data flow) is the same for both.",
      "An app's 'offline mode' is usually a local copy of your data that syncs when the network returns.",
      "App store rejections most often happen for crashes on first launch and missing privacy details — test cold starts.",
    ],
  },
  {
    interests: ["embedded systems", "robotics"],
    topic: "Hardware & Robotics",
    facts: [
      "A microcontroller like the one in a washing machine is a full computer — processor, memory and storage on one tiny chip.",
      "Robots sense, think and act in a loop: sensors feed data, code decides, motors respond — usually hundreds of times per second.",
      "PWM (pulse-width modulation) is how a small pin 'dims' an LED or slows a motor by switching it on and off very fast.",
      "The first industrial robot, Unimate, started work at a General Motors plant in 1961 lifting hot metal parts.",
      "Sensor noise is normal — real embedded code filters readings (like averaging) before trusting them.",
    ],
  },
  {
    interests: ["cybersecurity"],
    topic: "Cybersecurity",
    facts: [
      "Most account break-ins don't crack passwords — they reuse passwords leaked from other sites, which is why unique passwords matter.",
      "Two-factor authentication blocks the majority of automated account-takeover attempts even when a password leaks.",
      "HTTPS doesn't hide which site you visit, but it does stop anyone on the network from reading or changing the page content.",
      "SQL injection works when a program pastes user input directly into a database command — parameterised queries end it.",
      "Phishing is still the top way accounts get compromised: verifying the sender beats any filter.",
    ],
  },
  {
    interests: ["design"],
    topic: "Design",
    facts: [
      "Users scan pages in an F-shaped pattern — headings and first words carry the most meaning.",
      "Contrast isn't decoration: WCAG requires a 4.5:1 contrast ratio so text stays readable for everyone.",
      "White space makes interfaces feel simpler — it directs attention instead of wasting it.",
      "A good empty state (what shows when there's no data yet) teaches the user what the screen will do.",
      "Consistent button colour trains users: they stop reading labels and start recognising actions by place and colour.",
    ],
  },
  {
    interests: ["startups"],
    topic: "Startups",
    facts: [
      "Startups rarely die from competition — they die building something nobody wants, which is why early user interviews matter.",
      "An MVP (minimum viable product) is the smallest thing that tests your riskiest assumption, not a buggy full product.",
      "Zerodha, India's largest stock broker, grew for years with no outside funding — profitable early, scaled later.",
      "Pricing communicates value: too-cheap products are often trusted less than moderately priced ones.",
      "Founders who talk to 5 users a week catch direction mistakes months earlier than those who only build.",
    ],
  },
  {
    interests: ["government jobs"],
    topic: "Govt Exams",
    facts: [
      "GATE scores stay valid for three years — one strong attempt can open M.Tech, PSU and research doors.",
      "ISRO and DRDO recruit engineers mainly through their own exams and GATE-based shortlists, not a single common test.",
      "SSC JE and RRB JE test the same core engineering subjects — one preparation plan can serve both.",
      "Current affairs sections reward a daily 20-minute habit far more than a monthly marathon reading session.",
      "Mock-test analysis (what you got wrong and why) improves scores faster than simply taking more mocks.",
    ],
  },
  {
    interests: ["higher studies"],
    topic: "Higher Studies",
    facts: [
      "A research profile (papers, projects, a strong final-year thesis) often weighs more than a marginally higher GRE score.",
      "Statement of Purpose reviewers look for a specific direction, not general praise of their university.",
      "Assistantships and GATE stipends can make higher studies nearly free — check funding before tuition numbers.",
      "Recommenders who know your actual work write stronger letters than senior professors who barely taught you.",
      "Many top programs publish their admitted-student profiles — reading them tells you exactly what to build.",
    ],
  },
];

const GENERAL: string[] = [
  "About 90% of the world's data was created in just the last few years — engineering skills turn that data into decisions.",
  "Debugging is a skill of its own: engineers who read error messages carefully fix bugs in half the time.",
  "Your first projects don't need to be original — rebuilding known apps teaches patterns you'll reuse forever.",
  "Git was created by Linus Torvalds in about ten days to keep Linux development organised.",
  "Version control, testing and clear naming matter more in real jobs than clever one-line tricks.",
  "Consistency beats intensity: 45 focused minutes daily outlearns a 6-hour weekend cram session.",
  "Explaining a concept out loud (or teaching a friend) reveals gaps in your understanding faster than re-reading notes.",
  "Every engineering branch now uses code — mechanical, civil and ECE teams all script tools for their work.",
];

function dayIndex(): number {
  return Math.floor(Date.now() / 86_400_000);
}

export interface Fact {
  topic: string;
  fact: string;
}

/** Deterministic daily pick: rotates through facts matching the student's interests. */
export function didYouKnowFor(interests: string[]): Fact {
  const day = dayIndex();
  const pool: Fact[] = [];
  for (const interest of interests) {
    const key = interest.toLowerCase().trim();
    const match = TOPICS.find((t) => t.interests.includes(key));
    if (match) for (const fact of match.facts) pool.push({ topic: match.topic, fact });
  }
  if (pool.length === 0) for (const fact of GENERAL) pool.push({ topic: "Engineering", fact });
  return pool[day % pool.length]!;
}
