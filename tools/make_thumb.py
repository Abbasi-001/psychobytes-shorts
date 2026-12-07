"""PsychoBytes thumbnail + cover from one full-res frame.
usage: python3 tools/make_thumb.py <frame.jpg> <out_dir> "LINE1|LINE2|LINE3" "badge text" [crop_x0,y0,x1,y1]
LINE2 is gold, LINE3 orange. Needs fonts/Inter-Black.otf and assets/logo.png next to this script's repo root."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(R, 'assets', 'Inter-Black.otf')
src = Image.open(sys.argv[1]).convert('RGB'); out = sys.argv[2]; L = sys.argv[3].split('|'); badge = sys.argv[4]
crop = tuple(int(v) for v in (sys.argv[5] if len(sys.argv) > 5 else '60,330,1020,1290').split(','))
NAVY=(11,16,32); GOLD=(255,201,74); ORANGE=(255,138,61); TEAL=(25,211,197); WHITE=(245,242,234); INK=(16,19,31)
logo = Image.open(os.path.join(R, 'assets', 'logo.png')).convert('RGBA')
fnt = lambda s: ImageFont.truetype(F, s)
def ot(d, xy, s, f, fill, anchor='la'): d.text(xy, s, font=f, fill=fill, stroke_width=14, stroke_fill=INK, anchor=anchor)
def fit(s, size, maxw):
    while fnt(size).getlength(s) > maxw and size > 40: size -= 4
    return fnt(size)
cols = [WHITE, GOLD, ORANGE]
cv = src.copy(); d = ImageDraw.Draw(cv, 'RGBA'); d.rectangle([0, 1180, 1080, 1920], fill=(11, 16, 32, 255))
for i, s in enumerate(L): ot(d, (540, 1300 + i * 145), s, fit(s, 150 if i else 120, 980), cols[i % 3], 'mm')
bw = fnt(44).getlength(badge) + 80; d.rounded_rectangle([540 - bw / 2, 1720, 540 + bw / 2, 1800], radius=40, fill=TEAL); d.text((540, 1760), badge, font=fnt(44), fill=INK, anchor='mm')
lg = logo.resize((110, 110)); cv.paste(lg, (40, 40), lg); cv.save(os.path.join(out, 'cover.jpg'), quality=92)
th = Image.new('RGB', (1280, 720), NAVY); th.paste(src.crop(crop).resize((720, 720)), (560, 0))
g = Image.new('L', (300, 720)); gd = ImageDraw.Draw(g)
for x in range(300): gd.line([(x, 0), (x, 720)], fill=int(255 * (1 - x / 300)))
th.paste(Image.new('RGB', (300, 720), NAVY), (560, 0), g); d = ImageDraw.Draw(th)
for i, s in enumerate(L): ot(d, (50, 110 + i * 130), s, fit(s, 112 if i else 96, 640), cols[i % 3])
bw = fnt(46).getlength(badge) + 70; d.rounded_rectangle([50, 540, 50 + bw, 620], radius=40, fill=TEAL); d.text((50 + bw / 2, 580), badge, font=fnt(46), fill=INK, anchor='mm')
lg = logo.resize((90, 90)); th.paste(lg, (1170, 20), lg); th.save(os.path.join(out, 'thumb.jpg'), quality=92)
print('cover.jpg + thumb.jpg ->', out)
