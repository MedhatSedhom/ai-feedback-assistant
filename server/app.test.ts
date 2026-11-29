import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "./app";
import { sampleReviews } from "../src/lib/reviews";

describe("API in demo mode", () => {
  const app = createApp(null);
  it("reports demo mode", async () => {
    const res = await request(app).get("/api/health");
    expect(res.body).toEqual({ ok: true, mode: "demo" });
  });
  it("summarizes", async () => {
    const res = await request(app).post("/api/summarize").send({ reviews: sampleReviews });
    expect(res.status).toBe(200);
    expect(res.body.mode).toBe("demo");
  });
  it("rejects bad input", async () => {
    const res = await request(app).post("/api/ask").send({ reviews: "nope" });
    expect(res.status).toBe(400);
  });
});

describe("API with a mocked model", () => {
  it("returns the model's parsed answer", async () => {
    const app = createApp(async () => '{"answer":"Battery is weak.","sources":[2]}');
    const res = await request(app).post("/api/ask").send({ question: "battery?", reviews: sampleReviews });
    expect(res.body).toEqual({ answer: "Battery is weak.", sources: [2], mode: "claude" });
  });
  it("returns 502 when the model fails", async () => {
    const app = createApp(async () => { throw new Error("boom"); });
    const res = await request(app).post("/api/summarize").send({ reviews: sampleReviews });
    expect(res.status).toBe(502);
  });
});
