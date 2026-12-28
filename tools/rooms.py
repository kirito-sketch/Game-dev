"""Packs the painted places of Chapter I for the game: docs/illustrated (as supplied) -> assets/illustrated/chapter-one.

Nothing is repainted. Every picture is stored again without loss; the front layers are trimmed and put on one sheet for each place.
The bus stop and the lane came as a single picture, so what stands in front of Vinay, where he may walk, and the water under the
bridge are cut here, from those pictures and from the water supplied for the channel. The outlines are the numbers below.
Usage: python3 tools/rooms.py [--check]    (--check also writes proofs to $Q)
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, OUT = os.path.join(ROOT, 'docs/illustrated'), os.path.join(ROOT, 'assets/illustrated/chapter-one')
W, H = 1280, 720
WHITE, BLACK, GREEN, RED, BLUE = (255, 255, 255), (0, 0, 0), (0, 255, 0), (255, 0, 0), (0, 0, 255)

def pic(path): return Image.open(os.path.join(SRC, path)).convert('RGBA')
def store(img, name):
    path = os.path.join(OUT, name); os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, lossless=True, method=6, exact=False); return path

# ---------- cutting ----------
def shape(*polys, holes=()):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon(p, fill=255)
    for p in holes: d.polygon(p, fill=0)
    return m
def earth(r, g, b): return r > 84 and r > g * 1.16 and g > b * .95  # bare ground and the sun on it
def in_front(ground, area, keep_wood=()):
    """what stands on the ground inside an area: everything there but the bare earth"""
    px, m, a = ground.load(), Image.new('L', (W, H), 0), area.load(); q = m.load()
    wood = shape(*keep_wood).load() if keep_wood else None
    for y in range(H):
        for x in range(W):
            if a[x, y] and (wood and wood[x, y] or not earth(*px[x, y][:3])): q[x, y] = 255
    # single specks of either kind belong to what is round them
    return m.filter(ImageFilter.MedianFilter(5))
def cut(ground, mask):
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.paste(ground, (0, 0), mask); return out

def bus_stop():
    g = pic('opening-drafts/bus-stop/background.png')
    low = [(0, 556), (60, 560), (120, 580), (170, 596), (330, 606), (460, 626), (560, 640), (650, 664), (700, 716), (752, 716), (752, 668), (800, 632), (860, 618), (960, 624), (1040, 600), (1090, 588), (1150, 572), (1280, 572)]
    front = in_front(g, shape(low + [(W, H), (0, H)]))
    walk = shape([(0, 452), (110, 448), (560, 438), (600, 432), (760, 432), (900, 428), (912, 446), (1080, 450), (1170, 458), (1200, 462), (1280, 470),
                  (1280, 578), (1160, 584), (1090, 600), (1050, 612), (960, 632), (850, 634), (800, 650), (768, 676), (758, 704), (694, 704), (650, 678), (560, 656), (470, 640), (330, 620), (190, 612), (130, 594), (60, 574), (0, 568)])
    mask = Image.new('RGB', (W, H), BLACK); mask.paste(WHITE, (0, 0), walk)
    way = Image.new('L', (W, H), 0); way.paste(walk.crop((1258, 0, W, H)), (1258, 0)); mask.paste(GREEN, (0, 0), way)
    # the stream under the bridge: the channel's own water, seen through the arch and as far as the road
    bed = shape([(566, 352), (572, 330), (590, 312), (614, 304), (640, 308), (664, 322), (690, 346), (752, 398), (750, 421), (607, 421), (592, 400)])
    water, full = Image.new('RGBA', (W, H), (0, 0, 0, 0)), pic('channel-pack/water-full.png')
    patch = full.crop((150, 470, 470, 610)); w, p, b, gp, top = water.load(), patch.load(), bed.load(), g.load(), []
    solid = [(x, y) for y in range(patch.height) for x in range(patch.width) if p[x, y][3] > 200]; have = set(solid)
    for y in range(300, 424):
        for x in range(560, 756):
            if not b[x, y]: continue
            u, v = (x - 560) * 1 % patch.width, (y - 300) % patch.height; n = 0
            while (u, v) not in have and n < 400: u, v, n = (u + 37) % patch.width, (v + 11) % patch.height, n + 1
            r, gg, bb, _ = p[u, v]; lum = sum(gp[x, y][:3]) / 3; k = max(.42, min(1.05, .35 + lum / 120)); w[x, y] = (int(r * k), int(gg * k), int(bb * k), 214)
    return g, [('front', cut(g, front), 720)], mask, {'water.webp': water}

def lane():
    g = pic('opening-drafts/lane/background.png')
    low = [(0, 530), (110, 536), (200, 552), (300, 578), (390, 600), (500, 606), (640, 622), (700, 640), (706, 596), (800, 576), (900, 566), (1030, 552), (1090, 526), (1180, 512), (1222, 512), (1280, 466)]
    root = [(1280, 470), (1228, 510), (1180, 560), (1110, 610), (1016, 664), (1040, 720), (1280, 720)]
    layers = [('front', cut(g, in_front(g, shape(low + [(W, H), (0, H)]), [root])), 720)]
    # the covered channel, in short pieces, each with the ground line in front of it
    edge = [(0, 416), (130, 428), (200, 440), (515, 444)], [(690, 444), (760, 444), (830, 438), (930, 438), (1040, 428), (1120, 420), (1190, 404), (1280, 396)]
    def at(line, x):
        for (a, b), (c, d) in zip(line, line[1:]):
            if a <= x <= c: return b + (d - b) * (x - a) / (c - a)
        return line[0][1] if x < line[0][0] else line[-1][1]
    body = shape([(0, 300), (48, 310), (150, 330), (205, 364), (515, 364), (515, 450), (0, 440)], [(706, 362), (870, 362), (872, 358), (938, 358), (940, 358), (1050, 352), (1172, 338), (1190, 372), (1280, 360), (1280, 420), (688, 450)]).load()
    walls = shape([(513, 436), (513, 396), (550, 340), (578, 332), (592, 338), (592, 362), (548, 437)], [(651, 437), (651, 398), (684, 340), (706, 332), (722, 338), (722, 362), (690, 437)]).load()
    def strip(m, a, b):
        s = Image.new('L', (W, H), 0); q = s.load()
        for y in range(H):
            for x in range(a, b):
                if m[x, y]: q[x, y] = 255
        return cut(g, s)
    for a in list(range(0, 515, 64)) + list(range(688, W, 64)):
        b = min(a + 64, 515 if a < 515 else W); line = edge[0] if a < 515 else edge[1]; layers.append(('edge-%d' % a, strip(body, a, b), int(min(at(line, a), at(line, b)))))
    for a in range(513, 592, 13): x = a + 6; layers.append(('left-%d' % a, strip(walls, a, min(a + 13, 593)), int(436 if x < 548 else 436 - (x - 548) * 74 / 44)))
    for a in range(651, 722, 12): x = a + 6; layers.append(('right-%d' % a, strip(walls, a, min(a + 12, 723)), int(436 if x < 690 else 436 - (x - 690) * 74 / 32)))
    walk = shape([(0, 424), (130, 436), (200, 448), (560, 450), (600, 366), (606, 354), (590, 340), (640, 306), (656, 262), (708, 262), (722, 286), (752, 306), (810, 326), (900, 338), (946, 342), (870, 350), (760, 352), (700, 344), (674, 358), (640, 450), (760, 450), (830, 445), (930, 444), (1040, 434), (1120, 427), (1190, 412), (1280, 404),
                  (1280, 462), (1240, 482), (1205, 506), (1100, 522), (1030, 556), (900, 574), (800, 584), (716, 604), (704, 632), (640, 630), (500, 616), (390, 608), (300, 588), (200, 564), (110, 548), (0, 540)])
    mask = Image.new('RGB', (W, H), BLACK); mask.paste(WHITE, (0, 0), walk)
    for a, b in ((0, 16), (1262, W)): way = Image.new('L', (W, H), 0); way.paste(walk.crop((a, 0, b, H)), (a, 0)); mask.paste(GREEN, (0, 0), way)
    return g, layers, mask, {}

# The water of the channel, over all of its stone bed: from the dark under the rock, round the basin and out of the picture. The supplied
# water stops short of the walls at both ends and at the basin; where there is none, its own pattern is folded over to go on.
BED = [(0, 597), (80, 582), (160, 562), (240, 523), (260, 517), (333, 498), (400, 475), (443, 458), (480, 440), (533, 418), (573, 399), (600, 383), (640, 369), (660, 361), (693, 340), (720, 320), (760, 297), (800, 277), (840, 267), (880, 258), (920, 250),
       (960, 233), (993, 213), (1020, 190), (1027, 177), (1040, 163), (1060, 147), (1080, 137), (1140, 139), (1133, 163), (1093, 165), (1077, 180), (1067, 197), (1060, 213), (1037, 238), (993, 262), (953, 278), (900, 295), (840, 310), (813, 320), (805, 328), (783, 335), (760, 347), (752, 357),
       (752, 393), (773, 397), (800, 387), (837, 382), (880, 383), (927, 393), (937, 408), (920, 423), (915, 450), (893, 463), (873, 467), (747, 465), (741, 453), (720, 442), (697, 433), (677, 423), (653, 422), (627, 425), (603, 432), (583, 443), (573, 457), (560, 472), (533, 488), (520, 495),
       (480, 510), (443, 520), (393, 537), (353, 553), (300, 573), (253, 583), (200, 590), (167, 598), (133, 608), (93, 623), (56, 637), (42, 620), (0, 616)]
SILL = ((452, 456), (534, 489)) # the slot in the stone where the leaves lie
def stream(g):
    bed, full = shape(BED), pic('channel-pack/water-full.png'); b, p, gp = bed.load(), full.load(), g.load(); have = {(x, y) for y in range(H) for x in range(W) if p[x, y][3] > 200}
    for up, joins in ((0, (365, 730)), (1, (180, 356, 528))): # it was laid from tiles: the two sides of each straight join are mixed into each other
        was = full.copy().load()
        for j in joins:
            for x, y in have:
                at = y if up else x; d = at - j if at >= j else j - 1 - at
                if d >= 14: continue
                q = (x, 2 * j - 1 - y) if up else (2 * j - 1 - x, y)
                if q in have: w = .5 * (1 - d / 14); p[x, y] = tuple(round(was[x, y][k] * (1 - w) + was[q][k] * w) for k in range(4))
    near, edge = {}, [q for q in have if any((q[0] + i, q[1] + j) not in have for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))]; near.update({q: q for q in edge}); todo = edge
    while todo: # the nearest supplied spot of each one that has none
        on = []
        for x, y in todo:
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= q[0] < W and 0 <= q[1] < H and b[q] and q not in have and q not in near: near[q] = near[x, y]; on.append(q)
        todo = on
    out = {k: Image.new('RGBA', (W, H), (0, 0, 0, 0)) for k in ('water-full', 'water-held', 'water-run', 'water-low', 'wet-line')}; px = {k: i.load() for k, i in out.items()}; (ax, ay), (cx, cy) = SILL
    soft = bed.filter(ImageFilter.BoxBlur(3)).load()
    for y in range(H):
        for x in range(W):
            if not b[x, y]: continue
            q = (x, y)
            if q not in have: nx, ny = near.get(q, (300, 520)); q = (2 * nx - x, 2 * ny - y); q = q if q in have else (nx, ny)
            r, gg, bb, _ = p[q]; up = any(y - k >= 0 and not b[x, y - k] for k in range(1, 7)); far = max(0, min(1, (x - 1000) / 95)) * max(0, min(1, (225 - y) / 75)) # shade under the far wall, and into the dark under the rock
            k = (.72 if up else 1) * (1 - .62 * far); c = (int(r * k), int(gg * k), int(bb * k)); rim = soft[x, y] / 255
            down = (x - ax) * (cy - ay) - (y - ay) * (cx - ax) < 0 and x < 545
            px['water-full'][x, y] = (*c, 226); px['water-run' if down else 'water-held'][x, y] = (*c, 226)
            px['water-low'][x, y] = (*c, int(96 * min(1, rim * 1.1))); px['wet-line'][x, y] = (14, 26, 30, int(78 * max(0, rim * 2 - 1)))
    # where the pattern was folded over, its joins are smoothed
    new = Image.new('L', (W, H), 0); q = new.load()
    for y in range(H):
        for x in range(W):
            if b[x, y] and (x, y) not in have: q[x, y] = 255
    new = new.filter(ImageFilter.BoxBlur(2))
    for i in out.values():
        a = i.getchannel('A'); flat = Image.new('RGB', (W, H), (22, 84, 80)); flat.paste(i.convert('RGB'), (0, 0), a.point(lambda v: 255 if v else 0)); done = Image.composite(flat.filter(ImageFilter.GaussianBlur(1.6)), flat, new); done.putalpha(a); i.paste(done)
    return {n + '.webp': i for n, i in out.items()}

def supplied(folder):
    g = pic(folder + '/background.png'); rows = json.load(open(os.path.join(SRC, folder, 'layers.json')))
    mask = Image.open(os.path.join(SRC, folder, 'walk-mask.png')).convert('RGB')
    if folder == 'channel-pack': # its front walls were cut with a strip of dry bed behind them, which would lie over the water
        rest = shape(BED).point(lambda v: 255 - v); walls = [(r['file'][:-4], pic(folder + '/' + r['file']), r['baseline']) for r in rows]
        for n, i, _ in walls:
            if n.startswith('near-wall'): i.putalpha(ImageChops.multiply(i.getchannel('A'), rest))
        return g, walls, mask, stream(g)
    return g, [(r['file'][:-4], pic(folder + '/' + r['file']), r['baseline']) for r in rows], mask, {n + '.webp': pic(folder + '/' + n + '.png') for n in ('water-low', 'water-full', 'wet-line')}

def pack(name, made):
    ground, layers, mask, more = made; store(ground.convert('RGB'), name + '/ground.webp'); mask.save(os.path.join(OUT, name, 'walk.png'), optimize=True)
    boxes = [(n, i.crop(i.getbbox()), i.getbbox(), base) for n, i, base in layers if i.getbbox()]; boxes.sort(key=lambda b: -b[1].height)
    x = y = tall = 0; wide = 1280; put = []
    for n, i, box, base in boxes:
        if x + i.width > wide: x, y, tall = 0, y + tall, 0
        put.append((n, i, box, base, x, y)); x += i.width; tall = max(tall, i.height)
    sheet = Image.new('RGBA', (wide, y + tall), (0, 0, 0, 0)); rows = []
    for n, i, box, base, sx, sy in put: sheet.paste(i, (sx, sy)); rows.append([n, box[0], box[1], i.width, i.height, sx, sy, base])
    store(sheet, name + '/front.webp'); rows.sort(key=lambda r: r[-1])
    for n, i in more.items(): store(i, name + '/' + n)
    return rows

if __name__ == '__main__':
    places = {'bus-stop': bus_stop(), 'lane': lane(), 'house': supplied('waterfall-pack/house'), 'channel': supplied('channel-pack')}
    about = {n: pack(n, m) for n, m in places.items()}
    json.dump(about, open(os.path.join(OUT, 'layers.json'), 'w'), separators=(',', ':'))
    for d in ('right', 'towards', 'away'):
        for k in ('walk', 'stand'): store(pic('waterfall-pack/people/vinay-%s-%s.png' % (k, d)), 'people/vinay-%s-%s.webp' % (k, d))
    store(pic('channel-pack/vinay-clear-leaves.png'), 'people/vinay-clear.webp')
    for n in ('amma-look', 'amma-sit', 'kavya-stand', 'tea-seller-stand'): store(pic('opening-drafts/things/%s.png' % n), 'people/%s.webp' % n)
    for n in ('leaf-cup', 'leaf-cup-held', 'leaf-cup-torn', 'leaf-cup-journal', 'leaf-cup-closeup'): store(pic('opening-drafts/things/%s.png' % n), 'things/%s.webp' % n)
    store(pic('opening-drafts/bus-stop/bus-closed.png'), 'things/bus.webp')
    for n in ('leaves-packed', 'leaves-half', 'leaves-bank', 'leaves-handful'): store(pic('channel-pack/%s.png' % n), 'things/%s.webp' % n)
    for n in ('fall-full', 'fall-trickle', 'splash'): store(pic('waterfall-pack/house/%s.png' % n), 'things/%s.webp' % n)
    if '--check' in sys.argv:
        q = os.environ['Q']
        for n in ('bus-stop', 'lane'):
            g, layers, mask, more = places[n]; p = g.copy()
            for i in more.values(): p.alpha_composite(i)
            tint = Image.new('RGBA', (W, H), (255, 0, 200, 150))
            for k, (_, i, _b) in enumerate(layers): p.paste(Image.new('RGBA', (W, H), ((255, 0, 200, 255), (0, 220, 255, 255), (255, 230, 0, 255))[k % 3]), (0, 0), i.getchannel('A').point(lambda a: a // 3))
            m = mask.convert('L').point(lambda v: 70 if v else 0); p.paste(Image.new('RGBA', (W, H), WHITE + (255,)), (0, 0), m); p.convert('RGB').save(os.path.join(q, 'proof-%s.png' % n))
