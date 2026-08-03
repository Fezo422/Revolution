# Deadline Dojo

An assignment planner built for South African students — track modules, assessments, due dates, and how each mark weighs into your final grade.

## Why the weighting matters

South African modules are usually built from a mix of assignments, tests, practicals, and exams that each contribute a percentage toward your final mark. Deadline Dojo's core feature is a live calculator: enter what you've been marked on, and it tells you exactly what average you need on what's left to hit your target.

## Getting started

You'll need [Node.js](https://nodejs.org) installed (v18 or later).

```bash
npm install
npm run dev
```

Then open the local URL it prints (usually `http://localhost:5173`).

## Building for production

```bash
npm run build
```

This outputs a static site to `dist/`, which you can deploy anywhere that serves static files — Vercel, Netlify, GitHub Pages, etc.

## How data is stored

Everything is saved to the browser's `localStorage` — no account, no backend, works offline after the first load. This also means data is per-device: it won't sync between your phone and laptop yet (see Roadmap).

## Features (v1)

- Add modules with an optional target mark
- Add assessments per module: title, type, due date, weight, status
- Dashboard grouped by urgency: overdue / due today / this week / later
- Mark calculator: current average + what you need on remaining work to hit your target

## Roadmap ideas

- Multi-device sync (would need a lightweight backend, e.g. Supabase)
- Push/email reminders
- .ics calendar export
- Editing an assessment's title/date/weight after creation
- PWA support ("Add to Home Screen")

## Tech stack

- React 18 + Vite
- lucide-react for icons
- No backend, no external API calls

## Deploying to Netlify

To deploy this Vite app to Netlify:

1. Push your repository to GitHub (or Git provider) and open Netlify.
2. Create a new site and connect the repository.
3. Use the build command `npm run build` and set the publish directory to `dist`.
4. The `_redirects` file is included in `public/` to support SPA routing.

You can also deploy manually with the Netlify CLI:

```bash
npm install
npm run build
# (optional) npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

To preview the production build locally:

```bash
npm install
npm run build
npm run preview
```

