# KONERU: the whole campaign, for review

**For the team only. Ending spoilers.** Built on `development`. Nothing here is on the live site.

## What to play

New Game to the credits, in one sitting if you can. Then look at three things from the menu: walk through the village after the rains, watch the ending again, and start a new game.

| Part | Places | What is new to do |
|---|---|---|
| III, the rest | Turning gallery, divided channel, memory pool | One stream for two needs; a current that has to be turned aside, which costs her the water she stands in; the drawing laid against north |
| IV | Bus stand, pump yard after dark, a lesson he remembers | Comparing two records; a watchman with a torch; two gates and two gauges; matching a paper to the diary; guard, step aside, push |
| V | The court under the pumps, the last gate | The order River, Lotus, Yali, from the shrine and from what the water saw; the confrontation in saved steps |
| VI | Velaneri, the fields, home | The first puzzle again with enough for both sides; the field gate; goodbye; the last bend; pot, pipe, three taps |
| After | The ending, the credits, the village restored | Walk, watch again, or go to the menu |

## Playtime

Measured with the pretend player in `tests/walk.mjs`, which uses only a mouse, knows every answer, and runs. Game time is counted by the clock the game itself runs on. Reading is counted at about 3.7 words a second.

| | Minutes |
|---|---|
| Walking and doing | 12.2 |
| Reading 3,256 words | 18.0 |
| The three films (opening 2:11, Amma's story 1:17, ending 0:47) | 4.3 |
| **Straight through, no mistakes** | **about 34** |

That is a floor. Nobody has played it for the first time yet, so the hour in `STORY.md` is still a design aim, not a result. `#playtest` will give the real figure.

## How it was tested

| Check | Result |
|---|---|
| Full regression, 25 December 2026 | 212 passed, 0 failed |
| New Game to the credits by mouse alone, and again by keyboard alone (films skipped) | both reach the credits |
| Every saved step of every place, closed and opened again | nothing lost |
| Help in every later place, and Show Hints off | arrives in four steps; silent when off |
| Wrong tries: the jam, the wrong order, being seen in the yard, bouts lost before they are won | all recover |
| Every setting of every gate in the passage, gallery, divide, pool, court and gate | no way to be trapped |
| Eleven later places at 1440 x 900 | 60 frames a second, drawing work 9 to 11 ms at the 95th percentile |
| Memory over the whole game | 13 MB at the start, 27 MB at the end |

The village and field gates are opened by the story and close nothing off.

All of this was done in Chromium on one Linux machine. Tests say that it works. They do not say that it looks, sounds or feels right.

## Found and mended in this last pass

- The watchman's round passed the place where Vinay comes in. A player who stood still to read was caught without having done anything. The round now stops short of it.
- A place that was built a second time added its water on top of the old. Nothing looked wrong, but memory grew. Water is now laid afresh.
- Every place visited used to stay built for the rest of the session. Now only the present one and its neighbours do.

## Known limits

- Not tried in Safari or Firefox, nor on any physical device. Desktop only.
- Nobody has judged the new sound by ear. The settings and the files are checked, the mix is not.
- The new heard lines (Raghava's remembered ones, and three at the end) are made voices and need your ear.
- All dialogue is a working draft in `src/data/`.
- How hard the watchman and the two bouts feel is a guess until people play them.
- There is one journey for each browser. A new game replaces it.

## Decisions to check

These were made without asking. The full list is in [PRODUCTION.md](PRODUCTION.md).

- Water memories play in the place itself, not as separate films.
- Fighting uses the action key and walking only. No health, and a miss costs ground.
- Water reaches the village before the fields, so Chapter VI goes gate, village, fields, home.
- Nerali waits at the memory pool while he is above ground.
- The main menu shows "The ending" only once it has been seen.
