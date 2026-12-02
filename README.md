# Deadline Dojo

A study workspace for South African students — organize course documents into notebooks, choose study formats, and keep assessments and deadlines in view.

## Why the weighting matters

South African modules are usually built from a mix of assignments, tests, practicals, and exams that each contribute a percentage toward a final mark. Deadline Dojo keeps that planner alongside subject notebooks, where students can collect course sources and choose how they want to study.

## Getting started

You'll need [Node.js](https://nodejs.org) installed (v18 or later).

```bash
npm install
npm run dev
```

Then open the local URL it prints (usually `http://localhost:5173`).

## Trying OpenAI study generation locally

The study-format buttons call OpenAI through a Vite development-only endpoint. In PowerShell, set your API key in the same terminal before starting the app:

```powershell
$env:OPENAI_API_KEY = "your-api-key"
npm run dev
```

The default text model is `gpt-6.1-terra`; you can override it with `OPENAI_STUDY_MODEL`. Audio and narrated video-overview playback use `gpt-4o-mini-tts` by default, configurable with `OPENAI_TTS_MODEL`. Check [OpenAI's current model and pricing documentation](https://developers.openai.com/api/docs/pricing) before testing: API usage can incur charges. The text-to-speech model currently used by this demo is scheduled to shut down on January 6, 2027.

When you generate material, the selected source files and optional focus instructions are sent to OpenAI. Choose files you are authorized to share; do not use confidential or sensitive documents. A generation supports up to 10 sources and 4 MiB total. The key stays in the local server process and is not included in frontend code. Never commit it, put it in a `VITE_*` variable, or share it in chat.

This endpoint exists only in the local Vite development server. It is not included in `npm run build`, `npm run preview`, or the static Netlify deployment, and it is not suitable as a public backend. The “video overview” is a narrated, scene-by-scene slide outline with generated audio, not a rendered video file. Speech playback is labeled as AI-generated in the app.

## Building for production

```bash
npm run build
```

This outputs a static site to `dist/`, which you can deploy anywhere that serves static files — Vercel, Netlify, GitHub Pages, etc.

## How data is stored

Planner data is saved in the browser's `localStorage`, and notebook sources are stored in IndexedDB. There is no account or backend, and the app works offline after the first load. Data is per-device and does not sync, so use **Data & calendar** to download a full JSON backup (including uploaded files) and restore it on another device. Uploads support multiple files at a time; the browser's available storage determines how many can be kept.

## Features (v1)

- Create modules for any subject or course, with an optional target mark
- Organize modules as notebooks and add multiple course documents as sources
- Choose a study format: summary notes, infographic, mind map, video overview, audio overview, quiz, or flashcards
- Generate source-grounded study material through the local OpenAI development endpoint
- Add and edit assessments per module: title, type, due date, weight, status, and mark
- Dashboard grouped by urgency: overdue / due today / this week / later
- Mark calculator: current average + what you need on remaining work to hit your target
- Seven-day study plan based on assessment deadlines and flashcards due for review
- Create and take manual multiple-choice quizzes within each module
- Flashcards with spaced repetition
- Upload lecture notes, past papers, images, and Word documents to a notebook
- Full backup and restore, including quizzes and notebook sources
- Export unmarked assessment deadlines as an `.ics` calendar file
- Installable PWA with offline support after the first load

## Roadmap ideas

- Multi-device sync (would need a lightweight backend, e.g. Supabase)
- Push/email reminders
- Semester rollover and archive

## Tech stack

- React 18 + Vite
- lucide-react for icons
- Vite development middleware for local-only OpenAI requests; production output remains a static site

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

