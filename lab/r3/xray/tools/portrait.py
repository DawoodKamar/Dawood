#!/usr/bin/env python3
"""xray portrait frames. Pillow only.

  now.webp            the real photo, greyscale, cut out (the present)
  past-<id>.webp      a two-colour misregistered halftone (a past frame), cut out on nothing

A past frame is made from a clothing edit of the real photo (lab/r3/xray/gen-src/_raw-<id>.png) when one exists.
The real head is then pasted back over the edit, pixel for pixel, before the halftone, so his face
is the photograph's face in every frame. With no edit on disk the frame is a halftone of the real photo.

Usage: python3 lab/r3/xray/tools/portrait.py [--no-gen]
"""
import math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps, ImageStat

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'public', 'portrait.webp')
OUT = os.path.join(ROOT, 'public', 'lab', 'r3', 'front-xray')
GEN = os.path.join(ROOT, 'lab', 'r3', 'xray', 'gen-src')  # clothing edits stay out of public/: only the halftones ship
W, H = 720, 904          # output frame (the photo's own ratio)
GROUND = (246, 246, 243)  # the page's ground, #F6F6F3: past frames are flattened on it
SS = 2                   # supersample for clean dots

# id: (ink, accent, keep-the-top-of-the-head?)  hazmat wears a hat, so only the face below the brim is pasted back
FRAMES = {
    'chemistry': ((28, 18, 51), (64, 190, 172), True),
    'hazmat': ((17, 17, 17), (255, 106, 0), False),
    'workshop': ((16, 28, 52), (255, 168, 30), True),
}


def flat(im, bg=(255, 255, 255)):
    base = Image.new('RGBA', im.size, bg + (255,))
    base.alpha_composite(im.convert('RGBA'))
    return base.convert('RGB')


def head_mask(size, full):
    """Soft mask over the real face (and the whole head when `full`), in source-photo coordinates."""
    w, h = size
    sx, sy = w / 1434, h / 1800
    m = Image.new('L', size, 0)
    d = ImageDraw.Draw(m)
    if full:
        d.ellipse([440 * sx, -40 * sy, 1120 * sx, 700 * sy], fill=255)
    else:
        # brow to chin, cheek to ear: nothing above the eyebrows, where a hat sits
        d.ellipse([470 * sx, 215 * sy, 1075 * sx, 700 * sy], fill=255)
        d.rectangle([0, 0, w, 235 * sy], fill=0)
    return m.filter(ImageFilter.GaussianBlur(14 * sx))


def align(gen, ref):
    """Scale and shift `gen` so its face sits on `ref`'s face. Brute force on small greys; returns an RGB image of ref's size."""
    rw, rh = ref.size
    small = 180
    k = small / rw
    r = ref.convert('L').resize((small, round(rh * k)), Image.BILINEAR)
    box = tuple(round(v * k) for v in (480, 230, 1060, 680))  # the face in the photo
    rc = r.crop(box)
    g0 = gen.convert('L')
    best = (1e9, 1.0, 0, 0)
    base = rw / gen.size[0]
    for step, scales, span in ((6, [base * (0.8 + 0.04 * i) for i in range(14)], 60), (2, None, 8), (1, None, 3)):
        if scales is None:
            s0 = best[1]
            scales = [s0 * (1 + 0.01 * i) for i in range(-3, 4)] if step == 2 else [s0 * (1 + 0.004 * i) for i in range(-2, 3)]
            cx, cy = best[2], best[3]
        else:
            cx = cy = 0
        for s in scales:
            g = g0.resize((max(8, round(gen.size[0] * s * k)), max(8, round(gen.size[1] * s * k))), Image.BILINEAR)
            for dy in range(cy - span, cy + span + 1, step):
                for dx in range(cx - span, cx + span + 1, step):
                    c = g.crop((box[0] - dx, box[1] - dy, box[2] - dx, box[3] - dy))
                    e = ImageStat.Stat(ImageChops.difference(c, rc)).mean[0]
                    if e < best[0]:
                        best = (e, s, dx, dy)
    e, s, dx, dy = best
    g = gen.convert('RGB').resize((round(gen.size[0] * s), round(gen.size[1] * s)), Image.LANCZOS)
    out = Image.new('RGB', ref.size, (255, 255, 255))
    out.paste(g, (round(dx / k), round(dy / k)))
    return out, e, s, (round(dx / k), round(dy / k))


def dots(dark, pitch, angle, colour, size, offset=(0, 0), gain=1.0):
    """A halftone layer: `dark` is an L image (255 = full ink). Dots on a rotated grid, drawn at SS× and reduced."""
    w, h = size
    big = Image.new('L', (w * SS, h * SS), 0)
    d = ImageDraw.Draw(big)
    px = dark.load()
    dw, dh = dark.size
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    n = int(math.hypot(w, h) / pitch) + 2
    for j in range(-n, n):
        for i in range(-n, n):
            x = (i * ca - j * sa) * pitch + w / 2
            y = (i * sa + j * ca) * pitch + h / 2
            if x < -pitch or y < -pitch or x > w + pitch or y > h + pitch:
                continue
            sxp, syp = min(dw - 1, max(0, int(x / w * dw))), min(dh - 1, max(0, int(y / h * dh)))
            v = px[sxp, syp] / 255 * gain
            if v < 0.035:
                continue
            r = pitch * 0.66 * math.sqrt(min(1.0, v))
            X, Y = (x + offset[0]) * SS, (y + offset[1]) * SS
            d.ellipse([X - r * SS, Y - r * SS, X + r * SS, Y + r * SS], fill=255)
    a_small = big.resize((w, h), Image.LANCZOS)
    layer = Image.new('RGBA', (w, h), colour + (0,))
    layer.putalpha(a_small)
    return layer


def orangeness(rgb):
    """How orange a pixel is, as an L image (for the vest)."""
    r, g, b = rgb.split()
    rg = ImageChops.subtract(r, b)                 # warm
    return rg.point(lambda v: 0 if v < 70 else min(255, int((v - 70) * 2.2)))


# the shipped sizes: the desktop frame, and a small one for phones (where the portrait is 116px wide)
SIZES = (('', 560, 703, 6.4, 46), ('-s', 248, 311, 3.6, 50))


def past(id_, photo_rgb, cut_alpha, use_gen=True):
    for suffix, w, h, pitch, q in SIZES:
        past_at(id_, photo_rgb, cut_alpha, use_gen, w, h, pitch, q, suffix)


def past_at(id_, photo_rgb, cut_alpha, use_gen, W, H, pitch, q, suffix):
    ink, accent, full = FRAMES[id_]
    raw = os.path.join(GEN, f'_raw-{id_}.png')
    src = photo_rgb
    note = 'real photo (no clothing edit)'
    if use_gen and os.path.exists(raw):
        gen = Image.open(raw).convert('RGB')
        aligned, err, s, off = align(gen, photo_rgb)
        m = head_mask(photo_rgb.size, full)
        src = Image.composite(photo_rgb, aligned, m)
        note = f'clothing edit, real head pasted back (fit error {err:.1f}, scale {s:.3f}, shift {off})'
        if not suffix:
            src.resize((720, 904), Image.LANCZOS).save(os.path.join(GEN, f'_check-{id_}.png'))
    small = src.resize((W, H), Image.LANCZOS)
    grey = ImageOps.autocontrast(small.convert('L'), cutoff=1)
    dark = ImageOps.invert(grey)
    if src is photo_rgb:
        # nothing outside the cut-out
        dark = ImageChops.multiply(dark, cut_alpha.resize((W, H), Image.LANCZOS))
    soft = dark.filter(ImageFilter.GaussianBlur(1.2 * W / 720))
    # two plates, like a two-colour print: the accent carries the mid-tones, the ink only the darks
    col = soft.point(lambda v: int(255 * min(1.0, (v / 255) ** 1.15 * 0.9)))
    tone = soft.point(lambda v: int(255 * (v / 255) ** 2.3))
    if id_ == 'hazmat':
        # the hat's shadow and the orange plate made his face read heavier than the photograph: the ink plate is
        # lighter here and the accent stays out of the skin, so the face keeps the photo's own light and shape
        tone = soft.point(lambda v: int(255 * (v / 255) ** 2.9))
        col = ImageChops.lighter(col.point(lambda v: int(v * 0.34)), orangeness(small).filter(ImageFilter.GaussianBlur(1.5)))
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.alpha_composite(dots(col, pitch, 15, accent, (W, H), offset=(pitch * 0.62, pitch * 0.38)))
    out.alpha_composite(dots(tone, pitch, 45, ink, (W, H)))
    f = os.path.join(OUT, f'past-{id_}{suffix}.webp')
    # A print has three flat colours and no soft edges. Flattened on the page's ground and reduced to exactly
    # ground, accent and ink, the frame is a lossless WebP of 20 to 45 KB instead of 400.
    flat_im = Image.alpha_composite(Image.new('RGBA', (W, H), GROUND + (255,)), out).convert('RGB')
    pal = Image.new('P', (1, 1))
    pal.putpalette(list(GROUND) + list(accent) + list(ink) + [0] * (253 * 3))
    flat_im.quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB').save(f, 'WEBP', lossless=True, method=6)
    print(id_ + suffix, '->', note, f'{os.path.getsize(f) / 1024:.0f} KB')


def main():
    use_gen = '--no-gen' not in sys.argv
    im = Image.open(SRC).convert('RGBA')
    alpha = im.getchannel('A')
    photo = flat(im)
    # the present: the photograph, greyscale, a touch more contrast; still a cut-out
    g = ImageOps.autocontrast(photo.convert('L'), cutoff=0.5)
    g = g.point(lambda v: int(255 * (v / 255) ** 1.06))
    now = Image.merge('RGBA', (g, g, g, alpha)).resize((W, H), Image.LANCZOS)
    now.save(os.path.join(OUT, 'now.webp'), 'WEBP', quality=88, method=6)
    now.resize((248, 311), Image.LANCZOS).save(os.path.join(OUT, 'now-s.webp'), 'WEBP', quality=84, method=6)
    for id_ in FRAMES:
        past(id_, photo, alpha, use_gen)


if __name__ == '__main__':
    main()
