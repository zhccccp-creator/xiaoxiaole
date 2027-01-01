"""把渲染好的 png 压成网页用的 webp，顺手把招牌、福字印上去。
用法：python3 bake.py 人物目录 屋子目录 物件目录 字体目录(node_modules/@fontsource) 输出目录"""
import sys, glob, os, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
C, RM, TH, F, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True)
_c = {}
def glyph(fam, ch):
    k = (fam, ch)
    if k in _c: return _c[k]
    for p in sorted(glob.glob(f'{F}/{fam}/files/*400-normal*.woff2')):
        f = TTFont(p)
        if ord(ch) in f.getBestCmap():
            f.flavor = None; b = io.BytesIO(); f.save(b); _c[k] = b.getvalue(); return _c[k]
    raise SystemExit(f'{fam} 里没有 {ch}')
def text(im, s, cx, cy, size, col, fam='zcool-qingke-huangyou', rot=0, gap=0, shade=None):
    """以 (cx,cy) 为中心写字，size 是字高（像素）"""
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); fs = [ImageFont.truetype(io.BytesIO(glyph(fam, c)), int(size)) for c in s]; bb = [d.textbbox((0, 0), c, font=f) for c, f in zip(s, fs)]
    W = sum(b[2] - b[0] for b in bb) + gap * (len(s) - 1); x = cx - W / 2
    for c, f, b in zip(s, fs, bb): d.text((x - b[0], cy - (b[1] + b[3]) / 2), c, font=f, fill=col); x += b[2] - b[0] + gap
    if rot: L = L.rotate(rot, center=(cx, cy), resample=Image.BICUBIC)
    if shade: im.alpha_composite(Image.composite(Image.new('RGBA', im.size, shade), Image.new('RGBA', im.size, (0, 0, 0, 0)), L.split()[3].filter(ImageFilter.GaussianBlur(size * .03))), (0, max(1, int(size * .04))))
    im.alpha_composite(L)
def put(im, box, cam, p):  # 三维点 → 像素
    f = cam[2] / (cam[2] - p[2]); x = cam[0] + (p[0] - cam[0]) * f; y = cam[1] + (p[1] - cam[1]) * f
    return (x - box[0]) / (box[2] - box[0]) * im.width, (box[3] - y) / (box[3] - box[1]) * im.height, im.height / (box[3] - box[1]) * f
def save(im, n, q): im.save(f'{OUT}/{n}.webp', quality=q, method=6)
for p in glob.glob(C + '/*.png'): save(Image.open(p), 'c-' + os.path.basename(p)[:-4], 88)
H, K = (-1.82, -1.5, 1.58, 3.6), (0, 1.5, 11)
for p in sorted(glob.glob(RM + '/*.png')):
    n = os.path.basename(p)[:-4]; im = Image.open(p).convert('RGBA')
    if n in ('halla', 'hallc'): x, y, u = put(im, H, K, (.42 if n == 'halla' else .55, .87, -1.07)); text(im, '福', x, y, u * .36, (255, 208, 92, 255), 'ma-shan-zheng', 180 if n == 'hallc' else 0)
    if n == 'tea': x, y, u = put(im, H, K, (.2, 2.55, -.93)); text(im, '奶茶店', x, y, u * .44, (232, 62, 104, 255), gap=u * .05)
    if n == 'chess': x, y, u = put(im, H, K, (.25, 2.72, -1.04)); text(im, '棋牌室', x, y, u * .4, (255, 214, 110, 255), gap=u * .08, shade=(30, 50, 30, 160))
    if n == 'diner':
        for i, c in enumerate('深夜食堂'): x, y, u = put(im, H, K, (.2 + (i - 1.5) * .56, 1.03, -.93)); text(im, c, x, y, u * .36, (255, 246, 224, 255))
    save(im if n == 'roof' else im.convert('RGB'), 'r-' + n, 84)
for p in glob.glob(TH + '/*.png'): save(Image.open(p), 't-' + os.path.basename(p)[:-4], 86)
t = 0
for g in 'crt': s = sum(os.path.getsize(f) for f in glob.glob(f'{OUT}/{g}-*.webp')); t += s; print(g, s // 1024, 'KB')
print('共', t // 1024, 'KB')
