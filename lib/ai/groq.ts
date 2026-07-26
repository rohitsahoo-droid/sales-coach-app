import { ChatGroq } from "@langchain/groq";

const GROQ_MODEL = "llama-3.3-70b-versatile";

let model: ChatGroq | null = null;

export function getGroqModel(): ChatGroq {
  if (!model) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not configured on the server.");
    }
    model = new ChatGroq({
      apiKey,
      model: GROQ_MODEL,
      temperature: 0.8,
      maxTokens: 300,
    });
  }
  return model;
}
