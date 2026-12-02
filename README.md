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

Planner data is saved in the browser's `localStorage`, and library uploads are stored in IndexedDB. There is no account or backend, and the app works offline after the first load. Data is per-device and does not sync, so use **Data & calendar** to download a full JSON backup (including uploaded files) and restore it on another device.

## Features (v1)

- Create modules for any subject or course, with an optional target mark
- Add and edit assessments per module: title, type, due date, weight, status, and mark
- Dashboard grouped by urgency: overdue / due today / this week / later
- Mark calculator: current average + what you need on remaining work to hit your target
- Seven-day study plan based on assessment deadlines and flashcards due for review
- Create and take manual multiple-choice quizzes within each module
- Flashcards with spaced repetition
- Upload lecture notes and past papers to a module library
- Full backup and restore, including quizzes and library uploads
- Export unmarked assessment deadlines as an `.ics` calendar file
- Installable PWA with offline support after the first load

## Roadmap ideas

- Multi-device sync (would need a lightweight backend, e.g. Supabase)
- Push/email reminders
- Semester rollover and archive
- Optional AI quiz generation from notes (requires a secure backend and model provider)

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

