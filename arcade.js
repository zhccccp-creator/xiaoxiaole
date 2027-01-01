/* 小游戏厅：连连看、叠叠牌、翻翻牌。规则在 Mini.Rules（可在 node 里测），界面在 Mini.create */
const Mini = (() => {
  const rng = n => { n = n * 7919 + 13; return () => (n = (n * 16807) % 2147483647) / 2147483647; }, mix = (a, q = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ———— 连连看：g[r][c] 是牌号或 null，两张一样的牌之间的线最多拐两个弯，可以绕到棋盘外一圈 ———— */
  const Link = {
    path(g, a, b) {
      const R = g.length, C = g[0].length, same = (p, q) => p.r === q.r && p.c === q.c; if (same(a, b)) return null;
      const free = (r, c) => r < 0 || c < 0 || r >= R || c >= C || g[r][c] === null || (r === a.r && c === a.c) || (r === b.r && c === b.c);
      const run = (p, q) => { const dr = Math.sign(q.r - p.r), dc = Math.sign(q.c - p.c); let r = p.r, c = p.c; for (; ;) { if (!free(r, c)) return false; if (r === q.r && c === q.c) return true; r += dr; c += dc; } };
      let best = null, len = 1e9; const go = (p, q) => { const n = Math.abs(a.r - p.r) + Math.abs(a.c - p.c) + Math.abs(p.r - q.r) + Math.abs(p.c - q.c) + Math.abs(q.r - b.r) + Math.abs(q.c - b.c); if (n < len && run(a, p) && run(p, q) && run(q, b)) { len = n; best = [a, p, q, b]; } };
      for (let c = -1; c <= C; c++) go({ r: a.r, c }, { r: b.r, c }); for (let r = -1; r <= R; r++) go({ r, c: a.c }, { r, c: b.c });
      return best && best.filter((p, i) => !i || !same(p, best[i - 1]));
    },
    cells(g) { const o = []; g.forEach((q, r) => q.forEach((k, c) => k !== null && o.push({ r, c, k }))); return o; },
    find(g) { const by = {}; for (const q of Link.cells(g)) (by[q.k] ||= []).push(q); for (const k of mix(Object.keys(by))) for (let i = 0; i < by[k].length; i++) for (let j = i + 1; j < by[k].length; j++) if (Link.path(g, by[k][i], by[k][j])) return [by[k][i], by[k][j]]; return null; },
    /* 每种走法是一串“排队的格子”，牌往每串的开头靠 */
    lanes(way, R, C) {
      const col = (c, a, b) => { const o = []; for (let r = a; r !== b; r += a < b ? 1 : -1) o.push({ r, c }); return o; }, row = (r, a, b) => { const o = []; for (let c = a; c !== b; c += a < b ? 1 : -1) o.push({ r, c }); return o; };
      const cs = [...Array(C).keys()], rs = [...Array(R).keys()], h = R >> 1, m = Math.ceil(C / 2);
      return ({ down: () => cs.map(c => col(c, R - 1, -1)), up: () => cs.map(c => col(c, 0, R)), left: () => rs.map(r => row(r, 0, C)), right: () => rs.map(r => row(r, C - 1, -1)), apart: () => cs.flatMap(c => [col(c, 0, h), col(c, R - 1, h - 1)]), close: () => cs.flatMap(c => [col(c, h - 1, -1), col(c, h, R)]), split: () => rs.flatMap(r => [row(r, 0, m), row(r, C - 1, m - 1)]), hug: () => rs.flatMap(r => [row(r, m - 1, -1), row(r, m, C)]) }[way] || (() => []))();
    },
    fall(g, way) { const mv = []; for (const l of Link.lanes(way, g.length, g[0].length)) { let n = 0; for (const q of l) { const k = g[q.r][q.c]; if (k === null) continue; const t = l[n++]; if (t !== q) { g[t.r][t.c] = k; g[q.r][q.c] = null; mv.push({ from: q, to: t }); } } } return mv; },
    /* 洗牌：只换牌面。洗到有得连为止；实在不行就硬凑一对 */
    shuffle(g, q = Math.random) {
      const cs = Link.cells(g); if (!cs.length) return; const put = v => cs.forEach((p, i) => g[p.r][p.c] = v[i]); let v = cs.map(p => p.k); for (let i = 0; i < 40; i++) { put(mix(v, q)); if (Link.find(g)) return; }
      for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) if (Link.path(g, cs[i], cs[j])) { const k = v[i], n = v.findIndex((x, m) => x === k && m !== i); [v[j], v[n]] = [v[n], v[j]]; return put(v); }
    },
    SHAPES: { full: () => 1, hole: (r, c, R, C) => Math.abs(r - (R - 1) / 2) + Math.abs(c - (C - 1) / 2) > 1.6, corner: (r, c, R, C) => Math.min(r, R - 1 - r) + Math.min(c, C - 1 - c) > 1, cross: (r, c, R, C) => !((r === R >> 1 || r === (R - 1) >> 1) && c !== C >> 1 && c % 2 === 0), ring: (r, c, R, C) => { const d = Math.min(r, c, R - 1 - r, C - 1 - c); return d !== 1 || c === C >> 1; } },
    deal(lv, pool, q = Math.random) {
      const { R, C, kinds, shape } = lv, f = Link.SHAPES[shape || 'full'], on = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (f(r, c, R, C)) on.push({ r, c }); if (on.length % 2) on.splice(on.length >> 1, 1);
      const g = Array.from({ length: R }, () => Array(C).fill(null)), ks = pool.slice(0, kinds), v = []; for (let i = 0; i < on.length / 2; i++) v.push(ks[i % kinds], ks[i % kinds]); mix(v, q); on.forEach((p, i) => g[p.r][p.c] = v[i]); if (!Link.find(g)) Link.shuffle(g, q); return g;
    }
  };
  const WAY = { none: '原地不动', down: '往下掉', up: '往上飘', left: '往左靠', right: '往右靠', apart: '上下分开', close: '上下合拢', split: '左右分开', hug: '左右合拢' };
  const L = (R, C, kinds, way, shape, per) => ({ R, C, kinds, way, shape, per });
  const LINKS = [L(4, 4, 5, 'none', 'full', 7), L(6, 5, 7, 'none', 'full', 6.5), L(6, 6, 8, 'down', 'full', 6), L(7, 6, 9, 'none', 'corner', 6), L(8, 6, 10, 'left', 'full', 5.5), L(8, 7, 11, 'none', 'hole', 5.5), L(8, 7, 12, 'up', 'corner', 5.2), L(8, 7, 12, 'split', 'full', 5.2), L(9, 7, 13, 'none', 'ring', 5), L(9, 7, 13, 'right', 'corner', 5),
    L(10, 7, 14, 'close', 'full', 4.8), L(10, 7, 14, 'none', 'cross', 4.8), L(10, 7, 14, 'apart', 'corner', 4.6), L(10, 7, 15, 'hug', 'full', 4.6), L(10, 7, 15, 'down', 'hole', 4.4), L(10, 7, 16, 'none', 'full', 4.4), L(10, 7, 16, 'split', 'cross', 4.2), L(10, 7, 16, 'up', 'ring', 4.2), L(10, 7, 16, 'close', 'hole', 4), L(10, 7, 16, 'mix', 'full', 4)];

  /* ———— 叠叠牌：点没被压住的牌进槽，三张一样就消，槽里满 7 张就输 ———— */
  const over = (a, b) => b.z > a.z && Math.abs(a.x - b.x) < .99 && Math.abs(a.y - b.y) < .99;
  const Stack = {
    W: 7, H: 8, SLOTS: 7,
    free: (ts, t) => !ts.some(b => b.on && b !== t && over(t, b)),
    deal(lv, pool, q = Math.random) {
      const OFF = [[0, 0], [.5, .5], [0, .5], [.5, 0]], all = []; const s = rng(lv.seed);
      for (let z = 0; z < 24 && all.length < lv.n; z++) { const [ox, oy] = OFF[z % 4], w = lv.w - (ox ? 1 : 0), h = lv.h - (oy ? 1 : 0), x0 = (7 - lv.w) / 2 + ox, y0 = (8 - lv.h) / 2 + oy, row = []; for (let y = 0; y < h; y++) for (let x = 0; x < Math.ceil(w / 2); x++) if (s() < lv.p) { row.push({ x: x0 + x, y: y0 + y, z }); if (w - 1 - x !== x) row.push({ x: x0 + w - 1 - x, y: y0 + y, z }); } if (!row.length) row.push({ x: 3, y: 3.5, z }); all.push(...row); }
      const n = lv.n; all.length = Math.min(all.length, n - n % 3); while (all.length % 3) all.pop(); const ts = all.map((t, i) => ({ ...t, i, on: true, k: -1 }));
      /* 倒着想：先随便拆一遍，边拆边发牌，槽里从来不超过 7 张，所以一定有解 */
      const G = ts.length / 3, ks = pool.slice(0, lv.kinds), bag = mix(Array.from({ length: G }, (_, i) => ks[i % ks.length]), q), open = [];
      for (let left = ts.length; left; left--) { const f = ts.filter(t => t.on && Stack.free(ts, t)), t = f[Math.floor(q() * f.length)]; let o = open.length < lv.open && bag.length && (open.length === 0 || q() < .6) ? null : open[Math.floor(q() * open.length)]; if (!o) { o = { k: bag.pop(), n: 0 }; open.push(o); } t.k = o.k; t.on = false; if (++o.n === 3) open.splice(open.indexOf(o), 1); }
      ts.forEach(t => t.on = true); return ts;
    },
    /* 放进槽里：和同样的挨在一起 */
    put(tray, t) { let i = -1; tray.forEach((q, n) => { if (q.k === t.k) i = n; }); tray.splice(i < 0 ? tray.length : i + 1, 0, t); const m = tray.filter(q => q.k === t.k); return m.length >= 3 ? m.slice(0, 3) : null; }
  };
  const S = (n, kinds, w, h, p, open) => ({ n, kinds, w, h, p, open });
  const STACKS = [S(18, 4, 4, 4, .8, 2), S(30, 6, 5, 4, .8, 2), S(42, 8, 5, 5, .8, 2), S(54, 10, 6, 5, .8, 3), S(60, 12, 6, 6, .8, 3), S(72, 12, 5, 6, .8, 3), S(75, 13, 5, 5, .8, 3), S(90, 13, 5, 6, .8, 3), S(90, 14, 5, 5, .8, 3), S(105, 15, 5, 6, .8, 3), S(120, 16, 6, 6, .8, 3), S(120, 16, 5, 6, .8, 3)].map((q, i) => ({ ...q, seed: i + 3 }));

  /* ———— 翻翻牌：记位置配对，后面几关有猴子来换牌 ———— */
  const F = (C, R, monkey) => ({ C, R, monkey, n: C * R / 2 }), FLIPS = [F(3, 4, 0), F(4, 4, 0), F(4, 5, 0), F(4, 6, 0), F(4, 5, 4), F(5, 6, 0), F(5, 6, 5), F(6, 6, 0), F(6, 6, 5), F(6, 8, 6)];
  const flipStars = (n, miss) => miss <= n * .8 ? 3 : miss <= n * 1.5 ? 2 : 1;

  function create(A) {
    const { Art, store, Snd, $, show, fmt, coinTag, earn, save, calm, home, shard } = A, rnd = n => Math.floor(Math.random() * n);
    const db = store.mini ||= {}; for (const k of ['link', 'stack', 'flip']) db[k] ||= {}; db.slow ||= 0;
    const DEF = {
      link: { n: '连连看', d: '找两张一样的牌连起来，线最多拐两个弯。后面的关卡，消完牌还会往不同方向跑。', lv: LINKS, icon: 0 },
      stack: { n: '叠叠牌', d: '点没被压住的牌放进槽里，三张一样就消掉。槽里装满 7 张就输。', lv: STACKS, icon: 8 },
      flip: { n: '翻翻牌', d: '记住位置，翻出两张一样的。后面有猴子来偷偷换牌。', lv: FLIPS, icon: 10 }
    };
    const box = $('mbox'), sleep = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : ms));
    let g = null, id = 0, lastT = 0, toastT;
    const say = (s, ms = 1900) => { const t = $('mtoast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); };
    const stars = n => `<span class="ms">${[1, 2, 3].map(i => `<img class="${i <= n ? '' : 'off'}" src="${Art.star}" alt="">`).join('')}</span>`, sum = k => Object.values(db[k]).reduce((a, b) => a + b, 0), next = k => { const n = DEF[k].lv.findIndex((_, i) => !db[k][i]); return n < 0 ? DEF[k].lv.length : n; };
    /* 每步都带着局号，换局或退出以后旧的动画自己停 */
    const same = me => g && g.id === me;

    function hub() { show(`<h2>小游戏</h2><p class="mid-t">用同一副牌，换几种耍法。过关有铜钱，消牌也可能掉碎片。</p><div class="mlist"><button data-m="choose"><img src="${Art.pieces[8].head}" alt=""><span><b>莫纠结</b>吃啥子、耍啥子、哪个去，定不下来就转一盘<em>帮忙拿主意</em></span></button><button data-m="rps"><img src="${Art.pieces[9].head}" alt=""><span><b>猜拳</b>石头剪刀布，两个人用一部手机，轮流悄悄选，最后一起亮<em>双人</em></span></button>${Object.entries(DEF).map(([k, q]) => `<button data-m="list:${k}"><img src="${Art.pieces[q.icon].uri}" alt=""><span><b>${q.n}</b>${q.d}<em>${sum(k)} / ${q.lv.length * 3} 颗星</em></span></button>`).join('')}</div><button class="btn" data-a="resume">回首页</button>`); }
    function list(k) { const q = DEF[k], n = next(k); show(`<h2>${q.n}</h2><p>${q.d}</p>${k === 'link' ? `<button class="btn gold" data-m="slow">慢慢连，不限时${db.slow ? `（连完过 ${db.slow} 盘）` : ''}</button>` : ''}<div class="lvs">${q.lv.map((_, i) => `<button data-m="go:${k}:${i}" class="${i === n ? 'now' : ''}" ${i > n ? 'disabled' : ''} aria-label="第 ${i + 1} 关，${db[k][i] || 0} 颗星">${i + 1}<span>${[1, 2, 3].map(s => `<img class="${s <= (db[k][i] || 0) ? '' : 'off'}" src="${Art.star}" alt="">`).join('')}</span></button>`).join('')}</div><button class="btn" data-m="hub">换个小游戏</button>`); }

    /* ———— 开一局 ———— */
    function go(k, i, slow) {
      if ($('dlg').open) $('dlg').close(); $('home').hidden = true; $('mini').hidden = false; const lv = slow ? { ...LINKS[5 + rnd(15)], slow: 1 } : DEF[k].lv[i];
      g = { id: ++id, k, i, lv, slow: !!slow, pool: mix([...Array(16).keys()]), sel: null, busy: false, over: false, pause: false, ms: 0, combo: 0, comboT: 0, top: 0, more: 0, loot: 0 }; box.innerHTML = ''; box.className = k; Snd.music(true, .8); Snd.stage();
      ({ link: beginLink, stack: beginStack, flip: beginFlip })[k](); paint(); layout();
    }
    const el = (k, cls = '') => { const b = document.createElement('button'); b.className = 'mt ' + cls; b.setAttribute('aria-label', Art.pieces[k].n); b.innerHTML = `<img src="${Art.pieces[k].uri}" alt="" draggable="false">`; box.append(b); return b; };
    const face = (t, k) => { t.k = k; t.el.setAttribute('aria-label', Art.pieces[k].n); t.el.querySelector('img').src = Art.pieces[k].uri; };
    const place = (t, x, y, s = 1) => { t.px = x; t.py = y; t.el.style.transform = `translate(${x * g.u}px,${y * g.u}px) scale(${s})`; };
    function layout() {
      if (!g || $('mini').hidden) return; const w = $('mbox').parentElement.clientWidth, h = $('mbox').parentElement.clientHeight - 20, [cw, ch] = g.size; g.u = Math.floor(Math.min(w / cw, h / ch, 84)); box.style.width = cw * g.u + 'px'; box.style.height = ch * g.u + 'px'; box.style.setProperty('--u', g.u + 'px'); box.classList.add('still'); g.draw(); box.offsetWidth; box.classList.remove('still');
    }
    function paint() {
      if (!g) return; const q = DEF[g.k], low = g.k === 'link' && !g.slow && g.ms < 15000; $('m-name').textContent = g.slow ? '慢慢连' : `${q.n} ${g.i + 1}`;
      $('m-left').innerHTML = g.k === 'link' ? g.slow ? `<small>剩下</small><strong>${g.left} 张</strong>` : `<small>剩余时间</small><strong>${Math.floor(Math.max(0, Math.ceil(g.ms / 1000)) / 60)}:${String(Math.max(0, Math.ceil(g.ms / 1000)) % 60).padStart(2, '0')}</strong>` : g.k === 'stack' ? `<small>还剩</small><strong>${g.ts.filter(t => !t.gone).length} 张</strong>` : `<small>翻错</small><strong>${g.miss} 次</strong>`; $('m-left').classList.toggle('low', low);
      $('m-sub').textContent = g.k === 'link' ? g.lv.way === 'mix' ? '每次换方向' : g.lv.way === 'none' ? g.slow ? '不限时' : `还剩 ${g.left} 张` : `牌${WAY[g.lv.way]}` : g.k === 'stack' ? '三张一样就消' : g.lv.monkey ? '小心猴子换牌' : `还剩 ${g.pairs} 对`;
      const p = g.k === 'link' ? g.slow ? 1 - g.left / g.all : g.ms / g.full : g.k === 'stack' ? 1 - g.ts.filter(t => !t.gone).length / g.ts.length : 1 - g.pairs / g.lv.n; $('m-bar').style.width = Math.max(0, Math.min(1, p)) * 100 + '%';
      const T = TOOLS[g.k]; const key = g.k + JSON.stringify(g.inv); if (key !== g.toolKey) { g.toolKey = key; $('mtools').innerHTML = Object.entries(T).map(([k, t]) => `<button class="prop ${g.inv[k] ? '' : 'none'}" data-m="tool:${k}"><img src="${Art.specials[t[1]].icon}" alt="">${t[0]}<b>${g.inv[k]}</b></button>`).join(''); }
    }
    const TOOLS = { link: { hint: ['提示', 'wind'], shuf: ['洗牌', 'face'], take: ['拿走一对', 'scoop'] }, stack: { undo: ['撤回', 'snake'], out: ['移出三张', 'scoop'], shuf: ['洗牌', 'face'] }, flip: { peek: ['偷看一眼', 'face'], pair: ['翻一对', 'hot'] } };

    function pop(t, col) { if (calm) return; const u = g.u, x = (t.px + .5) * u, y = (t.py + .5) * u; for (let i = 0; i < 9; i++) { const s = document.createElement('i'); s.className = 'bit'; s.style.background = i % 3 ? col : '#fffaf0'; s.style.left = x + 'px'; s.style.top = y + 'px'; box.append(s); const a = Math.random() * 6.3, d = u * (.5 + Math.random() * .9); s.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d + u * .4}px)) scale(0) rotate(200deg)` }], { duration: 420 + Math.random() * 200, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove(); } }
    /* 消掉的牌：炸开，按同样的几率掉碎片 */
    function kill(ts) { ts.forEach(t => { t.gone = true; pop(t, Art.COLORS[t.k % 8]); t.el.classList.add('die'); t.el.disabled = true; setTimeout(() => t.el.remove(), 260); if (shard(t.k)) { g.loot++; say('掉出一片碎片！', 3000); Snd.gift(); } }); }
    function bonus() { const now = performance.now(); g.combo = now - g.comboT < 3500 ? g.combo + 1 : 1; g.comboT = now; g.top = Math.max(g.top, g.combo); Snd.match(Math.min(g.combo, 9)); if (g.combo > 2) word(`${g.combo} 连！`); }
    function word(s) { box.querySelector('.mw')?.remove(); const w = document.createElement('b'); w.className = 'mw'; w.textContent = s; box.append(w); setTimeout(() => w.remove(), 800); }

    /* ———— 连连看 ———— */
    function beginLink() {
      const lv = g.lv; g.map = Link.deal(lv, g.pool); g.ts = Link.cells(g.map).map(q => ({ ...q, el: el(q.k) })); g.all = g.left = g.ts.length; g.full = g.ms = Math.round(g.all / 2 * lv.per) * 1000; g.inv = { hint: 3, shuf: 2, take: 1 }; g.size = [lv.C + .8, lv.R + .8]; g.step = 0;
      g.draw = () => g.ts.forEach(t => t.gone || place(t, t.c + .4, t.r + .4)); g.ts.forEach(t => t.el.onclick = () => tapLink(t)); say(g.slow ? '不限时，慢慢连' : lv.way === 'mix' ? '最后一关：每消一对，牌换个方向跑' : lv.way === 'none' ? '找两张一样的连起来' : `这关消完，牌会${WAY[lv.way]}`, 2600);
    }
    const tileAt = q => g.ts.find(t => !t.gone && t.r === q.r && t.c === q.c), unsel = () => { g.sel?.el.classList.remove('sel'); g.sel = null; box.querySelectorAll('.tipd').forEach(e => e.classList.remove('tipd')); };
    function tapLink(t) {
      if (g.busy || g.over || g.pause || t.gone) return; const s = g.sel; if (s === t) { Snd.tap(); return unsel(); }
      if (s && s.k === t.k) { const p = Link.path(g.map, s, t); if (p) { unsel(); return link(s, t, p); } Snd.no(); [s, t].forEach(q => q.el.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 220)); say('拐弯太多，连不过去', 1200); }
      else Snd.tap(); unsel(); g.sel = t; t.el.classList.add('sel');
    }
    function wire(p, me) { const u = g.u, d = p.map(q => `${(q.c + .9) * u},${(q.r + .9) * u}`).join(' '), s = document.createElement('div'); s.className = 'wire'; s.innerHTML = `<svg width="100%" height="100%"><polyline points="${d}" stroke="#7a1206" stroke-width="${u * .27}"/><polyline points="${d}" stroke="#ff4a22" stroke-width="${u * .17}"/><polyline class="hotl" pathLength="100" points="${d}" stroke="#ffe27a" stroke-width="${u * .07}"/></svg>`; box.append(s); setTimeout(() => s.remove(), 300); }
    async function link(a, b, p) {
      const me = g.id; g.busy = true; if (p) wire(p); bonus(); g.map[a.r][a.c] = g.map[b.r][b.c] = null; g.left -= 2; paint(); await sleep(p ? 170 : 60); if (!same(me)) return; kill([a, b]);
      const way = g.lv.way === 'mix' ? ['down', 'left', 'up', 'right'][g.step++ % 4] : g.lv.way, mv = Link.fall(g.map, way).map(q => [tileAt(q.from), q.to]); if (mv.length) { await sleep(90); if (!same(me)) return; mv.forEach(([t, q]) => { t.r = q.r; t.c = q.c; }); g.draw(); await sleep(190); if (!same(me)) return; Snd.land(); }
      if (!g.left) return win(g.slow ? 0 : g.ms / g.full > .45 ? 3 : g.ms / g.full > .2 ? 2 : 1); if (!Link.find(g.map)) { say('没得连了，帮你洗一次'); await sleep(500); if (!same(me)) return; await reface(); if (!same(me)) return; } g.busy = false;
    }
    async function reface() { const me = g.id; Snd.face(); box.classList.add('spin'); await sleep(200); if (!same(me)) return; if (g.k === 'link') { Link.shuffle(g.map); g.ts.forEach(t => t.gone || face(t, g.map[t.r][t.c])); } else { const on = g.ts.filter(t => t.on), v = mix(on.map(t => t.k)); on.forEach((t, i) => face(t, v[i])); } box.classList.remove('spin'); await sleep(200); }

    /* ———— 叠叠牌 ———— */
    function beginStack() {
      g.ts = Stack.deal(g.lv, g.pool); g.tray = []; g.side = []; g.hist = []; g.inv = { undo: 3, out: 1, shuf: 1 }; g.size = [7.3, 10.6]; const { w, h } = g.lv, z = Math.min(7.1 / w, 7.9 / h, 1.4), t0 = document.createElement('div'); t0.className = 'slot'; box.append(t0);
      g.ts.forEach(t => { t.el = el(t.k); t.el.style.zIndex = t.z + 1; t.el.onclick = () => tapStack(t); });
      g.draw = () => { g.ts.forEach(t => { if (t.gone) return; const i = g.tray.indexOf(t), s = g.side.indexOf(t); if (i >= 0) place(t, .15 + i, 9.42, .92); else if (s >= 0) place(t, .15 + s % 7, 8.3 - Math.floor(s / 7) * .12, .92); else place(t, (t.x - (7 - w) / 2) * z + (7.3 - w * z) / 2, (t.y - (8 - h) / 2) * z + (8.1 - h * z) / 2, z); const lock = t.on && !Stack.free(g.ts, t); t.el.classList.toggle('dark', lock); t.el.style.zIndex = t.on ? t.z + 1 : 40 + i + s; }); }; say(g.i ? '三张一样就消，别把槽装满' : '点一张没被压住的牌', 2600);
    }
    async function tapStack(t) {
      if (g.busy || g.over || g.pause || t.gone || g.tray.includes(t)) return; const s = g.side.indexOf(t); if (s < 0 && !Stack.free(g.ts, t)) { Snd.no(); t.el.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }], 200); return; }
      const me = g.id; g.busy = true; if (s >= 0) g.side.splice(s, 1); t.on = false; const hit = Stack.put(g.tray, t); g.hist.push({ t, s }); Snd.tap(); g.draw(); paint(); await sleep(hit ? 190 : 60); if (!same(me)) return;
      if (hit) { g.tray = g.tray.filter(q => !hit.includes(q)); g.hist = g.hist.filter(h => !hit.includes(h.t)); bonus(); kill(hit); paint(); await sleep(130); if (!same(me)) return; g.draw(); if (g.ts.every(q => q.gone)) return win(g.more ? 1 : Math.max(1, 3 - (g.inv.undo < 3) - (g.inv.out < 1 || g.inv.shuf < 1))); }
      else if (g.tray.length >= Stack.SLOTS) return lose('槽装满了'); g.busy = false;
    }
    function moveOut() { const o = g.tray.splice(0, 3); g.side.push(...o); g.hist = g.hist.filter(h => !o.includes(h.t)); g.draw(); }

    /* ———— 翻翻牌 ———— */
    async function beginFlip() {
      const { C, R, n } = g.lv, me = g.id, v = []; for (let i = 0; i < n; i++) v.push(g.pool[i % 16], g.pool[i % 16]); mix(v); g.pairs = n; g.miss = 0; g.up = []; g.inv = { peek: 1, pair: 1 }; g.size = [C + .1, R + .1]; g.busy = true;
      g.ts = v.map((k, i) => { const t = { k, c: i % C, r: Math.floor(i / C), el: el(k, 'card up') }; t.el.innerHTML = `<span><i class="bk"><img src="${Art.pieces[3].head}" alt=""></i><img src="${Art.pieces[k].uri}" alt="" draggable="false"></span>`; t.el.onclick = () => tapFlip(t); return t; });
      g.draw = () => g.ts.forEach(t => t.gone || place(t, t.c + .05, t.r + .05)); say('先看清楚位置', 1600); await wait(1300 + n * 130, me); if (!same(me)) return; g.ts.forEach(t => turn(t, 0)); Snd.swap(); g.busy = false;
    }
    /* 等一会儿，暂停时不走 */
    async function wait(ms, me) { let t = 0; while (t < ms && same(me)) { await new Promise(r => setTimeout(r, 50)); if (!g?.pause) t += 50; } }
    const turn = (t, up) => { t.el.classList.toggle('up', !!up); t.el.setAttribute('aria-label', up ? Art.pieces[t.k].n : `第 ${t.r + 1} 行第 ${t.c + 1} 张，扣着`); };
    async function tapFlip(t) {
      if (g.busy || g.over || g.pause || t.gone || g.up.includes(t)) return; const me = g.id; turn(t, 1); Snd.swap(); g.up.push(t); if (g.up.length < 2) return; const [a, b] = g.up; g.up = []; g.busy = true; await sleep(330); if (!same(me)) return;
      if (a.k === b.k) { g.pairs--; bonus(); kill([a, b]); paint(); if (!g.pairs) { await sleep(300); return same(me) && win(flipStars(g.lv.n, g.miss)); } } else { g.miss++; g.combo = 0; paint(); await wait(480, me); if (!same(me)) return; turn(a, 0); turn(b, 0); Snd.no(); if (g.lv.monkey && g.miss % g.lv.monkey === 0) await monkey(me); if (!same(me)) return; } g.busy = false;
    }
    async function monkey(me) { const on = mix(g.ts.filter(t => !t.gone)); if (on.length < 4) return; const [a, b] = on; await sleep(300); if (!same(me)) return; say('猴子换了两张牌，看清楚！', 1800); Snd.roll(); const m = document.createElement('img'); m.className = 'monkey'; m.src = Art.pieces[10].head; m.alt = ''; box.append(m); m.style.left = (a.c + b.c + 1) / 2 * g.u + 'px'; m.style.top = (a.r + b.r + 1) / 2 * g.u + 'px'; [a, b].forEach(t => t.el.classList.add('swp')); await sleep(350); if (!same(me)) return; [a.r, a.c, b.r, b.c] = [b.r, b.c, a.r, a.c]; g.draw(); await sleep(800); if (!same(me)) return; [a, b].forEach(t => { t.el.classList.remove('swp'); turn(t, 0); }); m.remove(); }

    /* ———— 道具 ———— */
    async function tool(k) {
      if (g.busy || g.over || g.pause) return; if (!g.inv[k]) { Snd.no(); return say('这一局用完了', 1200); } const me = g.id, use = () => { g.inv[k]--; paint(); };
      if (k === 'hint') { const p = Link.find(g.map); if (!p) return; use(); unsel(); p.forEach(q => tileAt(q).el.classList.add('tipd')); return Snd.make(); }
      if (k === 'take') { const p = Link.find(g.map); if (!p) return; use(); unsel(); Snd.scoop(); return link(tileAt(p[0]), tileAt(p[1]), null); }
      if (k === 'undo') { const h = g.hist.pop(); if (!h) return say('没有可以撤回的牌', 1200); use(); g.tray = g.tray.filter(q => q !== h.t); if (h.s >= 0) g.side.splice(h.s, 0, h.t); else h.t.on = true; Snd.swap(); return g.draw(); }
      if (k === 'out') { if (!g.tray.length) return say('槽里还没有牌', 1200); use(); Snd.scoop(); return moveOut(); }
      if (k === 'peek') { use(); g.busy = true; const on = g.ts.filter(t => !t.gone); on.forEach(t => turn(t, 1)); Snd.face(); await wait(1500, me); if (!same(me)) return; on.forEach(t => g.up.includes(t) || turn(t, 0)); g.busy = false; return; }
      if (k === 'pair') { use(); g.busy = true; const on = g.ts.filter(t => !t.gone), a = g.up[0] || on[rnd(on.length)], b = on.find(t => t !== a && t.k === a.k); if (!g.up.length) { turn(a, 1); g.up = [a]; } await sleep(250); if (!same(me)) return; g.busy = false; return tapFlip(b); }
      use(); unsel(); g.busy = true; await reface(); if (same(me)) g.busy = false;
    }

    /* ———— 输赢 ———— */
    function win(st) {
      g.over = true; Snd.end(); const old = db[g.k][g.i] || 0, first = !g.slow && st > old, pay = g.slow ? 20 : 10 + st * 5 + (first ? (st - old) * 20 : 0); if (g.slow) db.slow++; else if (first) db[g.k][g.i] = st; earn(pay); save(); const last = g.i >= DEF[g.k].lv.length - 1, me = g.id;
      const tip = g.k === 'link' ? '剩的时间越多，星越多' : g.k === 'stack' ? '少用道具，星越多' : '翻错越少，星越多';
      setTimeout(() => { if (!same(me)) return; show(`<h2>${g.slow ? '连完一盘' : '过关！'}</h2>${g.slow ? '' : `<div class="mstar" role="img" aria-label="${st} 颗星">${stars(st)}</div><p class="mid-t">${st < 3 ? tip : last ? '最后一关也拿满了，厉害！' : '满星，巴适得板！'}</p>`}<dl class="stats">${g.k === 'link' && !g.slow ? `<div><dt>剩余时间</dt><dd>${Math.ceil(g.ms / 1000)} 秒</dd></div>` : ''}${g.k === 'flip' ? `<div><dt>翻错</dt><dd>${g.miss} 次</dd></div>` : ''}<div><dt>最长连击</dt><dd>${g.top}</dd></div>${g.loot ? `<div><dt>碎片</dt><dd>${g.loot} 片</dd></div>` : ''}<div><dt>铜钱</dt><dd>${coinTag('+' + pay)}</dd></div></dl>${g.slow ? '<button class="btn pri" data-m="slow">再来一盘</button>' : last ? '' : `<button class="btn pri" data-m="go:${g.k}:${g.i + 1}">下一关</button>`}<div class="two">${g.slow ? '' : '<button class="btn" data-m="again">再打一次</button>'}<button class="btn" data-m="quit:${g.k}">选关</button></div><button class="btn" data-m="home">回首页</button>`); }, 500);
    }
    function lose(why) { g.over = true; g.busy = false; Snd.no(); unsel(); const c = 60 * (g.more + 1), ok = g.more < 2; show(`<h2>${why}</h2><p class="mid-t">${g.k === 'link' ? `还剩 ${g.left} 张没连` : `还剩 ${g.ts.filter(t => !t.gone).length} 张`}</p>${ok ? `<button class="btn gold" data-m="more" ${store.coin < c ? 'disabled' : ''}>${g.k === 'link' ? '加 30 秒接着连' : '移出三张接着打'}（${c} 文，有 ${fmt(store.coin)} 文）</button>` : ''}<button class="btn pri" data-m="again">再来一局</button><div class="two"><button class="btn" data-m="quit:${g.k}">选关</button><button class="btn" data-m="home">回首页</button></div>`); }
    function more() { const c = 60 * (g.more + 1); if (store.coin < c) return; store.coin -= c; g.more++; $('dlg').close(); g.over = false; if (g.k === 'link') g.ms = 30000; else moveOut(); paint(); save(); Snd.order(); }

    /* ———— 暂停、离开 ———— */
    function menu() { if (!g || g.over || $('dlg').open) return; g.pause = true; Snd.music(false); show(`<h2>${DEF[g.k].n}</h2><p>${DEF[g.k].d}</p><button class="btn pri" data-m="resume" autofocus>接着耍</button><div class="two"><button class="btn" data-tog="sound"></button><button class="btn" data-tog="music"></button></div><div class="two"><button class="btn" data-m="again">重开这局</button><button class="btn" data-a="bg">换背景</button></div><div class="two"><button class="btn" data-m="quit:${g.k}">选关</button><button class="btn" data-m="home">回首页</button></div>`); }
    function resume() { if (!g) return; if (g.over) return; $('dlg').close(); g.pause = false; lastT = performance.now(); Snd.music(true, .8); }
    function leave() { g = null; id++; $('mini').hidden = true; box.innerHTML = ''; $('mtoast').classList.remove('on'); }
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-m]'); if (!b) return; const [a, x, y] = b.dataset.m.split(':'); if (a === 'tool') return g && tool(x); Snd.tap();
      ({ hub, choose: () => { $('dlg').close(); A.choose(); }, rps: () => { $('dlg').close(); A.rps(); }, list: () => list(x), go: () => go(x, +y), slow: () => go('link', 0, true), again: () => g && go(g.k, g.i, g.slow), more, menu, resume, home: () => { $('dlg').close(); home(); }, quit: () => { $('dlg').close(); home(); list(x); } })[a]?.();
    });
    addEventListener('keydown', e => { if (g && !$('dlg').open && e.key === 'Escape') { e.preventDefault(); menu(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden && g) menu(); });
    new ResizeObserver(layout).observe($('mbox').parentElement);
    setInterval(() => { const n = performance.now(), d = Math.min(400, n - lastT); lastT = n; if (!g || g.pause || g.over || g.k !== 'link' || g.slow) return; const s = Math.ceil(g.ms / 1000); g.ms -= d; if (Math.ceil(g.ms / 1000) !== s) { paint(); if (g.ms < 10000 && g.ms > 0) Snd.tickk(); } if (g.ms <= 0 && !g.busy) lose('时间到'); }, 100);
    return { hub, leave, resume, go, get on() { return !!g; }, get over() { return !!g?.over; }, get paused() { return !!g?.pause; }, get g() { return g; }, total: () => sum('link') + sum('stack') + sum('flip') };
  }
  return { create, Rules: { Link, Stack, LINKS, STACKS, FLIPS, flipStars, mix } };
})();
if (typeof module !== 'undefined') module.exports = Mini;
