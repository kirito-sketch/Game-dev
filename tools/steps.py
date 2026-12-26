"""Cuts a painted walk into frames: python3 tools/steps.py assets/illustrated/incoming/vinay-walk-se.png vinay-se
Takes eight figures on flat magenta, brings them to 64 x 88 with one scale for all, sets the feet by the anchor 32, 80, gives each stuff
the middle tone it has in the approved standing picture, and says what is wrong with the steps. Needs Pillow and numpy.
Nothing is painted here. NUDGE moves whole frames by a pixel, and is the only correction made by hand."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'assets/illustrated'
W, H, HEAD, SOLE = 64, 88, 33, 84      # his hair is centred on 33, and the near boot ends at 84: 4 under the anchor, as when he stands
TALL = 64                              # hair to boot
NUDGE = {'vinay-walk-se': ([0, 0, 0, 0, -1, 0, -1, -1], [1, 0, 0, -1, 1, 0, 0, -1]),
         'vinay-walk-se-v2': ([0, 0, 0, 0, 0, 0, 1, 1], [1, 0, 0, -1, 1, 0, 0, -3]),
         'vinay-walk-se-v3': ([0, 0, 0, 0, 0, 0, 1, 0], [1, 0, 0, -1, 1, 0, 0, -1])}   # across, down: he is lowest as a foot lands. Frame 8 of v2 was painted 3 lower than the rest
NUDGE['vinay-walk-nw'] = ([0] * 8, [2, 0, 0, -1, 1, 0, -1, -1])   # only so that his head keeps the beat of the approved walk
# for a strip that mends an earlier one: which, the frames kept from it as they are, and those that share one set of colours
MENDS = {'vinay-walk-se-v2': ('vinay-walk-se', [0, 1, 2, 3, 5], [4, 6, 7]), 'vinay-walk-se-v3': ('vinay-walk-se-v2', [0, 1, 2, 3, 4, 5, 6], [4, 6, 7])}
STRIDE = 1.55 / 8 * 20 / 2 ** .5       # how far he moves across the screen in a frame. Half as much down it


def magenta(p):
    return np.minimum(p[..., 0], p[..., 2]) - p[..., 1]


def figures(a):
    there = magenta(a) <= 70
    cols = np.where(there.sum(0) > 2)[0]
    runs = [r for r in np.split(cols, np.where(np.diff(cols) > 1)[0] + 1) if len(r) > 40]
    if len(runs) != 8:
        sys.exit(f'{len(runs)} figures, not 8')
    out = []
    for r in runs:
        l, e = max(0, r[0] - 20), r[-1] + 21
        rows = np.where(there[:, l:e].sum(1) > 4)[0]
        out.append((a[:, l:e], there[:, l:e], rows[0], rows[-1] + 1))
    return out


def small(fig, scale):
    f, there, top, sole = fig
    ys, xs = np.where(there[:top + round(12 * scale)])
    cx, out = (xs.min() + xs.max()) / 2, np.zeros((H, W, 4))
    for y in range(H):
        for x in range(W):
            x0, y0 = cx + (x - HEAD) * scale, sole + (y - SOLE) * scale
            at = slice(max(0, round(y0)), max(0, round(y0 + scale))), slice(max(0, round(x0)), max(0, round(x0 + scale)))
            c = there[at]
            if c.size and c.mean() >= .5:
                p = f[at][c]
                k = magenta(p)
                out[y, x] = [*np.median(p[k <= np.quantile(k, .6)], 0), 255]   # what the background has tinted is left out
    return out


def stuff(c, y, nape=18):   # nape: how far down his hair goes. 0 hair, 1 skin, 2 shirt, 3 leather, 4 trousers
    r, g, sat = c[:, 0], c[:, 1], c[:, 0] - c[:, 2]
    o = np.full(len(c), 4)
    o[(y < nape) & (sat < 45)] = 0
    o[(sat >= 70) & (g > r * .62)] = 2
    o[(sat >= 38) & (g <= r * .62) & (o != 2)] = 3
    o[(sat >= 60) & (g <= r * .70) & (g > r * .5) & (r > 125) & (o != 2)] = 1
    return o


def toned(frames, model, nape=18):
    ry, rx = np.where(model[..., 3] > 0)
    rc = model[ry, rx][:, :3]
    rk = stuff(rc, ry, nape)
    spots = [np.where(f[..., 3] > 0) for f in frames]
    c = np.concatenate([f[p][:, :3] for f, p in zip(frames, spots)])
    k = stuff(c, np.concatenate([p[0] - 20 for p in spots]), nape)
    out = c.copy()
    for n in range(5):
        a, b = c[k == n], rc[rk == n]
        if not len(a) or not len(b):
            continue
        gain = np.median(b, 0) / np.median(a, 0)
        gain = np.full(3, .88) if n == 4 else gain * .6 + gain.mean() * .4
        out[k == n] = np.where((a.min(1) > 120)[:, None], a * .92, np.clip(a * gain, 0, 255))   # the white of his eye stays white
    i = 0
    for f, p in zip(frames, spots):
        f[p[0], p[1], :3] = out[i:i + len(p[0])].round()
        i += len(p[0])
    return frames


def apart(a, b):   # how different two pairs of legs are. 0 is the same
    best = 1e9
    for d in range(-4, 5):
        q = np.roll(b, d, 1)
        one, two = a[..., 3] > 0, q[..., 3] > 0
        best = min(best, (np.abs(a[..., :3] - q[..., :3]).sum(2) * (one | two) + 300 * (one != two)).sum() / (one | two).sum())
    return best


def behind(frames, dx, dy):   # seen from behind he goes up and to the left, so the foot on the ground goes down and to the right
    at = []
    for f, x in zip(frames, dx):
        xs = np.where((f[SOLE - 4:SOLE, :, 3] > 0).any(0))[0]
        at.append((xs[0] + xs[-1] + 1) / 2 - 32 + x)
    print('the lowest foot stands at', ', '.join(f'{x:+.1f}' for x in at), f'and should go {STRIDE:+.1f} each frame until the other lands')
    for i in range(8):
        for j in range(i + 1, 8):
            d = apart(frames[i][62:SOLE], frames[j][62:SOLE])
            if d < 90:
                print(f'frame {j + 1} has the legs of frame {i + 1} ({d:.0f}; two different steps are over 100)')


def report(frames, dx, dy):
    feet = []
    for i, (f, x, y) in enumerate(zip(frames, dx, dy)):
        xs = np.where((f[SOLE - 4:SOLE, :, 3] > 0).any(0))[0]
        both = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
        if len(both) > 1:   # as a foot lands it is the one in front. After that it is the one behind
            print(f'frame {i + 1} has two feet down,', ' and '.join(f'{(b[0] + b[-1] + 1) / 2 - 32 + x:+.1f}' for b in both))
        xs = both[0 if i % 4 else -1]
        feet.append(((xs[0] + xs[-1] + 1) / 2 - 32 + x, y))
    for a in (0, 4):
        g = [(feet[a + i][0] + STRIDE * i - feet[a][0], feet[a + i][1] + STRIDE / 2 * i - feet[a][1]) for i in range(4)]
        print(f'frames {a + 1} to {a + 4}: the standing foot slips', ', '.join(f'{x:+.1f} across {y:+.1f} down' for x, y in g[1:]))
    for i in range(4):
        for j in range(4, 8):
            d = apart(frames[i][62:SOLE], frames[j][62:SOLE])
            if d < 90:
                print(f'frame {j + 1} has the legs of frame {i + 1} ({d:.0f}; two different steps are over 120)')


def cut(source):
    figs = figures(np.asarray(Image.open(source).convert('RGB')).astype(float))
    scale = np.median([s - t for _, _, t, s in figs]) / TALL
    return [small(f, scale) for f in figs]


def made(source, model):   # its frames, in the right colours, and which are its own
    frames = cut(source)
    first, kept, alike = MENDS.get(source.stem, (None, [], range(8)))
    toned([frames[i] for i in alike], model, 24 if '-n' in source.stem else 18)
    if first:
        old, _ = made(source.with_name(first + source.suffix), model)
        frames = [old[i] if i in kept else f for i, f in enumerate(frames)]
    return frames, [i + 1 for i in range(8) if i not in kept]


if __name__ == '__main__':
    source, model = Path(sys.argv[1]), np.asarray(Image.open(ROOT / f'valley/{sys.argv[2]}.png').convert('RGBA')).astype(float)
    frames, own = made(source, model)
    dx, dy = NUDGE.get(source.stem, ([0] * 8, [0] * 8))
    (behind if '-n' in source.stem else report)(frames, dx, dy)
    strip = np.zeros((H, W * 8, 4), 'uint8')
    for i, f in enumerate(frames):
        y, x = np.where(f[..., 3] > 0)
        strip[y + dy[i], x + dx[i] + W * i] = f[y, x]
        print(f'frame {i + 1}: top of his hair at {y.min() + dy[i]}, middle of it at {(x[y < y.min() + 12].min() + x[y < y.min() + 12].max() + 1) / 2 + dx[i] - 32:+.1f}')
    name = source.stem.split('-v')[0] + '.png'
    Image.fromarray(strip).save(ROOT / 'trial' / name)
    print(f'trial/{name}: 8 frames of {W} x {H}, new: {", ".join(map(str, own))}')
