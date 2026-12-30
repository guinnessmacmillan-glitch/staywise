# Staywise (working name)

Short, game-like lessons that help people explore careers working with AI, then build the skills for one.

## Run it

    npm install
    npm run dev          # app on http://localhost:5173, API on :3001
    npm test             # types, lesson content, progress rules, API
    npm run build && npm start   # production, on :3001

Needs Node 22.18 or newer. `PORT` and `DB_PATH` are optional. In production, serve it over HTTPS (the login cookie requires it) and keep `DB_PATH` on a disk that survives restarts. Behind a proxy, set Express `trust proxy` so login limits see real addresses.

## Where things are

- `shared/careers.ts`, `shared/units.ts`: all careers and lessons. Edit these to change content. In a `choice`, the first option is the right one; the app shuffles.
- `shared/progress.ts`: XP, streaks and unlocking, all worked out from the list of finished lessons.
- `shared/almo.ts`, `src/Almo.tsx`: Almo the robot, its notes, advice and drawing. `DESIGN.md` has the rules for its voice and the look.
- `server/`: accounts and saved progress (Express, SQLite).
- `src/`: the React app. Works without an account; guest progress moves into an account at sign-up.
- `npm run build:preview`: one HTML file without accounts. Every push to `main` publishes it to GitHub Pages (`.github/workflows/pages.yml`).

## Not built yet

Password reset and email verification (need an email service), reminders, payments, app store versions.
