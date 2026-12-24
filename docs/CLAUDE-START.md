> **Superseded, December 2026.** KONERU is now an isometric pixel-art game drawn in Canvas. Kept for history. See [CLAUDE.md](../CLAUDE.md).

You are the lead game engineer on KONERU. This is a fresh session. Arun owns creative approval. ChatGPT handles game direction, story and art. Your job is to build and test one playable forest crossing so we can choose how the game should look in motion.

Use https://github.com/kirito-sketch/Game-dev.git on development. Fetch the latest branch, check for local changes, fast-forward safely and report the starting commit. Preserve other work. The old kirito-sketch/koneru-gmae repo is read-only reference. Ignore earlier ZIPs and briefs.

Read CLAUDE.md, AGENTS.md, docs/RENDERING.md, docs/CHECKLIST.md and assets/crossing/README.md. Read docs/STORY.md and docs/OPENING.md for context. Open docs/reference/bridge.png at full size. Inspect the atlas, layout and GLBs. Run python3 tools/check_assets.py. Read the three project workflows under .claude/skills.

Proceed with implementation in this session. Build one real Three.js scene with responsive Vinay movement, solid collision, flowing water, touch and keyboard controls and a reversible cave interaction. The crossing is a test from Act II. The full story starts in the village. Leave the campaign untouched.

Follow the comparison protocol in docs/RENDERING.md. Make A, B and C switchable in place. Start with B selected. Keep the route, camera, animation and lighting comparable. Give me a playable preview, matching stills, real-time motion evidence where possible, measured performance, regression results and your recommendation. Label untested devices and any placeholders honestly.

Use free tools only. No purchased assets, credits, new audio, extra levels, production deployment or merge to main. Update the checklist and document the run commands. Commit and push to development only, verify the remote commit and stop for my review. If GitHub write access is unavailable, deliver the runnable project and a patch instead.
