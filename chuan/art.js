/* 串个锤子 · 美术：食材、道具、锅底、竹签、餐具。全部是代码画的。 */
const Art = (() => {
  const INK = '#2a0f08';
  const face = (x, y, s = 1, mouth = 'smile') =>
    `<g transform="translate(${x} ${y}) scale(${s})" stroke="none">
      <ellipse cx="-9" cy="0" rx="4" ry="5" fill="${INK}"/><ellipse cx="9" cy="0" rx="4" ry="5" fill="${INK}"/>
      <circle cx="-7.6" cy="-2" r="1.6" fill="#fff"/><circle cx="10.4" cy="-2" r="1.6" fill="#fff"/>
      ${mouth === 'smile' ? `<path d="M-5 6Q0 12 5 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M-6 6h12q-1 8-6 8t-6-8z" fill="#7d1020" stroke="${INK}" stroke-width="2"/>`}</g>`;
  const wrap = s => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
  const no = 'stroke="none"';

  const SVG = {
    beef: `<path d="M12 40Q10 20 30 18q14-1 22 6 10 8 22 2 15-3 16 14 1 12-6 22-5 20-24 22-14 1-24-6-8-4-14-4Q10 70 12 40z" fill="#e5384a"/>
      <path d="M17 42Q16 25 31 23q12 0 19 6 11 9 25 3" fill="none" stroke="#fff1e6" stroke-width="7"/>
      <path d="M28 62q10 2 18 9 9 7 19 3M70 46q8 0 11 5M24 50q6-3 9 1" fill="none" stroke="#ffc9c4" stroke-width="5"/>
      ${face(50, 48, 1.05)}`,
    shrimp: `<path d="M74 22Q46 6 24 26 6 46 20 70q12 18 34 16l2-12Q38 76 32 60q-4-14 8-22 12-7 24 0z" fill="#ff8a3c"/>
      <path d="M54 88l20-10-4 10 10 6-22 2z" fill="#ff5a2b"/>
      <path d="M38 17l6 18M20 32l15 10M13 52l18 1M20 72l14-9M40 86l2-13" fill="none" stroke="#c9400f" stroke-width="4"/>
      <path d="M58 16Q82 12 88 30q0 14-16 14-10 0-16-6z" fill="#ffa45c"/>
      <path d="M86 24q10-6 6-16M84 20Q86 8 76 5" fill="none" stroke-width="3.4"/>
      <circle cx="74" cy="28" r="5.5" fill="${INK}" ${no}/><circle cx="75.8" cy="26" r="2" fill="#fff" ${no}/>
      <path d="M30 28q6-7 14-8" fill="none" stroke="#ffe0bd" stroke-width="4"/>`,
    potato: `<path d="M50 14q14-3 22 6 14 4 15 19 7 13-3 24-2 16-18 18-12 9-24 2-16 2-21-12Q8 62 13 47q-2-16 13-21 8-12 24-12z" fill="#a8662a"/>
      <path d="M50 21q12-3 19 6 11 3 12 15 6 11-3 20-2 13-15 15-10 7-20 1-13 2-17-10-10-7-6-19-1-13 11-17 7-11 19-11z" fill="#ffe27a" stroke="none"/>
      <path d="M30 38q4-9 13-11" fill="none" stroke="#fffbe0" stroke-width="5"/>
      <g fill="#e9b93f" ${no}><circle cx="66" cy="36" r="3"/><circle cx="31" cy="64" r="3"/><circle cx="68" cy="67" r="2.6"/></g>${face(50, 51, 1.15)}`,
    mushroom: `<path d="M36 54h28l3 26q-1 10-17 10t-17-10z" fill="#ffeccb"/>
      <path d="M8 50Q10 12 50 12t42 38q0 12-14 12H22Q8 62 8 50z" fill="#8a4a26"/>
      <path d="M50 20v24M34 30l32 6M66 24L36 42" fill="none" stroke="#f7d9a8" stroke-width="6"/>
      <path d="M17 42q3-12 12-18" fill="none" stroke="#c98a5c" stroke-width="4"/>${face(50, 70, .9)}`,
    corn: `<rect x="28" y="8" width="44" height="74" rx="21" fill="#ffc414"/>
      <g fill="#ffe46b" ${no}>${[18, 30, 42, 54].map((y, r) => [37, 50, 63].map(x => `<rect x="${x - 5.4}" y="${y - (r ? 0 : -1)}" width="10.8" height="9" rx="4"/>`).join('')).join('')}</g>
      <path d="M50 92Q20 92 16 50q18 4 26 26 2 6 8 16zM50 92q30 0 34-42-18 4-26 26-2 6-8 16z" fill="#4fae34"/>
      <path d="M24 60q9 8 14 22M76 60q-9 8-14 22" fill="none" stroke="#2f7d1f" stroke-width="3"/>${face(50, 44, 1)}`,
    greens: `<path d="M50 50Q28 52 14 34 8 14 26 12q6-8 16-2 8-8 16 0 10-6 16 2 18 2 12 22-14 18-36 16z" fill="#35a63a"/>
      <path d="M50 48V16M34 42Q28 30 24 24M66 42q6-12 10-18" fill="none" stroke="#b9ef8e" stroke-width="4"/>
      <path d="M30 42q-10 16-6 32 6 17 26 17t26-17q4-16-6-32-6 12-20 12T30 42z" fill="#f2ffe3"/>
      <path d="M36 58q-4 12 2 24M64 58q4 12-2 24" fill="none" stroke="#b5dd98" stroke-width="3.4"/>${face(50, 68, .95)}`,
    chili: `<path d="M66 26q20 8 16 30-6 28-34 34-20 4-36-2 24-4 30-22 4-14 2-26 4-16 22-14z" fill="#f0230f"/>
      <path d="M70 34q8 8 4 22" fill="none" stroke="#ffb09c" stroke-width="5"/>
      <path d="M44 30q4-14 20-12 16-2 18 12-6 6-12 1-4 7-10 1-8 6-16-2z" fill="#3a9c2c"/>
      <path d="M64 18q0-8 9-11" fill="none" stroke-width="9"/><path d="M64 18q0-8 9-11" fill="none" stroke="#3a9c2c" stroke-width="4"/>${face(58, 50, .95)}`,
    ball: `<circle cx="50" cy="50" r="39" fill="#c98468"/>
      <path d="M17 62a36 36 0 0 0 66 0q-10 14-33 14T17 62z" fill="#a8624a" ${no}/>
      <path d="M24 38q6-14 20-18" fill="none" stroke="#ffe3d3" stroke-width="7"/>
      <g ${no}><rect x="62" y="24" width="9" height="5" rx="2" fill="#59b52f" transform="rotate(30 66 26)"/><rect x="24" y="66" width="9" height="5" rx="2" fill="#59b52f" transform="rotate(-20 28 68)"/><rect x="68" y="68" width="8" height="5" rx="2" fill="#59b52f"/><circle cx="74" cy="42" r="2.6" fill="#7d3f2b"/><circle cx="42" cy="78" r="2.6" fill="#7d3f2b"/></g>${face(50, 50, 1.25, 'open')}`,

    garlic: `<path d="M50 8q3 14 12 22 24 10 24 34-2 26-36 27-34-1-36-27 0-24 24-34 9-8 12-22z" fill="#ffc91f"/>
      <path d="M50 22q-16 26-10 66M50 22q16 26 10 66M36 34q-16 18-10 44M64 34q16 18 10 44" fill="none" stroke="#c98a00" stroke-width="3.4"/>
      <path d="M26 50q3-9 9-13" fill="none" stroke="#fffbd6" stroke-width="6"/>${face(50, 62, 1.1)}`,
    devil: `<path d="M34 24Q20 20 22 6q12 2 18 12M62 24q14-4 12-18-12 2-18 12" fill="#ffb300"/>
      <path d="M72 26q18 12 12 34-8 24-34 30-20 4-36-4 24-2 28-18 2-10-6-20-8-20 10-28 16-4 26 6z" fill="#6a1b9a"/>
      <path d="M72 36q8 10 2 24" fill="none" stroke="#d79bff" stroke-width="5"/>
      <g ${no}><path d="M36 40l16 6q-4 9-11 6-5-3-5-12zM74 40l-16 6q4 9 11 6 5-3 5-12z" fill="#ffe14d"/><circle cx="45" cy="47" r="3" fill="${INK}"/><circle cx="65" cy="47" r="3" fill="${INK}"/></g>
      <path d="M44 60q12 8 22-1l-3 10-5-5-5 6-4-6z" fill="#fff" stroke-width="3"/>`,
    ice: `<path d="M50 8l38 20v42L50 92 12 70V28z" fill="#7fd4f7"/><path d="M50 8l38 20-38 20-38-20z" fill="#e4f9ff"/><path d="M50 48l38-20v42L50 92z" fill="#4fb4e6"/>
      <path d="M22 42v18M30 46v8M62 58l14-8M62 70l20-12" fill="none" stroke="#fff" stroke-width="4"/>${face(34, 64, .7)}`,
    cracker: `<path d="M50 30Q48 14 62 12" fill="none" stroke-width="5"/>
      <path d="M62 2l4 7 8-3-3 8 7 4-8 2 1 8-7-5-6 5 1-8-8-3 8-3z" fill="#ffd21f" stroke-width="3"/>
      ${[[18, -14], [41, 0], [64, 14]].map(([x, a]) => `<g transform="rotate(${a} ${x + 9} 60)"><rect x="${x}" y="30" width="19" height="58" rx="5" fill="#ef2b1d"/><path d="M${x + 1} 42h17M${x + 1} 76h17" stroke="#ffd21f" stroke-width="5" stroke-linecap="butt"/><path d="M${x + 6} 50v18" stroke="#ff9d8c" stroke-width="3"/></g>`).join('')}`,
    gold: `<g transform="rotate(38 50 50)"><path d="M43 2h9l-1 92q-3 6-6 0z" fill="#ffc400"/><path d="M43 2h9v22h-9z" fill="#d0281a"/></g>
      <g transform="rotate(-38 50 50)"><path d="M48 2h9l-1 92q-3 6-6 0z" fill="#ffdb45"/><path d="M48 2h9v22h-9z" fill="#ef3a28"/></g>
      <path d="M50 40l3.6 7.6 8 1-6 5.6 1.6 8-7.2-4-7.2 4 1.6-8-6-5.6 8-1z" fill="#fff6c2" stroke-width="2.6"/>`,
    dragon: `<path d="M24 30Q10 20 16 4q10 2 13 12 6-2 9 6M76 30q14-10 8-26-10 2-13 12-6-2-9 6" fill="#fff1c9"/>
      <circle cx="50" cy="55" r="37" fill="#1f9e6d"/><path d="M50 18l6 12H44zM26 30l10 6-9 7zM74 30l-10 6 9 7z" fill="#ffc91f" stroke-width="3"/>
      <ellipse cx="50" cy="69" rx="24" ry="15" fill="#ffe9a8" stroke-width="3"/><g ${no} fill="${INK}"><circle cx="43" cy="65" r="2.6"/><circle cx="57" cy="65" r="2.6"/></g>
      <path d="M40 73q10 7 20 0" fill="none" stroke-width="3"/>
      <g ${no}><circle cx="35" cy="46" r="8" fill="#fff"/><circle cx="65" cy="46" r="8" fill="#fff"/><circle cx="37" cy="47" r="4.4" fill="${INK}"/><circle cx="63" cy="47" r="4.4" fill="${INK}"/></g>
      <path d="M22 68Q8 66 6 78M78 68q14-2 16 10" fill="none" stroke="#ffc91f" stroke-width="5"/>`,
    bag: `<path d="M30 30Q6 52 14 76q6 16 36 16t36-16q8-24-16-46z" fill="#e0219a"/><path d="M28 12q11 6 22 0 11 6 22 0-2 12-6 18H34q-4-6-6-18z" fill="#ff6cc4"/>
      <path d="M28 31h44" stroke="${INK}" stroke-width="12"/><path d="M28 31h44" stroke="#ffd21f" stroke-width="6"/>
      <path d="M22 62q2-12 10-20" fill="none" stroke="#ff9ddb" stroke-width="5"/>
      <path d="M40 53q0-11 11-11t11 10q0 7-7 10-4 2-4 7M51 79v.5" fill="none" stroke="${INK}" stroke-width="12"/><path d="M40 53q0-11 11-11t11 10q0 7-7 10-4 2-4 7M51 79v.5" fill="none" stroke="#fff3b0" stroke-width="6.5"/>`
  };

  SVG.egg = `<circle cx="50" cy="50" r="43" fill="#a9622e"/><path d="M12 62a40 40 0 0 0 76 0q-12 16-38 16T12 62z" fill="#7c4119" ${no}/><path d="M20 38q7-17 24-21" fill="none" stroke="#f0bd86" stroke-width="8"/><path d="M66 20l8 9-6 6 9 8" fill="none" stroke="#5f2d0e" stroke-width="3.400"/><path d="M28 42l12 5M72 42l-12 5" stroke-width="5"/>${face(50, 55, 1.2)}`;
  SVG.scoop = `<path d="M62 50L90 10" stroke-width="13"/><path d="M62 50L90 10" stroke="#c98a45" stroke-width="6"/><circle cx="40" cy="62" r="30" fill="#dfe6ec"/><circle cx="40" cy="62" r="21" fill="#aab6c1" stroke-width="3"/><g fill="${INK}" ${no}>${[[32, 54], [48, 54], [40, 62], [32, 70], [48, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.400"/>`).join('')}</g>`;
  SVG.coin = `<circle cx="50" cy="50" r="40" fill="#ffc91f"/><circle cx="50" cy="50" r="29" fill="#ffe27a" stroke="#c98a00"/><rect x="39" y="39" width="22" height="22" rx="3" fill="#c98a00" stroke-width="3"/>`;
  SVG.star = `<path d="M50 7l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 39l30-4z" fill="#ffc91f"/><path d="M38 41l-15 3" stroke="#fff6c2" stroke-width="5"/>`;
  SVG.cup = `<path d="M26 20H8q0 28 22 30M74 20h18q0 28-22 30" fill="none" stroke-width="12"/><path d="M26 20H8q0 28 22 30M74 20h18q0 28-22 30" fill="none" stroke="#ffc91f" stroke-width="5"/><path d="M24 10h52q2 46-26 52-28-6-26-52z" fill="#ffc91f"/><path d="M45 62h10v16H45zM30 78h40v13H30z" fill="#e02a14"/><path d="M34 18q0 20 7 30" fill="none" stroke="#fff6c2" stroke-width="5"/>`;
  SVG.lock = `<path d="M30 46V32a20 20 0 0 1 40 0v14" fill="none" stroke-width="13"/><rect x="18" y="44" width="64" height="46" rx="9" fill="#8d97a3"/><circle cx="50" cy="66" r="7" fill="${INK}"/>`;
  const head = (body, mid) => `<path d="M10 99q3-25 40-25t40 25z" fill="${body}"/>${mid}`, skinC = '#ffd3ad';
  SVG.c0 = head('#8e44ad', `<circle cx="50" cy="38" r="34" fill="#3b2016"/><g fill="#3b2016"><circle cx="20" cy="30" r="11"/><circle cx="80" cy="30" r="11"/><circle cx="36" cy="12" r="10"/><circle cx="64" cy="12" r="10"/></g><circle cx="50" cy="48" r="26" fill="${skinC}"/>${face(50, 48, 1.15)}`);
  SVG.c1 = head('#1f4fa3', `<circle cx="50" cy="46" r="30" fill="${skinC}"/><path d="M19 38q2-26 31-26t31 26q-31-9-62 0z" fill="#5b6470"/><path d="M34 58q8-7 16-1 8-6 16 1-8 7-16 3-8 4-16-3z" fill="#fff" stroke-width="3"/>${face(50, 46, 1.1)}`);
  SVG.c2 = head('#ff6c9c', `<path d="M16 76Q8 10 50 8t34 68z" fill="#2c1a14"/><circle cx="50" cy="46" r="26" fill="${skinC}"/><path d="M24 40q6-20 26-20t26 20q-16-2-26-12-10 10-26 12z" fill="#2c1a14"/><circle cx="76" cy="20" r="8" fill="#ffc91f"/>${face(50, 49, 1.1)}`);
  SVG.c3 = head('#35a63a', `<g fill="#1d1a20"><circle cx="22" cy="20" r="13"/><circle cx="78" cy="20" r="13"/></g><ellipse cx="50" cy="46" rx="36" ry="32" fill="#fff"/><g fill="#1d1a20" ${no}><ellipse cx="35" cy="45" rx="10" ry="12" transform="rotate(25 35 45)"/><ellipse cx="65" cy="45" rx="10" ry="12" transform="rotate(-25 65 45)"/><ellipse cx="50" cy="56" rx="6" ry="4"/></g><g fill="#fff" ${no}><circle cx="37" cy="43" r="3.500"/><circle cx="63" cy="43" r="3.500"/></g><path d="M42 64q8 7 16 0" fill="none" stroke-width="3.400"/>`);

  const svg = id => wrap(SVG[id]);
  const uri = id => 'data:image/svg+xml,' + encodeURIComponent(svg(id));

  /* 皮肤：只换样子，不影响玩法 */
  const SKINS = {
    pot: {
      red:    { name: '牛油红锅', price: 0,    c: ['#ef3a1a', '#b3160c'], oil: '#ff9a3c', bit: '#7d0a06' },
      tomato: { name: '番茄锅',   price: 150,  c: ['#ff7a3d', '#d8401c'], oil: '#ffd08a', bit: '#b02a10' },
      fungus: { name: '菌汤锅',   price: 300,  c: ['#d9a45b', '#a06a2c'], oil: '#fff0b8', bit: '#6a4218' },
      green:  { name: '藤椒锅',   price: 500,  c: ['#8fae2e', '#567a18'], oil: '#e4f58a', bit: '#2f5210' },
      duo:    { name: '鸳鸯锅',   price: 900,  c: ['#ef3a1a', '#b3160c'], c2: ['#fff0cf', '#e3c68c'], oil: '#ff9a3c', bit: '#7d0a06' },
      night:  { name: '墨鱼黑锅', price: 1500, c: ['#4a3f6b', '#1f1838'], oil: '#a99be8', bit: '#0f0a20' },
      nine:   { name: '老九宫格', need: '闯关 60 颗星', nine: 1, c: ['#e8401c', '#93100a'], oil: '#ffb04a', bit: '#5c0704' }
    },
    stick: {
      bamboo: { name: '竹签',     price: 0,    c: ['#f6dc9a', '#c79545'], tail: '#c79545' },
      steel:  { name: '铁签',     price: 120,  c: ['#eef3f7', '#8796a3'], tail: '#55626e' },
      hawthorn:{ name: '糖葫芦签', price: 280, c: ['#ffd9c9', '#e2553f'], tail: '#b81f1f' },
      jade:   { name: '玉签',     price: 600,  c: ['#d3ffe9', '#37b585'], tail: '#14805a' },
      fire:   { name: '火锅神签', price: 1200, c: ['#fff3a0', '#ff6a00'], tail: '#e01f00' },
      dragon: { name: '龙签',     need: '拿 30 个成就', c: ['#9dffd0', '#0f8f5c'], tail: '#ffc91f' }
    },
    plate: {
      enamel: { name: '搪瓷盘',   price: 0,    c: ['#ffffff', '#1f4fa3'], slot: '#e3ebf7' },
      bamboo: { name: '竹编盘',   price: 150,  c: ['#f2cf84', '#9a6424'], slot: '#dcae58' },
      clay:   { name: '土陶盘',   price: 320,  c: ['#b5653a', '#5f2d16'], slot: '#96502b' },
      lacquer:{ name: '漆器盘',   price: 700,  c: ['#33110d', '#d0281a'], slot: '#561a13' },
      goldp:  { name: '金盘子',   price: 1600, c: ['#ffdf6b', '#b47a00'], slot: '#f0bd2c' },
      china:  { name: '青花瓷',   need: '签到满 7 天', c: ['#f4fbff', '#2b5fc4'], slot: '#b9d3f5' }
    }
  };
  return { INK, SVG, svg, uri, SKINS };
})();
