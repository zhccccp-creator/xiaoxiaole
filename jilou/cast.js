/* 住户资料、表情和小人的画法。身子是渲染好的图（img/c-*.webp），五官用 SVG 叠在脸上，所以能眨眼、说话、生气 */
const Cast = (() => {
  /* n 名字，s 短名，c 代表色，t 特点（一句话），v 说话的音高，hi 搬来时的自我介绍 */
  const P = {
    worker: { n: '打工人', c: '#5b76ad', v: .82, t: '上车就睡，不掉数字也不聊天，到站不醒。要有人从他里面挤出去才会撞醒，醒来加 12', hi: '“我就靠一会儿，到了叫我。”然后他就睡着了。' },
    dog: { n: '遛狗姑娘', c: '#f0b41c', v: 1.34, t: '站她旁边的人不掉数字', hi: '“它叫馒头，不咬人，就爱闻鞋。”' },
    rider: { n: '外卖小哥', c: '#ff7a1c', v: 1.05, t: '起始数字少 4，小费算三倍', hi: '“师傅快点快点，还有两分钟！”' },
    aunt: { n: '广场舞刘姨', s: '刘姨', c: '#e6284a', v: 1.12, t: '挨着她 1 步就能聊上；音响太吵，旁边的人每步多掉 1', hi: '“小伙子腰不好吧？明早七点，楼下集合。”' },
    cake: { n: '蛋糕姑娘', c: '#ff8fa8', v: 1.42, t: '起始数字多 8，被挤时掉双倍', hi: '“麻烦别挤，它是活的。我是说，奶油是活的。”' },
    thief: { n: '小偷', c: '#3b3b4c', v: .92, t: '每步从左右各偷 1 点加给自己，下车时心虚，付双倍', hi: '“我？我是……查水表的。晚上查。”' },
    guard: { n: '保安', c: '#2c4aa8', v: .7, t: '他在车上，谁都不怕挤。小偷站他旁边会被抓走，奖金 150', hi: '“放心，有我在。昨晚丢的那辆车，是我在的时候丢的。”' },
    coder: { n: '社恐程序员', s: '程序员', c: '#c23a30', v: .98, t: '站最里面不掉数字，被夹在中间每步多掉 1', hi: '（他看着自己的鞋，点了点头。）' },
    kid: { n: '熊孩子', c: '#2b74e8', v: 1.66, t: '把楼层全按亮，他在车上时每层自动开门，不花步数', hi: '“叔叔，这个按钮按了会爆炸吗？那这个呢？那这个呢？”' },
    star: { n: '主播', c: '#a06bf0', v: 1.5, t: '车上有人聊天，全车每人加 1，吵架也算', hi: '“家人们，我搬新家啦！电梯师傅，看镜头！”' },
    magic: { n: '魔术师', c: '#8d1526', v: .88, t: '下车时，车里最低的数字变得和最高的一样', hi: '“你口袋里的硬币，现在在我这儿。不好意思，职业病。”' },
    match: { n: '红娘王婆', s: '王婆', c: '#c31d5c', v: 1.08, t: '她左右两边的人，隔着她也能聊上', hi: '“师傅你单身吧？别急，阿姨这儿有十二个。”' },
    coach: { n: '健身教练', s: '教练', c: '#1c72f2', v: .76, t: '站在门边时帮你顶着门，开门不算步数', hi: '“电梯？我平时都走楼梯。今天练背。”' },
    nurse: { n: '夜班护士', s: '护士', c: '#5fb4dc', v: 1.22, t: '站她旁边、数字不到 10 的人，每步反而加 1', hi: '“你脸色不太好，几点睡的？哦，你夜班。那没事了，我也是。”' }
  };
  const short = id => P[id].s || P[id].n;

  /* —— 五官的位置：把三维脸上的点投到图里。图的框是 x -.88～.90，y -1.10～1.36，一格 100 —— */
  const Y = -14 * Math.PI / 180, E = 7 * Math.PI / 180, cy = Math.cos(Y), sy = Math.sin(Y), ce = Math.cos(E), se = Math.sin(E);
  const at = (x, y, k = 1) => { const z = .425 * Math.sqrt(Math.max(.02, 1 - (x / .47) ** 2 - ((y - .42) / .43) ** 2)); const Yy = (y + 1.05) * k - 1.05, X = x * k, Z = z * k, xr = cy * X - sy * Z, zr = sy * X + cy * Z; return [(xr + .88) * 100, (1.36 - (Yy * ce - zr * se)) * 100]; };
  const SPEC = { thief: { white: 1 }, coder: { dx: .19, y: .4, small: 1 }, kid: { k: .76 }, aunt: { lash: 1, lip: 1 }, dog: { lash: 1 }, cake: { lash: 1 }, star: { lash: 1 }, nurse: { lash: 1, tired: 1 }, match: { lash: 1, lip: 1 }, worker: { tired: 1 }, guard: { brow: 1 }, coach: { brow: 1 }, magic: { my: .175, brow: 1 }, me: { shade: 1 } };
  const INK = '#2b1716';
  const g = (x, y, s, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${s}</g>`;
  const L = (d, w = 2.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const EYES = {
    open: (o, m) => `<g class="bl"><ellipse rx="${o.small ? 3.8 : 4.6}" ry="${o.small ? 5 : 6.4}" fill="${o.white ? '#fff' : INK}"/>${o.white ? '<circle cx="1.2" cy=".6" r="2.3" fill="#17171d"/>' : '<circle cx="-1.3" cy="-2.3" r="1.6" fill="#fff"/><circle cx="1.5" cy="2" r=".8" fill="#fff" opacity=".7"/>'}${o.lash ? L(m > 0 ? 'M3.400-4.500L6.600-6.600' : 'M-3.400-4.500L-6.600-6.600', 1.8) : ''}</g>`,
    half: (o, m) => `<path d="M-5-1A5 5.600 0 0 0 5-1Z" fill="${o.white ? '#fff' : INK}"/>${o.white ? '<circle cx="1" cy="1.400" r="1.800" fill="#17171d"/>' : ''}${L('M-6-1.200H6', 2.4, o.white ? '#fff' : INK)}`,
    joy: o => L('M-5.500 2Q0-6.500 5.500 2', 2.8, o.white ? '#fff' : INK),
    shut: o => L('M-5.500-1Q0 4.500 5.500-1', 2.6, o.white ? '#fff' : INK),
    mad: (o, m) => `<ellipse cy="1" rx="4.200" ry="5" fill="${o.white ? '#fff' : INK}"/>${o.white ? '<circle cy="1.500" r="2" fill="#17171d"/>' : '<circle cx="-1.200" cy="-.8" r="1.300" fill="#fff"/>'}`,
    wide: o => `<ellipse rx="5.400" ry="6.800" fill="#fff" stroke="${INK}" stroke-width="1.600"/><circle r="2" fill="${INK}"/>`
  };
  const MOUTH = {
    smile: o => L('M-7-1Q0 6.500 7-1', 2.6, o.lip ? '#b3122c' : INK), flat: () => L('M-5 1H5'), wry: () => L('M-5 2Q0-1 6 1'), frown: () => L('M-6.500 4Q0-3.500 6.500 4'), grin: () => `<path d="M-8-2Q0 1.500 8-2Q7 7.500 0 7.500Q-7 7.500-8-2Z" fill="#8d1c28" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-6.500-1Q0 1.500 6.500-1L6 1.500Q0 3.500-6 1.500Z" fill="#fff"/>`,
    talk: () => `<ellipse class="tk" cy="1.500" rx="4.800" ry="4.600" fill="#8d1c28" stroke="${INK}" stroke-width="1.600"/>`, yell: () => `<path class="tk" d="M-8-3Q0-5.500 8-3L6.500 7.500Q0 10-6.500 7.500Z" fill="#8d1c28" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M-4.500 6Q0 3 4.500 6Q0 8.500-4.500 6Z" fill="#ff7d7d"/>`, zz: () => `<ellipse cx="1" cy="2" rx="2.800" ry="3.200" fill="#8d1c28" stroke="${INK}" stroke-width="1.400"/>`
  };
  const MOOD = { // 眼睛、嘴、眉毛（内侧高度、外侧高度，没有就不画）、红晕
    happy: ['open', 'smile', null, .55], fine: ['open', 'flat', null, .3], meh: ['half', 'wry', [0, 0], .15], mad: ['mad', 'frown', [3.5, -3], .7, '#ff4a3a'], sleep: ['shut', 'zz', null, .35], joy: ['joy', 'grin', null, .7], talk: ['open', 'talk', null, .4], yell: ['mad', 'yell', [4, -3.500], .8, '#ff4a3a'], shock: ['wide', 'zz', [-3, -3], .2], smug: ['half', 'smile', [-1, -3], .4], shy: ['shut', 'smile', null, .9]
  };
  function face(id, mood) {
    const o = SPEC[id] || {}, k = o.k || 1, [e, m, br, bl, bc] = MOOD[mood] || MOOD.fine, dx = o.dx || .17, y = o.y || .41, out = [];
    for (const sd of [-1, 1]) { const [x, yy] = at(sd * (dx + .115), y - .125, k); out.push(`<ellipse cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" rx="${6.5 * k}" ry="${4 * k}" fill="${bc || '#ff8d86'}" opacity="${bl}"/>`); }
    for (const sd of [-1, 1]) { const [x, yy] = at(sd * dx, y, k), sx = sd > 0 ? .9 : 1; if (o.tired && e !== 'joy') out.push(g(x, yy, L('M-4.500 8.500Q0 10.500 4.500 8.500', 1.6, '#c08a84'), k)); out.push(`<g transform="translate(${x.toFixed(1)} ${yy.toFixed(1)}) scale(${(sx * k).toFixed(2)} ${k})">${EYES[e](o, sd)}</g>`);
      const b = br || (o.brow ? [0, -.5] : null); if (b) { const [bx, by] = at(sd * dx, y + (o.small ? .2 : .135), k); out.push(g(bx, by, L(`M${-5 * sd} ${b[0]}L${5.500 * sd} ${b[1]}`, o.brow ? 3.6 : 2.4, o.white ? '#fff' : INK), k)); } }
    const [mx, my] = at(.0, o.my || .2, k); out.push(g(mx, my, MOUTH[m](o), k));
    return out.join('');
  }
  const catFace = m => { const e = m === 'sleep' ? L('M-7 0Q0 5 7 0', 3) : m === 'joy' ? L('M-7 2Q0-7 7 2', 3.2) : '<g class="bl"><ellipse rx="6.500" ry="8.500" fill="#2b1716"/><circle cx="-2" cy="-3" r="2.300" fill="#fff"/></g>'; return g(66, 62, e) + g(99, 63, e, .94) + g(84.5, 82.500, L('M-7-1Q-3.500 4 0 0Q3.500 4 7-1', 2.4)); };
  /* 一个小人：图 + 脸。mood 换表情时只换 svg 里面 */
  const src = id => `img/c-${id}.webp`;
  const body = (id, mood = 'fine', cls = '') => id === 'cat' ? `<span class="ch cat ${cls}" data-id="cat"><img src="${src('cat')}" alt="" draggable="false"><svg viewBox="0 0 144 158" aria-hidden="true">${catFace(mood)}</svg></span>` : `<span class="ch c-${id} ${cls}" data-id="${id}" data-mood="${mood}"><img src="${src(id)}" alt="" draggable="false"><svg viewBox="0 0 178 246" aria-hidden="true">${face(id, mood)}</svg></span>`;
  function setMood(el, mood) { if (!el || el.dataset.mood === mood) return; el.dataset.mood = mood; const s = el.querySelector('svg'); if (s) s.innerHTML = el.dataset.id === 'cat' ? catFace(mood) : face(el.dataset.id, mood); }
  const moodOf = n => (n >= 14 ? 'happy' : n >= 8 ? 'fine' : n >= 4 ? 'meh' : 'mad');
  return { P, short, face, body, setMood, moodOf, MOOD };
})();
if (typeof module !== 'undefined') module.exports = Cast;
