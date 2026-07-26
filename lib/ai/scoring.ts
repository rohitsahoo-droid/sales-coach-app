import type {
  CoachingReport, ConversationTimelineStage, ConversationIntelligence,
  Session, TranscriptLine, TurnCoaching,
} from "@/types";
import { gradeFromScore } from "@/lib/utils";

const FILLER_WORDS_REGEX = /\b(um|uh|like|you know|actually|basically|honestly|literally|sort of|kind of)\b/gi;
const QUESTION_REGEX = /\?/;
const OPEN_QUESTION_REGEX = /^(what|how|why|tell me|describe|walk me|explain|help me understand)/i;
const CLOSED_QUESTION_REGEX = /^(do|did|does|is|are|were|was|have|has|had|can|could|will|would|should|may|might)/i;
const ACKNOWLEDGMENT_REGEX = /understand|hear you|makes sense|fair point|appreciate|i see why|valid point|got it|i hear you|that makes sense|i can see that/i;
const EMPATHY_REGEX = /i understand|i hear you|that sounds|must be|i can imagine|i appreciate|i can see why|that must be|i know how/i;
const PAIN_PROBING_REGEX = /pain|challenge|problem|frustrat|difficult|struggle|issue|tough|hardest|bottleneck|headache/i;
const VALUE_REGEX = /\b(solve|improve|increase|reduce|save|help|benefit|result|outcome|value|roi|efficient|streamline|automate|optimize|accelerate|scale)\b/i;
const QUANTIFIED_REGEX = /\d+%|\d+x|\$\d+|percent|percentage|times faster|times more|fold|reduction of/i;
const FOLLOW_UP_REGEX = /tell me more|can you elaborate|what happened|how did that|why is that|can you explain|go on|in what way|specifically|for example/i;
const GREETING_REGEX = /^(hi|hello|hey|good morning|good afternoon|good evening|nice to meet|thanks for)/i;
const CLOSING_CTA_REGEX = /(next step|schedule|follow.?up|send over|move forward|proposal|demo|meeting|call next week|get back to you|send you|set up|book a|reserve|calendar)/i;
const MEETING_REGEX = /(meeting|call|zoom|schedule|book|calendar|next week|tomorrow)/i;
const NEXT_STEP_ACTION_REGEX = /i('ll| will) (send|email|follow|schedule|arrange|get back|prepare|set up|book)/i;

function repLinesFrom(session: Session): TranscriptLine[] {
  return session.transcript.filter((l) => l.speaker === "rep");
}

function prospectLinesFrom(session: Session): TranscriptLine[] {
  return session.transcript.filter((l) => l.speaker === "prospect");
}

// ── Discovery Depth ──────────────────────────────────────────────────────
function calculateDiscoveryScore(repLines: TranscriptLine[]): { score: number; evidence: string } {
  const total = repLines.length;
  if (total === 0) return { score: 30, evidence: "No rep replies to evaluate for discovery." };

  const questions = repLines.filter((l) => QUESTION_REGEX.test(l.text));
  const questionCount = questions.length;
  const openQuestions = questions.filter((l) => OPEN_QUESTION_REGEX.test(l.text.trim())).length;
  const closedQuestions = questions.filter((l) => CLOSED_QUESTION_REGEX.test(l.text.trim())).length;
  const painProbing = repLines.filter((l) => PAIN_PROBING_REGEX.test(l.text)).length;
  const followUps = repLines.filter((l) => FOLLOW_UP_REGEX.test(l.text)).length;
  const qualifying = repLines.filter((l) =>
    /budget|timeline|authority|decision.*maker|evaluation process|criteria|who.*else|stakeholder/i.test(l.text)
  ).length;

  let score = 10;
  score += Math.min(questionCount * 7, 28);
  score += Math.min(openQuestions * 5, 20);
  score += Math.min(painProbing * 8, 20);
  score += Math.min(followUps * 6, 12);
  score += Math.min(qualifying * 8, 10);

  if (openQuestions > closedQuestions) score += 10;
  if (questionCount >= 3 && painProbing >= 2) score += 10;

  const evidence = `${questionCount} questions (${openQuestions} open, ${closedQuestions} closed), ${painProbing} pain-probing, ${followUps} follow-ups, ${qualifying} qualifying.`;
  return { score: Math.min(100, Math.max(0, score)), evidence };
}

// ── Objection Handling ───────────────────────────────────────────────────
function calculateObjectionScore(session: Session): { score: number; evidence: string } {
  const repLines = repLinesFrom(session);
  const objectionLines = session.transcript.filter((l) => l.tags?.includes("objection"));
  const objectionsRaised = objectionLines.length;

  if (objectionsRaised === 0) {
    return { score: 70, evidence: "No objections raised — baseline score. Could not assess handling." };
  }

  const acknowledges = repLines.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text)).length;
  const explores = repLines.filter((l) => FOLLOW_UP_REGEX.test(l.text) && l.text.length > 20).length;
  const responds = repLines.filter((l) => VALUE_REGEX.test(l.text) && l.text.length > 15).length;
  const confirms = repLines.filter((l) =>
    /does that answer|did that address|does that help|does that make sense|are we on the same page/i.test(l.text)
  ).length;

  const handledRatio = Math.min(acknowledges / Math.max(1, objectionsRaised), 1);
  let score = Math.round(handledRatio * 40);
  score += Math.min(explores * 10, 25);
  score += Math.min(responds * 8, 20);
  score += Math.min(confirms * 10, 15);

  return {
    score: Math.min(100, Math.max(0, score)),
    evidence: `${objectionsRaised} objection(s) raised, ${acknowledges} acknowledged, ${explores} explored, ${responds} responded, ${confirms} confirmed.`,
  };
}

// ── Rapport ──────────────────────────────────────────────────────────────
function calculateRapportScore(session: Session): { score: number; evidence: string } {
  const repLines = repLinesFrom(session);
  const prospectLines = prospectLinesFrom(session);
  if (repLines.length === 0) return { score: 50, evidence: "No rep replies to evaluate for rapport." };

  const repWords = repLines.reduce((s, l) => s + l.text.split(/\s+/).length, 0);
  const prospectWords = prospectLines.reduce((s, l) => s + l.text.split(/\s+/).length, 0);
  const total = repWords + prospectWords;
  const talkPercent = total > 0 ? Math.round((repWords / total) * 100) : 50;

  const greeting = repLines[0]?.text ? GREETING_REGEX.test(repLines[0].text) ? 1 : 0 : 0;
  const empathy = repLines.filter((l) => EMPATHY_REGEX.test(l.text)).length;
  const acknowledgments = repLines.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text)).length;
  const naturalLanguage = repLines.filter((l) =>
    /that's fair|i take your point|you raise a good point|fair enough|i hear that|i get that/i.test(l.text)
  ).length;
  const personalisation = repLines.filter((l) =>
    /you mentioned|as you said|you brought up|earlier you|for your team|for your business|in your industry/i.test(l.text)
  ).length;

  let score = 30;
  if (greeting) score += 10;
  if (talkPercent >= 35 && talkPercent <= 55) score += 20;
  else if (talkPercent >= 30 && talkPercent <= 60) score += 10;
  else if (talkPercent > 65) score -= 10;
  score += Math.min(empathy * 10, 20);
  score += Math.min(naturalLanguage * 6, 12);
  score += Math.min(personalisation * 8, 16);

  return {
    score: Math.min(100, Math.max(0, score)),
    evidence: `Greeting: ${greeting ? "yes" : "no"}, talk ${talkPercent}%, ${empathy} empathy, ${acknowledgments} acknowledgments, ${personalisation} personalised references.`,
  };
}

// ── Closing ──────────────────────────────────────────────────────────────
function calculateClosingScore(repLines: TranscriptLine[]): { score: number; evidence: string } {
  if (repLines.length === 0) return { score: 30, evidence: "No rep replies to evaluate for closing." };

  const lastReply = repLines[repLines.length - 1]?.text ?? "";
  const allText = repLines.map((l) => l.text).join(" ");

  const hasCTA = CLOSING_CTA_REGEX.test(lastReply);
  const hasMeeting = MEETING_REGEX.test(lastReply);
  const hasEmailRequest = /email|send.*information|brochure|details/i.test(lastReply);
  const hasNextStep = NEXT_STEP_ACTION_REGEX.test(lastReply);
  const hasTimeCommitment = /tomorrow|next week|this week|specific|concrete date|calendar|schedule/i.test(lastReply);
  const hasThanks = /\b(thanks|thank you|appreciate)\b/i.test(lastReply);

  let score = 20;
  if (hasCTA) score += 20;
  if (hasMeeting) score += 15;
  if (hasEmailRequest) score += 10;
  if (hasNextStep) score += 15;
  if (hasTimeCommitment) score += 10;
  if (hasThanks && (hasCTA || hasNextStep)) score += 10;

  const evidence = hasCTA
    ? `Closing action detected: "${lastReply.slice(0, 100)}..."`
    : "No clear closing action or next step detected in the final message.";

  return { score: Math.min(100, Math.max(0, score)), evidence };
}

// ── Value Communication ─────────────────────────────────────────────────
function calculateValueScore(repLines: TranscriptLine[]): { score: number; evidence: string } {
  if (repLines.length === 0) return { score: 30, evidence: "No rep replies to evaluate for value communication." };

  const valueMentions = repLines.reduce((s, l) => s + (l.text.match(VALUE_REGEX)?.length ?? 0), 0);
  const quantified = repLines.filter((l) => QUANTIFIED_REGEX.test(l.text)).length;
  const benefitStatements = repLines.filter((l) =>
    /help you|solve your|improve your|reduce your|save you|benefit you|for your team|for your business|what that means|the result is|the outcome/i.test(l.text)
  ).length;
  const outcomeFocused = repLines.filter((l) =>
    /result|outcome|impact|value|worth|benefit|gain|advantage/i.test(l.text)
  ).length;
  const examples = repLines.filter((l) =>
    /for example|for instance|like|such as|customer.*like|similar|case study/i.test(l.text)
  ).length;

  let score = 20;
  score += Math.min(valueMentions * 5, 20);
  score += Math.min(quantified * 12, 24);
  score += Math.min(benefitStatements * 8, 20);
  score += Math.min(outcomeFocused * 6, 12);
  score += Math.min(examples * 6, 12);

  return {
    score: Math.min(100, Math.max(0, score)),
    evidence: `${valueMentions} value words, ${quantified} quantified claims, ${benefitStatements} benefit statements, ${examples} examples.`,
  };
}

// ── Conversation Timeline Stages ────────────────────────────────────────
function buildConversationTimeline(session: Session): ConversationTimelineStage[] {
  const repLines = repLinesFrom(session);
  const totalLines = session.transcript.length;
  if (totalLines === 0) {
    return [
      { stage: "Opening", score: 0, durationSec: 0, strength: "No conversation recorded.", weakness: "N/A" },
      { stage: "Discovery", score: 0, durationSec: 0, strength: "N/A", weakness: "N/A" },
      { stage: "Objection Handling", score: 0, durationSec: 0, strength: "N/A", weakness: "N/A" },
      { stage: "Value Communication", score: 0, durationSec: 0, strength: "N/A", weakness: "N/A" },
      { stage: "Closing", score: 0, durationSec: 0, strength: "N/A", weakness: "N/A" },
    ];
  }

  const third = Math.max(1, Math.floor(totalLines / 5));
  const openingLines = session.transcript.slice(0, third);
  const discoveryLines = session.transcript.slice(third, third * 2);
  const objectionLines = session.transcript.slice(third * 2, third * 3);
  const valueLines = session.transcript.slice(third * 3, third * 4);
  const closingLines = session.transcript.slice(third * 4);

  function scoreFor(lines: TranscriptLine[], label: string, rep: TranscriptLine[]): { score: number; strength: string; weakness: string } {
    const repInStage = rep.filter((r) => lines.some((l) => l.id === r.id));
    if (repInStage.length === 0) return { score: 50, strength: `Limited data for ${label}.`, weakness: `More practice needed in ${label}.` };
    const questions = repInStage.filter((l) => QUESTION_REGEX.test(l.text)).length;
    const valueWords = repInStage.reduce((s, l) => s + (l.text.match(VALUE_REGEX)?.length ?? 0), 0);
    const acknowledges = repInStage.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text)).length;
    const hasCTA = repInStage.some((l) => CLOSING_CTA_REGEX.test(l.text));
    const base = 50 + questions * 8 + valueWords * 5 + acknowledges * 5;
    if (hasCTA) base + 15;

    let strength: string;
    let weakness: string;

    switch (label) {
      case "Opening":
        strength = repInStage[0] && GREETING_REGEX.test(repInStage[0].text) ? "Strong opening with proper greeting." : "Adequate opening.";
        weakness = repInStage.length > 2 ? "Opening phase could be more concise." : "Brief opening — ensure you introduce yourself and the purpose.";
        break;
      case "Discovery":
        strength = questions >= 2 ? `Asked ${questions} discovery questions.` : "Some discovery attempted.";
        weakness = questions < 2 ? "Too few discovery questions asked." : "Could probe deeper into stated pain points.";
        break;
      case "Objection Handling":
        strength = acknowledges > 0 ? "Acknowledged prospect concerns." : "No objections addressed in this stage.";
        weakness = acknowledges === 0 ? "Missed opportunity to validate concerns." : "Could explore objections more thoroughly.";
        break;
      case "Value Communication":
        strength = valueWords >= 3 ? "Effectively communicated solution value." : "Value messaging present.";
        weakness = valueWords < 3 ? "Limited value language — use more outcome-focused framing." : "Could quantify the impact more specifically.";
        break;
      case "Closing":
        strength = hasCTA ? "Included a clear next step or call to action." : "No closing action detected.";
        weakness = hasCTA ? "Closing could include more specific timing." : "Missing a closing action — always end with a next step.";
        break;
      default:
        strength = "Engaged throughout the stage.";
        weakness = "Opportunity for deeper engagement.";
    }

    return { score: Math.min(100, Math.max(0, base)), strength, weakness };
  }

  const opening = scoreFor(openingLines, "Opening", repLines);
  const discovery = scoreFor(discoveryLines, "Discovery", repLines);
  const objection = scoreFor(objectionLines, "Objection Handling", repLines);
  const value = scoreFor(valueLines, "Value Communication", repLines);
  const closing = scoreFor(closingLines, "Closing", repLines);

  const totalDur = session.durationSec;
  return [
    { stage: "Opening", score: opening.score, durationSec: Math.round(totalDur * 0.15), strength: opening.strength, weakness: opening.weakness },
    { stage: "Discovery", score: discovery.score, durationSec: Math.round(totalDur * 0.25), strength: discovery.strength, weakness: discovery.weakness },
    { stage: "Objection Handling", score: objection.score, durationSec: Math.round(totalDur * 0.2), strength: objection.strength, weakness: objection.weakness },
    { stage: "Value Communication", score: value.score, durationSec: Math.round(totalDur * 0.2), strength: value.strength, weakness: value.weakness },
    { stage: "Closing", score: closing.score, durationSec: Math.round(totalDur * 0.2), strength: closing.strength, weakness: closing.weakness },
  ];
}

// ── Conversation Intelligence ──────────────────────────────────────────
function buildIntelligence(session: Session): ConversationIntelligence {
  const allText = session.transcript.map((l) => l.text).join(" ");
  const lower = allText.toLowerCase();

  const painKeywords = ["pain point", "challenge", "problem", "frustrat", "difficult", "struggle", "issue", "tough", "bottleneck", "headache", "inefficient", "waste"];
  const buyingKeywords = ["tell me more", "how does it work", "what's next", "walk me through", "let's talk", "interested", "sounds good", "let's do it", "next steps", "pricing"];
  const objectionKeywords = ["too expensive", "budget", "not a priority", "competitor", "not interested", "burned", "switching", "don't think", "not sure", "can't afford", "no budget", "happy with current"];
  const competitorKeywords = ["competitor", "other solution", "alternative", "compared to", "switching from", "currently use", "evaluating other", "looking at other"];
  const budgetKeywords = ["budget", "cost", "price", "pricing", "expensive", "afford", "roi", "investment", "spend", "spending"];
  const timelineKeywords = ["timeline", "when", "by when", "quarter", "month", "deadline", "priority", "roadmap"];
  const positiveKeywords = ["great", "good", "excellent", "perfect", "helpful", "valuable", "interested", "impressive", "useful", "makes sense", "sounds good"];
  const negativeKeywords = ["not sure", "hesitant", "concerned", "worried", "skeptical", "not convinced", "doubt", "not interested", "waste of time", "expensive"];

  function extractMatches(keywords: string[]): string[] {
    const matches = new Set<string>();
    for (const kw of keywords) {
      const regex = new RegExp(`.{0,40}${kw}.{0,40}`, "gi");
      let m;
      while ((m = regex.exec(lower)) !== null) {
        matches.add(m[0].trim());
      }
    }
    return Array.from(matches).slice(0, 5);
  }

  const decisionMaker = /decision.*maker|i decide|final say|i sign|i approve|reporting to|budget authority/i.test(lower);

  let urgencyLevel: "low" | "medium" | "high" = "medium";
  if (/urgent|asap|immediately|soon|this quarter|need.*now|critical|priority/i.test(lower)) urgencyLevel = "high";
  else if (/someday|eventually|not a priority|maybe later|next year/i.test(lower)) urgencyLevel = "low";

  return {
    painPoints: extractMatches(painKeywords),
    buyingSignals: extractMatches(buyingKeywords),
    objections: extractMatches(objectionKeywords),
    decisionMaker,
    competitorMentions: extractMatches(competitorKeywords),
    budgetMentions: extractMatches(budgetKeywords),
    timeline: extractMatches(timelineKeywords)[0] || null,
    urgency: urgencyLevel,
    positiveSignals: extractMatches(positiveKeywords),
    negativeSignals: extractMatches(negativeKeywords),
  };
}

// ── Turn Coaching (built from heuristic analysis) ──────────────────────
function buildTurnCoaching(session: Session): TurnCoaching[] {
  const repLines = repLinesFrom(session);
  return repLines.map((line, i) => {
    const text = line.text.trim();
    const isQuestion = QUESTION_REGEX.test(text);
    const isOpenQuestion = OPEN_QUESTION_REGEX.test(text);
    const isLong = text.split(/\s+/).length > 35;
    const acknowledges = ACKNOWLEDGMENT_REGEX.test(text);
    const hasValue = VALUE_REGEX.test(text);
    const hasEmpathy = EMPATHY_REGEX.test(text);
    const hasCTA = CLOSING_CTA_REGEX.test(text);
    const hasObjection = /\b(but|however|actually)\b/i.test(text) && text.length > 15;
    const isShort = text.split(/\s+/).length < 5;

    let category: string;
    let strength: string;
    let improvement: string;
    let suggestedResponse: string;
    let whyBetter: string;

    if (isOpenQuestion && !isLong) {
      category = "Discovery";
      strength = "Great open-ended question that encourages dialogue.";
      improvement = "Follow up on their answer before moving to the next topic.";
      suggestedResponse = `${text} And what has been the biggest impact of that on your team?`;
      whyBetter = "Layering a follow-up question on their answer deepens discovery and shows active listening.";
    } else if (isQuestion && acknowledges) {
      category = "Discovery";
      strength = "Good question combined with acknowledgment of their situation.";
      improvement = "Probe deeper into the pain before offering solutions.";
      suggestedResponse = `${text} And how long has that been a challenge for your team?`;
      whyBetter = "Asking about duration helps quantify the urgency and impact of the problem.";
    } else if (acknowledges && !isQuestion) {
      category = "Rapport";
      strength = "You acknowledged their concern, which builds trust.";
      improvement = "After acknowledging, ask a follow-up to keep them engaged.";
      suggestedResponse = `${text} How does that compare to what you were hoping to achieve?`;
      whyBetter = "Combining empathy with a discovery question keeps the conversation balanced.";
    } else if (isLong) {
      category = "Confidence";
      strength = "You had valuable points to share.";
      improvement = "Keep responses to 2-3 sentences. Long answers reduce your chance to hear their perspective.";
      const shortened = text.split(/[.!?]/).slice(0, 2).join(".") + "?";
      suggestedResponse = shortened.length > 20 ? shortened : "Let me ask — how does that align with what you're experiencing?";
      whyBetter = "Shorter responses create space for the prospect to share their perspective.";
    } else if (hasValue && !isQuestion) {
      category = "Value Selling";
      strength = "You communicated the value of your solution.";
      improvement = "Pair value statements with a discovery question to keep it two-way.";
      suggestedResponse = `${text} In your view, how much impact would that kind of improvement have?`;
      whyBetter = "Asking the prospect to quantify value increases buy-in and reveals priorities.";
    } else if (hasObjection) {
      category = "Objection Handling";
      strength = "You addressed a potential concern directly.";
      improvement = "Validate the objection first before presenting your counterpoint.";
      suggestedResponse = `I understand that concern. Many of our customers felt the same way initially. In your case, what specifically feels like the biggest hurdle?`;
      whyBetter = "Validation lowers defensiveness and opens the door for a collaborative discussion.";
    } else if (isShort) {
      category = "Listening";
      strength = "You kept it brief, which invites the prospect to talk more.";
      improvement = "Brief replies are good, but add a follow-up question to uncover more.";
      suggestedResponse = `${text} Can you tell me more about what's driving that?`;
      whyBetter = "Short acknowledgments followed by a question keep the conversation flowing naturally.";
    } else if (hasCTA) {
      category = "Closing";
      strength = "You moved toward a concrete next step.";
      improvement = "Make the next step specific and time-bound to increase follow-through.";
      suggestedResponse = `${text} How does next Tuesday at 2 PM look for a quick follow-up?`;
      whyBetter = "Specific timing increases commitment and shows professionalism.";
    } else if (hasEmpathy) {
      category = "Rapport";
      strength = "You showed empathy, which strengthens the relationship.";
      improvement = "Follow empathy with a question to understand the situation deeper.";
      suggestedResponse = `${text} What has been the hardest part of dealing with this?`;
      whyBetter = "Empathy followed by a discovery question builds trust while uncovering needs.";
    } else {
      category = "Questioning";
      strength = "You kept the conversation moving forward.";
      improvement = "Include more open-ended questions to uncover the prospect's full picture.";
      suggestedResponse = `${text} Could you walk me through how that impacts your day-to-day operations?`;
      whyBetter = "Open questions shift the conversation from monologue to dialogue.";
    }

    return {
      turnIndex: i + 1,
      userText: text,
      aiText: "",
      category: category as any,
      strength,
      improvement,
      suggestedResponse,
      whyBetter,
    };
  });
}

// ── Insights ────────────────────────────────────────────────────────────
function buildInsights(session: Session, scores: Record<string, number>): string[] {
  const repLines = repLinesFrom(session);
  const insights: string[] = [];
  const questions = repLines.filter((l) => QUESTION_REGEX.test(l.text));
  const openQuestions = questions.filter((l) => OPEN_QUESTION_REGEX.test(l.text.trim()));
  const objections = session.transcript.filter((l) => l.tags?.includes("objection"));
  const values = repLines.filter((l) => VALUE_REGEX.test(l.text));
  const ctas = repLines.filter((l) => CLOSING_CTA_REGEX.test(l.text));
  const acknowledgments = repLines.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text));

  if (questions.length < 3) {
    insights.push(`You asked only ${questions.length} discovery question${questions.length === 1 ? "" : "s"} before presenting your solution. Prospects reveal pain when given room to talk — aim for 5+ questions.`);
  } else {
    const openRatio = openQuestions.length / questions.length;
    if (openRatio < 0.4) {
      insights.push(`Most of your ${questions.length} questions were closed-ended. Open-ended questions (how, what, why) uncover deeper needs.`);
    } else {
      insights.push(`Good balance of ${openQuestions.length} open-ended questions out of ${questions.length} total — keeps the prospect engaged.`);
    }
  }

  if (objections.length > 0) {
    const handled = acknowledgments.filter((a) =>
      objections.some((o) => Math.abs(a.timestampSec - o.timestampSec) < 60)
    ).length;
    if (handled < objections.length) {
      insights.push(`The prospect raised ${objections.length} objection${objections.length > 1 ? "s" : ""}, but you acknowledged only ${handled}. Always validate before responding.`);
    } else {
      insights.push(`You acknowledged all ${objections.length} objection${objections.length > 1 ? "s" : ""} effectively before responding.`);
    }
  } else {
    insights.push("No objections were raised, which may mean the prospect wasn't fully engaged or you didn't push deep enough.");
  }

  if (values.length < 3) {
    insights.push(`Your value proposition used outcome language ${values.length} time${values.length === 1 ? "" : "s"}. Quantify business impact with specific metrics to strengthen credibility.`);
  } else {
    const quantified = repLines.filter((l) => /\d+%|\$\d+|percent/i.test(l.text)).length;
    if (quantified < 2) {
      insights.push(`You mentioned value ${values.length} times but only quantified impact ${quantified} time${quantified === 1 ? "" : "s"}. Use numbers to make value tangible.`);
    } else {
      insights.push(`Strong value communication with ${values.length} value statements and ${quantified} quantified claims.`);
    }
  }

  if (ctas.length === 0) {
    insights.push("Your conversation lacked a clear closing action. Always end with a specific next step to move the deal forward.");
  } else {
    const hasTimeBound = ctas.some((c) => /tomorrow|next week|tuesday|wednesday|thursday|friday/i.test(c.text));
    const note = hasTimeBound ? " with a specific time reference" : " — try adding a specific time to increase commitment";
    insights.push(`You included ${ctas.length} closing action${ctas.length > 1 ? "s" : ""}${note}.`);
  }

  return insights.slice(0, 5);
}

// ── Recommended Next Steps ─────────────────────────────────────────────
function buildRecommendations(scores: Record<string, number>, repLines: TranscriptLine[]): string[] {
  const steps: string[] = [];

  if (scores.discovery < 65) {
    steps.push("Practice deeper discovery questioning. Focus on open-ended questions and pain-probing before presenting any solution.");
  } else {
    steps.push("Your discovery is solid. Challenge yourself with a harder difficulty tier to refine advanced questioning.");
  }

  if (scores.objection < 65) {
    steps.push("Run an objection handling drill. Practice acknowledging, exploring, and responding to common objections before pitching.");
  } else {
    steps.push("Objection handling is a strength. Try a negotiation scenario to test more complex stakeholder dynamics.");
  }

  if (scores.rapport < 65) {
    steps.push("Improve empathy before transitioning. Practice 'acknowledge-first' responses in every conversation.");
  } else {
    steps.push("Good rapport throughout. Focus on maintaining it during objection-heavy moments.");
  }

  if (scores.closing < 65) {
    steps.push("Practice assumptive closes. End every practice call with a specific, time-bound next step.");
  } else {
    steps.push("Closing is effective. Work on lay in value earlier to make the close more natural.");
  }

  return steps;
}

// ── Summary ─────────────────────────────────────────────────────────────
function buildSummary(session: Session, scores: Record<string, number>, intelligence: ConversationIntelligence): CoachingReport["summary"] {
  const repLines = repLinesFrom(session);
  const prospectLines = prospectLinesFrom(session);
  const questions = repLines.filter((l) => QUESTION_REGEX.test(l.text)).length;
  const objections = session.transcript.filter((l) => l.tags?.includes("objection"));
  const ctas = repLines.filter((l) => CLOSING_CTA_REGEX.test(l.text));
  const buyingSignals = session.transcript.filter((l) => l.tags?.includes("buying-signal"));

  const conversationSummary = `In this ${session.scenario.roleplayType.replace("-", " ")} with ${session.persona.name}, you asked ${questions} discovery questions and handled ${objections.length} objection(s). ${ctas.length > 0 ? "A closing action was established." : "The call lacked a clear closing action."} ${buyingSignals.length > 0 ? buyingSignals.length + " buying signal(s) detected." : ""}`;

  let sentiment = "Neutral";
  const posCount = session.timeline.filter((e) => e.sentiment === "positive").length;
  const negCount = session.timeline.filter((e) => e.sentiment === "negative").length;
  if (posCount > negCount * 2) sentiment = "Positive";
  else if (negCount > posCount) sentiment = "Negative";

  let stage = "Discovery";
  if (ctas.length > 0) stage = "Closing";
  else if (repLines.some((l) => /demo|proposal|quote|pricing/i.test(l.text))) stage = "Value Proposition";
  else if (questions >= 3) stage = "Discovery";

  let likelihood = "Moderate";
  if (ctas.length > 0 && scores.closing >= 70) likelihood = "High";
  else if (objections.length > 2) likelihood = "Low";

  return {
    conversationSummary,
    strengths: [
      questions >= 3 ? `Asked ${questions} questions to uncover needs.` : "Kept the conversation moving.",
      scores.rapport >= 65 ? "Built good rapport with the prospect." : "Maintained professional tone throughout.",
    ],
    weaknesses: [
      scores.discovery < 65 ? "Discovery phase could be deeper — ask more open-ended questions." : "Opportunity to quantify value earlier.",
      ctas.length === 0 ? "No clear closing action was established." : "Closing could include a more specific time commitment.",
    ],
    missedOpportunities: [
      buyingSignals.length > 0 && repLines.filter((l) => FOLLOW_UP_REGEX.test(l.text)).length < buyingSignals.length
        ? `${buyingSignals.length} buying signal(s) detected but not fully explored.`
        : "Good job following up on prospect signals.",
      objections.length > 0 && repLines.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text)).length < objections.length
        ? `${objections.length - repLines.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text)).length} objection(s) went unacknowledged.`
        : "Objections were well handled.",
    ],
    buyingSignals: intelligence.buyingSignals,
    objectionsRaised: intelligence.objections,
    customerSentiment: sentiment,
    salesStageReached: stage,
    likelihoodOfMeetingBooking: likelihood,
    overallCoachingSummary: `Overall score: ${Math.round((scores.discovery + scores.objection + scores.rapport + scores.closing + scores.value) / 5)}%. ${scores.discovery < 65 ? "Focus on deeper discovery." : scores.closing < 65 ? "Work on closing with specific next steps." : "Solid performance — refine advanced techniques."}`,
  };
}

// ── Delivery Metrics ───────────────────────────────────────────────────
function buildDeliveryMetrics(session: Session, repLines: TranscriptLine[], prospectLines: TranscriptLine[]) {
  const repWords = repLines.reduce((s, l) => s + l.text.split(/\s+/).length, 0);
  const prospectWords = prospectLines.reduce((s, l) => s + l.text.split(/\s+/).length, 0);
  const total = repWords + prospectWords;
  const talkListenRatio = total > 0 ? Math.round((repWords / total) * 100) : 50;

  const repTalkPercent = talkListenRatio;
  const prospectTalkPercent = 100 - talkListenRatio;

  let longestMonologue = 0;
  repLines.forEach((l) => {
    const wc = l.text.split(/\s+/).length;
    if (wc > longestMonologue) longestMonologue = wc;
  });

  const questions = repLines.filter((l) => QUESTION_REGEX.test(l.text));
  const openQuestions = questions.filter((l) => OPEN_QUESTION_REGEX.test(l.text.trim()));
  const closedQuestions = questions.filter((l) => CLOSED_QUESTION_REGEX.test(l.text.trim()));

  const interruptions = repLines.filter((l) =>
    /^(but|however|actually|well|look|listen|no|hold on|wait)/i.test(l.text)
  ).length;

  const avgRespLen = repLines.length > 0
    ? Math.round(repWords / repLines.length)
    : 0;

  const fillerWordCount = repLines.reduce((n, l) => n + (l.text.match(FILLER_WORDS_REGEX)?.length ?? 0), 0);

  const repTalkMinutes = Math.max(0.25, (session.durationSec / 60) * Math.max(0.35, talkListenRatio / 100));
  const wpm = repWords > 0 ? Math.round(repWords / repTalkMinutes) : 0;

  const empathyStatements = repLines.filter((l) => EMPATHY_REGEX.test(l.text)).length;
  const acknowledgements = repLines.filter((l) => ACKNOWLEDGMENT_REGEX.test(l.text)).length;

  const nextStepMentioned = repLines.some((l) => CLOSING_CTA_REGEX.test(l.text));
  const ctaGiven = repLines.some((l) => NEXT_STEP_ACTION_REGEX.test(l.text));

  return {
    talkListenRatio,
    repTalkPercent,
    prospectTalkPercent,
    longestMonologue,
    questionsAsked: questions.length,
    openQuestions: openQuestions.length,
    closedQuestions: closedQuestions.length,
    interruptions,
    averageResponseLength: avgRespLen,
    speakingPace: wpm,
    fillerWordCount,
    empathyStatements,
    acknowledgements,
    nextStepMentioned,
    ctaGiven,
  };
}

// ── Master Builder ──────────────────────────────────────────────────────
export function buildCoachingReport(session: Session): CoachingReport {
  const repLines = repLinesFrom(session);
  const prospectLines = prospectLinesFrom(session);

  const discoveryScore = calculateDiscoveryScore(repLines);
  const objectionScore = calculateObjectionScore(session);
  const rapportScore = calculateRapportScore(session);
  const closingScore = calculateClosingScore(repLines);
  const valueScore = calculateValueScore(repLines);

  const scores = {
    discovery: discoveryScore.score,
    objection: objectionScore.score,
    rapport: rapportScore.score,
    closing: closingScore.score,
    value: valueScore.score,
  };

  const skillBreakdown = [
    { label: "Discovery Depth", score: scores.discovery, evidence: discoveryScore.evidence },
    { label: "Objection Handling", score: scores.objection, evidence: objectionScore.evidence },
    { label: "Rapport Building", score: scores.rapport, evidence: rapportScore.evidence },
    { label: "Closing Effectiveness", score: scores.closing, evidence: closingScore.evidence },
    { label: "Value Communication", score: scores.value, evidence: valueScore.evidence },
  ];

  const overallScore = Math.round(
    skillBreakdown.reduce((sum, m) => sum + m.score, 0) / skillBreakdown.length
  );

  const conversationTimeline = buildConversationTimeline(session);
  const intelligence = buildIntelligence(session);
  const turnCoaching = buildTurnCoaching(session);
  const insights = buildInsights(session, scores);
  const recommendedNextSteps = buildRecommendations(scores, repLines);
  const summary = buildSummary(session, scores, intelligence);
  const delivery = buildDeliveryMetrics(session, repLines, prospectLines);

  const bestLine = repLines.find((l) => ACKNOWLEDGMENT_REGEX.test(l.text) && l.text.split(/\s+/).length < 30)
    ?? repLines.find((l) => VALUE_REGEX.test(l.text))
    ?? repLines[0];

  const worstLine = repLines.find((l) => l.text.split(/\s+/).length > 40)
    ?? repLines.find((l) => !QUESTION_REGEX.test(l.text) && l.text.split(/\s+/).length < 5)
    ?? repLines[repLines.length - 1];

  const winProbability = Math.min(95, Math.max(5,
    overallScore - 8 +
    (closingScore.score >= 70 ? 5 : 0) +
    (objectionScore.score >= 70 ? 4 : 0) +
    (session.persona.urgency >= 70 ? 3 : 0) -
    (delivery.talkListenRatio > 65 ? 8 : 0)
  ));

  return {
    sessionId: session.id,
    overallScore,
    grade: gradeFromScore(overallScore),
    readinessLevel: overallScore >= 85 ? "Ready for live calls" : overallScore >= 65 ? "Ready with a coach nearby" : "Needs more reps",
    winProbability,
    executiveSummary: summary.conversationSummary,
    strengths: summary.strengths,
    weaknesses: summary.weaknesses,
    missedOpportunities: summary.missedOpportunities,
    bestResponse: {
      line: bestLine?.text ?? "",
      note: bestLine && ACKNOWLEDGMENT_REGEX.test(bestLine.text)
        ? "Effectively validated the prospect's concern before responding."
        : bestLine && VALUE_REGEX.test(bestLine.text)
          ? "Connected a solution benefit to the prospect's implicit need."
          : "Clear, concise communication.",
    },
    worstResponse: {
      line: worstLine?.text ?? "",
      note: worstLine && worstLine.text.split(/\s+/).length > 40
        ? "Response ran long — aim for 2-3 sentences."
        : worstLine && !QUESTION_REGEX.test(worstLine.text) && worstLine.text.split(/\s+/).length < 5
          ? "Very short reply missed opportunity to add value or ask a question."
          : "Missed a chance to build on the prospect's last statement.",
    },
    skillBreakdown,
    conversationTimeline,
    turnCoaching,
    intelligence,
    delivery,
    insights,
    recommendedNextSteps,
    summary,
  };
}
