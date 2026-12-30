# Staywise design language

Read this before building any screen.

**Genre:** Character. The app is about a robot that needs a good human.

## Almo
- A trainee AI, short for "almost right". Eager, very sure of itself, often wrong, never mean, glad to be corrected.
- **Its job:** it gives an opinion in the questions and the learner checks it. It is sometimes right, so ignoring it does not work either. Without Almo there is no lesson.
- **Its story:** it keeps a notebook of what the learner taught it, earns gear by trying careers, and moves from Trainee to Teammate. It is right a little more often as it learns.
- Moods: `happy`, `listen`, `sure`, `oops`, `proud`, `worried`. Every appearance needs a reason and a mood. Never park it in a corner as decoration.
- Its head is a metro station: white, thick black ring. Its body takes the colour of the current line.

## Voice
- Short, dry, first person. "I was 100% sure. I was also wrong. Thanks."
- Almo may joke about itself, never about the learner. No guilt when a streak breaks.
- Explanations (`why`), errors, account and safety text stay plain. Almo does not joke there.
- Never promise that a job is AI-proof.

## Look
- White ground (near-black at night) with flat metro colours. One line colour per screen; only Explore shows all six.
- Green and red mean right and wrong inside questions, nothing else.
- Figtree only: 800 for headings and buttons, 400 and 600 for text.
- Corners: 28px for cards, 20px for answers, full for buttons.
- Spacing steps: 8, 12, 16, 24, 40.
- No emoji, gradients or stat-card grids.

## Motion
- One spring curve (`--spring`) that overshoots once and settles. Almo hops when the learner is right and shakes when nobody was.
- Everything stops under `prefers-reduced-motion`.

## Screens
- One job per screen, one filled button. Secondary actions are links or inside "Path options".
- Design the empty, error and win moments first.
