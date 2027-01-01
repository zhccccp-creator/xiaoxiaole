/* 把小人的头连同表情截成小图标 h-*.webp（楼层牌、预告、气泡里用）。node heads.js 输出目录 */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'); const Cast = require('../../cast.js'), out = path.resolve(process.argv[2]), img = path.resolve(__dirname, '../../img');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 200, height: 200 }, deviceScaleFactor: 1 }); const ids = [...Object.keys(Cast.P), 'me', 'cat'];
  for (const id of ids) {
    const cat = id === 'cat', k = id === 'kid' ? .76 : 1, w = cat ? 144 : 178, h = cat ? 158 : 246, cx = cat ? 76 : 92, cy = cat ? 68 : ({ kid: 128, magic: 76, rider: 78, star: 84 }[id] || 86), half = cat ? 66 : ({ magic: 74, rider: 74, star: 80, dog: 76, aunt: 70 }[id] || 66) * (k === 1 ? 1 : .86), z = 192 / (half * 2);
    const src = 'data:image/webp;base64,' + fs.readFileSync(`${img}/c-${id}.webp`).toString('base64'), svg = Cast.body(id, id === 'worker' ? 'meh' : 'happy').match(/<svg.*<\/svg>/s)[0];
    await p.setContent(`<style>body{margin:0;background:transparent;overflow:hidden}div{position:absolute;width:${w}px;height:${h}px;left:0;top:0;transform-origin:0 0;transform:scale(${z}) translate(${half - cx}px,${half - cy}px)}img,svg{position:absolute;inset:0;width:100%;height:100%}</style><div><img src="${src}">${svg}</div>`); await p.waitForFunction(() => document.images[0].complete);
    await p.screenshot({ path: `${out}/h-${id}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 192, height: 192 } });
  } await b.close(); console.log(ids.length, '个头像');
})();
