"""Which of the painted pictures the game uses, which it does not and why, and what is still missing: python3 -B tools/art-report.py
Reads the packs as they are in assets/illustrated, the lists in tools/art.py and the ART line of each scene, and writes
docs/illustrated/ART-REPORT.md. The reasons are the only thing kept here by hand; a picture with neither a use nor a reason is an error."""
import re
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
code = (ROOT / 'tools/art.py').read_text().split("if __name__ == '__main__':")[0]
art = {'__file__': str(ROOT / 'tools/art.py'), '__name__': 'art'}
exec(compile(code, 'art.py', 'exec'), art)
ABOUT, THINGS, CAST, FAR = art['ABOUT'], art['THINGS'], art['CAST'], art['FAR']
PLACES = 'velaneri house field fork valley cave passage gallery divide pool stand yard lesson court gate village meadow home restored'.split()
WHERE = {p: re.findall(r"'([\w-]+)'", re.search(r'export const ART = \[(.*?)\]', (ROOT / f'src/scenes/{p}.js').read_text())[1]) for p in PLACES if p not in ('valley', 'restored')}
WHERE['valley'], WHERE['restored'] = ['cast', 'cast-2'], WHERE['village']

BETTER = 'Drawn in code, in the painted colours. '
WHY = {
    'vinay-sit-se vinay-sit-nw': 'He never sits down in the game. Kept for a scene that needs it.',
    'person-watchman-2-se person-watchman-2-nw': 'There is one watchman in the story, and he wears the first uniform.',
    'bus': 'It faces the other way across the screen from the one that drives through Velaneri, and its door cannot open. The bus stays in code.',
    'gate-frame gate-board wheel-stone wheel-iron brass-lever latch trapdoor valve boards turning-pillar great-drum': BETTER + 'It moves, or its position is the state of a puzzle, and the painted one is a single still.',
    'compass paper-boat staff lantern-shelf': BETTER + 'It is held in moving hands or carried by the water, and turns. The lantern is the approved one from the Hidden Valley.',
    'stone-round stone-thick stone-flat lotus-slab-raised stepping-stones': 'Belongs to the Hidden Valley, which is approved as it is.',
    'puzzle-box-close-shut puzzle-box-close-open': 'The close-up has three discs that turn. The painted lid has them fixed.',
    'channel-dry channel-lining paddy field-bund': BETTER + 'Water rises and falls in it along the exact cells the puzzles use.',
    'floor-slabs floor-oxide granite-block granite-wall granite-doorway wall-lime cliff-top': BETTER + 'It has to fit walls, openings and channels to the pixel, and one tile repeated would show.',
    'house-door window-barred': 'The painted houses bring their own doors and windows; indoors the light through the window is drawn with it.',
    'wall-lane fence-thorn fence-wire poles-wires pipe': BETTER + 'It runs for long distances, with corners, and joins itself there.',
    'yard-things-washing': 'The washing moves in the wind and is drawn in code.',
    'muggu': 'The muggu is part of the story, with a pattern of its own.',
    'relief-gate': 'The last gate shows a sign that is a clue, and opens. It stays in code.',
    'trough trough-round': 'No place has one. Adding it would put something useless among things that can be used.',
    'cliff-left cliff-right root-arch-1 root-arch-2 broken-arch': 'On the hill an arch or a ledge would look like a way on. The ruined arches stand far off under the halls instead.',
    'foreground-leaves': 'Leaves close to us would cover him and the way.',
    'root-curtain moss-hangings': 'The roots in the halls grow where the walls and openings need them, in code. The painted fringe repeated.',
    'leaves-fallen bats river-stones-5': 'Tried, and left out: small things that added noise and nothing to see.',
    'granite-pillar-pipes': 'The pipes would lead nowhere. In the gate and the court the pipes are clues.',
    'room-things': 'Its small vessels are there already, from the brass set.',
    'slab-bridge': 'The two crossings are part of the approved valley and of a puzzle.',
    'hills-day hills-night': 'The view looks down from 30 degrees and never reaches a horizon. The night forest behind them is used below the fork.',
}
why = {i: t for k, t in WHY.items() for i in k.split()}
MISSING = [
    ('Walking frames for everybody but Vinay', 'Each has one picture from the front and one from behind. `cast.js` takes them apart and moves them.'),
    ('Vinay running, crouching, reaching, carrying, wading, with a staff', 'The approved standing picture taken apart, as in the valley. Walking is painted, eight frames each way.'),
    ('Amma and Dev when they were young', 'The same two pictures with darker hair, and a khaki shirt for Dev.'),
    ('The bus from the other side, with a door that opens', 'Drawn in code.'),
    ('Gates, wheels, levers and latches in motion', 'Drawn in code.'),
    ('Diary pictures and the small pictures beside dialogue', 'As in Classic.'),
    ('The title and the films', 'Classic in both editions, as decided.'),
]


def base(i):
    return re.sub(r'-(se|nw)$', '', i)


uses = {}
for pack, things in THINGS.items():
    for name, v in things.items():
        uses.setdefault(v[0], []).append(pack)
for pack, names in CAST.items():
    for i in ABOUT:
        if base(i) in names or i in names:
            uses.setdefault(i, []).append(pack)
uses['cave-depth'] = ['halls']
used, unused = [i for i in ABOUT if i in uses], [i for i in ABOUT if i not in uses]
lost, both = [i for i in unused if i not in why], [i for i in used if i in why]
if lost or both:
    raise SystemExit(f'no reason given: {lost}; used, but with a reason not to be: {both}')
places = lambda packs: sorted({p for p in PLACES for k in packs if k in WHERE[p]}, key=PLACES.index)
size = lambda pack: sum(f.stat().st_size for f in (ROOT / 'assets/illustrated' / pack).iterdir()) / 1024
packs = [p for p in ['valley', 'vinay', *THINGS, *CAST]]
count = lambda pack: len(json.loads((ROOT / f'assets/illustrated/{pack}/manifest.json').read_text())['sprites'])
sheets = {n: [i for i in used if ABOUT[i]['source'] == n] for n in sorted({v['source'] for v in ABOUT.values()})}

out = f'''# What became of the painted pictures

Made by `tools/art-report.py` from the packs themselves. Change the reasons there, not here.

Of the {len(ABOUT)} pictures in art pack 01, **{len(used)} are in the game** and {len(unused)} are not, each for a reason below. All were cut again from the original sheets at the size they are seen, by `tools/art.py`; the people keep the cut-outs of the pack, which are already at that size. The sheets and the pack stay in `docs/illustrated/art-pack-01/` and are never fetched.

## What is fetched

| Pack | Pictures | Size | Fetched in |
|---|---|---|---|
''' + '\n'.join(f"| `{p}` | {count(p)} | {size(p):.0f} KB | {'every place' if p in ('valley', 'vinay') else ', '.join(places([p]))} |" for p in packs) + f'''

All of it together is {sum(size(p) for p in packs) / 1024:.1f} MB. Nobody fetches it all at once, and a Classic player fetches none.

## Used

| Picture | From | Pack |
|---|---|---|
''' + '\n'.join(f"| {i} | {ABOUT[i]['source']} | {', '.join(uses[i])} |" for i in used) + '''

## Not used

| Pictures | Why |
|---|---|
''' + '\n'.join(f"| {', '.join(k.split())} | {t} |" for k, t in WHY.items()) + '''

## Still missing

Nothing here stops anybody from playing. It is what would be worth painting next, the most useful first.

| Picture | What stands in for it |
|---|---|
''' + '\n'.join(f'| {a} | {b} |' for a, b in MISSING) + '''

## Changed by the code

- **The company's mark** is laid over the painted tank and tankers, as in Classic, because the paintings came without it.
- **Vinay's walk** wears the head of his approved standing picture in every frame, so that he does not change as he stops. The shirt is a tenth lighter to match it, and in three frames from behind the near arm has the colour of the other five.
- **Houses** take the wash of the wall and the direction of the roof that each has in the story.
- **Trees and shrubs** lose some green while the country is dry, and have all of it after the rains.
- **Buildings** are straightened a little to stand on the ground as this game draws it.
'''
(ROOT / 'docs/illustrated/ART-REPORT.md').write_text(out)
print(f'{len(used)} used, {len(unused)} not used, {len(packs)} packs')
