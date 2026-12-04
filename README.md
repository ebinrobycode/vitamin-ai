# Vitamin AI — nutrition screening UI prototype

A React front end for a vitamin-deficiency screening flow: a user signs in,
uploads photos of their tongue, nails and both eyes, and gets a combined
wellness report with a health score, per-vitamin findings and diet suggestions.

> **This is a UI/UX prototype, not a working diagnostic tool.** The analysis step
> is deliberately simulated: each scan picks one of several hand-written result
> variants and the "wrong image" guard matches keywords in the filename. No image
> model runs, no inference happens, and nothing here is medical advice. The
> purpose of the project is the interface, the state flow and the report design —
> the model layer is the next piece of work, not a claim this repo makes.

## What it demonstrates

- **Multi-step scan flow** — four separate scans (tongue, nail, left eye, right
  eye) tracked independently, with per-scan upload, preview, retry and progress.
- **Report composition** — results from several scans are merged into one report:
  deficiencies are deduplicated across sources, severity is mapped to a status
  (`Low` / `Borderline`), and a health score is derived by penalising findings
  (`computeHealthScore`, 18 points per warning, 10 per borderline, floor of 20).
- **Persistence without a backend** — `analysisStore.js` wraps `localStorage` so
  scan results survive navigation and page reloads across the whole app.
- **Protected routing** — `react-router-dom` v7 with a `ProtectedRoute` wrapper
  and session state kept in `localStorage`.
- **Motion and polish** — `framer-motion` entry/exit transitions, animated
  background blobs, Tailwind CSS v4, `lucide-react` icons, responsive layout.

## Tech stack

React 19 · Vite 7 · React Router 7 · Tailwind CSS v4 · Framer Motion · lucide-react · ESLint 9

## Project layout

```
src/
  App.jsx            Routes, auth state, ProtectedRoute
  analysisStore.js   localStorage result store + health-score calculation
  pages/
    Home.jsx         Landing page
    Auth.jsx         Sign-in / sign-up screen
    Upload.jsx       Scan flow, filename guard, simulated analysis variants
    Dashboard.jsx    Scan progress and per-part status
    Report.jsx       Combined report, metrics and recommendations
```

## Getting started

Requires Node.js 20 or newer.

```bash
git clone https://github.com/ebinrobycode/vitamin-ai.git
cd vitamin-ai
npm install
npm run dev
```

Open the URL Vite prints (usually <http://127.0.0.1:5173>).

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build
npm run lint      # ESLint
```

## Roadmap

To make this more than a prototype, the simulated layer in `Upload.jsx` would be
replaced by a real pipeline:

1. An image-classification model per body part (tongue coating, nail beds,
   conjunctival pallor) trained on a labelled clinical dataset.
2. A backend inference service, so model weights and any patient image never sit
   in the browser.
3. Real image validation — detect the body part from pixels rather than the
   filename, and reject low-quality or non-matching photos.
4. Clinical review of every message shown to a user, plus clear disclaimers and
   a referral path to an actual clinician.

## License

MIT — see [LICENSE](LICENSE).
