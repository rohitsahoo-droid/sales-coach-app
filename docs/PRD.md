# The Ultimate AI Sales Coach — Enterprise Product & Engineering Brief

## Objective

Do not build a class assignment. Architect a premium, commercial-grade AI Sales Training SaaS — the kind of product a senior engineer would be proud to ship and a VP of Sales would pay for. The bar: Retell AI's voice quality, Gong.io's analytics depth, Linear's UI craft, and Duolingo's habit-forming gamification, combined into one coherent product.

Every screen should demonstrate senior-level frontend engineering, thoughtful UX, scalable architecture, and production-ready code. If a feature below feels ambitious, that's the point — cut scope by depth-per-feature, not by feature count.

---

## 1. Conversational AI Engine

**Dynamic Persona Generator 2.0** — Never hardcode a customer. Generate one at runtime from a config surface covering: name, age, job title, industry, company size, experience level, communication style, buying power, budget, decision authority, pain points, goals, frustrations, risk tolerance, personality, speaking style, objection types, technical knowledge, confidence, urgency, and a **hidden agenda** the salesperson has to uncover. Personas should have "trigger words" that shift their mood, and simulated bad days (distracted, in a rush, background noise, asking you to repeat yourself). No two sessions should feel identical, even with the same configuration seed.

**Custom Scenario Builder** — Let the user type a plain-language scenario ("enterprise CFO, skeptical of ROI, evaluating three vendors") and have the AI expand it into a full persona + objection tree + hidden agenda before the call starts. This is the single highest-leverage feature for replayability.

**Retrieval-Augmented Product Knowledge** — The AI shouldn't just role-play from a system prompt. Give it a mocked product catalog, pricing sheet, and CRM history it retrieves mid-conversation, so objections and questions are specific ("your Enterprise tier doesn't include SSO — that's a dealbreaker for us") rather than generic.

**Multi-Stakeholder Simulations** — Support a "conference call" mode with two or more AI personas speaking in the same session (e.g., a skeptical CFO and an enthusiastic technical champion who occasionally disagree with each other), forcing the user to read the room and manage a buying committee.

**Adaptive Difficulty** — Easy / Medium / Hard / Expert as baseline tiers, but difficulty should also *flex mid-call*: if the user is doing well, inject a sudden deal-breaker objection to stress-test composure; if they're floundering, ease off rather than punishing them into disengagement.

**Realistic Human Behavior** — Natural pauses, "hmm, let me think," genuine interruptions, unexpected tangents, forgetting a detail mentioned five minutes ago, emotional reactions, occasional laughter, impatience with rambling. No canned or repeated lines — track what's already been said and vary phrasing.

---

## 2. Voice & Real-Time Experience

- Spatial, multi-layered waveform that reacts to frequency, not just amplitude
- Real-time captions that render fluidly, word by word, with sentiment color-coding (green = positive, amber = tension, red = objection)
- Voice activity detection, thinking indicator, connection-quality meter, mic status, background-noise flag, auto-mute detection, and a latency indicator
- **Text-only practice mode** as a first-class option, not an afterthought — same coaching depth, no mic required, for accessibility and quick reps on mobile
- WebSockets/SSE for the live transcript and coaching hints so nothing waits on a full response cycle

---

## 3. Coaching & Analytics

**AI Coaching Report** (generated after every session, every score backed by a cited transcript moment — no unexplained numbers):

| Category | Metrics |
|---|---|
| Outcome | Overall Score (0–100), Letter Grade, Sales Readiness Level, Win Probability %, Executive Summary |
| Qualitative | Biggest Strengths, Biggest Weaknesses, Missed Opportunities, Best & Worst Responses, Recommended Next Steps |
| Skill Breakdown | Discovery Depth, Qualification Quality, Value Communication, Objection Resolution Rate, Closing Effectiveness, Active Listening, Question Quality, Rapport Building, Call Flow |
| Delivery | Confidence, Tone, Empathy, Persuasiveness, Talk-to-Listen Ratio, Speech Velocity (WPM), Filler Word Count, Interruptions |

**Conversation Topography** — A visual timeline mapping the prospect's emotional arc against the user's talk track, so it's visible exactly where rapport was won or lost, not just a flat transcript.

**Smart Transcript** — Speaker labels, timestamps, and inline highlighting for questions, objections, buying signals, pain points, positive/negative moments, and sales mistakes — scannable without replaying audio.

**Session Replay** — Full audio/transcript/timeline replay with a synced "current speaker" and speaking animation; clicking any flagged metric (e.g., "Missed Objection") jumps straight to that timestamp.

**Rewind & Retry** — Let the user rewind to any point in a completed call and re-attempt that moment with a different approach, branching into an alternate mini-transcript scored against the original. This turns mistakes into deliberate practice instead of just a postmortem.

**Real-Time Coach Hints (optional mode)** — The AI silently observes during the live call and surfaces short, non-interrupting hints in a side panel ("The customer just revealed a pain point," "Consider asking about implementation") without ever speaking over the roleplay.

**Post-Call AI Debrief Chat** — After the report generates, let the user keep chatting with the coach conversationally: "why did you score my discovery a 6?" "show me what a 9 would've sounded like here."

---

## 4. Gamification & Growth

- **Skill trees**, not just badges — level up distinct branches like *The Closer*, *The Empath*, *The Challenger*, *The Discoverer*
- **Campaign mode** — sequential scenarios where a persona remembers the previous call (cold call → demo → negotiation, same "customer," compounding context)
- **Smart Recommendations** — a personalized improvement plan: weak areas, suggested persona/industry/difficulty for the next session, targeted practice questions
- **AI Insights** — plain-language observations pulled from real data ("you talk 70% of the time," "you jump into pitching before finishing discovery")
- **Leaderboards** — personal-best, weekly/monthly progress, average improvement, filterable by team/division/seniority in enterprise contexts
- **Achievements** — First Roleplay, Perfect Rapport, Objection Master, Discovery Expert, Closing Champion, 100 Questions Asked, 10 Sessions Completed

---

## 5. Team & Enterprise Layer

*(This is what separates a portfolio project from a sellable product — include even a lightweight version.)*

- **Manager dashboard** — assign scenarios to reps, view team-wide analytics, spot org-wide weak skills
- **Custom rubric builder** — let a sales manager define what "good" looks like for their specific product/industry instead of relying on generic scoring
- **CRM/webhook integration** — push session results and scores to Salesforce/HubSpot via a webhook or Zapier-style connector
- **Onboarding skill assessment** — a short calibration roleplay before a rep's first real session, used to set their starting difficulty tier
- **Consent & recording controls** — explicit consent screen before any session is recorded, with a clear data-retention policy

---

## 6. Exports & Certification

- Exportable PDF: full report, transcript, analytics, and a standalone performance summary
- **Certificate** — professional layout, logo placeholder, name, roleplay type, difficulty, industry, score, grade, strengths, a unique certificate ID, QR code for verification, date, and digital signature block

---

## 7. UI/UX Design System

Give the build agent an actual system to work from, not just "make it look premium":

**Visual language** — Dark-mode-first. Neutral near-black background (`#0A0A0B`–`#111214`), a single confident accent color for primary actions and sentiment-positive states, a distinct warm accent reserved only for objections/alerts so it stays meaningful. Subtle glassmorphism on overlays (12–16px blur, low-opacity white borders) — used sparingly, on modals and the live-call HUD, not on every card.

**Typography** — One geometric sans for UI chrome (e.g., Inter or Geist) and, optionally, one distinct display face for scores/headlines to give the analytics screens a "report" feel rather than a chat feel. Tight type scale: 12 / 14 / 16 / 20 / 28 / 40px, consistent line-height ratios, no ad hoc sizes.

**Spacing & layout** — 8px base grid. Cards use consistent radius (12–16px) and a single elevation system (2–3 shadow depths max). Avoid centering everything — asymmetric, data-dense layouts read as more "pro tool" than more "marketing site."

**Motion** — Spring-based easing for modals and score reveals, not linear. Staggered fade-ins for dashboard metrics (60–100ms stagger). Skeleton loaders that pulse, never a bare spinner. Zero layout shift on data load — reserve space before content arrives.

**States** — Design empty states, error states, and loading states as deliberately as the happy path (e.g., first-time dashboard with no sessions yet should sell the product, not just say "no data").

**Accessibility** — Full keyboard navigability, ARIA labels on all interactive elements, a high-contrast toggle that doesn't break the aesthetic, and screen-reader-friendly live-transcript updates (`aria-live` regions, not just visual color coding for sentiment).

---

## 8. Engineering Architecture

**Suggested stack** (swap freely, but this is a coherent, provable-realistic combination):
- Frontend: Next.js (App Router) + TypeScript + Tailwind
- Realtime transport: WebRTC for audio, WebSockets/SSE for transcript + coaching events
- Speech-to-text: Whisper or Deepgram streaming
- Text-to-speech: ElevenLabs or PlayHT for persona voices
- Conversation engine: Claude/GPT with function-calling for RAG lookups and structured scoring output
- State: a dedicated store (Zustand/Redux) separated cleanly from UI components
- Charts: Recharts or Visx, lazy-loaded and memoized

**Folder structure**
```
/app
/components/ui
/components/features
/hooks
/lib/ai
/lib/audio
/lib/analytics
/store
/config/personas
/types
```

**Performance** — Lazy-load heavy charting/voice libraries, memoize expensive re-renders, code-split by route, target a 95+ Lighthouse score, no unnecessary re-renders on live-transcript updates (this is the easiest place for a naive implementation to jank).

**DevOps readiness** — Dockerfile for containerization, an environment-variable schema for API keys (never hardcoded), and a repo structure ready to drop into a GitHub Actions or Azure DevOps pipeline without restructuring.

---

## 9. Admin Configuration

Everything a persona, difficulty tier, or scenario needs must live in config, not code: industries, voices, difficulty presets, personalities, objection banks, buying-stage definitions, goals, pain points, speaking speed, and conversation style. Adding a new industry or persona archetype should never require touching component code.

---

## Final Directive

Do not stop at "it technically works." The AI conversation should feel indistinguishable from a real prospect. Every screen should look like it belongs next to Gong, Salesforce AI, or Retell AI in a product comparison — modern, elegant, animated, and unmistakably production-grade, not a hackathon demo.
