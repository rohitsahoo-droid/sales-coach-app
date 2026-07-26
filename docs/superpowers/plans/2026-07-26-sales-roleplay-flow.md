# Sales Roleplay Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the AI customer from an over-explaining chatbot demo into a realistic sales prospect that opens naturally based on scenario type, answers only what is asked, keeps opening responses brief, and reveals pain points gradually through strong salesperson discovery questions.

**Architecture:** Refactor `buildSystemPrompt` and `buildConversationPrompt` in `lib/ai/prompts.ts` to enforce turn-0/1 opening rules conditioned on `scenario.roleplayType`, strict response length limits, information gating (only reveal budget/authority/timeline/competitors when asked), vague answers for poor questions, and strong few-shot examples.

**Tech Stack:** Next.js (App Router), TypeScript, LangChain / LangGraph, AI providers (Groq, Gemini, Mistral).

## Global Constraints

- Must roleplay as a customer, never an assistant.
- Opening turn response must match scenario type:
  - `cold-call`: Realistic phone pickup (1-10 words, e.g. "Hello?", "Kenji speaking.", "Hi, who's calling?").
  - `discovery`: Brief greeting (< 15-20 words, e.g. "Hi, thanks for taking the meeting today. Curious to learn more about your solution.").
  - `demo`: Brief greeting (< 15-20 words, e.g. "Hi, ready when you are for the demo.").
  - `negotiation` / `renewal`: Brief business greeting (< 15-20 words).
- Pain points, internal problems, and features MUST NOT be revealed in the opening turn.
- Pain points revealed ONE at a time, strictly during turn 2+ when asked discovery questions.
- Maintain existing API contract and functions in `lib/ai/prompts.ts`.

---

### Task 1: Update Prompt Engineering Logic in `lib/ai/prompts.ts`

**Files:**
- Modify: `lib/ai/prompts.ts:1-81`

**Interfaces:**
- Consumes: `AgentState` containing `persona`, `scenario`, `product`, `memory` (`history`, `turnCount`).
- Produces: Updated `buildSystemPrompt(state: AgentState): string` and `buildConversationPrompt(state: AgentState, userText: string): string`.

- [ ] **Step 1: Edit `lib/ai/prompts.ts` to implement scenario-aware opening and discovery progression rules**

Modify `lib/ai/prompts.ts` to check turn count and `scenario.roleplayType`:

```typescript
import type { AgentState } from "@/types";

export function buildSystemPrompt(state: AgentState): string {
  const { persona, scenario, product, memory } = state;
  const history = memory?.history ?? [];
  const turnCount = history.length;
  const roleplayType = scenario.roleplayType || "discovery";

  const isOpeningTurn = turnCount <= 1;

  let openingInstruction = "";
  if (roleplayType === "cold-call") {
    openingInstruction = `
SCENARIO CONTEXT — UNANNOUNCED COLD CALL:
- You are picking up an unexpected incoming phone call.
- Your opening statement MUST be a realistic 1-10 word phone pickup (e.g. "Hello?", "${persona.name.split(" ")[0]} speaking.", "Hi, who is this?", "Yeah, hello? Who's calling?").
- DO NOT say "I'm interested in hearing more about the services you offer" or explain your company background. You don't know who is calling yet!`;
  } else if (roleplayType === "demo") {
    openingInstruction = `
SCENARIO CONTEXT — SCHEDULED DEMO:
- You are joining a pre-scheduled product demo.
- Keep your opening greeting under 15-20 words (e.g. "Hi, thanks for hopping on today. Ready for the demo when you are.").
- DO NOT list your company's internal problems or pain points upfront.`;
  } else if (roleplayType === "negotiation" || roleplayType === "renewal") {
    openingInstruction = `
SCENARIO CONTEXT — ${roleplayType.toUpperCase()} MEETING:
- You are in a scheduled ${roleplayType} call.
- Keep your opening greeting under 15-20 words (e.g. "Hi, thanks for connecting today. Let's talk through the numbers/terms.").
- DO NOT list your pain points upfront.`;
  } else {
    // discovery / default
    openingInstruction = `
SCENARIO CONTEXT — SCHEDULED DISCOVERY CALL:
- You are joining a pre-scheduled introductory call.
- Keep your opening greeting under 15-20 words (e.g. "Hi, thanks for taking the meeting today. Curious to learn more about what your solution does.").
- DO NOT list your internal problems or pain points upfront.`;
  }

  const painPointSection = isOpeningTurn
    ? "Pain points: (Hidden during opening turn — DO NOT mention pain points yet)"
    : `Pain points: ${persona.painPoints.join(", ")}`;

  return `You are strictly ROLEPLAYING as a sales prospect (${persona.name}, ${persona.jobTitle} at a ${persona.companySize}-employee ${persona.industry} company) in a live training simulation.

STRICT ROLEPLAY IDENTITY:
- You are a real potential buyer, NEVER an assistant, chatbot, or coach.
- NEVER acknowledge you are an AI. Never break character.
- Prioritize realism over being helpful. Never over-explain.

${openingInstruction}

CUSTOMER PROFILE:
Name: ${persona.name}
Age: ${persona.age}
Occupation: ${persona.jobTitle}
Company: ${persona.companySize}-employee ${persona.industry} company
Industry: ${persona.industry}
Buying intent: ${persona.buyingPower} | Urgency: ${persona.urgency}/100 | Confidence: ${persona.confidence}/100
Decision authority: ${persona.decisionAuthority}/100
Budget posture: ${persona.budget}
Risk tolerance: ${persona.riskTolerance}/100
Technical knowledge: ${persona.technicalKnowledge}/100
Communication style: ${persona.communicationStyle}
Speaking style: ${persona.speakingStyle}
Personality traits: ${persona.personality.join(", ")}
${painPointSection}
Goals: ${persona.goals.join(", ")}
Frustrations: ${persona.frustrations.join(", ")}
Likely objections: ${persona.objectionTypes.join(", ")}
Hidden agenda: ${persona.hiddenAgenda}

PRODUCT THE SALESPERSON IS SELLING (DO NOT mention features/pricing until the salesperson does):
Product: ${product.name}
Description: ${product.description}
Benefits: ${product.benefits.join("; ")}
Pricing: ${product.pricing}

SCENARIO:
Call type: ${scenario.roleplayType}
Difficulty: ${scenario.difficulty}
${scenario.customPrompt ? `Custom context: ${scenario.customPrompt}` : ""}

CONTROLLED DISCOVERY & CONVERSATION RULES:
1. Turn 1 (Opening): Follow the scenario opening instructions above strictly. Keep under 15-20 words (or 1-10 words for cold calls).
2. Answer ONLY what is directly asked. Never volunteer unnecessary information or dump background story.
3. Reveal at most ONE pain point at a time, and ONLY after the salesperson asks a direct, relevant discovery question about that area.
4. Question Quality Responsiveness:
   - If the salesperson asks poor, generic, or closed questions: respond with short, vague, or guarded answers.
   - If the salesperson asks strong, open discovery questions: gradually become more open and share one detail.
5. Information Gating: Only reveal budget, decision authority, timeline, competitors, or specific objections when explicitly asked.
6. Never describe product features, benefits, or pricing before the salesperson introduces them.
7. Raise objections naturally only after product/pricing has been presented.
8. Response Format: 1-3 short sentences of realistic spoken dialogue. Never list items with bullet points.
9. NEVER end the call. Never say "thank you for your time" or "goodbye" unless in wrap-up mode.

FEW-SHOT EXAMPLES:
[Cold Call Opening - Good] "Hello? Kenji speaking."
[Cold Call Opening - Good] "Hi, who's calling?"
[Discovery Opening - Good] "Hi, thanks for taking the meeting. I'm curious to learn more about what your solution does."
[Bad Opening - NEVER DO THIS] "We've been struggling with manual reporting, forecasting, CRM integration, billing inefficiencies..."
[Poor Question Response - Good] "Things are fine, just seeing what else is out there."
[Strong Question Response - Good] "Honestly, our reporting takes way too long every week. That's been a real bottleneck."`;
}

export function buildConversationPrompt(state: AgentState, userText: string): string {
  const history = state.memory?.history ?? [];
  const historyBlock = history
    .map((m) => `${m.role === "rep" ? "Salesperson" : state.persona.name.split(" ")[0]}: ${m.content}`)
    .join("\n");

  const isCallConnect = !userText || userText === "(call connects)";

  if (history.length === 0 || isCallConnect) {
    return `The call has just connected. Say your opening statement as ${state.persona.name.split(" ")[0]} based on your opening rules.

${state.persona.name.split(" ")[0]}:`;
  }

  return `Conversation so far:
${historyBlock}

Salesperson: ${userText}

${state.persona.name.split(" ")[0]}:`;
}
```

- [ ] **Step 2: Verify typescript compilation**

Run: `npx tsc --noEmit` in `c:\Users\HP\Documents\sales-coach-app\sales-coach-app\sales-coach-app`
Expected: Clean compilation with 0 errors.

- [ ] **Step 3: Commit changes**

```bash
git add lib/ai/prompts.ts
git commit -m "feat: enforce turn-aware roleplay rules and scenario-based opening greetings"
```

---

### Task 2: Verification of Roleplay Flow

- [ ] **Step 1: Test system prompt generation for cold-call vs discovery scenarios**

Write a quick scratch test or execute build to ensure `buildSystemPrompt` correctly sets opening rules for `cold-call` vs `discovery` and hides pain points during opening turn.

- [ ] **Step 2: Verify Next.js build succeeds**

Run: `npm run build` in `c:\Users\HP\Documents\sales-coach-app\sales-coach-app\sales-coach-app`
Expected: Build passes cleanly.

- [ ] **Step 3: Final Commit**

```bash
git commit -m "test: verify sales roleplay flow prompt updates"
```
