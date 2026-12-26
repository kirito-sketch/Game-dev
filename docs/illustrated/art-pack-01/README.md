# KONERU · Illustrated art pack 01

Start with [KONERU-Art-Claude.zip](KONERU-Art-Claude.zip). This handoff is for the Illustrated Edition on development. Classic and live settings stay unchanged.

1. From the repository root, run the following in a shell with unzip available.

```sh
pack=docs/illustrated/art-pack-01
work=$(mktemp -d)
unzip -q "$pack/KONERU-Art-Claude.zip" -d "$work"
cat "$work/KONERU-Art/START-HERE.md"
```

2. Inside the extracted KONERU-Art directory, inspect preview.png, scenes.json and assets/illustrated/painted/manifest.json. There are 165 PNGs across 111 inventory entries. These are static art inputs. Keep existing movement, water, puzzle logic and effects where needed. The scene list is a placement guide, not a loader.
3. The [source directory](source/) alongside the ZIP holds all 20 original sheets and backgrounds. For full-pack relative paths, copy it into the extracted KONERU-Art directory. Keep the originals and ZIP outside the shipped build.
4. Compare in motion against the Hidden Valley benchmark. Check silhouettes, screen edges, occlusion, anchors, interaction reach, story clues, and day and night readability. Verify both editions before release.

Archive SHA-256 `bae15a38b0523a7946bf47fe8bd346c88e882548cf246918e8e82d0acdf63a05`.
