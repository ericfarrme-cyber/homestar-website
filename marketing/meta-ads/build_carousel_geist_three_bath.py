"""Geist three-bath carousel: 5 square slides (1080x1080) from the landscape
pro photos on the site. Square, because these are 3:2 photos and a 4:5 crop
would cut away most of each room. Slide 1 carries the eyebrow and headline.
Facts from the project page (geist-three-bath in src/App.jsx).
"""
import os
from PIL import Image
import build_story_videos as V

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "renders", "carousel")
S = 1080
ORDER = [1, 7, 3, 9, 10]   # one view per room: navy shower and tub, the window wall, maple vanity, then the other two baths


def square(path):
    im = Image.open(path).convert("RGB")
    r = S / min(im.size)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - S) // 2, (im.height - S) // 2
    return im.crop((x, y, x + S, y + S))


def main():
    os.makedirs(OUT, exist_ok=True)
    for i, n in enumerate(ORDER, 1):
        im = square(os.path.join(V.IMAGES, "geist-three-bath-%d.jpg" % n)).convert("RGBA")
        if i == 1:
            layer = V.text_layer("Three Baths.\nOne House.", "BATHROOMS · GEIST")
            im.alpha_composite(layer.crop((0, 1920 - S, S, 1920)))
        im.convert("RGB").save(os.path.join(OUT, "geist-three-bath-%02d.jpg" % i), quality=92)
    print("ok")


if __name__ == "__main__":
    main()
