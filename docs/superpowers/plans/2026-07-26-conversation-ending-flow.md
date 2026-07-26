# Conversation Ending Pathway Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a natural, robust conversation ending pathway where user ending intent is reliably detected, the AI prospect responds politely without being pushy or asking to "get back on track", and the call automatically ends after the final closing exchange.

**Architecture:** Update `lib/conversation/endingDetector.ts` to expand ending phrase matching, override base prompts in `lib/ai/wrapUp.ts` and `lib/ai/prompts.ts` during wrap-up mode, and update state tracking in `app/call/[sessionId]/page.tsx` to automatically trigger `performAutoEnd()` after the wrap-up exchange.

**Tech Stack:** Next.js (App Router), TypeScript, Web Speech API / TTS, Zustand store.

## Global Constraints

- Must reliably catch user phrases like "i need to go", "call you tomorrow", "have a nice day", etc.
- In wrap-up mode, AI MUST NEVER say "get back on track", ask to start over, or raise new objections.
- Wrap-up response has at most 1 question (e.g. reschedule question). If user already gave a next step ("call tomorrow"), 0 questions are asked.
- When final closing is spoken, call MUST automatically complete and navigate to save/report state.

---

### Task 1: Update Ending Intent Detector in `lib/conversation/endingDetector.ts`

**Files:**
- Modify: `lib/conversation/endingDetector.ts:1-139`

- [ ] **Step 1: Add urgent leaving phrases to `PRIMARY_ENDING_PATTERNS` in `lib/conversation/endingDetector.ts`**

Add phrases to `PRIMARY_ENDING_PATTERNS`:
- `"i need to go"`, `"i have to go"`, `"i must go"`, `"gotta go"`, `"need to run"`, `"have to run"`, `"need to leave"`, `"have to leave"`
- `"call you tomorrow"`, `"call you back"`, `"call tomorrow"`, `"talk tomorrow"`, `"speak tomorrow"`
- `"need to jump off"`, `"have to jump off"`, `"very urgent"`, `"gotta run"`

- [ ] **Step 2: Verify type safety**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit Task 1**

```bash
git add lib/conversation/endingDetector.ts
git commit -m "feat: expand user ending intent detection phrases"
```

---

### Task 2: Update Wrap-Up System Prompt Overrides in `lib/ai/wrapUp.ts` and `lib/ai/prompts.ts`

**Files:**
- Modify: `lib/ai/wrapUp.ts:36-97`
- Modify: `lib/ai/prompts.ts:3-103`

- [ ] **Step 1: Update `buildWrapUpSystemPrompt` and `buildFinalClosingSystemPrompt` in `lib/ai/wrapUp.ts`**

In `lib/ai/wrapUp.ts`:
Ensure `buildWrapUpSystemPrompt` strictly instructs the model:
```typescript
export function buildWrapUpSystemPrompt(state: AgentState): string {
  const { persona } = state;
  return `
STRICT OVERRIDE — CALL WRAP-UP MODE:
The salesperson has indicated they need to end the call (e.g. they need to leave, have an urgency, or said goodbye).

CRITICAL RULES:
1. YOU MUST ACCEPT THAT THE CALL IS ENDING. Never argue, never say "can we get back on track?", never ask to start over, and never raise objections.
2. If the salesperson said they will call tomorrow or gave a clear reason to leave: Acknowledge warmly without asking any question (e.g., "No problem at all! Talk to you tomorrow. Take care!").
3. Otherwise, ask at most ONE brief reschedule question (e.g., "No problem. Would tomorrow at 2 PM work to reconnect?").
4. Keep response under 2 short sentences.
5. NEVER mention product features, pricing, or objections.`;
}
```

And in `lib/ai/prompts.ts`, make sure `buildSystemPrompt` checks `state.wrapUpPhase`: if `state.wrapUpPhase !== "none"`, wrap-up mode rules override base discovery rules completely.

- [ ] **Step 2: Verify type safety**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit Task 2**

```bash
git add lib/ai/wrapUp.ts lib/ai/prompts.ts
git commit -m "feat: override base prompt in wrap-up mode to prevent pushy bot responses"
```

---

### Task 3: Update Wrap-Up State Machine & Auto-End Trigger in `app/call/[sessionId]/page.tsx`

**Files:**
- Modify: `app/call/[sessionId]/page.tsx:710-945`

- [ ] **Step 1: Refactor ending flow state handling in `page.tsx`**

In `sendUserText`:
- If `wrapUpPhaseRef.current === "wrap-up-question"` or `wrapUpQuestionAskedRef.current`:
  - When user replies to wrap-up question, set `currentWrapUpPhase = "final-closing"`, `wrapUpPhaseRef.current = "final-closing"`, and `endingPhaseRef.current = "bot-final-response"`.
- If bot response in wrap-up mode does not contain a question mark `?`, auto-set `wrapUpPhaseRef.current = "final-closing"`.

In `utterance.onend`:
- If `wrapUpPhaseRef.current === "final-closing"` OR (`endingDetectedRef.current` AND bot response has 0 questions):
  - Log `[END] Final closing complete — triggering auto end`.
  - Set `logState("ending")`, `setEndingPhase("saving")`.
  - Call `setTimeout(() => { performAutoEnd(); }, 1000);`.

- [ ] **Step 2: Verify build compilation**

Run: `npm run build`
Expected: 0 errors, build succeeds.

- [ ] **Step 3: Commit Task 3**

```bash
git add app/call/[sessionId]/page.tsx
git commit -m "feat: enforce automatic call termination following wrap-up exchange"
```
