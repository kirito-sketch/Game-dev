# Releases

`main` is the live site: https://game-dev-omega-nine.vercel.app

| Date | Commit on `main` | What |
|---|---|---|
| 25 December 2026 | `899ff5c` | The lotus door, and help for a new player. Built from `b627712` |
| 24 December 2026 | `4da9206` | Up to the hidden valley, with sound |

## 25 December 2026

**To go back:** promote the deployment of `4da9206` in Vercel, or revert the merge on `main` with `git revert -m 1 899ff5c` and push. A journey saved in the newer version may have reached the chamber, which the older one does not have; it would open in the village.

**Checked before**
- `development` clean. 123 tests passed.
- The dead end at the three cuts: made with the old build, shown to be stuck there, then opened in the new one and played on.
- All 23 steps of the story that a live save can be in, carried from the old build to the new. Seventeen were made on the live site itself. Vercel then began to challenge the automated visits, so the other six were made with a local copy of the same commit.
- The files as Vercel serves them, opened plainly: title, opening, sound, walking, M, H, the hint button, pause, Continue, journal.
- The films, their words, the title and the arrival by bus: not one line changed.

**Checked after, on the live address**
- All 102 files are the same, byte for byte. Documents, tests and tools are not served.
- The same plain run through title, opening, sound, walking, hints, pause, Continue and journal. No errors, and nothing contacted but the site itself.

**Not checked:** Safari, Firefox, real phones and tablets. Sound was measured, not listened to.
