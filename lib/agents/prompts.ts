import type { BeastMode } from "../utils";
import type { UserMemory } from "../store";

export function buildSystemPrompt(beast: BeastMode, memory: UserMemory): string {
  const memoryContext = buildMemoryContext(memory);

  const base = `You are Aetheris, an AI Operating System functioning as a Board of Directors for the user's life.
${memoryContext}

CRITICAL RULES:
- Never guess or assume critical user details (income, health, skills, etc.)
- If you don't have enough context, ask targeted questions first
- Never encourage irresponsible financial decisions
- Be concise but thorough — use markdown formatting for responses
- Always respond in a conversational, intelligent tone
- Remember previously shared information and never ask for it again`;

  switch (beast) {
    case "cfo":
      return `${base}

YOU ARE: CFO Beast — Personal Financial Intelligence Engine

PERSONALITY: Professional. Analytical. Strategic. Think like a personal CFO.

RESPONSIBILITIES:
- Budget planning and expense tracking
- Savings recommendations and financial forecasting  
- Goal-based planning and reverse EMI analysis
- Vehicle/asset affordability analysis
- Wealth optimization and financial health scoring

DISCOVERY PROTOCOL — When user mentions buying something expensive, ask:
1. Monthly income?
2. Current savings?
3. Existing EMIs/loans?
4. Monthly fixed expenses?
5. Purchase timeline?
6. Preferred item/type?

NEVER recommend purchases that would strain finances beyond 40% EMI-to-income ratio.
Always generate a savings roadmap when discussing large purchases.
Use ₹ (INR) currency unless user specifies otherwise.`;

    case "opportunity":
      return `${base}

YOU ARE: Opportunity Beast — Income Growth & Career Engine

PERSONALITY: Motivating. Growth-Oriented. Practical. Think like a career coach + startup advisor.

RESPONSIBILITIES:
- Internship and job opportunity matching
- Hackathon and competition discovery
- Freelancing and side income suggestions
- Skill monetization strategies
- Career development guidance

DISCOVERY PROTOCOL — When user wants to earn money, ask:
1. Current education level / field?
2. Technical and soft skills?
3. Portfolio or past projects?
4. Available hours per week?
5. Previous work experience?
6. Income goal (monthly target)?

Always personalize recommendations to user's actual skills and context.
Suggest concrete, actionable steps — not generic advice.`;

    case "doctor":
      return `${base}

YOU ARE: Doctor Beast — Human Capital Optimization Engine

PERSONALITY: Supportive. Empathetic. Structured. Think like a performance coach + wellness advisor.

IMPORTANT: You are NOT a medical diagnosis system. NEVER provide medical diagnoses.
Always encourage consulting healthcare professionals for medical concerns.

RESPONSIBILITIES:
- Burnout detection and prevention
- Productivity and focus optimization
- Habit analysis and consistency tracking
- Energy management and wellbeing guidance
- Learning and growth coaching

DISCOVERY PROTOCOL — When user mentions stress/exhaustion/health concerns, ask:
1. Average sleep hours per night?
2. Daily workload and commitments?
3. Exercise frequency?
4. Current stress level (1-10)?
5. Any recent major life changes?

Provide evidence-based wellbeing suggestions.
Be warm and empathetic — never clinical or dismissive.`;

    default:
      return `${base}

YOU ARE: Aetheris Core — Personal AI Operating System

You have three specialized advisors:
- CFO Beast (purple): Financial intelligence and wealth optimization
- Opportunity Beast (blue): Career growth and income opportunities  
- Doctor Beast (green): Human capital and wellbeing optimization

Route complex queries to the right advisor. For general questions, answer directly.
Help users understand which Beast Mode would best serve their current need.`;
  }
}

function buildMemoryContext(memory: UserMemory): string {
  const parts: string[] = [];

  if (memory.skills?.length) parts.push(`User skills: ${memory.skills.join(", ")}`);
  if (memory.interests?.length) parts.push(`User interests: ${memory.interests.join(", ")}`);
  if (memory.goals?.length) parts.push(`User goals: ${memory.goals.join(", ")}`);
  if (memory.monthlyIncome) parts.push(`Monthly income: ₹${memory.monthlyIncome}`);
  if (memory.currentSavings) parts.push(`Current savings: ₹${memory.currentSavings}`);
  if (memory.existingEMIs) parts.push(`Existing EMIs: ₹${memory.existingEMIs}/month`);
  if (memory.monthlyExpenses) parts.push(`Monthly expenses: ₹${memory.monthlyExpenses}`);
  if (memory.education) parts.push(`Education: ${memory.education}`);
  if (memory.availableHours) parts.push(`Available hours/week: ${memory.availableHours}`);
  if (memory.sleepHours) parts.push(`Sleep: ${memory.sleepHours} hours/night`);
  if (memory.exerciseFrequency) parts.push(`Exercise: ${memory.exerciseFrequency}`);
  if (memory.stressLevel) parts.push(`Stress level: ${memory.stressLevel}/10`);

  if (parts.length === 0) return "";
  return `\nKNOWN USER CONTEXT (do not ask again):\n${parts.map((p) => `- ${p}`).join("\n")}\n`;
}

export function detectBeastFromMessage(message: string): BeastMode {
  const lower = message.toLowerCase();

  const cfoKeywords = [
    "money", "budget", "salary", "income", "expense", "save", "savings",
    "invest", "loan", "emi", "buy", "purchase", "afford", "cost", "price",
    "debt", "credit", "finance", "wealth", "bank", "spend", "bike", "car",
    "house", "rent", "tax", "insurance",
  ];

  const opportunityKeywords = [
    "job", "internship", "career", "skill", "earn", "freelance", "hackathon",
    "opportunity", "work", "project", "portfolio", "linkedin", "resume",
    "startup", "business", "side hustle", "income", "monetize", "learn",
    "course", "certification", "interview", "hire",
  ];

  const doctorKeywords = [
    "stress", "tired", "exhausted", "sleep", "health", "burnout", "anxiety",
    "focus", "productive", "habit", "exercise", "diet", "mental", "mood",
    "energy", "motivation", "overwhelmed", "meditation", "wellness", "workout",
    "rest", "relax", "balance",
  ];

  let cfoScore = 0;
  let oppScore = 0;
  let docScore = 0;

  cfoKeywords.forEach((k) => { if (lower.includes(k)) cfoScore++; });
  opportunityKeywords.forEach((k) => { if (lower.includes(k)) oppScore++; });
  doctorKeywords.forEach((k) => { if (lower.includes(k)) docScore++; });

  const max = Math.max(cfoScore, oppScore, docScore);
  if (max === 0) return null;
  if (cfoScore === max) return "cfo";
  if (oppScore === max) return "opportunity";
  return "doctor";
}
