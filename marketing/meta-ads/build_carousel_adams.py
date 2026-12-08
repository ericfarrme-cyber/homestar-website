"""The Noblesville zero-entry bath carousel - eight cards, ready to post.

**Card 5 is a photograph, not a video frame.** It was briefly pulled from the
walk-in clip at 5.2s to get a wider shower, and that was a bad call: the
walk-in clip is moving, so the frame carries motion blur. Measured at card
size, it scored 18 on Laplacian variance against 454 for the photograph of
the same wall - a 25x loss of detail, plainly visible. Any time a still of
the subject exists, use the still; a 4K video frame has the pixels but not
the sharpness.

Two things this does beyond cropping.

**Exposure.** Five of the eight frames came off the camera dark - mean
luminance 95 to 107 against a neutral 128 - and none of them have clipped
highlights, so there is room to lift. Each card gets its own gamma, computed
from its own histogram to bring its midtones to a common target. Gamma rather
than a brightness offset: it raises the midtones and leaves black where it is,
so the room brightens without the windows blowing out or the blacks going
milky. The lift is capped, because a photo pushed past its own range looks
worse than a dark one.

**Resolution.** Cards are cut from the camera originals in
`~/Downloads/Adams Completed`, which are 7040x5288, not from the 2000px copies
in `public/images`. Those copies exist to be served by the website and going
through them threw away 92% of the pixels before the crop even happened - a
4:5 card then came from a 1201px-wide region instead of a 4230px-wide one.
Same framing, visibly less detail.

**Framing.** The sources are 4:3. A 4:5 card keeps 60% of their width and a
1:1 card keeps 75%, so the aspect is a real decision about how much of the
room survives, not a formatting detail. Cards are built at 4:5 for feed
presence, and any card whose subject does not survive that crop carries an
`x` offset here rather than being centre-cropped blind.

    python build_carousel_adams.py          writes renders/carousel/
"""
import glob
import os
import subprocess

import imageio_ffmpeg
import numpy as np

FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.abspath(os.path.join(HERE, "..", "..", "public", "images"))
OUT = os.path.join(HERE, "renders", "carousel")
os.makedirs(OUT, exist_ok=True)

W, H = 1080, 1350          # 4:5, the tallest Instagram allows in feed
TARGET_MID = 126.0         # where each card's median is aimed
GAMMA_CAP = 1.55

# (file number, what it is, horizontal bias -1 left .. 0 centre .. +1 right)
# Position in the shoot's own sorted file list, not the public/images number.
# Those web copies are 2000px; these are the 7040px originals.
CAM = os.path.expanduser(r"~/Downloads/Adams Completed")
CARDS = [
    (3,  "the room - vanity wall, mirrors, tub, window", 0.0),
    (21, "the tub under the chandelier",                 0.0),
    (14, "the vanity wall square on",                    0.0),
    (20, "the fluted tile wainscot",                     0.0),
    (25, "the zero-entry shower, wide - bench, glass, mosaic to the room floor", 0.0),
    (19, "the floor-mount filler",                       0.0),
    (11, "the oak cabinet",                              0.0),
    (12, "the thermostat",                               0.0),
]


CROP45 = "crop='min(iw,ih*0.8)':'min(ih,iw*1.25)'"


def stats(path, crop=True):
    vf = (CROP45 + ",scale=320:-2") if crop else "scale=320:-2"
    raw = subprocess.run(
        [FF, "-v", "error", "-i", path, "-vf", vf,
         "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.uint8).astype(np.float32)
    # Fraction near clipping, not the 99.5th percentile. The cabinet
    # card has a sliver of bright window in one corner, which pushed
    # p99.5 over the threshold and held its lift back - the card came
    # out at median 101 while everything else sat near 125.
    return float(np.median(a)), float((a > 250).mean())


def gamma_for(path):
    """Gamma that lifts this frame's median to the target, capped."""
    med, hot = stats(path)
    if med <= 1:
        return 1.0
    g = np.log(med / 255.0) / np.log(TARGET_MID / 255.0)
    g = float(np.clip(g, 1.0, GAMMA_CAP))
    # Back the lift off only when a real part of the frame is near clipping.
    # A sliver of blown window is not a reason to leave the room dark.
    if hot > 0.02 and g > 1.25:
        g = 1.25
    return round(g, 3)


def build():
    made = []
    for pos, (n, note, bias) in enumerate(CARDS, 1):
        src = sorted(glob.glob(os.path.join(CAM, "*.jpg")))[n - 1]
        if not os.path.exists(src):
            print("  missing", src)
            continue
        g = gamma_for(src)
        # Crop to 4:5 from whatever the source is, biased horizontally if the
        # subject is not centred, then size to the card.
        x = "(iw-ow)/2+(iw-ow)/2*(%.3f)" % bias
        vf = ("crop='min(iw,ih*9/11.25)':'min(ih,iw*11.25/9)':'%s':0,"
              "scale=%d:%d:flags=lanczos,"
              "eq=gamma=%.3f:saturation=1.04:contrast=1.03,"
              "unsharp=5:5:0.3" % (x, W, H, g))
        dst = os.path.join(OUT, "adams-carousel-%02d.jpg" % pos)
        subprocess.run([FF, "-y", "-v", "error", "-i", src, "-vf", vf,
                        "-q:v", "2", dst], check=True)
        after, _ = stats(dst, crop=False)
        print("  card %d (src %2d)  gamma %.3f  median -> %5.1f   %s"
              % (pos, n, g, after, note))
        made.append(dst)
    return made


if __name__ == "__main__":
    print("carousel ->", OUT)
    build()
