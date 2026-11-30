"""
The Violet Curse - turns the clock & rose reference art into game sprites.

Source: tools/ref/clock_roses_ref.webp (provided artwork).
Each asset is cut out, its black background made transparent, then
reduced onto a coarse pixel grid with a limited palette so edges are
sharp (nearest-neighbour, no smoothing in game).

Outputs in assets/sprites/:
    roses.png        5 cells (blue, yellow, red, pink, white), RWxRH each
    clock_face.png   frame + face + numerals, baked hands removed
    clock_hour.png   hour hand, pointing up, pivot at the image centre
    clock_minute.png minute hand, pointing up, pivot at the image centre
    clock_cap.png    centre gem, pivot at the image centre

    python tools/gen_ref_assets.py [--preview DIR]
"""
import math, os, sys
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'tools', 'ref', 'clock_roses_ref.webp')
OUT = os.path.join(ROOT, 'assets', 'sprites')
RW, RH = 26, 32


def cutout(im, box, thresh=42):
    """RGBA crop with near-black background removed."""
    c = im.crop(box).convert('RGBA')
    px = c.load()
    for y in range(c.height):
        for x in range(c.width):
            r, g, b, a = px[x, y]
            if max(r, g, b) < thresh:
                px[x, y] = (0, 0, 0, 0)
    return c


def pixelate(rgba, size, colors=14, alpha_cut=0.5):
    """Reduce to `size` on a hard pixel grid with a small palette and binary alpha."""
    w, h = size
    # premultiplied box downsample
    rgb = Image.new('RGB', rgba.size, (0, 0, 0))
    rgb.paste(rgba, mask=rgba.split()[3])
    a = rgba.split()[3]
    small_rgb = rgb.resize((w, h), Image.BOX)
    small_a = a.resize((w, h), Image.BOX)
    q = small_rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT).convert('RGB')
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    po, pq, pa, pr = out.load(), q.load(), small_a.load(), small_rgb.load()
    for y in range(h):
        for x in range(w):
            al = pa[x, y] / 255
            if al >= alpha_cut:
                r, g, b = pq[x, y]
                # un-premultiply so edge pixels keep their real colour
                k = 1 / max(al, 0.35)
                r, g, b = (min(255, int(r * k)) for r in (r, g, b))
                po[x, y] = (r, g, b, 255)
    return out


def despeckle(img, min_n=2, passes=2):
    """Drop lone pixels left by the glow / sparkles (fewer than min_n opaque neighbours)."""
    for _ in range(passes):
        px = img.load(); w, h = img.size; kill = []
        for y in range(h):
            for x in range(w):
                if px[x, y][3]:
                    n = sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and 0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3])
                    if n < min_n:
                        kill.append((x, y))
        for x, y in kill:
            px[x, y] = (0, 0, 0, 0)
    return img


def outline(img, rgb=(38, 20, 64)):
    """1px dark outline so thin shapes stay readable on a light face."""
    px = img.load(); w, h = img.size; add = []
    for y in range(h):
        for x in range(w):
            if not px[x, y][3] and any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                add.append((x, y))
    for x, y in add:
        px[x, y] = rgb + (255,)
    return img


def fit_cell(sprite, cw, ch):
    """Centre horizontally, align to the bottom of a cw x ch cell."""
    cell = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    bb = sprite.getbbox()
    s = sprite.crop(bb)
    cell.paste(s, ((cw - s.width) // 2, ch - s.height), s)
    return cell


def hand_sprite(im, box, pivot, tip, length_px, thickness_scale=1.0):
    """Rotate a hand so it points up around its pivot, then pixelate.
    Returns a square sprite whose centre is the pivot."""
    c = cutout(im, box, thresh=38)
    px, py = pivot[0] - box[0], pivot[1] - box[1]
    tx, ty = tip[0] - box[0], tip[1] - box[1]
    src_len = math.hypot(tx - px, ty - py)
    ang = math.degrees(math.atan2(-(ty - py), tx - px))   # maths angle of the tip
    rot = 90 - ang                                          # counter-clockwise to point up
    R = int(max(c.width, c.height) * 1.5)
    canvas = Image.new('RGBA', (R * 2, R * 2), (0, 0, 0, 0))
    canvas.paste(c, (R - int(px), R - int(py)), c)
    canvas = canvas.rotate(rot, resample=Image.BICUBIC, center=(R, R))
    scale = length_px / src_len
    n = int(round(R * 2 * scale)) | 1                       # odd so the pivot is a pixel centre
    return pixelate(canvas, (n, n), colors=10)


def remove_baked_hands(im, center, hour_tip, minute_tip, face_rgb):
    d = ImageDraw.Draw(im)
    for tip in (hour_tip, minute_tip):
        d.line([center, tip], fill=face_rgb, width=26)
    cx, cy = center
    d.ellipse((cx - 20, cy - 20, cx + 20, cy + 20), fill=face_rgb)
    return im


def main():
    im = Image.open(SRC).convert('RGB')
    os.makedirs(OUT, exist_ok=True)

    # ── roses (blue, yellow, red, pink, white) ──
    boxes = [(45, 505, 285, 790), (290, 505, 530, 790), (535, 505, 765, 790), (775, 505, 1010, 790), (1020, 505, 1260, 790)]
    roses = Image.new('RGBA', (RW * 5, RH), (0, 0, 0, 0))
    for i, b in enumerate(boxes):
        c = cutout(im, b, thresh=34)
        bb = c.getbbox(); c = c.crop(bb)
        sc = min(RW / c.width, RH / c.height)
        sp = despeckle(pixelate(c, (max(1, round(c.width * sc)), max(1, round(c.height * sc))), colors=12, alpha_cut=0.5), min_n=3)
        roses.paste(fit_cell(sp, RW, RH), (i * RW, 0))
    roses.save(os.path.join(OUT, 'roses.png'))

    # ── clock face (hands painted out) ──
    face_src = im.copy()
    center = (308, 257)
    face_rgb = face_src.getpixel((250, 300))
    remove_baked_hands(face_src, center, (378, 298), (306, 335), face_rgb)
    FS = 121                                                # odd: centre pixel = pivot
    # a square crop centred on the clock's pivot keeps the pivot at the sprite centre
    full = cutout(face_src, (center[0] - 230, center[1] - 230, center[0] + 230, center[1] + 230))
    clock = pixelate(full, (FS, FS), colors=18)
    clock.save(os.path.join(OUT, 'clock_face.png'))
    face_r_px = 165 * FS / 460                              # face radius in sprite pixels

    # ── hands (pivot-centred, pointing up) ──
    hour = hand_sprite(im, (880, 235, 1065, 340), pivot=(915, 285), tip=(1056, 307), length_px=face_r_px * 0.55)
    minute = hand_sprite(im, (745, 125, 810, 350), pivot=(780, 322), tip=(780, 134), length_px=face_r_px * 0.82)
    cap = cutout(im, (1100, 280, 1205, 400))
    cap_px = pixelate(cap, (13, 15), colors=8)
    capc = Image.new('RGBA', (15, 15), (0, 0, 0, 0)); capc.paste(cap_px, (1, 0), cap_px)
    hour = outline(despeckle(hour, 1)); minute = outline(despeckle(minute, 1))
    hour.save(os.path.join(OUT, 'clock_hour.png'))
    minute.save(os.path.join(OUT, 'clock_minute.png'))
    capc.save(os.path.join(OUT, 'clock_cap.png'))

    if '--preview' in sys.argv:
        d = sys.argv[-1]
        k = 6
        big = roses.resize((roses.width * k, roses.height * k), Image.NEAREST)
        bg = Image.new('RGBA', big.size, (30, 18, 45, 255)); bg.paste(big, (0, 0), big); bg.save(os.path.join(d, 'prev_roses.png'))
        # assembled clock at 4:30 for checking
        test = clock.copy()
        for spr, ang in ((hour, (4.5 / 12) * 360), (minute, 180)):
            r = spr.rotate(-ang, resample=Image.NEAREST, center=(spr.width // 2, spr.height // 2))
            test.paste(r, (FS // 2 - r.width // 2, FS // 2 - r.height // 2), r)
        test.paste(capc, (FS // 2 - 7, FS // 2 - 7), capc)
        k = 4
        big = test.resize((FS * k, FS * k), Image.NEAREST)
        bg = Image.new('RGBA', big.size, (30, 18, 45, 255)); bg.paste(big, (0, 0), big); bg.save(os.path.join(d, 'prev_clock.png'))
    print('ok', clock.size, hour.size, minute.size)


if __name__ == '__main__':
    main()
