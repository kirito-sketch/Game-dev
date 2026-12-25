# The lotus door: review notes

Status: waiting for Arun's review. On `development` only. The automatic checks below say that it works, not that it looks or sounds right.

## Evidence

- [The whole scene in one take, real time, with sound](review/lotus/scene.mp4): from the middle of the bridge to "You folded it badly."
- Parts of the same take: [the compass and the door](review/lotus/compass.mp4), [the torn page](review/lotus/page.mp4), [the survey](review/lotus/survey.mp4), [the stranger](review/lotus/stranger.mp4)
- [Kavya's boat in the reunion](review/lotus/boat.mp4)
- Stills: [the far bank](review/lotus/far-bank.png), [the chamber](review/lotus/chamber.png), [the compass](review/lotus/compass.png), [the two drawings](review/lotus/survey.png), [the stranger](review/lotus/stranger.png)

Recorded in a cloud browser at 1280 x 720 with real clicks and keys. That machine has no graphics card, so the recording is less smooth than the game.

## What changed

**Saves.** Still one journey for each browser, with nothing outside it. If the browser refuses to store, is full, or has no storage, the game plays on until the tab is closed and the title says so in one line. Damaged saves are repaired where possible, and never stop the game. New Game asks before it replaces a journey.

**The boat.** Kavya folds it from a pale blue Vardhana receipt, with the faint mark and her star. Vinay makes the last fold and it comes out crooked. The water puzzle works as before. A journey that began before this change gets one extra line at the end, so the boat is still recognised.

**The door.** The compass is in plain sight, holding the slab up. Pull it and the slab comes down, so he lets go. The three stones can be examined, carried and tried at any point after he crosses, in any order, before or after the compass is found, as follows:

| Stone | What the player sees |
|---|---|
| Rounded | Sits for a moment, the door leans on it, it rolls out and away over the paving |
| Thick | Knocks twice against the edge of the slab and stays in his arms |
| Thin | Slides in flat. The slab settles on to it with a little dust, and the compass comes loose |

Hints come at 40, 85 and 130 seconds of being stuck, and only while the door is unsolved.

**The two drawings.** Drag, or arrow keys and WASD. Turn with the buttons, the wheel, or Q and E. Letting go near the right place is enough. The survey lights each shared mark as it meets, then shows his channel running through the part marked solid rock. "Lift the survey" shows the drawing underneath again.

**The stranger.** No name, no glow, no music of her own. The place goes quieter, she looks up, turns the boat over and says one line. It is held for three and a half seconds, then black. It happens once.

## Checks

Chromium only, in a cloud browser.

| Check | Result |
|---|---|
| All tests | 95 passed, 0 failed |
| New tests | The scene from end to end with a mouse, and again with a keyboard, reduced motion and the sound off. Stones in every order. Fitting, near misses and wrong turns in the diary. The boat. New Game, Continue. Storage refused, full and missing |
| Reload | Every step of the far bank and the chamber, in the middle of seven door actions, and six saves that could not really happen. The compass, the step and the door always agreed. No stone was lost |
| Edges | The far bank and the chamber, at five window sizes each: no blank pixel, Vinay always in the picture |

Speed on the same machine, one after the other, laptop size:

| Place | Approved build | This build |
|---|---|---|
| Village, running | 59.9 fps, work 1.20 ms | 60.0 fps, work 1.30 ms |
| House | 59.8 fps, 2.30 ms | 59.8 fps, 2.30 ms |
| Field | 60.0 fps, 2.30 ms | 60.0 fps, 2.20 ms |
| Fork | 60.0 fps, 2.10 ms | 60.0 fps, 2.30 ms |
| Valley | 60.0 fps, 2.10 ms | 60.0 fps, 1.90 ms |
| Far bank | | 60.0 fps, 2.20 ms |
| Chamber | | 60.0 fps, 2.20 ms |

Work is the usual (median) time to draw a frame. The first view of the chamber is ready in about a quarter of a second. These were taken just before one last small change, to when the prompt under the door appears. Download 591 KB, was 508 KB. Memory after three trips between the valley and the chamber, with the diary opened each time: 10.7 MB. After twelve: 10.8 MB.

## Decisions for Arun

1. **Lines I wrote to fill gaps.** Pushing the door: "It moves. I can't hold it and reach under it." The stones: "Smooth as an egg. The river had this one.", "Heavy. As thick as my leg.", "Thinner than the others, and flat both sides. A bit of the old wall." After they are tried: "All right. Go home, then.", "It won't even start to go in.", "There. That's got it." In the chamber: the table, the cuts, the footprints, and "It's his oilcloth. There's a page in it, folded small." The edges of the map: seven short lines. All are in `src/data/valley-dialogue.js` and `src/data/cave-dialogue.js`.
2. **One line removed.** On the bridge he used to say "Amma's counting cups. And this is just running." The new crossing lines say the same thing better.
3. **The Chapter II card** still reads as approved. The brief calls the chapter "The Hidden Trail". Say if you want the card changed.
4. **One added objective.** "Go under the lotus door", between taking the compass and the chamber.

## Known limits

- Not tested in Safari or Firefox, or on any physical device. Phone and tablet sizes were only emulated.
- Nobody has played it without knowing the answer. My own recorded route, knowing every answer and skipping nothing important, takes 3 minutes 10 seconds. Four to six minutes for a first player is an estimate.
- The compass is kept and shown in the diary. It does nothing yet.
- After the end card he can walk about the chamber, but she is gone and the passage has nothing more in it.
- The sound was measured and recorded, not judged by ear.
