# Grandfather’s house • art check 02

Use background.png at 1:1 with a 642 × 362 crop. This is a fresh interpretation of home.png. The placement is approximate. The dry bed is intentional. Water states, the separate wet line, Amma and adjoining scenes come later. A faint old stain is already painted below the spout.

Read layers.json for all 31 foreground PNGs. Place each at (0,0), sort by ascending baseline and insert the actor at foot Y, in front at equality. Do not flatten the proof into the game. Posts, leaves and the branch are separate art. Masonry and banana masks repeat the underlying pixels for occlusion. Those elements are fixed in place. The sloping pieces are at most 96 px wide. Use nearest sampling.

Read walk-mask.png as raw RGB at the foot anchor. Black and blue block movement. White, red and green are walkable. Check these points in projected screen pixels measured from top left.

| Point | Use |
|---|---|
| 20,550 | Green to lane |
| 72,552 | Suggested arrival from lane |
| 345,395 | Red for Amma |
| 520,515 | Red to inspect pool |
| 625,411 | Red to inspect channel wall |
| 1005,100 | Green to quiet channel |

height.png uses grey 0, 10, 20 and 30. Feet already follow the projected steps. Do not subtract height again when rendering in picture coordinates. Keep a separate contact shadow, suggested #48241E at 33% in sun and #131A28 at 22% in shade.

Review the step edges, narrow passage near the wall and the three post bases in play. Only the art and static connectivity have been checked. No new gameplay is included.

The channel exit occupies y 80–105. Trigger on entry from below, before Vinay reaches the upper frame edge. Spawn at (995,131) on return. The new bank-stone.png closes the lower-right end of the path and uses baseline 639. The background and step heights are unchanged. Use layers.json directly, with no extra depth corrections from the earlier test.
