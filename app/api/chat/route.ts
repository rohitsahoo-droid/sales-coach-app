import { NextRequest, NextResponse } from "next/server";
import { createInitialAgentState, conversationGraph } from "@/lib/ai/agent";
import type { AgentState, Persona, ScenarioConfig } from "@/types";

const activeSessions = new Map<string, AgentState>();

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid or empty request body" }, { status: 400 });
  }

  const { sessionId, persona, scenario, text, wrapUpPhase } = body as {
    sessionId?: string;
    persona: Persona;
    scenario: ScenarioConfig;
    text: string;
    wrapUpPhase?: "none" | "wrap-up-question" | "final-closing";
  };

  if (!persona || !scenario || typeof text !== "string") {
    return NextResponse.json({ error: "Missing required fields: persona, scenario, text" }, { status: 400 });
  }

  console.debug("[API /api/chat] received:", { sessionId, text: text?.substring(0, 100), persona: persona?.name, wrapUpPhase });

  // Resolve or create agent state
  let state: AgentState;
  if (sessionId && activeSessions.has(sessionId)) {
    const existing = activeSessions.get(sessionId)!;
    existing.memory.history.push({ role: "rep", content: text });
    existing.isInterrupted = false;
    if (wrapUpPhase) existing.wrapUpPhase = wrapUpPhase;
    state = existing;
    console.debug("[API /api/chat] existing session, turn:", state.memory.turnCount);
  } else {
    const id = sessionId ?? `session_${Date.now().toString(36)}`;
    state = createInitialAgentState(id, persona, scenario);
    state.memory.history.push({ role: "rep", content: text });
    if (wrapUpPhase) state.wrapUpPhase = wrapUpPhase;
    activeSessions.set(id, state);
    console.debug("[API /api/chat] new session:", id);
  }

  try {
    console.debug("[API /api/chat] invoking LangGraph...");
    const result = (await conversationGraph.invoke(state)) as unknown as AgentState;
    const responseText = result.lastResponse ?? "";

    console.debug("[API /api/chat] LangGraph success, response:", responseText.substring(0, 100));

    // update in-memory state
    activeSessions.set(result.sessionId, result);

    return NextResponse.json({
      text: responseText,
      sessionId: result.sessionId,
      turnCount: result.memory.turnCount,
      history: result.memory.history,
      wrapUpPhase: result.wrapUpPhase,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    const stack = err instanceof Error ? err.stack : "";
    console.error("[API /api/chat] error:", message, stack);

    if (message.includes("No AI provider available")) {
      return NextResponse.json(
        {
          error:
            "No AI provider is configured. Set GROQ_API_KEY, GEMINI_API_KEY, or MISTRAL_API_KEY in .env.local",
          details: message,
        },
        { status: 501 }
      );
    }

    if (message.includes("401") || message.includes("unauthorized") || message.includes("API key")) {
      return NextResponse.json(
        { error: "The active AI provider rejected the API key. Check your .env.local configuration." },
        { status: 502 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
