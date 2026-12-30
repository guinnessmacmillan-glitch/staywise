# Staywise design

**Genre:** Character, on a quiet stage. **The gap:** apps about AI are dark, purple and glowing. This one is daylight, clay and people at work.

- **Colour:** paper `#f1eeea`, white cards, warm ink `#1f1d1a`. One accent, hard-hat yellow `#ffc21f`, always as a fill with ink on it. Each place on stage has one yellow thing. Right is yellow with a tick. Wrong is ink with a cross.
- **Type:** Gabarito, one family. **Shape:** 32 sheets, 16 to 20 for things you press. Buttons have a solid lower edge and sink.
- **Material:** matte clay. 28 people in `src/worlds.ts`, each with clothes and tools for their job. Almo is the only robot.
- **Movement:** people are built from joints in `src/stage/people.ts` and moved by springs in `src/stage/scene.ts`. Eyes move first, then the head, then the body. They walk in, breathe, shift weight and fidget. Reduced motion shows stills.
- **Almo:** very sure, often wrong, happy to be corrected. The learner's job is to catch it.
- **Voice:** short, plain, a little dry. No promises that any job is safe.

## Learning

Skills come first. Ten paths go from general to specific, and each job opens when its two paths are finished (`needs` in `shared/progress.ts`).

A lesson is an example in three shots, a teaching card, then a mix: pick, sort, order, spot, match, build a sentence, type a word, write an answer. Missed questions come back at the end. Every lesson ends with something to do that day.

Writing is checked by looking for a few words, not by AI. So the app shows a strong example, and the learner can say "mine covers it".

The method behind this look is in `.claude/skills/premium-app-look`.
