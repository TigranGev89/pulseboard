# PulseBoard

Personal engineering reading queue built with **Next.js App Router**, **Server Actions**, free **JSON file persistence**, and optional **Gemini AI** (free tier).

## Features

- Save bookmarks with tags and read/unread state
- Delete bookmarks
- Persist data to `data/bookmarks.json` (local) — zero paid services
- **Live URL metadata** on save/refresh: real page title, description, favicon (plain `fetch`, no paid API, no hardcoded catalog)
- AI enrich on save: one-line summary + tag suggestion from live page data
- AI reading coach: recommends what to read next from your unread queue
- **PulseBot chatbot**: live Gemini chat grounded in your current bookmarks (no hardcoded replies)

## Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS v4
- `@google/generative-ai` (Gemini free tier)
- File-based store (no paid database)

## Free AI API (required for real chat)

PulseBoard uses **Google Gemini** free tier — no credit card required for the free quota.

1. Create a free key: [Google AI Studio](https://aistudio.google.com/apikey)
2. Put it in `.env.local` (never commit this file):

```bash
GEMINI_API_KEY=your_key_here
# optional: GEMINI_MODEL=gemini-3.8-flash
```

Without a key, the bookmark UI still works. **Chat stays disabled** on purpose — it will not invent fake answers.

Other free options you could swap in later: Groq (free Llama keys), or local Ollama (fully offline).

## Setup

```bash
npm install
cp .env.example .env.local
```

Add your free `GEMINI_API_KEY`, then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy notes

- On Vercel, the writable store uses `/tmp` (ephemeral across cold starts). Fine for demos.
- For durable free hosting later, swap the JSON store for a free DB (Neon / Turso free tiers) — same Server Action API.
- Set `GEMINI_API_KEY` in the host’s environment variables.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run ci          # lint + typecheck + build (same as GitHub Actions)
```

## CI & automations (free)

GitHub Actions runs on every push/PR to `main`:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run build`

Files:

- `.github/workflows/ci.yml` — quality gate
- `.github/dependabot.yml` — weekly npm + Actions update PRs

No paid CI plan needed for public/personal repos on GitHub’s free minutes.

Optional later (still free-tier friendly):

- Vercel Git integration auto-deploys `main` / preview PRs
- Add Playwright smoke tests into the same workflow
- Cursor Automations for scheduled reviews (separate from GitHub CI)

After you push these files with your personal account, open the **Actions** tab on GitHub to confirm the first green run.
