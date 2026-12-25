# Watching somebody play

A small mode for whoever is running a playtest. It is on `development` for review, and is not on the live site.

## How to run one

1. Open the game with `#playtest` at the end of the address. On your own computer: `node tools/serve.mjs`, then `http://127.0.0.1:5173/#playtest`. Or use the preview that Vercel builds for `development`, signed in to Vercel.
2. Press **Start a session**, then hand over the keyboard. The player sees the ordinary title screen and chooses New Game.
3. Say nothing. Write down where they stop, what they say aloud, and what they think is happening. The numbers cannot tell you that.
4. When they are done press **F9** (on some laptops Fn and F9). *End session* on the title screen does the same.
5. Read the results, and save them as JSON or CSV. **Leave playtest** goes back to the ordinary game.

Every session begins with an empty journey and the usual settings. Your own saved game and settings are put aside and not touched. If the page is closed or reloaded in the same tab, the session goes on. If the tab itself is closed, what was counted is under *Past sessions*, but that session does not go on.

## What is counted

| | |
|---|---|
| Playing | Time in the world, in the puzzles and in the journal. Not films, the pause menu, settings, or another tab |
| No key or click for 30 s | Part of the above. They may be thinking, reading, or out of the room |
| Looking for the way on | Part of the above. Only while the player is free to act and nobody is speaking, and only what is past the first 30 seconds since they last got any further. Finding a clue or reaching the next step counts as further. Walking does not |
| Time for each place, objective and step | An objective is what the player reads on the screen. A step is finer: one objective may have several |
| Wrong tries | The lid with the discs wrong, a dull knock, the wrong crack, a stone that does not hold, pulling the compass out, a boar that gets round him, a page or map left where it does not fit |
| Hints | Those that came by themselves, and those asked for with H or a button. Each step of help is one |
| Conversations | Only those the player starts, and with whom |
| Journal, films, Suri | Times opened. Watched or skipped, and how far in. Not offered, offered, or asked for |
| Last objective | The last one on the screen, and whether they reached the end |

## Privacy

Everything is kept in this browser's own storage until it is deleted there. Nothing is sent. There are no cookies, no name, no email, no typed text, no picture and no sound. Each session has a number and the time it began. Keep any list of who was which number on paper.

## How it is made

`src/notes.js` is where the game mentions that something happened; nobody listens in the ordinary game. `src/playtest.js` and `src/playtest-count.js` are fetched only when `#playtest` is in the address. The words are in `src/data/playtest.js`. The single-file preview does not include this mode.
