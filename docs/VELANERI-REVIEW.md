# Velaneri: review notes

Status: ready for Arun's review. The look has not been approved by anyone yet.

## Evidence

- [Recorded playthrough](review/playthrough.mp4): real-time, real mouse and keyboard events, about 100 s, video only
- Stills: [village](review/village.png), [bus arrival](review/bus-arrival.png), [water puzzle](review/water-puzzle.png), [phone upright](review/phone-portrait.png), [phone sideways](review/phone-landscape.png)
- [Side by side with Pixel Plays Cricket](review/comparison-pixel-plays-left.png). The left image is from the Pixel Plays repository, by Amir Mushich and Varun Vachhar.

## Against Pixel Plays

Shared: 360 x 280 canvas, 30 degree orthographic camera, whole-pixel scaling, five-step violet to warm ramps, Bayer dither, long shadows to the right, ragged edge into blank paper, flat undithered people about 25 px tall, plants swaying at 8 fps.

Different on purpose: red earth and terracotta, warm off-white paper, dry straw grass, water sunk below ground level, one busier scene to explore, dialogue. A violet checkered silhouette shows Vinay when something stands in front of him.

## The puzzle

The boat circles from the board to the basin and back to a reed. Sending it under the road takes two things in either order: turn the board, and clear leaves from the culvert. Doing one alone gives a visible, reversible result. Kavya then shuts the tap, the channel drains, and the water comes back out of the culvert by itself.

Changes from OPENING.md: the blocked culvert is new, so the first press cannot solve the puzzle. The delivery tanker is a fixed tank. Dev and Suri are not in this scene. Amma gives the diary clue outside, at the end.

## Tests

`node tests/run.mjs`: 17 passed, 0 failed. They cover arrival, eight directions, stopping, all solid objects, the outer edge, reachability, depth order, conversations, optional objects, both puzzle orders, rapid board turning, reload during the reversal, a damaged save, pause and restart, seven window sizes, emulated touch, and reduced motion. The final suite passed three times in a row, after two checks that measured too early on a busy machine were changed to wait for the page.

## Performance

Measured in headless Chromium in a cloud container, not on a real device.

| | Laptop 1440 x 900 | Phone layout, CPU slowed 4x |
|---|---|---|
| Frame rate | 60 fps | 60 fps |
| Game work per frame, median / p95 | 1.8 / 4.8 ms | 6.5 / 19.1 ms |
| Ready after navigation, local server | 0.25 s | 0.91 s |
| Download, uncompressed | 110 KB | 110 KB |
| JS heap | 17 to 20 MB | 14 to 18 MB |

Slowing a cloud CPU is only a rough stand-in for a phone.

## Known limitations

- No physical phone, tablet, Safari or Firefox has been tried.
- On an upright phone the whole village is about 310 px wide, so people are about 25 px tall. Sideways is about 1.7 times larger.
- Silent. `src/audio.js` announces cues for sound to be added later.
- Kavya can be partly hidden by the tank when she shuts the tap.
- Behind the stall Vinay shows only as a silhouette.
- Reloading during the reversal skips to its result.
- The game loop imports this one scene directly. A scene switch comes with scene two.

## Needed from Arun and ChatGPT

1. Is this the right look and level of detail? What should change before scene two copies it?
2. Dialogue in `src/story.js` is mine, built on the draft. Rewrite or approve it.
3. Kavya is an adult childhood friend here, as in STORY.md. Is that right?
4. On upright phones: keep the whole village in view, or let the view follow Vinay at a larger size?
5. Should the muggu, saris and house colours follow a particular region of Andhra or Telangana?
6. Is the blue-banded tank enough of a first hint at Vardhana Waterworks?
