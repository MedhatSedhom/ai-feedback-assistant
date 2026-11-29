import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import {
  answerDemo, buildQuestionPrompt, buildSummaryPrompt, parseJson, summarizeDemo, type Summary,
} from "../src/lib/analyze";
import type { Review } from "../src/lib/reviews";

type Complete = (prompt: string) => Promise<string>;

/** Creates a completion function backed by Claude, or null when no key is configured. */
export function claudeFromEnv(): Complete | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  const client = new Anthropic({ apiKey });
  const model = process.env.CLAUDE_MODEL ?? "claude-sonnet-5-5";
  return async (prompt) => {
    const msg = await client.messages.create({
      model,
      max_tokens: 1024,
      system: "You analyze customer product reviews. Be concise and factual. Never invent details not in the reviews.",
      messages: [{ role: "user", content: prompt }],
    });
    return msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  };
}

function validReviews(body: unknown): Review[] | null {
  const reviews = (body as { reviews?: unknown })?.reviews;
  if (!Array.isArray(reviews) || reviews.length > 200) return null;
  const ok = reviews.every((r) => r && typeof r.text === "string" && r.text.length <= 2000 && typeof r.rating === "number");
  return ok ? (reviews as Review[]) : null;
}

export function createApp(complete: Complete | null = claudeFromEnv()) {
  const app = express();
  app.use(express.json({ limit: "200kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true, mode: complete ? "claude" : "demo" }));

  app.post("/api/summarize", async (req, res) => {
    const reviews = validReviews(req.body);
    if (!reviews) return res.status(400).json({ error: "Send { reviews: [{ rating, text }] }" });
    if (!complete) return res.json({ ...summarizeDemo(reviews), mode: "demo" });
    try {
      res.json({ ...parseJson<Summary>(await complete(buildSummaryPrompt(reviews))), mode: "claude" });
    } catch (e) {
      res.status(502).json({ error: `AI request failed: ${(e as Error).message}` });
    }
  });

  app.post("/api/ask", async (req, res) => {
    const reviews = validReviews(req.body);
    const question = req.body?.question;
    if (!reviews || typeof question !== "string" || !question.trim() || question.length > 500) {
      return res.status(400).json({ error: "Send { question, reviews }" });
    }
    if (!complete) return res.json({ ...answerDemo(question, reviews), mode: "demo" });
    try {
      res.json({ ...parseJson<{ answer: string; sources: number[] }>(await complete(buildQuestionPrompt(question, reviews))), mode: "claude" });
    } catch (e) {
      res.status(502).json({ error: `AI request failed: ${(e as Error).message}` });
    }
  });

  return app;
}
