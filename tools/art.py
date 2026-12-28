"""Cuts the painted sheets into the packs the Illustrated Edition fetches: python3 tools/art.py
Reads docs/illustrated/art-pack-01/source, which is never shipped, and the people from the cut-outs beside it. Writes one sheet and one
manifest for each pack in assets/illustrated. Nothing is painted here: a picture is only cut out, stood upright on the ground the game
draws (which is steeper than the one it was painted on), and brought down to the size it is seen at. Needs Pillow and numpy."""
import io
import json
import sys
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PACK, OUT = ROOT / 'docs/illustrated/art-pack-01', ROOT / 'assets/illustrated'
CUTS = zipfile.ZipFile(PACK / 'KONERU-Art-Claude.zip')
ABOUT = json.loads(CUTS.read('KONERU-Art/assets/illustrated/painted/manifest.json'))

# name: (id in the pack, width it is drawn at, extras). ends: the left end, near corner and right end of its foot, in pixels of the
# sheet. With them it is set on the ground exactly; without, it stands on the middle of its lowest edge. foot: how far up from the bottom it stands
THINGS = {
    'village': {
        'house': ('house-tiled', 176, dict(ends=((922, 795), (1075, 856), (1300, 775)))),
        'grand': ('house-grandfather', 192, dict(ends=((1350, 795), (1428, 850), (1760, 772)))),
        'stall': ('tea-stall', 112, dict(ends=((50, 398), (130, 430), (405, 340)))),
        'shed': ('tin-shed', 118, dict(ends=((650, 268), (768, 310), (930, 262)))),
        'tanker': ('tanker', 124, dict(ends=((20, 765), (165, 828), (432, 735)))),
        'well': ('well', 72, dict(foot=.3)), 'tank': ('water-tank', 58, dict(foot=.14)),
        'haystack': ('haystack', 64, dict(foot=.17)), 'platform': ('watch-platform', 84, dict(foot=.16)),
        'cart': ('yard-things-cart', 74, dict(foot=.2)), 'cycle': ('yard-things-cycle', 42, dict(foot=.16)), 'bench': ('yard-things-bench', 44, dict(foot=.24)),
        'pots': ('yard-things-pots', 34, dict(foot=.18)), 'brass': ('yard-things-brass', 16, dict(foot=.14)), 'clay': ('pot-buried', 18, dict(foot=.14)),
        'drums': ('depot-things', 38, dict(foot=.2)), 'gate': ('fence-bamboo', 40, dict(foot=.1)), 'motor': ('pump-motor', 62, dict(foot=.2)),
        'lamp': ('lamp-post', 26, dict(foot=.03)), 'stones': ('river-stones-2', 40, dict(foot=.2)), 'flat': ('river-stones-3', 40, dict(foot=.3)),
        'buffalo': ('buffalo', 58, dict(foot=.12)), 'goat': ('goat', 28, dict(foot=.1)), 'dog': ('dog-sleeping', 26, dict(foot=.3)), 'hen': ('hens-crows-hen', 13, dict(foot=.08)), 'crow': ('hens-crows-crow', 13, dict(foot=.08)),
        'boar-se': ('boar-se', 40, dict(foot=.14)), 'boar-nw': ('boar-nw', 34, dict(foot=.12)), 'millet': ('millet', 30, dict(foot=.04)),
        'neem': ('neem', 176, dict(foot=.05)), 'tamarind': ('tree-country-tamarind', 176, dict(foot=.05)), 'palmyra': ('tree-country-palmyra', 70, dict(foot=.03)), 'thorn': ('tree-country-thorn', 130, dict(foot=.04)), 'banyan': ('banyan-old', 230, dict(foot=.06)),
        'green': ('shrub-country-green', 54, dict(foot=.1)), 'dry': ('shrub-country-dry', 48, dict(foot=.1)), 'fern': ('fern-small', 46, dict(foot=.12)), 'broad': ('broadleaf', 48, dict(foot=.1)),
    },
    'hill': {
        'forest1': ('tree-forest-1', 100, dict(foot=.04)), 'forest2': ('tree-forest-2', 150, dict(foot=.04)), 'forest3': ('tree-forest-3', 140, dict(foot=.04)),
        'moss1': ('river-stones-1', 56, dict(foot=.2)), 'round': ('river-stones-4', 46, dict(foot=.1)), 'ledge': ('river-stones-6', 56, dict(foot=.2)), 'split': ('river-stones-2', 46, dict(foot=.2)),
        'fern': ('fern-small', 40, dict(foot=.12)), 'broad': ('broadleaf', 42, dict(foot=.1)),
    },
    'halls': {
        'pillar': ('granite-pillar', 30, dict(foot=.09)), 'fallen': ('granite-pillar-fallen', 74, dict(foot=.25)),
        'spires': ('granite-block-spires', 74, dict(foot=.12, top=.16)), 'bank-a': ('cliff-left-bank', 130, dict(foot=.1)), 'bank-b': ('cliff-right-bank', 130, dict(foot=.1)),
        'ruin': ('broken-arch-wet', 116, dict(foot=.12)), 'mouth': ('granite-doorway-wild', 110, dict(foot=.14)), 'steps': ('steps-stone', 110, dict(foot=.12)),
        'lamp': ('bronze-lamp', 16, dict(foot=.06)), 'shrine': ('shrine', 58, dict(foot=.1)), 'yali': ('relief-yali', 52, dict(foot=.04)), 'motor': ('pump-motor', 60, dict(foot=.2)),
    },
    'rooms': {
        'desk': ('desk-grandfather', 78, dict(ends=((928, 362), (1023, 428), (1290, 365)))), 'shelf': ('bookshelf', 54, dict(ends=((1440, 405), (1487, 432), (1680, 378)))),
        'cot': ('cot', 60, dict(foot=.24)), 'trunk': ('trunk', 40, dict(foot=.2)), 'brass': ('yard-things-brass', 16, dict(foot=.14)), 'clay': ('pot-buried', 18, dict(foot=.14)), 'lamp': ('bronze-lamp', 17, dict(foot=.06)), 'box': ('puzzle-box', 18, dict(foot=.25)),
        'neem': ('neem', 176, dict(foot=.05)), 'tamarind': ('tree-country-tamarind', 176, dict(foot=.05)), 'palmyra': ('tree-country-palmyra', 70, dict(foot=.03)), 'thorn': ('tree-country-thorn', 130, dict(foot=.04)), 'well': ('well', 72, dict(foot=.3)), 'green': ('shrub-country-green', 54, dict(foot=.1)), 'dry': ('shrub-country-dry', 48, dict(foot=.1)),
    },
    'court': {'seated': ('relief-figures', 62, dict(foot=0)), 'frieze': ('relief-elephants', 96, dict(foot=0))},
}
# the far pictures: which part of each, and how wide. One of its own pixels becomes about two of ours, and the sky is left out
FAR = {'halls': ('depth.png', (0, 0, 2172, 724), 1629), 'hill': ('forest.png', (0, 150, 2172, 724), 1520)}
CAST = {'cast': ['kavya', 'amma', 'amma-sit', 'dev', 'suri', 'tea-seller', 'pot-woman', 'lali', 'chinna', 'person-villagers-farmer', 'person-villagers-neighbour'],
        'cast-2': ['stranger', 'stranger-kneel', 'raghava', 'vinay-small', 'watchman', 'drivers', 'person-drivers-2']}  # fetched only where they are met
# The second pack, for the new Velaneri. These were painted at the size they are seen at, so they are only laid on a sheet. The ones left
# out are guides, or wait for a test: docs/illustrated/art-pack-02/REVIEW.md
SPRING = ['banyan', 'banana', 'wild-jasmine', 'bank-reeds', 'lotus-pads', 'wet-rocks', 'clay-pots', 'brass-pots', 'reed-basket', 'turn-slate', 'high-water-marker', 'low-parapet', 'lotus-pillar', 'dry-debris', 'silt', 'cut-stone', 'stone-grate', 'brass-cup']
SPRING_FOOT = {'banyan': .05, 'banana': .06, 'wild-jasmine': .12, 'bank-reeds': .06, 'lotus-pads': .5, 'wet-rocks': .2, 'clay-pots': .18, 'brass-pots': .18, 'reed-basket': .24, 'turn-slate': .1, 'high-water-marker': .06, 'low-parapet': .2, 'lotus-pillar': .05, 'dry-debris': .3, 'silt': .5, 'cut-stone': .16, 'stone-grate': .5, 'brass-cup': .1}
RISE = .5  # how steeply the game's ground lines climb across the screen
sheets = {}


def sheet(name):
    if name not in sheets:
        a = np.asarray(Image.open(PACK / 'source' / name).convert('RGBA')).astype(float)
        a[..., 3] = np.where(a[..., 3] > 128, 255, 0)
        if name == 'banks.png':   # this one lies on a pale mauve cloth
            r, g, b = a[..., 0], a[..., 1], a[..., 2]
            a[..., 3] = np.where((r > 172) & (b > 172) & (r - g > 4) & (b - g > 4) | (np.minimum(r, b) > 205), 0, a[..., 3])
        sheets[name] = a
    return sheets[name]


def solid(a):   # only the largest piece, and what lies close to it: loose specks of the cloth go
    on = a[..., 3] > 0
    for _ in range(2):
        n = sum(np.roll(on, s, (0, 1)).astype(int) for s in [(0, 1), (0, -1), (1, 0), (-1, 0)])
        on = on & (n > 1)
    a = a.copy()
    a[..., 3] = np.where(on, 255, 0)
    return a


def shrink(a, w, h):   # each new pixel is the middle of what it covers, with a little of its edge given back
    im = np.dstack([a[..., :3] * (a[..., 3:] / 255), a[..., 3]])
    s = np.dstack([np.asarray(Image.fromarray(im[..., k].astype(np.float32)).resize((w, h), Image.BOX)) for k in range(4)])
    cover = s[..., 3:] / 255
    rgb = s[..., :3] / np.maximum(cover, .02)
    near = (np.roll(rgb, 1, 0) + np.roll(rgb, -1, 0) + np.roll(rgb, 1, 1) + np.roll(rgb, -1, 1)) / 4
    ok = np.minimum.reduce([np.roll(cover, s_, x) for s_, x in [(1, 0), (-1, 0), (1, 1), (-1, 1)]]) > .9
    rgb = np.where(ok, rgb + (rgb - near) * .45, rgb)
    return np.dstack([np.clip(rgb, 0, 255), np.where(cover[..., 0] >= .5, 255, 0)]).round().astype(np.uint8)


def few(a, n=56):   # as few colours as it can do with: calmer, and small to fetch
    on = a[..., 3] > 0
    row = Image.fromarray(a[on][:, :3].reshape(1, -1, 3))
    a = a.copy()
    a[on, :3] = np.asarray(row.quantize(n, Image.MEDIANCUT, dither=0).convert('RGB')).reshape(-1, 3)
    a[~on] = 0
    return a


def stood(a, box, ends):   # sheared and stretched until both edges of its foot climb as the ground does
    (lx, ly), (cx, cy), (rx, ry) = [(x - box[0], y - box[1]) for x, y in ends]
    left, right = (cy - ly) / (cx - lx), (cy - ry) / (rx - cx)
    lean, tall = (left - right) / 2, min(1.22, RISE / ((left + right) / 2))
    h, w = a.shape[:2]
    pad = int(abs(lean) * w) + 4
    out = np.zeros((h + 2 * pad, w, 4))
    for x in range(w):
        d = round(-lean * (x - cx)) + pad
        out[d:d + h, x] = a[:, x]
    return out, tall, (cx, cy + pad)


def cut(name, width, ends=None, foot=0, top=0):
    v = ABOUT[name]
    x, y, w, h = v['box']
    y, h = y + round(h * top), h - round(h * top)
    a, tall, at = solid(sheet(v['source'])[y:y + h, x:x + w]), 1, None
    if ends:
        a, tall, at = stood(a, (x, y), ends)
    ys, xs = np.where(a[..., 3] > 0)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    a = a[y0:y1, x0:x1]
    k = width / (x1 - x0)
    s = few(shrink(a, width, round((y1 - y0) * k * tall)))
    return s, [round((at[0] - x0) * k), round((at[1] - y0) * k * tall)] if at else [width // 2, round(s.shape[0] * (1 - foot)) - 1]


def pack(name, pictures, number=1):   # rows of pictures, tallest first, on one sheet
    wide, x, y, row, where = 512, 0, 0, 0, {}
    wide = max(wide, max(p.shape[1] for p, _ in pictures.values()))
    for n, (p, at) in sorted(pictures.items(), key=lambda q: -q[1][0].shape[0]):
        h, w = p.shape[:2]
        if x + w > wide:
            x, y, row = 0, y + row, 0
        where[n] = {'at': [x, y], 'width': w, 'height': h, 'anchor': at}
        x, row = x + w, max(row, h)
    s = np.zeros((y + row, wide, 4), np.uint8)
    for n, v in where.items():
        (x, y), p = v['at'], pictures[n][0]
        s[y:y + p.shape[0], x:x + p.shape[1]] = p
    folder = OUT / name
    folder.mkdir(exist_ok=True)
    im = Image.fromarray(s)
    if len(im.getcolors(1 << 24)) > 256:   # one palette for the whole sheet, with a place kept for nothing at all
        on = s[..., 3] > 0
        q = Image.fromarray(s[on][:, :3].reshape(1, -1, 3)).quantize(255, Image.MEDIANCUT, kmeans=2, dither=0)
        ix = np.full(on.shape, 255, np.uint8)
        ix[on] = np.asarray(q).ravel()
        im = Image.fromarray(ix, 'P')
        im.putpalette((q.getpalette() + [0] * 768)[:765] + [0, 0, 0])
        im.save(folder / 'sheet.png', optimize=True, transparency=255)
    else:
        im.save(folder / 'sheet.png', optimize=True)
    about = {'about': f'Made from docs/illustrated/art-pack-0{number} by tools/art.py.', 'sheet': {'file': 'sheet.png', 'width': wide, 'height': s.shape[0]}, 'sprites': where}
    (folder / 'manifest.json').write_text(json.dumps(about, separators=(',', ':')) + '\n')
    print(f'{name}: {len(where)} pictures, {wide} x {s.shape[0]}, {(folder / "sheet.png").stat().st_size / 1024:.0f} KB')


def far(name):
    file, box, wide = FAR[name]
    im = Image.open(PACK / 'source' / file).convert('RGB').crop(box)
    im = im.resize((wide, round(im.height * wide / im.width)), Image.BOX).quantize(48, Image.MEDIANCUT, dither=0).convert('RGBA')
    return np.asarray(im), [wide // 2, 0]


def walk(way, neck):   # the painted walk, with the head he has when he stands, so that he is the same boy whichever he does
    strip = np.asarray(Image.open(OUT / f'trial/vinay-walk-{way}.png').convert('RGBA')).astype(float).copy()
    model = np.asarray(Image.open(OUT / f'valley/vinay-{way}.png').convert('RGBA')).astype(float)
    hair = np.where(model[:10, :, 3].any(0))[0]
    mid = (hair[0] + hair[-1] + 1) / 2
    frames = [strip[:, 64 * n:64 * n + 64] for n in range(8)]
    rows, cols = np.mgrid[0:88, 0:64]
    def arm(f): return (f[..., 3] > 0) & (rows > 45) & (rows < 63) & (cols < 32) & (f[..., 0] - f[..., 2] > 38) & (f[..., 1] <= f[..., 0] * .66)
    if way == 'nw':   # his near arm was painted browner in three of them
        want = np.median(np.concatenate([frames[n][arm(frames[n])][:, :3] for n in range(2, 7)]), 0)
        for n in (0, 1, 7):
            on = arm(frames[n])
            frames[n][on, :3] = np.clip(frames[n][on, :3] * (want / np.median(frames[n][on][:, :3], 0)), 0, 255)
    for f in frames:
        r, g, b = f[..., 0], f[..., 1], f[..., 2]
        shirt = (f[..., 3] > 0) & (r - b >= 70) & (g > r * .62)
        f[shirt, :3] = np.clip(f[shirt, :3] * 1.1, 0, 255)
        ys = np.where((f[..., 3] > 0).any(1))[0][0]
        xs = np.where((f[ys:ys + 12, :, 3] > 0).any(0))[0]
        x0 = round((xs[0] + xs[-1] + 1) / 2 - mid)
        f[ys:ys + neck] = 0
        here = model[:neck, :, 3] > 0
        here[neck - 3:, :round(mid) - 4] = here[neck - 3:, round(mid) + 4:] = False   # only the neck, not his collar
        f[ys:ys + neck, x0:x0 + model.shape[1]][here] = model[:neck][here]
    return strip.round().astype(np.uint8), [32, 80]


def spring():
    zipped = zipfile.ZipFile(ROOT / 'docs/illustrated/art-pack-02/Velaneri-Stepwell.zip')
    names, out = {n.rsplit('/', 1)[-1]: n for n in zipped.namelist()}, {}
    for n in SPRING:
        a = np.asarray(Image.open(io.BytesIO(zipped.read(names[n + '.png']))).convert('RGBA')).copy()
        a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
        a[a[..., 3] == 0] = 0
        out['new-' + n if n in ('banyan', 'banana') else n] = (few(a), [a.shape[1] // 2, round(a.shape[0] * (1 - SPRING_FOOT[n])) - 1])
    pack('spring', out, 2)


if __name__ == '__main__':
    if len(sys.argv) < 2 or 'spring' in sys.argv[1:]:
        spring()
    for name, things in THINGS.items():
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        pictures = {n: cut(i, w, **more) for n, (i, w, more) in things.items()}
        if name in FAR:
            pictures['far'] = far(name)
        pack(name, pictures)
    if len(sys.argv) < 2 or 'vinay' in sys.argv[1:]:
        pack('vinay', {'walk-se': walk('se', 19), 'walk-nw': walk('nw', 18)})
    for name, names in CAST.items():
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        people = {}
        for n in names:
            for way in ('se', 'nw'):
                im = Image.open(io.BytesIO(CUTS.read(f'KONERU-Art/assets/illustrated/painted/{n}-{way}.png'))).convert('RGBA')
                a = np.asarray(im).copy()
                a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
                a[a[..., 3] == 0] = 0
                people[f'{n.replace("person-", "").replace("villagers-", "")}-{way}'] = (few(a, 40), ABOUT[f'{n}-{way}']['anchor'])
        pack(name, people)
