# Double Decision — themed edition

A free speed-of-processing / divided-attention brain-training game built on the
**Useful Field of View (UFOV)** paradigm. That's the task used in the speed-training
arm of the ACTIVE trial.

You keep your eyes on the centre while two things flash at once. You name the item
in the centre, then point to where a solid target appeared among hollow look-alikes
around the edge. An adaptive staircase shortens the flash as you improve. Your score
is the display time (in ms) you can handle at about 79% accuracy.

![All symbols](docs/symbols.png)

## Play it

**No install needed:** download [`play/Double Decision.html`](play/Double%20Decision.html)
and double-click it. It opens in your web browser and works offline. Progress saves in
that browser, so use the same browser each time and don't move or rename the file.

## Features

- **10 scene options:** Shapes, Road trip, Garden, Fruit stand, Birdwatching, Under the
  sea, Outer space, Card suits, Butterflies, and **Surprise me** (a random scene each level).
- **Hard mode:** 4 look-alike choices in the centre instead of 2, in every scene.
  Best times are kept separately.
- **Themed masks:** the post-stimulus flash is made of each scene's own items.
- **Training plan:** an ACTIVE-style schedule (10 core sessions about twice a week, then
  booster rounds at about 11 and 35 months), with a daily minutes tracker and a calendar.
- **Progress chart:** threshold over time for each stage, in Classic or Hard mode.
- **Surprise me picker:** shuffle between all themes, or only the ones you choose.
- **5 stages:** more target positions, wider spread, and more decoys.
- Colour choices, sound effects, live streak counter, light and dark themes.
- Keyboard: `A`/`←` and `L`/`→` in Classic mode, `1`–`4` in Hard mode.

### Design rules every scene follows

- Both (or all four) centre options share **one colour**, so the player judges by shape,
  never colour.
- The target is **solid**, and decoys are the **same shape, hollow**, so the player must
  resolve fill, not pop-out.
- Backdrops are drawn faintly so they never compete with the stimuli.

## For developers

```bash
npm install
npm run dev            # local dev server
npm test               # unit tests (Vitest)
npm run build:single   # one self-contained HTML file in dist/index.html
npm run gallery        # symbol sheet page in dist-gallery/gallery.html
```

- Scenes, artwork and look-alike sets: `src/scenes/scenes.tsx` (shapes/road art in
  `src/components/Glyphs.tsx`)
- Trial timing and staircase: `src/engine/`
- Trial loop: `src/state/useTrialRunner.ts`
- Saving: browser `localStorage`. When the page runs inside Claude, it also syncs to the
  user's private Claude artifact storage (`src/storage/cloudSync.ts`); elsewhere that sync
  is skipped.

## About the science

The ACTIVE trial's speed-of-processing training was linked to fewer dementia diagnoses
over 20 years in adults 65+ (Coe et al., 2026, *Alzheimer's & Dementia: TRCI*). **This
version has not been tested or validated.** Its stimuli, timing and screen geometry
differ from the research software (for example, target distance scales with screen size
rather than being fixed in degrees of visual angle, and browser timing floors at about
50 ms). Treat it as a free practice game, not a medical intervention.

## Credits

Based on **Double Decision** from [Rebuild Your Focus](https://github.com/jonathanleane/rebuildyourfocus)
by Jonathan Leane (MIT licence). Themed scenes, Hard mode, themed masks, sounds, streaks
and cloud saving were added in this edition.
