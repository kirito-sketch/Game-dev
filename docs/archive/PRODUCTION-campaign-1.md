# KONERU: production progress

> **Kept for reference.** How the released campaign and the two editions were built. The current plan is [PRODUCTION.md](../PRODUCTION.md) and [MIGRATION.md](../MIGRATION.md).

**For the team only. Ending spoilers.** Read this first if a session was interrupted. It says what is being built, in what order, what has been decided, and what is left.

Brief of 25 December 2026: finish the whole campaign on `development`, from "You worked it out." to the credits, without stopping between chapters. `main` stays untouched. The next review is the entire game, New Game to credits.

## Where it stands

| # | Milestone | Scenes | State |
|---|---|---|---|
| 1 | Chapter III, the rest | `gallery`, `divide`, `pool` | built |
| 2 | Chapter IV, The Stolen River | `stand`, `yard`, `lesson` | built |
| 3 | Chapter V, The Last Gate | `court`, `gate` | built |
| 4 | Chapter VI, The Last House, ending, credits | `village`, `meadow`, `home`, film `ending`, `restored` | built |
| 5 | Final review: whole walkthrough, saves, performance, documents | | done, released 25 December 2026 |

To resume: `git log`, this table, then the "Left to do" list at the end.

## The plan, place by place

**The Turning Gallery** (`gallery`). One stream, two needs. The cistern has to be full to lift a stone bar off the great drum. The race has to run to turn the drum and raise the door. Fill the cistern, turn the stream to the race, and the cistern runs out before the door is up: the bar drops and the drum jams. Seeing that is how he learns why two are needed. Then Nerali can be asked to hold the cistern.

**The Divided Channel** (`divide`). A current he cannot wade. Turning it aside opens his way and empties the pool she stands in. She fades, and says his name. A gate on either bank brings her water back. She comes over to him along the last link.

**The Memory Pool** (`pool`). She catches the diary before it falls in, and folds a boat from the blank corner of her own copy of the survey. The compass gives north, the drawing is turned to agree with it, and then the drawing says which of three plain sluices leads to the old well. The right one runs, and the water shows two things it saw. The lower water uncovers a pipe with a blue band. He photographs it for Kavya.

**The tanker stand** (`stand`), morning. Three tankers with numbers Suri can read, Kavya's register, and a tally of what left the hill. The loads that never arrived are marked by comparing the two.

**The Vardhana yard** (`yard`), after dark. One watchman with a torch, and cover to stand behind. Being seen costs a few steps. Two inspection gates and two gauges show that the village falls when the works line opens. In the hut, the dispatch permit is matched to the order in the diary. The copies are sent before he goes further.

**The lesson** (`lesson`). A playable memory: two bamboo poles in the green village. It teaches guard and sidestep, and then the yard asks for both.

**The court** (`court`). River, lotus, yali. The brass lever is the only test. The water shows how far it got. The shrine and one water memory say the same order in different ways. The right order washes the silt off a carving.

**The relief gallery** (`gate`). The confrontation, in saved steps: words, first exchange and first latch, what the water kept, the silence, second exchange with her holding the current, last latch, the power going, the fall.

**The village** (`village`). The water runs in from the hill and reaches the well. The first puzzle again, with enough this time: the board has a middle notch that was no use while the channel was dry. Kavya writes the households on a slate.

**The fields** (`meadow`). Suri's field gate, goodbye at the boundary stone, the paper boat and the last bend.

**Home** (`home`), that evening. The compass, the brass pot under the old spout, three taps and three back.

**The ending** (`src/film/ending.js`), some weeks later in green. Then the name, the credits, and the choice to walk through the village, watch again or go to the menu. Continue leads to the village from then on (`restored`).

## The look, camera and sound of play

Approved by Arun on 26 December 2026 and rolled out to every place and the title, on `development`. The films were left as they are. What changed and what was measured: [VISUAL-REVIEW.md](../VISUAL-REVIEW.md), section 8.

## Two editions

**Decided the same day: Illustrated becomes the default once it is complete and approved. Classic stays as a choice, and its characters are redesigned after that, not before. See [ART-DIRECTION.md](../ART-DIRECTION.md).**

Asked for by Arun on 26 December 2026. Classic is the approved game, unchanged; the commit to go back to is `5021a26`. Illustrated is painted. Arun approved the Hidden Valley the same day, and the other seventeen places followed in one run from art pack 01: [MILESTONE-1.md](../illustrated/MILESTONE-1.md). It is on `development`, waiting for his approval. How it is built: [ARCHITECTURE.md](../illustrated/ARCHITECTURE.md).

## Decisions taken without asking

- Memories play in the place where the water saw them, in its own colours, not as separate films. It is what she can do, and it needs no cutaway.
- Defence uses the action key and walking. No new controls. A mark on the ground shows every swing before it comes. A miss costs only ground, each miss gives longer to answer, and Settings has a switch for more time.
- Nobody has health. Nobody is killed or badly hurt by Vinay.
- What cannot be known yet is never in a file that is loaded earlier: the last chapters' words and code are fetched only when the story gets there.

- The compass only ever gives north.
- Nerali stays at the memory pool while he is above ground, and is waiting in the court. Dry land is not hers.
- Basha and the drivers cut the power from outside. The watchman is locked in the store, unharmed, and complains about it.
- Water comes to the village before the fields, because the channel does. So Chapter VI goes gate, village, fields, home.
- The spout in the house had been plastered over in the dry year. Amma opened it that afternoon.
- The journey is marked finished before the last pictures start, so closing the browser during them loses nothing.
- A journey that is finished shows "The ending" in the main menu. Nobody else sees it.
- Heard lines: only Raghava's remembered ones, and three in the last film.

## Left to do

Nothing of the story is left to build. What waits:

- Arun's review of the whole Illustrated Edition, then the change of default. What is left to polish: [MILESTONE-1.md](../illustrated/MILESTONE-1.md).
- Changes from Arun after playing the released campaign. See [CAMPAIGN-REVIEW.md](../CAMPAIGN-REVIEW.md).
- First-time players with `#playtest`, then changes to difficulty and words.
- Safari, Firefox and real devices.
- A listen from start to end, for the mix and the new heard lines.
