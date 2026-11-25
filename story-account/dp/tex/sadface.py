# Repaint Peter's face texture: smile -> frown, flat brows -> worried brows. Output: rig_basecolor_sad.jpg
import math, os, numpy as np
BROWS = os.environ.get('BROWS', '1') == '1'
from PIL import Image, ImageDraw, ImageFilter
src = Image.open('1.jpg').convert('RGB'); BOX = (1110, 1410, 1410, 1650); S = 4
ang = math.degrees(math.atan2(125, 190))
crop = src.crop(BOX); up = crop.resize((300 * S, 240 * S), Image.LANCZOS).rotate(ang, resample=Image.BICUBIC, center=(600, 480))
a = np.asarray(up).astype(float)

def inpaint(a, mask, src_ok, it=1500):
    a = a.copy(); m = mask.astype(bool); a[~src_ok & ~m] = 0; a[m] = 0; w = (~m & src_ok).astype(float); a = a * w[..., None]
    for _ in range(it):
        s = sum(np.roll(np.roll(a, dy, 0), dx, 1) for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)))
        n = sum(np.roll(np.roll(w, dy, 0), dx, 1) for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)))
        upd = s / np.maximum(n, 1e-6)[..., None]
        a[m] = upd[m]; w[m] = np.minimum(1, n[m])
    return a

H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
lum = a.mean(2); skin = (a[..., 0] > 200) & (a[..., 1] > 150) & (a[..., 2] > 110) & (a[..., 0] - a[..., 2] > 40)
# mouth: everything in the mouth box that is darker/pinker than skin
mbox = (xx > 285) & (xx < 665) & (yy > 625) & (yy < 712)
# brows: dark pixels in brow boxes
bL = (xx > 300) & (xx < 450) & (yy > 230) & (yy < 330) & (lum < 120)
bR = (xx > 505) & (xx < 720) & (yy > 225) & (yy < 315) & (lum < 120)
from PIL import ImageFilter as F
def dil(m, r): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(F.MaxFilter(r))) > 0
mask = mbox.copy()
bmask = (dil(bL, 13) | dil(bR, 13)) & BROWS
lipcol = a[(yy > 650) & (yy < 672) & (xx > 400) & (xx < 540)]; lipcol = lipcol[lipcol.mean(1) < lum[skin].mean() - 8].mean(0)
a = inpaint(a, mask, skin)
mask = mask & np.asarray(Image.fromarray((skin*255).astype(np.uint8)).filter(F.MaxFilter(25))) > 0
a = np.where(mask[..., None], a, np.asarray(up).astype(float))
fore = a[(yy > 318) & (yy < 336) & (xx > 330) & (xx < 700) & skin].mean(0)
bm = np.asarray(Image.fromarray((bmask * 255).astype(np.uint8)).filter(F.GaussianBlur(3))).astype(float)[..., None] / 255
a = a * (1 - bm) + fore * bm
mask = mask | bmask
im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
# frown: soft downward arc
d = Image.new('L', im.size, 0); g = ImageDraw.Draw(d)
pts = [(345 + i * 2.6, 700 - 34 * math.sin(math.pi * i / 100) ** .6) for i in range(101)]
g.line(pts, fill=255, width=13, joint='curve'); d = d.filter(F.GaussianBlur(3.5))
im = Image.composite(Image.new('RGB', im.size, tuple(int(v) for v in np.array([200, 120, 105]))), im, d)
# worried brows: rotate the original brow strokes about their outer ends (inner ends rise)
orig = np.asarray(up).astype(float); olum = orig.mean(2)
for box, pivot, deg in () if not BROWS else (((300, 230, 450, 330), (330, 290), -14), ((505, 225, 720, 315), (705, 285), 14)):
    x0, y0, x1, y1 = box; alpha = np.zeros((H, W)); sel = (xx > x0) & (xx < x1) & (yy > y0) & (yy < y1)
    alpha[sel] = np.clip((150 - olum[sel]) / 70, 0, 1)
    rgba = np.dstack([orig, alpha * 255]).astype(np.uint8)
    lay = Image.fromarray(rgba, 'RGBA').rotate(deg, resample=Image.BICUBIC, center=pivot)
    im.paste(lay, (0, 0), lay)
b = Image.fromarray((bmask * 255).astype(np.uint8))
im.save('face_sad_up.png')
# rotate back and paste only the edited pixels
back = im.rotate(-ang, resample=Image.BICUBIC, center=(600, 480)).resize((300, 240), Image.LANCZOS)
emask = Image.fromarray((np.maximum(mask, (np.asarray(d) > 10) | (np.asarray(b) > 10)) * 255).astype(np.uint8)).filter(F.MaxFilter(15)).filter(F.GaussianBlur(4))
emask = emask.rotate(-ang, resample=Image.BICUBIC, center=(600, 480)).resize((300, 240), Image.LANCZOS)
out = src.copy(); out.paste(Image.composite(back, crop, emask), BOX[:2]); out.save('rig_basecolor_sad.jpg' if BROWS else 'rig_basecolor_frown.jpg', quality=95)
print('ok', lipcol)
# normal map: flatten the old smile crease and brow ridges so shading no longer draws them
nsrc = Image.open('0.jpg').convert('RGB'); ncrop = nsrc.crop(BOX)
nm = np.zeros((H, W)); nm[mask] = 1
nmask = Image.fromarray((nm * 255).astype(np.uint8)).filter(F.MaxFilter(21)).filter(F.GaussianBlur(8))
nmask = nmask.rotate(-ang, resample=Image.BICUBIC, center=(600, 480)).resize((300, 240), Image.LANCZOS)
nflat = Image.new('RGB', (300, 240), tuple(int(v) for v in np.median(np.asarray(ncrop).reshape(-1, 3), 0)))
nout = nsrc.copy(); nout.paste(Image.composite(nflat, ncrop, nmask), BOX[:2]); nout.save('rig_normal_sad.jpg' if BROWS else 'rig_normal_frown.jpg', quality=95)
print('normal flat', nflat.getpixel((0, 0)))
