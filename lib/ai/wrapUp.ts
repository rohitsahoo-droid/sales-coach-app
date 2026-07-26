import type { AgentState } from "@/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type WrapUpPhase = "none" | "wrap-up-question" | "final-closing";

// ---------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------

const FOLLOW_UP_ANSWER_PATTERNS = [
  /\b(tomorrow|next week|monday|tuesday|wednesday|thursday|friday)\b/i,
  /\b(\d{1,2})\s*(pm|am|o'clock|p\.m\.|a\.m\.)\b/i,
  /\b(email|phone|call|text|linkedin|zoom|meet|calendar|invite)\b/i,
  /\b(\S+@\S+\.\S+)\b/,
  /\b(brochure|proposal|demo|pricing|quote|information|details|summary)\b/i,
  /\b(send|share|forward|email|transfer)\b/i,
  /\b(yes|sure|please|absolutely|definitely|of course|sounds good)\b/i,
  /\b(rohit|john|jane|alex|sarah|mike|david|lisa|tom|mary)\b/i,
];

export function userAlreadyAnsweredFollowUp(userText: string): boolean {
  let matchCount = 0;
  for (const pattern of FOLLOW_UP_ANSWER_PATTERNS) {
    if (pattern.test(userText)) matchCount++;
  }
  return matchCount >= 2;
}

// ---------------------------------------------------------------------------
// Prompt builders
// ---------------------------------------------------------------------------

export function buildWrapUpSystemPrompt(state: AgentState): string {
  const { persona } = state;
  const firstName = persona.name.split(" ")[0];
  return `
STRICT OVERRIDE — CALL WRAP-UP MODE:
The salesperson has indicated they need to end the call (e.g. they need to leave, have an urgency, or said goodbye). You are now in CALL WRAP-UP MODE.

CRITICAL RULES:
1. YOU MUST ACCEPT THAT THE CALL IS ENDING. Never argue, never say "can we get back on track?", never ask to start over, and never raise objections.
2. If the salesperson said they will call tomorrow or gave a clear next step/reason to leave: Acknowledge warmly WITHOUT asking any questions (e.g., "No problem at all! Talk to you tomorrow. Take care!").
3. Otherwise, ask at most ONE brief reschedule question (e.g., "No problem. Would tomorrow at 2 PM work to reconnect?").
4. Keep response under 2 short sentences.
5. NEVER mention product features, pricing, or objections.

Your response as ${firstName}:`;
}

export function buildFinalClosingSystemPrompt(state: AgentState): string {
  const { persona } = state;
  const firstName = persona.name.split(" ")[0];
  return `
STRICT OVERRIDE — FINAL CLOSING MODE:
The call is now completely ending after the wrap-up exchange. This is your absolute final message.

CRITICAL RULES:
1. Provide a 1-2 sentence warm final goodbye (e.g., "Sounds good! Talk to you tomorrow. Take care!", "Thanks for your time today. Have a great rest of your day!").
2. Absolutely ZERO questions allowed. Do NOT ask any follow-up questions, reschedule questions, or discovery questions under any circumstances.
3. Keep it warm, polite, and under 2 short sentences.
4. NEVER mention product features, pricing, or objections.
5. Respond as ${firstName}.`;
}
