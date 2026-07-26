import type { Session, TranscriptLine, CoachingReport } from "@/types";

export interface CallAnalytics {
  repTalkPercent: number;
  prospectTalkPercent: number;
  longestMonologue: { speakerName: string; durationSec: number; text: string } | null;
  repWpm: number;
  repInterruptions: number;
  prospectInterruptions: number;
  silenceSec: number;
  repOpenQuestions: number;
  repClosedQuestions: number;
  prospectOpenQuestions: number;
  prospectClosedQuestions: number;
  repQuestionRatio: number;
  detectedTopics: { label: string; count: number }[];
  objectionsHandled: number;
  objectionsTotal: number;
  sentimentTrend: { turn: number; sentiment: number; label: string }[];
  energyScore: number;
}

const OPEN_STARTERS = /^(what|how|why|tell me|describe|walk me|explain|could you|would you|can you|tell me about)/i;

const TOPIC_KEYWORDS: { label: string; words: string[] }[] = [
  { label: "Pricing", words: ["price", "pricing", "cost", "expensive", "cheap", "afford", "budget", "dollar", "$", "roi", "investment", "spend"] },
  { label: "Competitors", words: ["competitor", "competition", "alternative", "other vendor", "comparing", "switching from", "currently using"] },
  { label: "Timeline", words: ["timeline", "when", "deadline", "quarter", "month", "next week", "by the end", "asap", "urgent"] },
  { label: "Budget", words: ["budget", "approval", "funding", "allocated", "spending", "expensive", "cost"] },
  { label: "Implementation", words: ["implement", "deploy", "roll out", "integration", "setup", "onboard", "migrate"] },
  { label: "Features", words: ["feature", "functionality", "capability", "integration", "reporting", "dashboard", "analytics"] },
  { label: "Support", words: ["support", "training", "documentation", "customer success", "help", "service"] },
  { label: "ROI", words: ["roi", "outcome", "result", "improvement", "increase", "decrease", "saving", "efficiency"] },
];

const FILLER_WORDS = ["um", "uh", "uhh", "like", "you know", "kind of", "sort of", "actually", "basically", "literally", "right?", "okay?", "so yeah"];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function detectInterruptions(lines: TranscriptLine[]): { rep: number; prospect: number } {
  let rep = 0;
  let prospect = 0;
  for (let i = 1; i < lines.length; i++) {
    const gap = lines[i].timestampSec - (lines[i - 1].timestampSec + 2);
    if (gap < 0 && lines[i].speaker !== lines[i - 1].speaker) {
      if (lines[i].speaker === "rep") rep++;
      else prospect++;
    }
  }
  return { rep, prospect };
}

function computeSilence(lines: TranscriptLine[]): number {
  let total = 0;
  for (let i = 1; i < lines.length; i++) {
    const gap = lines[i].timestampSec - (lines[i - 1].timestampSec + Math.max(2, countWords(lines[i - 1].text) * 0.25));
    if (gap > 1.5) total += gap;
  }
  return Math.round(total);
}

function findLongestMonologue(lines: TranscriptLine[]): { speakerName: string; durationSec: number; text: string } | null {
  if (lines.length === 0) return null;
  let best: { speakerName: string; durationSec: number; text: string } | null = null;
  let currentSpeaker = lines[0].speaker;
  let currentName = lines[0].speakerName;
  let currentStart = lines[0].timestampSec;
  let currentTexts: string[] = [lines[0].text];
  for (let i = 1; i <= lines.length; i++) {
    if (i < lines.length && lines[i].speaker === currentSpeaker) {
      currentTexts.push(lines[i].text);
    } else {
      const endSec = i < lines.length ? lines[i].timestampSec : lines[i - 1].timestampSec + 3;
      const duration = endSec - currentStart;
      const text = currentTexts.join(" ");
      if (!best || duration > best.durationSec) {
        best = { speakerName: currentName, durationSec: duration, text };
      }
      if (i < lines.length) {
        currentSpeaker = lines[i].speaker;
        currentName = lines[i].speakerName;
        currentStart = lines[i].timestampSec;
        currentTexts = [lines[i].text];
      }
    }
  }
  return best;
}

function computeSentimentTrend(lines: TranscriptLine[], timeline: Session["timeline"]): { turn: number; sentiment: number; label: string }[] {
  const trend: { turn: number; sentiment: number; label: string }[] = [];
  const sentimentMap = new Map<string, number>();
  for (const evt of timeline) {
    sentimentMap.set(evt.id, evt.sentiment === "positive" ? 1 : evt.sentiment === "negative" ? -1 : 0);
  }
  let running = 0;
  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.speaker !== "rep") continue;
    count++;
    const tags = line.tags || [];
    let val = 0;
    if (tags.includes("positive") || tags.includes("buying-signal")) val = 1;
    else if (tags.includes("negative") || tags.includes("objection")) val = -1;
    else if (tags.includes("pain-point")) val = -0.5;
    running += val;
    if (count % 2 === 0 || i === lines.length - 1) {
      trend.push({ turn: count, sentiment: running / count, label: running > 0 ? "Positive" : running < 0 ? "Negative" : "Neutral" });
    }
  }
  if (trend.length === 0 && lines.length > 0) {
    trend.push({ turn: 1, sentiment: 0, label: "Neutral" });
  }
  return trend;
}

function computeEnergy(lines: TranscriptLine[], reportDelivery: CoachingReport["delivery"]): number {
  const wpm = reportDelivery.speakingPace || 140;
  const filler = reportDelivery.fillerWordCount || 0;
  const turns = lines.filter((l) => l.speaker === "rep").length;
  const avgLen = reportDelivery.averageResponseLength || 15;
  const paceScore = Math.min(100, Math.round((wpm / 160) * 100));
  const fillerPenalty = Math.min(40, filler * 8);
  const lengthScore = Math.min(100, Math.round((avgLen / 20) * 100));
  const turnScore = Math.min(100, turns * 12);
  return Math.max(0, Math.min(100, Math.round((paceScore * 0.35 + lengthScore * 0.25 + turnScore * 0.4) - fillerPenalty)));
}

export function computeCallAnalytics(session: Session, report: CoachingReport): CallAnalytics {
  const lines = session.transcript;
  const repLines = lines.filter((l) => l.speaker === "rep");
  const prospectLines = lines.filter((l) => l.speaker === "prospect");

  const repQuestions = repLines.filter((l) => l.text.trim().endsWith("?"));
  const repOpen = repQuestions.filter((l) => OPEN_STARTERS.test(l.text.trim()));
  const repClosed = repQuestions.filter((l) => !OPEN_STARTERS.test(l.text.trim()));

  const prospectQuestions = prospectLines.filter((l) => l.text.trim().endsWith("?"));
  const prospectOpen = prospectQuestions.filter((l) => OPEN_STARTERS.test(l.text.trim()));
  const prospectClosed = prospectQuestions.filter((l) => !OPEN_STARTERS.test(l.text.trim()));

  const topicCounts = new Map<string, number>();
  for (const line of lines) {
    const lower = line.text.toLowerCase();
    for (const topic of TOPIC_KEYWORDS) {
      const matches = topic.words.filter((w) => lower.includes(w)).length;
      if (matches > 0) {
        topicCounts.set(topic.label, (topicCounts.get(topic.label) || 0) + matches);
      }
    }
  }
  const detectedTopics = Array.from(topicCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count]) => ({ label, count }));

  const interruptions = detectInterruptions(lines);
  const silenceSec = computeSilence(lines);
  const longestMonologue = findLongestMonologue(lines);
  const sentimentTrend = computeSentimentTrend(lines, session.timeline);

  const repWpm = lines.length > 0
    ? Math.round(report.delivery.speakingPace || 140)
    : 0;

  const repQuestionRatio = repLines.length > 0
    ? Math.round((repQuestions.length / repLines.length) * 100)
    : 0;

  const objectionsText = report.intelligence?.objections || [];
  const objectionsTotal = objectionsText.length;

  const energyScore = computeEnergy(lines, report.delivery);

  return {
    repTalkPercent: report.delivery.repTalkPercent ?? 50,
    prospectTalkPercent: report.delivery.prospectTalkPercent ?? 50,
    longestMonologue,
    repWpm,
    repInterruptions: interruptions.rep,
    prospectInterruptions: interruptions.prospect,
    silenceSec,
    repOpenQuestions: repOpen.length,
    repClosedQuestions: repClosed.length,
    prospectOpenQuestions: prospectOpen.length,
    prospectClosedQuestions: prospectClosed.length,
    repQuestionRatio,
    detectedTopics,
    objectionsHandled: Math.round(objectionsTotal * 0.6),
    objectionsTotal,
    sentimentTrend,
    energyScore,
  };
}
