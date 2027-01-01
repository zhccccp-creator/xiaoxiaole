/* 主玩法：流程、动画、绘制、存档。规则在 core.js，图在 art.js，声音在 sound.js */
{
  const CUB = -3, { R, C, SP, JAR, inside } = Core, $ = i => document.getElementById(i), rnd = Core.pick;
  /* ———— 可以调的数值 ———— */
  const CONFIG = {
    seconds: 180,
    /* 难度：kinds 牌的种类，jars 最多几个泡菜坛，every 多久冒一个（毫秒） */
    levels: [{ n: '容易', kinds: 5, jars: 0, every: 9000 }, { n: '简单', kinds: 6, jars: 0, every: 9000 }, { n: '中等', kinds: 6, jars: 3, every: 8000 }, { n: '高难度', kinds: 7, jars: 4, every: 7000 }, { n: '超高难度', kinds: 8, jars: 5, every: 6000 }, { n: '噩梦', kinds: 8, jars: 8, every: 4000 }],
    /* at：总分到多少进入这一级；mult：这一级的得分倍数 */
    timed: { at: [0, 3000, 9000, 18000, 30000, 48000], mult: [1, 2, 3, 4, 6, 8] },
    endless: { at: [0, 1e4, 2e5, 3e6, 3e7, 2e8], mult: [1, 10, 100, 1000, 5000, 10000] },
    giftAt: 1e9, giftText: '我给我女友送一个礼物', hotMoves: 5,
    stationTiles: 300, start: { row: 1, col: 1, cross: 1, face: 1 }, invMax: 9, hintAfter: 5500
  };
  const TOOLS = ['row', 'col', 'cross', 'wind', 'snake', 'bomb', 'roll', 'scoop', 'face', 'hot'], KEY = 'bashi-xiaoxiaole';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const store = { v: 1, sound: true, music: true, set: 'mix', best: 0, chain: 0, endless: {}, seen: false, st: null, got: {}, coin: 0, bag: {}, shard: 0, map: {}, streak: 0, bg: 'auto', hi: {}, notes: [], tea: {}, tip: {}, cub: 0, boss: 0, cook: 0, duel: 0, daily: { d: 0, best: 0 }, won: [], log: [], from: {}, skin: 'jade', own: ['jade'], sign: { n: 0, last: '' } };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { }
  if (store.seen && !store.tip.swap) store.tip = { swap: 1, sp: 1, jar: 1 }; // 老玩家不用再教
  const save = () => { if (G && G.mode === 'endless') store.endless[G.set] = pack(); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { } };
  let G = null, paused = false, T = 0, last = 0, tok = 0, U = 50, PAD = 14, dpr = 1;
  const STOP = {};

  /* ———— 动画时钟：暂停时一起停 ———— */
  let tweens = [], ghosts = [], fx = [], bits = [], words = [], shake = 0;
  const E = { out: x => 1 - (1 - x) ** 3, in: x => x * x, lin: x => x, back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, drop: x => x < .8 ? (x / .8) ** 2 : 1 - Math.sin((x - .8) / .2 * Math.PI) * .07 };
  const tw = (o, to, d, ease = E.out, delay = 0) => new Promise(res => tweens.push({ o, to, d, ease, t0: T + delay, res, from: null }));
  const W = ms => tw({}, {}, ms);
  const live = async p => { const t = tok; await p; if (t !== tok) throw STOP; };
  const after = (ms, f) => { const t = tok; W(ms).then(() => t === tok && f()); };
  const vis = (t, r, c) => Object.assign(t, { x: c, y: r, sc: 1, sx: 1, al: 1, rot: 0 });

  /* ———— 开局、存档 ———— */
  const pool = set => { const a = [...Array(8).keys()].sort(() => Math.random() - .5); return a.map((i, n) => set === 'food' ? i : set === 'animal' ? i + 8 : n % 2 ? i : i + 8); };
  function newRun(mode, set, lv) {
    if (M[mode]) { const run = { ...newRun('timed', set), mode, station: M[mode].st || 0 }; M[mode].setup(run, lv); return run; }
    const p = pool(set), n = CONFIG.levels[0].kinds;
    return { mode, set, pool: p, kinds: p.slice(0, n), g: Core.make(p.slice(0, n)), inv: { ...CONFIG.start }, orders: [], score: 0, tiles: 0, best: 0, done: 0, ms: CONFIG.seconds * 1000, stage: 0, station: 0, leg: 0, hot: 0, gift: false, used: 0, shuf: 0, loot: [] };
  }
  const pack = () => { const { mode, set, pool, kinds, inv, orders, score, tiles, best, done, ms, stage, station, leg, hot, gift, used, shuf, loot, x } = G; return { mode, set, pool, kinds, inv, orders, score, tiles, best, done, ms, stage, station, leg, hot, gift, used, shuf, loot, x, g: G.g.map((q, r) => q.map((t, c) => t ? { k: t.k, s: t.s } : { k: rnd(kinds), s: null })) }; };
  function begin(run) {
    unlook(); tok++; G = { ...run, busy: false, sel: null, armed: null, prev: null, queue: null, cur: null, idle: T, jarT: T, over: false, chain: 0, move: 0, beep: 11, tip: null };
    G.inv = { ...Object.fromEntries(TOOLS.map(s => [s, 0])), ...run.inv }; G.hot = run.hot || 0; G.used = run.used || 0; G.shuf = run.shuf || 0; G.loot = run.loot || []; G.lucky = 0; G.spree = 0; G.pandas = 0; G.news = []; G.earned = 0; loadBag(); G.stage = levelOf(G.score); addKinds();
    tweens = []; ghosts = []; fx = []; bits = []; words = []; shake = 0;
    const m = cur(); if (m) { G.orders = []; m.begin?.(); } else { G.orders = G.orders.filter(o => !o.fin); while (G.orders.length < 2) G.orders.push(newOrder()); }
    scene(G.mode === 'timed' ? 0 : G.station); $('home').hidden = true; $('play').hidden = false; pause(false); layout(); paintProps(); paintOrders(); paintHud(true); paintLoot();
    G.busy = true; const t = tok, ps = [];
    G.g.forEach((q, r) => q.forEach((x, c) => { vis(x, r, c); x.y = r - R - 1 - c * .3; ps.push(tw(x, { y: r }, 480, E.drop, (R - r) * 28)); }));
    Snd.music(!cur()?.quiet, G.mode === 'timed' ? 1.1 : .8);
    Promise.all(ps).then(() => { if (t !== tok) return; Snd.land(); run1(async () => { }); });
    if (m) toast(m.hello()); else if (G.mode === 'timed') toast('3 分钟，看你冲到哪一级'); else toast(`${Art.scenes[G.station].n}，慢慢耍`);
    save(); $('cv').focus({ preventScroll: true }); if (!store.tip.swap) after(1500, () => { if (G.busy || G.over || store.tip.swap) return; if (cur()?.hint) return; G.tip = Core.hint(G.g); G.hand = true; toast('照着白点滑一下，三张连成线就消', 6000); });
  }

  /* ———— 一步棋的完整流程 ———— */
  async function run1(act) {
    G.busy = true; G.sel = null; G.tip = null; G.chain = 0; G.move = 0; G.pandas = 0; G.lucky = 0; G.spent = false;
    try {
      const m = cur(); await act(); await settle(); await wrap(); if (m) { await m.after?.(G.spent); await unstick(); paintHud(); }
      if (!m) { await bowls(); await luck(); } findNote();
      G.busy = false; G.idle = T; if (G.spent) store.tip.swap = 1; teach(); review(); if (m) { const o = m.over(); if (o) return endMode(o); }
      if (G.mode === 'endless' && !G.gift && G.score >= CONFIG.giftAt) { G.gift = store.gift = true; save(); paintHud(true); return giftBox(); }
      save();
      if (G.ms <= 0 && G.mode === 'timed') return finish();
      const q = G.queue; G.queue = null; if (q) q();
    } catch (e) { if (e !== STOP) throw e; }
  }
  /* 每样东西第一次出现时教一句，教过就不再提 */
  function teach() {
    if (!store.tip.sp && store.tip.swap) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (G.g[r][c].k === SP) { store.tip.sp = 1; G.tip = { a: { r, c }, b: { r, c } }; return toast(`这张是${Art.specials[G.g[r][c].s].n}：点它就炸，和另一张特效牌对撞更厉害`, 5500); }
    if (!store.tip.jar && G.g.flat().some(t => t.k === JAR)) { store.tip.jar = store.jar = 1; toast('泡菜坛挡路：在它旁边消一次就能打碎', 5000); }
  }
  async function settle(moved = G.moved || []) {
    G.moved = null; if (cur()?.still) return;
    for (; ;) {
      const gs = Core.groups(G.g, moved); if (!gs.length) break;
      G.chain++; Snd.match(G.chain); const ps = [], hits = [], born = [];
      for (const q of gs) {
        cur()?.group?.(q.k, q.cells.length); if (q.s) { born.push(q); for (const a of q.cells) { const t = G.g[a.r][a.c]; G.g[a.r][a.c] = null; ghosts.push(t); ps.push(tw(t, { x: q.at.c, y: q.at.r, sc: .5 }, 170, E.in).then(() => ghosts = ghosts.filter(z => z !== t))); count(t, 1, a); } gain(q.cells.length, q.at); }
        else { hits.push(...q.cells); gain(q.cells.length, q.cells[q.cells.length >> 1]); }
      }
      const jars = Core.jarsNear(G.g, gs.flatMap(q => q.cells));
      ps.push(popAll([...hits, ...jars])); cheer();
      if (born.length) after(150, () => Snd.make());
      await live(Promise.all(ps));
      for (const q of born) { const t = vis({ k: SP, s: q.s }, q.at.r, q.at.c); t.sc = .3; G.g[q.at.r][q.at.c] = t; tw(t, { sc: 1 }, 260, E.back); burst(q.at.c, q.at.r, '#ffd257', 12); orderHit('make', 1); add('made'); cur()?.made?.(); }
      await fall(); moved = [];
    }
    if (G.chain > G.best) G.best = G.chain; top('chain', G.chain); if (G.chain > store.chain) store.chain = G.chain;
  }
  /* 消除后的收尾：坛子、换站、死局 */
  async function wrap() {
    if (G.over) return;
    if (G.hot && G.move && G.hotOn) { G.hot--; paintHud(true); if (!G.hot) toast('辣味过了，得分恢复正常'); } G.hotOn = G.hot > 0;
    {
      const cap = CONFIG.levels[G.stage].jars; let n = 0; const free = [];
      G.g.forEach((q, r) => q.forEach((t, c) => t.k === JAR ? n++ : t.k >= 0 && r < R - 1 && free.push([r, c])));
      if (n < cap && T - G.jarT > CONFIG.levels[G.stage].every && free.length) { G.jarT = T; const [r, c] = rnd(free), t = G.g[r][c]; await live(tw(t, { sc: 0 }, 110, E.in)); t.k = JAR; Snd.jar(); await live(tw(t, { sc: 1 }, 220, E.back)); if (!store.jar) { store.jar = true; toast('泡菜坛挡路：在它旁边消一次就能打碎'); } }
    }
    if (G.mode === 'endless' && G.leg >= CONFIG.stationTiles) {
      earn(Meta.COIN.station); add('trip'); G.leg = 0; G.station = (G.station + 1) % Art.scenes.length; scene(G.station); Snd.stage(); await admire();
      const slots = G.kinds.map(k => k % 8), free = [...Array(8).keys()].filter(i => !slots.includes(i)).sort(() => Math.random() - .5), map = {};
      [...G.kinds].sort(() => Math.random() - .5).slice(0, Math.min(2, free.length)).forEach((k, i) => map[k] = free[i] + (G.set === 'food' ? 0 : G.set === 'animal' ? 8 : Math.random() < .5 ? 0 : 8));
      G.kinds = G.kinds.map(k => map[k] ?? k); toast(`到${Art.scenes[G.station].n}了，${free.length ? `变脸！新来了${Object.values(map).map(k => Art.pieces[k].n).join('和')}` : '看看风景'}`);
      for (const o of G.orders) if (o.t === 'eat' && map[o.k] !== undefined) o.k = map[o.k];
      paintOrders(); await flip(t => { if (map[t.k] !== undefined) t.k = map[t.k]; }, t => map[t.k] !== undefined); await settle(); paintHud(true);
    }
    await unstick();
  }
  const hintNow = () => cur()?.hint ? cur().hint() : Core.hint(G.g);
  async function unstick() {
    while (!hintNow()) { toast('没得走了，重新洗牌'); G.shuf++; if (G.mode === 'timed') top('shuf', G.shuf); const copy = G.g.map(q => q.map(t => ({ ...t }))); if (!Core.shuffle(copy, G.kinds, cur()?.rng?.())) { G.g.forEach((q, r) => q.forEach((t, c) => { if (t.k === JAR) { cur()?.cell?.(t, r, c); t.k = rnd(G.kinds); } })); await settle(); continue; } let i = 0; const flat = copy.flat(), at = new Map(G.g.flat().map(t => [t, i++])); await flip(t => { t.k = flat[at.get(t)].k; }, t => t.k >= 0); }
  }
  async function flip(change, want) { const ps = []; G.g.forEach((q, r) => q.forEach((t, c) => { if (t && want(t)) ps.push(tw(t, { sx: 0 }, 130, E.in, (r + c) * 26).then(() => { change(t); return tw(t, { sx: 1 }, 170, E.back); })); })); await live(Promise.all(ps)); }
  async function fall() {
    const ps = []; for (const m of Core.collapse(G.g, G.kinds, cur()?.rng?.())) { const t = G.g[m.r][m.c]; if (m.fresh) vis(t, m.from, m.c); ps.push(tw(t, { y: m.r }, 150 + 55 * Math.sqrt(m.r - m.from) * 1.6, E.drop)); }
    if (ps.length) { await live(Promise.all(ps)); Snd.land(); }
  }
  const plan = () => CONFIG[G.mode], mult = () => plan().mult[G.stage] * (G.hot ? 2 : 1);
  const levelOf = v => plan().at.filter(a => v >= a).length - 1;
  /* 牌的种类补到当前难度的数量；同底色的不重复 */
  function addKinds() {
    const add = [], n = CONFIG.levels[G.stage].kinds;
    while (G.kinds.length < n) { const used = G.kinds.map(k => k % 8), k = G.pool.find(x => !used.includes(x % 8)); if (k === undefined) break; G.kinds.push(k); add.push(k); } return add;
  }
  function levelUp() {
    const s = levelOf(G.score); if (s <= G.stage) return; if (G.mode === 'timed') for (let i = G.stage + 1; i <= s; i++) (G.bowls ||= []).push(CONFIG.levels[i].n); G.stage = s; const add = addKinds(), q = CONFIG.levels[s], gift = rnd(['bomb', 'roll', 'scoop', 'face', 'hot']);
    earn(Meta.COIN.level); top(G.mode === 'timed' ? 'lvT' : 'lvE', s); if (G.mode === 'timed' && s === 5) { top('early', Math.floor(G.ms / 1000)); if (G.ms <= 5000) top('late', 1); }
    G.jarT = T - q.every; G.inv[gift] = Math.min(CONFIG.invMax, G.inv[gift] + 1); paintProps(); paintHud(true); Snd.stage(); if (G.mode === 'timed') Snd.music(true, 1.1 + s * .09);
    words.push({ x: C / 2, y: 2, s: q.n, t: T, d: 1500, z: 1.1, big: 1 }); toast(`进入${q.n}，得分 ×${plan().mult[s]}，送${Art.specials[gift].n}一个${add.length ? `。新牌：${add.map(k => Art.pieces[k].n).join('、')}` : ''}`);
  }
  function gain(n, at) { const v = Math.round(n * 10 * G.chain * mult() * (cur()?.mul?.(n) || 1)); G.score += v; if (!G.over) levelUp(); if (!G.over) cur()?.gain?.(n); G.tiles += n; add('tiles', n); G.leg += n; G.move += n; if (!(G.over && cur())) top('big', G.move); if (at) words.push({ x: at.c + .5, y: at.r + .5, s: '+' + big(v), t: T, d: 800, z: .36 + Math.min(.3, n * .012) }); orderHit('big', G.move); orderHit('chain', G.chain); paintHud(); }
  function count(t, n, q) { cur()?.cell?.(t, q.r, q.c); if (t.k === JAR) add('jar'); else if (lucky()) dropShard(t); if (t.k >= 0) { addIn('eat', t.k); if (t.k === 9) top('pandas', ++G.pandas); } if (t.k >= 0) orderHit('eat', n, t.k); }
  function cheer() { const w = { 3: '巴适！', 4: '安逸！', 5: '要得！', 6: '雄起！', 7: '凶得很！' }[Math.min(G.chain, 7)]; if (w) { words.push({ x: C / 2, y: R / 2 - .4, s: w, t: T, d: 950, z: 1.15, big: 1 }); shake = Math.min(8, G.chain); } }
  /* 把一批格子炸掉；t 是延迟 */
  function popAll(cells) {
    return Promise.all(cells.map(q => {
      const t = G.g[q.r][q.c]; if (!t) return; G.g[q.r][q.c] = null; ghosts.push(t); count(t, 1, q); const d = q.t || 0, wind = q.by === 'wind';
      after(d, () => { burst(q.c, q.r, t.k >= 0 ? Art.COLORS[t.k % 8] : t.k === JAR ? '#9a5527' : '#ffd257', wind ? 3 : 7); if (t.k === JAR) Snd.jar(); });
      return tw(t, wind ? { y: q.r - 3.5 - Math.random() * 3, x: q.c + 1.2, rot: 5 + Math.random() * 4, sc: .1 } : { sc: 0, rot: (Math.random() - .5) * .8 }, wind ? 420 : 170, E.in, d).then(() => { ghosts = ghosts.filter(z => z !== t); });
    }));
  }
  async function fire(seeds) {
    G.chain++; const b = Core.blast(G.g, seeds); for (const f of b.fx) addIn('f', f.s);
    for (const f of b.fx) { const d = { row: 520, col: 560, cross: 560, mega: 700, snake: 1250, wind: 1300, bomb: 620, roll: 800, scoop: 900 }[f.s]; fx.push({ ...f, t0: T + f.t, d, path: f.s === 'snake' ? Core.snakePath(f.r) : f.s === 'scoop' && b.hits.filter(h => h.by === 'scoop') }); after(f.t, () => { Snd[f.s](); if (f.s === 'wind' || f.s === 'mega' || f.s === 'bomb') shake = 12; }); }
    const far = Math.max(...b.fx.map(f => f.t + ({ wind: 1150, snake: 1050, roll: 700, scoop: 750 }[f.s] || 380)));
    orderHit('fire', b.fx.length); const sum = b.hits.length;
    const p = popAll(b.hits); after(Math.min(far, 500), () => gain(sum, seeds[0])); await live(Promise.all([p, W(far)])); await fall();
  }

  /* ———— 玩家操作 ———— */
  const act = f => { if (!G || G.over || paused) return; if (G.mode === 'timed' && G.ms <= 0) return; G.idle = T; G.tip = null; G.hand = false; if (G.busy) G.queue = () => act(f); else f(); };
  function trySwap(a, b) {
    if (!G || G.over || paused || cur()?.hand) return; cur()?.tap?.();
    act(() => {
      const x = G.g[a.r][a.c], y = G.g[b.r]?.[b.c]; if (!x || !y || !inside(b.r, b.c)) return; G.sel = null; G.spree = 0;
      if (x.k === JAR || y.k === JAR) { Snd.no(); return toast('坛子挪不动，在旁边消一次就碎'); }
      run1(async () => {
        Snd.swap(); const slide = () => Promise.all([tw(x, { x: b.c, y: b.r }, 130), tw(y, { x: a.c, y: a.r }, 130)]); await live(slide()); Core.swap(G.g, a, b);
        if (x.k === SP || y.k === SP) {
          G.spent = true;
          const f = x.k === SP && y.k === SP && Core.fuse(x.s, y.s);
          if (f && x.s === 'wind' && y.s === 'wind') top('twin', 1);
          if (f) { ghosts.push(y); G.g[a.r][a.c] = null; await live(tw(y, { x: b.c, y: b.r, sc: .4 }, 120)); ghosts = ghosts.filter(z => z !== y); const o = f[0] === 'wind' && [x.s, y.s].find(s => s !== 'wind'); x.s = f[0]; if (o) { const k = Core.kindAt(G.g, b.r, b.c); toast(`全部${Art.pieces[k].n}变成${Art.specials[o].n}！`); await flip(t => { t.k = SP; t.s = o; }, t => t.k === k); G.chain++; } return fire([{ s: f[0], ...b }]); }
          return fire([...(x.k === SP ? [{ s: x.s, ...b }] : []), ...(y.k === SP ? [{ s: y.s, ...a }] : [])]);
        }
        if (Core.groups(G.g, [a, b]).length) { G.moved = [b, a]; G.spent = true; return; }
        Core.swap(G.g, a, b); add('slip'); Snd.no(); await live(Promise.all([tw(x, { x: a.c, y: a.r }, 130), tw(y, { x: b.c, y: b.r }, 130)]));
      });
    });
  }
  const tapSpecial = q => act(() => { const t = G.g[q.r][q.c]; if (t && t.k === SP) run1(() => { G.spent = true; return fire([{ s: t.s, ...q }]); }); });
  function arm(s) {
    if (!G || G.over || paused) return; if (!G.inv[s]) { Snd.no(); return toast(`没有${Art.specials[s].n}了${cur() ? '' : '，完成上面的点单就能得'}`); }
    if (s === 'hot') { G.armed = null; paintProps(); return act(() => { if (!G.inv.hot) return; G.inv.hot--; usedTool(); shout('hot', R / 2); addIn('f', 'hot'); G.hot += CONFIG.hotMoves; G.hotOn = true; Snd.hot(); orderHit('fire', 1); paintProps(); paintHud(true); toast(`雄起！接下来 ${G.hot} 步得分翻倍`); save(); }); }
    G.armed = G.armed === s ? null : s; G.sel = null; G.prev = G.armed ? { r: 3, c: 3 } : null; Snd.tap(); paintProps(); if (G.armed) toast(`${Art.specials[s].n}！点棋盘，${{ row: '消一整行', col: '消一整列', cross: '横竖一起消', wind: '刮光全桌', snake: '走 S 形吃过去', bomb: '炸开 5×5 一大片', roll: '两条斜线全滚掉', scoop: '同一种牌全部捞走', face: '3×3 全变成你点的那张' }[s] || Art.specials[s].t}`); else $('toast').classList.remove('on');
  }
  /* 放技能时把名字喊出来 */
  const shout = (s, r) => words.push({ x: C / 2, y: Math.max(1, Math.min(R - 1, r - .6)), s: Art.specials[s].n + '！', t: T, d: 1300, z: 1.05, big: 1 });
  function useTool(q) { const s = G.armed; G.armed = null; G.prev = null; $('toast').classList.remove('on'); paintProps(); act(() => { if (!G.inv[s]) return; G.inv[s]--; usedTool(); shout(s, q.r); if (s === 'face') addIn('f', 'face'); paintProps(); if (s === 'face') return run1(() => changeFace(q)); run1(() => fire([{ s, ...q }, ...(G.g[q.r][q.c].k === SP ? [{ s: G.g[q.r][q.c].s, ...q }] : [])])); }); }

  async function changeFace(q) {
    const k = Core.kindAt(G.g, q.r, q.c), on = new Set(Core.area('face', q.r, q.c).map(a => G.g[a.r][a.c]).filter(t => t.k !== SP && t.k !== CUB)); Snd.face(); orderHit('fire', 1);
    await flip(t => { t.k = k; }, t => on.has(t)); G.moved = [q];
  }
  const cv = $('cv'), cx = cv.getContext('2d'); if (!cx.roundRect) cx.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); }; // 旧手机没有 roundRect
  let down = null;
  const at = e => { const b = cv.getBoundingClientRect(), c = Math.floor((e.clientX - b.left - PAD) / U), r = Math.floor((e.clientY - b.top - PAD) / U); return inside(r, c) ? { r, c } : null; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.focus({ preventScroll: true }); if (!G || paused) return; if (G.over) { G.fast = true; return; } const q = at(e); G.cur = null; if (!q) return; try { cv.setPointerCapture(e.pointerId); } catch { } if (G.armed) { G.prev = q; down = { tool: 1 }; return; }
    const way = cur()?.hand; if (way) { if (G.busy) return; G.idle = T; G.tip = null; const sp = G.g[q.r][q.c].k === SP; if (way === 'line') { if (sp) return tapSpecial(q); G.path = [q]; down = { line: 1, x: e.clientX, y: e.clientY }; } else down = { ...q, pull: 1, sp, x: e.clientX, y: e.clientY }; Snd.tap(); return; } down = { ...q, x: e.clientX, y: e.clientY }; Snd.tap(); });
  cv.addEventListener('pointermove', e => { if (!G) return; if (G.armed) { const q = at(e); if (q) G.prev = q; return; } if (!down || down.tool) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (down.line) { if (!G.path) return; const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (U * .2))); for (let i = 1; i <= n; i++) lineTo(down.x + dx * i / n, down.y + dy * i / n); down.x = e.clientX; down.y = e.clientY; G.idle = T; return; }
    if (down.pull) { if (!G.pull && Math.max(Math.abs(dx), Math.abs(dy)) < U * .2) return; if (!G.pull) { const row = Math.abs(dx) > Math.abs(dy); G.pull = { row, i: row ? down.r : down.c, off: 0 }; } G.pull.off = (G.pull.row ? dx : dy) / U; G.idle = T; return; }
    if (Math.max(Math.abs(dx), Math.abs(dy)) < U * .42) return; const a = { r: down.r, c: down.c }; down = null; trySwap(a, Math.abs(dx) > Math.abs(dy) ? { r: a.r, c: a.c + Math.sign(dx) } : { r: a.r + Math.sign(dy), c: a.c }); });
  cv.addEventListener('pointerup', e => { const d = down; down = null; if (!d || !G) return; if (d.line) { const p = G.path; G.path = null; if (p && !paused && !G.over) cutLine(p); return; } if (d.pull) { const p = G.pull; if (p && !paused && !G.over && !G.busy) turnLine(p.row, p.i, Math.round(p.off)); else { G.pull = null; if (d.sp) tapSpecial(d); } return; } if (d.tool) { const q = at(e); if (G.armed && q) useTool(q); return; } choose({ r: d.r, c: d.c }); });
  cv.addEventListener('pointercancel', () => { down = null; if (G) { G.path = null; if (!G.busy) G.pull = null; } });
  const usedTool = () => { add('tool'); G.used++; top('spree', ++G.spree); };
  let foxN = 0, foxT = null;
  function choose(q) { if (cur()?.hand) { if (G.g[q.r][q.c]?.k === SP) tapSpecial(q); return; } const s = G.sel, z = G.g[q.r][q.c]; if (z && z.k === 14) { foxN = z === foxT ? foxN + 1 : 1; foxT = z; top('fox', foxN); if (foxN === 10) review(); } else foxN = 0; if (s && Math.abs(s.r - q.r) + Math.abs(s.c - q.c) === 1) return trySwap(s, q); if (G.g[q.r][q.c]?.k === SP) return tapSpecial(q); G.sel = s && s.r === q.r && s.c === q.c ? null : q; G.idle = T; }
  addEventListener('keydown', e => {
    if (!G || $('dlg').open || $('play').hidden) return; const D = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (e.key === 'Escape') { e.preventDefault(); if (G.armed) arm(G.armed); else menu(); return; } if (/^[0-9]$/.test(e.key)) return arm(TOOLS[(+e.key + 9) % 10]);
    if (document.activeElement !== cv) return;
    if (D) { e.preventDefault(); if (!G.cur) { G.cur = { r: 3, c: 3 }; return; } const n = { r: G.cur.r + D[0], c: G.cur.c + D[1] }; if (!inside(n.r, n.c)) return; if (cur()?.hand && !G.armed && e.shiftKey) { if (cur().hand === 'pull' && !G.busy) turnLine(!!D[1], D[1] ? G.cur.r : G.cur.c, D[0] + D[1]); return; } if (G.sel && !G.armed) { trySwap(G.sel, n); G.sel = null; } G.cur = n; if (G.armed) G.prev = n; }
    if ((e.key === 'Enter' || e.key === ' ') && G.cur) { e.preventDefault(); G.armed ? useTool(G.cur) : choose(G.cur); }
  });

  /* ———— 点单：完成目标换道具 ———— */
  function newOrder(not) {
    const s = rnd(['row', 'row', 'col', 'col', 'cross', 'cross', 'snake', 'snake', 'wind', 'bomb', 'bomb', 'roll', 'roll', 'scoop', 'scoop', 'face', 'face', 'hot', 'hot']), hard = { bomb: 1.7, roll: 1.4, scoop: 1.4, face: 1.4, hot: 1, row: 1, col: 1, cross: 1.4, snake: 1.7, wind: 2.4 }[s];
    const t = rnd(['eat', 'eat', 'eat', 'chain', 'make', 'big', 'fire'].filter(x => x === 'eat' || (x !== not?.t && !G.orders.some(o => o.t === x)))), other = G.orders.filter(o => o.t === 'eat').map(o => o.k), ks = G.kinds.filter(k => !other.includes(k));
    if (t === 'eat') return { t, k: rnd(ks), n: Math.round(12 * hard), p: 0, s }; if (t === 'chain') return { t, n: hard > 2 ? 5 : hard > 1 ? 4 : 3, p: 0, s };
    if (t === 'make') return { t, n: hard > 2 ? 4 : hard > 1.3 ? 3 : 2, p: 0, s }; if (t === 'fire') return { t, n: hard > 2 ? 5 : hard > 1.3 ? 3 : 2, p: 0, s }; return { t, n: Math.round(14 * hard), p: 0, s };
  }
  const orderText = o => ({ eat: () => `消 ${o.n} 个${Art.pieces[o.k].n}`, chain: () => `打出 ${o.n} 连消`, make: () => `合成 ${o.n} 张特效牌`, big: () => `一步消掉 ${o.n} 个`, fire: () => `放 ${o.n} 次特效`, })[o.t]();
  function orderHit(t, n, k) {
    if (G.over || cur()) return; let dirty = false;
    G.orders.forEach((o, i) => {
      if (o.t !== t || o.fin || (t === 'eat' && o.k !== k)) return; const was = o.p; o.p = t === 'chain' || t === 'big' ? Math.max(o.p, n) : o.p + n; if (o.p !== was) dirty = true;
      if (o.p >= o.n) { o.p = o.n; o.fin = true; G.done++; add('order'); earn(Meta.COIN.order); const run = G; Snd.order(); G.inv[o.s] = Math.min(CONFIG.invMax, G.inv[o.s] + 1); toast(`点单完成，送${Art.specials[o.s].n}一个`); requestAnimationFrame(() => flyGift(i, o.s)); after(650, () => { if (G !== run) return; G.orders[i] = newOrder(o); paintOrders(); }); }
      else if (t === 'chain' || t === 'big') { if (!o.r) { o.r = true; } }
    }); if (dirty) paintOrders();
  }
  function flyGift(i, s) {
    const a = $('orders').children[i]?.querySelector('.gift')?.getBoundingClientRect(), b = $('p-' + s)?.getBoundingClientRect(); paintProps(); if (!a || !b || calm) return;
    const m = new Image(); m.src = Art.specials[s].icon; m.className = 'fly'; m.style.left = a.left + 'px'; m.style.top = a.top + 'px'; document.body.append(m);
    m.animate([{ transform: 'scale(1)' }, { transform: `translate(${(b.left - a.left) * .4}px,${(b.top - a.top) * .3 - 30}px) scale(2)`, offset: .45 }, { transform: `translate(${b.left - a.left + b.width / 2 - 27}px,${b.top - a.top}px) scale(.9)` }], { duration: 700, easing: 'ease-in-out' }).finished.catch(() => { }).then(() => m.remove());
  }

  /* ———— 界面 ———— */
  const fmt = n => Math.round(n).toLocaleString('zh-CN'); let toastT;
  /* 大数字：万、亿 */
  const big = n => n < 1e5 ? fmt(n) : n < 1e8 ? cut(n / 1e4) + '万' : cut(n / 1e8) + '亿', cut = x => String(Math.floor(x * (x < 100 ? 100 : 1)) / (x < 100 ? 100 : 1));
  function toast(s, ms = 2300) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
  function paintProps() { const m = cur(); $('props').classList.toggle('few', !!m); $('props').innerHTML = TOOLS.filter(s => !m || (m.tools ? m.tools.includes(s) : s !== 'hot')).map(s => `<button class="prop ${G.inv[s] ? '' : 'none'}" id="p-${s}" data-s="${s}" aria-pressed="${G.armed === s}" aria-label="${Art.specials[s].n}，还有 ${G.inv[s]} 个"><img src="${Art.specials[s].icon}" alt=""><b>${G.inv[s]}</b>${Art.specials[s].n}</button>`).join(''); }
  function paintOrders() { requestAnimationFrame(() => { if (G && !look) girl(); }); const m = cur(); $('orders').dataset.m = m ? G.mode : ''; if (m) { $('orders').innerHTML = m.cards(); $('orders').dataset.n = $('orders').children.length; return; } $('orders').dataset.n = 2; $('orders').innerHTML = G.orders.map(o => `<div class="order ${o.fin ? 'done' : ''}"><img src="${o.t === 'eat' ? Art.pieces[o.k].uri : Art.specials[{ chain: 'wind', make: 'cross', big: 'snake', fire: 'row' }[o.t]].uri}" alt=""><div>${orderText(o)}<div class="pg"><i style="width:${o.p / o.n * 100}%"></i></div></div><img class="gift" src="${Art.specials[o.s].icon}" alt="奖励：${Art.specials[o.s].n}" title="奖励：${Art.specials[o.s].n}"></div>`).join(''); }
  let hudKey = '';
  function paintHud(full) {
    const m = cur(); $('bar').classList.toggle('tug', !!(m && G.mode === 'duel')); if (m) {
      const h = m.hud(); hudKey = ''; if ($('bar').children.length !== 1) $('bar').innerHTML = '<div><i></i></div>'; $('lab-main').textContent = h.a[0]; $('val-main').textContent = h.a[1]; $('lab-score').textContent = h.b[0]; $('val-score').textContent = h.b[1];
      if ($('stage').dataset.h !== h.s) $('stage').innerHTML = $('stage').dataset.h = h.s; $('bar').querySelector('i').style.width = h.p * 100 + '%'; $('val-main').parentNode.classList.toggle('low', !!h.low); return;
    } $('lab-score').textContent = '得分'; $('stage').dataset.h = '';
    const timed = G.mode === 'timed'; $('val-score').textContent = big(G.score);
    if (full) { hudKey = ''; $('bar').innerHTML = CONFIG.levels.map(() => '<div><i></i></div>').join(''); $('lab-main').textContent = timed ? '剩余' : '已消'; }
    const fills = $('bar').querySelectorAll('i');
    { const at = plan().at, end = timed ? null : CONFIG.giftAt; fills.forEach((f, i) => { const a = at[i], b = at[i + 1] ?? end; f.style.width = (b ? Math.max(0, Math.min(1, (G.score - a) / (b - a))) : G.score >= a ? 1 : 0) * 100 + '%'; }); const nx = at[G.stage + 1] ?? end; $('stage').innerHTML = `${CONFIG.levels[G.stage].n}<span class="wide"> ×${big(mult())}</span><br>${G.hot ? `雄起还剩 ${G.hot} 步` : nx && nx > G.score ? `<span class="wide">${G.stage < 5 ? '下一级' : '目标'} </span>${big(nx)}` : timed ? '最高难度' : '10 亿达成'}`; }
    if (timed) {
      const s = Math.max(0, Math.ceil(G.ms / 1000)), k = s + '|' + G.stage; if (k === hudKey) return; hudKey = k;
      $('val-main').textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; $('val-main').parentNode.classList.toggle('low', s <= 10);
    } else { $('val-main').parentNode.classList.remove('low'); $('val-main').textContent = fmt(G.tiles); }
  }
  let sceneNow = -1;
  /* 漫画人物站在风景里：手机上从棋盘后面探出头，宽屏站在左边，到新一站时露出全身 */
  const wide = () => matchMedia('(min-width:860px) and (min-aspect-ratio:1/1)').matches;
  let girlNow = -1, look = false;
  function girl() {
    const box = $('girl'), i = G ? G.mode === 'timed' ? 0 : G.station : -1; if (i < 0) { box.hidden = true; return; } const k = bgKey(), q = k ? bgGirl(k) : Art.girls[i], W = innerWidth, H = innerHeight;
    if (q.src !== girlNow) { girlNow = q.src; const old = [...box.children]; box.insertAdjacentHTML('beforeend', `<img src="${q.src}" alt="">`); const n = box.lastElementChild; if (old.length && !calm) { n.style.opacity = 0; n.getBoundingClientRect(); n.style.opacity = 1; } old.forEach(o => o.style.opacity = 0); setTimeout(() => old.forEach(o => o.remove()), 700); }
    let h, x, y, clip = 0; const od = $('orders'), top = (wide() && od.lastElementChild || od).getBoundingClientRect(), b = cv.getBoundingClientRect();
    if (look) { h = Math.min(H * .86, W * .9 * q.h / q.w); x = W / 2 - h * q.w / q.h / 2; y = H - h; }
    else if (wide()) { h = Math.min(H - top.bottom - 14, (b.left - 24) * q.h / q.w, 640); x = Math.max(8, Math.min(top.left + top.width / 2 - h * q.w / q.h / 2, b.left - 14 - h * q.w / q.h)); y = H - h; }
    else { const gap = b.top - top.bottom - 4; if (gap < 40) { box.hidden = true; return; } h = Math.min(gap, 190) / q.chin * .82; x = W * .5 - h * q.w / q.h * q.cx; y = b.top + 4 - Math.min(gap, 190); clip = b.top + 6; }
    box.hidden = false; box.style.height = clip ? clip + 'px' : '100%'; const n = box.lastElementChild; n.style.height = h + 'px'; n.style.transform = `translate(${x}px,${y}px)`;
  }
  function unlook() { look = false; document.body.classList.remove('look'); }
  async function admire() { look = true; document.body.classList.add('look'); girl(); await live(W(2300)); unlook(); girl(); }
  function album(i) {
    const card = k => k > 5 ? `<div class="pic">${Bg.LIST[k - 6].svg(i === undefined)}<img src="${bgGirl(Bg.LIST[k - 6].k).src}" alt=""></div>` : k ? `<div class="pic">${Art.scenes[k - 1].svg(i === undefined)}<img src="${Art.girls[k - 1].src}" alt=""></div>` : `<div class="pic home">${Art.scenes[0].svg(i === undefined)}<div class="table">${Art.hero}</div></div>`, name = k => k > 5 ? Bg.LIST[k - 6].n : k ? Art.scenes[k - 1].n : '一起吃火锅';
    show(i === undefined ? `<h2>漫画册</h2><div class="album">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => `<button data-pic="${k}">${card(k)}<b>${name(k)}</b></button>`).join('')}</div>${foot()}` : `<h2>${name(i)}</h2><div class="poster">${card(i)}</div><div class="two"><button class="btn" data-pic="${(i + 11) % 12}">上一张</button><button class="btn" data-pic="${(i + 1) % 12}">下一张</button></div><button class="btn" data-a="album">回画册</button>`);
  }
  /* 背景：auto 时首页跟着当前季节，玩的时候还是各处风景；挑了一幅就到处都用它 */
  const bgKey = () => Bg.LIST.some(q => q.k === store.bg) ? store.bg : G ? '' : Bg.bySeason(new Date().getMonth()), bgOf = k => Bg.LIST.find(q => q.k === k);
  const bgGirl = k => ({ spring: Art.girls[0], summer: Art.girls[2], autumn: Art.girls[1], winter: Art.girls.coat, night: Art.girls.coat, gold: Art.girls[3] })[k];
  const air = Bg.engine({ back: $('sky'), front: $('fall'), still: calm, quiet: () => paused || mini.paused || G?.over || cur()?.quiet, snd: k => { Snd.amb(k); if (k === 'summer') { document.body.classList.add('chirp'); setTimeout(() => document.body.classList.remove('chirp'), 3400); } } });
  function bgPage(msg = '') {
    if (G && !G.over) pause(true); const y = $('dlg').open && $('dlgbody').querySelector('.bgs') ? $('dlg').scrollTop : 0, on = bgOf(store.bg) ? store.bg : 'auto', now = bgOf(Bg.bySeason(new Date().getMonth()));
    show(`<h2>换背景</h2><p class="mid-t" role="status">${msg || '川西四季，再加星空和日照金山，都能随便换。每处背景都有自己的曲子。'}</p><div class="bgs">${[{ k: 'auto', n: '自动', d: `首页跟着季节走，现在是${now.n.slice(0, 1)}天；玩的时候逛五处风景`, svg: Art.scenes[1].svg }, ...Bg.LIST].map(q => `<button data-bg="${q.k}" aria-pressed="${q.k === on}"><i>${q.svg(true)}</i><b>${q.n}</b><small>${q.k === on ? '使用中' : q.d}</small>${q.k === 'auto' ? '' : `<small class="tune">配乐《${Music.SONGS[q.k].n}》</small>`}</button>`).join('')}</div>${foot()}`); $('dlg').scrollTop = y;
  }
  function pickBg(k) { store.bg = k; save(); Snd.make(); scene(G ? G.mode === 'timed' ? 0 : G.station : 0); girlNow = -1; if (G) girl(); bgPage(k === 'auto' ? '换回自动了' : `换成了${bgOf(k).n}，配乐《${Music.SONGS[k].n}》`); Snd.music(true, .8); if (k !== 'auto') Snd.amb(k); }
  function scene(i) { const k = bgKey(); air.set(k); Snd.scene(k || Art.scenes[i].k); i = k || i; if (i === sceneNow) return; sceneNow = i; if (!k) setTimeout(() => { new Image().src = `img/bg-${Art.scenes[(i + 1) % 5].k}.webp`; }, 3000); const box = $('scene'), old = [...box.children]; box.insertAdjacentHTML('beforeend', k ? bgOf(k).svg() : Art.scenes[i].svg()); const n = box.lastElementChild; if (old.length && !calm) { n.style.opacity = 0; n.getBoundingClientRect(); n.style.opacity = 1; } setTimeout(() => old.forEach(o => o.remove()), 1300); }
  function home() {
    save(); mini.leave(); tok++; G = null; unlook(); girl(); pause(false); $('play').hidden = true; $('home').hidden = false; scene(0); Snd.music(true, .8); $('best-timed').textContent = store.best ? `最高 ${fmt(store.best)} 分` : '还没有纪录';
    const s = store.endless[store.set]; $('best-endless').textContent = s ? `接着耍，${big(s.score)}分` : '从宽窄巷子出发';
    document.querySelectorAll('#sets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === store.set)); toggles(); $('open-gift').hidden = !store.gift; { const lv = [...Array(60).keys()].find(i => !store.map[i]), t = nextTea(); $('open-map').innerHTML = `<img src="${Art.star}" alt=""><b>闯关</b><small>${lv === undefined ? '全部过关' : `第 ${lv + 1} 关`}</small>`; $('open-tea').innerHTML = `<img src="${Art.pieces[3].head}" alt=""><b>茶馆</b><small>${t ? `${Art.TEA.indexOf(t)} / 12` : '修好了'}</small>`; $('open-tea').classList.toggle('dot', !!t && stars() >= t.cost); $('open-modes').innerHTML = `<img src="${Art.boss[0]}" alt=""><b>玩法</b><small>共 12 种</small>`; $('open-mini').innerHTML = `<img src="${Art.pieces[8].head}" alt=""><b>小游戏</b><small>共 5 种</small>`; } const can = store.sign.last !== today(); $('open-sign').innerHTML = `签到<small>${can ? '可以领' : '已领'}</small>`; $('open-sign').classList.toggle('dot', can); $('open-ach').innerHTML = `成就<small>${gotN()} / ${Meta.LIST.length}</small>`; $('open-shop').innerHTML = `小卖部<small>${fmt(store.coin)} 文</small>`; $('open-shard').innerHTML = `碎片<small>${fmt(store.shard)} 片</small>`; $('open-shard').classList.toggle('dot', canCraft()); $('open-help').innerHTML = '怎么玩<small>看规则</small>';
  }
  const toggles = () => document.querySelectorAll('[data-tog]').forEach(b => { const k = b.dataset.tog; b.textContent = `${k === 'sound' ? '音效' : '音乐'}：${store[k] ? '开' : '关'}`; b.setAttribute('aria-pressed', store[k]); Snd.on[k] = store[k]; Snd.apply(); });
  function pause(v) { paused = v; if (v && G) { G.path = null; if (!G.busy) G.pull = null; down = null; } if (G) Snd.music(!v && !cur()?.quiet, G.mode === 'timed' ? 1.1 + G.stage * .09 : .8); }
  const show = html => { $('dlgbody').innerHTML = html; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; if (popping) raise(); toggles(); };
  function menu() { if (!G || G.over || $('dlg').open) return; pause(true); save(); show(`<h2>${cur()?.n || '歇口气'}</h2>${cur() ? `<p>${cur().d}${cur().more || ''}</p>` : ''}<button class="btn pri" data-a="resume" autofocus>接着耍</button><div class="two"><button class="btn" data-tog="sound"></button><button class="btn" data-tog="music"></button></div><div class="two"><button class="btn" data-a="ach">成就</button><button class="btn" data-a="${G.mode === 'endless' ? 'shop' : 'help'}">${G.mode === 'endless' ? '小卖部' : '怎么玩'}</button></div><div class="two"><button class="btn" data-a="shard">碎片（${fmt(store.shard)} 片）</button><button class="btn" data-a="bg">换背景</button></div><div class="two"><button class="btn" data-a="again">重开一局</button><button class="btn" data-a="home">回首页</button></div><p class="mid-t">${G.mode === 'endless' ? '进度已保存在这台设备上，回首页也不会丢。' : '回首页会放弃这一局。'}</p>`); }
  function help() {
    const P = { row: [1, 1, 1, 1], col: [[1], [1], [1], [1]], cross: [[1, 1, 1], [1, 0, 0], [1, 0, 0]], snake: [[1, 1], [1, 1]], wind: [1, 1, 1, 1, 1] }, tx = { row: '横着连 4 个，消一整行', col: '竖着连 4 个，消一整列', cross: '拐角或丁字，横竖一起消', snake: '四个拼成方块，蛇走 S 形路线，吃掉约 20 个', wind: '一条线连 5 个，刮光全桌' };
    if (G) pause(true);
    show(`<h2>怎么玩</h2><p>滑动交换相邻的牌，3 个连成线就消掉。下面这些形状会留下一张特效牌，点它或滑动它就触发，两张特效牌对撞更厉害：</p><ul class="rules">${['row', 'col', 'cross', 'snake', 'wind'].map(s => { const a = Array.isArray(P[s][0]) ? P[s] : [P[s]]; return `<li><span class="pat" style="grid-template-columns:repeat(${a[0].length},11px)">${a.flat().map(v => `<i style="background:${v ? '#ea3a1f' : 'transparent'}"></i>`).join('')}</span><span class="arrow"></span><img src="${Art.specials[s].uri}" alt=""><span><b>${Art.specials[s].n}</b>${tx[s]}</span></li>`; }).join('')}</ul><p>棋盘上方有两张点单，完成就送右边画的道具。道具放在下方，点一下再点棋盘就能用。</p><p>道具一共十种，除了上面五种，还有：</p><ul class="rules tools">${TOOLS.slice(5).map(s => `<li><img src="${Art.specials[s].uri}" alt=""><span><b>${Art.specials[s].n}</b>${Art.specials[s].t}</span></li>`).join('')}</ul><p>分数够了就升一级难度，每升一级送一个道具，限时模式还能翻一次神秘茶碗。越往上牌的种类越多，还会冒出挡路的泡菜坛，得分倍数也跟着涨：</p><table><tr><th>难度</th><th>限时</th><th>无尽</th></tr>${CONFIG.levels.map((q, i) => `<tr><td>${q.n}</td><td>${big(CONFIG.timed.at[i])} 分</td><td>${big(CONFIG.endless.at[i])} 分</td></tr>`).join('')}</table><h3>小游戏</h3><p>首页点“小游戏”，有莫纠结、猜拳、连连看、叠叠牌、翻翻牌。猜拳是两个人用一部手机，轮流悄悄选，最后一起亮。莫纠结是转盘，拿不定主意时帮你们选，选项能自己改。这两个每耍一次，算一次掉碎片的机会。其他三个过关拿星星和铜钱，每消一张牌也有 ${fmt(1 / Meta.SHARD.rate)} 分之一的机会掉碎片，每天第一次消牌必掉一片。</p><h3>串个锤子</h3><p>按住火锅瞄准，松手射竹签，把串到的食材正着或倒着放进盘子，三个挨着就消。铜钱和碎片跟消消乐共用，详细规则在它首页的“玩法”里。</p><button class="btn pri" data-a="resume" autofocus>晓得了</button>`);
  }
  async function finish() {
    if (G.over) return; G.busy = true; G.armed = null; G.sel = null; G.queue = null; paintProps();
    try {
      for (let n = 0; n < 6; n++) { const s = []; G.g.forEach((q, r) => q.forEach((t, c) => t.k === SP && s.push({ s: t.s, r, c, t: s.length * 160 }))); if (!s.length) break; if (!n) toast('时间到，剩下的特效牌一起上！'); G.over = true; G.chain = 0; await fire(s); await settle(); }
      /* 收尾爆出来的分过了线也算冲到 */
      for (const top1 = levelOf(G.score); G.stage < top1;) { G.stage++; (G.bowls ||= []).push(CONFIG.levels[G.stage].n); earn(Meta.COIN.level); top('lvT', G.stage); } paintHud(true);
      G.over = true; await bowls(); await live(W(350));
    } catch (e) { if (e !== STOP) throw e; return; }
    const pay = Math.min(Meta.COIN.cap, Math.floor(G.score / Meta.COIN.per)) ; earn(pay); add('timed'); top('best', G.score); if (!G.used) top('clean', G.score); if (G.score < 1000) top('mild', 1); review();
    Snd.end(); Snd.music(true, .8); const old = store.best, rec = G.score > old; if (rec) store.best = G.score; save(); const n = G.stage + 1;
    show(`<h2>冲到${CONFIG.levels[G.stage].n}</h2><div class="rate" role="img" aria-label="${n} 个辣椒，满分 6 个">${[0, 1, 2, 3, 4, 5].map(i => `<img class="${i < n ? '' : 'off'}" src="${Art.chiliIcon}" alt="">`).join('')}</div><div class="score">${fmt(G.score)}</div><p class="mid-t">${rec ? (old ? `新纪录，比上次最高多 ${fmt(G.score - old)} 分` : '第一个纪录，记下了') : `最高 ${fmt(old)} 分，还差 ${fmt(old - G.score)} 分`}</p><dl class="stats"><div><dt>消掉的牌</dt><dd>${fmt(G.tiles)}</dd></div><div><dt>最长连消</dt><dd>${G.best}</dd></div><div><dt>完成点单</dt><dd>${G.done}</dd></div></dl><p class="purse">${coinTag('+' + fmt(G.earned))}</p>${G.loot.length ? `<div class="mini">掉落碎片：${G.loot.map(k => `<img src="${Art.shards[k]}" alt="${Art.pieces[k].n}碎片">`).join('')}</div>` : ''}${G.news.length ? `<p class="news">本局新成就：${G.news.join('、')}</p>` : ''}<button class="btn pri" data-a="again!" autofocus>再来一局</button><button class="btn" data-a="home">回首页</button>`);
  }
  /* 无尽 10 亿分的礼物 */
  function giftBox() { if (G) pause(true); show(`<h2>${G ? '10 亿分，达成！' : '礼物'}</h2><button class="gift-box" data-a="open" aria-label="打开礼物" autofocus>${Art.gift}</button><p class="gift-msg" role="status">点一下，打开礼物</p>`); }
  function openGift(b) {
    if (b.classList.contains('open')) return; b.classList.add('open'); if (store.gift) { top('gift', 1); setTimeout(review, 1800); } Snd.gift(); const m = $('dlgbody').querySelector('.gift-msg'); m.textContent = CONFIG.giftText; m.insertAdjacentHTML('afterend', `<button class="btn pri" data-a="resume">${G ? '收下，接着耍' : '收下'}</button>`);
    if (!calm) for (let i = 0; i < 26; i++) { const h = document.createElement('i'); h.className = 'petal'; h.style.background = rnd(['#ea3a1f', '#ff8fb0', '#ffcf4d']); b.append(h); const a = Math.random() * 6.3, v = 110 + Math.random() * 130; h.animate([{ transform: 'translate(0,0) rotate(45deg)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 60}px) rotate(${200 + a * 90}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * v * 1.2}px,${Math.sin(a) * v + 60}px) rotate(500deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'ease-out' }).finished.catch(() => { }).then(() => h.remove()); }
  }
  /* ———— 奖励：统计、铜钱、成就、签到、小卖部 ———— */
  const fresh = !store.st; store.st ||= {};
  const add = (k, n = 1) => { store.st[k] = (store.st[k] || 0) + n; }, top = (k, v) => { if (v > (store.st[k] || 0)) store.st[k] = v; }, addIn = (o, k) => { const q = store.st[o] ||= {}; q[k] = (q[k] || 0) + 1; };
  const earn = n => { store.coin += n; add('earned', n); if (G) G.earned = (G.earned || 0) + n; }, gotN = () => Meta.LIST.filter(a => store.got[a[0]]).length, skin = () => Meta.SKINS.find(k => k.id === store.skin) || Meta.SKINS[0];
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, coinTag = n => `<span class="coin"><img src="${Art.coin}" alt="铜钱">${typeof n === 'number' ? fmt(n) : n}</span>`;
  const icon = k => k === 'gift' ? Art.giftIcon : k === 'shard' ? Art.shard : k === 'coin' ? Art.coin : k === 'jar' ? Art.jar.uri : typeof k === 'number' ? Art.pieces[k].head : Art.specials[k].icon;
  const s0 = store.st;
  function backfill() { // 老玩家：把旧存档的成绩折算进统计
    if (s0.earned === undefined) s0.earned = store.coin; if (s0.shards === undefined) s0.shards = store.shard + store.won.reduce((a, w) => a + (w.n || Meta.SHARD.old[w.k] || 0), 0); if (s0.craft === undefined) s0.craft = store.won.length;
    /* 以前换礼物的券：没收到的退成碎片，收到的清掉 */
    const gone = store.won.filter(w => w.k !== 'cash'); if (gone.length) { const n = gone.reduce((a, w) => a + (w.got ? 0 : Meta.SHARD.old[w.k] || 0), 0); store.shard += n; store.back = (store.back || 0) + n; store.won = store.won.filter(w => w.k === 'cash'); save(); }
    if (!fresh) return; const runs = Object.values(store.endless); top('best', store.best); top('chain', store.chain); if (store.best) { top('timed', 1); top('lvT', CONFIG.timed.at.filter(a => store.best >= a).length - 1); }
    for (const q of runs) { add('tiles', q.tiles); add('order', q.done); top('top', q.score); top('lvE', CONFIG.endless.at.filter(a => q.score >= a).length - 1); }
  }
  /* 对一遍成就，新达成的发铜钱、弹奖牌 */
  function review() {
    const s = store.st; if (G) {
      if (G.mode === 'endless') top('top', G.score); if (G.move) { const h = new Date().getHours(); if (h < 4) top('night', 1); if (h === 5 || h === 6) top('dawn', 1); if (new Date().getMonth() === 4 && new Date().getDate() === 20) top('d520', 1); if (!cur()) top('spec', G.g.flat().filter(t => t && t.k === SP).length); }
      const d = String(G.score); if (d.includes('666')) top('n666', 1); if (d.includes('8888')) top('n888', 1); if (!cur()) top('jars', G.g.flat().filter(t => t && t.k === JAR).length); if (TOOLS.every(k => G.inv[k] >= CONFIG.invMax)) top('full', 1);
    }
    top('skins', store.own.length); const won = [];
    for (let again = true; again;) { again = false; for (const a of Meta.LIST) if (!store.got[a[0]] && Meta.value(a, s, store.got) >= a[6]) { store.got[a[0]] = Date.now(); earn(Meta.TIERS[a[3]].coin); won.push(a); again = true; } for (const k of Meta.SKINS) if (k.need && gotN() >= k.need && !store.own.includes(k.id)) { store.own.push(k.id); top('skins', store.own.length); won.push(k); again = true; } }
    if (!won.length) return; if (G) G.news.push(...won.filter(a => a[0]).map(a => a[1]));
    save(); if (won.length > 4) queue.push({ c: '#f2b51f', img: icon('cross'), h: `一口气拿下 ${won.filter(a => a[0]).length} 个成就`, p: '铜钱已经到账，去成就页看看' });
    else for (const a of won) queue.push(a[0] ? { c: Meta.TIERS[a[3]].c, img: icon(a[4]), h: a[1], p: `${a[7] ? '隐藏成就' : Meta.TIERS[a[3]].n + '成就'}：${a[2]}`, coin: Meta.TIERS[a[3]].coin } : { c: a.back, img: Art.skinned(9, a).uri, h: `新牌面：${a.n}`, p: '去小卖部换上' });
    if (!popping) pop();
  }
  const queue = []; let popping = false;
  function pop() {
    const q = queue.shift(), m = $('medal'); if (!q) { popping = false; m.classList.remove('on'); try { m.hidePopover(); } catch { } return; } popping = true;
    m.innerHTML = `<span class="md" style="--c:${q.c}"><img src="${q.img}" alt=""></span><span><b>${q.h}</b>${q.p}${q.coin ? '　' + coinTag('+' + q.coin) : ''}</span>`; raise(); Snd.make(); setTimeout(pop, 2600);
  }
  /* 弹条放到最上层；对局中挪到点单的位置，不挡时间和分数 */
  function raise() {
    const m = $('medal'), o = G && !$('dlg').open && $('orders').getBoundingClientRect(), wide = o && o.width < 300; m.style.cssText = o ? `top:${wide ? $('orders').lastElementChild.getBoundingClientRect().bottom + 14 : o.top}px;${wide ? `left:${o.left}px;right:auto;width:${o.width}px;max-width:none` : ''}` : '';
    if (!m.showPopover) { m.classList.add('on'); return; } // 旧手机没有 popover
    try { m.hidePopover(); } catch { } try { m.showPopover(); } catch { }
  }
  const shut = () => { if (mini.on) return mini.resume(); $('dlg').close(); if (G) pause(false); else home(); }, foot = () => `<button class="btn pri" data-a="${G && G.over ? 'home' : 'resume'}">${G || mini.on ? '接着耍' : '好'}</button>`;
  /* 道具进背包；正在玩无尽就直接上手 */
  function give(k, n) { if (G && G.mode === 'endless') { const m = Math.min(n, CONFIG.invMax - G.inv[k]); G.inv[k] += m; n -= m; paintProps(); } if (n) store.bag[k] = (store.bag[k] || 0) + n; }
  function loadBag() { if (G.mode !== 'endless') return; for (const k of TOOLS) { const m = Math.min(store.bag[k] || 0, CONFIG.invMax - G.inv[k]); if (m > 0) { G.inv[k] += m; store.bag[k] -= m; } } }
  const prize = (q, j = '<br>') => [q.coin ? `${fmt(q.coin)} 文` : '', q.tool ? `${Art.specials[q.tool].n}×${q.q}` : '', q.shard ? `碎片×${q.shard}` : ''].filter(Boolean).join(j);
  function signPage(msg = '') {
    const can = store.sign.last !== today(), n = store.sign.n, base = n - n % 7 - (!can && n % 7 === 0 ? 7 : 0);
    show(`<h2>每日签到</h2><p class="mid-t">已累计签到 ${n} 天。断了也不清零，哪天来都接着算。</p>${msg ? `<p class="mid-t signed" role="status">${msg}</p>` : ''}<div class="sign">${Meta.SIGN.map((q, i) => { const d = base + i; return `<div class="${d < n ? 'got' : d === n && can ? 'now' : ''}">第 ${d + 1} 天<br>${q.coin ? `<img src="${Art.coin}" alt="">` : ''}${q.tool ? `<img src="${Art.specials[q.tool].icon}" alt="">` : ''}${q.shard ? `<img src="${Art.shard}" alt="">` : ''}<br>${d < n ? '已领' : prize(q)}</div>`; }).join('')}</div>${can ? '<button class="btn pri" data-a="claim" autofocus>领今天的</button>' : '<p class="mid-t">今天的领过了，明天再来。</p>' + foot()}`);
  }
  function claim() { if (store.sign.last === today()) return; const q = Meta.SIGN[store.sign.n % 7]; store.sign.n++; store.sign.last = today(); top('sign', store.sign.n); if (q.coin) earn(q.coin); if (q.tool) give(q.tool, q.q);
    if (q.shard) { const k = Math.floor(Math.random() * 16); store.shard += q.shard; add('shards', q.shard); store.from[k] = (store.from[k] || 0) + q.shard; store.log.unshift({ k, t: Date.now(), m: 'sign' }); store.log.length = Math.min(store.log.length, 200); Snd.gift(); if (G) paintHud(true); } else Snd.order();
    save(); signPage(q.shard ? `满 7 天！到手：${prize(q, '、')}` : ''); review(); }
  function achPage(t) {
    if (t === undefined) { add('look'); setTimeout(review, 300); }
    const L = i => Meta.LIST.filter(a => i === 5 ? a[7] : !a[7] && a[3] === i), has = a => store.got[a[0]]; if (t === undefined) t = Math.max(0, [0, 1, 2, 3, 4].findIndex(i => L(i).some(a => !has(a))));
    show(`<h2>成就 ${gotN()} / ${Meta.LIST.length}</h2><div class="tabs">${[...Meta.TIERS.map(q => q.n), '隐藏'].map((n, i) => `<button data-tier="${i}" aria-pressed="${i === t}">${n}<small>${L(i).filter(has).length}/${L(i).length}</small></button>`).join('')}</div><ul class="ach">${L(t).map(a => {
      const q = Meta.TIERS[a[3]], ok = has(a), hide = a[7] && !ok, v = Math.min(a[6], Meta.value(a, store.st, store.got));
      return `<li class="${ok ? '' : 'off'}"><span class="md" style="--c:${q.c}">${hide ? '?' : `<img src="${icon(a[4])}" alt="">`}</span><div><b>${hide ? '？？？' : a[1]}</b>${hide ? `${q.n}级，自己去碰` : a[2]}${ok || hide || a[6] === 1 ? '' : `<div class="pg2"><i style="width:${v / a[6] * 100}%"></i></div>${big(v)} / ${big(a[6])}`}</div>${ok ? '<span class="done">已得</span>' : coinTag('+' + q.coin)}</li>`; }).join('')}</ul>${foot()}`);
  }
  function shopPage(msg = '') {
    const y = $('dlg').open && $('dlgbody').querySelector('.goods') ? $('dlg').scrollTop : 0;
    show(`<h2>小卖部</h2><p class="purse">${coinTag(store.coin)}</p><p class="mid-t" role="status">${msg || '完成点单、升级、到新风景、打限时、签到和拿成就都能得铜钱。'}</p><h3>道具</h3><p>${G ? '买了马上能用，满 9 个就先放进背包。' : '买的道具先进背包，下次开无尽模式自动带上。限时、闯关和其他玩法不能带，保证每局公平。'}</p><div class="goods">${TOOLS.map(k => `<button data-buy="${k}" class="${store.coin < Meta.PRICE[k] ? 'poor' : ''}"><img src="${Art.specials[k].icon}" alt="">${Art.specials[k].n}（有 ${(store.bag[k] || 0) + (G ? G.inv[k] : 0)}）${coinTag(Meta.PRICE[k])}</button>`).join('')}</div><h3>牌面</h3><div class="goods">${Meta.SKINS.map(k => { const own = store.own.includes(k.id), on = k.id === skin().id; return `<button data-skin="${k.id}" aria-pressed="${on}" class="${!own && (k.need || store.coin < k.cost) ? 'poor' : ''}"><span class="sw ${k.fx || ''}" style="background:${k.felt[0]};border-color:${k.frame[0]}"><img src="${Art.skinned(9, k).uri}" alt=""><img src="${Art.skinned(0, k).uri}" alt=""></span>${k.n}${on ? '<span>使用中</span>' : own ? '<span>换上</span>' : k.need ? `<span>拿 ${k.need} 个成就</span>` : coinTag(k.cost)}</button>`; }).join('')}</div>${foot()}`); $('dlg').scrollTop = y;
  }
  /* ———— 碎片：一片换一元，留一张兑换券 ———— */
  const canCraft = () => store.shard >= Meta.SHARD.cash[0];
  /* 每天第一次消牌必掉一片，之后按几率；只认更晚的日子，改手机日期往回调没用 */
  const dayNo = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); }, owed = () => dayNo() > (store.gemDay || 0);
  function lucky() { if (owed()) { store.gemDay = dayNo(); return true; } return Math.random() < Meta.SHARD.rate; }
  function dropShard(t) {
    const k = t.k >= 0 ? t.k : rnd(G.kinds), n = G.lucky++; store.shard++; add('shards'); top('shardMove', G.lucky); if (k === 9) top('pshard', 1);
    store.from[k] = (store.from[k] || 0) + 1; store.log.unshift({ k, t: Date.now(), m: G.mode }); store.log.length = Math.min(store.log.length, 200); G.loot.push(k); top('lootMax', G.loot.length); save();
    fx.push({ s: 'shard', k, r: t.y || 0, c: t.x || 0, t0: T + n * 260, d: 2100, n }); after(n * 260, () => { burst(t.x || 0, t.y || 0, Art.COLORS[k % 8], 30); shake = 7; Snd.gift(); }); after(n * 260 + 1950, () => flyShard(k, n));
  }
  /* 特效结束后，碎片飞进右上角的收集处 */
  const lootSpot = n => ({ x: C / 2 + (n % 3 === 0 ? 0 : n % 3 === 1 ? -1.9 : 1.9), y: R / 2 - .3 });
  function flyShard(k, n) {
    const a = $('cv').getBoundingClientRect(), b = $('shards').getBoundingClientRect(), z = U * 2, q = lootSpot(n), done = () => { paintLoot(); $('shards').classList.remove('hit'); void $('shards').offsetWidth; $('shards').classList.add('hit'); Snd.make(); };
    if (calm || !b.width) return done(); const m = new Image(); m.src = Art.shards[k]; m.className = 'fly'; m.style.cssText = `width:${z}px;height:${z}px;left:${a.left + PAD + q.x * U - z / 2}px;top:${a.top + PAD + q.y * U - z / 2}px`; document.body.append(m);
    m.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - PAD - q.x * U}px,${b.top + b.height / 2 - a.top - PAD - q.y * U}px) scale(${32 / z}) rotate(360deg)` }], { duration: 560, easing: 'cubic-bezier(.5,-.2,.8,.6)' }).finished.catch(() => { }).then(() => { m.remove(); done(); });
  }
  function paintLoot() { $('shards').firstElementChild.src = Art.shard; $('shards').lastElementChild.textContent = store.shard; $('shards').setAttribute('aria-label', `有 ${store.shard} 片碎片，查看掉落记录`); }
  const tally = a => Object.entries(a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})).sort((x, y) => y[1] - x[1]), chip = (k, n) => `<div class="${n ? '' : 'no'}"><img src="${Art.shards[k]}" alt="">${Art.pieces[k].n}<br>${n ? n + ' 片' : '还没掉过'}</div>`;
  function dropPage() {
    if (G && !G.over) pause(true); const when = v => { const d = new Date(v), z = x => String(x).padStart(2, '0'); return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${z(d.getHours())}:${z(d.getMinutes())}`; }, known = Object.values(store.from).reduce((a, b) => a + b, 0), lost = (store.st.shards || 0) - known;
    show(`<h2>碎片掉落记录</h2>${G ? `<h3>这一局掉了 ${G.loot.length} 片</h3>${G.loot.length ? `<div class="drops">${tally(G.loot).map(q => chip(...q)).join('')}</div>` : `<p>还没掉。每消一张牌，有 ${fmt(1 / Meta.SHARD.rate)} 分之一的机会。</p>`}` : ''}<h3>一共掉过 ${store.st.shards || 0} 片，手上还有 ${store.shard} 片</h3><p>从哪种牌里掉出来，就是哪种碎片。不管哪种，一片都换 1 元。</p><div class="drops">${Art.pieces.map((_, k) => chip(k, store.from[k] || 0)).join('')}</div>${lost > 0 ? `<p>另有 ${lost} 片是更新前掉的，没有记下来源。</p>` : ''}${store.log.length ? `<h3>最近掉落</h3><ul class="log">${store.log.slice(0, 30).map(q => `<li><img src="${Art.shards[q.k]}" alt=""><span>${Art.pieces[q.k].n}碎片</span><span>${q.m === 'timed' ? '限时' : q.m === 'sign' ? '签到' : q.m === 'mini' ? '小游戏' : q.m === 'chui' ? '串个锤子' : q.m === 'rps' ? '猜拳' : q.m === 'choose' ? '莫纠结' : M[q.m]?.n || '无尽'}，${when(q.t)}</span></li>`).join('')}</ul>` : ''}<button class="btn" data-a="shard">去换钱</button>${foot()}`);
  }
  function shardPage(msg = '') {
    const y = $('dlg').open && $('dlgbody').querySelector('.shard') ? $('dlg').scrollTop : 0, q = Meta.SHARD, sum = f => store.won.filter(f).reduce((a, w) => a + w.n, 0), wait = sum(w => !w.got);
    const tip = msg || (store.back ? `以前没领的礼物券退成了 ${store.back} 片碎片，现在可以换钱。` : canCraft() ? '选一个数，换成兑换券。' : `满 ${q.cash[0]} 片就能换，还差 ${q.cash[0] - store.shard} 片。`);
    show(`<h2>碎片换钱</h2><div class="shard"><img src="${Art.shard}" alt=""><div><b>${fmt(store.shard)} 片 = ${fmt(store.shard)} 元</b>1 片碎片换 1 元人民币，${q.cash[0]} 元起兑。每消一张牌，有 ${fmt(1 / q.rate)} 分之一的机会掉一片；每天第一次消牌必掉一片${owed() ? '，<b class="owed">今天的还没拿</b>' : '，今天的已经拿了'}</div></div><p class="mid-t" role="status">${tip}</p><div class="goods cash">${q.cash.map(n => `<button data-cash="${n}" class="${store.shard >= n ? '' : 'poor'}"><img src="${Art.cash(n)}" alt=""><b>${fmt(n)} 元</b><span>${fmt(Math.min(store.shard, n))} / ${fmt(n)} 片</span></button>`).join('')}</div>${store.won.length ? `<h3>我的兑换券</h3><p>${wait ? `还有 ${fmt(wait)} 元没收到。截图发给送你这个游戏的人，找对方领。` : `一共收到 ${fmt(sum(w => w.got))} 元，都领完了。`}</p>${store.won.map((w, i) => `<div class="ticket ${w.got ? 'used' : ''}"><img src="${Art.cash(w.n)}" alt=""><div><b>${fmt(w.n)} 元</b>${w.d}<br>券号 ${w.id}</div>${w.got ? '<span>已收到</span>' : `<button data-got="${i}">收到了</button>`}</div>`).reverse().join('')}` : ''}<button class="btn" data-a="drops">查看掉落记录</button>${foot()}`); $('dlg').scrollTop = y;
  }
  function cashOut(b) {
    const k = b.dataset.cash, n = +k; if (store.shard < n) { Snd.no(); return shardPage(`换 ${fmt(n)} 元还差 ${fmt(n - store.shard)} 片。`); }
    if (!b.dataset.sure) { shardPage(`再点一次，用 ${fmt(n)} 片换 ${fmt(n)} 元。`); const x = $('dlgbody').querySelector(`[data-cash="${k}"]`); x.dataset.sure = 1; x.lastElementChild.textContent = '确定换？'; x.focus(); return; }
    store.shard -= n; store.back = 0; add('craft'); add('cash', n); setTimeout(review, 900); store.won.push({ k: 'cash', n, d: today(), id: Array.from({ length: 6 }, () => rnd('ABCDEFGHJKLMNPQRSTUVWXYZ23456789')).join(''), got: false }); save(); Snd.gift(); shardPage(`换好了，${fmt(n)} 元！兑换券在下面。`); $('dlgbody').querySelector('.ticket').scrollIntoView({ block: 'center' });
  }
  function received(b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '确定？'; return; } store.won[b.dataset.got].got = true; save(); Snd.make(); shardPage(); }
  function buy(k) { const p = Meta.PRICE[k]; if (store.coin < p) { Snd.no(); return shopPage(`还差 ${fmt(p - store.coin)} 文`); } store.coin -= p; add('buy'); if (store.coin < 10) top('broke', 1); give(k, 1); Snd.make(); save(); shopPage(`买到${Art.specials[k].n}一个`); review(); }
  function pickSkin(id) {
    const k = Meta.SKINS.find(q => q.id === id); if (!store.own.includes(id)) { if (k.need) { Snd.no(); return shopPage(`${k.n}要拿 ${k.need} 个成就，现在有 ${gotN()} 个`); } if (store.coin < k.cost) { Snd.no(); return shopPage(`还差 ${fmt(k.cost - store.coin)} 文`); } store.coin -= k.cost; store.own.push(id); add('buy'); if (store.coin < 10) top('broke', 1); }
    store.skin = id; dress(); if (G) paintOrders(); Snd.make(); save(); shopPage(`换上了${k.n}`); review();
  }
  $('dlg').addEventListener('cancel', e => { e.preventDefault(); if (mini.over || G?.over || G?.asking) return; shut(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; Snd.init(); const a = b.dataset.a;
    if (b.dataset.tog) { store[b.dataset.tog] = !store[b.dataset.tog]; toggles(); save(); Snd.tap(); return; }
    if (b.dataset.s) return arm(b.dataset.s); if (b.dataset.set) { store.set = b.dataset.set; Snd.tap(); return home(); }
    if (b.dataset.ask) { const f = G?.asking; if (!f || e.detail && lastDown < dealt) return; G.asking = null; if (!b.dataset.keep) { $('dlg').close(); pause(false); } Snd.make(); return f(+b.dataset.ask); }
    if (b.id === 'pause') return menu(); if (a === 'bg') { Snd.tap(); return bgPage(); } if (b.dataset.bg) return pickBg(b.dataset.bg); if (a === 'album') { Snd.tap(); return album(); } if (b.dataset.pic) { Snd.tap(); return album(+b.dataset.pic); } if (a === 'notes') { Snd.tap(); return notePage(); } if (a === 'open') return openGift(b); if (b.id === 'open-gift') return giftBox(); if (b.id === 'open-help' || a === 'help') { Snd.tap(); return help(); }
    if (b.id === 'go-timed') start('timed'); if (b.id === 'go-endless') start('endless');
    if (a === 'resume') return shut(); if (a === 'sign') return signPage(); if (a === 'claim') return claim(); if (a === 'ach') return achPage(); if (b.dataset.tier) return achPage(+b.dataset.tier); if (a === 'shop') return shopPage(); if (a === 'shard') return shardPage(); if (a === 'drops') return dropPage(); if (b.dataset.cash) return cashOut(b); if (b.dataset.got) return received(b); if (b.dataset.buy) return buy(b.dataset.buy); if (b.dataset.skin) return pickSkin(b.dataset.skin);
    if (a === 'home') { $('dlg').close(); home(); }
    if (a === 'again' && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = '确定重开？'; return; }
    if (a === 'again' || a === 'again!') { $('dlg').close(); begin(newRun(G.mode, cur() ? store.set : G.set, G.x?.lv)); }
    if (a === 'more') { const c = 80 * ((G.x.more || 0) + 1); if (store.coin < c) return; store.coin -= c; G.x.more = (G.x.more || 0) + 1; G.x.moves += 5; G.over = false; G.busy = false; G.idle = T; $('dlg').close(); paintHud(); Snd.order(); save(); return toast('加了 5 步，稳起！'); }
    if (a === 'giveup') { $('dlg').close(); G.over = false; endMode({ win: false, quit: true }); return; }
    if (a === 'tea') { Snd.tap(); return teaPage(); } if (b.dataset.tea) return build(b.dataset.tea, +b.dataset.o);
    if (a === 'modes') { Snd.tap(); return modesPage(); } if (b.dataset.go === 'map') { Snd.tap(); return mapPage(); } if (b.dataset.go || b.dataset.lv) { $('dlg').close(); begin(newRun(b.dataset.go || 'map', store.set, +b.dataset.lv || 0)); }
  });
  function start(mode) { begin(mode === 'endless' && store.endless[store.set] || newRun(mode, store.set)); store.seen = true; save(); }
  addEventListener('pointerdown', () => Snd.init(), { once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && (G.mode === 'timed' || cur()?.clock)) menu(); Snd.music(false); } else if (chui.on) { if (chui.musicOn) Snd.music(true, .8); } else if (!paused && !mini.paused) Snd.music(!cur()?.quiet, G?.mode === 'timed' ? 1.1 + G.stage * .09 : .8); });

  /* ———— 绘制 ———— */
  const imgs = {}, cache = {}; pics = new Map();
  /* 一张牌分几层画：底、立体图、字。图都到齐了才合成一张存起来 */
  const pic = u => { let q = pics.get(u); if (!q) { const m = new Image(); q = { m, ok: false }; q.done = new Promise(f => { m.onload = () => { q.ok = true; f(); }; }); m.src = u; pics.set(u, q); } return q; };
  const load = (k, u) => { const q = typeof u === 'string' ? { base: u, l: [] } : u, v = [q.base && [pic(q.base), 0, 0, 100, 100, 1], ...q.l.map(([n, x, y, w, h = w, a = 1]) => [pic(Art.A3[n]), x, y, w, h, a]), q.top && [pic(q.top), 0, 0, 100, 100, 1]].filter(Boolean); imgs[k] = v; Promise.all(v.map(z => z[0].done)).then(() => { if (imgs[k] === v) delete cache[k]; }); };
  const dress = () => Art.pieces.forEach((q, i) => { Object.assign(q, Art.skinned(i, skin())); load(i, q.lay); }); dress(); for (const s of TOOLS) { load(s, Art.specials[s].lay); load('i' + s, Art.specials[s].ilay); } load('jar', Art.jar.lay); load('cub', Art.cub.lay); load('lamp', Art.lamp);
  load('ball', Art.pieces[9].head); Art.shardLay.forEach((q, k) => load('is' + k, q.lay));
  function sprite(k) { if (cache[k]) return cache[k]; const v = imgs[k]; if (!v || v.some(q => !q[0].ok)) return null; const s = Math.ceil(U * dpr * (/^i/.test(k) ? 2.2 : 1)), c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), z = s / 100; x.imageSmoothingQuality = 'high'; for (const [q, a, b, w, h, o] of v) { x.globalAlpha = o; x.drawImage(q.m, a * z, b * z, w * z, h * z); } return cache[k] = c; }
  function layout() {
    const b = $('stagebox'), w = b.clientWidth, h = b.clientHeight; if (!w || !h) return; dpr = Math.min(2.5, devicePixelRatio || 1); U = Math.floor(Math.min((w - 14) / C, (h - 16) / R, 92)); PAD = Math.max(7, Math.min(16, Math.floor((w - U * C) / 2)));
    if (!wide()) { const u = Math.floor((h - 96) / R); if (u < U) { U = Math.max(u, Math.min(U, 50)); PAD = Math.max(7, Math.min(9, Math.floor((w - U * C) / 2))); } } // 给探头的人留点地方
    const W0 = U * C + PAD * 2, H0 = U * R + PAD * 2; cv.width = W0 * dpr; cv.height = H0 * dpr; cv.style.width = W0 + 'px'; cv.style.height = H0 + 'px'; for (const k in cache) delete cache[k]; $('toast').style.top = wide() ? '' : Math.max(0, h - H0) + 8 + 'px'; if (G) girl();
  }
  const ro = new ResizeObserver(layout); ro.observe($('stagebox'));
  function burst(c, r, col, n) { if (calm) return; for (let i = 0; i < n && bits.length < 260; i++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 5; bits.push({ x: c + .5, y: r + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, col: i % 3 ? col : '#fffaf0', s: .06 + Math.random() * .1, t: T, d: 350 + Math.random() * 350, a }); } }
  function tile(t) { const m = sprite(t.k === JAR ? 'jar' : t.k === CUB ? 'cub' : t.k === SP ? t.s : t.k); if (!m || t.y < -1.2 || t.sc <= 0) return; const s = t.sc; cx.save(); cx.translate((t.x + .5) * U, (t.y + .5) * U); if (t.rot) cx.rotate(t.rot); cx.scale(s * t.sx, s); cx.drawImage(m, -U / 2, -U / 2, U, U); cx.restore(); }
  const rr = (x, y, w, h, r) => { cx.beginPath(); cx.roundRect(x, y, w, h, r); };
  function effect(f) {
    const p = (T - f.t0) / f.d; if (p < 0 || p > 1) return; const X = (f.c + .5) * U, Y = (f.r + .5) * U, w = C * U, h = R * U, al = p > .6 ? (1 - p) / .4 : 1; cx.save(); cx.globalAlpha = al;
    const beamH = (y, k = 1) => { const q = E.out(Math.min(1, p * 1.8)), a = X - q * X - 4, b = X + q * (w - X) + 4; cx.fillStyle = '#ffb32e'; rr(a, y - U * .36 * k, b - a, U * .72 * k, U * .3); cx.fill(); cx.fillStyle = '#fff6cf'; rr(a, y - U * .16 * k, b - a, U * .32 * k, U * .16); cx.fill(); };
    const beamV = (x, k = 1) => { const q = E.out(Math.min(1, p * 1.8)), a = Y - q * Y - 4, b = Y + q * (h - Y) + 4; cx.fillStyle = '#f2401f'; rr(x - U * .36 * k, a, U * .72 * k, b - a, U * .3); cx.fill(); cx.fillStyle = '#ffe07a'; rr(x - U * .16 * k, a, U * .32 * k, b - a, U * .16); cx.fill(); };
    const icon = (k, x, y, s, rot = 0) => { const m = sprite(k); if (!m) return; cx.save(); cx.translate(x, y); cx.rotate(rot); cx.drawImage(m, -s / 2, -s / 2, s, s); cx.restore(); };
    if (f.s === 'row') { beamH(Y); icon('irow', E.out(p) * (w - X) + X, Y, U * 1.3); }
    if (f.s === 'col') { beamV(X); icon('icol', X, Y - E.out(p) * Y, U * 1.3, Math.PI); icon('icol', X, Y + E.out(p) * (h - Y), U * 1.3); }
    if (f.s === 'cross') { beamH(Y); beamV(X); icon('icross', X, Y, U * (1.4 + E.out(p) * 1.4), Math.sin(p * 9) * .15); }
    if (f.s === 'mega') { beamH(Y, 3.4); beamV(X, 3.4); icon('icross', X, Y, U * (2 + E.out(p) * 2.6), Math.sin(p * 9) * .2); }
    if (f.s === 'shard') { // 从牌里蹦出来，飞到中间放光，然后收走
      const a = E.out(Math.min(1, p / .28)), q = lootSpot(f.n), px = X + (q.x * U - X) * a, py = Y + (q.y * U - Y) * a - Math.sin(a * 3.14) * U, z = U * (.6 + 1.4 * E.back(Math.min(1, p / .34))), glow = Math.max(0, Math.min(1, (p - .15) * 6)) * Math.min(1, (1 - p) * 7);
      cx.globalAlpha = glow * .5; cx.fillStyle = '#04261a'; if (!f.n) cx.fillRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2);
      cx.save(); cx.translate(px, py); cx.rotate(calm ? 0 : T / 900); cx.fillStyle = '#ffe27a'; cx.globalAlpha = glow * .85; for (let i = 0; i < 12; i++) { cx.rotate(6.2832 / 12); cx.beginPath(); cx.moveTo(0, 0); const L = U * (i % 2 ? 2.1 : 2.8); cx.lineTo(L, -U * .24); cx.lineTo(L, U * .24); cx.fill(); } cx.globalAlpha = glow; cx.fillStyle = '#fff8d8'; cx.beginPath(); cx.arc(0, 0, U * 1.25, 0, 7); cx.fill(); cx.restore();
      cx.globalAlpha = 1; for (let i = 0; i < 10; i++) { const u = (p * 1.6 + i * .1) % 1, an = i * 2.4 + p * 3, d = U * (1.1 + u * 1.7); cx.globalAlpha = glow * (1 - u); cx.fillStyle = i % 2 ? '#fff' : Art.COLORS[f.k % 8]; cx.beginPath(); const sx = px + Math.cos(an) * d, sy = py + Math.sin(an) * d, k = U * .17; cx.moveTo(sx, sy - k); cx.lineTo(sx + k * .35, sy); cx.lineTo(sx, sy + k); cx.lineTo(sx - k * .35, sy); cx.fill(); }
      cx.globalAlpha = 1; icon('is' + f.k, px, py, z, calm ? 0 : Math.sin(p * 14) * .12 * (1 - p));
      if (p > .25) { cx.globalAlpha = glow; const fs = Math.min(U * .56, w / 9); cx.font = `${fs}px "Lilita One","ZCOOL KuaiLe","Yuanti SC","PingFang SC","Microsoft YaHei",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = fs * .28; cx.strokeStyle = '#8c1409'; const s = `${Art.pieces[f.k].n}碎片 +1`; const tx = lootSpot(0).x * U; cx.strokeText(s, tx, py + U * (1.6 + f.n % 3 * .72)); cx.fillStyle = '#ffe14d'; cx.fillText(s, tx, py + U * (1.6 + f.n % 3 * .72)); }
    }
    if (f.s === 'bomb') { const q = E.out(p); for (const [k, col] of [[1, '#2f8a2b'], [.78, '#8fd64a'], [.5, '#fff6cf']]) { cx.fillStyle = col; cx.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.2832, d = U * 3 * q * k * (i % 2 ? .82 : 1); cx.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } cx.fill(); } if (p < .35) icon('ibomb', X, Y, U * (1.4 + p * 4)); }
    if (f.s === 'roll') { cx.globalAlpha = p > .85 ? (1 - p) / .15 : 1; const d = p * R * U * 1.15; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { for (let i = 3; i > 0; i--) { const e = Math.max(0, d - i * U * .5); cx.fillStyle = '#fff6df'; cx.beginPath(); cx.arc(X + b * e, Y + a * e, U * (.36 - i * .08), 0, 7); cx.fill(); } icon('ball', X + b * d, Y + a * d, U * 1.25, b * p * 14); } }
    if (f.s === 'scoop') { cx.globalAlpha = 1; for (const q of f.path) { const k = (T - f.t0 - (q.t - f.t) + 120) / 300; if (k > 0 && k < 1) icon('iscoop', (q.c + .75) * U, (q.r + .35) * U - Math.sin(k * 3.14) * U * .35, U * .95, -.3 + k * .6); } }
    if (f.s === 'snake') {
      cx.globalAlpha = 1; const pts = [{ r: f.path[0].r, c: -7 }, ...f.path, { r: f.path[f.path.length - 1].r, c: C + 7 }], N = pts.length + 12, P = u => { if (u <= 7) return [(pts[0].c + u + .5) * U, (pts[0].r + .5) * U]; const k = Math.min(f.path.length - 1, u - 7), i = Math.floor(k), a = f.path[i], b = f.path[Math.min(i + 1, f.path.length - 1)], m = k - i, over = Math.max(0, u - 7 - (f.path.length - 1)); return [(a.c + (b.c - a.c) * m + over + .5) * U, (a.r + (b.r - a.r) * m + .5) * U]; };
      const hd = 6 + p * (N - 2), body = 6.5, line = (wd, col, dash) => { cx.beginPath(); for (let u = hd - body; u <= hd; u += .2) { const q = P(Math.max(0, u)); cx.lineTo(q[0], q[1]); } cx.lineWidth = wd * U; cx.strokeStyle = col; cx.lineJoin = cx.lineCap = 'round'; cx.setLineDash(dash || []); cx.stroke(); cx.setLineDash([]); };
      line(.66, '#0d5c2c'); line(.5, '#58c43d'); line(.13, '#d8f070', [U * .05, U * .3]);
      const a = P(hd), b = P(hd - .3); cx.translate(a[0], a[1]); cx.rotate(Math.atan2(a[1] - b[1], a[0] - b[0])); cx.strokeStyle = '#ff4b3a'; cx.lineWidth = U * .07; cx.beginPath(); cx.moveTo(U * .4, 0); cx.lineTo(U * .72, Math.sin(T / 40) * U * .08); cx.stroke(); cx.fillStyle = '#0d5c2c'; cx.beginPath(); cx.ellipse(0, 0, U * .56, U * .46, 0, 0, 7); cx.fill(); cx.fillStyle = '#6bd648'; cx.beginPath(); cx.ellipse(0, 0, U * .49, U * .39, 0, 0, 7); cx.fill();
      for (const s of [-1, 1]) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(U * .12, s * U * .22, U * .14, 0, 7); cx.fill(); cx.fillStyle = '#14110f'; cx.beginPath(); cx.arc(U * .17, s * U * .22, U * .075, 0, 7); cx.fill(); }
    }
    if (f.s === 'wind') {
      cx.globalAlpha = Math.min(1, (1 - p) * 6); const x0 = -U * 1.4 + p * (w + U * 2.8), L = 13, cols = ['#ff8a4a', '#ffb27a', '#e2401c'];
      for (let i = 0; i < L; i++) { const k = i / (L - 1), y = h * (1 - k) * .98 + U * .1, wd = U * (.35 + k * 2), x = x0 + Math.sin(T / 90 + i * .6) * U * .25; cx.globalAlpha *= 1; cx.fillStyle = cols[i % 3]; cx.beginPath(); cx.ellipse(x, y, wd, U * .42, 0, 0, 7); cx.fill(); cx.strokeStyle = '#fff0c4'; cx.lineWidth = U * .06; cx.beginPath(); const s = T / 70 + i; cx.ellipse(x, y, wd * .86, U * .28, 0, s % 6.28, s % 6.28 + 1.9); cx.stroke(); }
      for (let i = 0; i < 9; i++) { const k = (i * .37 + T / 900) % 1, an = T / 110 + i * 2.1; icon(i % 2 ? 'icol' : G.kinds[i % G.kinds.length], x0 + Math.cos(an) * U * (.6 + k * 2), h * (1 - k), U * .6, an); }
    }
    cx.restore();
  }
  function draw() {
    if (!G) return; cx.setTransform(dpr, 0, 0, dpr, 0, 0); const W0 = U * C + PAD * 2, H0 = U * R + PAD * 2; cx.clearRect(0, 0, W0, H0);
    const K = skin(); cx.fillStyle = K.frame[1]; rr(0, 3, W0, H0 - 3, 20); cx.fill(); cx.fillStyle = K.frame[0]; rr(0, 0, W0, H0 - 5, 20); cx.fill(); cx.fillStyle = K.fx === 'rgb' ? `hsl(${(calm ? 0 : performance.now() / 14) % 360} 100% 60%)` : '#ffcf4d'; rr(PAD - 5, PAD - 5, U * C + 10, U * R + 10, 13); cx.fill(); cx.fillStyle = K.felt[0]; rr(PAD - 3, PAD - 3, U * C + 6, U * R + 6, 11); cx.fill();
    cx.save(); cx.beginPath(); cx.rect(PAD - 3, PAD - 3, U * C + 6, U * R + 6); cx.clip(); cx.translate(PAD, PAD);
    if (shake > .3 && !calm && !paused) { cx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .9; }
    cx.fillStyle = K.felt[1]; for (let r = 0; r < R; r++) for (let c = r % 2; c < C; c += 2) cx.fillRect(c * U, r * U, U, U);
    const lit = calm ? 0 : performance.now() / 14, hue = (n, a = 1) => `hsl(${(lit + n) % 360} 100% 60% / ${a})`;
    if (K.fx === 'rgb') for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { cx.fillStyle = hue((r + c) * 26, .5); rr(c * U - 1, r * U - 1, U + 2, U + 2, U * .2); cx.fill(); } // 牌底漏出来的灯光
    const tip = G.tip, wob = Math.sin(T / 95) * .055;
    G.g.forEach((q, r) => q.forEach((t, c) => { if (!t || t.x === undefined) return; if (G.pull && (G.pull.row ? r : c) === G.pull.i) { const n = G.pull.row ? C : R, v = (((G.pull.row ? c : r) + G.pull.off) % n + n) % n; for (const w of [v, v - n]) tile({ ...t, x: G.pull.row ? w : c, y: G.pull.row ? r : w, sc: 1.03 }); return; } const s = G.sel && G.sel.r === r && G.sel.c === c, h = tip && (tip.all ? tip.all.some(q => q.r === r && q.c === c) : (tip.a.r === r && tip.a.c === c) || (tip.b.r === r && tip.b.c === c)); if (s || h || t.k === SP) { const o = { ...t, sc: t.sc * (s ? 1.07 : h ? 1 + wob : 1 + Math.sin(T / 260 + c) * .025), rot: t.rot + (h ? wob : 0) }; tile(o); } else tile(t); }));
    if (G.x?.fog) G.x.fog.forEach((v, i) => { // 雾气：盖一层白，牌还隐约看得见
      if (!v) return; const x = (i % C) * U, y = Math.floor(i / C) * U, w = calm ? 0 : Math.sin(T / 900 + i) * U * .04; cx.fillStyle = '#e6f1f9a8'; rr(x + 1, y + 1, U - 2, U - 2, U * .2); cx.fill(); cx.fillStyle = '#ffffffcc'; for (const [a, b, s] of [[.28, .7, .2], [.52, .62, .25], [.75, .72, .18]]) { cx.beginPath(); cx.arc(x + a * U + w, y + b * U, s * U, 0, 7); cx.fill(); }
    });
    if (K.fx === 'rgb') G.g.forEach((q, r) => q.forEach((t, c) => { if (!t || t.k < 0 || t.x === undefined || t.y < -1 || t.sc < .5) return; cx.save(); cx.translate((t.x + .5) * U, (t.y + .5) * U); cx.scale(t.sc * t.sx, t.sc); const n = (t.x + t.y) * 26; for (const [wd, a] of [[.13, .3], [.055, 1]]) { cx.strokeStyle = hue(n, a); cx.lineWidth = U * wd; rr(-U * .455, -U * .475, U * .91, U * .83, U * .15); cx.stroke(); } cx.restore(); }));
    else if (K.fx && !calm) { // 每 4 秒一道光斜着扫过
      const k = performance.now() % 4200 / 1300; if (k < 1) { const x = -U * 4 + k * (C + 8) * U; cx.save(); cx.transform(1, 0, -.35, 1, 0, 0); const w = U * (K.fx === 'rainbow' ? 2.6 : 1.3), g = cx.createLinearGradient(x, 0, x + w, 0), cs = K.fx === 'rainbow' ? ['255,80,160', '255,200,60', '90,240,140', '80,200,255', '180,110,255'] : ['255,255,255', '255,255,255', '255,255,255']; g.addColorStop(0, `rgba(${cs[0]},0)`); cs.forEach((q, i) => g.addColorStop((i + 1) / (cs.length + 1), `rgba(${q},${K.fx === 'rainbow' ? .45 : i === 1 ? .6 : .2})`)); g.addColorStop(1, `rgba(${cs[cs.length - 1]},0)`); cx.fillStyle = g; cx.fillRect(x, -4, w, R * U + 8); cx.restore(); }
    }
    if (G.x?.lamp) { // 停电夜：离光越远越黑
      const L = []; G.x.lamp.forEach((v, i) => v === 2 && L.push([Math.floor(i / C), i % C, 1.05])); for (const q of G.x.glow) L.push([q.r, q.c, 1.2 + q.n * .25]); if (G.sel) L.push([G.sel.r, G.sel.c, .3]); if (G.over) L.push([4, 3, 9]);
      G.g.forEach((_, r) => { for (let c = 0; c < C; c++) { let d = 9; for (const q of L) d = Math.min(d, Math.hypot(q[0] - r, q[1] - c) - q[2]); const a = Math.max(0, Math.min(1, d / .9)) * .9; if (a) { cx.fillStyle = `rgba(8,10,30,${a})`; cx.fillRect(c * U - .5, r * U - .5, U + 1, U + 1); } } });
      G.x.lamp.forEach((v, i) => { if (!v) return; const x = (i % C + .5) * U, y = (Math.floor(i / C) + .5) * U; if (v === 1) { const k = calm ? .7 : .55 + Math.sin(T / 260 + i) * .35; cx.fillStyle = `rgba(255,170,50,${k})`; cx.beginPath(); cx.arc(x + U * .3, y - U * .3, U * .1, 0, 7); cx.fill(); cx.strokeStyle = `rgba(255,170,50,${k})`; cx.lineWidth = 2; rr(x - U * .46, y - U * .46, U * .92, U * .92, U * .18); cx.stroke(); } else { const m = sprite('lamp'); if (m) cx.drawImage(m, x + U * .08, y - U * .52, U * .44, U * .44); } });
    }
    if (G.path) { const P = G.path, seg = (w, col) => { cx.lineCap = cx.lineJoin = 'round'; cx.lineWidth = U * w; cx.strokeStyle = col; cx.beginPath(); P.forEach((q, i) => { const x = (q.c + .5) * U, y = (q.r + .5) * U; if (!i) return cx.moveTo(x, y); const z = P[i - 1], a = (z.c + .5) * U, b = (z.r + .5) * U, k = (i % 2 ? 1 : -1) * U * .13; cx.quadraticCurveTo((x + a) / 2 + (y - b) / U * k, (y + b) / 2 - (x - a) / U * k, x, y); }); cx.stroke(); }; if (P.length > 1) { seg(.34, '#8a5a1a'); seg(.25, '#ffe6a0'); seg(.07, '#fff8dc'); } const z = P[P.length - 1]; cx.fillStyle = '#fff8dc'; cx.strokeStyle = '#8a5a1a'; cx.lineWidth = 3; cx.beginPath(); cx.arc((z.c + .5) * U, (z.r + .5) * U, U * .24, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#2b1410'; cx.font = `${U * .3}px "Lilita One",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(P.length, (z.c + .5) * U, (z.r + .52) * U); }
    const ring = (q, col) => { cx.strokeStyle = col; cx.lineWidth = Math.max(3, U * .07); rr(q.c * U + 2, q.r * U + 1, U - 4, U - 3, U * .18); cx.stroke(); };
    if (G.sel) ring(G.sel, '#ffe14d'); if (G.cur && document.activeElement === cv) ring(G.cur, '#fff');
    if (G.armed && G.prev) { const on = new Set(Core.area(G.armed, G.prev.r, G.prev.c, G.g).map(q => Core.key(q.r, q.c))); for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (on.has(Core.key(r, c))) ring({ r, c }, '#ffe14d'); else { cx.fillStyle = '#04261a99'; cx.fillRect(c * U, r * U, U, U); } }
    ghosts.forEach(tile); fx.forEach(effect);
    if (G.hand && tip) { const k = calm ? .5 : Math.min(1, (T % 1300) / 800), e = E.out(k), x = (tip.a.c + (tip.b.c - tip.a.c) * e + .5) * U, y = (tip.a.r + (tip.b.r - tip.a.r) * e + .5) * U; cx.fillStyle = '#2b141066'; cx.beginPath(); cx.arc(x, y, U * .36, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, U * .24, 0, 7); cx.fill(); }
    for (const b of bits) { const k = (T - b.t) / b.d, s = k * b.d / 1000; if (k > 1) continue; cx.save(); cx.translate((b.x + b.vx * s) * U, (b.y + b.vy * s + 9 * s * s) * U); cx.rotate(b.a + k * 5); cx.fillStyle = b.col; const z = b.s * U * (1 - k * .6); cx.fillRect(-z, -z * .6, z * 2, z * 1.2); cx.restore(); }
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    for (const w of words) { const k = (T - w.t) / w.d; if (k > 1) continue; const z = w.z * U * (w.big ? E.back(Math.min(1, k * 4)) : 1); cx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; cx.font = `${Math.max(1, z)}px "Lilita One","ZCOOL KuaiLe","Yuanti SC","PingFang SC","Microsoft YaHei",sans-serif`; const y = (w.y - (w.big ? 0 : k * .6)) * U, x = Math.max(U * .7, Math.min(U * (C - .7), w.x * U)); cx.lineWidth = z * .22; cx.strokeStyle = w.big ? '#8c1409' : '#3a120b'; cx.strokeText(w.s, x, y); cx.fillStyle = w.big ? '#ffe14d' : '#fff8e2'; cx.fillText(w.s, x, y); cx.globalAlpha = 1; }
    cx.restore();
  }
  function step(dt) {
    T += dt; const done = [];
    for (const w of tweens) { if (T < w.t0) continue; if (!w.from) { w.from = {}; for (const k in w.to) w.from[k] = w.o[k]; } const k = Math.min(1, (T - w.t0) / w.d), e = w.ease(k); for (const q in w.to) w.o[q] = k === 1 ? w.to[q] : w.from[q] + (w.to[q] - w.from[q]) * e; if (k === 1) { w.end = true; done.push(w); } }
    if (done.length) { tweens = tweens.filter(w => !w.end); done.forEach(w => w.res()); }
    fx = fx.filter(f => T < f.t0 + f.d); bits = bits.filter(b => T < b.t + b.d); words = words.filter(w => T < w.t + w.d);
    if (!G || G.over) return;
    if (G.mode === 'timed' && G.ms > 0 && !G.hold) {
      G.ms = Math.max(0, G.ms - dt); 
      const sec = Math.ceil(G.ms / 1000); if (sec < G.beep && sec > 0) { G.beep = sec; Snd.tickk(); } paintHud(); if (G.ms <= 0 && !G.busy) finish();
    }
    const m = cur(); if (m?.tick && !m.over()) { m.tick(dt); const o = m.over(); if (o && !G.busy) return void endMode(o); }
    if (G.mode === 'endless' && !G.busy && T - G.idle > 180000 && !store.st.idle) { top('idle', 1); review(); }
    if (!G.busy && !G.tip && !G.armed && T - G.idle > CONFIG.hintAfter && !G.path && !G.pull) G.tip = hintNow();
  }
  function loop(now) { const dt = Math.min(100, now - last || 16); last = now; if (!paused) for (let i = G?.over && G.fast ? 5 : 1; i--;) step(dt); draw(); requestAnimationFrame(loop); }

  /* ———— 六种新玩法：规则在 modes.js，这里给它接口、选玩法的页面和结算 ———— */
  const cur = () => G && M[G.mode];
  const API = {
    Core, Art, Meta, CONFIG, store, rnd, fmt, big, TOOLS, get G() { return G; }, snd: Snd, toast, paintProps, paintOrders, paintHud, fall, settle: () => settle(),
    shake: n => shake = n, word: (s, c, r, z = .6) => words.push({ x: c + .5, y: r + .5, s, t: T, d: 1100, z, big: 1 }), burstAll: () => { for (let i = 0; i < 14; i++) burst(rnd([0, 1, 2, 3, 4, 5, 6]), rnd([1, 2, 3, 4, 5, 6]), rnd(Art.COLORS), 9); shake = 12; },
    bump: s => { const e = document.querySelector(s); if (e && !calm) e.firstElementChild.animate([{ transform: 'none' }, { transform: 'translate(-4px,2px) scale(.88) rotate(-7deg)' }, { transform: 'none' }], 220); },
    morph: async (cells, k) => { const on = new Set(cells.map(([r, c]) => G.g[r][c])); await flip(t => { t.k = k ?? rnd(G.kinds.filter(q => q !== t.k)); }, t => on.has(t)); },
    leave: async cells => { const ps = cells.map(([r, c]) => { const t = G.g[r][c]; G.g[r][c] = null; ghosts.push(t); burst(c, r, '#ff9fbd', 16); return tw(t, { y: r + 1.4, sc: .6 }, 380, E.in).then(() => ghosts = ghosts.filter(z => z !== t)); }); await live(Promise.all(ps)); },
    get T() { return T; }, wait: ms => live(W(ms)), save: () => save(), change: (want, k) => flip(t => { t.k = k(); }, want), ask,
    special: async list => { const on = new Map(list.map(([r, c, s]) => [G.g[r][c], s])); Snd.make(); await flip(t => { t.s = on.get(t); t.k = SP; }, t => on.has(t)); },
    flash: k => { const e = document.querySelector('.beatbox'); if (e) { e.classList.remove('hit', 'miss'); void e.offsetWidth; e.classList.add(k); } }
  };
  const M = { ...Modes2.create(API), ...Modes.create(API) }; for (const k in M) CONFIG[k] ||= { at: [0], mult: [1] };
  /* 让玩家挑一个：弹窗关不掉，挑完接着走 */
  async function ask(title, sub, list) {
    pause(true); show(`<h2>${title}</h2><p class="mid-t">${sub}</p><div class="mlist">${list.map((q, i) => `<button data-ask="${i}"><img src="${q.img}" alt=""><span><b>${q.t}</b>${q.d}</span></button>`).join('')}</div>`); deal();
    return live0(new Promise(res => G.asking = res));
  }
  /* 上牌：图都画好、一张张摆出来以后才能点；没摆好之前的点击都不算，手指是之前按下去的也不算 */
  let dealt = 0, lastDown = 0; document.addEventListener('pointerdown', e => { lastDown = e.timeStamp; }, true);
  const nap = ms => new Promise(f => setTimeout(f, ms)); // 弹窗时游戏时钟停着，这里要用真实时间
  async function deal() {
    const box = $('dlgbody'), bs = [...box.querySelectorAll('[data-ask]')], msg = box.querySelector('.dealmsg'); bs.forEach((b, i) => { b.disabled = true; b.classList.add('wait'); b.style.setProperty('--i', i); });
    await Promise.race([Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => { }))), nap(3000)]); if (!bs[0]?.isConnected) return;
    bs.forEach(b => b.classList.replace('wait', 'deal')); await nap(calm ? 300 : bs.length > 1 ? bs.length * 70 + 350 : 900); if (!bs[0].isConnected) return;
    dealt = performance.now(); bs.forEach(b => { b.disabled = false; b.classList.remove('deal'); }); box.querySelector('.cups')?.classList.add('on'); if (msg) msg.textContent = '碗摆好了，选一只翻。';
  }
  const live0 = async p => { const t = tok, v = await p; if (t !== tok) throw STOP; return v; };
  /* 一根面：连线、收线 */
  function lineTo(px, py) {
    const b = cv.getBoundingClientRect(), x = (px - b.left - PAD) / U, y = (py - b.top - PAD) / U, c = Math.floor(x), r = Math.floor(y); if (!inside(r, c) || Math.hypot(x - c - .5, y - r - .5) > .44) return;
    const P = G.path, i = P.findIndex(q => q.r === r && q.c === c), z = P[P.length - 1]; if (i >= 0) { if (i === P.length - 2) { P.pop(); Snd.tap(); } return; }
    if (Math.abs(z.r - r) > 1 || Math.abs(z.c - c) > 1 || G.g[r][c]?.k !== G.g[P[0].r][P[0].c].k) return; P.push({ r, c }); Snd.match(Math.min(12, P.length - 1));
  }
  const cutLine = path => act(() => { if (path.length < 3) return void Snd.no(); run1(async () => {
    G.spent = true; G.chain = 1; G.line = true; const n = path.length, z = path[n - 1], s = n > 9 ? 'wind' : n > 7 ? 'cross' : n > 5 ? 'row' : null; cur().pulled(n); Snd.match(Math.min(12, n)); const p = popAll((s ? path.slice(0, -1) : path).map((q, i) => ({ ...q, t: i * 28 }))); gain(n, z); G.line = false;
    if (s) { const t = G.g[z.r][z.c]; count(t, 1, z); Object.assign(t, { k: SP, s, sc: .3 }); tw(t, { sc: 1 }, 260, E.back); Snd.make(); add('made'); } await live(p); await fall();
  }); });
  /* 转转桌：转整排 */
  function turnLine(row, i, k) {
    const n = row ? C : R, m = ((k % n) + n) % n, pull = G.pull || { row, i, off: 0 }, near = Math.round(k); G.pull = pull; const g = G.g.map(q => q.map(t => ({ k: t.k, s: t.s }))), cs = Modes2.shift(g, row, i, m), good = m && Core.groups(g, cs).length;
    run1(async () => { Snd.swap(); await live(tw(pull, { off: good ? near : 0 }, 130)); G.pull = null; if (!good) { if (m) { Snd.no(); add('slip'); } return; } Modes2.shift(G.g, row, i, m).forEach(q => Object.assign(G.g[q.r][q.c], { x: q.c, y: q.r })); G.spent = true; G.moved = cs; });
  }
  /* 无尽里的路边奇遇 */
  const LUCK = {
    money: () => { const n = 30 + Math.floor(Math.random() * 60); earn(n); toast(`财神路过，撒了 ${n} 文`, 3000); Snd.gift(); for (let i = 0; i < 10; i++) burst(rnd([0, 1, 2, 3, 4, 5, 6]), rnd([1, 3, 5]), '#ffcf4d', 8); },
    rain: async () => { toast('下花椒雨了！', 3000); const f = []; G.g.forEach((q, r) => q.forEach((t, c) => t.k >= 0 && f.push([r, c]))); f.sort(() => Math.random() - .5); await API.special(f.slice(0, 3).map(q => [...q, 'bomb'])); },
    face: async () => { const a = rnd(G.kinds), b = rnd(G.kinds.filter(k => k !== a)); toast(`变脸师傅吹口气，${Art.pieces[a].n}全成了${Art.pieces[b].n}`, 3000); Snd.face(); await flip(t => { t.k = b; }, t => t.k === a); await settle(); },
    roll: async () => { toast('滚滚没站稳，从桌上滚过去了', 3000); await fire([{ s: 'roll', r: rnd([2, 3, 4, 5]), c: rnd([2, 3, 4]) }]); await settle(); },
    fish: () => { G.hot += 5; G.hotOn = true; toast('锦鲤跳出水面，接下来 5 步得分翻倍', 3000); Snd.order(); paintHud(true); },
    /* 九只茶碗：八只扣着随机道具，必有一只扣着碎片，只能翻一只；翻完把九只全亮出来 */
    cups: async lv => {
      const mix = a => a.sort(() => Math.random() - .5), room = mix(TOOLS.filter(t => G.inv[t] < CONFIG.invMax)), full = mix(TOOLS.filter(t => G.inv[t] >= CONFIG.invMax));
      const box = mix([...[...room, ...full].slice(0, 8), 'shard']), name = k => k === 'shard' ? '碎片' : Art.specials[k].n, grid = f => `<div class="cups">${box.map(f).join('')}</div>`;
      pause(true); const late = G.mode === 'timed' && G.ms <= 0;
      show(`<h2>${lv ? `冲到${lv}！` : '神秘茶碗'}</h2><p class="mid-t">${lv ? '奖你翻一次神秘茶碗' + (late ? '。' : '，计时先停着。') : ''}九只碗，八只扣着道具，一只扣着碎片，只能翻一只。${late ? '时间到了，翻到道具就换成 50 文。' : ''}</p>${grid((_, i) => `<button data-ask="${i}" data-keep="1" aria-label="第 ${i + 1} 只碗"><img src="${Art.pieces[3].head}" alt=""></button>`)}<p class="mid-t dealmsg" role="status">碗正在上桌，等一下。</p>`); deal();
      const i = await live0(new Promise(res => G.asking = res)), k = box[i];
      if (k === 'shard') dropShard({ k: rnd(G.kinds), x: 3, y: 3 }); else if (late) { earn(50); Snd.order(); } else { G.inv[k] = Math.min(CONFIG.invMax, G.inv[k] + 1); paintProps(); Snd.order(); } save();
      pause(true); show(`<h2>翻到${name(k)}！</h2><p class="mid-t">${k === 'shard' ? `碎片加一，手上有 ${store.shard} 片` : late ? '时间到了，换成 50 文' : Art.specials[k].t}</p>${grid((q, n) => `<div class="${n === i ? 'won' : ''}" style="--n:${n}"><img src="${q === 'shard' ? Art.shard : Art.specials[q].icon}" alt=""><b>${name(q)}</b></div>`)}<button class="btn pri" data-ask="0">收下</button>`); deal();
      await live0(new Promise(res => G.asking = res));
    }
  };
  /* 限时模式：每冲到一级难度，翻一次茶碗，翻的时候不走时间 */
  async function bowls() { while (G.bowls?.length) { const g = G; g.hold = true; try { await live(W(900)); await LUCK.cups(G.bowls.shift()); } finally { g.hold = false; } } }
  async function luck() { if (G.mode !== 'endless' || !G.spent) return; G.road = (G.road ?? 18 + Math.floor(Math.random() * 18)) - 1; if (G.road > 0) return; G.road = 28 + Math.floor(Math.random() * 25); const k = rnd(Object.keys(LUCK).filter(q => q !== G.lastLuck)); G.lastLuck = k; await LUCK[k](); await unstick(); }
  function findNote(p = 1 / 60) { if (!G.spent || Math.random() > p) return; const left = Modes2.NOTES.map((_, i) => i).filter(i => !store.notes.includes(i)); if (!left.length) return; const i = left.length === 1 ? left[0] : rnd(left.filter(q => q !== Modes2.NOTES.length - 1)); store.notes.push(i); store.noteNew = 1; save(); queue.push({ c: '#ff8fb0', img: Art.note, h: '捡到一张小纸条', p: Modes2.NOTES[i] }); if (!popping) pop(); }
  function notePage() { store.noteNew = 0; save(); if (G && !G.over) pause(true); const n = store.notes.length; show(`<h2>小纸条</h2><p class="mid-t">${n ? `捡到 ${n} / ${Modes2.NOTES.length} 张` : '还没捡到'}。随便玩哪种，走着走着就会捡到。</p>${n ? `<div class="notes">${[...store.notes].reverse().map(i => `<p>${Modes2.NOTES[i]}</p>`).join('')}</div>` : ''}${G ? foot() : '<button class="btn" data-a="tea">回茶馆</button>'}`); }
  /* 过关后，剩余步数一张张变成特效牌，再一起炸 */
  async function finale() {
    const x = G.x; x.left = x.moves; toast('点棋盘可以快进', 3000); words.push({ x: C / 2, y: R / 2 - .4, s: '巴适得板！', t: T, d: 1500, z: 1.15, big: 1 }); await live(W(700));
    const free = []; G.g.forEach((q, r) => q.forEach((t, c) => t.k >= 0 && free.push([r, c]))); free.sort(() => Math.random() - .5); const n = Math.min(x.moves, 12, free.length), extra = x.moves - n, ps = [];
    for (let i = 0; i < n; i++) { const [r, c] = free[i], t = G.g[r][c]; ps.push(tw(t, { sx: 0 }, 110, E.in, i * 110).then(() => { t.k = SP; t.s = ['row', 'col', 'cross'][i % 3]; x.moves--; G.score += 300; Snd.tap(); burst(c, r, '#ffd257', 6); paintHud(); return tw(t, { sx: 1 }, 140, E.back); })); }
    await live(Promise.all(ps)); G.score += extra * 300; x.moves = 0; paintHud(); await live(W(250));
    for (let k = 0; k < 5; k++) { const s = []; G.g.forEach((q, r) => q.forEach((t, c) => t.k === SP && s.push({ s: t.s, r, c, t: s.length * 90 }))); if (!s.length) break; G.chain = 0; await fire(s); await settle(); }
  }
  /* 闯关差一点：花铜钱加 5 步，一关最多两次 */
  function lastChance() {
    const x = G.x, cost = 80 * ((x.more || 0) + 1); G.over = true; Snd.end();
    show(`<h2>步数用完了</h2><p class="mid-t">${M.map.lack()}</p><p class="purse">${coinTag(store.coin)}</p><button class="btn pri" data-a="more" ${store.coin < cost ? 'disabled' : ''}>${store.coin < cost ? `铜钱不够，加 5 步要 ${cost} 文` : `加 5 步接着打（${cost} 文）`}</button><button class="btn" data-a="giveup">不加了</button>${x.keep ? `<p class="mid-t">不加的话，${x.keep} 场连胜会断。</p>` : ''}`);
  }
  async function endMode(o) {
    if (G.over) return; const m = cur(); if (G.mode === 'map' && !o.win && (G.x.more || 0) < 2 && !o.quit) return lastChance(); G.over = true; G.busy = true; G.armed = null; G.sel = null; G.queue = null; G.path = null; G.pull = null; paintProps(); paintOrders(); paintHud();
    try { if (o.win) await finale(); await live(W(500)); } catch (e) { if (e !== STOP) throw e; return; }
    const r = m.end(o); if (r.pay) earn(r.pay); review(); save(); r.stars || o.win ? Snd.gift() : Snd.end(); Snd.music(true, .8);
    show(`<h2>${r.title}</h2>${r.stars ? `<div class="rate" role="img" aria-label="${r.stars} 颗星，满分 3 颗">${[0, 1, 2].map(i => `<img class="${i < r.stars ? '' : 'off'}" src="${Art.star}" alt="">`).join('')}</div>` : ''}${r.main ? `<div class="score mm">${r.main}</div>` : ''}<p class="mid-t">${r.sub}</p>${G.earned ? `<p class="purse">${coinTag('+' + fmt(G.earned))}</p>` : ''}${G.loot.length ? `<p class="news">这一局掉了 ${G.loot.length} 片碎片</p>` : ''}${G.mode === 'map' && r.stars ? `<button class="btn gold" data-a="tea">去修茶馆（有 ${stars()} 颗星）</button>` : ''}${r.next != null ? `<button class="btn pri" data-lv="${r.next}">下一关</button><button class="btn" data-a="again!">再打一次</button>` : `<button class="btn pri" data-a="again!">${G.mode === 'map' ? '再打一次' : '再来一局'}</button>`}<div class="two"><button class="btn" ${G.mode === 'map' ? 'data-go="map">选关' : 'data-a="modes">换个玩法'}</button><button class="btn" data-a="home">回首页</button></div>`);
  }
  function modesPage() { show(`<h2>十二种玩法</h2><div class="mlist">${Object.entries(M).map(([k, q]) => `<button data-go="${k}"><img src="${q.icon}" alt=""><span><b>${q.n}</b>${q.d}<em>${q.note()}</em></span></button>`).join('')}</div><button class="btn" data-a="${G ? 'home' : 'resume'}">回首页</button>`); }
  function mapPage() {
    const open = i => !i || store.map[i - 1]; show(`<h2>川味闯关</h2><p class="mid-t">${M.map.note()}${store.streak ? `<br>连胜 ${store.streak} 场，下一关开局送 ${Math.min(3, store.streak)} 张特效牌` : '<br>连着过关，开局就送特效牌'}</p>${[0, 1, 2, 3, 4].map(p => `<h3>${Art.scenes[p].n}</h3><div class="lvs">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(j => { const i = p * 12 + j, s = store.map[i] || 0; return `<button data-lv="${i}" ${open(i) ? '' : 'disabled'} class="${open(i) && !s ? 'now' : ''}" aria-label="第 ${i + 1} 关，${open(i) ? s + ' 颗星' : '还没解锁'}">${i + 1}<span>${[0, 1, 2].map(n => `<img class="${n < s ? '' : 'off'}" src="${Art.star}" alt="">`).join('')}</span></button>`; }).join('')}</div>`).join('')}<div class="two"><button class="btn" data-a="modes">换个玩法</button><button class="btn" data-a="${G ? 'home' : 'resume'}">回首页</button></div>`);
    $('dlgbody').querySelector('.now')?.scrollIntoView({ block: 'center' });
  }

  /* ———— 我的茶馆：星星只能靠闯关拿，按顺序修，款式随时免费换 ———— */
  const stars = () => Object.values(store.map).reduce((a, b) => a + b, 0) - Art.TEA.reduce((a, q) => a + (store.tea[q.id] === undefined ? 0 : q.cost), 0), nextTea = () => Art.TEA.find(q => store.tea[q.id] === undefined);
  function teaPage(hot = '', msg = '') {
    const y = $('dlg').open && $('dlgbody').querySelector('.tea') ? $('dlg').scrollTop : 0, n = nextTea(), have = stars(), done = Art.TEA.filter(q => store.tea[q.id] !== undefined), star = `<img src="${Art.star}" alt="颗星">`;
    show(`<h2>我的茶馆</h2><div class="tea">${Art.tea(store.tea, hot)}</div><p class="mid-t" role="status">${msg || `修了 ${done.length} / ${Art.TEA.length} 样，手上有 ${have} 颗星`}</p>${n ? `<div class="todo"><b>下一样：${n.n}<span>${n.cost}${star}</span></b><p>${n.say}</p>${have >= n.cost ? `<div class="two">${n.o.map((o, i) => `<button class="btn pri" data-tea="${n.id}" data-o="${i}">${o[0]}</button>`).join('')}</div>` : `<button class="btn pri" data-go="map">还差 ${n.cost - have} 颗星，去闯关</button>`}</div>` : '<p class="news">茶馆全修好了，请你们两个常来坐。</p>'}${done.length ? `<h3>换款式</h3><div class="styles">${done.map(q => `<span>${q.n}</span>${q.o.map((o, i) => `<button data-tea="${q.id}" data-o="${i}" aria-pressed="${store.tea[q.id] === i}">${o[0]}</button>`).join('')}`).join('')}</div>` : ''}<button class="btn gold" data-a="notes">小纸条（${store.notes.length} / ${Modes2.NOTES.length}）</button><button class="btn" data-a="${G ? 'home' : 'resume'}">回首页</button>`); $('dlg').scrollTop = y;
  }
  function build(id, o) {
    const q = Art.TEA.find(z => z.id === id), was = store.tea[id]; if (was === undefined && (nextTea() !== q || stars() < q.cost)) return Snd.no(); if (was === o) return;
    store.tea[id] = o; let msg = `${q.o[o][0]}弄好了，巴适！`; if (was === undefined) { Snd.stage(); if (!nextTea()) { earn(500); msg = '全部修好了！送你 500 文。'; review(); } } else Snd.tap(); save(); teaPage(id, msg); if (was === undefined) $('dlg').scrollTop = 0;
  }

  /* ———— 启动；页面更新时接回正在玩的一局 ———— */
  Art.girls.forEach(q => { new Image().src = q.src; }); $('hero').innerHTML = Art.hero; backfill();
  /* 小游戏厅：不占用 G，自己有一块界面 */
  /* 串个锤子：碎片都算在火锅牌头上 */
  const gem = (k, m) => { if (!lucky()) return false; store.shard++; add('shards'); store.from[k] = (store.from[k] || 0) + 1; store.log.unshift({ k, t: Date.now(), m }); store.log.length = Math.min(store.log.length, 200); save(); return true; };
  const chui = window.__chui = Chui.create({
    el: $('chui'), get coin() { return store.coin; }, set coin(v) { store.coin = v; save(); }, earn: n => { earn(n); save(); review(); },
    shard: () => { if (!gem(0, 'chui')) return false; Snd.gift(); review(); return true; }, shardIcon: Art.shard, music: (p, s) => Snd.music(p, s), unlock: () => Snd.init(),
    get fxOn() { return store.sound; }, get musicOn() { return store.music; }, setSound: (k, v) => { store[k === 'fx' ? 'sound' : 'music'] = v; save(); toggles(); }, leave: () => home()
  });
  $('chui-pic').innerHTML = ['beef', 'shrimp', 'corn'].map(k => `<img src="${chui.pic(k)}" alt="">`).join('');
  $('go-chui').addEventListener('click', () => { Snd.tap(); $('home').hidden = true; air.set(''); Snd.scene('chui'); chui.enter(); });
  const mini = Mini.create({ Art, store, Snd, $, show, fmt, coinTag, earn: n => { earn(n); review(); }, save, calm, home, shard: k => gem(k, 'mini'), rps: () => rps.enter(), choose: () => decide.enter() });
  const decide = window.__choose = Choose.create({ Art, Snd, $, home, calm, store, save, shard: () => { const y = gem(9, 'choose'); if (y) review(); return y; } });
  const rps = window.__rps = Rps.create({ Art, Snd, $, home, calm, shard: w => { const y = gem(8 + w, 'rps'); if (y) review(); return y; } });
  const boot = d => { const run = d && d.run; review(); home(); if (run && run.g) { if (!M[run.mode]) store.set = run.set; begin(run); if (run.mode !== 'endless') menu(); } requestAnimationFrame(loop); if (location.hash === '#gift') giftBox(); };
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ run: G && !G.over ? pack() : null }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  window.__game = { mini, store, get G() { return G; }, step, CONFIG, Core, use: (s, q) => { arm(s); if (G.armed) useTool(q); }, fire: (s, r, c) => run1(() => fire([{ s, r, c }])), trySwap, line: p => cutLine(p), turn: (row, i, k) => turnLine(row, i, k), luck: async k => { G.busy = true; await LUCK[k](); G.busy = false; }, note: () => { G.spent = true; findNote(1); }, hint: () => hintNow(), get T() { return T; } }; // 调试用
}
