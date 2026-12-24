# Velaneri: review notes, second pass

Status: ready for Arun's review. The pixel style was approved after the first pass. This presentation has not been approved by anyone yet.

## Evidence

- [Before and after](review/before-and-after.png), both at 1440 x 900
- Stills: [desktop](review/desktop.png), [phone upright](review/phone-portrait.png), [phone sideways](review/phone-landscape.png), [tablet](review/tablet.png), [Kavya at the tap](review/tap-closing.png)
- [Walk](review/walk.mp4): the whole street end to end, then the hill lane and the far side of the stall, showing the camera at its limits
- [Water puzzle, desktop](review/puzzle.mp4) and [upright phone layout](review/puzzle-phone.mp4)
- [The whole world in one picture](review/whole-world.png). Players never see it like this.
- First pass, for comparison: [review/first-diorama](review/first-diorama)

Recordings are real time with real key, mouse and touch events, without sound. They were made in a cloud browser, not on a phone.

## What changed

- **World.** 800 x 520 game pixels of village and farmland instead of 360 x 280 on paper. The middle keeps its layout. Around it: red and black soil fields, stubble, a dry lined channel, more tiled houses, thatched sheds, haystacks, stone and wooden fences, poles and wires, tamarind, coconut and palmyra trees, granite boulders, a bullock cart, buffalo, goats, hens and crows.
- **Camera.** Fixed angle. Small dead zone, eased following, whole game pixels only. In the water sequence it frames the culvert, boat, tap and both people. Reduced motion turns easing off.
- **Size.** Vinay is 25% larger at 1440 x 900, and about 2.3 times larger on an upright 390 x 844 phone.
- **Edges.** Walls, fences, fields and the channel hold the player. At both road ends and up the hill lane Vinay says why he turns back.
- **Foreground.** Leaves part around Vinay. Behind a roof he shows as a checkered outline, as before.
- **Interface.** Objective panel with icon, prompt, parchment dialogue with name tabs, pause icon, and an original pixel font.
- **Walking.** He steps round people instead of stopping dead against them. This was an old fault, found while recording.
- **Text.** All dialogue is in `src/data/velaneri-dialogue.js`, marked as a working draft.
- **Vardhana Waterworks.** A mark on the tank: a drop held in a V. Nothing in the scene comments on it.

## Setting

Velaneri is fictional, placed in rural Telangana: red chalka and black regur soils, stacked granite, lime-washed houses with tiled roofs and raised floors, and a red and white Narayanpet-style sari border on a neighbour. The palmyra trees and the muggu design come from general knowledge and should be checked by someone who knows the region.

## Tests

`node tests/run.mjs`: 29 passed, 0 failed. New in this pass:

- No blank pixel, and Vinay always in the picture, from about 215 standing places covering the walkable village, in five window shapes
- All four corners filled, and even square pixels, in eleven window shapes from 360 x 640 to 3440 x 1440
- Dead zone, steady following, whole-pixel movement
- Culvert, boat, tap, Kavya and Vinay in view and clear of the interface through the water sequence, in four window shapes
- Kavya not hidden by the tank
- Saves from the first pass load at four story steps
- Road ends, walking round people, interface fit

Automated tests are not visual approval.

## Performance, before and after

Headless Chromium in a cloud container, running the full width of each village. Slowing a cloud CPU is only a rough stand-in for a phone.

| | Laptop before | Laptop after | Slowed phone layout before | Slowed phone layout after |
|---|---|---|---|---|
| Frame rate, running | 60 | 60 | 60 | 58 to 59 |
| Frame rate, bus arrival | 60 | 60 | 58 | 51 |
| Work per frame running, median / p95 | 1.5 / 4.0 ms | 1.5 / 5.7 ms | 6.3 / 19 ms | 7 / 26 ms |
| Playable after | 0.24 s | 0.42 s | 0.8 to 1.0 s | 1.5 s |
| Download, uncompressed | 110 KB | 170 KB | 110 KB | 170 KB |
| JS heap | 13 MB | 26 to 28 MB | 15 MB | 25 to 30 MB |

The slowed phone loses about 7 frames a second during the arrival, while the rest of the world is still being drawn in the background.

## Known limitations

- No physical phone or tablet, Safari or Firefox has been tried.
- Silent, as asked. `src/audio.js` still announces cues.
- Reloading during the water sequence skips to its result.
- The game loop still imports this one scene directly.

## Needed from Arun and ChatGPT

1. Does this now feel like a full place? What still looks wrong?
2. Is Vinay the right size on desktop and on a phone?
3. Rewrite or approve the dialogue, including the new lines where Vinay turns back.
4. Is the Vardhana mark right to carry onto pipes, vehicles and papers later?
