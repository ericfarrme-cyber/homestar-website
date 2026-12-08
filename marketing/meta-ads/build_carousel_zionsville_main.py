"""Zionsville main level carousel, 6 slides at 1080x1350 (Instagram 4:5).

Slide 1 carries the eyebrow and two-beat headline in the site voice over a
bottom scrim; the rest are clean photos. Facts in the caption are taken from
the project page (zionsville-kitchen-main-level in src/App.jsx).
"""
import os
from PIL import Image
import build_story_videos as V

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "renders", "carousel")
W, H = 1080, 1350
ORDER = [6, 3, 1, 4, 7, 8]   # one view per room: the study and the pendants each appeared twice in the 8-slide cut
SRC = lambda n: os.path.join(V.IMAGES, "zionsville-kitchen-main-level-%d.jpeg" % n)


def cover(path, bias=0.5):
    im = Image.open(path).convert("RGB")
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = (im.width - W) // 2
    y = int((im.height - H) * bias)
    return im.crop((x, y, x + W, y + H))


def main():
    os.makedirs(OUT, exist_ok=True)
    for i, n in enumerate(ORDER, 1):
        im = cover(SRC(n)).convert("RGBA")
        if i == 1:
            # reuse the story text layer, cropped to the bottom of a 4:5 frame
            layer = V.text_layer("Kitchen, Study, Dining.\nOne Connected Floor.", "MAIN LEVEL · ZIONSVILLE")
            layer = layer.crop((0, 1920 - H, W, 1920))
            im.alpha_composite(layer)
        out = os.path.join(OUT, "zionsville-main-%02d.jpg" % i)
        im.convert("RGB").save(out, quality=92)
        print(out)


if __name__ == "__main__":
    main()
