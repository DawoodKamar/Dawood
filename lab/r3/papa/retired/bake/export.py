# Turn the baked PNGs into the room's images.
# Usage: python3 export.py <scratch-dir>     (the folder shoot.sh wrote its PNGs into)
# Writes the WebP plates, light passes, door faces, glimpse.webp into public/lab/r3/workshop/
# and the tiny stand-ins into ../lqip.json. Needs Pillow.
from PIL import Image, ImageChops
import base64, io, json, os, sys
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
S=os.path.join(os.path.abspath(sys.argv[1]), '')
O=os.path.join(ROOT, 'public', 'lab', 'r3', 'workshop', '')
os.makedirs(O, exist_ok=True)
def load(n): return Image.open(S+n+'.png').convert('RGB')
def save(im, name, q=80): im.save(O+name, 'WEBP', quality=q, method=6); return os.path.getsize(O+name)//1024
sizes={}
for n in ['a','c','z','b']:
    im=load(n+'-base'); sizes[n+'-base']=save(im, n+'-base.webp', 80); sizes[n+'-base-1200']=save(im.resize((1200,750), Image.LANCZOS), n+'-base-1200.webp', 78)
# light passes: drawn on black, stored as light with its own transparency, so the page can lay them
# over the plate with plain opacity instead of a blend mode (cheaper to animate)
from PIL import ImageFilter, ImageMath
_eval = getattr(ImageMath, 'unsafe_eval', None) or ImageMath.eval
def _unmult(im):
    r,g,b=im.split()
    a=ImageChops.lighter(ImageChops.lighter(r,g),b)
    ch=[_eval("convert(min(c*255/max(a,1),255),'L')", c=c, a=a) for c in (r,g,b)]
    return Image.merge('RGB', ch), a
def light(n, size=(800,500), q=50):
    im=load(n).resize(size, Image.LANCZOS)
    _,a=_unmult(im)
    col,_=_unmult(im.filter(ImageFilter.GaussianBlur(5)))       # the light's colour varies slowly; its strength is in the alpha
    out=col.convert('RGBA'); out.putalpha(a)
    out.save(O+n+'.webp','WEBP',quality=q,alpha_quality=100,method=6)   # lossy alpha bands in the glows
    return os.path.getsize(O+n+'.webp')//1024
for n in ['a-beacon','a-haz','c-beacon','c-haz','z-beacon','b-beacon','b-spill']:
    sizes[n]=light(n)
# the walk: the in-between views, only ever seen moving, so they are stored smaller
import glob
steps=sorted(os.path.basename(f)[:-9] for f in glob.glob(S+'k*-base.png'))
for n in steps:
    sizes[n+'-base']=save(load(n+'-base').resize((1600,1000), Image.LANCZOS), n+'-base.webp', 74)
    sizes[n+'-beacon']=light(n+'-beacon', (560,350), 38)
q=load('bq-base')
sizes['door-l-out']=save(q.crop((1140,325,1500,1154)), 'door-l-out.webp', 82)
sizes['door-r-out']=save(q.crop((1500,325,1860,1154)), 'door-r-out.webp', 82)
for s in 'lr':
    sizes['door-%s-in'%s]=save(load('door-%s-in-base'%s), 'door-%s-in.webp'%s, 82)
d=load('diag-base'); sizes['diag']=save(d,'diag.webp',80); sizes['diag-1000']=save(d.resize((1000,625), Image.LANCZOS),'diag-1000.webp',78)
w=load('wheel-base'); sizes['wheel']=save(w,'wheel.webp',82); sizes['wheel-800']=save(w.resize((800,800), Image.LANCZOS),'wheel-800.webp',80)
# tiny stand-ins shown while the big plates load
lq={}
for n in ['a','b','c','z']:
    t=load(n+'-base').resize((32,20), Image.LANCZOS); b=io.BytesIO(); t.save(b,'WEBP',quality=50); lq[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
json.dump(lq, open(os.path.join(HERE, '..', 'lqip.json'),'w'))
# the front-page window: a tall cut of the hero, shot at twice the size, with the beacon lit
g=ImageChops.screen(load('g-base'), load('g-beacon')).resize((1200,1600), Image.LANCZOS); sizes['glimpse']=save(g,'glimpse.webp',84)
# the hero with the beacon lit, for the social image
ImageChops.screen(load('a-base'), load('a-beacon')).resize((1600,1000), Image.LANCZOS).save(S+'a-on.png')
for old in ('van-1.webp','van-2.webp','van-3.webp'):
    if os.path.exists(O+old): os.remove(O+old)
print(sizes, 'total', sum(sizes.values()))
