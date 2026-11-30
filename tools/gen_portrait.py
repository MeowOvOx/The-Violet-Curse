"""
The Violet Curse - Evelyn's dialogue portrait (bust) from the provided art.

Source: tools/ref/evelyn_ref.webp (large illustration on the left).
Background removed by flood fill from the top/left/right edges only (the
bottom edge cuts through the dress, which must stay), keeps the largest
shape, then reduces it onto a pixel grid with a fixed palette.

    python tools/gen_portrait.py [--preview DIR]   -> assets/portrait_evelyn.png
"""
import os, sys
from collections import deque
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'tools', 'ref', 'evelyn_ref.webp')
OUT = os.path.join(ROOT, 'assets', 'portrait_evelyn.png')
BOX = (100, 22, 404, 332)
SCALE = 2 / 3
BG = (28, 16, 44)
TOL = 46


def main():
    im = Image.open(SRC).convert('RGBA').crop(BOX)
    px = im.load(); w, h = im.size
    seen = bytearray(w * h); q = deque()
    for x in range(w):
        q.append((x, 0))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if not (0 <= x < w and 0 <= y < h) or seen[y * w + x]:
            continue
        r, g, b, a = px[x, y]
        if abs(r - BG[0]) + abs(g - BG[1]) + abs(b - BG[2]) > TOL:
            continue
        seen[y * w + x] = 1
        px[x, y] = (0, 0, 0, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    # keep only the largest connected shape (drops stars / stray sparkles)
    lab = [0] * (w * h); best, best_n, n = 0, 0, 0
    sizes = {}
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and not lab[y * w + x]:
                n += 1; cnt = 0; dq = deque([(x, y)]); lab[y * w + x] = n
                while dq:
                    cx, cy = dq.popleft(); cnt += 1
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] and not lab[ny * w + nx]:
                            lab[ny * w + nx] = n; dq.append((nx, ny))
                sizes[n] = cnt
                if cnt > best_n:
                    best, best_n = n, cnt
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and lab[y * w + x] != best:
                px[x, y] = (0, 0, 0, 0)
    # pixel grid + palette
    tw, th = round(w * SCALE), round(h * SCALE)
    rgb = Image.new('RGB', (w, h)); rgb.paste(im, mask=im.split()[3])
    small = rgb.resize((tw, th), Image.BOX)
    alpha = im.split()[3].resize((tw, th), Image.BOX)
    pal = small.quantize(colors=56, method=Image.Quantize.MEDIANCUT).convert('RGB')
    out = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    po, pp, pa = out.load(), pal.load(), alpha.load()
    for y in range(th):
        for x in range(tw):
            if pa[x, y] >= 128:
                po[x, y] = pp[x, y] + (255,)
    out = out.crop(out.getbbox())
    out.save(OUT)
    if '--preview' in sys.argv:
        k = 3
        big = out.resize((out.width * k, out.height * k), Image.NEAREST)
        bg = Image.new('RGBA', big.size, (60, 40, 80, 255)); bg.paste(big, (0, 0), big)
        bg.save(os.path.join(sys.argv[-1], 'portrait_prev.png'))
    print('ok', out.size)


if __name__ == '__main__':
    main()
