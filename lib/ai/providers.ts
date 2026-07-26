import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatMistralAI } from "@langchain/mistralai";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { BaseMessage } from "@langchain/core/messages";

type ProviderName = "groq" | "gemini" | "mistral";

const PROVIDER_ORDER: ProviderName[] = ["groq", "gemini", "mistral"];

const PROVIDER_LABELS: Record<ProviderName, string> = {
  groq: "Groq (Llama 3.3 70B)",
  gemini: "Gemini (1.5 Flash)",
  mistral: "Mistral (Small Latest)",
};

function buildGroqModel(): ChatGroq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new MissingKeyError("GROQ_API_KEY");
  return new ChatGroq({
    apiKey,
    model: "llama-3.1-8b-instant",
    temperature: 0.8,
    maxTokens: 300,
  });
}

function buildGeminiModel(): ChatGoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new MissingKeyError("GEMINI_API_KEY");
  return new ChatGoogleGenerativeAI({
    apiKey,
    model: "gemini-1.5-flash-latest",
    temperature: 0.8,
    maxOutputTokens: 300,
  });
}

function buildMistralModel(): ChatMistralAI {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) throw new MissingKeyError("MISTRAL_API_KEY");
  return new ChatMistralAI({
    apiKey,
    model: "mistral-small-latest",
    temperature: 0.8,
    maxTokens: 300,
  });
}

const PROVIDER_BUILDERS: Record<ProviderName, () => BaseChatModel> = {
  groq: buildGroqModel,
  gemini: buildGeminiModel,
  mistral: buildMistralModel,
};

export class MissingKeyError extends Error {
  constructor(key: string) {
    super(`${key} is not configured on the server.`);
    this.name = "MissingKeyError";
  }
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status =
    typeof (err as any)?.status === "number" ? (err as any).status : null;
  return (
    status === 429 ||
    status === 502 ||
    status === 503 ||
    msg.includes("rate_limit") ||
    msg.includes("Rate limit") ||
    msg.includes("quota") ||
    msg.includes("Quota") ||
    msg.includes("too many") ||
    msg.includes("unavailable")
  );
}

async function invokeWithProvider(
  name: ProviderName,
  messages: BaseMessage[]
): Promise<string> {
  const builder = PROVIDER_BUILDERS[name];
  let model: BaseChatModel;
  try {
    model = builder();
  } catch (buildErr) {
    console.debug(`[Providers] ${PROVIDER_LABELS[name]} cannot build — skipping`);
    throw buildErr;
  }

  console.debug(`[Providers] invoking ${PROVIDER_LABELS[name]}...`);
  const response = await model.invoke(messages);
  console.debug(`[Providers] ${PROVIDER_LABELS[name]} succeeded`);
  return response.content.toString();
}

export async function callWithFallback(
  messages: BaseMessage[]
): Promise<{ text: string; provider: string }> {
  const errors: { provider: ProviderName; error: unknown }[] = [];

  for (const name of PROVIDER_ORDER) {
    try {
      const text = await invokeWithProvider(name, messages);
      return { text, provider: PROVIDER_LABELS[name] };
    } catch (err) {
      const isRetryable = isRetryableError(err);
      console.warn(
        `[Providers] ${PROVIDER_LABELS[name]} failed ` +
          (isRetryable ? "(retryable, falling through)" : "(non-retryable, skipping)") +
          ":",
        err instanceof Error ? err.message : err
      );
      errors.push({ provider: name, error: err });
      if (!isRetryable) continue;
    }
  }

  const summary = errors
    .map(
      (e) =>
        `${PROVIDER_LABELS[e.provider]}: ${e.error instanceof Error ? e.error.message : String(e.error)}`
    )
    .join("; ");
  throw new Error(`All AI providers failed. ${summary}`);
}

export function getProviderName(): string {
  for (const name of PROVIDER_ORDER) {
    const builder = PROVIDER_BUILDERS[name];
    try {
      builder();
      return PROVIDER_LABELS[name];
    } catch {
      continue;
    }
  }
  return "none";
}
