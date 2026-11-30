"""
The Violet Curse - Evelyn sprite sheet from the provided character sheet.

Source: tools/ref/evelyn_ref.webp ("Character Sprites - Evelyn").
Each frame is cut out (background removed by flood fill from the edges,
so dark dress pixels inside the outline are kept), put on a shared
palette, reduced onto a hard pixel grid and placed in 32x48 cells with
the feet on the same row.

Output (same layout the game already uses):
    assets/sprites/evelyn_sheet.png        rows: down, left, right, up · 4 frames each
    assets/sprites/evelyn_stone_sheet.png  grey stone version for the statues
    assets/sprites/evelyn_frames/*.png     single frames

    python tools/gen_evelyn_from_ref.py [--preview DIR]
"""
import os, sys
from collections import deque
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'tools', 'ref', 'evelyn_ref.webp')
OUT = os.path.join(ROOT, 'assets', 'sprites')
FW, FH, FOOT = 72, 104, 102
TARGET_H = 100                       # tallest frame height in game pixels (drawn 1:1)
AREA = (440, 30, 1120, 335)          # sprite grid area in the reference
BG_TOL = 26


def remove_bg(im):
    """Flood-fill background from the image border; returns RGBA."""
    im = im.convert('RGBA'); px = im.load(); w, h = im.size
    bg = (26, 16, 40)
    seen = bytearray(w * h); q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if not (0 <= x < w and 0 <= y < h) or seen[y * w + x]:
            continue
        r, g, b, a = px[x, y]
        if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > BG_TOL:
            continue
        seen[y * w + x] = 1
        px[x, y] = (0, 0, 0, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im


def components(im, min_area=1500):
    px = im.load(); w, h = im.size; lab = [[0] * w for _ in range(h)]; boxes = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and not lab[y][x]:
                n = len(boxes) + 1; q = deque([(x, y)]); lab[y][x] = n
                x0 = x1 = x; y0 = y1 = y; area = 0
                while q:
                    cx, cy = q.popleft(); area += 1
                    x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1), (cx + 1, cy + 1), (cx - 1, cy - 1), (cx + 1, cy - 1), (cx - 1, cy + 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] and not lab[ny][nx]:
                            lab[ny][nx] = n; q.append((nx, ny))
                boxes.append((area, (x0, y0, x1 + 1, y1 + 1)))
    return [b for a, b in boxes if a >= min_area]


def to_grid(sprite, scale, pal_img):
    w = max(1, round(sprite.width * scale)); h = max(1, round(sprite.height * scale))
    rgb = Image.new('RGB', sprite.size, (0, 0, 0)); rgb.paste(sprite, mask=sprite.split()[3])
    a = sprite.split()[3].resize((w, h), Image.BOX)
    srgb = rgb.resize((w, h), Image.BOX)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    pa, ps, po = a.load(), srgb.load(), out.load()
    for y in range(h):
        for x in range(w):
            al = pa[x, y] / 255
            if al >= 0.45:
                k = 1 / max(al, 0.4)
                po[x, y] = tuple(min(255, int(c * k)) for c in ps[x, y]) + (255,)
    q = out.convert('RGB').quantize(palette=pal_img, dither=Image.Dither.NONE).convert('RGB')
    pq = q.load()
    for y in range(h):
        for x in range(w):
            if po[x, y][3]:
                po[x, y] = pq[x, y] + (255,)
    return out


def cell(sprite, cx_src=None):
    c = Image.new('RGBA', (FW, FH), (0, 0, 0, 0))
    bb = sprite.getbbox(); s = sprite.crop(bb)
    x = (FW - s.width) // 2
    y = FOOT + 1 - s.height
    c.paste(s, (x, y), s)
    return c


def stone(img):
    out = img.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a:
                l = 0.3 * r + 0.59 * g + 0.11 * b
                v = int(96 + l * 0.62)
                px[x, y] = (min(255, v), min(255, v - 6), min(255, v + 12), 255)
    return out


def main():
    src = Image.open(SRC).convert('RGB').crop(AREA)
    cut = remove_bg(src)
    boxes = components(cut)
    # sort into the two rows, left to right
    boxes.sort(key=lambda b: (0 if (b[1] + b[3]) / 2 < cut.height / 2 else 1, b[0]))
    row1 = [b for b in boxes if (b[1] + b[3]) / 2 < cut.height / 2]
    row2 = [b for b in boxes if (b[1] + b[3]) / 2 >= cut.height / 2]
    print('frames found:', len(row1), len(row2))
    front, side = row1[:4], row1[4:7]
    back = row2[:4]
    tallest = max(b[3] - b[1] for b in front + back + side)
    scale = TARGET_H / tallest
    # shared palette for every frame so colours match across directions
    # palette from the character's own (opaque) pixels only
    opaque = [p[:3] for p in (cut.get_flattened_data() if hasattr(cut, 'get_flattened_data') else cut.getdata()) if p[3]]
    strip = Image.new('RGB', (len(opaque), 1)); strip.putdata(opaque)
    pal_img = strip.quantize(colors=40, method=Image.Quantize.MEDIANCUT)

    def frame(b):
        return cell(to_grid(cut.crop(b), scale, pal_img))

    downs = [frame(b) for b in front]
    ups4 = [frame(b) for b in back]
    ups = [ups4[1], ups4[2], ups4[3], ups4[2]]          # frame 0 has the rose on the other side
    # Side frames in the reference don't all face the same way, which made the
    # walk cycle flip left/right every step. Detect where each face looks and
    # mirror every side frame so they all face LEFT.
    def faces_left(f):
        px = f.load()
        head = [(x, y) for y in range(0, 55) for x in range(FW) if px[x, y][3]]
        skin = [(x, y) for y in range(10, 55) for x in range(FW)
                if px[x, y][3] and px[x, y][0] > 200 and px[x, y][1] > 160 and px[x, y][2] > 170 and px[x, y][0] >= px[x, y][2] - 12]
        hx = (min(x for x, y in head) + max(x for x, y in head)) / 2
        sx = sum(x for x, y in skin) / max(1, len(skin))
        return sx < hx

    side_all = [frame(b) for b in row1[4:7] + row2[4:7]]
    side_left = [f if faces_left(f) else f.transpose(Image.FLIP_LEFT_RIGHT) for f in side_all]
    print('side frames facing left originally:', [faces_left(f) for f in side_all])
    # walk cycle from frames that keep the hair rose behind the head (no flicker):
    # 3 = standing/passing, 1 and 4 = strides. (0 was mirrored from a right-facing
    # pose so its rose ends up in front; 2 has closed eyes.)
    lefts = [side_left[3], side_left[1], side_left[3], side_left[4]]
    rights = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in lefts]
    if '--preview' in sys.argv:
        strip = Image.new('RGBA', (FW * len(side_left), FH), (40, 24, 60, 255))
        for i, f in enumerate(side_left):
            strip.paste(f, (i * FW, 0), f)
        strip.resize((strip.width * 4, strip.height * 4), Image.NEAREST).save(os.path.join(sys.argv[-1], 'side_frames.png'))
    rows = [('down', downs), ('left', lefts), ('right', rights), ('up', ups)]

    os.makedirs(os.path.join(OUT, 'evelyn_frames'), exist_ok=True)
    sheet = Image.new('RGBA', (FW * 4, FH * 4), (0, 0, 0, 0))
    for r, (name, frs) in enumerate(rows):
        for i, f in enumerate(frs):
            sheet.paste(f, (i * FW, r * FH), f)
            f.save(os.path.join(OUT, 'evelyn_frames', f'evelyn_{name}_{i}.png'))
    sheet.save(os.path.join(OUT, 'evelyn_sheet.png'))
    # ── metadata + red-eyed mirror variant (front idle) ──
    # positions read off the front idle frame (see README): eyes, head, chest
    meta = {'w': FW, 'h': FH, 'foot': FOOT, 'headTop': 5, 'cx': 36, 'chest': [35, 55],
            'eyes': [[24, 35, 32, 43], [39, 35, 48, 43]]}
    red = downs[0].copy(); rp = red.load(); n = 0
    for x0, y0, x1, y1 in meta['eyes']:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                r, g, b, a = rp[x, y]
                if a and b > r + 8 and not (r > 200 and g > 165):          # iris pixels (not skin)
                    lum = (r + g + b) / 3
                    rp[x, y] = (min(255, int(lum * 1.8 + 50)), int(lum * 0.3), int(lum * 0.4), 255); n += 1
    red.save(os.path.join(OUT, 'evelyn_red_eyes.png'))
    with open(os.path.join(OUT, 'evelyn_meta.js'), 'w', encoding='utf-8') as fh:
        fh.write('// generated by tools/gen_evelyn_from_ref.py\nconst EVELYN_META = ' + __import__('json').dumps(meta) + ';\n')
    print('red eye pixels', n)
    if '--preview' in sys.argv:
        k = 4
        big = sheet.resize((sheet.width * k, sheet.height * k), Image.NEAREST)
        bg = Image.new('RGBA', big.size, (40, 24, 60, 255)); bg.paste(big, (0, 0), big)
        bg.save(os.path.join(sys.argv[-1], 'preview_evelyn_ref.png'))
        cut.save(os.path.join(sys.argv[-1], 'cut.png'))
    print('ok scale', round(scale, 3))


if __name__ == '__main__':
    main()
