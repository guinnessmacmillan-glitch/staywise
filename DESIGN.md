# Staywise design language

Read this before building any screen.

**Genre:** Character standing in Atmosphere. A living robot, lit like a film, in a world you step into.

## Almo
- A trainee AI, short for "almost right". Eager, very sure of itself, often wrong, never mean, glad to be corrected. Almo is "it".
- **Its job:** it gives an opinion in the questions and the learner checks it. It is sometimes right, so ignoring it does not work either.
- **Its story:** asleep in the dark until the learner wakes it. It earns gear by trying careers and moves from Trainee to Teammate.
- Moods live in `src/faces.ts`. Every appearance needs a reason and a mood.
- White gloss shell, black glass visor, and an **opal core** that glows brighter as it learns. Opal is our one owned material: use it for precious things only.

## The stage
- One 3D scene sits behind the whole app. A screen makes room with `<Perch>` and the camera glides there. Never add a second canvas.
- Six worlds in `src/worlds.ts`. Each has its own light, weather and floating objects. The world's lead colour is the only accent on its screens.
- Text sits on the dark lower part of the shot. Add a scrim before you shrink the picture.
- It must still work without WebGL (flat Almo) and with reduced motion (still frames).

## Lessons
1. **Example:** three film shots. The situation, what the AI did, what the person did. Marked as made up.
2. **Idea:** one short teaching card.
3. **Questions:** catch Almo's mistakes.
4. **Back to the example:** what made that person hard to replace?
5. **Your move:** one real thing to do today. It joins the learner's playbook.

## Voice
- Short, dry, first person for Almo. It may joke about itself, never about the learner. No guilt when a streak breaks.
- Explanations, errors, account and safety text stay plain.
- Never promise that a job is AI-proof.

## Look and motion
- Always dark. Gabarito only: 700 for titles, 600 for headings, 400 to 500 for text.
- Green and red mean right and wrong, nothing else. No emoji, no stat-card grids.
- One job per screen, one bright button.
- `--glide` for things that arrive, `--spring` for things you touch. Captions arrive word by word.
