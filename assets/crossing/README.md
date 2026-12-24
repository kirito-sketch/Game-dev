# Crossing kit 01 · Prototype

![Painted assets on transparent background](grove.webp)

![Blender geometry inspection](../../docs/reference/blockout.webp)

The second image is an inspection render with loose props placed together. The bridge needs terrain under both ends, surface breakup, lighting, shadows and a river. Bury the portal sides and base in a bank. The background and all paths remain the renderer's job.

## Integration

Load layout.json. Each sprite entry gives top-left pixel crop, normalised ground contact within the crop and proposed card height. Use width = height × crop width / crop height. With standard bottom-left UVs, use offset (x/W, 1−(y+h)/H), repeat (w/W, h/H). Anchor at (u, 1−v) in that convention. Share the atlas across instances, sRGB, start alpha test at 0.48, inspect edge shimmer and avoid lighting the painted highlights twice. Face the fixed camera, give trunks separate small round colliders and leave low plants passable. Keep the path visible when Vinay walks behind a canopy.

The six standalone glTF binaries use metres and Y up. No external textures, physics or rigging. Load only visible props.

| Model | Use |
|---|---|
| bridge | Place origin on walking plane. Span along X from −4 to +4. Use an invisible continuous deck. Use separate solid rail and end-post bounds. Extend ground across the seams. |
| lotus-portal | Origin on threshold. Opening faces +Z. Keep entrance open. Fade the interior behind the trigger. |
| riverbed | Instance below the water. Vary yaw and scale. No player collision needed in inaccessible water. |
| three-cuts | One metre survey marker facing +Z. Use the same three slanted cuts in the diary. |
| compass | 126 mm across, lies face up. Keep the hit area larger than the mesh. Reserve the close-up for story production. |
| sluice | Sliding board for the village. Animate by translation in its guide. Exclude from the forest benchmark. |

## Origin and checks

Original KONERU models from tools/build_crossing.py using Blender 4.3.2. Atlas generated for this project with ChatGPT from our bridge concept and encoded as WebP. Original art direction remains in docs/reference/bridge.png. The local game catalogue surfaced [Emberfall Hollow by Thomas Ricouard](https://x.com/Dimillian/status/2131495034520297508) as a possible comparison for pixel character readability. We used its listing only. No third-party meshes, code, prompts, or textures copied.

From the repository root run `python3 tools/check_assets.py`. To regenerate geometry use `blender --background --factory-startup --python tools/build_crossing.py` in a clean working copy. Regeneration overwrites the six GLBs. File checks do not measure frame rate or verify collision. Test those in the browser.

## Next commissions after scale review

1. Vinay movement test in four directions, then decide whether an animated mesh or directional sprite reads best. Check stride through a turn before making a complete set.
2. Water shader with downstream leaf, depth and foam masks. Use the same interface for dry, trickle and restored states.
3. After the crossing passes, commission the bus door, tanker valve, trough, paper boat, inspection slab, lamp, diary and family portraits. Test one route before dressing the entire village.
