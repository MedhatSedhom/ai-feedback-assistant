import { useState } from "react";
import { sampleReviews, type Review } from "./lib/reviews";
import { ask, summarize, DEMO_MODE } from "./lib/api";
import type { Summary } from "./lib/analyze";

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export default function App() {
  const [reviews, setReviews] = useState<Review[]>(sampleReviews);
  const [draft, setDraft] = useState("");
  const [draftRating, setDraftRating] = useState(4);
  const [summary, setSummary] = useState<(Summary & { mode: string }) | null>(null);
  const [question, setQuestion] = useState("How is the battery life?");
  const [answer, setAnswer] = useState<{ answer: string; sources: number[]; mode: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run<T>(fn: () => Promise<T>, set: (v: T) => void) {
    setBusy(true); setError("");
    try { set(await fn()); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  function addReview() {
    if (!draft.trim()) return;
    setReviews([...reviews, { id: Date.now(), author: "You", rating: draftRating, text: draft.trim() }]);
    setDraft("");
  }

  return (
    <main className="mx-auto max-w-5xl p-6 font-sans text-slate-800">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">AI Feedback Assistant</h1>
        <p className="text-slate-600">Summarize customer reviews and ask questions about them, powered by Claude.</p>
        {DEMO_MODE && (
          <p className="mt-2 inline-block rounded bg-amber-100 px-3 py-1 text-sm text-amber-800">
            Live demo mode: answers come from a local rule-based engine, no API key needed.
          </p>
        )}
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-xl font-semibold">Reviews ({reviews.length})</h2>
          <ul className="max-h-96 space-y-3 overflow-auto">
            {reviews.map((r) => (
              <li key={r.id} className="rounded border border-slate-200 p-3">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{r.author}</span>
                  <span className="text-amber-500">{stars(r.rating)}</span>
                </div>
                <p className="text-sm">{r.text}</p>
                <button className="text-xs text-red-500" onClick={() => setReviews(reviews.filter((x) => x.id !== r.id))}>Remove</button>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2">
            <textarea className="w-full rounded border p-2 text-sm" rows={2} placeholder="Add your own review…" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="flex gap-2">
              <select className="rounded border p-1 text-sm" value={draftRating} onChange={(e) => setDraftRating(Number(e.target.value))} aria-label="Rating">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
              </select>
              <button className="rounded bg-slate-700 px-3 py-1 text-sm text-white" onClick={addReview}>Add review</button>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-xl bg-white p-5 shadow">
            <h2 className="mb-3 text-xl font-semibold">Summary</h2>
            <button disabled={busy} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50" onClick={() => run(() => summarize(reviews), setSummary)}>
              {busy ? "Working…" : "Summarize reviews"}
            </button>
            {summary && (
              <div className="mt-4 space-y-2 text-sm">
                <p><b>Average:</b> {summary.averageRating}/5 · <b>Sentiment:</b> {summary.sentiment}</p>
                <p>{summary.summary}</p>
                <p className="text-green-700"><b>Liked:</b> {summary.positives.join(", ") || "none"}</p>
                <p className="text-red-700"><b>Disliked:</b> {summary.negatives.join(", ") || "none"}</p>
                <p className="text-xs text-slate-400">Source: {summary.mode === "claude" ? "Claude" : "demo engine"}</p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white p-5 shadow">
            <h2 className="mb-3 text-xl font-semibold">Ask about the reviews</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => ask(question, reviews), setAnswer); }}>
              <input className="flex-1 rounded border p-2 text-sm" value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Question" />
              <button disabled={busy} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">Ask</button>
            </form>
            {answer && (
              <div className="mt-4 text-sm">
                <p>{answer.answer}</p>
                <p className="mt-1 text-xs text-slate-400">Sources: reviews {answer.sources.join(", ") || "none"} · {answer.mode === "claude" ? "Claude" : "demo engine"}</p>
              </div>
            )}
          </div>
          {error && <p className="rounded bg-red-100 p-3 text-sm text-red-700">{error}</p>}
        </section>
      </div>
      <footer className="mt-8 text-center text-xs text-slate-400">All reviews are fictional. Built with React, TypeScript, Express and the Claude API.</footer>
    </main>
  );
}
