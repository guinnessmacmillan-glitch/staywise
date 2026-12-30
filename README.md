# Staywise (working name)

A game-like course on being harder to replace by AI. Ten paths go from the big picture to your own plan. Finish the skills for a job and you can try the job.

## Run it

    npm install
    npm run dev          # app on http://localhost:5173, API on :3001
    npm test             # types, lesson content, progress rules, API
    npm run build && npm start   # production, on :3001

Needs Node 22.18 or newer. `PORT` and `DB_PATH` are optional. In production, serve it over HTTPS (the login cookie requires it) and keep `DB_PATH` on a disk that survives restarts. Behind a proxy, set Express `trust proxy` so login limits see real addresses.

## Where things are

- `shared/course.ts`: the ten paths and most lessons. `shared/units.ts` and `shared/careers.ts` hold the rest. In a `choice`, the first option is the right one; the app shuffles.
- `shared/practice.ts`: the match, build, type and write questions, two for every lesson.
- `shared/stories.ts`: older lesson examples, and the "how to not be replaced" pairs for each job.
- `shared/progress.ts`: XP, streaks, and which paths open which job (`needs`), all worked out from the list of finished lessons.
- `src/stage/`: the 3D scene behind every screen (three.js). `people.ts` builds people, `build.ts` builds places and Almo, `scene.ts` moves them. `src/worlds.ts` says who looks like what.
- `src/faces/*.webp`: small renders of the same people. Make new ones if you change how someone looks.
- `shared/almo.ts`, `src/faces.ts`, `src/Almo.tsx`: Almo's notes, advice, faces and flat drawing. `DESIGN.md` has the rules for its voice and the look.
- `server/`: accounts and saved progress (Express, SQLite).
- `src/`: the React app. Works without an account; guest progress moves into an account at sign-up.
- `npm run build:preview`: one HTML file without accounts. Every push to `main` publishes it to GitHub Pages (`.github/workflows/pages.yml`).

## Not built yet

Password reset and email verification (need an email service), reminders, payments, app store versions.
