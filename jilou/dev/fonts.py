"""标题字体只留用到的字。python3 dev/fonts.py node_modules/@fontsource
   站酷庆科黄油体、DSEG7 都是 OFL 授权，说明见 fonts/OFL.txt"""
import sys, glob, io, os, re, subprocess, json, shutil
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
F = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)) + '/../'
txt = ''.join(open(here + f, encoding='utf8').read() for f in ('index.html', 'ui.js', 'pages.js', 'end.js', 'cast.js') if os.path.exists(here + f))
txt += subprocess.run(['node', '-e', f"const T=require('{here}talk.js');process.stdout.write(Object.values(T.P).map(p=>p.home).join('')+T.NAMES.join('')+Object.values(T.SP).flat().join('')+T.CASES.map(c=>c.q+c.who.join('')).join('')+T.NIGHT.join(''))"], capture_output=True, text=True).stdout
need = {ord(c) for c in txt if ord(c) > 32} | set(range(33, 127)) | {ord(c) for c in '¥×→，。？！、：“”（）·…—'}; got = set(); parts = []
for p in sorted(glob.glob(f'{F}/zcool-qingke-huangyou/files/*-400-normal*.woff2')):
    f = TTFont(p); have = set(f.getBestCmap()) & need - got
    if not have: continue
    o = subset.Options(); o.layout_features = []; o.name_IDs = []; o.notdef_outline = True; o.hinting = False; o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'VORG', 'BASE']; s = subset.Subsetter(o); s.populate(unicodes=have); s.subset(f); got |= have; f.flavor = None; t = f'/tmp/_hy{len(parts)}.ttf'; f.save(t); parts.append(t)
m = Merger().merge(parts) if len(parts) > 1 else TTFont(parts[0])
# 原字体的“几”没有弯钩，看着像“冂”。书名里就有它，重画一个
from fontTools.pens.ttGlyphPen import TTGlyphPen
q = TTGlyphPen(None); q.moveTo((459, 688)); L, C = q.lineTo, lambda *a: q.qCurveTo(*a)
C((459, 702), (438, 723), (424, 723)); L((263, 723)); C((249, 723), (228, 702), (228, 688)); L((228, 150)); C((228, -4), (168, -74), (92, -104)); L((70, -104)); C((54, -104), (40, -92), (36, -78)); L((28, -52)); C((24, -38), (34, -24), (46, -18)); C((136, 24), (136, 150)); L((136, 780)); C((136, 794), (157, 814), (172, 814)); L((515, 814)); C((530, 814), (551, 794), (551, 780))
L((551, 23)); C((551, 8), (571, -12), (586, -12)); L((634, -12)); C((649, -12), (669, 8), (669, 23)); L((669, 118)); C((669, 132), (690, 153), (704, 153)); L((726, 153)); C((740, 153), (761, 132), (761, 118)); L((761, -4)); C((761, -19), (747, -54), (736, -65)); L((722, -79)); C((711, -90), (677, -104), (662, -104)); L((538, -104)); C((523, -104), (495, -90), (484, -79)); L((473, -65)); C((459, -45), (459, -20)); q.closePath()
n = m.getBestCmap()[0x51E0]; m['glyf'][n] = q.glyph(); m['hmtx'][n] = (800, 28)
m.flavor = 'woff2'; m.save(here + 'fonts/hy.woff2'); [os.remove(t) for t in parts]
shutil.copy(f'{F}/dseg7-classic/files/dseg7-classic-latin-700-normal.woff2', here + 'fonts/led.woff2')
miss = ''.join(chr(c) for c in sorted(need - got)); print(len(got), '个字', os.path.getsize(here + 'fonts/hy.woff2') // 1024, 'KB', '缺：' + miss[:80])
