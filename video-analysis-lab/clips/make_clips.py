"""Makes the two practice clips of the Video Analysis Lab as frame sheets (WebP), plus truth.json for the tests.

Run from the repository root:  python3 video-analysis-lab/clips/make_clips.py
Needs Pillow with WebP support and numpy. The output is deterministic (fixed noise seed), so a rerun gives the
same files unless this script changes.

The clips are computer-made, not filmed: a ball's centre follows the motion equations exactly, with
g = 9.80 m/s^2 and no air resistance, sampled at the clip's frame rate. Each frame is drawn at 3x size and scaled
down (smooth edges), with a short exposure blur (1/250 s shutter) and light sensor noise so it reads like video.

Coordinates in truth.json are frame pixels (x right, y down), measured from the top-left corner of one frame.
"""
import json
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
G = 9.80
SS = 3  # supersampling
SHUTTER = 1 / 250  # exposure time, s
COLS = 8


def font(size):
    return ImageFont.truetype(FONT, size * SS)


def wall_and_floor(w, h, floor_y):
    """Background at SS size: a light wall with a faint vertical gradient, a baseboard, and a wood-tone floor."""
    W, H, F = w * SS, h * SS, floor_y * SS
    img = Image.new("RGB", (W, H))
    px = np.zeros((H, W, 3), dtype=np.float32)
    rows = np.linspace(0, 1, H)[:, None]
    px[:, :, 0] = 232 - 14 * rows
    px[:, :, 1] = 228 - 14 * rows
    px[:, :, 2] = 218 - 14 * rows
    # floor
    fl = np.linspace(0, 1, max(H - F, 1))[:, None]
    px[F:, :, 0] = 168 - 30 * fl
    px[F:, :, 1] = 132 - 26 * fl
    px[F:, :, 2] = 98 - 20 * fl
    img = Image.fromarray(px.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    d.rectangle([0, F - 10 * SS, W, F], fill=(246, 244, 238))  # baseboard
    d.line([0, F, W, F], fill=(110, 84, 60), width=SS)
    return img


def meter_stick(d, x0, y0, x1, y1, ppm):
    """A 1.00 m wooden stick from (x0, y0) to (x1, y1) in frame px (SS applied here), cm ticks, numbers every 10 cm."""
    vertical = abs(x1 - x0) < abs(y1 - y0)
    thick = 0.028 * ppm  # 2.8 cm wide
    X0, Y0, X1, Y1 = x0 * SS, y0 * SS, x1 * SS, y1 * SS
    T = thick * SS
    if vertical:
        d.rectangle([X0 - T / 2, min(Y0, Y1), X0 + T / 2, max(Y0, Y1)], fill=(222, 186, 120), outline=(120, 90, 50), width=SS)
    else:
        d.rectangle([min(X0, X1), Y0 - T, max(X0, X1), Y0], fill=(222, 186, 120), outline=(120, 90, 50), width=SS)
    f = font(7)
    for cm in range(0, 101):
        frac = cm / 100
        long = cm % 10 == 0
        mid = cm % 5 == 0
        L = T * (0.55 if long else 0.38 if mid else 0.22)
        if vertical:
            y = Y0 + (Y1 - Y0) * frac
            d.line([X0 - T / 2, y, X0 - T / 2 + L, y], fill=(40, 30, 20), width=max(1, SS // (1 if long else 2)))
            if long and 0 < cm < 100:
                d.text((X0 + T * 0.05, y), str(cm), fill=(40, 30, 20), font=f, anchor="lm")
        else:
            x = X0 + (X1 - X0) * frac
            d.line([x, Y0 - T, x, Y0 - T + L], fill=(40, 30, 20), width=max(1, SS // (1 if long else 2)))
            if long and 0 < cm < 100:
                d.text((x, Y0 - T * 0.12), str(cm), fill=(40, 30, 20), font=f, anchor="mb")


def ball(img, cx, cy, r, blur_dy=0.0, blur_dx=0.0, color=(232, 110, 30)):
    """A shaded ball at frame px (cx, cy) with radius r frame px, averaged over several exposures along its motion."""
    steps = 6
    W, H = img.size
    cover = np.zeros((H, W), dtype=np.float32)
    paint = np.zeros((H, W, 3), dtype=np.float32)
    for k in range(steps):
        f = (k + 0.5) / steps - 0.5
        x, y = (cx + blur_dx * f) * SS, (cy + blur_dy * f) * SS
        R = r * SS
        one = Image.new("RGBA", img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(one)
        d.ellipse([x - R, y - R, x + R, y + R], fill=color + (255,))
        d.arc([x - R, y - R, x + R, y + R], 20, 160, fill=tuple(int(c * 0.6) for c in color) + (255,), width=max(1, int(R * 0.3)))
        hl = R * 0.42
        d.ellipse([x - R * 0.5 - hl / 2, y - R * 0.5 - hl / 2, x - R * 0.5 + hl / 2, y - R * 0.5 + hl / 2],
                  fill=tuple(min(255, int(c * 0.4 + 160)) for c in color) + (255,))
        arr = np.array(one, dtype=np.float32)
        a = arr[:, :, 3] / 255.0
        cover += a / steps
        paint += arr[:, :, :3] * (a / steps)[:, :, None]
    out = np.array(img, dtype=np.float32)
    rgb = paint / np.maximum(cover, 1e-6)[:, :, None]
    al = cover.clip(0, 1)[:, :, None]
    out = out * (1 - al) + rgb * al
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def shadow(d, cx, floor_y, height_px, r):
    """A soft contact shadow on the floor that grows fainter as the ball rises."""
    k = max(0.0, 1 - height_px / 200)
    if k <= 0:
        return
    w = r * (1.8 + 1.2 * (1 - k))
    shade = int(90 + 60 * (1 - k))
    d.ellipse([(cx - w) * SS, (floor_y + 1) * SS, (cx + w) * SS, (floor_y + 4) * SS], fill=(shade, shade - 20, shade - 35))


def finish(img, w, h, rng):
    img = img.resize((w, h), Image.LANCZOS)
    arr = np.array(img, dtype=np.float32)
    arr += rng.normal(0, 2.2, arr.shape)
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))


def sheet(frames, w, h):
    rows = math.ceil(len(frames) / COLS)
    out = Image.new("RGB", (COLS * w, rows * h), (0, 0, 0))
    for i, f in enumerate(frames):
        out.paste(f, ((i % COLS) * w, (i // COLS) * h))
    return out


def drop_clip(rng):
    """A ball let go from a clamp and falling 1.52 m to the floor, filmed at 60 frames per second."""
    w, h, fps, ppm = 300, 400, 60, 220.0
    floor_y = 382.0
    r = 0.030 * ppm
    cx = 172.0
    start_h = 1.55  # ball centre above the floor, m
    release = 5.35 / fps  # s after frame 0
    fall_to = r / ppm  # centre height at contact
    t_hit = release + math.sqrt(2 * (start_h - fall_to) / G)
    n = int(math.ceil(t_hit * fps)) + 4
    base = wall_and_floor(w, h, int(floor_y))
    d = ImageDraw.Draw(base)
    stick_x = 62.0
    meter_stick(d, stick_x, floor_y, stick_x, floor_y - ppm, ppm)
    # clamp and rod above the ball
    top = floor_y - start_h * ppm - r
    d.rectangle([(cx + 8) * SS, (top - 12) * SS, (w - 8) * SS, (top - 7) * SS], fill=(120, 124, 130))
    d.rectangle([(w - 16) * SS, 0, (w - 9) * SS, floor_y * SS], fill=(130, 134, 140))
    d.rectangle([(cx - 9) * SS, (top - 14) * SS, (cx + 12) * SS, (top - 4) * SS], fill=(60, 62, 66))
    frames, truth = [], []
    for i in range(n):
        t = i / fps
        def height(tt):
            if tt <= release:
                return start_h
            return max(fall_to, start_h - 0.5 * G * (tt - release) ** 2)
        hgt = height(t)
        cy = floor_y - hgt * ppm
        dy = (height(t - SHUTTER / 2) - height(t + SHUTTER / 2)) * ppm
        img = base.copy()
        shadow(ImageDraw.Draw(img), cx, floor_y, floor_y - cy - r, r)
        img = ball(img, cx, cy, r, blur_dy=dy)
        frames.append(finish(img, w, h, rng))
        truth.append([round(cx, 2), round(cy, 2)])
    return {"id": "drop", "file": "drop.webp", "fps": fps, "frames": n, "width": w, "height": h,
            "pixelsPerMeter": ppm, "release": release, "impact": t_hit,
            "stick": [[stick_x, floor_y], [stick_x, floor_y - ppm]], "truth": truth}, sheet(frames, w, h)


def projectile_clip(rng):
    """A ball rolling off a table at 1.40 m/s and landing on the floor 0.85 m below, filmed at 60 frames per second."""
    w, h, fps, ppm = 560, 315, 60, 260.0
    floor_y = 296.0
    table_h = 0.85
    edge_x = 170.0
    v = 1.40
    r = 0.025 * ppm
    top_y = floor_y - table_h * ppm
    t_edge = 10.4 / fps
    fall = table_h  # centre drops from table_h + r to r
    t_land = t_edge + math.sqrt(2 * fall / G)
    n = int(math.ceil(t_land * fps)) + 2
    base = wall_and_floor(w, h, int(floor_y))
    d = ImageDraw.Draw(base)
    # table: top, apron and two legs
    d.rectangle([0, (top_y) * SS, edge_x * SS, (top_y + 9) * SS], fill=(118, 78, 46), outline=(80, 52, 30), width=SS)
    d.rectangle([4 * SS, (top_y + 9) * SS, (edge_x - 4) * SS, (top_y + 24) * SS], fill=(100, 66, 40))
    for lx in (14, edge_x - 22):
        d.rectangle([lx * SS, (top_y + 24) * SS, (lx + 9) * SS, floor_y * SS], fill=(96, 62, 36))
    meter_stick(d, edge_x, floor_y, edge_x + ppm, floor_y, ppm)
    frames, truth = [], []

    def pos(t):
        if t <= t_edge:
            return edge_x + v * (t - t_edge) * ppm, top_y - r
        dt = t - t_edge
        if t >= t_land:
            dt = t_land - t_edge
            return edge_x + v * dt * ppm, floor_y - r - 3.2  # resting on the meter stick
        return edge_x + v * dt * ppm, top_y - r + 0.5 * G * dt * dt * ppm

    for i in range(n):
        t = i / fps
        x, y = pos(t)
        x1, y1 = pos(t + SHUTTER / 2)
        x0, y0 = pos(t - SHUTTER / 2)
        img = base.copy()
        if t > t_edge:
            shadow(ImageDraw.Draw(img), x, floor_y, floor_y - y - r, r)
        img = ball(img, x, y, r, blur_dx=x1 - x0, blur_dy=y1 - y0, color=(40, 120, 200))
        frames.append(finish(img, w, h, rng))
        truth.append([round(x, 2), round(y, 2)])
    return {"id": "projectile", "file": "projectile.webp", "fps": fps, "frames": n, "width": w, "height": h,
            "pixelsPerMeter": ppm, "leaveTable": t_edge, "land": t_land, "speed": v,
            "stick": [[edge_x, floor_y], [edge_x + ppm, floor_y]], "truth": truth}, sheet(frames, w, h)


def main():
    rng = np.random.default_rng(2026)
    out = {}
    for make in (drop_clip, projectile_clip):
        meta, img = make(rng)
        img.save(os.path.join(HERE, meta["file"]), "WEBP", quality=72, method=6)
        out[meta["id"]] = meta
        print(meta["id"], meta["frames"], "frames,", os.path.getsize(os.path.join(HERE, meta["file"])) // 1024, "KB")
    with open(os.path.join(HERE, "truth.json"), "w") as f:
        json.dump(out, f, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
