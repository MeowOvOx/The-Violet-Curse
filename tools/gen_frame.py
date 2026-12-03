"""
The Violet Curse - the royal portrait frame hidden behind the banner (Hall of Vanity).

Source: tools/ref/frame_banner_ref.webp (left panel: gilded frame with Evelyn).
Cut out from the black background, reduced onto a pixel grid, and a small
purple rose is added at her chest so the painting matches the statue clue
("a purple rose held close to her heart").

    python tools/gen_frame.py [--preview DIR]  -> assets/sprites/portrait_frame.png
"""
import os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_ref_assets import cutout, pixelate, despeckle  # noqa: E402

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'tools', 'ref', 'frame_banner_ref.webp')
OUT = os.path.join(ROOT, 'assets', 'sprites', 'portrait_frame.png')
BOX = (58, 38, 422, 648)        # whole frame incl. top/bottom ornaments
TARGET_H = 152
CHEST = (245, 362)              # her chest in source pixels


def main():
    im = Image.open(SRC).convert('RGB')
    c = cutout(im, BOX, thresh=26)
    s = TARGET_H / c.height
    w = round(c.width * s)
    frame = despeckle(pixelate(c, (w, TARGET_H), colors=40, alpha_cut=0.5), min_n=2)
    # rose held at her chest
    cx, cy = round((CHEST[0] - BOX[0]) * s), round((CHEST[1] - BOX[1]) * s)
    px = frame.load()
    rose = {(-1, -1): (143, 79, 224), (0, -1): (199, 156, 255), (1, -1): (143, 79, 224),
            (-2, 0): (75, 34, 144), (-1, 0): (143, 79, 224), (0, 0): (143, 79, 224), (1, 0): (199, 156, 255), (2, 0): (75, 34, 144),
            (-1, 1): (75, 34, 144), (0, 1): (143, 79, 224), (1, 1): (75, 34, 144), (0, 2): (60, 90, 70)}
    for (dx, dy), col in rose.items():
        px[cx + dx, cy + dy] = col + (255,)
    frame.save(OUT)
    if '--preview' in sys.argv:
        k = 4
        big = frame.resize((frame.width * k, frame.height * k), Image.NEAREST)
        bg = Image.new('RGBA', big.size, (40, 26, 60, 255)); bg.paste(big, (0, 0), big)
        bg.save(os.path.join(sys.argv[-1], 'frame_prev.png'))
    print('ok', frame.size, 'chest', (cx, cy))


if __name__ == '__main__':
    main()
