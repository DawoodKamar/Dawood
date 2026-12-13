# Turns the generated plates and the ink portrait into cut-outs that sit in the water.
# 1. Fit the paper or studio ground as a smooth quadratic surface from the border pixels.
# 2. Divide by it, so the ground becomes white.
# 3. Colour-to-alpha against white: glass edges, ink and ash keep their own transparency.
# Run from the project root: python3 lab/r2/oscar/process_images.py
import numpy as np
from PIL import Image, ImageFilter

SRC = 'lab/r2/oscar/gen-src/'
GEN = 'public/lab/r2/oscar/gen/'
LIMA = 'public/lab/r2/lima/gen/'


def fit_ground(a, margin=0.08):
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    xs, ys = xx / w - 0.5, yy / h - 0.5
    m = int(min(h, w) * margin)
    ring = np.zeros((h, w), bool)
    ring[:m, :] = ring[-m:, :] = ring[:, :m] = ring[:, -m:] = True
    A = np.stack([np.ones_like(xs), xs, ys, xs * xs, ys * ys, xs * ys], -1)
    out = np.empty_like(a)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A[ring], a[..., c][ring], rcond=None)
        out[..., c] = A @ coef
    return out


def cutout(src, dst, floor=0.03, gain=1.0, size=None, blur=0):
    im = Image.open(src).convert('RGB')
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(im).astype(np.float32) / 255
    g = fit_ground(a)
    n = np.clip(a / np.maximum(g, 1e-3), 0, 1)
    alpha = np.max(1 - n, axis=-1)
    col = 1 - (1 - n) / np.maximum(alpha[..., None], 1e-4)
    col = np.clip(col, 0, 1)
    a2 = np.clip((alpha - floor) / (1 - floor) * gain, 0, 1)
    rgba = np.dstack([col, a2])
    out = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA')
    if size:
        out = out.resize(size, Image.LANCZOS)
    out.save(dst, 'WEBP', quality=86, method=6)
    return out


if __name__ == '__main__':
    names = ['flask', 'scene-sample', 'scene-inspect', 'scene-document', 'scene-respond', 'scene-fix', 'scene-desk']
    for n in names:
        cutout(SRC + n + '.png', GEN + n + '.webp', floor=0.035, gain=1.25)
        cutout(SRC + n + '.png', GEN + n + '-640.webp', floor=0.035, gain=1.25, size=(640, 640))
    for n in ['obj-sample', 'obj-inspect', 'obj-document', 'obj-respond', 'obj-fix', 'obj-desk']:
        cutout(SRC + n + '.png', GEN + n + '.webp', floor=0.035, gain=1.25, size=(640, 640))
    # the portrait keeps his likeness: only the paper is removed, nothing is regenerated
    cutout(LIMA + 'portrait-ink.png', GEN + 'portrait-cut.webp', floor=0.07, gain=1.15)
    cutout(LIMA + 'portrait-ink.png', GEN + 'portrait-cut-560.webp', floor=0.07, gain=1.15, size=(560, 747))
    print('done')
