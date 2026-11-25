# Paint an angry, shouting face onto the "man" character's face texture (no face rig on these models).
# Output: man_angry_base.jpg, man_angry_normal.jpg (normal map flattened where the mouth/brows changed).
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter as F
D = __file__.rsplit("/", 1)[0]
src = Image.open(D + "/man_1.jpg").convert("RGB"); nsrc = Image.open(D + "/man_0.jpg").convert("RGB")
BOX = (565, 340, 765, 560); S = 4
crop = src.crop(BOX); up = crop.resize((200 * S, 220 * S), Image.LANCZOS); a = np.asarray(up).astype(float)
H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; lum = a.mean(2)
skin_fore = a[(yy > 170) & (yy < 200) & (xx > 380) & (xx < 480)].mean(0)

def poly_mask(pts, blur=2):
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m.filter(F.GaussianBlur(blur))).astype(float) / 255
def blend(a, col, m): return a * (1 - m[..., None]) + np.array(col, float) * m[..., None]

# 1) erase the old brows with forehead skin
def dil(m, r): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(F.MaxFilter(r))) > 0
bL = (xx > 100) & (xx < 360) & (yy > 230) & (yy < 330) & (lum < 120)
bR = (xx > 420) & (xx < 720) & (yy > 190) & (yy < 290) & (lum < 120)
bm = np.asarray(Image.fromarray(((dil(bL, 17) | dil(bR, 17)) * 255).astype(np.uint8)).filter(F.GaussianBlur(4))).astype(float) / 255
a = blend(a, skin_fore, bm)

# 2) red angry flush over the whole face (stronger on cheeks and forehead centre)
flush = np.exp(-(((xx - 410) / 300) ** 2 + ((yy - 420) / 330) ** 2)) * .55
a = a * (1 - flush[..., None] * .35) + np.array([200, 40, 40]) * flush[..., None] * .35

# 3) angry brows: rotate the ORIGINAL brow strokes about their outer ends so the inner ends drop (a V)
orig = np.asarray(up).astype(float); olum = orig.mean(2); imA = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
for box, pivot, deg, dy in (((100, 225, 365, 330), (115, 268), -13, 6), ((420, 185, 725, 295), (712, 228), 13, 6)):
    x0, y0, x1, y1 = box; al = np.zeros((H, W)); sel = (xx > x0) & (xx < x1) & (yy > y0) & (yy < y1); al[sel] = np.clip((140 - olum[sel]) / 60, 0, 1)
    lay = Image.fromarray(np.dstack([orig * .8, al * 255]).astype(np.uint8), "RGBA").rotate(deg, resample=Image.BICUBIC, center=pivot, translate=(0, dy))
    imA.paste(lay, (0, 0), lay)
a = np.asarray(imA).astype(float)
# soft shadow under the brows (squint) and frown creases between them
sq = np.zeros((H, W)); sq += np.exp(-(((xx - 260) / 80) ** 2 + ((yy - 340) / 18) ** 2)) + np.exp(-(((xx - 520) / 80) ** 2 + ((yy - 310) / 18) ** 2))
a = a * (1 - .25 * sq[..., None])
cr = Image.new("L", (W, H), 0); g = ImageDraw.Draw(cr); g.line([(388, 305), (394, 262)], fill=255, width=6); g.line([(414, 305), (408, 260)], fill=255, width=6)
a = blend(a, (140, 60, 52), np.asarray(cr.filter(F.GaussianBlur(4))).astype(float) / 255 * .55)

# 5) shouting mouth: dark open oval under the moustache, top teeth, tongue
cx, cy, rw, rh = 435, 722, 140, 40
mouth = Image.new("L", (W, H), 0); ImageDraw.Draw(mouth).ellipse((cx - rw, cy - rh, cx + rw, cy + rh), fill=255); mm = np.asarray(mouth.filter(F.GaussianBlur(6))).astype(float) / 255
lips = Image.new("L", (W, H), 0); ImageDraw.Draw(lips).ellipse((cx - rw - 14, cy - rh - 4, cx + rw + 14, cy + rh + 16), fill=255); lm = np.asarray(lips.filter(F.GaussianBlur(4))).astype(float) / 255
a = blend(a, (160, 78, 72), lm * .8)
a = blend(a, (45, 10, 14), mm)
teeth = Image.new("L", (W, H), 0); ImageDraw.Draw(teeth).chord((cx - rw + 30, cy - rh + 2, cx + rw - 30, cy + rh * .1), 180, 360, fill=255); tm = np.asarray(teeth.filter(F.GaussianBlur(2))).astype(float) / 255 * mm
a = blend(a, (214, 204, 192), tm * .9)
tongue = Image.new("L", (W, H), 0); ImageDraw.Draw(tongue).ellipse((cx - 70, cy + 6, cx + 70, cy + rh + 16), fill=255); tg = np.asarray(tongue.filter(F.GaussianBlur(4))).astype(float) / 255 * mm
a = blend(a, (190, 70, 80), tg * .9)

im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); im.save(D + "/face_angry_preview.png")
back = im.resize((200, 220), Image.LANCZOS)
edit = np.clip(bm + lm + flush * 1.8 + poly_mask([(130, 280), (700, 180), (700, 400), (130, 420)], 20) * .0, 0, 1)
emask = Image.fromarray((np.clip(np.maximum(edit, flush * 1.8), 0, 1) * 255).astype(np.uint8)).resize((200, 220), Image.LANCZOS)
out = src.copy(); out.paste(Image.composite(back, crop, emask), BOX[:2]); out.save(D + "/man_angry_base.jpg", quality=95)
# normal map: flatten the old mouth crease and brow area
ncrop = nsrc.crop(BOX); nflat = Image.new("RGB", (200, 220), tuple(int(v) for v in np.median(np.asarray(ncrop).reshape(-1, 3), 0)))
nm = Image.fromarray((np.clip(lm + bm, 0, 1) * 255).astype(np.uint8)).filter(F.MaxFilter(15)).filter(F.GaussianBlur(6)).resize((200, 220), Image.LANCZOS)
nout = nsrc.copy(); nout.paste(Image.composite(nflat, ncrop, nm), BOX[:2]); nout.save(D + "/man_angry_normal.jpg", quality=95)
print("ok")
