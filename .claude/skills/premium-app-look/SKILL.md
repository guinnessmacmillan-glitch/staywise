---
name: premium-app-look
description: Design or restyle an app, site or game so it looks made by people and worth paying for, not generated. Uses measured colours and layouts from Structured, Flighty, Duolingo, Finch, Tolan, Opal, Calm, Bevel, Partiful and others. Use this whenever someone asks for a UI, landing page, mobile app, dashboard, game or redesign, or says a design looks cheap, generic, boring, "vibe coded" or "too AI", or asks for neutral colours with one that stands out, a premium feel, a mascot, better animations or something "like Duolingo", "like Opal" or "like Flighty", even if they never mention a skill or a style guide.
---

# Premium app look

Generated interfaces look alike because every choice in them is the average choice: a purple gradient, glass cards, an emoji greeting, four stat tiles, a mascot parked in a corner. Apps that people pay for make a few unusual choices and repeat them everywhere. This skill is a way to find those choices, and a set of measurements so they rest on something real.

The one finding that matters most, from measuring ten successful apps: **a quiet stage, and exactly one thing in colour.** In Structured the accent covers about 2 to 4% of the screen. In Opal the interface is near-black rock, and all of the colour is inside one gem.

## 1. Pick one genre

Mixing genres is what makes an app feel like nobody decided. Ask what the person should feel, then choose:

| Genre | Feels like | What carries it | Signature moment | Look at |
|---|---|---|---|---|
| Quiet | In control | Type and space on a neutral page | One, e.g. a timeline | Structured, Flighty |
| Character | Cared for | A character with a job, a story and moods | A big celebration | Duolingo, Finch, Tolan |
| Atmosphere | Somewhere else | One full-screen material or object, slow motion, few words | The object reacting | Opal, Calm, Endel |
| Data | Informed | Colour that means something, rings and gauges | Numbers counting up | Bevel, Copilot, Strava |
| Loud | Invited | Huge expressive type, the person's own content | Making it theirs | Partiful, Once |

You can borrow one move from a second genre (Staywise is Character on a Quiet stage). Two is a muddle.

Read `references/apps.md` for the measured colours, proportions and layouts of the chosen genre before picking your own. Learn the proportions. Do not copy another company's palette, logo or character.

## 2. Write the design language first

Before any screens, write a short `DESIGN.md`. Decisions made once stay consistent; decisions made per screen drift.

- **Genre, and the gap**: what do the others in this category all do, that this one will not?
- **Colour**: walls (2 or 3 neutrals), ink (a warm or cool near-black, not `#000`), one accent, and what the accent is allowed to touch
- **Type**: one family, four sizes. A scale seen in the Quiet genre: 34 bold, 22 semibold, 15 medium, 11 label. Go bigger for older readers or the web.
- **Shape**: one corner radius for cards, one for buttons
- **Material**: the one thing nobody else in the category owns (clay, paper, rock, ink, light)
- **Motion**: how things arrive, and what happens on a win
- **Voice**: three lines the app would say, and three it never would

Choose the accent from the subject, not from taste. A hard-hat yellow for a work app has a reason, so people remember it.

## 3. Five rules for every screen

1. **One job per screen.** Cover the screen and ask what the person does next. If there are two answers, make it two screens.
2. **One system.** One font family, one icon set, one spacing scale. Mixed ones are the fastest way to look cheap.
3. **Motion that settles.** About 0.6 seconds with a slight overshoot, then still. Characters are the exception: they breathe, blink and look around, because a frozen character looks broken. Respect reduced motion.
4. **Copy like a person.** Compare "Access denied" with "You set this rule yesterday. Past you was right."
5. **Design the moments that usually get skipped**: empty, loading, error, offline, and the win. These are where people decide whether anyone cared.

## 4. Put the accent on a budget

- Neutrals do the layout. The accent marks the one thing that matters now: the main button, the current step, the thing just earned.
- If two things on a screen are accented and they are not the same idea, take it off one.
- A pale accent (yellow, lime, sky) works as a fill with dark text on it. It fails as text on white, so do not use it there.
- Never let colour be the only signal. Add a tick, a word or a shape.

Then measure instead of guessing:

```bash
python3 scripts/palette.py screenshot.png --accent "#ffc21f"
```

It lists the main colours, how much of the screen is strongly coloured, and the accent's share. For a Quiet or neutral look, aim for under about 15% including big buttons, with everything else low in saturation. Character screens can go higher (Duolingo's path measured about 18% coloured, on a 73% white page). Illustrations count too, so crop them out if you only want to check the interface.

## 5. If there is a character

The character has to be the product, not a sticker on it. It needs a job, a flaw, and something it learns. Check that it reacts to what the person does, that it appears at the size of an actor and not an icon, and that the app would lose something real without it.

For 3D or drawn people: give them different ages, hair, skin, clothes and tools that belong to their work. Real joints (elbows, knees, a waist) allow weight shifts and gestures. Move the eyes first, then the head, then the body.

## 6. Check it like a stranger

Take real screenshots at phone and desktop sizes and look at them. Then ask:

- Could this be any other app if I changed the logo? If yes, the signature is missing.
- Is anything here only because it is usual: a gradient, a glow, glass, an emoji, a pill label above a heading, a row of three equal cards? Remove it or give it a reason.
- Does text sit on top of artwork anywhere? Move it or fade the artwork.
- Do the wrong-answer, empty and error screens look as cared for as the home screen?

Fix what you find and look again. One round is rarely enough.
