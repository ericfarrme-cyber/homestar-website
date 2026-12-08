"""Cancel a slow vertical drift in a panning shot.

Eric, 2026-10-09, on the opening vanity pan: "Seems to go up and down just a
bit." Measuring the camera path showed exactly that - the frame sinks about
1.8px over the first half of the shot and comes back by the end. A smooth arc,
not shake.

vidstab is the obvious tool and it is the wrong one here. It is built to strip
high-frequency shake while following the operator's intended path, and a
2.6-second arc looks like intent to it. Measured, it made this shot worse:
peak-to-peak went from 1.8px to 3.2px.

So this measures the drift and subtracts it instead. Phase correlation gives
the vertical shift between consecutive frames, the cumulative sum is the
camera's vertical path, removing the straight-line trend leaves the drift, and
a low-order polynomial of that drives a time-varying crop offset that cancels
it. The crop is a few pixels shorter than the frame to leave room to move.

Only touches the vertical axis. The horizontal pan is the shot and is left
exactly as filmed.

    python stabilize_shot.py <clip> <ss> <dur>      writes into _stab/
"""
import hashlib
import os
import subprocess
import sys

import imageio_ffmpeg
import numpy as np

FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "_stab")
os.makedirs(CACHE, exist_ok=True)

MW, MH = 256, 448          # measurement size
OUT_W, OUT_H = 1080, 1920
MARGIN = 10                # source pixels of vertical room to move within
DEGREE = 6                 # polynomial fitted to the drift


def _measure(path, ss, dur, crop):
    """Per-frame vertical shift, in source pixels."""
    raw = subprocess.run(
        [FF, "-v", "error", "-ss", "%.3f" % ss, "-t", "%.3f" % dur, "-i", path,
         "-vf", "%s,scale=%d:%d" % (crop, MW, MH),
         "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    n = len(raw) // (MW * MH)
    a = np.frombuffer(raw[:n * MW * MH], dtype=np.uint8) \
          .reshape(n, MH, MW).astype(np.float64)
    win = np.outer(np.hanning(MH), np.hanning(MW))
    dys = []
    for i in range(n - 1):
        f1 = np.fft.fft2(a[i] * win)
        f2 = np.fft.fft2(a[i + 1] * win)
        c = f1 * np.conj(f2)
        m = np.abs(c)
        m[m < 1e-12] = 1e-12
        r = np.fft.ifft2(c / m).real
        iy, ix = np.unravel_index(np.argmax(r), r.shape)

        def refine(ctr, mid, lo, hi):
            den = lo - 2 * mid + hi
            return ctr + (0.5 * (lo - hi) / den if abs(den) > 1e-12 else 0.0)

        y = refine(iy, r[iy, ix], r[(iy - 1) % MH, ix], r[(iy + 1) % MH, ix])
        if y > MH / 2:
            y -= MH
        dys.append(y)
    return np.array(dys), n


def stabilize(path, ss, dur, src_h=2160, src_w=3840, sign=-1.0):
    key = hashlib.md5(("%s|%.3f|%.3f|%+.0f" % (path, ss, dur, sign))
                      .encode()).hexdigest()[:10]
    out = os.path.join(CACHE, "stab_%s.mp4" % key)
    if os.path.exists(out):
        return out

    crop_h = src_h - 2 * MARGIN
    crop_w = int(round(crop_h * 9.0 / 16.0))
    x0 = (src_w - crop_w) // 2
    meas_crop = "crop=%d:%d:%d:%d" % (crop_w, crop_h, x0, MARGIN)

    dys, n = _measure(path, ss, dur, meas_crop)
    if n < 4:
        sys.exit("too few frames to measure")

    # Measurement pixels -> source pixels, then integrate to a path.
    dys = dys * (crop_h / float(MH))
    cum = np.concatenate([[0.0], np.cumsum(dys)])
    # Remove the straight-line component: a steady tilt is intent, the
    # departure from it is the drift to cancel.
    drift = cum - np.linspace(0.0, cum[-1], len(cum))
    t = np.linspace(0.0, dur, len(drift))
    poly = np.polyfit(t, drift, DEGREE)

    # Sign convention of the correlation peak is easy to get backwards;
    # it is chosen by measuring both and keeping the one that reduces
    # the residual, not by reasoning about it.
    terms = "+".join("(%.10g)*pow(t,%d)" % (sign * c, DEGREE - i)
                     for i, c in enumerate(poly))
    # Add the drift back on: when the frame has sunk, the crop follows it down.
    yexpr = "clip(%d+(%s),0,%d)" % (MARGIN, terms, 2 * MARGIN)

    subprocess.run(
        [FF, "-y", "-v", "error", "-ss", "%.3f" % ss, "-t", "%.3f" % dur,
         "-i", path, "-vf",
         "crop=%d:%d:%d:'%s',scale=%d:%d:flags=lanczos,setsar=1"
         % (crop_w, crop_h, x0, yexpr, OUT_W, OUT_H),
         "-c:v", "libx264", "-preset", "medium", "-crf", "14",
         "-pix_fmt", "yuv420p", out], check=True)
    print("  drift cancelled: %.1fpx peak-to-peak over %.2fs -> %s"
          % (drift.max() - drift.min(), dur, os.path.basename(out)))
    return out


if __name__ == "__main__":
    print(stabilize(sys.argv[1], float(sys.argv[2]), float(sys.argv[3])))
