"""Makes the practice pictures for Photo Measurer: marker.webp, copper.webp, drink.webp and truth.json.

They are drawn on a computer, not photographed (the page says so). The solutions follow Beer's law at 31 wavelengths,
then a model camera turns the light into a picture: broad red, green and blue sensors, a color matrix, a little stray
light, a tone curve, grain and WebP compression. truth.json holds what went into each picture (spot positions in
pixels, concentrations), so the tests can compare the tool with the known answers.

strips.webp is a real photo by Nick Zorn, from the Lab Notes post on food coloring. This script only resizes it
when a copy of the original is given:  python3 make_photos.py path/to/food-color-chromatography-results.jpg
Needs Python 3 with Pillow and numpy."""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1400, 1050
TOP, TALL = 110, 850  # the part of the solution pictures that is kept: less empty wall and table
SS = 2  # drawn at twice the size, then scaled down
WL = np.arange(400, 701, 10.0)


def band(peak, width):
    return np.exp(-0.5 * ((WL - peak) / width) ** 2)


# ---- The camera ------------------------------------------------------------------------------------------------------
SENSOR = np.array([band(602, 32), band(536, 38), band(461, 27)])
LAMP = (1 + 0.15 * (WL - 550) / 150) * (1 + 0.25 * band(450, 14))
MATRIX = np.eye(3) * 1.36 - 0.12
EXPOSURE, STRAY, TONE = 0.86, 0.008, 0.12


def encode(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def camera(light, rng, grain):
    """light: linear light over white paper (rows, columns, 3) with 1 for white paper in full light."""
    v = encode(np.clip(light @ MATRIX.T, 0, None) * EXPOSURE + STRAY)
    v = v + TONE * (v - 0.5) * 2 * v * (1 - v)
    noise = rng.normal(0, grain, v.shape[:2] + (1,)) + rng.normal(0, grain * 0.6, v.shape)
    return (np.clip(v + noise, 0, 1) * 255 + 0.5).astype(np.uint8)


def through(absorbance):
    """What fraction of the light each sensor sees through a solution with this absorbance spectrum."""
    return (SENSOR @ (LAMP * 10 ** (-absorbance))) / (SENSOR @ LAMP)


# ---- Drawing helpers -------------------------------------------------------------------------------------------------
def mask(draw_fn, blur=0.0):
    im = Image.new("L", (W * SS, H * SS), 0)
    draw_fn(ImageDraw.Draw(im))
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur * SS))
    return np.asarray(im.resize((W, H), Image.LANCZOS), dtype=np.float32)[..., None] / 255


def font(size):
    for name in ("DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf"):
        try:
            return ImageFont.truetype(name, int(size * SS))
        except OSError:
            continue
    return ImageFont.load_default(int(size * SS))


def s(*xs):
    return [x * SS for x in xs]


def smooth(rng, cell, amount):
    small = rng.normal(0, 1, (H // cell + 2, W // cell + 2)).astype(np.float32)
    im = Image.fromarray(small).resize((W, H), Image.BICUBIC)
    return (np.asarray(im) * amount)[..., None]


def over(base, m, color):
    return base * (1 - m) + m * np.asarray(color, dtype=np.float32)


# ---- A row of vials in front of white paper --------------------------------------------------------------------------
def vials(name, spectrum, top, labels, unknown, unit, light_left, light_right, seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    lamp = light_left + (light_right - light_left) * (xx / W)
    lamp = lamp * (1 - 0.10 * ((yy - H * 0.42) / H) ** 2 * 4 * 0.5)
    img = np.ones((H, W, 3), np.float32) * np.array([0.98, 0.985, 0.99], np.float32)
    horizon = 742
    # The paper curves from the wall to the table: a soft, slightly darker fold.
    fold = np.exp(-((yy - horizon) / 60.0) ** 2) * 0.05 + (yy > horizon) * 0.03
    img = img * (1 - fold[..., None]) + smooth(rng, 5, 0.004) + smooth(rng, 60, 0.006)

    n = len(labels)
    pitch, w = (W - 120) / n, 118
    y0, y1, fill = 250, 800, 372
    order = list(range(n))
    truth = []
    for i in order:
        conc = labels[i] if labels[i] is not None else unknown
        cx = 60 + pitch * (i + 0.5)
        x0, x1 = cx - w / 2, cx + w / 2
        T = through(spectrum * top * conc)
        # Shadow and the colored light the vial throws on the paper.
        img *= 1 - 0.30 * mask(lambda d: d.ellipse(s(x0 - 6, y1 - 26, x1 + 26, y1 + 22), fill=255), 11)
        img = img * (1 - 0.55 * mask(lambda d: d.ellipse(s(x0 + 16, y1 + 4, x1 + 60, y1 + 44), fill=255), 14) * (1 - T))
        glass = mask(lambda d: d.rounded_rectangle(s(x0, y0, x1, y1), radius=16 * SS, fill=255))
        inner = mask(lambda d: d.rounded_rectangle(s(x0 + 7, y0 - 30, x1 - 7, y1 - 12), radius=11 * SS, fill=255))
        liquid = inner * mask(lambda d: d.rectangle(s(x0, fill, x1, y1), fill=255), 0.6)
        img = img * (1 - 0.055 * glass)
        # The solution: Beer's law through a path that is the same for every vial.
        img = img * (1 - liquid + liquid * T)
        # Darker glass edges, inside the wall only.
        edge = np.clip(glass - inner, 0, 1)
        img = img * (1 - 0.34 * edge)
        img = img * (1 - 0.10 * liquid * np.clip(1 - np.minimum(xx - (x0 + 7), (x1 - 7) - xx) / 12, 0, 1)[..., None])
        # The curved surface of the liquid and the rim of the vial.
        men = mask(lambda d: d.ellipse(s(x0 + 7, fill - 11, x1 - 7, fill + 11), fill=255))
        img = img * (1 - 0.10 * men) * (1 - men * 0.35 * (1 - T))
        rim = mask(lambda d: d.ellipse(s(x0, y0 - 13, x1, y0 + 13), outline=255, width=5 * SS))
        img = img * (1 - 0.30 * rim)
        # Two reflections of the lamp. A circle placed on one reads too bright, as in a real photo.
        shine = mask(lambda d: d.rounded_rectangle(s(x0 + 15, y0 + 34, x0 + 25, y1 - 60), radius=5 * SS, fill=255), 1.2)
        img = img + 0.62 * shine * (1 - 0.35 * liquid) * np.clip(1.08 - img, 0, 1)
        thin = mask(lambda d: d.rounded_rectangle(s(x1 - 17, y0 + 50, x1 - 13, y1 - 120), radius=2 * SS, fill=255), 0.8)
        img = img + 0.35 * thin * np.clip(1.05 - img, 0, 1)
        # A small tag in front of each vial.
        tag = mask(lambda d: d.rounded_rectangle(s(cx - 48, y1 + 58, cx + 48, y1 + 118), radius=9 * SS, fill=255))
        img *= 1 - 0.20 * mask(lambda d: d.rounded_rectangle(s(cx - 47, y1 + 63, cx + 50, y1 + 123), radius=9 * SS, fill=255), 4)
        img = over(img, tag, [0.93, 0.93, 0.90] if labels[i] is not None else [0.98, 0.80, 0.32])
        text = "X" if labels[i] is None else ("0" if conc == 0 else unit % conc)
        ink = mask(lambda d: d.text(s(cx, y1 + 88), text, font=font(33 if len(text) < 4 else 30), anchor="mm", fill=255))
        img = over(img, ink, [0.03, 0.05, 0.10])
        truth.append({"label": text, "conc": conc, "unknown": labels[i] is None, "x": round(cx), "y": 590 - TOP,
                      "through": [round(float(t), 4) for t in T]})
    out = camera(img * lamp[..., None], rng, 0.006)
    Image.fromarray(out[TOP:TOP + TALL]).save(os.path.join(HERE, name + ".webp"), quality=86, method=6)
    return {"width": W, "height": TALL, "vials": truth, "unknown": unknown, "paper": [0, -390], "radius": 26}


# ---- A chromatography strip lying crooked on a lab bench ---------------------------------------------------------------
def marker(seed=4):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    turn = math.radians(74)  # the strip runs up and to the right, far from upright
    ux, uy = math.cos(turn), -math.sin(turn)      # along the strip, start to front
    vx, vy = -uy, ux                              # across it
    start = np.array([575.0, 905.0])
    length = 730.0
    along = (xx - start[0]) * ux + (yy - start[1]) * uy
    across = (xx - start[0]) * vx + (yy - start[1]) * vy
    bench = np.ones((H, W, 3), np.float32) * np.array([0.050, 0.075, 0.095], np.float32)
    bench = bench * (1 + smooth(rng, 3, 0.10) + smooth(rng, 120, 0.05))
    half = 92.0
    inside = lambda pad: np.clip(half + pad - np.abs(across), 0, 1) * np.clip(along + 78 + pad, 0, 1) * np.clip(length + 62 + pad - along, 0, 1)
    paper = inside(0)[..., None]
    shadow = Image.fromarray((np.roll(np.roll(inside(2), 10, 0), 9, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))
    bench = bench * (1 - 0.75 * np.asarray(shadow, np.float32)[..., None] / 255)
    fiber = 1 + smooth(rng, 2, 0.013) + smooth(rng, 9, 0.010)
    sheet = np.ones((H, W, 3), np.float32) * np.array([0.90, 0.895, 0.87], np.float32) * fiber
    # Where the solvent has been, the paper dried a little darker.
    sheet = sheet * (1 - 0.018 * np.clip((length - along) / 6 + 0.5, 0, 1)[..., None])
    spots = [("yellow", 0.83, band(427, 38) + 0.02, 0.62, 30, 24), ("pink", 0.56, band(530, 34), 0.72, 33, 27),
             ("purple", 0.37, band(556, 38) + 0.05, 0.80, 31, 26), ("blue", 0.14, band(618, 40) + 0.35 * band(560, 30), 0.95, 28, 28)]
    truth = []
    for label, rf, spectrum, strength, sa, sc in spots:
        da, dc = along - rf * length, across - 4.0 * math.sin(rf * 9)
        # Spots trail a little behind their center, as real ones do, and the center stays the darkest point.
        d = (da / np.where(da < 0, sa * 1.18, sa)) ** 2 + (dc / sc) ** 2
        amount = np.exp(-0.5 * d ** 1.35) * strength * (1 + smooth(rng, 4, 0.05)[..., 0])
        light = np.exp(-math.log(10) * amount[..., None] * spectrum[None, None, :] / spectrum.max())
        seen = (light * LAMP) @ SENSOR.T / (SENSOR @ LAMP)
        sheet = sheet * seen
        c = start + rf * length * np.array([ux, uy]) + 4.0 * math.sin(rf * 9) * np.array([vx, vy])
        truth.append({"color": label, "rf": rf, "x": round(float(c[0]), 1), "y": round(float(c[1]), 1)})
    # Pencil: the start line with its dot, and the solvent front.
    def pencil(at, wobble):
        d = np.abs(along - at - wobble * np.sin(across / 21.0))
        return np.clip(1.7 - d, 0, 1) * (np.abs(across) < half - 5) * (0.62 + smooth(rng, 2, 0.18)[..., 0])
    lines = pencil(0, 0.8) + pencil(length, 1.1) + 0.75 * np.clip(7 - np.hypot(along, across), 0, 1)
    sheet = sheet * (1 - 0.72 * np.clip(lines, 0, 1)[..., None])
    img = bench * (1 - paper) + sheet * paper
    lamp = 1.06 - 0.24 * np.hypot((xx - 520) / W, (yy - 380) / H)
    out = camera(img * lamp[..., None], rng, 0.007)
    Image.fromarray(out).save(os.path.join(HERE, "marker.webp"), quality=84, method=6)
    front = start + length * np.array([ux, uy])
    return {"width": W, "height": H, "start": [float(start[0]), float(start[1])],
            "front": [round(float(front[0]), 1), round(float(front[1]), 1)], "spots": truth}


def main():
    truth = {"marker": marker()}
    # Copper(II) sulfate absorbs red and infrared light: the peak is near 810 nm, past what a camera sees.
    copper = np.exp(-0.5 * ((WL - 810) / 105) ** 2)
    truth["copper"] = vials("copper", copper, 7.4, [0, 0.10, 0.20, 0.30, 0.40, 0.50, None], 0.34, "%.2f", 1.00, 0.96, 11)
    red40 = band(504, 40)
    truth["drink"] = vials("drink", red40, 0.048, [0, 5, 10, 15, 20, None, 25], 12.0, "%g", 1.10, 0.62, 23)
    if len(sys.argv) > 1:
        im = Image.open(sys.argv[1]).convert("RGB")
        im.save(os.path.join(HERE, "strips.webp"), quality=82, method=6)
        truth["strips"] = {"width": im.width, "height": im.height}
    else:
        old = json.load(open(os.path.join(HERE, "truth.json")))
        truth["strips"] = old["strips"]
    with open(os.path.join(HERE, "truth.json"), "w") as f:
        json.dump(truth, f, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
