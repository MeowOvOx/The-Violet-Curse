"""
The Violet Curse - pixel-art asset generator.

Draws Evelyn's sprite sheet (4 directions x 4 walk frames) and the five
conservatory roses pixel by pixel on a fixed grid, then writes PNGs with
transparent backgrounds.

    python tools/gen_sprites.py            # writes assets/sprites/*
    python tools/gen_sprites.py --preview  # also writes 8x previews

Sheet layout (evelyn_sheet.png, 32x48 per frame):
    row 0 = down (front), row 1 = left, row 2 = right, row 3 = up (back)
    col 0 = idle, col 1 = step A, col 2 = idle/passing, col 3 = step B
"""
import math, os, sys
from PIL import Image

FW, FH = 32, 48
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'sprites')

C = {
    'OL': '#1b1029',
    'H0': '#4b2a85', 'H1': '#6f47b3', 'H2': '#9b6fdc', 'H3': '#c29cf2', 'H4': '#e9d9ff',
    'S0': '#dea8b9', 'S1': '#f7dde2', 'S2': '#fff2f3',
    'E0': '#3a1868', 'E1': '#8a4de0', 'E2': '#c79cff', 'EW': '#ffffff',
    'D0': '#110a1b', 'D1': '#221733', 'D2': '#372851', 'D3': '#54417a',
    'P0': '#5d36a3', 'P1': '#9662dc', 'P2': '#c9a2ff',
    'G0': '#9c7430', 'G1': '#e3bd63',
    'R0': '#2e1659', 'R1': '#5a2fa3', 'R2': '#8a5bd8', 'R3': '#b994f2',
    'B0': '#1c1428', 'B1': '#33264a', 'B2': '#4f3d6e',
    'M': '#b0607f', 'BL': '#f3b1c5',
}


def hexrgba(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


class Grid:
    def __init__(self, w=FW, h=FH):
        self.w, self.h = w, h
        self.px = [[None] * w for _ in range(h)]

    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h and c:
            self.px[y][x] = c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[y][x]
        return None

    def span(self, y, x0, x1, c):
        for x in range(x0, x1 + 1):
            self.set(x, y, c)

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            self.span(y, x0, x1, c)

    def outline(self, col='OL'):
        add = []
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x] is None:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        if self.get(x + dx, y + dy) not in (None, col):
                            add.append((x, y)); break
        for x, y in add:
            self.px[y][x] = col

    def flipped(self):
        g = Grid(self.w, self.h)
        for y in range(self.h):
            for x in range(self.w):
                g.px[y][self.w - 1 - x] = self.px[y][x]
        return g

    def image(self, pal=C):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for y in range(self.h):
            for x in range(self.w):
                c = self.px[y][x]
                if c:
                    im.putpixel((x, y), hexrgba(pal[c]))
        return im


def sym(g, y, x0, x1, c, cx2=31):
    """span mirrored around the sprite's centre (columns 15|16)."""
    g.span(y, x0, x1, c)
    g.span(y, cx2 - x1, cx2 - x0, c)


# ───────────────────────── Evelyn ─────────────────────────
def draw_rose_acc(g, x, y, flip=False):
    """Purple rose hair accessory, 7x6, top-left at (x, y)."""
    m = [
        '.0110..',
        '0123210',
        '1233321',
        '1232321',
        '0122210',
        '.0110..',
    ]
    cols = {'0': 'R0', '1': 'R1', '2': 'R2', '3': 'R3'}
    for j, row in enumerate(m):
        for i, ch in enumerate(row):
            if ch != '.':
                xx = x + (len(row) - 1 - i if flip else i)
                g.set(xx, y + j, cols[ch])


def legs_front(g, bob, step, back=False):
    """Two legs with thigh-high boots. step: 0 idle, 1 left lifted, 2 right lifted."""
    for side, (x0, x1) in enumerate(((12, 14), (17, 19))):
        lift = 2 if (step == 1 and side == 0) or (step == 2 and side == 1) else 0
        top = 38 + bob
        bottom = 46 - lift
        for y in range(top, bottom + 1):
            if y <= 39 + bob:
                c = 'D1'                     # dark stockings above boots
            else:
                c = 'B1'
            g.span(y, x0, x1, c)
            g.set(x0 if not back else x1, y, 'B2' if y > 39 + bob else 'D2')
        # boot cuff + bow
        g.span(40 + bob, x0, x1, 'P0')
        if not back:
            g.set(x0 + 1, 40 + bob, 'P1')
        # sole
        g.span(bottom, x0, x1, 'B0')


def body_front(g, b, step, back=False):
    # arms (sleeves) with swing
    swingL = -1 if step == 2 else (1 if step == 1 else 0)
    swingR = -swingL
    for side, (x0, x1), sw in ((0, (9, 11), swingL), (1, (20, 22), swingR)):
        for y in range(19 + b, 28 + b + sw):
            g.span(y, x0, x1, 'D1')
            g.set(x0 if side == 0 else x1, y, 'D0')
            g.set(x0 + 1, y, 'D2')
        g.span(28 + b + sw, x0, x1, 'P1')                 # lace cuff
        if not back:
            g.span(29 + b + sw, x0, x1, 'S1')             # hands
            g.set(x0 + 1, 30 + b + sw, 'S0')
    # bodice
    for y in range(19 + b, 27 + b):
        g.span(y, 12, 19, 'D1')
    g.span(19 + b, 13, 18, 'D2')
    if not back:
        g.span(20 + b, 13, 18, 'P1'); g.span(21 + b, 14, 17, 'P1')  # bow
        g.set(13, 21 + b, 'P0'); g.set(18, 21 + b, 'P0')
        g.span(20 + b, 15, 16, 'P0'); g.span(21 + b, 15, 16, 'P2')
        g.set(15, 23 + b, 'G1'); g.set(16, 23 + b, 'G0')            # brooch
        g.set(15, 24 + b, 'P1'); g.set(16, 24 + b, 'P0')
        g.span(26 + b, 12, 19, 'G0')                                 # waist sash
    else:
        g.span(24 + b, 13, 18, 'P0'); g.span(25 + b, 14, 17, 'P1')  # back lacing bow
    # skirt
    widths = {27: (11, 20), 28: (10, 21), 29: (9, 22), 30: (8, 23), 31: (7, 24), 32: (7, 24), 33: (7, 24), 34: (6, 25), 35: (6, 25)}
    for y, (x0, x1) in widths.items():
        g.span(y + b, x0, x1, 'D1')
        g.set(x0, y + b, 'D0'); g.set(x1, y + b, 'D0')
        for fx in (10, 15, 21):                                    # folds
            if x0 < fx < x1 and y > 28:
                g.set(fx, y + b, 'D2')
        if y > 30:
            g.set(x0 + 1, y + b, 'D0')
    g.span(28 + b, 13, 18, 'D2')
    if not back:
        for y in range(29, 36):                                    # layered underskirt panel
            w = (y - 29) // 3
            g.span(y + b, 14 - w, 17 + w, 'P0')
            g.set(14 - w, y + b, 'D3'); g.set(17 + w, y + b, 'D3')
        g.span(33 + b, 13, 18, 'P1')
        g.set(15, 22 + b, 'G1'); g.set(16, 25 + b, 'G1')            # gold buttons
    # lace hem
    for x in range(6, 26):
        g.set(x, 36 + b, 'P1' if (x % 2 == 0) else 'P2')
    for x in range(7, 25):
        if x % 3 != 1:
            g.set(x, 37 + b, 'P0')


def half_width(y):
    """Hair half-width per row: round crown, then long wavy hair widening downwards."""
    if y < 3: return 0
    if y < 7: return {3: 5.5, 4: 7.5, 5: 8.5, 6: 9.5}[y]
    if y < 13: return 10.0
    return 10.0 + 1.2 + (y - 13) * 0.09 + 1.1 * math.sin(y * 0.62)


def wavy_hair(g, b, sway, base, edge, strand, y_top=3, y_bot=31, cx=15.5, strands=(-7, -3.5, 3.5, 7)):
    for y in range(y_top, y_bot + 1):
        hw = half_width(y)
        sx = sway if y > 22 else 0
        x0 = int(round(cx - hw)) + sx
        x1 = int(round(cx + hw)) + sx
        g.span(y + b, x0, x1, base)
        g.set(x0, y + b, edge); g.set(x1, y + b, edge)
        if y > 9:
            for k in strands:                             # flowing strand lines
                xs = int(round(cx + k + 1.0 * math.sin(y * 0.5 + k)))
                if y % 9 != 0:
                    g.set(xs + sx, y + b, strand)
    # curly tips
    hw = half_width(y_bot)
    for i, off in enumerate((-hw + 1.5, -hw * 0.45, hw * 0.45, hw - 1.5)):
        x = int(round(cx + off)) + sway
        g.span(y_bot + 1 + b, x - 1, x + 1, base)
        g.set(x + (1 if i < 2 else -1), y_bot + 2 + b, edge)
        g.set(x, y_bot + 2 + b, base)


def hair_back_mass(g, b, sway):
    wavy_hair(g, b, sway, 'H1', 'H0', 'H0')


def head_front(g, b):
    # top of hair
    sym(g, 2 + b, 12, 15, 'H2')
    sym(g, 3 + b, 10, 15, 'H2')
    sym(g, 4 + b, 8, 15, 'H2')
    for y in range(5, 9):
        sym(g, y + b, 7, 15, 'H2')
    g.span(1 + b, 15, 17, 'H2'); g.set(17, 0 + b, 'H2')          # ahoge
    # face
    g.span(8 + b, 11, 20, 'S1')
    for y in range(9, 16):
        g.span(y + b, 10, 21, 'S1')
    g.span(16 + b, 11, 20, 'S1')
    g.span(17 + b, 12, 19, 'S1')
    g.span(17 + b, 12, 13, 'S0'); g.span(17 + b, 18, 19, 'S0')
    g.set(10, 15 + b, 'S0'); g.set(21, 15 + b, 'S0')
    g.span(18 + b, 14, 17, 'S0')                                   # neck
    # bangs with strands
    for y in range(5, 9):
        sym(g, y + b, 8, 15, 'H2')
    sym(g, 9 + b, 9, 15, 'H2')
    for x in (10, 11, 13, 14, 15):
        g.set(x, 10 + b, 'H2'); g.set(31 - x, 10 + b, 'H2')
    for x in (10, 13):
        g.set(x, 11 + b, 'H1'); g.set(31 - x, 11 + b, 'H1')
    sym(g, 10 + b, 12, 12, 'S1')
    for x in (11, 14, 15):
        g.set(x, 10 + b, 'H1'); g.set(31 - x, 10 + b, 'H1')
    # hair shine
    g.span(4 + b, 11, 14, 'H3'); g.span(5 + b, 10, 12, 'H3'); g.set(11, 4 + b, 'H4'); g.set(12, 4 + b, 'H4')
    g.span(5 + b, 19, 20, 'H3')
    # side locks framing the face: thin wavy strands in front of the shoulders
    for y in range(9, 31):
        wave = int(round(1.2 * math.sin(y * 0.55)))
        for side in (0, 1):
            x0 = (7 + wave) if side == 0 else (23 - wave)
            g.span(y + b, x0, x0 + 1, 'H2')
            g.set(x0 if side == 0 else x0 + 1, y + b, 'H1')
            if y % 6 == 2:
                g.set(x0 + (1 if side == 0 else 0), y + b, 'H3')
    # eyes (3x3 each, lash line above)
    for ex in (11, 18):
        g.span(12 + b, ex - 1 if ex == 11 else ex, ex + 2 if ex == 18 else ex + 2, 'OL')
        g.set(ex, 13 + b, 'E0'); g.set(ex + 1, 13 + b, 'EW'); g.set(ex + 2, 13 + b, 'E1')
        g.set(ex, 14 + b, 'E0'); g.set(ex + 1, 14 + b, 'E1'); g.set(ex + 2, 14 + b, 'E2')
        g.set(ex, 15 + b, 'E0'); g.set(ex + 1, 15 + b, 'E0'); g.set(ex + 2, 15 + b, 'E1')
    g.span(16 + b, 10, 11, 'BL'); g.span(16 + b, 20, 21, 'BL')
    g.set(15, 16 + b, 'M'); g.set(16, 16 + b, 'M')
    # rose accessory on her left (viewer's right) + ribbon tails
    draw_rose_acc(g, 21, 2 + b)
    for y in range(8, 16):
        g.set(25, y + b, 'D0' if y % 3 else 'P0'); g.set(26, y + 1 + b, 'D1')


def evelyn_front(frame):
    g = Grid()
    step = {0: 0, 1: 1, 2: 0, 3: 2}[frame]
    b = -1 if frame in (1, 3) else 0
    sway = {0: 0, 1: 1, 2: 0, 3: -1}[frame]
    hair_back_mass(g, b, sway)
    legs_front(g, 0, step)
    body_front(g, b, step)
    head_front(g, b)
    g.outline()
    return g


def evelyn_back(frame):
    g = Grid()
    step = {0: 0, 1: 2, 2: 0, 3: 1}[frame]
    b = -1 if frame in (1, 3) else 0
    sway = {0: 0, 1: -1, 2: 0, 3: 1}[frame]
    legs_front(g, 0, step, back=True)
    body_front(g, b, step, back=True)
    # long wavy hair covering the back
    wavy_hair(g, b, sway, 'H2', 'H1', 'H1', y_top=3, y_bot=31, strands=(-6, -2, 2, 6))
    g.span(2 + b, 13, 18, 'H2'); g.span(1 + b, 15, 17, 'H2')
    # glossy ring highlight across the crown
    for x in range(9, 23):
        yy = 6 + int(round(abs(x - 15.5) * 0.25))
        g.set(x, yy + b, 'H3')
    g.span(6 + b, 13, 18, 'H4')
    for y in (14, 20, 26):
        g.set(10 + (sway if y > 22 else 0), y + b, 'H3'); g.set(21 + (sway if y > 22 else 0), y + b, 'H3')
    # rose seen from behind: on her left = viewer's left
    draw_rose_acc(g, 4, 2 + b, flip=True)
    for y in range(8, 16):
        g.set(6, y + b, 'D0' if y % 3 else 'P0'); g.set(5, y + 1 + b, 'D1')
    g.outline()
    return g


def evelyn_right(frame):
    """Facing right; 'left' is this mirrored."""
    g = Grid()
    b = -1 if frame in (1, 3) else 0
    sway = {0: 0, 1: -1, 2: 0, 3: -1}[frame]
    # hair mass behind (wavy, flowing back)
    for y in range(3, 31):
        x0 = {3: 11, 4: 9, 5: 8}.get(y, 7)
        if y >= 13:
            x0 = int(round(6 - (y - 13) * 0.06 + 1.1 * math.sin(y * 0.6)))
        x1 = 22 if y < 10 else (17 if y < 20 else 15)
        sx = sway if y > 20 else 0
        g.span(y + b, x0 + sx, x1, 'H1')
        g.set(x0 + sx, y + b, 'H0')
        if y > 10:
            xs = int(round(10 + 1.0 * math.sin(y * 0.5)))
            if y % 6 < 4: g.set(xs + sx, y + b, 'H0')
    for x0, x1, y in ((5, 8, 31), (10, 13, 31), (6, 7, 32), (11, 12, 32)):
        g.span(y + b, x0 + sway, x1 + sway, 'H1' if y == 31 else 'H0')
    # legs: stride
    stride = {0: 0, 1: 3, 2: 0, 3: -3}[frame]
    for leg, off in ((0, -stride), (1, stride)):
        x0 = 14 + off
        lift = 1 if frame in (1, 3) and leg == 0 else 0
        for y in range(38, 47 - lift):
            g.span(y, x0, x0 + 2, 'B1' if y > 39 else 'D1')
            g.set(x0, y, 'B2' if y > 39 else 'D2')
        g.span(40, x0, x0 + 2, 'P0'); g.set(x0 + 2, 40, 'P1')
        g.span(46 - lift, x0, x0 + 3, 'B0')
    # skirt (profile, flares backwards)
    sk = {27: (12, 20), 28: (11, 21), 29: (10, 21), 30: (9, 22), 31: (8, 22), 32: (8, 23), 33: (7, 23), 34: (7, 23), 35: (6, 24)}
    for y, (x0, x1) in sk.items():
        g.span(y + b, x0, x1, 'D1'); g.set(x0, y + b, 'D0'); g.set(x1, y + b, 'D0')
        if y > 28:
            g.set(12, y + b, 'D2'); g.set(18, y + b, 'D2')
    for x in range(6, 25):
        g.set(x, 36 + b, 'P1' if x % 2 == 0 else 'P2')
    for x in range(7, 24):
        if x % 3 != 1:
            g.set(x, 37 + b, 'P0')
    # torso
    for y in range(19, 27):
        g.span(y + b, 13, 19, 'D1')
    g.span(19 + b, 15, 19, 'D2')
    g.span(20 + b, 18, 20, 'P1'); g.set(20, 21 + b, 'P2'); g.set(19, 21 + b, 'P0')   # bow seen from side
    g.span(26 + b, 13, 19, 'G0')
    # near arm, swinging
    swing = {0: 0, 1: -2, 2: 0, 3: 2}[frame]
    for y in range(20 + b, 28 + b):
        t = (y - 20 - b) / 8
        x = 15 + round(swing * t)
        g.span(y, x, x + 2, 'D1'); g.set(x + 2, y, 'D2')
    hx = 15 + swing
    g.span(28 + b, hx, hx + 2, 'P1')
    g.span(29 + b, hx, hx + 2, 'S1'); g.set(hx + 2, 30 + b, 'S0')
    # head
    for y in range(2, 9):
        x0 = {2: 13, 3: 11, 4: 10}.get(y, 9)
        g.span(y + b, x0, 22 if y > 3 else 20, 'H2')
    g.span(1 + b, 16, 18, 'H2'); g.set(19, 0 + b, 'H2')
    # face (profile, looking right)
    for y in range(8, 17):
        x0 = 15 if y < 15 else 16
        x1 = {8: 22, 9: 23, 10: 23, 11: 23, 12: 23, 13: 23, 14: 23, 15: 22, 16: 21}[y]
        g.span(y + b, x0, x1, 'S1')
    g.set(24, 13 + b, 'S1')                                     # nose tip
    g.span(17 + b, 17, 20, 'S0'); g.span(18 + b, 16, 18, 'S0')  # chin & neck
    # bangs over forehead
    for y in range(5, 10):
        g.span(y + b, 13, 23 - (1 if y == 9 else 0), 'H2')
    for x in (16, 19, 22):
        g.set(x, 10 + b, 'H2'); g.set(x, 11 + b, 'H1')
    g.set(18, 10 + b, 'H1')
    # side lock in front of the ear
    for y in range(9, 24):
        g.span(y + b, 13, 14, 'H2'); g.set(13, y + b, 'H1')
    # eye (open, looking right)
    g.span(12 + b, 19, 22, 'OL')
    g.set(19, 13 + b, 'E0'); g.set(20, 13 + b, 'EW'); g.set(21, 13 + b, 'E1')
    g.set(19, 14 + b, 'E0'); g.set(20, 14 + b, 'E1'); g.set(21, 14 + b, 'E2')
    g.set(19, 15 + b, 'E0'); g.set(20, 15 + b, 'E0'); g.set(21, 15 + b, 'E1')
    g.set(21, 16 + b, 'BL'); g.set(22, 16 + b, 'BL')
    g.set(23, 16 + b, 'M')
    # shine
    g.span(4 + b, 13, 17, 'H3'); g.set(14, 4 + b, 'H4'); g.set(15, 4 + b, 'H4')
    # rose at the back of the head
    draw_rose_acc(g, 6, 3 + b, flip=True)
    for y in range(9, 17):
        g.set(8, y + b, 'D0' if y % 3 else 'P0')
    g.outline()
    return g


def evelyn_sheet():
    rows = []
    for fr in range(4):
        rows.append(('down', fr, evelyn_front(fr)))
    for fr in range(4):
        rows.append(('left', fr, evelyn_right(fr).flipped()))
    for fr in range(4):
        rows.append(('right', fr, evelyn_right(fr)))
    for fr in range(4):
        rows.append(('up', fr, evelyn_back(fr)))
    return rows


# ───────────────────────── Roses ─────────────────────────
ROSE_RAMPS = {
    'blue':   ['#151a52', '#26349b', '#3f5bd8', '#7895f3', '#c2d0ff'],
    'yellow': ['#5e3a0c', '#a96d16', '#e0a632', '#f6d56b', '#fff3bd'],
    'red':    ['#430913', '#861425', '#c9283a', '#ee5f70', '#ffb6bf'],
    'pink':   ['#64204a', '#ad417a', '#e27aab', '#f6aed0', '#ffe2f0'],
    'white':  ['#585276', '#958eb6', '#cec8e6', '#ede9f9', '#ffffff'],
    'purple': ['#2a1250', '#4f2694', '#7a45cc', '#a879ee', '#dcc2ff'],
}
LEAF = ['#1d1430', '#382a55', '#57457e', '#7e6aa6']
GEM = ['#3a1a6e', '#7b44d6', '#c59cff']
RW, RH = 24, 30

ROSE_MAP = [
    # bloom 18 wide, centred in 24 (x offset 3); digits = ramp index (0 darkest .. 4 lightest)
    '......000000......',
    '....0033443300....',
    '...034444444430...',
    '..03443322344430..',
    '.0344321112344330.',
    '.0343210012443430.',
    '03342100012334430.',
    '03432111123323430.',
    '034332233322233430',
    '0233433344433432 0',
    '.0233344443334320.',
    '.0022333333333200.',
    '..00222333322200..',
    '....0011111100....',
]


def rose(name):
    ramp = ROSE_RAMPS[name]
    g = Grid(RW, RH)
    pal = dict(C)
    for i, c in enumerate(ramp):
        pal[f'r{i}'] = c
    for i, c in enumerate(LEAF):
        pal[f'l{i}'] = c
    for i, c in enumerate(GEM):
        pal[f'g{i}'] = c
    # leaves (behind the bloom)
    leaf = [
        '....1122...',
        '..112233...',
        '.1123332...',
        '11233321...',
        '1123221....',
        '.11211.....',
    ]
    for j, row in enumerate(leaf):
        for i, ch in enumerate(row):
            if ch != '.':
                c = f'l{int(ch)}'
                g.set(0 + i, 12 + j, c)                      # left leaf
                g.set(RW - 1 - i, 12 + j, c)                 # right leaf (mirrored)
    # small upper leaves
    for (x, y) in ((2, 8), (3, 8), (2, 9), (21, 8), (20, 8), (21, 9)):
        g.set(x, y, 'l2')
    # stem
    for y in range(14, 21):
        g.set(11, y, 'l1'); g.set(12, y, 'l3')
    # bloom, built from petals (light comes from the upper left)
    def ell(cx, cy, rx, ry):
        pts = []
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                    pts.append((x, y))
        return pts

    def petal(cx, cy, rx, ry, base, rim, shade, seam=None):
        pts = ell(cx, cy, rx, ry)
        ps = set(pts)
        for x, y in pts:
            c = base
            if (x, y - 1) not in ps:
                c = rim                                  # lit upper edge
            elif (x, y + 1) not in ps or (x - 1, y) not in ps and x > cx:
                c = shade
            g.set(x, y, c)
        if seam:
            for x, y in pts:
                if (x, y + 1) not in ps:
                    g.set(x, y, seam)
        return ps

    ox, oy = 12, 1                                       # bloom centre column / top row
    petal(ox, oy + 6.5, 9.2, 6.2, 'r1', 'r3', 'r0')                  # back petals
    petal(ox, oy + 5.0, 5.2, 3.6, 'r2', 'r4', 'r1')                  # inner bud
    # spiral of the rolled centre
    for i in range(26):
        t = i / 25 * math.pi * 2.6
        r = 0.6 + t * 0.55
        x = int(round(ox + 0.6 + math.cos(t + 1.2) * r * 1.05))
        y = int(round(oy + 5.2 + math.sin(t + 1.2) * r * 0.62))
        g.set(x, y, 'r0')
    g.set(ox - 2, oy + 3, 'r4'); g.set(ox - 1, oy + 3, 'r4')
    petal(ox - 5.2, oy + 8.6, 4.4, 4.4, 'r2', 'r3', 'r1', seam='r0')  # left wrap petal
    petal(ox + 5.2, oy + 8.6, 4.4, 4.4, 'r1', 'r2', 'r0', seam='r0')  # right wrap petal (shadow side)
    petal(ox, oy + 10.6, 6.8, 3.4, 'r2', 'r4', 'r1', seam='r0')      # front cup petal
    for x in range(ox - 4, ox + 1):
        g.set(x, oy + 8, 'r3')                                     # sheen on the cup lip
    # dangling gem with gold cap
    g.span(20, 10, 13, 'G0'); g.span(21, 11, 12, 'G1')
    g.set(11, 22, 'g1'); g.set(12, 22, 'g1')
    g.span(23, 10, 13, 'g1'); g.set(11, 23, 'g2')
    g.span(24, 10, 13, 'g0'); g.set(12, 24, 'g1')
    g.set(11, 25, 'g0'); g.set(12, 25, 'g0')
    g.set(11, 26, 'G1'); g.set(12, 27, 'G0')
    # sparkles
    for (x, y) in ((1, 2), (22, 4), (0, 20), (23, 18)):
        g.set(x, y, 'g2')
    g.outline()
    return g, pal


def stone_palette():
    pal = {}
    for k, v in C.items():
        r, gg, b, _ = hexrgba(v)
        lum = 0.3 * r + 0.59 * gg + 0.11 * b
        if k == 'OL':
            pal[k] = '#3a3446'; continue
        lv = int(110 + lum * 0.55)
        pal[k] = '#%02x%02x%02x' % (min(255, lv), min(255, lv - 6), min(255, lv + 12))
    return pal


def main():
    os.makedirs(OUT, exist_ok=True)
    frames = evelyn_sheet()
    sheet = Image.new('RGBA', (FW * 4, FH * 4), (0, 0, 0, 0))
    stone = Image.new('RGBA', (FW * 4, FH * 4), (0, 0, 0, 0))
    spal = stone_palette()
    fdir = os.path.join(OUT, 'evelyn_frames'); os.makedirs(fdir, exist_ok=True)
    for idx, (d, fr, g) in enumerate(frames):
        im = g.image()
        sheet.paste(im, (fr * FW, (idx // 4) * FH))
        stone.paste(g.image(spal), (fr * FW, (idx // 4) * FH))
        im.save(os.path.join(fdir, f'evelyn_{d}_{fr}.png'))
    sheet.save(os.path.join(OUT, 'evelyn_sheet.png'))
    stone.save(os.path.join(OUT, 'evelyn_stone_sheet.png'))
    names = ['blue', 'yellow', 'red', 'pink', 'white', 'purple']
    roses = Image.new('RGBA', (RW * len(names), RH), (0, 0, 0, 0))
    for i, n in enumerate(names):
        g, pal = rose(n)
        roses.paste(g.image(pal), (i * RW, 0))
    roses.save(os.path.join(OUT, 'roses.png'))
    if '--preview' in sys.argv:
        k = 8
        prev = Image.new('RGBA', (sheet.width * k + 40, sheet.height * k), (40, 24, 60, 255))
        prev.paste(sheet.resize((sheet.width * k, sheet.height * k), Image.NEAREST), (0, 0), sheet.resize((sheet.width * k, sheet.height * k), Image.NEAREST))
        prev.save(os.path.join(sys.argv[-1], 'preview_evelyn.png'))
        rp = Image.new('RGBA', (roses.width * 8, roses.height * 8), (30, 18, 45, 255))
        big = roses.resize((roses.width * 8, roses.height * 8), Image.NEAREST)
        rp.paste(big, (0, 0), big)
        rp.save(os.path.join(sys.argv[-1], 'preview_roses.png'))
    print('ok')


if __name__ == '__main__':
    main()
