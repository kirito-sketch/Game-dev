# Amma's story and the night patrol: review notes

Status: ready for Arun's review. New lines are a working draft, except Amma's story, which is Arun's text. No physical device has been tested.

## Evidence

- [The whole evening, one take](review/night/evening.mp4): from the old well to the bridge, with real mouse and key events and no cuts
- [The same evening in an upright phone layout](review/night/evening-phone.mp4), played with touch events
- Stills: [Amma's story](review/night/story.png), [the field, the fork and the valley](review/night/places.png), [on a phone](review/night/phone.png)
- [Recording script for Amma's story](recording/STORY-SCRIPT.md), [timed cues](recording/story-cues.json), [subtitles](recording/story.srt)

Recordings are real time, without sound, made in a cloud browser. The phone layout is emulated.

## PixelFX: what is used, and where

PixelFX has 244 effects, MIT licensed. The movement of twelve was adapted into `src/effects.js` and redrawn with our own pixels, dither and colours. No files were copied.

| Effect | Where |
|---|---|
| Ripples | Village channel and leak, round every paper boat, the title tank, the opening, Amma's spring, the fork, the river |
| Splash | The water bursting back in the village, the spring breaking open |
| Drip | The village spout once the tap is shut, the water woman's hair |
| Waterfall | The hidden valley |
| Candle | Every lamp and lantern, replacing the old flame |
| Fireflies | Title, field, fork, valley |
| Drifting fog | The fork, and below the falls |
| God rays | The sun through the hole in Grandfather's roof |
| Falling leaves | The neem in the village, the opening |
| Bat wings | The village at dusk, the title |
| Landing dust | Running feet, and the boars |
| Ripple rings, on rock | The knocking, so that the puzzle can be seen while the game is silent |

Left out: combat, magic, science fiction and interface effects. They would not belong in Velaneri.

## The story

**Evening.** Listening at the well no longer ends the game. The light goes while Vinay walks home. A save that stopped at the well carries on from here.

**Amma's story.** 77 seconds, eleven shots, drawn live. It can be skipped and paused, and with reduced motion each shot is a still. Its words are those in STORY.md.

**Suri's field.** Chapter card, then the spare lantern. Boars walk away from the light and Kavya holds the gap. Nobody can fail: after a while Suri says how, and in the end the boars leave by themselves. Then the tracks, full of water, and the boat that slipped away uphill.

**The fork.** The prints go left to a puddle. A leaf comes from bare rock on the right. The knocking can be tried at three places; the two wrong ones say which way to go. Three taps, a silence, three back. Vinay explains it away as a pipe, then says one word anyway.

**The valley.** Roots part, and there is a river. He can stop on the bridge for as long as the player likes. On the far bank is a door with a lotus over it.

**Where it stops.** On the bridge. The door is shut and nothing about it is explained. The compass has not appeared.

## Tests

`node tests/run.mjs`: 71 passed, 0 failed, in Chromium. New ones cover:

- The whole evening from the well to the bridge, once with a mouse and once as an emulated phone. The boar herding and one step at the fork are steered by the test, not by clicks.
- Every solid object and every spot in the three new places, and no blank pixel at five window sizes.
- Amma's story: length, every line on time, skip, stills with reduced motion, and back to the same chair.
- Saves at the new steps, and a journey that stopped at the well.
- The single-file build. It had stopped starting during this work and nothing noticed, so now it is run each time.

Tests are not visual approval.

## Speed

Measured in the same cloud browser. The phone is a 390 x 844 layout with the processor slowed four times, not a real phone.

| | Laptop, 1440 x 900 | Slowed phone layout |
|---|---|---|
| Evening house, field, fork, valley | 60 | 55 to 58 |
| Village, bus arrival | 60 | 43 to 53 (last build: 51 to 52) |
| Village, running | 60 | 54 to 57 (last build: 52 to 58) |
| Download, uncompressed | 413 KB | 413 KB (last build: 307 KB) |

Lamplight was rewritten during this work. Before that, the new scenes ran at 47 to 52 on the slowed phone.

## Known limits

- No physical phone or tablet, Safari or Firefox has been tried.
- Silent, as asked. New cues are announced for the tin plate, the lantern, each knock and tap, and the roots.
- The boars are shapes in the millet rather than close studies. They read best near a light.
- Vinay cannot go home from the field, the hill or the valley during this chapter.

## For Arun and ChatGPT

1. Do the king, the sage, the builder and the water woman look right for this story?
2. Is walking the boars out enjoyable, or should it be shorter?
3. Suri's children are called Lali and Chinna for now. Keep, or rename?
4. After three knocks come back: is “It’s a pipe. Pipes echo. That’s all that is.” and then “Thatha?” the right amount?
