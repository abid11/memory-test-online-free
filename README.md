# Memory Test — Test Your Short-Term Memory Online Free

A free, client-side cognitive testing web application built with React, Vite, TypeScript, and Tailwind CSS. No backend, user account, or API key is required.

## Installation

Install dependencies with:

```bash
npm install --legacy-peer-deps
```

> **Important:** Use `npm install --legacy-peer-deps` when installing packages locally, in CI, or on hosting platforms. Vercel is pre-configured with `"installCommand": "npm install --legacy-peer-deps"` in `vercel.json`.

## Local Development & Build

```bash
npm run dev      # Start development server
npm run build    # Build production static bundle into dist/
npm run preview  # Preview the built production bundle locally
```

## Features & Test Modes

- **Number Memory** — Digits appear briefly then hide for exact recall; length grows each level.
- **Sequence Memory** — Tiles illuminate in sequence on a 3×3 grid (expands to 4×4 at higher levels) with soft Web Audio tones.
- **Word Memory** — Verbal recognition (`Seen` vs `New`) powered by a curated English vocabulary bank.
- **Visual Pattern Memory** — Spatial grids flash target tiles briefly before recall, scaling up in grid dimensions.
- **Card Matching Pairs** — Multi-level pair matching with color-blind-friendly icons, labels, move counts, and combo scoring.
- **Daily Challenge** — Deterministic date-seeded three-stage gauntlet with streak tracking and shareable result text.
- **Local History & Charts** — Scores, personal bests, percentile estimates, and history charts persist in `localStorage`.

## Routes (Clean History-API Paths)

- `/` — Memory test suite, daily challenge, history chart, FAQ, and editorial guides
- `/blog` — Memory science articles index
- `/blog/how-to-improve-your-memory`
- `/blog/what-is-working-memory`
- `/blog/short-term-vs-long-term-memory`
- `/blog/memory-exercises-for-adults`
- `/blog/foods-that-improve-memory`
- `/blog/how-sleep-affects-memory`
- `/blog/memory-test-scores-explained`
- `/blog/brain-training-games-that-work`
- `/blog/how-to-remember-names`
- `/blog/signs-of-poor-memory`
- `/privacy` — Privacy & local storage policy
- `/about` — About & methodology
- `/contact` — Contact via mailto

## Static SEO & Verification Files

- `public/robots.txt` (`Sitemap: https://memory-test-online-free.vercel.app/sitemap.xml`)
- `public/sitemap.xml` (15 canonical URLs)
- `public/googlee5165fe8e7df0405.html`
- `public/google2b337a15d1f26f7b.html`
- `vercel.json` (SPA clean-path rewrites preserving static verification files)
