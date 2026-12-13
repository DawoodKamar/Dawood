# Prepares what the room needs from the photographs in public/lab/r3/workshop/photo/ (see the README there).
# Usage: python3 src/lab/r3/workshop-sierra/photos.py      (from the repo root; needs Pillow)
# Writes, into public/lab/r3/workshop/:
#   hub.webp, order.webp   the two non-16:9 plates at their source size (the 1600px copies are enlargements)
#   glimpse.webp           the front-page window: a 3:4 cut of the hero, 900x1200
#   og.jpg                 the social image: the hero, 1200x630
#   grain.png              a small tile of film grain that lies over every plate
# and src/lab/r3/workshop-sierra/lqip.json, the tiny stand-ins shown while a plate loads.
from PIL import Image, ImageChops, ImageFilter
import base64, io, json, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
OUT = os.path.join(ROOT, 'public', 'lab', 'r3', 'workshop', '')
SRC = os.path.join(OUT, 'photo', '')
kb = lambda p: os.path.getsize(p) // 1024
sizes = {}

def load(name):
    return Image.open(SRC + name + '.jpg').convert('RGB')

for name, out in (('hub', 'hub.webp'), ('work-order', 'order.webp')):
    load(name).save(OUT + out, 'WEBP', quality=80, method=6)
    sizes[out] = kb(OUT + out)

# the window on the front page: the back of the van and its beacon. GLIMPSE is the cut, in source pixels.
GLIMPSE = (520, 567)
hero = load('hero')
g = hero.crop((GLIMPSE[0], 0, GLIMPSE[0] + GLIMPSE[1], hero.height)).resize((900, 1200), Image.LANCZOS)
g = g.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
random.seed(7)
n = Image.effect_noise((900, 1200), 26).convert('L')
g = Image.blend(g, ImageChops.overlay(g, Image.merge('RGB', (n, n, n))), 0.22)   # grain, so the enlargement reads as film
g.save(OUT + 'glimpse.webp', 'WEBP', quality=74, method=6)
sizes['glimpse.webp'] = kb(OUT + 'glimpse.webp')

# the social image
cut = (hero.height - round(hero.width * 630 / 1200)) // 2
hero.crop((0, cut, hero.width, hero.height - cut)).resize((1200, 630), Image.LANCZOS).save(OUT + 'og.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
sizes['og.jpg'] = kb(OUT + 'og.jpg')

# grain: specks of light and dark at low strength, no blend mode needed
random.seed(11)
T = 192
tile = Image.new('RGBA', (T, T))
px = tile.load()
for y in range(T):
    for x in range(T):
        v = random.gauss(0, 1)
        a = min(255, int(abs(v) * 15))
        px[x, y] = (255, 255, 255, a) if v > 0 else (0, 0, 0, a)
tile.save(OUT + 'grain.png', optimize=True)
sizes['grain.png'] = kb(OUT + 'grain.png')

lq = {}
for key, name in (('hero', 'hero'), ('approach', 'approach'), ('doors', 'open-doors'), ('call', 'call'), ('diag', 'diagnosis'), ('hub', 'hub'), ('order', 'work-order'), ('close', 'close')):
    im = load(name)
    t = im.resize((32, max(1, round(32 * im.height / im.width))), Image.LANCZOS)
    b = io.BytesIO(); t.save(b, 'WEBP', quality=50)
    lq[key] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
json.dump(lq, open(os.path.join(HERE, 'lqip.json'), 'w'))
print(sizes)
