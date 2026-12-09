/**
 * Display-only clean-up for charter text. The published charter was read from a PDF, so some
 * fields carry text from the next table cell. The stored charter data is never changed here.
 */

export type CharterTransactionCode = "G2C" | "G2B" | "G2G";

const TRANSACTION_ORDER: CharterTransactionCode[] = ["G2C", "G2B", "G2G"];

export const CHARTER_TRANSACTION_LABELS: Record<
  CharterTransactionCode,
  { full: string; en: string; fil: string; bis: string }
> = {
  G2C: { full: "G2C – Government to Citizen", en: "Citizen", fil: "Mamamayan", bis: "Lungsoranon" },
  G2B: { full: "G2B – Government to Business", en: "Business", fil: "Negosyo", bis: "Negosyo" },
  G2G: { full: "G2G – Government to Government", en: "Government", fil: "Gobyerno", bis: "Gobyerno" },
};

function collapse(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

/** Cut at a word boundary and add an ellipsis when the text is longer than `max`. */
export function shortenCharterText(value: string, max: number): string {
  const text = collapse(value);
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(" ");
  const head = (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut.slice(0, max)).replace(/[\s,;:.\-–/(]+$/, "");
  return `${head}…`;
}

/** Transaction types named in the field, e.g. "G2B- Government to Business G2C – …" → [G2C, G2B]. */
export function charterTransactionCodes(raw: string | null | undefined): CharterTransactionCode[] {
  const text = collapse(raw);
  const found = new Set<CharterTransactionCode>();
  for (const match of text.matchAll(/G2([CBG])/gi)) {
    found.add(`G2${match[1].toUpperCase()}` as CharterTransactionCode);
  }
  if (found.size === 0) {
    if (/to\s+(citizen|client)/i.test(text)) found.add("G2C");
    if (/to\s+business/i.test(text)) found.add("G2B");
    if (/to\s+government/i.test(text)) found.add("G2G");
  }
  return TRANSACTION_ORDER.filter((code) => found.has(code));
}

/** Full transaction wording for the service details, without the neighbouring cell's text. */
export function charterTransactionText(raw: string | null | undefined): string {
  const codes = charterTransactionCodes(raw);
  if (codes.length === 0) return collapse(raw);
  return codes.map((code) => CHARTER_TRANSACTION_LABELS[code].full).join(" · ");
}

export type CharterClassificationTone = "simple" | "complex" | "technical" | "neutral";

/** "Simple", "Complex", "Highly Technical", …; a long value is reduced to the classification it names. */
export function charterClassificationLabel(raw: string | null | undefined): string {
  const text = collapse(raw);
  if (text.length <= 32) return text;
  if (/highly\s+technical/i.test(text)) return "Highly Technical";
  if (/complex/i.test(text)) return "Complex";
  if (/simple/i.test(text)) return "Simple";
  if (/multi[\s-]?stage/i.test(text)) return "Multi-Stage";
  return shortenCharterText(text, 32);
}

export function charterClassificationTone(raw: string | null | undefined): CharterClassificationTone {
  const text = collapse(raw);
  if (/highly\s+technical/i.test(text)) return "technical";
  if (/complex/i.test(text)) return "complex";
  if (/simple/i.test(text)) return "simple";
  return "neutral";
}

/** A run of capitalised words after normal text is the heading of the next section. */
const NEXT_SECTION_HEADING = /\s+[A-Z]{3,}(?:\s+[A-Z]{2,})+\b/;

/** "Who may avail" without text that spilled in from the section that follows it. */
export function charterAudience(raw: string | null | undefined): string {
  let text = collapse(raw);
  const heading = NEXT_SECTION_HEADING.exec(text);
  if (heading && /[a-z]/.test(text.slice(0, heading.index))) {
    text = text.slice(0, heading.index);
  }
  const nextService = text.search(/\s+This service\b/);
  if (nextService > 0) text = text.slice(0, nextService);
  return text.replace(/[\s,;:\-–]+$/, "");
}

const SENTENCE_START = /^(This|The|These|It|An?|To|Our|Provides?|Issuance)\b/;
/** A leading fragment this short is the tail of the previous page, not part of the description. */
const MAX_LEADING_FRAGMENT = 80;

/** Service description starting at its first full sentence; null when it has none. */
export function charterDescription(raw: string | null | undefined): string | null {
  const text = collapse(raw);
  if (!text) return null;
  if (SENTENCE_START.test(text)) return text;
  const next = /[.!?]\s+(?=(?:This|The|These|It)\b)/.exec(text);
  if (next && next.index <= MAX_LEADING_FRAGMENT) {
    return text.slice(next.index + next[0].length);
  }
  return null;
}
