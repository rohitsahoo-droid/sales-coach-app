# Pace — AI Sales Coach

A real-time AI-powered sales coaching application with voice conversation, streaming speech-to-text, and Gemini-powered prospect responses.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Requires a `GEMINI_API_KEY` in `.env.local` for AI responses.

## Architecture

### Real-time Voice Pipeline

1. **LiveKit** — WebRTC transport for real-time audio streaming between browser and server
2. **Streaming STT** — Browser Web Speech API (`SpeechRecognition`) continuously transcribes user speech
3. **LangGraph Workflow** — State graph manages conversation state across turns
4. **LangChain + Gemini** — Orchestrates response generation with full context (persona, product, history, memory)
5. **TTS** — Browser `SpeechSynthesis` API speaks the prospect's responses
6. **Barge-in** — If the user speaks while the AI is talking, TTS stops immediately and listens

### Prompt Context

Every LLM response includes:
- Customer name, age, occupation, company, industry
- Buying intent, objections, personality traits
- Product description, benefits, pricing
- Full conversation history

## What's implemented

- **Config-driven persona generator** — `config/personas/*.json` + `lib/ai/personaGenerator.ts`
- **Real-time voice calls** — LiveKit + Web Speech API (STT/TTS) + barge-in support
- **LangGraph conversation agent** — `lib/ai/agent.ts` manages state with memory
- **Gemini response engine** — `lib/ai/gemini.ts` + `app/api/chat/route.ts`
- **Prompt builder** — `lib/ai/prompts.ts` assembles persona + product + history context
- **Scenario setup, live call, report screens** — `app/call/new`, `app/call/[sessionId]`, `app/report/[sessionId]`
- **Scoring pipeline** — `lib/ai/scoring.ts` turns a transcript into a full `CoachingReport`
- **Design system** — ink/cobalt/gold/coral tokens in `tailwind.config.ts`
- **State** — Zustand store (`store/useSessionStore.ts`)

## Structure

```
app/                  routes (dashboard, call setup, live call, report, /api/chat, /api/livekit/token)
components/ui/        reusable UI primitives
components/features/  feature components (Waveform, TranscriptPanel, etc.)
lib/ai/               agent, gemini, prompts, scoring, livekit helpers
config/personas/      industries, objections, personality data
config/product.json   product information for prompt context
store/                zustand session store
types/                shared domain types
```
