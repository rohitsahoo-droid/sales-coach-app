const PRIMARY_ENDING_PATTERNS = [
  "goodbye",
  "bye bye",
  "have a nice day",
  "have a great day",
  "have a good day",
  "thanks for your time",
  "thank you for your time",
  "thank you for the call",
  "thanks for the call",
  "talk to you later",
  "talk soon",
  "speak to you later",
  "speak soon",
  "see you later",
  "see you soon",
  "take care",
  "i'll send the details",
  "i'll send it over",
  "i'll send over",
  "i'll follow up by email",
  "i'll follow up via email",
  "i'll follow up",
  "looking forward to hearing from you",
  "looking forward to your response",
  "looking forward to hearing back",
  "that's everything from my side",
  "that's all from my side",
  "that's all i have",
  "i think that's everything",
  "that's everything",
  "i'll be in touch",
  "catch you later",
  "have a good one",
  "thanks again",
  "appreciate your time",
  "appreciate the time",
  "appreciate it",
  "i'll let you go",
  "i'll let you get back",
  "i will let you go",
  "let me send you",
  "i'll email you",
  "we can wrap up",
  "let's wrap up",
  "we can end here",
  "that works for me",
  "sounds good thanks",
  "perfect thank you",
  "great thank you",
  "i need to go",
  "i have to go",
  "i must go",
  "gotta go",
  "need to run",
  "have to run",
  "need to leave",
  "have to leave",
  "call you tomorrow",
  "call you back",
  "call tomorrow",
  "talk tomorrow",
  "speak tomorrow",
  "need to jump off",
  "have to jump off",
  "very urgent",
  "gotta run",
];

function getEndingPhrases(): string[] {
  return PRIMARY_ENDING_PATTERNS;
}

const NEGATION_PATTERNS = [
  "before we end",
  "before we wrap",
  "before we finish",
  "before i go",
  "at the end of the",
  "when someone says",
  "we shouldn't end",
  "let's continue",
  "one more thing",
  "just one more",
  "first let me",
  "but before",
  "not yet",
  "don't want to end",
  "don't end",
  "we can't end",
  "not done yet",
  "before i forget",
  "one last thing",
  "actually one more",
];

function hasNegationIntent(text: string): boolean {
  const lower = text.toLowerCase().trim();
  for (const pattern of NEGATION_PATTERNS) {
    if (lower.includes(pattern)) return true;
  }
  return false;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchEndingPhrase(text: string): boolean {
  const normalized = normalizeText(text);
  const phrases = getEndingPhrases();

  for (const phrase of phrases) {
    const normalizedPhrase = normalizeText(phrase);
    if (normalized.includes(normalizedPhrase)) return true;
  }

  return false;
}

function hasSecondaryEndingIndicators(text: string): boolean {
  const normalized = normalizeText(text);
  const words = normalized.split(/\s+/);

  const hasThanks = /\b(thanks|thank you|appreciate)\b/.test(normalized);
  const hasFarewell = /\b(bye|goodbye|talk|speak|see you|catch you)\b/.test(normalized);
  const hasClosingAction = /\b(send|follow.?up|email|forward|proposal)\b/.test(normalized);
  const hasTimeReference = /\b(later|soon|next week|tomorrow|next steps)\b/.test(normalized);
  const hasPositiveClosure = /\b(great|perfect|good|wonderful)\b/.test(normalized);
  const isShort = words.length <= 8;

  if (hasThanks && hasTimeReference && isShort) return true;
  if (hasThanks && hasClosingAction && isShort) return true;
  if (hasFarewell && isShort) return true;
  if (hasThanks && hasPositiveClosure && isShort) return true;
  if (hasClosingAction && hasTimeReference && isShort) return true;

  return false;
}

export function detectUserEndingIntent(userText: string): boolean {
  if (!userText || userText.trim().length < 3) return false;

  if (hasNegationIntent(userText)) return false;

  if (matchEndingPhrase(userText)) return true;

  if (hasSecondaryEndingIndicators(userText)) return true;

  return false;
}
