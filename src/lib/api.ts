import { answerDemo, summarizeDemo, type Summary } from "./analyze";
import type { Review } from "./reviews";

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

type Mode = { mode: "demo" | "claude" };

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Request failed (${res.status})`);
  return res.json();
}

export async function summarize(reviews: Review[]): Promise<Summary & Mode> {
  if (DEMO_MODE) return { ...summarizeDemo(reviews), mode: "demo" };
  return post("/api/summarize", { reviews });
}

export async function ask(question: string, reviews: Review[]): Promise<{ answer: string; sources: number[] } & Mode> {
  if (DEMO_MODE) return { ...answerDemo(question, reviews), mode: "demo" };
  return post("/api/ask", { question, reviews });
}
