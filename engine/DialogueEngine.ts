// Dialogue Engine — Rule-based "AI" conversation system
// Keyword extraction → weighted response matching → context tracking

export interface DialogueContext {
  suspectId: string;
  askedKeywords: Set<string>;
  suspicionDelta: number;
  turnCount: number;
}

export interface DialogueSuspect {
  id: string;
  name: string;
  personality: string;
  deception: number;
  openness: number;
  dialogue: {
    greeting: string;
    keywords: Record<string, string>;
  };
}

const FILLER_WORDS = new Set([
  'the','a','an','is','are','was','were','i','you','he','she','they','we',
  'it','do','did','does','have','has','had','be','been','being','and','or',
  'but','if','in','on','at','to','for','of','with','about','can','could',
  'would','should','will','what','where','when','who','how','why','tell',
  'me','know','think','say','said','please','just','that','this','those',
]);

// Extract meaningful keywords from player input
export function extractKeywords(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2 && !FILLER_WORDS.has(w));
}

// Find best matching keyword from suspect's dialogue map
export function findBestMatch(
  keywords: string[],
  dialogueMap: Record<string, string>
): string | null {
  const dialogueKeys = Object.keys(dialogueMap);

  // Direct match first
  for (const kw of keywords) {
    if (dialogueMap[kw]) return kw;
  }

  // Partial match (keyword appears in a dialogue key)
  for (const kw of keywords) {
    const found = dialogueKeys.find(dk => dk.includes(kw) || kw.includes(dk));
    if (found) return found;
  }

  return null;
}

// Generate response based on player input + context
export function generateResponse(
  input: string,
  suspect: DialogueSuspect,
  context: DialogueContext
): { response: string; matchedKey: string | null; isNew: boolean } {
  const keywords = extractKeywords(input);
  const matched = findBestMatch(keywords, suspect.dialogue.keywords);

  if (matched) {
    const isNew = !context.askedKeywords.has(matched);
    const response = suspect.dialogue.keywords[matched];

    // Personality modifiers
    const prefix = getPersonalityPrefix(suspect.personality, isNew, context.turnCount);
    return {
      response: isNew ? response : `${prefix} ${response}`,
      matchedKey: matched,
      isNew,
    };
  }

  // Fallback to default
  const defaultResponse = suspect.dialogue.keywords['default'] ||
    "I've already told you everything I know.";

  // Vary default by personality
  return {
    response: getPersonalityDefault(suspect.personality, defaultResponse, context.turnCount),
    matchedKey: null,
    isNew: false,
  };
}

function getPersonalityPrefix(personality: string, isNew: boolean, turn: number): string {
  if (!isNew) {
    const repeats: Record<string, string[]> = {
      guarded: ["I already addressed that.", "We've been over this."],
      nervous: ["I—I told you already.", "Why do you keep asking?"],
      composed: ["As I stated previously,", "I'll repeat myself this once."],
      authoritative: ["That question has been answered.", "Moving on —"],
      corporate: ["I've answered that.", "Next question."],
      slick: ["Come on, Detective.", "Still on that?"],
      idealistic: ["I thought I was clear.", "Let me say it differently."],
      clinical: ["Refer to my previous answer.", "The data doesn't change."],
    };
    const arr = repeats[personality] || ["I've said this already."];
    return arr[turn % arr.length];
  }
  return '';
}

function getPersonalityDefault(personality: string, base: string, turn: number): string {
  const intros: Record<string, string[]> = {
    guarded: ["I have nothing more to say about that.", "That's outside what I'm prepared to discuss."],
    nervous: ["I-I don't know what you want me to say.", "I've told you everything."],
    composed: ["I'm afraid I can't help you further on that point.", base],
    authoritative: ["That's not relevant to your investigation.", base],
    corporate: ["No comment.", base],
    slick: ["Detective, you're fishing now.", base],
    idealistic: ["Ask me something that matters.", base],
    clinical: [base, "The data doesn't support that line of questioning."],
  };
  const arr = intros[personality] || [base];
  return arr[turn % arr.length];
}

// Suspicion meter calculation
export function calculateSuspicion(
  base: number,
  context: DialogueContext,
  matchedKey: string | null
): number {
  let delta = 0;
  if (matchedKey) {
    const highValueKeys = ['alibi', 'money', 'debt', 'access', 'vault', 'dossier', 'compound', 'phone'];
    if (highValueKeys.some(k => matchedKey.includes(k))) delta += 10;
    else delta += 5;
  }
  if (context.turnCount > 5) delta -= 2; // Gets less rattled over time
  return Math.min(100, Math.max(0, base * 10 + context.suspicionDelta + delta));
}
