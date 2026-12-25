# Chapter III: the prototypes

The first part of Chapter III is now built on these rules: see [the Dry Passage](DRY-PASSAGE-REVIEW.md).

Four test rooms for the mechanics of Chapter III. They are on `development` only, they are fetched only when their name is in the address, and they keep their own save. Nothing in them is story: the rooms are temporary and every line in square brackets is a placeholder.

```bash
node tools/serve.mjs
```

Then open one of these. The buttons at the top of the panel move between them.

- http://127.0.0.1:5173/#waterlab
- http://127.0.0.1:5173/#riverlab
- http://127.0.0.1:5173/#companionlab
- http://127.0.0.1:5173/#togetherlab

## What to try

**#waterlab.** Four iron wheels. The feeder lets the west spring in. The red wheel turns the water into the upper or the lower channel. The far spring feeds the same channels from the other end, so with the feeder shut the water runs backwards. *Hold the pool* does what she will do in the story. *Show which way it runs* lays arrows over it.

**#riverlab.** Shallow water he wades. Deep water he crosses by the stones or the slab. A current that bars him until the red wheel turns it away. A raised channel that falls into a lower one, and there two gates: boards, which part her water even when it lies on both sides, and bars, which never do.

**#companionlab.** Walk, run, turn back on yourself, stand still, squeeze through the gaps, bring people in. Then walk east, past the last channel: she stops at the edge until the gate is opened. *Show where she can go* marks the ground open to her.

**#togetherlab.** The eleven moments of the brief, ticked off as they are seen. The line at the top says what to do next, but any order works. To see her cut off: ask her to hold the water at the basin, turn the red wheel, come back beside her, and tell her to let go. Bring it back with the red wheel, or from the west with the wheel by the pool.

## How the water works

`src/water.js` is the rules and draws nothing. `src/waterworks.js` is the look and decides nothing.

- A plan lists channels, springs, outlets and gates. Channels that touch are joined. Each is cut into lengths a quarter of a step long.
- Thirty times a second, water is found again from every open spring through whatever is open and already wet. Lengths it reaches fill one after another. Lengths it no longer reaches empty from the break onward, more slowly.
- A gate has one way (open or shut) or two (it goes by the first or the second).
- Each channel has a kind: `shallow`, `deep` or `current`. `makeFord` turns that into where he may walk. A current that has been turned away is only a wet channel.
- A closed gate parts her water, even with water on both sides. A gate with `grate: true` never stops water or her: it is bars.
- `falls` join the end of a higher channel to a lower one, one way only. Her water is joined through them.
- Direction is simply away from the spring that feeds it, so it turns round by itself.
- A length is dry, wet stone, filling, running off, running, standing, or held.
- `hold` keeps what is there for as long as she holds it. There is no timer.
- No chance is used: the same moves give the same water, every time. A save keeps only the gates, the springs and what is held.

What is seen: ripples that bend into arrows, a bright front as it arrives, foam against a shut gate, boards that lift, wheels with one brass spoke, stone that stays dark for about twenty seconds, and a brighter green for held water.

## How she works

`src/companion.js` decides where she is, when she walks, what she looks at and how she shows it. It knows no story.

- She walks beside him and a little behind, on the side she is already on, and goes behind or uses his own path where there is no room.
- After walking a while she comes up level with him, then drops back. When he runs she falls behind and catches up. Where it is narrow she goes straight behind him.
- When he stops she stops, and moves only if she would be hidden behind him or standing in a channel. If he goes on standing she now and then looks round, looks at a carving near by, or touches the water. Never the same thing twice running, and most of the time nothing.
- While he works something she watches it and him, and does nothing of her own.
- When her water comes back she takes a moment to greet him, once, then walks.
- When he turns back she waits a moment, and steps aside if she is in his way. She is never solid.
- She may use ground within 1.6 steps of water that joins hers. At the edge she looks after him and, once, shows that she cannot come.
- When her water is cut off she looks at him, goes to the bank of what is left, and kneels. Her reflection fades over nine seconds. She stays there, however long it takes, and gets up when water reaches her from either side.
- Asking her for something uses E on her, only when there is something to ask. No new keys.
- `goesWith` in `companion.js` decides whether she comes through a door. A place says in `HERS` where she steps in; without that she stays.
- In the code she is still only the stranger. Her name is in the files of words alone.

## Decided here, for you to change

| | Now | Where |
|---|---|---|
| How far from water she can go | 1.6 steps | `COMPANION.reach`, `config.js` |
| Speed of arriving and leaving water | 2 and 1.1 steps a second | `speed`, `ebb` in a plan |
| How long her reflection takes to go | 9 seconds | `COMPANION.fade`, `config.js` |
| How far she walks from him | about 1.7 steps | `COMPANION.behind`, `beside`, `config.js` |
| Can Vinay wade? | Shallow water, yes. Deep water and currents bar him | `kind` in a plan |
| A shut gate with water on both sides | Boards part her water. Bars do not | `grate` in a plan |

## Limits

- Water has no amount and no pressure. A gate gives all or nothing, two springs that meet stand still between them, and one spring can fill any number of branches.
- Water falls from one level to another and joins there. It never climbs, and pools do not rise.
- She goes only where the next place has water of its own planned for her.
- One companion at a time gets a surface of her own. Others would be drawn like villagers.
- She plans around walls, not around moving people. If somebody walks into her path she slides past them.
- The reflection is the figure turned over. It is right for somebody upright and roughly right for somebody kneeling.
- Water is redrawn eight times a second, like everything else that sways. People move at the full rate.
- Memories replayed by water, the compass as a tool, and the survey drawing were not part of these prototypes.
- Sounds are the ones the game already has. There is none yet for held water.

## Speed

Chromium, 1440 x 900, a software-drawn page on a shared machine, 25 December 2026. *Work* is our own time inside one frame of 16.7 ms.

| Place | Frames a second | Work, usual | Work, 95 in 100 |
|---|---|---|---|
| Village, running, before this milestone | 60.0 | 1.1 ms | 4.6 ms |
| Village, running, now | 59.9 | 1.2 ms | 4.9 ms |
| The caves and the night places, now | 60 | 1.7 to 1.9 ms | 4.0 to 4.4 ms |
| `#waterlab` | 60.0 | 2.4 ms | 3.7 ms |
| `#companionlab` | 60.0 | 2.4 ms | 3.7 ms |
| `#togetherlab` | 60.0 | 4.0 ms | 6.0 ms |

- The village measured before and now is the same within the noise of the machine. The ordinary game downloads 632 KB, 3 KB more than before, and none of the prototype files.
- The rules of the water take about 0.02 ms a step for some 200 lengths, thirty steps a second. Deciding what she does takes about 0.02 ms a frame. Nearly all the cost is drawing: her own surface, her reflection, and one more lamp.
- Going from room to room thirty times keeps no extra memory.
- Not measured: a real laptop, Safari, Firefox, or any phone.

## Tests

`node tests/run.mjs water:`, `companion:` and `labs:` run these alone. They cover connection, three hundred turns of the wheels, reversal, cutting off and restoring from either end, following, turning sharply, walls and gaps, giving way, leaving and coming back, damaged saves, random orders of play, reduced motion, sound off, and the ordinary game being left alone. They say nothing about how it feels.
