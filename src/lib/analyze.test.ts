import { describe, expect, it } from "vitest";
import { answerDemo, parseJson, summarizeDemo, buildSummaryPrompt } from "./analyze";
import { sampleReviews } from "./reviews";

describe("summarizeDemo", () => {
  it("computes the average and themes", () => {
    const s = summarizeDemo(sampleReviews);
    expect(s.averageRating).toBe(3.3);
    expect(s.sentiment).toBe("mixed");
    expect(s.positives).toContain("brightness");
    expect(s.negatives.length).toBeGreaterThan(0);
  });
  it("handles no reviews", () => {
    expect(summarizeDemo([]).summary).toBe("No reviews yet.");
  });
});

describe("answerDemo", () => {
  it("cites reviews that mention the topic", () => {
    const a = answerDemo("How is the battery life?", sampleReviews);
    expect(a.sources).toContain(2);
  });
  it("says when nothing matches", () => {
    expect(answerDemo("Is it waterproof?", sampleReviews).sources).toEqual([]);
  });
});

describe("parseJson", () => {
  it("extracts JSON from a fenced reply", () => {
    expect(parseJson<{ a: number }>('```json\n{"a": 1}\n```')).toEqual({ a: 1 });
  });
  it("throws without JSON", () => {
    expect(() => parseJson("no json")).toThrow();
  });
});

it("summary prompt includes every review id", () => {
  const p = buildSummaryPrompt(sampleReviews);
  for (const r of sampleReviews) expect(p).toContain(`[${r.id}]`);
});
