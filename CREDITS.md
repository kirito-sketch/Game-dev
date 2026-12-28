# Credits

Every third-party thing in KONERU, and what it is allowed for. Full notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Created and directed by Arun. Story and game direction by Arun with ChatGPT. Programming, pixel art, music and sound by Claude.

## In the game

| What | Where here | Source | Licence |
|---|---|---|---|
| Renderer techniques | `src/renderer.js` and the files listed in the notices | Pixel Plays, Amir Mushich | MIT |
| Water, flame and small effects | `src/effects.js` | PixelFX, Patch and Hugo Duprez | MIT |
| Sample builder for sound effects | `zz()` in `src/sound/synth.js` | ZzFX 1.4.0, Frank Force | MIT |
| 46 spoken lines | `assets/audio/voice/*.mp3` | Made offline with Kokoro-82M, hexgrad | Apache 2.0 |
| Painted opening film and arrival, on trial | `assets/illustrated/opening/` | Footage supplied by Arun from Google Flow, instrumental made for it, pictures by ChatGPT from that footage | To be checked before release |
| Telugu title | `src/data/lettering.js` | Traced from Ramaraja, Silicon Andhra | OFL 1.1 |

Original to KONERU: all music, all ambience, the other instruments, every sound's settings, the pixel font, the pictures.
There is one music file, below. All other music, and every sound effect, is made in the browser from `src/sound/`.

| File | What it is | Rights |
|---|---|---|
| `assets/illustrated/chapter-one/village-morning.mp3` | The village morning tune. Original instrumental made for KONERU by ChatGPT's Sound tool, with no outside samples, supplied by Arun in `docs/illustrated/opening-drafts/`. Re-encoded to MP3, otherwise unchanged | Made for this game |
| `assets/illustrated/chapter-one/` | Places, people and things painted for this game by ChatGPT, cut and re-encoded without loss by `tools/rooms.py` | Made for this game |
| `assets/illustrated/opening/opening.mp4` | The opening film, its music and its voice, supplied by Arun | **Not confirmed.** It shows a small mark that looks like the generator's own. Confirm the licence and replace it with a clean copy before release |

## Used to make it, not included

| Tool | For | Licence |
|---|---|---|
| kokoro-onnx 0.6.1 | Running Kokoro | MIT |
| phonemizer and eSpeak NG | Turning text into sounds for Kokoro | GPL 3. Run on the workbench only, no part of it is in the game |
| ffmpeg | Room, level and MP3 for the spoken lines | LGPL or GPL, run only |

## Looked at and not used

| What | Why |
|---|---|
| jsfxr (Unlicense) | ZzFX already covers the same kinds of sound |
| howler.js (MIT) | It plays files. Most of this sound is made in memory, which Web Audio plays directly |
| ZzFXM (MIT), BeepBox (MIT) | Their notes cannot slide into one another, and this music needs that |
| Kenney audio packs (CC0) | The site could not be reached from the build machine, and nothing turned out to need a recording |
| claude-code-game-studios (MIT) | A way of working, not sound or art. Nothing copied |
| The local sound package, and the music in Pixel Plays | Not licensed for this. Not opened, not copied |

## Adding something

Take only CC0, MIT, Apache 2.0 or Unlicense. Add a row here, the notice in `THIRD_PARTY_NOTICES.md` and, if players should see it, a line
in `CREDITS` in `src/data/interface.js`. CC BY needs Arun's yes first. Anything else stays out.
