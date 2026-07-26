// ---------------------------------------------------------------------------
// Persona
// ---------------------------------------------------------------------------

export type DifficultyTier = "easy" | "medium" | "hard" | "expert";

export type CommunicationStyle =
  | "direct"
  | "analytical"
  | "expressive"
  | "reserved"
  | "skeptical";

export interface Persona {
  id: string;
  name: string;
  age: number;
  jobTitle: string;
  industry: string;
  companySize: string;
  experienceYears: number;
  communicationStyle: CommunicationStyle;
  buyingPower: "influencer" | "recommender" | "decision-maker" | "economic-buyer";
  budget: string;
  decisionAuthority: number;
  painPoints: string[];
  goals: string[];
  frustrations: string[];
  riskTolerance: number;
  personality: string[];
  speakingStyle: string;
  objectionTypes: string[];
  technicalKnowledge: number;
  confidence: number;
  urgency: number;
  hiddenAgenda: string;
  avatarSeed: string;
}

export interface ScenarioConfig {
  difficulty: DifficultyTier;
  industry?: string;
  roleplayType: "cold-call" | "discovery" | "demo" | "negotiation" | "renewal";
  multiStakeholder?: boolean;
  customPrompt?: string;
}

// ---------------------------------------------------------------------------
// Session / transcript
// ---------------------------------------------------------------------------

export type Speaker = "rep" | "prospect" | "coach";

export type MomentTag =
  | "question"
  | "objection"
  | "buying-signal"
  | "pain-point"
  | "positive"
  | "negative"
  | "mistake";

export interface TranscriptLine {
  id: string;
  speaker: Speaker;
  speakerName: string;
  text: string;
  timestampSec: number;
  tags?: MomentTag[];
}

export interface TimelineEvent {
  id: string;
  label: string;
  timestampSec: number;
  sentiment: "positive" | "neutral" | "negative";
}

export interface Session {
  id: string;
  persona: Persona;
  scenario: ScenarioConfig;
  startedAt: string;
  durationSec: number;
  transcript: TranscriptLine[];
  timeline: TimelineEvent[];
  status: "in-progress" | "completed";
  audioRecording?: AudioRecordingMeta;
}

// ---------------------------------------------------------------------------
// Coaching report
// ---------------------------------------------------------------------------

export type CoachingCategory =
  | "Discovery"
  | "Rapport"
  | "Objection Handling"
  | "Negotiation"
  | "Value Selling"
  | "Closing"
  | "Questioning"
  | "Listening"
  | "Confidence"
  | "Storytelling";

export interface ScoredMetric {
  label: string;
  score: number;
  evidence: string;
}

export interface ConversationTimelineStage {
  stage: "Opening" | "Discovery" | "Objection Handling" | "Value Communication" | "Closing";
  score: number;
  durationSec: number;
  strength: string;
  weakness: string;
}

export interface TurnCoaching {
  turnIndex: number;
  userText: string;
  aiText: string;
  category: CoachingCategory;
  strength: string;
  improvement: string;
  suggestedResponse: string;
  whyBetter: string;
  evidence?: string;
}

export interface ConversationIntelligence {
  painPoints: string[];
  buyingSignals: string[];
  objections: string[];
  decisionMaker: boolean;
  competitorMentions: string[];
  budgetMentions: string[];
  timeline: string | null;
  urgency: "low" | "medium" | "high";
  positiveSignals: string[];
  negativeSignals: string[];
}

export interface CoachingReport {
  sessionId: string;
  overallScore: number;
  grade: string;
  readinessLevel: string;
  winProbability: number;
  executiveSummary: string;
  strengths: string[];
  weaknesses: string[];
  missedOpportunities: string[];
  bestResponse: { line: string; note: string };
  worstResponse: { line: string; note: string };
  skillBreakdown: ScoredMetric[];
  conversationTimeline: ConversationTimelineStage[];
  turnCoaching: TurnCoaching[];
  intelligence: ConversationIntelligence;
  delivery: {
    talkListenRatio: number;
    repTalkPercent: number;
    prospectTalkPercent: number;
    longestMonologue: number;
    questionsAsked: number;
    openQuestions: number;
    closedQuestions: number;
    interruptions: number;
    averageResponseLength: number;
    speakingPace: number;
    fillerWordCount: number;
    empathyStatements: number;
    acknowledgements: number;
    nextStepMentioned: boolean;
    ctaGiven: boolean;
  };
  insights: string[];
  recommendedNextSteps: string[];
  summary: {
    conversationSummary: string;
    strengths: string[];
    weaknesses: string[];
    missedOpportunities: string[];
    buyingSignals: string[];
    objectionsRaised: string[];
    customerSentiment: string;
    salesStageReached: string;
    likelihoodOfMeetingBooking: string;
    overallCoachingSummary: string;
  };
}

// ---------------------------------------------------------------------------
// Audio recording meta
// ---------------------------------------------------------------------------

export interface AudioRecordingMeta {
  sessionId: string;
  mimeType: string;
  durationSec: number;
  sizeBytes: number;
  savedAt: string;
}

// ---------------------------------------------------------------------------
// Ending detection
// ---------------------------------------------------------------------------

export type CallEndingPhase =
  | "none"
  | "ending-detected"
  | "bot-final-response"
  | "saving"
  | "redirecting";

// ---------------------------------------------------------------------------
// Improvement suggestions
// ---------------------------------------------------------------------------

export interface ImprovementSuggestion {
  turnIndex: number;
  userText: string;
  aiText: string;
  suggestion: string;
  improvedResponse: string;
  skillCategory: string;
}

export interface TurnCoachingResult {
  turnIndex: number;
  userText: string;
  aiText: string;
  category: CoachingCategory;
  strength: string;
  improvement: string;
  suggestedResponse: string;
  whyBetter: string;
  evidence: string;
}

export interface ConversationImprovementReport {
  sessionId: string;
  suggestions: ImprovementSuggestion[];
  turnCoaching: TurnCoachingResult[];
  overallAdvice: string;
  practiceDrills: string[];
}

// ---------------------------------------------------------------------------
// Product
// ---------------------------------------------------------------------------

export interface ProductInfo {
  name: string;
  description: string;
  benefits: string[];
  pricing: string;
  category: string;
}

// ---------------------------------------------------------------------------
// Conversation agent state
// ---------------------------------------------------------------------------

export interface ConversationMemory {
  history: { role: "rep" | "prospect"; content: string }[];
  turnCount: number;
  startedAt: string;
}

export interface AgentState {
  sessionId: string;
  persona: Persona;
  scenario: ScenarioConfig;
  product: ProductInfo;
  memory: ConversationMemory;
  lastResponse?: string;
  isInterrupted: boolean;
  wrapUpPhase?: "none" | "wrap-up-question" | "final-closing";
}
