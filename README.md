# KONERU: The Hidden Trail

A South Indian folklore adventure about a missing grandfather and a river that must reach the last house.

![The title screen](docs/review/opening/title.png)

## Play

Needs [Node.js](https://nodejs.org/) to serve the files. Nothing to install.

```bash
node tools/serve.mjs
```

Open http://127.0.0.1:5173/. Any static host works too, because the game is plain files.

Move with WASD, the arrow keys, a click or a tap. Hold Shift to run. E or Space interacts. Escape pauses. J opens the diary once Vinay has it. H asks for a hint. M turns the sound off and on. Best on a desktop or laptop, with headphones.

## Current design

[Upstream design and build plan](docs/PRODUCTION.md) · [World map and puzzles • spoilers](docs/UPSTREAM.md) · [Decision history](docs/STORY-CHANGES.md)

The playable build predates this narrative revision.

## Read

- [Review notes: the Dry Passage](docs/DRY-PASSAGE-REVIEW.md), with [the whole scene in one take](docs/review/passage/scene.mp4)
- [Review notes: the lotus door](docs/LOTUS-DOOR-REVIEW.md), with [the whole scene in one take](docs/review/lotus/scene.mp4)
- [Review notes: movement, the bus, the longer opening and sound](docs/SOUND-REVIEW.md)
- [How the sound works](docs/AUDIO.md) and [credits](CREDITS.md)
- [Current direction, rules and code map](CLAUDE.md)
- [Review notes: Amma's story and the night patrol](docs/NIGHT-PATROL-REVIEW.md), with [the whole evening in one take](docs/review/night/evening.mp4)
- [Review notes: opening and Grandfather's House](docs/OPENING-AND-HOUSE-REVIEW.md), with the [whole journey so far in one take](docs/review/opening/journey.mp4)
- [Review notes: Velaneri](docs/VELANERI-REVIEW.md)
- Words, for editing: [Velaneri](src/data/velaneri-dialogue.js), [the house](src/data/house-dialogue.js), [the opening](src/data/opening.js), [Amma's story](src/data/story.js), [the field](src/data/field-dialogue.js), [the fork](src/data/fork-dialogue.js), [the valley](src/data/valley-dialogue.js), [the chamber](src/data/cave-dialogue.js), [the passage](src/data/passage-dialogue.js), [the diary](src/data/journal.js), [menus and hints](src/data/interface.js)
- English recording scripts: [the opening](docs/recording/OPENING-SCRIPT.md), [Amma's story](docs/recording/STORY-SCRIPT.md)
- [Checklist](docs/CHECKLIST.md)
- [Opening beats](docs/OPENING.md) and the [current story, with ending spoilers](docs/STORY.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

Older Three.js material in `docs/RENDERING.md`, `docs/archive/` and `assets/crossing/` is kept for history.
