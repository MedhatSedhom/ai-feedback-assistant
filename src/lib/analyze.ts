import type { Review } from "./reviews";

export type Summary = {
  averageRating: number;
  sentiment: "positive" | "mixed" | "negative";
  positives: string[];
  negatives: string[];
  summary: string;
};

const THEMES: Record<string, string[]> = {
  "brightness": ["bright", "light"],
  "battery life": ["battery", "charging", "charge"],
  "design": ["design", "base", "hinge"],
  "price": ["price", "expensive", "cheap"],
  "customer support": ["support", "reply"],
  "ease of setup": ["setup", "easy"],
};

const NEGATIVE_WORDS = ["poor", "died", "slow", "broken", "short", "high", "light,", "week to reply"];

function themesIn(text: string): string[] {
  const t = text.toLowerCase();
  return Object.entries(THEMES)
    .filter(([, words]) => words.some((w) => t.includes(w)))
    .map(([theme]) => theme);
}

/** Rule-based summary used in demo mode and as a fallback when no API key is set. */
export function summarizeDemo(reviews: Review[]): Summary {
  if (reviews.length === 0) {
    return { averageRating: 0, sentiment: "mixed", positives: [], negatives: [], summary: "No reviews yet." };
  }
  const avg = Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
  const pos = new Map<string, number>();
  const neg = new Map<string, number>();
  for (const r of reviews) {
    const bucket = r.rating >= 4 ? pos : r.rating <= 2 ? neg : NEGATIVE_WORDS.some((w) => r.text.toLowerCase().includes(w)) ? neg : pos;
    for (const theme of themesIn(r.text)) bucket.set(theme, (bucket.get(theme) ?? 0) + 1);
  }
  const top = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  const sentiment = avg >= 4 ? "positive" : avg < 2.5 ? "negative" : "mixed";
  const positives = top(pos);
  const negatives = top(neg).filter((n) => !positives.includes(n) || neg.get(n)! > pos.get(n)!);
  return {
    averageRating: avg,
    sentiment,
    positives,
    negatives,
    summary: `Across ${reviews.length} reviews (average ${avg}/5), customers mostly praise ${positives.join(", ") || "nothing in particular"}` +
      (negatives.length ? ` and most often complain about ${negatives.join(", ")}.` : "."),
  };
}

/** Keyword retrieval: answers a question by quoting the most relevant reviews. */
export function answerDemo(question: string, reviews: Review[]): { answer: string; sources: number[] } {
  const words = question.toLowerCase().match(/[a-z]{3,}/g) ?? [];
  const scored = reviews
    .map((r) => ({ r, score: words.filter((w) => r.text.toLowerCase().includes(w.replace(/s$/, ""))).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
  if (scored.length === 0) return { answer: "None of the reviews mention that.", sources: [] };
  return {
    answer: scored.map(({ r }) => `${r.author} (${r.rating}/5): "${r.text}"`).join(" "),
    sources: scored.map(({ r }) => r.id),
  };
}

export function buildSummaryPrompt(reviews: Review[]): string {
  const list = reviews.map((r) => `[${r.id}] ${r.rating}/5: ${r.text}`).join("\n");
  return `Here are customer reviews:\n${list}\n\nReturn only JSON with keys: averageRating (number), sentiment ("positive"|"mixed"|"negative"), positives (string[] up to 3 short themes), negatives (string[] up to 3 short themes), summary (2 sentences).`;
}

export function buildQuestionPrompt(question: string, reviews: Review[]): string {
  const list = reviews.map((r) => `[${r.id}] ${r.rating}/5: ${r.text}`).join("\n");
  return `Answer the question using only these reviews. If they do not say, reply that the reviews don't mention it. Return only JSON: {"answer": string, "sources": number[] of review ids}.\n\nReviews:\n${list}\n\nQuestion: ${question}`;
}

/** Pulls the first JSON object out of a model reply (tolerates code fences). */
export function parseJson<T>(text: string): T {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Model reply contained no JSON");
  return JSON.parse(match[0]) as T;
}
