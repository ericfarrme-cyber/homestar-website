"""OW1 "Meet the owners": the first 23.5 s of Eric and Robb's Westfield
basement walkthrough (Drive: Videos/Homestar regular [Original].mp4), their
own voices, no music, burned-in captions because most stories play muted.

Captions are the transcript (faster-whisper small.en, 2026-12-06), lightly
trimmed; "Rob" corrected to Robb. The cut ends on a full stop at 23.5 s, the
audio fades there, and the end card plays over 3 s of the walk with no voice.
"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import build_story_videos as V
import build_story_cuts as C

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "assets", "owners", "homestar-regular.mp4")
OUT = os.environ.get("STORY_OUT") or os.path.join(HERE, "renders", "story-week-2026-12-07")
FF = V.FF
W, H = 1080, 1920
SPEECH_END = 23.5
DUR = SPEECH_END + 3.0

CAPS = [
    (0.0, 2.1, "Hello, this is Eric and Robb with HomeStar."),
    (2.1, 4.6, "We're excited to present you this beautiful basement"),
    (4.6, 7.9, "in Westfield, Indiana, in a collaboration with Dovetail Design Group."),
    (7.9, 11.8, "The first thing you'll notice is the wonderful carpentry."),
    (11.8, 17.0, "Imported tongue and groove nickel gap, stained, on the ceiling,"),
    (17.0, SPEECH_END, "carried through the basement, with matching beams in the entertainment area and the bar."),
]


def font(name, px):
    return ImageFont.truetype(os.path.join(V.ST.FONTS, name), px)


def caption_png(text, path):
    """White caption, brand font, lower third, on a soft dark band."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = font("PlusJakartaSans-Bold.ttf", 50)
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) > 900 and cur:
            lines.append(cur); cur = w
        else:
            cur = t
    lines.append(cur)
    lh = 64
    y0 = 1450 - len(lines) * lh // 2
    # band
    band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    bd.rounded_rectangle((60, y0 - 26, W - 60, y0 + len(lines) * lh + 18), 28, fill=(10, 16, 32, 150))
    im.alpha_composite(band)
    for i, ln in enumerate(lines):
        tw = d.textlength(ln, font=f)
        d.text(((W - tw) / 2, y0 + i * lh), ln, font=f, fill=(255, 255, 255, 255))
    im.save(path)


def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, "_tmp_OW1")
    os.makedirs(tmp, exist_ok=True)
    # Eric 2026-12-07: frame it as "who walks your estimate", not "meet the
    # owners". The question sits in the upper third for the whole talk; the
    # first caption ("Hello, this is Eric and Robb...") answers it.
    top = V.top_whisper()
    q = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    band = ImageDraw.Draw(q)
    band.rounded_rectangle((48, 128, W - 48, 400), 30, fill=(10, 16, 32, 165))
    dq = ImageDraw.Draw(q)
    dq.text((88, 160), "FREE IN-HOME ESTIMATES", font=font("PlusJakartaSans-ExtraBold.ttf", 28),
            fill=(126, 211, 87, 255))
    f_q = font("PlusJakartaSans-ExtraBold.ttf", 76)
    dq.text((84, 205), "Who Walks", font=f_q, fill=(255, 255, 255, 255))
    dq.text((84, 290), "Your Estimate?", font=f_q, fill=(255, 255, 255, 255))
    top.alpha_composite(q)
    top.save(os.path.join(tmp, "top.png"))
    pngs = []
    for i, (a, b, t) in enumerate(CAPS):
        p = os.path.join(tmp, "c%d.png" % i)
        caption_png(t, p)
        pngs.append((p, a, b))
    end = V.top_whisper()
    # "we currently walk all estimates" (Eric) -- the owners walk them
    end.alpha_composite(V.text_layer("Your Estimate.\nWalked by the Owners.", "FREE IN-HOME ESTIMATES"))
    end_p = os.path.join(tmp, "end.png")
    end.save(end_p)

    inputs = ["-i", SRC, "-loop", "1", "-t", "%.2f" % DUR, "-i", os.path.join(tmp, "top.png")]
    for p, a, b in pngs:
        inputs += ["-loop", "1", "-t", "%.2f" % DUR, "-i", p]
    inputs += ["-loop", "1", "-t", "%.2f" % DUR, "-i", end_p]
    fc = "[0:v]scale=%d:%d:flags=lanczos,fps=30,setsar=1[v0];[v0][1:v]overlay=0:0:enable='lt(t,%.2f)'[v1];" % (W, H, SPEECH_END)
    last = "v1"
    for i, (p, a, b) in enumerate(pngs):
        fc += "[%s][%d:v]overlay=0:0:enable='between(t,%.2f,%.2f)'[c%d];" % (last, i + 2, a, b - 0.01, i)
        last = "c%d" % i
    n_end = len(pngs) + 2
    fc += ("[%d:v]format=rgba,fade=t=in:st=%.2f:d=0.3:alpha=1[e];[%s][e]overlay=0:0:enable='gte(t,%.2f)',format=yuv420p[v];"
           % (n_end, SPEECH_END, last, SPEECH_END))
    fc += "[0:a]atrim=0:%.2f,asetpts=PTS-STARTPTS,afade=t=out:st=%.2f:d=0.35,loudnorm=I=-15:TP=-1.5,apad=whole_dur=%.2f[a]" % (DUR, SPEECH_END - 0.3, DUR)
    out = os.path.join(OUT, "OW1--Eric and Robb (own audio).mp4")
    subprocess.run([FF, "-y", "-loglevel", "error"] + inputs + [
        "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-t", "%.2f" % DUR,
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", out], check=True)
    print(out)


if __name__ == "__main__":
    main()
