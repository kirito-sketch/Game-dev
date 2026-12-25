# Chapter III: what the engine can do, and what it would need

For Arun and ChatGPT. **Contains story spoilers from [STORY.md](STORY.md). Keep it out of the runtime.** Nothing here has been built. It adds no events and no lore. Where the draft leaves something open, it is listed as a question at the end.

## In short

Everything the draft asks of Chapter III can be done in the present style, with the present renderer, and with nothing paid for. No part needs a new engine.

| | Verdict | Work |
|---|---|---|
| Somebody who walks with Vinay | New, moderate. The largest piece | L |
| Talking while walking | Mostly there | S |
| Water that can be opened, closed and rerouted | New as a shared system. Done once by hand in the village | L |
| What she can do through water | Follows from the water system | M |
| Puzzles for two | Follows from both | M each |
| Old stoneworks: gates, turning stones, feeders | New drawing, known methods | M |
| Reactions and expression | Poses are there. Some new ones, and a rule for eyes and heads | M |
| Water that repeats a moment | Known methods, one new way of drawing | M |
| Saving and the journal | Small additions, with one hard rule | S |
| Speed | Room to spare, with two things to watch | S |

S is a small part of a milestone, M a fair part, L most of one. These compare the pieces with each other and are not dates.

**My strongest advice: build water first, then her.** Where she can go is decided by where the water is. If she is built first she will be built twice.

## What the draft asks for

From Act III, and the continuity rules:

- She asks to be called Nerali. She wants the lower steps wet again. He wants the man who carried the compass.
- Vinay opens a dry feeder. She steps into its trickle and appears behind the grate.
- She holds the current while he turns a stone.
- She will not go through a dry arch.
- At a fork he can cross alone, and sees her reflection fading behind him. The side channel can be reopened from either end.
- She saves the diary from a spill, and folds a boat.
- Water passing over a stone repeats a moment it witnessed.
- She moves through connected water, can hold **one** current, and can show what that water saw. She **cannot** make water, work a machine, find dry objects, or see into pools that are cut off.

That last list is a gift to a programmer. It is a complete set of rules, and nearly all of it can be worked out from one question: *which water is joined to which?*

## 1. A companion who travels with Vinay

**There now.** People have a body, a gait that never slides, turning, pointing, waving, sitting, talking, and paths from place to place (Dev, Amma). `world.route()` finds a way round anything. Moving people are already solid. The stranger exists as a figure in the chamber.

**Missing.**
- *Following.* People walk paths written for them. Nobody follows.
- *Belonging to no place.* People are made by each scene and vanish at the door. She has to come through it.
- *Not being in the way.* A person is a wall 0.22 wide. On a narrow bridge she would block him.

**How I would do it.** One new file, `src/companion.js`, owning one person and a short list of moods: *follow, wait, go to, hold, in the water, talk*. `main.js` keeps her and gives her to each scene, as it does with Vinay. A story asks for things (`her.goTo(spot)`, `her.hold(gate)`, `her.wait()`) and never moves her itself.

Following:
- He leaves a trail of the places he has stood. She walks it, about 1.6 to 2.4 behind. A place he has stood is always one that can be stood in, so she cannot be caught on a corner.
- She stops when he stops, a little to one side, chosen so that the camera sees both.
- She breaks into a run when more than 4 behind, and slows before she arrives. If she is far out of the picture she may be moved, but never while either end can be seen.
- When he turns back in a narrow place she steps aside, or they pass through one another's edge. She should never stop him. Her width applies to other people and not to him.
- `route()` is only called when the trail does not serve, and at most a few times a second.

**Measured.** A route takes under 1 ms in most cases, and up to 7 ms at worst (the valley, right across). That is acceptable once, and not every frame. A second walking figure cost less than I can measure in the fork and the chamber, and about 1 ms in the valley in a strict test that redraws everything each frame. The budget is 16.7 ms.

**Risk: medium.** Companions fail in small ways: blocking, dithering, talking at the wrong time. It wants its own test, a plain empty room, before it meets any story. The pretend player would then walk every scene with her and fail if he is ever held up, or if she is ever stuck for more than two seconds.

## 2. Talking while walking

**There now.** Lines marked `auto` appear and pass without stopping him, and there is a voice for each person. Recap, hints and the boars all use them.

**Missing.**
- *A queue with manners.* At present the last line wins. Ambient talk needs to wait for hints, warnings and events, give way to them, and be dropped if its moment has gone.
- *Triggers.* A list in `src/data/` of: where, when, after what, once or not, how long to wait after the last one.
- *Staying close.* Talk begins only when she is within about 4 of him, and holds if he runs ahead.

**Rules I would suggest.** Never over a puzzle he is working on. Nothing that is needed for the way on may be said only while walking, because it can be missed. If something important is said on the move, it goes in the journal as well. At least 20 seconds between remarks.

**Risk: low.**

## 3. Water as a system

This is the piece everything else rests on.

**There now.** In the village, water runs along three stretches, each with a wet part and a speed, and the boat and the sound follow it. It is right, and written for that one place. `terrain.js` draws rivers, stepped banks and pools anywhere, always full.

**What is needed.** `src/water.js`, with no drawing in it:

- *Stretches* (a line with a length and a slope), *joints* (forks, basins), *gates* (open, shut, or held), and *sources*.
- From those it works out, a few times a second: which stretches are wet, how far the front has reached, which way it runs, and **which are joined**.
- Water fills and drains over time, so that it can be watched. It is a set of simple rules and not a simulation: the same gates always give the same water. A puzzle can then be tested completely, by trying every arrangement of its gates.

Drawing it reuses what is there. `carved()` already collects every water pixel once, when a place is made. Each pixel would also carry its stretch and how far along it lies, as in the village. Showing water arrive is then a comparison for each pixel, eight times a second. Nothing has to be baked again.

**Limits.** The banks must be cut when the place is made. Water can come and go inside a channel that was drawn. It cannot flood ground that was not cut for it, unless we lay a thin film over the top, which is possible for the "spill" and for wet floors. Depth is one level for each stretch.

The village should stay as it is. It is approved, saved games depend on it, and moving it would gain the player nothing.

**Risk: medium**, all of it in the look of the moving front. I would show it on its own first.

## 4. What she can do through water

With "which water is joined" answered, each of her rules is short:

| In the draft | In the engine |
|---|---|
| Moves through connected water | A place she can reach is one whose stretch is joined to hers |
| Will not pass a dry arch | Her route ends there. She says so, once, and waits |
| Appears behind the grate | She goes down in one wet place and comes up in another that is joined |
| Holds one current | A gate marked *held*. Asking for a second lets go of the first, and it is seen to |
| Fades when she is cut off | Joined to nothing: her reflection thins over some seconds. Going back always mends it |
| Shows what water witnessed | A stone marked with a memory. It plays when that stretch runs over it |
| Cannot do the rest | There is simply no action for it, and one line each if he asks |

**Going into the water.** The figure dissolves downwards into rings, and rises the same way. The renderer already dissolves things by dither, and `effects.js` has rings and splashes. No new kind of picture is needed.

**Her reflection.** The draft turns on it, and it does not exist yet: water shows no reflections at all. Two ways:
1. Draw her upside down, broken by the ripples, only where there is water. About the cost of one more person. **Recommended.**
2. Real reflections of everything. Expensive, and not in keeping with the style. No.

**Keep it safe for a first-time player.** Fading must never fail or time out, by the rules already in force. It is a feeling and a reason to turn back.

## 5. Puzzles for two

**There now.** Interactions with a place to stand, things to carry and set down, close-ups, the four steps of help, wrong tries that say why, saving at each step.

**What makes them two-handed.** He asks; she does; he sees it done; he acts; it is let go. The prompt can carry it with no new menu: standing at a gate she can reach, *E · Ask her to hold it*. No wheel of commands and no second character to steer.

Shapes the system would support, all from the draft, for ChatGPT to use or not:
- She holds a current so that a stone can be turned in still water.
- He opens a feeder to give her a road to somewhere he cannot go.
- Both ends of one channel, so that being apart can be mended from either.

**What designers should know.**
- One held current and three gates give 2 x 2 x 2 x 4 = 32 arrangements. A machine can check them all for dead ends in no time. I would ask that every puzzle pass that check.
- Four gates at once is about the most that can be read at this size of picture.
- The answer should be seen in the water. Every gate should visibly change something at once, or within about 3 seconds, inside the same picture.
- On a laptop the picture is about nine seconds' walk from side to side. A cause and its effect should be no further apart than about half of that, or they need a camera lean or a sound.
- The compass could be used here. Nothing yet says what it does.

**Risk: medium**, in design rather than in code.

## 6. Old waterworks

Parts that can be made once and used in Chapters III to V. All are drawn in code, from the shapes in `props.js`, `terrain.js` and `cave.js`, in the stone and moss already approved.

| Part | Moves | Reuse |
|---|---|---|
| Channel with stone lips, dry, damp or running | Water only | Everywhere |
| Feeder with a plug or a flat stone | Lifts and drops | The lotus door's stone |
| Sluice: a slab in two grooves | Up and down | The door's weight and dust |
| Turning stone with a cut through it | Quarter turns | New. Needs four drawings, or to be drawn live |
| Grate | Still | New, simple. Wants a clear view of whoever is behind it |
| Stepped tank, dry to full | Water level | The title screen's tank |
| Spout and basin | Water only | The falls |
| Witness stone | Lights as water passes | New, simple |

Things that move are drawn live and are not baked. Up to about twenty small ones in the picture is comfortable; the village already draws more than that in cloth, animals and people.

They should follow what the story says of the builder: steps, turns for each house, a home and a path for the water. Nothing that looks like a machine from a fantasy.

## 7. Reactions and expression

**There now.** Crouch, reach, wave, point, sit, hold, talk, turn to face. Moods (happy, sad, surprised, angry) change the voice.

**The limit to design around.** A head is only a few pixels wide in play. A face cannot carry a feeling. Bodies, distance, timing and sound can, and so can the close-up pictures.

Worth adding, in order: turning the head without the body; looking at what is being talked of; arms folded; stepping back; crouching by water with a hand in it; looking at her own feet; sitting on a step. Each is a pose with an easing, like those we have, about as much work as the pointing arm.

- *Glances.* She looks at him, at the water, and at what matters. It is the cheapest thing on this page, and does the most to make somebody seem alive.
- *Barefoot, and wet.* Prints that dry, from the fork. They can say where she has been.
- *Closer.* The opening is framed closer than play and reads faces well. One or two short scenes framed like that would suit a turning point. It is a cut, and not a zoom, so the rule about the camera holds.

**The memory in the water.** Young Raghava and Dev, with a tape between them. The people can be the opening's, drawn in a few pale water tones and broken by ripples, over a few seconds, where they once stood. It is new, but it is only another set of colours. It must stop well before the later truth, and it must not be proof of anything that happened since.

## 8. Speed and size

At 1440 x 900 all places now run at 60 frames a second, using 1 to 1.7 ms of each 16.7 for a typical frame, and under 4.5 for all but one in twenty. In a strict test that redraws the plants and water on every frame instead of eight times a second, the valley takes 10 ms, against about 4 in the fork and the chamber. That difference is mostly water and green.

| | Cost | Watch |
|---|---|---|
| Her | Up to about 1 ms | Nothing |
| Following | Next to nothing on the trail, 7 ms for the worst new route | Never each frame |
| Moving water | Like the valley, which has the most water now | **The heaviest thing.** My judgement: no more water in one picture than the valley has |
| Reflection | One more person | Only when in view |
| Loading | Each new place adds about 1.5 s of quiet work in spare time, and 6 to 12 KB to download | More than one place beside this one |
| Memory | Level over repeated trips, about 11 MB | Places are kept once visited. At ten or more, let go of the far ones |

**Desktop only**, as decided. Phones are not measured here. The numbers are from Chromium in a container, so they compare well with each other and say less about any one laptop.

## 9. Saves and the journal

**There now.** One journey for each browser. Every scene saves its own steps, items and clues are shared, and unknown fields are ignored. Saves from the first public build were tested against this release, all 23 steps of them.

**To add.** Beside `scenes`, one entry for her (where she is, whether she is waiting, what she holds, what she has said), and one for each place's gates. Only the gates are saved; the water is worked out again, so the two can never disagree. An older save without them starts with sensible values.

**The hard rule.** After any reload, at any moment: she is somewhere she can stand, on his side or with a wet way to him, and nothing is held that cannot be let go. If not, the place puts her beside him. The present tests for closing at a bad moment would be repeated for each new step.

**Players who finished before this.** Everybody now stops at step `met` in the chamber. Chapter III should begin there, on Continue, with her first line. That is a small change and must be the first one tested.

**Journal.** New entries are lines of data. A small page for the second map would reuse the page puzzle's drawing. Nothing in an entry may be stronger than what Vinay knows.

**Names in the code.** Her name does not appear in anything the browser is given, and the tests enforce it. That has to change in the same step in which she says it, and not before. Files should go on being called something neutral.

## 10. Order I would build in, once designs are approved

1. **Water, alone.** One small channel with three gates in a test place. *Arun looks at how water arrives and leaves.*
2. **Her, alone.** Following in an empty place, then in the valley and chamber. *Arun looks at how she walks beside him.*
3. **The two together.** In and out of water, holding, fading. The first puzzle in rough stone.
4. **Reactions and talk**, with ChatGPT's lines.
5. **The places**, finished, with sound, help, saves and the memory.
6. Playtests with `#playtest`, then review.

The first two do not depend on the writing, so they could begin while it is being settled. I will not start either until told to.

## 11. What I need from you and ChatGPT

About the story:
1. How far does she come? Only inside the waterworks, or back across the valley as well?
2. Does she ever leave him, and may the player leave her behind on purpose?
3. When does she give her name, and does the speaker label change at that moment?
4. What does the water repeat, in what order, and what must Vinay not conclude from it?
5. What does the compass do from here on, if anything?
6. She has "her own old survey copy", and Raghava drew her a map. Does the player get to read it?
7. Does Vinay notice what she is? How long may he go without asking?

About play:
1. How many places? I would suggest two or three of the valley's size, and not one large one.
2. How many puzzles? Three, each adding one idea, would teach *open*, then *hold*, then *mend from either end*.
3. Is asking her always one key at the spot? I recommend yes.
4. The draft gives this act 12 minutes. The first two chapters take a script about 8 and a half minutes, reading every line, without the films. The playtests will tell us what people really take, and that should set the size.

## 12. Where this could go wrong

| | Likely | How it is met |
|---|---|---|
| She gets in his way | Yes, at first | Never solid to him. A test that walks every scene |
| Water that is not understood | Yes | One idea at a time. Every gate shows its effect at once |
| Too much talk | Quite | A gap between remarks. Nothing needed is said only in passing |
| Being cut off feels like failing | Quite | No timer, no loss, always mended from either end |
| The later truth is given away | Must not happen | The word test, extended to every new file, and your reading |
| It is bigger than it looks | Yes | Water and following shown alone before any scene is built |
