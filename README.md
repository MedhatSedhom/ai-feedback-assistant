# AI Feedback Assistant

[![CI](https://github.com/MedhatSedhom/ai-feedback-assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/MedhatSedhom/ai-feedback-assistant/actions/workflows/ci.yml)

**Live demo:** https://medhatsedhom.github.io/ai-feedback-assistant/ (runs in demo mode, no API key needed)

A full-stack TypeScript app that turns raw customer reviews into insight. It **summarizes** a set of product reviews (average rating, overall sentiment, top likes and dislikes) and lets you **ask questions** about them in plain English ("How is the battery life?"), with answers that cite the reviews they came from.

## Highlights

- **LLM integration with the Claude API** (`@anthropic-ai/sdk`, default model `claude-sonnet-5-5`), with prompts that ask for structured JSON and a parser that tolerates code fences.
- **Grounded answers:** the model is told to answer only from the supplied reviews and to return the IDs of its sources, which the UI shows.
- **Demo mode:** without an API key, a rule-based engine (theme detection and keyword retrieval) gives the same response shape, so the app and the GitHub Pages demo work for anyone.
- **Safe backend:** the API key stays on the Express server, never in the browser. Input is validated and size-limited, and model errors return a clean 502.
- **Tested:** Vitest unit tests for the analysis logic and Supertest API tests, including a mocked model so CI never calls a paid API.
- **CI/CD:** GitHub Actions runs type checks, tests and a build on every push, and deploys the demo to GitHub Pages.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · Node.js · Express · Claude API · Vitest · Supertest · GitHub Actions

## Architecture

```
Browser (React)  ──POST /api/summarize, /api/ask──▶  Express API  ──▶  Claude API
      │                                                  │
      └── demo build: calls the local engine ◀── no key: same local engine
```

- `src/lib/analyze.ts`: prompt builders, JSON parsing and the demo engine (shared by client and server)
- `server/app.ts`: Express routes, validation and the Claude client
- `src/App.tsx`: UI for reviews, summary and Q&A

## Run it locally

```bash
npm install
cp .env.example .env      # optional: add ANTHROPIC_API_KEY for real AI answers
npm run server            # API on http://localhost:3001
npm run dev               # UI on http://localhost:5173
```

On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp`.

```bash
npm test          # unit and API tests
npm run typecheck
```

## What I'd add next

- Streaming responses for long summaries
- Uploading reviews from a CSV file
- Storing review sets in a database

All reviews in this project are fictional.
