import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { StateGraph, Annotation } from "@langchain/langgraph";
import { callWithFallback } from "./providers";
import { buildSystemPrompt, buildConversationPrompt } from "./prompts";
import { buildWrapUpSystemPrompt, buildFinalClosingSystemPrompt } from "./wrapUp";
import type { AgentState } from "@/types";
import productData from "@/config/product.json";
import type { ProductInfo } from "@/types";

const defaultReducer = <T>(_prev: T | undefined, next: T): T => next;

const AgentStateAnnotation = Annotation.Root({
  sessionId: Annotation<string>({ reducer: defaultReducer }),
  persona: Annotation<any>({ reducer: defaultReducer }),
  scenario: Annotation<any>({ reducer: defaultReducer }),
  product: Annotation<ProductInfo>({ reducer: defaultReducer }),
  memory: Annotation<{
    history: { role: "rep" | "prospect"; content: string }[];
    turnCount: number;
    startedAt: string;
  }>({ reducer: defaultReducer }),
  lastResponse: Annotation<string>({ reducer: defaultReducer }),
  isInterrupted: Annotation<boolean>({ reducer: defaultReducer }),
  wrapUpPhase: Annotation<string>({ reducer: defaultReducer }),
});

type GraphState = typeof AgentStateAnnotation.State;

async function generateResponse(state: GraphState): Promise<Partial<GraphState>> {
  console.debug("[LangGraph] generateResponse started, turn:", state.memory?.turnCount);

  try {
    const agentState = state as unknown as AgentState;
    let systemPrompt = buildSystemPrompt(agentState);
    const wrapUpPhase = agentState.wrapUpPhase;
    if (wrapUpPhase === "wrap-up-question") {
      systemPrompt += "\n\n" + buildWrapUpSystemPrompt(agentState);
    } else if (wrapUpPhase === "final-closing") {
      systemPrompt += "\n\n" + buildFinalClosingSystemPrompt(agentState);
    }
    const history = state.memory?.history ?? [];
    const lastUserMessage = (history as { role: string; content: string }[])
      .filter((m: { role: string }) => m.role === "rep")
      .pop()?.content ?? "(call connects)";

    console.debug("[LangGraph] lastUserMessage:", lastUserMessage.substring(0, 100));

    const conversationPrompt = buildConversationPrompt(
      state as unknown as AgentState,
      lastUserMessage
    );

    console.debug("[LangGraph] calling model (auto provider)...");
    const { text, provider } = await callWithFallback([
      new SystemMessage(systemPrompt),
      new HumanMessage(conversationPrompt),
    ]);
    console.debug(`[LangGraph] response received from ${provider},`, text.length, "chars");

    return {
      lastResponse: text,
      memory: {
        ...(state.memory as AgentState["memory"]),
        history: [
          ...(history as { role: "rep" | "prospect"; content: string }[]),
          { role: "prospect" as const, content: text },
        ],
        turnCount: (state.memory?.turnCount ?? 0) + 1,
      },
    };
  } catch (err) {
    console.error("[LangGraph] generateResponse error:", err);
    throw err;
  }
}

const workflow = new StateGraph(AgentStateAnnotation)
  .addNode("generate", generateResponse)
  .addEdge("__start__", "generate")
  .addEdge("generate", "__end__");

export const conversationGraph = workflow.compile();

export function createInitialAgentState(
  sessionId: string,
  persona: AgentState["persona"],
  scenario: AgentState["scenario"]
): AgentState {
  return {
    sessionId,
    persona,
    scenario,
    product: productData as ProductInfo,
    memory: {
      history: [],
      turnCount: 0,
      startedAt: new Date().toISOString(),
    },
    isInterrupted: false,
    wrapUpPhase: "none",
  };
}
