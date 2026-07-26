# Conversation Ending Pathway Design

## Problem
When a user attempts to end the call (e.g., saying *"sorry I need to go now it's very urgent I will call you tomorrow thank you and have a nice day"*), the AI prospect currently ignores the ending intent and responds with pushy statements like *"Seriously, I was really looking forward to learning more about your solution. Can we start over and get back on track?"*. Furthermore, the call fails to automatically end after the wrap-up exchange.

---

## Desired Ending Pathway

```
User sends ending intent ("I need to go", "call you tomorrow", "have a nice day")
       │
       ▼
Bot responds with wrap-up reply
       │
       ├──► IF Bot asks 1 wrap-up / reschedule question (e.g., "Can we reschedule for tomorrow?")
       │       │
       │       ▼
       │    User replies ("Yes" / "Sure" / "Tomorrow works")
       │       │
       │       ▼
       │    Bot gives brief warm closing ("Great, talk tomorrow!") ──► Call AUTOMATICALLY ENDS
       │
       └──► IF Bot does NOT ask a question (or user statement already answered follow-up)
               │
               ▼
            Call AUTOMATICALLY ENDS immediately after bot finishes speaking
```

---

## Technical Specification

### 1. Enhanced Ending Intent Detection (`lib/conversation/endingDetector.ts`)
Add missing ending phrases to `PRIMARY_ENDING_PATTERNS`:
- `"i need to go"`, `"i have to go"`, `"i must go"`, `"gotta go"`, `"need to run"`, `"have to run"`, `"need to leave"`, `"have to leave"`
- `"call you tomorrow"`, `"call you back"`, `"call tomorrow"`, `"talk tomorrow"`, `"speak tomorrow"`, `"need to jump off"`, `"have to jump off"`
- `"urgent"`, `"emergency"` in combination with leaving verbs.

### 2. Wrap-Up System Prompt Overrides (`lib/ai/wrapUp.ts` & `lib/ai/prompts.ts`)
- In `buildWrapUpSystemPrompt`:
  - Enforce STRICT override of base system prompt rules: Do NOT raise objections, do NOT ask to "get back on track", do NOT continue discovery.
  - If the user said they will call tomorrow or gave a clear reason to leave, acknowledge warmly without asking unnecessary questions (e.g., *"No problem at all. Talk to you tomorrow. Take care!"*).
  - If appropriate, ask at most ONE simple reschedule/wrap-up question (e.g., *"No problem. Can we reschedule for tomorrow at 2 PM?"*).

- In `buildFinalClosingSystemPrompt`:
  - 1-2 sentence warm final goodbye. Absolutely ZERO questions allowed.
  - Signal finality.

### 3. State Management & Auto-End Execution (`app/call/[sessionId]/page.tsx`)
- Track `wrapUpPhaseRef`:
  - **Phase 1: `wrap-up-question`**:
    - When user sends ending phrase, if user didn't already specify next step, trigger `wrapUpPhase = "wrap-up-question"`.
    - Bot asks wrap-up question.
    - If bot response contains NO question mark `?`, auto-transition to ending the call.
    - If bot response contains a question `?`, wait for user's single reply.
  - **Phase 2: `final-closing`**:
    - When user replies to wrap-up question, send `wrapUpPhase = "final-closing"`.
    - Bot speaks final closing.
    - Upon completion of TTS (`utterance.onend`), immediately call `performAutoEnd()` (after 1s delay) to save report and disconnect call.

---

## Verification Plan

### Automated / Type Check
- Run `npx tsc --noEmit` to ensure TypeScript types and signatures match.
- Run `npm run build` to verify Next.js production build passes.

### Manual Behavior Verification
- Test user ending intent ("I need to go now, call you tomorrow").
- Confirm bot responds with polite acknowledgment without asking to "get back on track".
- Confirm call automatically completes and transitions to coaching report after final exchange.
