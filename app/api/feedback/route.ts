import { NextRequest, NextResponse } from "next/server";
import { getGroqModel } from "@/lib/ai/groq";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ feedback: null });
  }

  const { userText, personaName, conversationHistory } = body as {
    userText: string;
    personaName: string;
    conversationHistory: { role: "rep" | "prospect"; content: string }[];
  };

  if (!userText) {
    return NextResponse.json({ feedback: null });
  }

  const recentHistory = conversationHistory.slice(-6).map(
    (m) => `${m.role === "rep" ? "You (Salesperson)" : personaName}: ${m.content}`
  ).join("\n");

  const systemPrompt = `You are a sales coach evaluating a trainee's response in a roleplay simulation.
Analyze the salesperson's last message and provide brief, actionable feedback.

Rate these dimensions from 1-5:
- Discovery: Does the salesperson ask good questions to uncover needs?
- Objection handling: Does the salesperson acknowledge concerns before pushing back?
- Rapport: Is the tone appropriate for the conversation stage?
- Value communication: Does the salesperson connect their solution to the prospect's needs?
- Clarity: Is the message clear and concise (not rambling)?

Return JSON only:
{
  "score": number (1-5 overall),
  "strength": "one thing they did well (10 words max)",
  "weakness": "one thing to improve (10 words max)",
  "suggestion": "how to rephrase or what to try instead (15 words max)",
  "dimensions": { "discovery": 1-5, "objectionHandling": 1-5, "rapport": 1-5, "valueCommunication": 1-5, "clarity": 1-5 }
}`;

  const conversationPrompt = `Conversation so far:
${recentHistory || "(conversation just started)"}

Evaluate the salesperson's last message and return JSON feedback.`;

  try {
    const model = getGroqModel();
    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(conversationPrompt),
    ]);

    const text = response.content.toString().trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const feedback = JSON.parse(jsonMatch[0]);
      return NextResponse.json({ feedback });
    }

    return NextResponse.json({
      feedback: {
        score: 3,
        strength: "Kept the conversation moving",
        weakness: "Could ask more discovery questions",
        suggestion: "Try asking open-ended questions about their pain points",
        dimensions: { discovery: 3, objectionHandling: 3, rapport: 3, valueCommunication: 3, clarity: 4 },
      },
    });
  } catch {
    return NextResponse.json({
      feedback: {
        score: 3,
        strength: "Message was clear",
        weakness: "Could probe deeper",
        suggestion: "Ask a follow-up question to uncover more needs",
        dimensions: { discovery: 3, objectionHandling: 3, rapport: 3, valueCommunication: 3, clarity: 4 },
      },
    });
  }
}
