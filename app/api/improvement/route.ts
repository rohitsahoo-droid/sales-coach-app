import { NextRequest, NextResponse } from "next/server";
import { getGroqModel } from "@/lib/ai/groq";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

type TranscriptPayload = { speaker: string; speakerName: string; text: string };

const COACHING_CATEGORIES = [
  "Discovery", "Rapport", "Objection Handling", "Negotiation",
  "Value Selling", "Closing", "Questioning", "Listening", "Confidence", "Storytelling",
] as const;

function buildFallbackTurnCoaching(transcript: TranscriptPayload[]) {
  const repTurns = transcript.filter((l) => l.speaker === "rep");
  const turnCoaching = repTurns.map((turn, index) => {
    const text = turn.text.trim();
    const isQuestion = text.endsWith("?");
    const isOpenQuestion = /^(what|how|why|tell me|describe|walk me|explain)/i.test(text);
    const acknowledges = /understand|hear you|makes sense|fair point|appreciate/i.test(text);
    const hasValue = /save|improve|reduce|increase|roi|outcome|result|help/i.test(text);
    const isLong = text.split(/\s+/).length > 35;
    const hasObjection = /\b(but|however|actually)\b/i.test(text) && text.length > 20;
    const isShort = text.split(/\s+/).length < 6;

    let category: string;
    let strength: string;
    let improvement: string;
    let suggestedResponse: string;
    let whyBetter: string;
    let evidence: string;

    if (isOpenQuestion && !isLong) {
      category = "Discovery";
      strength = "Great open-ended question that invites the prospect to share.";
      improvement = "Follow up on their answer before transitioning to the next topic.";
      suggestedResponse = `${text} And what has been the biggest effect of that on your day-to-day operations?`;
      whyBetter = "Layering a follow-up question deepens discovery and shows active listening.";
      evidence = `Because you asked "${text.substring(0, 60)}" as an open-ended question, the prospect has room to reveal their full situation.`;
    } else if (acknowledges && !isQuestion) {
      category = "Rapport";
      strength = "You validated the prospect's concern, building trust.";
      improvement = "After acknowledging, ask a follow-up to keep them engaged.";
      suggestedResponse = `${text} How does that compare to what you were hoping to see?`;
      whyBetter = "Combining empathy with a discovery question keeps the conversation balanced.";
      evidence = `You said "${text.substring(0, 60)}" which shows empathy, but following with a question would uncover more.`;
    } else if (isLong) {
      category = "Confidence";
      strength = "You had detailed points to share.";
      improvement = "Keep responses to 2-3 sentences. Long answers reduce opportunities to hear their perspective.";
      const shortened = text.split(/[.!?]/).slice(0, 2).join(".") + "?";
      suggestedResponse = shortened.length > 25 ? shortened : "Let me ask — how does that align with your current priorities?";
      whyBetter = "Shorter responses create space for dialogue rather than monologue.";
      evidence = `Your response was ${text.split(/\s+/).length} words. Long replies shift the conversation into monologue.`;
    } else if (hasValue && !isQuestion) {
      category = "Value Selling";
      strength = "You effectively communicated solution value.";
      improvement = "Pair value statements with a discovery question to keep it two-way.";
      suggestedResponse = `${text} How much impact would that kind of improvement have on your team?`;
      whyBetter = "Asking the prospect to quantify value increases buy-in and reveals their priorities.";
      evidence = `You said "${text.substring(0, 60)}" which communicates value, but without a question you miss their reaction.`;
    } else if (hasObjection) {
      category = "Objection Handling";
      strength = "You addressed a potential concern directly.";
      improvement = "Validate before pushing back. Start with 'I understand...' then explore.";
      suggestedResponse = `I understand that perspective. What specifically is driving that concern for your team?`;
      whyBetter = "Validation lowers defensiveness and opens the door for a collaborative discussion.";
      evidence = `Your response "${text.substring(0, 60)}" pushes back without validation. Validating first builds trust.`;
    } else if (isShort) {
      category = "Listening";
      strength = "You kept it brief, inviting the prospect to share more.";
      improvement = "Brief replies are good, but add a follow-up question to deepen the conversation.";
      suggestedResponse = `${text} Can you tell me more about what's behind that?`;
      whyBetter = "Short acknowledgments followed by a question keep the conversation flowing naturally.";
      evidence = `Your reply was only ${text.split(/\s+/).length} words. Adding a follow-up would uncover more context.`;
    } else if (isQuestion) {
      category = "Questioning";
      strength = "You asked a question to engage the prospect.";
      improvement = "Make questions more open-ended to get richer responses.";
      suggestedResponse = text.replace(/^(do|did|does|is|are|were|was|have|has|had|can|could|will|would|should|may|might)/i, "What would you say about");
      whyBetter = "Open-ended questions yield more insight than yes/no questions.";
      evidence = `Your question "${text.substring(0, 60)}" is closed-ended. An open version would reveal more.`;
    } else {
      category = "Discovery";
      strength = "You kept the conversation moving forward.";
      improvement = "Include questions to uncover the prospect's full picture.";
      suggestedResponse = `${text} Could you walk me through how that looks on your end?`;
      whyBetter = "Inviting the prospect to share their experience shifts from pitching to problem-solving.";
      evidence = `You shared "${text.substring(0, 60)}" without a question. Adding a discovery question would deepen the conversation.`;
    }

    return {
      turnIndex: index + 1,
      userText: text,
      aiText: "",
      category,
      strength,
      improvement,
      suggestedResponse,
      whyBetter,
      evidence,
    };
  });

  return {
    turnCoaching,
    overallAdvice: "Your biggest improvement opportunity is to balance your statements with discovery questions. For every value point you make, follow with an open-ended question to keep the prospect engaged.",
    practiceDrills: [
      "Practice the 'statement + question' pattern: share one insight, then ask one question.",
      "Run an objection drill where every answer starts with validation before responding.",
      "Replay the call and rewrite any answer longer than three sentences.",
    ],
  };
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ turnCoaching: [], overallAdvice: "No conversation to analyze.", practiceDrills: [] });
  }

  const { transcript, personaName, scenarioType } = body as {
    transcript: TranscriptPayload[];
    personaName: string;
    scenarioType: string;
  };

  if (!transcript || transcript.length === 0) {
    return NextResponse.json({ turnCoaching: [], overallAdvice: "No conversation to analyze.", practiceDrills: [] });
  }

  const repTurns = transcript
    .filter((l) => l.speaker === "rep")
    .map((l, i) => `Turn ${i + 1}: "${l.text}"`)
    .join("\n");

  const systemPrompt = `You are an expert sales coach analyzing a roleplay conversation in real time.

For EVERY salesperson reply, provide coaching feedback with these exact fields:
1. category - one of: Discovery, Rapport, Objection Handling, Negotiation, Value Selling, Closing, Questioning, Listening, Confidence, Storytelling
2. strength - one specific thing they did well (max 15 words)
3. improvement - one specific thing to improve (max 15 words)
4. suggestedResponse - a complete rewritten response that demonstrates the improvement (natural speech, not robotic)
5. whyBetter - why the rewritten response is more effective (max 20 words)
6. evidence - quote something they actually said and explain why it triggered this coaching (max 25 words)

CRITICAL RULES:
- Every suggestion MUST reference something the salesperson actually said. No generic advice.
- The improvedResponse must sound like natural human speech, not a script or textbook.
- Vary your coaching categories — don't repeat the same category for every turn.
- If they did something well (e.g. asked a great question), acknowledge it genuinely before improving.
- If the transcript has limited data, still provide the best possible coaching based on what's there.

Return JSON only in this exact format:
{
  "turnCoaching": [
    {
      "turnIndex": number,
      "userText": "original text",
      "aiText": "",
      "category": "category name",
      "strength": "one strength",
      "improvement": "one improvement",
      "suggestedResponse": "rewritten response",
      "whyBetter": "explanation",
      "evidence": "transcript evidence"
    }
  ],
  "overallAdvice": "2-3 sentence summary of biggest improvement opportunity",
  "practiceDrills": ["drill 1", "drill 2", "drill 3"]
}`;

  const conversationPrompt = `Roleplay type: ${scenarioType}
Prospect name: ${personaName}

Salesperson's replies:
${repTurns || "(no replies yet)"}

Analyze each reply and provide evidence-based coaching feedback in JSON format.`;

  try {
    const model = getGroqModel();
    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(conversationPrompt),
    ]);

    const text = response.content.toString().trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      const parsedCoaching = Array.isArray(data.turnCoaching) ? data.turnCoaching : [];
      return NextResponse.json({
        turnCoaching: parsedCoaching.map((c: Record<string, unknown>) => ({
          aiText: "",
          ...c,
        })),
        overallAdvice: data.overallAdvice || "Review each reply for specific coaching opportunities.",
        practiceDrills: data.practiceDrills || [],
      });
    }

    return NextResponse.json(buildFallbackTurnCoaching(transcript));
  } catch {
    return NextResponse.json(buildFallbackTurnCoaching(transcript));
  }
}
