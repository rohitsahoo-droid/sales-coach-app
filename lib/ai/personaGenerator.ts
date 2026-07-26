import industries from "@/config/personas/industries.json";
import objections from "@/config/personas/objections.json";
import personalities from "@/config/personas/personalities.json";
import type { CommunicationStyle, Persona, ScenarioConfig } from "@/types";

const FIRST_NAMES = [
  "Jordan", "Priya", "Marcus", "Elena", "Sam", "Wei", "Fatima", "Connor",
  "Nadia", "Theo", "Aisha", "Diego", "Ingrid", "Kenji", "Lucia",
];
const LAST_NAMES = [
  "Reyes", "Chen", "Novak", "Okafor", "Berg", "Martins", "Iqbal", "Sato",
  "Larsen", "Costa", "Nakamura", "Dubois", "Petrov", "Silva", "Adeyemi",
];
const JOB_TITLES: Record<Persona["buyingPower"], string[]> = {
  "influencer": ["Team Lead", "Senior Analyst", "Ops Coordinator"],
  "recommender": ["Manager", "Director of Operations", "Head of Growth"],
  "decision-maker": ["VP of Sales", "VP of Operations", "Head of Procurement"],
  "economic-buyer": ["CFO", "COO", "CEO", "VP of Finance"],
};
const COMM_STYLES: CommunicationStyle[] = [
  "direct", "analytical", "expressive", "reserved", "skeptical",
];

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function pickN<T>(arr: T[], n: number, rand: () => number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length > 0; i++) {
    const idx = Math.floor(rand() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

// Deterministic-ish PRNG so a given seed reproduces a persona (useful for
// replays / "same persona, different session" campaign mode) while still
// feeling fresh session to session when no seed is passed.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BUYING_POWER_BY_DIFFICULTY: Record<ScenarioConfig["difficulty"], Persona["buyingPower"][]> = {
  easy: ["influencer", "recommender"],
  medium: ["recommender", "decision-maker"],
  hard: ["decision-maker", "economic-buyer"],
  expert: ["economic-buyer"],
};

export function generatePersona(scenario: ScenarioConfig, seed?: number): Persona {
  const rand = mulberry32(seed ?? Date.now() ^ Math.floor(Math.random() * 1e9));

  const industry = scenario.industry
    ? industries.find((i) => i.name === scenario.industry) ?? pick(industries, rand)
    : pick(industries, rand);

  const buyingPower = pick(BUYING_POWER_BY_DIFFICULTY[scenario.difficulty], rand);
  const jobTitle = pick(JOB_TITLES[buyingPower], rand);

  const difficultyConfidence: Record<ScenarioConfig["difficulty"], [number, number]> = {
    easy: [30, 55],
    medium: [45, 70],
    hard: [60, 85],
    expert: [75, 98],
  };
  const [confMin, confMax] = difficultyConfidence[scenario.difficulty];
  const confidence = Math.round(confMin + rand() * (confMax - confMin));

  const objectionCategories = Object.keys(objections) as (keyof typeof objections)[];
  const objectionTypes = pickN(
    objectionCategories,
    scenario.difficulty === "easy" ? 1 : scenario.difficulty === "medium" ? 2 : 3,
    rand
  );

  const name = `${pick(FIRST_NAMES, rand)} ${pick(LAST_NAMES, rand)}`;

  return {
    id: `persona_${Math.floor(rand() * 1e9).toString(36)}`,
    name,
    age: 28 + Math.floor(rand() * 30),
    jobTitle,
    industry: industry.name,
    companySize: pick(industry.companySizes, rand),
    experienceYears: 2 + Math.floor(rand() * 20),
    communicationStyle: pick(COMM_STYLES, rand),
    buyingPower,
    budget: pick(["tight, needs approval", "flexible within reason", "generous but scrutinized", "frozen this quarter"], rand),
    decisionAuthority:
      buyingPower === "economic-buyer" ? 85 + Math.floor(rand() * 15) :
      buyingPower === "decision-maker" ? 55 + Math.floor(rand() * 30) :
      15 + Math.floor(rand() * 35),
    painPoints: pickN(industry.commonPainPoints, 2, rand),
    goals: pickN(industry.commonGoals, 2, rand),
    frustrations: pickN(personalities.traits, 2, rand).map((t) => `being treated like ${t === "impatient" ? "their time doesn't matter" : `a ${t} stereotype`}`),
    riskTolerance: Math.round(20 + rand() * 60),
    personality: pickN(personalities.traits, 3, rand),
    speakingStyle: pick(personalities.speakingStyles, rand),
    objectionTypes,
    technicalKnowledge: Math.round(20 + rand() * 70),
    confidence,
    urgency: Math.round(20 + rand() * 70),
    hiddenAgenda: pick(
      [
        "is quietly evaluating a competitor and using this call for leverage",
        "needs to justify a purchase they already mentally committed to, to save face",
        "was told by their boss to 'just get a quote,' with no real intent to buy soon",
        "is worried this purchase might make their own role redundant",
        "is under pressure to cut costs and sees this as a target, not a solution",
      ],
      rand
    ),
    avatarSeed: name.replace(/\s+/g, "-").toLowerCase(),
  };
}
