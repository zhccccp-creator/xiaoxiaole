/* 串个锤子 · 主流程和画面。数值在 core.js 的 CONFIG 和 MODES。 */
'use strict';
(() => {
  const C = Core.CONFIG, $ = id => document.getElementById(id), TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const isFood = k => !!Core.FOODS[k], nameOf = k => Core.FOODS[k] || Core.SPECIALS[k].name;

  /* ---------- 存档 ---------- */
  const Bot = { on: false };      // 自动测试用
  const KEY = 'chuan-ge-chuizi';
  const store = { coins: 0, best: {}, own: {}, use: { pot: 'red', stick: 'bamboo', plate: 'enamel' }, sound: { fx: true, music: true, voice: true }, plays: 0,
    tools: { scoop: 2, cracker: 1, gold: 1 }, stat: {}, ach: {}, stars: {}, chest: {}, sign: { n: 0, d: '' }, day: { d: '', base: {}, got: {} }, daily: { d: '', best: 0 } };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const k in store) if (s[k] !== undefined) store[k] = typeof store[k] === 'object' ? Object.assign(store[k], s[k]) : s[k];
  } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } };
  Object.assign(Sound.on, store.sound);
  const skin = t => Art.SKINS[t][store.use[t]] || Object.values(Art.SKINS[t])[0];

  /* ---------- 统计、奖励、成就 ---------- */
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let dirty = 1;
  const S = store.stat;
  const st = (k, n = 1) => { S[k] = (S[k] || 0) + n; dirty = 1; };
  const mx = (k, v) => { if (v > (S[k] || 0)) { S[k] = v; dirty = 1; } };
  const starSum = () => Object.values(store.stars).reduce((a, b) => a + b, 0);
  const achN = () => Object.keys(store.ach).length;
  function dayCheck() { if (store.day.d !== today()) { store.day = { d: today(), base: { ...S }, got: {} }; save(); } }
  const taskNow = t => Math.min(t.n, (S[t.k] || 0) - (store.day.base[t.k] || 0));
  function earn(n) { store.coins += n; st('earned', n); }
  function give(o) {                       // 发奖励，返回图标文字
    for (const k in o) { if (k === 'coins') earn(o.coins); else if (k === 'skin') { store.own[o.skin] = 1; } else store.tools[k] += o[k]; }
    save();
  }
  const ic = (k, n) => `<i class="ic"><img alt="" src="${Art.uri(k)}">${n !== undefined ? `<b>${n}</b>` : ''}</i>`;
  const skinName = id => { for (const t in Art.SKINS) if (id.startsWith(t)) { const q = Art.SKINS[t][id.slice(t.length)]; if (q) return q.name; } };
  const prize = o => Object.keys(o).map(k => k === 'skin' ? skinName(o.skin) : ic(k === 'coins' ? 'coin' : k, k === 'coins' ? o[k] : '×' + o[k])).join('');
  function checkAch() {
    dirty = 0;
    S.stars = starSum(); S.skins = 3 + Object.keys(store.own).length;
    for (const k in store.best) S['b_' + k] = store.best[k];
    for (const a of Meta.ACH) if (!store.ach[a.id] && a.v(S) >= a.n) {
      store.ach[a.id] = today(); earn(Meta.PAY[a.t]); dirty = 1;
      toast(`${ic('cup')}<span>成就：${a.name}<small>${a.desc}　+${Meta.PAY[a.t]} 金币</small></span>`);
    }
    const own = (id, ok) => { if (ok && !store.own[id]) { store.own[id] = 1; dirty = 1; toast(`<span>新行头：${skinName(id)}<small>去商店里换上</small></span>`); } };
    own('stickdragon', achN() >= 30); own('platechina', (S.signs || 0) >= 7);
    if (dirty) save();
  }
  const toasts = []; let toastOn = 0;
  function toast(html) { if (Bot.on) return; toasts.push(html); if (!toastOn) nextToast(); }
  function nextToast() {
    const h = toasts.shift(), t = $('toast'); if (!h) { toastOn = 0; t.hidden = true; return; }
    toastOn = 1; t.hidden = true; t.innerHTML = h; void t.offsetWidth; t.hidden = false; Sound.fx('win'); setTimeout(nextToast, 2300);
  }

  /* ---------- 画布和布局：宽固定 390，高随屏幕变 ---------- */
  const cv = $('cv'), g = cv.getContext('2d');
  let K = 1, VH = 800, DPR = 1, shelf = 0;
  const pot = { x: 195, y: 300, hw: 177, hh: 220, r: 150 };
  const launch = { x: 195, y: 500 };
  function layout() {
    const w = innerWidth, h = innerHeight;
    K = w / 390;
    if (h / K < 660) K = h / (w > 600 ? 740 : 660);
    VH = Math.min(h / K, 900);
    const sw = Math.round(390 * K), sh = Math.round(VH * K);
    DPR = Math.min(devicePixelRatio || 1, 2.5);
    const st = $('stage').style; st.width = sw + 'px'; st.height = sh + 'px'; st.top = (h - sh) / 2 + 'px';
    cv.width = sw * DPR; cv.height = sh * DPR;
    const ui = $('ui').style; ui.transform = `scale(${K})`; ui.height = VH + 'px';
    ui.setProperty('--vh', VH + 'px');
    if (G.state === 'home') Object.assign(pot, { hw: 212, hh: 330, r: 205, y: VH * .035 + 196 + 330 });
    else {
      shelf = VH - 232;
      const top = M().strip ? 170 : 110, room = shelf - 14 - top, hh = Math.min(245, room / 2);
      Object.assign(pot, { hw: 177, hh, r: Math.min(hh, 140), y: top + room / 2 });
    }
    pot.bumps = G.state === 'home' ? [] : Core.EGGS[M().bumps || 0].map(([a, b]) => ({ x: pot.x + a * pot.hw, y: pot.y + b * pot.hh, t: 1 }));
    launch.x = pot.x; launch.y = pot.y + pot.hh - 7;
    ui.setProperty('--shelf', shelf + 'px');
    paintPot(); makeSprites();
  }

  /* ---------- 贴图 ---------- */
  const IMG = {}, SP = {}, BOX = 64;
  const loaded = Promise.all(Object.keys(Art.SVG).map(id => new Promise(ok => {
    const im = IMG[id] = new Image(); im.onload = im.onerror = ok; im.src = Art.uri(id);
  })));
  const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  function makeSprites() {
    const n = Math.ceil(BOX * K * DPR);
    if (SP.n === n) return;
    for (const id in IMG) {
      if (!IMG[id].complete || !IMG[id].naturalWidth) return;
      const pad = n * .07, a = sheetOf(n, n), x = a.getContext('2d');
      x.drawImage(IMG[id], pad, pad, n - pad * 2, n - pad * 2);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, n, n);
      const b = sheetOf(n, n), y = b.getContext('2d');
      for (let i = 0; i < 16; i++) y.drawImage(a, Math.cos(i / 16 * TAU) * n * .045, Math.sin(i / 16 * TAU) * n * .045);
      y.drawImage(IMG[id], pad, pad, n - pad * 2, n - pad * 2);
      SP[id] = b;
    }
    SP.n = n;
  }
  function spr(id, x, y, size, rot = 0) {
    const s = SP[id]; if (!s) return;
    if (!rot) return g.drawImage(s, x - size / 2, y - size / 2, size, size);
    g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(s, -size / 2, -size / 2, size, size); g.restore();
  }

  /* ---------- 锅 ---------- */
  function box(c, x, y, hw, hh, r) { c.beginPath(); c.roundRect(x - hw, y - hh, hw * 2, hh * 2, Math.min(r, hw, hh)); }
  let potImg;
  function paintPot() {
    potImg = sheetOf(cv.width, cv.height);
    const c = potImg.getContext('2d'), s = skin('pot'), { x, y, hw, hh, r } = pot;
    c.scale(K * DPR, K * DPR);
    c.fillStyle = '#c98508'; box(c, x, y + 12, hw + 13, hh + 13, r + 13); c.fill();
    const m = c.createLinearGradient(0, y - hh, 0, y + hh);
    m.addColorStop(0, '#6d6a72'); m.addColorStop(.5, '#3a363d'); m.addColorStop(1, '#1d1a20');
    c.fillStyle = m; c.strokeStyle = Art.INK; c.lineWidth = 3;
    box(c, x, y, hw + 13, hh + 13, r + 13); c.fill(); c.stroke();
    c.strokeStyle = '#a9a5b0'; c.lineWidth = 3; box(c, x, y, hw + 8, hh + 8, r + 8); c.stroke();
    c.save(); box(c, x, y, hw + 2, hh + 2, r + 2); c.clip();
    const fill = (a, b) => { const q = c.createRadialGradient(x, y - hh * .25, 20, x, y, hh * 1.15); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    c.fillStyle = fill(...s.c); c.fillRect(0, y - hh - 4, 390, hh * 2 + 8);
    if (s.c2) {
      const cut = () => { c.moveTo(x, y - hh - 9); c.bezierCurveTo(x + 150, y - hh * .5, x - 150, y + hh * .5, x, y + hh + 9); };
      c.beginPath(); cut(); c.lineTo(420, y + hh + 9); c.lineTo(420, y - hh - 9); c.fillStyle = fill(...s.c2); c.fill();
      c.beginPath(); cut(); c.lineWidth = 9; c.strokeStyle = '#3a363d'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#a9a5b0'; c.stroke();
    }
    if (s.nine) for (const w of [9, 3]) {
      c.strokeStyle = w > 5 ? '#3a363d' : '#a9a5b0'; c.lineWidth = w; c.beginPath();
      for (const q of [-1, 1]) { c.moveTo(x + q * hw / 3, y - hh - 4); c.lineTo(x + q * hw / 3, y + hh + 4); c.moveTo(x - hw - 4, y + q * hh / 3); c.lineTo(x + hw + 4, y + q * hh / 3); } c.stroke();
    }
    let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {          // 油花
      const px = x + (R() * 2 - 1) * hw, py = y + (R() * 2 - 1) * hh, q = 3 + R() * 13;
      c.globalAlpha = .28; c.fillStyle = s.oil; c.beginPath(); c.arc(px, py, q, 0, TAU); c.fill();
      c.globalAlpha = .5; c.strokeStyle = s.oil; c.lineWidth = 1.5; c.stroke();
    }
    for (let i = 0; i < 60; i++) {          // 花椒和干辣椒
      const px = x + (R() * 2 - 1) * hw, py = y + (R() * 2 - 1) * hh, a = R() * 6;
      c.globalAlpha = .55; c.fillStyle = c.strokeStyle = s.bit;
      if (i % 4) { c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill(); }
      else { c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 13, py + Math.sin(a) * 13); c.stroke(); }
    }
    c.globalAlpha = .35; c.strokeStyle = '#000'; c.lineWidth = 16; box(c, x, y - 2, hw + 6, hh + 8, r + 6); c.stroke();
    c.restore();
  }

  /* ---------- 一局的状态 ---------- */
  const G = { state: 'home', paused: false, foods: [], sticks: [], plate: [], fx: [], texts: [], q: [], aim: 0, shake: 0, score: 0, t: 0 };
  const bubbles = Array.from({ length: 26 }, () => ({ x: 0, y: 0, t: rnd(0, 1), v: 1, r: 4 }));
  const after = (t, fn) => G.q.push({ t, fn });
  const M = () => G.cfg;

  function start(mode, lv) {
    G.mode = mode; G.cfg = { ...Core.MODES[mode] }; G.lv = lv;
    if (mode === 'quest') Object.assign(G.cfg, Meta.QUEST[lv - 1]);
    if (mode === 'daily') Object.assign(G.cfg, Meta.twistOf(today()));
    st('games'); if (mode === 'daily') { st('dailies'); if (store.daily.d !== today()) { store.daily = { d: today(), best: 0, paid: 0 }; st('dailyDays'); } }
    if (new Date().getHours() >= 23) st('night');
    Object.assign(G, {
      state: 'aim', paused: false, foods: [], sticks: [], plate: [], fx: [], texts: [], q: [], banner: null, hold: null, fly: null,
      aim: 0, shake: 0, score: 0, t: 0, cap: M().cap || C.plate, energy: 0, streak: 0, miss: 0, best: 0, clears: 0, shots: 0, freeze: 0,
      dbl: 0, boilT: 0, fireT: 0, left: M().sticks || 0, time: M().time || 0, level: 1, spawnT: 0, nearT: 0, lastBag: 0, hammer: 0, last: null, held: false, old: mode === 'daily' ? store.daily.best : store.best[mode] || 0,
      goals: { ...M().need }, count: 0, bags: 0, used: 0, saved: 0, saveClears: 0, goldNext: 0, popN: 0, cust: [], hearts: M().hearts || 0, served: 0, tips: 0, custT: .4, tool: 0
    });
    const all = Object.keys(Core.FOODS).sort(() => Math.random() - .5);
    G.kinds = M().pool ? M().pool.slice() : all.slice(0, M().kinds); G.rest = all.filter(k => !G.kinds.includes(k));
    layout(); show('hud');
    for (let i = 0; i < M().foods; i++) spawn(true);
    Sound.hot = false; Sound.music(true); strip(); hud(); idle();
  }
  function goHome() {
    Object.assign(G, { state: 'home', paused: false, mode: 'endless', cfg: Core.MODES.endless, foods: [], sticks: [], plate: [], fx: [], texts: [], q: [], banner: null, hold: null, fly: null, level: 1, freeze: 0, kinds: Object.keys(Core.FOODS), boilT: 0, demo: 1.5, shake: 0 });
    layout(); show('home'); renderHome(); Sound.music(false);
    for (let i = 0; i < 17; i++) spawn(true);
  }
  const show = id => { for (const s of ['home', 'hud']) $(s).hidden = s !== id; $('pick').hidden = true; $('hint').hidden = true; $('tools').hidden = true; $('strip').hidden = true; };

  /* ---------- 食材 ---------- */
  const tight = () => G.state !== 'home' && G.plate.length >= G.cap - 4;
  const wantFoods = () => G.state === 'home' ? 17 : G.boilT > 0 ? 24 : M().foods + (G.mode === 'endless' ? Math.min(11, (G.level - 1) * 1.5 | 0) : 0);
  const drift = () => G.state === 'home' ? 12 : M().drift + (G.mode === 'endless' ? Math.min(40, (G.level - 1) * 4) : 0);
  function spawn(now) {
    const sp = G.foods.filter(f => !isFood(f.k)).length;
    let k;
    if ((!now || M().special > .3) && !(G.boilT > 0) && sp < (M().specialMax || C.specialMax) && Math.random() < (M().special ?? C.special) * (tight() ? 1.6 : 1)) k = Core.rollSpecial(M().bagW);
    else {
      // 锅里少的种类多补一点，免得想串的一直不来
      const n = {}; G.kinds.forEach(x => n[x] = 0); G.foods.forEach(f => n[f.k]++);
      const low = Math.min(...G.kinds.map(x => n[x]));
      k = pick(Math.random() < .5 ? G.kinds.filter(x => n[x] === low) : G.kinds);
      // 盘子快满时，多补一点盘尾的食物，给人留条活路
      const tail = !now && tight() && kinds().filter(isFood).pop();
      if (tail && Math.random() < C.mercy) k = tail;
      // 客人点的、关卡要的，也多来一点
      const want = G.state === 'home' ? [] : [...G.cust.flatMap(c => c.want.filter((_, i) => !c.got[i])), ...Object.keys(G.goals).filter(q => G.goals[q] > 0)];
      if (want.length && Math.random() < .3) k = pick(want);
    }
    let x, y, best = -1;
    for (let i = 0; i < 14; i++) {
      const a = pot.x + rnd(-1, 1) * (pot.hw - 28), b = pot.y + rnd(-1, .62) * (pot.hh - 28);
      if (Core.wall(pot, a, b).d > -27) continue;
      let d = 999; for (const f of G.foods) d = Math.min(d, Math.hypot(f.x - a, f.y - b));
      if (d > best) { best = d; x = a; y = b; }
      if (d > 50) break;
    }
    if (best < 0) { x = pot.x; y = pot.y; }
    G.foods.push({ k, x, y, vx: 0, vy: 0, a: rnd(0, TAU), ph: rnd(0, TAU), in: now ? 1 : 0 });
  }
  function moveFoods(dt) {
    const sp = drift(), fs = G.foods, still = G.freeze > 0;
    for (const f of fs) {
      if (f.in < 1) { f.in = Math.min(1, f.in + dt * 3.2); if (f.in === 1) ring(f.x, f.y); continue; }
      if (still) continue;
      f.a += rnd(-2.2, 2.2) * dt;
      f.vx += (Math.cos(f.a) * sp - f.vx) * dt * 2; f.vy += (Math.sin(f.a) * sp - f.vy) * dt * 2;
      const dx = f.x - launch.x, dy = f.y - launch.y, d = Math.hypot(dx, dy);
      if (d < 75) { f.x += dx / d * 40 * dt; f.y += dy / d * 40 * dt; f.a = Math.atan2(dy, dx); }
      f.x += f.vx * dt; f.y += f.vy * dt;
      for (const e of pot.bumps) { const ex = f.x - e.x, ey = f.y - e.y, ed = Math.hypot(ex, ey) || 1; if (ed < 48) { f.x = e.x + ex / ed * 48; f.y = e.y + ey / ed * 48; f.a = Math.atan2(ey, ex); } }
      const w = Core.wall(pot, f.x, f.y);
      if (w.d > -27) { f.x -= w.nx * (w.d + 27); f.y -= w.ny * (w.d + 27); f.a = Math.atan2(-w.ny, -w.nx) + rnd(-1, 1); }
    }
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
      const a = fs[i], b = fs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d < 50 && !still) { const p = (50 - d) * Math.min(.5, dt * 8); a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; }
    }
    if ((G.spawnT -= dt) <= 0 && fs.length < wantFoods()) { spawn(); G.spawnT = G.boilT > 0 ? .1 : .32; }
  }

  /* ---------- 竹签 ---------- */
  function shoot(demo) {
    const a = G.aim;
    G.sticks.push({ x: launch.x, y: launch.y, vx: Math.sin(a), vy: -Math.cos(a), ang: a, n: 0, items: [], gold: 0, pop: demo || G.boilT > 0, demo, age: 0 });
    if (demo) return;
    if (G.goldNext && !(G.boilT > 0)) { G.sticks[G.sticks.length - 1].gold = C.gold; G.goldNext = 0; Sound.fx('gold'); }
    G.hammer = 1; G.shots++; Sound.fx('shoot');
    if (G.boilT > 0) return;
    if (M().sticks) G.left--;
    G.state = 'fly'; $('hint').hidden = true; tools(); hud();
  }
  function flyStick(s, dt) {
    s.age += dt;
    if (s.gold > 0 && (s.gold -= dt) <= 0) return endStick(s);
    const want = Math.atan2(s.vx, -s.vy); let da = want - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); s.ang += da * Math.min(1, dt * 22);
    let dist = C.speed * (s.gold > 0 ? 1.35 : 1) * dt;
    while (dist > 0) {
      if (Core.advance(pot, s, Math.min(5, dist), 5)) {
        if (s.egg) { s.egg.t = 0; if (!s.demo) st('bumped'); s.egg = null; }
        s.hits = (s.hits || 0) + 1; if (!s.demo) { st('bounces'); if (!s.pop && !(s.gold > 0)) mx('bounceMax', Math.min(s.hits, (M().bounces || C.bounces))); }
        if (!(s.gold > 0) && ++s.n > (s.pop ? C.bounces : M().bounces || C.bounces)) return endStick(s);
        if (!s.demo) Sound.fx('bounce'); sparks(s.x, s.y, '#fff3b0', 5);
      }
      dist -= 5;
      for (let i = G.foods.length - 1; i >= 0; i--) {
        const f = G.foods[i];
        if (f.in < 1 || Math.hypot(f.x - s.x, f.y - s.y) > 27) continue;
        G.foods.splice(i, 1); stab(s, f);
        if (s.items.length >= C.carry) return endStick(s);
      }
    }
    if (s.gold > 0 && Math.random() < .6) sparks(s.x, s.y, '#ffe14d', 1);
  }
  function stab(s, f) {
    sparks(f.x, f.y, skin('pot').oil, 6);
    if (s.demo) return;
    buzz(8);
    if (s.pop || (s.gold > 0 && isFood(f.k))) {        // 沸腾、黄金竹签：串到就得分
      add(isFood(f.k) ? C.popped : C.popped * 3, f.x, f.y, 24);
      if (s.gold > 0) addOil(1.5);
      if (isFood(f.k)) { got(f.k); serve(f.k, f.x, f.y); } if (s.pop) G.popN++;
      coins(f.x, f.y, 2); Sound.fx('pop'); return;
    }
    if (!isFood(f.k)) { st('specials'); if (f.k === 'dragon') st('dragon'); }
    if (f.k === 'ice') { G.freeze = C.freeze; Sound.fx('ice'); text('冻起！5 秒', f.x, f.y - 24, 26, '#dff6ff'); sparks(f.x, f.y, '#bfefff', 16); return; }
    if (f.k === 'gold') { s.gold = C.gold; Sound.fx('gold'); text('黄金竹签！', f.x, f.y - 24, 28, '#ffe14d'); sparks(f.x, f.y, '#ffe14d', 18); return; }
    s.items.push(f.k); Sound.fx('stab', s.items.length - 1);
    if (G.mode === 'pinball' && s.n) add(15 * s.n, f.x, f.y - 20, 22);
    if (s.items.length === C.carry) { st('full5'); add(C.fullStick, s.x, s.y); line('full5'); }
  }
  function endStick(s) {
    s.dead = true;
    if (s.pop) return;
    Sound.fx('back');
    G.stickFrom = { x: s.x, y: s.y, a: s.ang, t: 0 };
    if (!s.items.length) { if (!(s.age > 0 && s.gold)) { text('串了个空气', pot.x, pot.y, 28, '#fff'); st('air'); } G.state = 'place'; return after(.2, () => endPlace(false)); }
    G.hold = s.items; if (s.items.length === 1) st('single');
    const same = s.items.every(k => k === s.items[0]);
    G.state = 'hold';
    if (same) { G.state = 'place'; return after(.3, () => place(false)); }
    fillPick(); G.pickAt = performance.now(); $('pick').hidden = false;
  }
  function fillPick() {
    const im = a => a.map(k => `<img alt="${nameOf(k)}" src="${Art.uri(k)}">`).join('');
    $('bFwd').lastElementChild.innerHTML = im(G.hold);
    $('bRev').lastElementChild.innerHTML = im(G.hold.slice().reverse());
  }

  /* ---------- 放进餐盘 ---------- */
  const kinds = () => G.plate.map(p => p.k);
  const cols = () => Math.ceil(G.cap / 2);        // 餐盘两排，从左到右、先上后下，上排末尾和下排开头算挨着
  const slotW = () => Math.min(58, 358 / cols());
  const slotX = i => 195 + (i % cols() - (cols() - 1) / 2) * slotW();
  const plateY = () => VH - 58;
  const slotY = i => plateY() + (i < cols() ? -21.5 : 21.5);
  function choose(rev) {
    if (G.state !== 'hold' || G.paused || performance.now() - G.pickAt < 260) return;
    Sound.fx('tap'); if (rev) st('revs'); place(rev);
  }
  function place(rev) {
    $('pick').hidden = true; G.state = 'place';
    const order = rev ? G.hold.slice().reverse() : G.hold.slice();
    G.last = { plate: kinds(), order, cap: G.cap }; G.queue = order.slice(); G.cleared = 0; G.hold = order.slice();
    next();
  }
  function next() {
    if (!G.queue.length) {
      G.hold = null;
      if (G.tool) { G.tool = 0; return rest(); }
      return endPlace(G.cleared > 0);
    }
    const k = G.queue.shift(); G.hold = G.queue.slice();
    const c = wants(k);
    if (c) {                                   // 客人点了这个，直接端走
      G.fly = { k, t: 0, x0: 145, y0: shelf + 22, x1: custX(c), y1: 128 };
      return after(.19, () => { G.fly = null; if (!serve(k, custX(c), 150)) { put(k); return settle(check); } G.cleared = G.cleared || .5; after(.05, next); });
    }
    G.fly = { k, t: 0, x0: 195 - 50, y0: shelf + 22, x1: isFood(k) || k === 'garlic' ? slotX(G.plate.length) : 195, y1: isFood(k) || k === 'garlic' ? slotY(G.plate.length) : plateY() - 30 };
    after(.19, () => { G.fly = null; isFood(k) || k === 'garlic' ? (put(k), settle(check)) : effect(k); });
  }
  function put(k) { const i = G.plate.length; G.plate.push({ k, x: slotX(i), y: slotY(i), t: 0 }); Sound.fx('put'); buzz(6); }
  function check() {
    if (G.plate.length >= G.cap) return lose();
    if (G.plate.length >= G.cap - 3 && G.nearT <= 0) { G.nearT = 25; line('near'); if (store.tools.scoop && G.used < Meta.TOOL_MAX && store.plays < 8) G.tip = '盘子快满了，可以用漏勺'; }
    after(.05, next);
  }
  function kill(idx, color) {             // 从餐盘拿掉这些位置
    idx.forEach(i => { const p = G.plate[i]; sparks(p.x, p.y, color || '#ffe14d', 9); sprite(p.k, p.x, p.y); if (isFood(p.k)) got(p.k); });
    G.plate = G.plate.filter((_, i) => !idx.includes(i));
  }
  function settle(done) {
    const m = Core.findMatch(kinds());
    if (!m) return done();
    const idx = []; for (let i = m[0]; i < m[1]; i++) { idx.push(i); G.plate[i].hot = 1; }
    after(.16, () => {
      const n = idx.length, was = G.plate.length, mid = (slotX(m[0]) + slotX(m[1] - 1)) / 2;
      kill(idx); G.clears++; G.cleared = Math.floor(G.cleared) + 1; st('clears'); if (G.cleared === 2) st('dbl'); if (G.cleared === 3) st('tri'); if (was >= G.cap - 1) st('edge'); if (G.saved) mx('afterSave', ++G.saveClears); G.streak++; G.miss = 0; G.best = Math.max(G.best, G.streak); mx('combo', G.streak);
      add((C.score[Math.min(5, n)]) * G.cleared * (1 + .2 * Math.min(10, G.streak - 1)), mid, slotY(m[0]) - 36, 34);
      addOil(C.energyPerClear + (G.cleared - 1) * 10 + (n - 3) * 5);
      Sound.fx('clear', G.streak - 1); buzz(20); G.shake = Math.max(G.shake, 4);
      if (!G.plate.length) { add(C.emptyPlate, 195, plateY() - 70, 30); line('empty'); st('empty'); }
      else if (G.streak === 3) line('three');
      else if (G.streak === 5 || (G.streak > 5 && G.streak % 5 === 0)) line('five');
      else if (G.cleared > 1) banner('二连消！');
      else if (G.streak > 1) banner(G.streak + ' 连消！', 24);
      hud(); after(.14, () => settle(done));
    });
  }
  function zap(idx, color) { const n = idx.length; if (n) { kill(idx, color); add(n * C.zapped, 195, plateY() - 46, 28); addOil(n * 2); } }
  function effect(k) {
    const P = G.plate, all = () => P.map((_, i) => i), then = (t = .3) => after(t, () => settle(check));
    G.shake = 8;
    if (k === 'devil') {
      Sound.fx('boom'); banner('魔鬼辣椒！');
      zap(all().sort(() => Math.random() - .5).slice(0, 3), '#b45cff'); then();
    } else if (k === 'dragon') {
      Sound.fx('dragon'); zap(all(), '#3ce0a0'); add(200, 195, plateY() - 76, 30); line('empty'); then(.5);
    } else if (k === 'cracker') {
      const ks = [...new Set(kinds())];
      if (ks.length < 2) return crack(ks[0]);
      G.state = 'pick'; G.pickAt = performance.now(); hint('点盘子里的一种食物，炸光它');
    } else {                                   // 福袋
      Sound.fx('bag'); text('福袋开起……', 195, plateY() - 60, 26, '#ffd0ef');
      after(.55, () => openBag(Core.rollBag()));
    }
  }
  function crack(k) {
    G.state = 'place'; hint(''); Sound.fx('cracker'); G.shake = 9; buzz([20, 30, 20, 30, 40]);
    for (let i = 0; i < 4; i++) sparks(rnd(60, 330), plateY(), pick(['#ffd21f', '#ff4a2a', '#fff']), 10);
    zap(G.plate.map((p, i) => p.k === k ? i : -1).filter(i => i >= 0), '#ff4a2a');
    if (!k) add(C.zapped * 2, 195, plateY() - 46);
    after(.3, () => settle(check));
  }
  function openBag(id) {
    G.lastBag = id; st('bags'); mx('bagMax', ++G.bags); strip(); if (id === 'junk') st('junk'); const b = Core.BAG.find(x => x.id === id), bad = id === 'junk';
    banner(b.text); Sound.fx(bad ? 'bad' : 'win'); if (!bad) coins(195, plateY() - 30, 12);
    if (id === 'clear') { zap(G.plate.map((_, i) => i), '#ff6cc4'); Sound.voice('empty'); }
    if (id === 'double') G.dbl = C.doubleSticks + 1;     // 这一签也算
    if (id === 'slot') { if (G.cap < C.plateMax) G.cap++; else add(300, 195, plateY() - 50); }
    if (id === 'garlic') {
      // 奖励不该害人：能凑成一组就插到那里；快满了就把最后一个换成金蒜
      const p = kinds(); let at = p.length;
      for (let i = 0; i <= p.length; i++) { const q = p.slice(); q.splice(i, 0, 'garlic'); if (Core.findMatch(q)) { at = i; break; } }
      if (at === p.length && p.length >= G.cap - 1 && !Core.findMatch([...p, 'garlic'])) { G.plate.pop(); at = p.length - 1; }
      G.plate.splice(at, 0, { k: 'garlic', x: slotX(at), y: slotY(at), t: 0 });
    }
    if (id === 'junk') {
      const two = [pick(G.kinds), pick(G.kinds)];
      G.last = { junk: true, order: two };
      return after(.4, () => { put(two[0]); settle(() => G.plate.length >= G.cap ? lose() : (put(two[1]), settle(check))); });
    }
    hud(); after(.45, () => settle(check));
  }
  function endPlace(hit) {
    if (!hit && ++G.miss >= C.streakGrace && G.streak) { if (G.streak > 2) text('连消断了', 195, plateY() - 50, 22, '#fff'); G.streak = 0; }
    if (G.dbl > 0) G.dbl--;
    if (G.mode === 'endless') {
      const lv = 1 + (G.clears / 5 | 0);
      if (lv > G.level) { G.level = lv; if (G.rest.length && lv % 2 === 0) { const k = G.rest.pop(); G.kinds.push(k); banner('加菜：' + Core.FOODS[k]); } else text('火力加大！', pot.x, pot.y, 30, '#ffe14d'); }
    }
    rest();
  }
  function rest() {
    G.state = 'aim';
    if (G.energy >= 100) return boil();
    idle(); hud();
  }
  function idle() {
    if (G.state !== 'aim') return;
    if (G.mode === 'quest' && goalDone()) return over(false);
    if (G.mode === 'order' && G.hearts <= 0) return over(false);
    tools(); hint(G.tip || ''); G.tip = '';
    if (M().sticks && G.left <= 0) return over(false);
    if (store.plays < 2 && G.shots < 2) hint(G.shots ? '串的时候点一下屏幕，提前收签' : '按住锅瞄准，松手就发射');
  }
  const hint = s => { $('hint').hidden = !s; $('hint').textContent = s; };

  /* ---------- 红油沸腾 ---------- */
  function addOil(n) { if (!(G.boilT > 0)) G.energy = Math.min(100, G.energy + n * (M().oil || 1)); }
  function boil() {
    G.boilT = C.boil; G.state = 'boil'; st('boils'); G.popN = 0; tools(); G.fireT = .5;
    if (G.plate.length) zap(G.plate.map((_, i) => i), '#ff9a1f');   // 开锅时把餐盘也冲干净 G.energy = 100; G.shake = 14; Sound.hot = true; Sound.fx('boil'); buzz([40, 40, 80]);
    G.held = false; banner('红油沸腾！', 52); hint('按住不放，连着射！');
  }
  function endBoil() { mx('boilMax', G.popN); G.boilT = 0; G.energy = 0; G.state = 'aim'; G.held = false; G.sticks = []; Sound.hot = false; hint(''); idle(); hud(); }

  /* ---------- 得分和结算 ---------- */
  function add(n, x, y, size = 26) {
    const m = (G.dbl > 0 ? 2 : 1) * (G.boilT > 0 ? C.boilMult : 1); n = Math.round(n * m);
    G.score += n; if (G.mode === 'quest') strip(); text('+' + n, x, y, m > 1 ? size * 1.15 : size, m > 1 ? '#ffe14d' : '#fff'); hud();
  }
  function lose() {
    G.state = 'ask'; G.shake = 16; Sound.fx('lose'); buzz([60, 40, 120]); line('lose'); tools();
    G.plate.forEach(p => p.hot = 2);
    const free = !S.saves;
    if (Bot.on || G.saved || !(free || store.coins >= Meta.REVIVE)) return after(1.25, () => { G.state = 'over'; over(true); });
    after(1.1, () => sheet(`<h2>抢救一下？</h2><p class="why">${why()}</p><p>舀走盘子里最后 6 个，接着串。一局只能抢救一次。</p>
      <button class="go" data-do="save">${free ? '第一次不要钱' : ic('coin', Meta.REVIVE) + '抢救'}</button><button class="btn" data-do="dead">算了</button>`, 400));
  }
  function rescue() {
    if (S.saves) { store.coins -= Meta.REVIVE; } st('saves'); save();
    G.saved = 1; G.state = 'place'; G.plate.forEach(p => p.hot = 0); Sound.fx('win');
    const n = G.plate.length; zap(G.plate.map((_, i) => i).slice(Math.max(0, n - 6)), '#dfe6ec'); banner('捞回来了！');
    after(.4, () => settle(check));
  }
  function why() {
    if (G.mode === 'order') return '客人没点的，莫串那么多';
    const L = G.last, im = k => `<img alt="${nameOf(k)}" src="${Art.uri(k)}">`;
    if (!L) return '';
    if (L.junk) return '福袋塞进来两个，硬是把盘子撑爆了';
    const back = Core.simulate(L.plate, L.order.slice().reverse(), L.cap);
    if (L.order.length > 1 && back && !back.lose) return '要是反着放，这一把就活了！';
    for (let n = L.order.length - 1; n > 0; n--) {
      for (const o of [L.order.slice(0, n), L.order.slice(0, n).reverse()]) { const r = Core.simulate(L.plate, o, L.cap); if (r && !r.lose) return `就是多串了 ${L.order.slice(n).map(im).join('')}，不然还稳得起`; }
    }
    const p = kinds();
    for (let i = 1; i < p.length; i++) if (p[i] === p[i - 1]) return `就差一个 ${im(p[i])} 就消了`;
    return '盘子塞满了，下一把少串点';
  }
  function over(lost) {
    G.state = 'over'; hint(''); tools(); $('pick').hidden = true; Sound.music(false); Sound.hot = false;
    const Q = G.mode === 'quest', win = Q && !lost && goalDone();
    if (win) G.score += G.left * 100;
    const won = Math.floor(Math.min(G.score, 4000) / C.coinPer + Math.max(0, G.score - 4000) / C.coinPer / 5) + G.tips, day = G.mode === 'daily', rec = !Q && G.score > G.old;
    earn(won); store.plays++; if (lost) { st('lost'); if (/反着放/.test(why())) st('wrongWay'); }
    if (G.mode === 'rage' && !lost) st('rageEnd');
    mx('servedMax', G.served);
    if (rec) { if (day) store.daily.best = G.score; else store.best[G.mode] = G.score; }
    let extra = '', title = lost ? '喊你莫贪嘛！' : G.mode === 'rage' ? '时间到！' : G.mode === 'order' ? '客人都跑了！' : '签子耍完了！';
    if (day && !store.daily.paid) { store.daily.paid = 1; give(Meta.DAILY); extra = `<p>今天第一锅 ${prize(Meta.DAILY)}</p>`; }
    if (Q) {
      if (win) {
        const n = Meta.stars(G.left, M().sticks), old = store.stars[G.lv] || 0, plus = Math.max(0, n - old);
        store.stars[G.lv] = Math.max(n, old); st('wins'); mx('quest', G.lv); earn(plus * 10); title = '过关！';
        extra = `<p class="stars">${[1, 2, 3].map(i => `<img class="${i <= n ? '' : 'off'}" alt="" src="${Art.uri('star')}">`).join('')}</p>${plus ? `<p>新得 ${plus} 颗星 ${ic('coin', plus * 10)}</p>` : ''}`;
        Sound.voice('five');
      } else { title = lost ? title : '差一点点！'; extra = `<p class="why">${lost ? why() : '还差 ' + goalLeft()}</p>`; }
    } else if (lost) extra += `<p class="why">${why()}</p>`;
    save(); if (!lost) Sound.fx('win'); dirty = 1;
    const next = win && G.lv < Meta.QUEST.length;
    sheet(`<h2>${title}</h2>${Q ? `<p>第 ${G.lv} 关</p>` : `<p class="big">${G.score}</p><p>${rec ? '新纪录！' : '最高 ' + Math.max(G.old, G.score)}</p>`}${extra}
      <div class="row"><div><b>${G.mode === 'order' ? G.served : G.clears}</b><span>${G.mode === 'order' ? '端出几份' : '消除'}</span></div><div><b>${G.best}</b><span>最长连消</span></div><div><b>+${won}</b><span>金币</span></div></div>
      <button class="go" data-do="${next ? 'next' : 'again'}">${next ? '下一关' : '再来一把'}</button><div class="two"><button class="btn" data-do="${Q ? 'map' : 'ach'}">${Q ? '选关' : '看成就'}</button><button class="btn" data-do="home">回首页</button></div>`, 450);
  }

  /* ---------- 关卡目标、客人 ---------- */
  function got(k, n = 1) { st('foods', n); if (G.goals[k] > 0) { G.goals[k] = Math.max(0, G.goals[k] - n); strip(); } }
  const goalNow = () => ({ clear: G.clears, score: G.score, bag: G.bags })[M().goal[0]];
  const goalDone = () => M().goal ? goalNow() >= M().goal[1] : Object.values(G.goals).every(n => n <= 0);
  const goalLeft = () => M().goal ? Meta.GOAL[M().goal[0]] + ' ' + (M().goal[1] - goalNow()) : Object.keys(G.goals).filter(k => G.goals[k] > 0).map(k => ic(k, '×' + G.goals[k])).join('');
  const custX = c => 72 + G.cust.indexOf(c) * 123;
  const wants = k => G.mode === 'order' && isFood(k) && G.cust.find(c => !c.bye && c.want.some((w, i) => w === k && !c.got[i]));
  function serve(k, x, y) {
    const c = wants(k); if (!c) return false;
    c.got[c.want.findIndex((w, i) => w === k && !c.got[i])] = 1; got(k); add(30, x, y, 22); addOil(3); Sound.fx('stab', 3);
    if (c.got.filter(Boolean).length === c.want.length) {
      c.bye = .7; c.ok = 1; G.served++; G.tips += 2; st('served'); add(40 * c.want.length, custX(c), 175, 30); coins(custX(c), 140, 8); Sound.fx('win');
      if (G.served % 5 === 0 && G.rest.length && G.kinds.length < 8) { const q = G.rest.pop(); G.kinds.push(q); banner('加菜：' + Core.FOODS[q]); }
    }
    strip(); return true;
  }
  function tickOrder(dt) {
    let ch = 0;
    for (const c of G.cust) {
      if (c.bye) { if ((c.bye -= dt) <= 0) { c.gone = 1; ch = 1; } continue; }
      if (G.freeze > 0 || G.boilT > 0 || G.state === 'pick') continue;
      if ((c.t -= dt) <= 0) { c.bye = .9; G.hearts--; Sound.fx('bad'); text('不等了！', custX(c), 176, 26, '#ffb3a3'); G.shake = 8; ch = 1; if (G.hearts <= 0 && G.state === 'aim') { strip(); return over(false); } }
    }
    const i = G.cust.findIndex(c => c.gone);
    if (i >= 0) G.cust[i] = newCust(); else if (G.cust.length < 3 && (G.custT -= dt) <= 0) { G.custT = 4; G.cust.push(newCust()); ch = 1; }
    if (ch) strip();
    document.querySelectorAll('#strip u').forEach((u, i) => { const c = G.cust[i]; if (c) u.style.transform = `scaleX(${Math.max(0, c.t / c.T)})`; });
  }
  function newCust() {
    const n = clamp(2 + (Math.random() * (1 + G.served / 8) | 0), 2, 3), T = Math.max(13, 58 - G.served * 1.1);
    return { who: Math.random() * 4 | 0, want: Array.from({ length: n }, () => pick(G.kinds)), got: [], t: T, T };
  }
  function strip() {
    const s = $('strip'); if (G.state === 'home' || !M().strip) { s.hidden = true; return; }
    s.hidden = false; s.className = G.mode;
    if (G.mode === 'order') s.innerHTML = [0, 1, 2].map(i => { const c = G.cust[i]; return c ? `<div class="${c.ok ? 'ok' : c.bye ? 'bad' : ''}"><img class="who" alt="${Meta.CUSTOMERS[c.who]}" src="${Art.uri('c' + c.who)}"><span>${c.want.map((k, j) => `<img class="${c.got[j] ? 'got' : ''}" alt="${nameOf(k)}" src="${Art.uri(k)}">`).join('')}</span><em><u></u></em></div>` : '<div class="no"></div>'; }).join('');
    else { const q = M().goal; s.innerHTML = `<b>第 ${G.lv} 关</b>` + (q ? `<span>${Meta.GOAL[q[0]]} ${Math.min(q[1], goalNow())} / ${q[1]}</span>` : Object.keys(G.goals).map(k => `<span class="${G.goals[k] ? '' : 'done'}">${ic(k)}${G.goals[k] || '够了'}</span>`).join('')); }
  }

  /* ---------- 局内道具 ---------- */
  function tools() {
    const on = G.state === 'aim' && G.used < Meta.TOOL_MAX, el = $('tools');
    el.hidden = !on; if (!on) return;
    el.innerHTML = Object.keys(Meta.TOOLS).map(k => store.tools[k] ? `<button data-tool="${k}" class="${k === 'gold' && G.goldNext ? 'sel' : ''}" aria-label="${Meta.TOOLS[k].name}"><img alt="" src="${Art.uri(k)}"><b>${store.tools[k]}</b></button>` : '<i></i>').join('');
  }
  function useTool(k) {
    if (G.state !== 'aim' || G.paused || !store.tools[k] || G.used >= Meta.TOOL_MAX) return;
    if (k === 'gold') { if (G.goldNext) return; G.goldNext = 1; hint('下一签是黄金签'); }
    else {
      if (!G.plate.length) return hint('盘子是空的，先留着');
      G.state = 'place'; G.tool = 1; G.queue = []; G.cleared = 0;
      if (k === 'scoop') { const n = G.plate.length; Sound.fx('back'); banner('漏勺一舀！'); zap(G.plate.map((_, i) => i).slice(-3), '#dfe6ec'); after(.3, () => settle(check)); }
      else effect('cracker');
    }
    store.tools[k]--; G.used++; st('tools'); save(); tools();
  }

  /* ---------- 特效 ---------- */
  const buzz = p => { if (store.sound.fx) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
  const room = () => G.fx.length < 260;
  function sparks(x, y, c, n) { for (; n-- > 0 && room();) { const a = rnd(0, TAU), v = rnd(40, 210); G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 420, t: 0, l: rnd(.3, .65), c, r: rnd(2, 5) }); } }
  function coins(x, y, n) { for (; n-- > 0 && room();) G.fx.push({ x, y, vx: rnd(-120, 120), vy: rnd(-330, -150), g: 760, t: 0, l: rnd(.6, .95), coin: 1, r: rnd(6, 9) }); }
  function sprite(k, x, y) { if (room()) G.fx.push({ x, y, vx: rnd(-90, 90), vy: rnd(-380, -250), g: 900, t: 0, l: .8, k, r: 20, w: rnd(-8, 8) }); }
  function ring(x, y) { if (room()) G.fx.push({ x, y, vx: 0, vy: 0, g: 0, t: 0, l: .45, ring: 1, r: 26 }); }
  function text(s, x, y, size = 26, c = '#fff') { if (G.texts.length > 14) G.texts.shift(); G.texts.push({ s, x: clamp(x, 56, 334), y, size, c, t: 0 }); }
  function banner(s, size = 40) { G.banner = { s, size: Math.min(size, 340 / s.length), t: 0 }; }
  function line(id) { banner(Sound.LINES[id].text, 46); Sound.voice(id); }

  /* ---------- 每一帧 ---------- */
  function update(dt) {
    G.t += dt; if (dirty) checkAch();
    for (const e of pot.bumps) e.t = Math.min(1, e.t + dt * 4);
    for (const f of G.fx) { f.t += dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    G.fx = G.fx.filter(f => f.t < f.l);
    for (const t of G.texts) t.t += dt; G.texts = G.texts.filter(t => t.t < 1);
    if (G.banner && (G.banner.t += dt) > 1.5) G.banner = null;
    G.shake = Math.max(0, G.shake - dt * 32); G.hammer = Math.max(0, (G.hammer || 0) - dt * 5);
    for (const b of bubbles) if ((b.t += dt * b.v * (G.boilT > 0 ? 3 : 1)) > 1) { b.t = 0; b.v = rnd(.6, 1.4); b.r = rnd(4, 11) * (G.boilT > 0 ? 1.7 : 1); b.x = pot.x + rnd(-1, 1) * (pot.hw - 14); b.y = pot.y + rnd(-1, 1) * (pot.hh - 14); b.ok = Core.wall(pot, b.x, b.y).d < -14; }
    if (G.freeze > 0) G.freeze -= dt;
    if (G.stickFrom) G.stickFrom.t = Math.min(1, G.stickFrom.t + dt * 5);
    if (G.fly) G.fly.t += dt / .19;
    G.plate.forEach((p, i) => { const e = Math.min(1, dt * 14); p.x += (slotX(i) - p.x) * e; p.y += (slotY(i) - p.y) * e; p.t += dt; });
    moveFoods(dt);
    for (const s of G.sticks) flyStick(s, dt);
    G.sticks = G.sticks.filter(s => !s.dead);
    const due = G.q.filter(q => (q.t -= dt) <= 0); if (due.length) { G.q = G.q.filter(q => q.t > 0); due.forEach(q => q.fn()); }

    if (G.state === 'home') { if ((G.demo -= dt) < 0) { G.demo = 3; G.aim = rnd(-.9, .9); shoot(true); } return; }
    if (G.state === 'over' || G.state === 'ask') return;
    if (G.mode === 'order') { tickOrder(dt); if (G.state === 'over') return; }
    G.nearT -= dt;
    if (G.boilT > 0) {
      G.boilT -= dt; G.fireT -= dt;
      if (G.held && G.fireT <= 0 && G.boilT > .25) { G.fireT = C.boilFire; shoot(); }
      if (Math.random() < dt * 9) coins(rnd(40, 350), -10, 1);
      if (G.boilT <= 0) endBoil();
    }
    if (M().time && G.state !== 'over') {
      const was = Math.ceil(G.time); G.time -= dt;
      if (Math.ceil(G.time) !== was && G.time < 10) Sound.fx('tap');
      if (G.time <= 0) { G.time = 0; if (G.state !== 'place') { G.hold = null; return over(false); } }
    }
    hudTick();
  }
  function hud() {
    if (G.state === 'home') return;
    $('score').textContent = G.score;
    $('sub').textContent = [G.streak > 1 ? G.streak + ' 连消' : '', G.dbl > 0 ? `得分翻倍 剩 ${Math.min(G.dbl, C.doubleSticks)} 签` : ''].filter(Boolean).join('  ');
    hudTick();
  }
  let hudKey = '';
  function hudTick() {
    const t = Math.ceil(G.time), hot = G.boilT > 0, e = hot ? G.boilT / C.boil : G.energy / 100;
    const key = [t, G.left, G.level, G.hearts, e.toFixed(hot ? 2 : 3), hot, G.mode].join();
    if (key === hudKey) return; hudKey = key;
    const s = $('stat');
    if (M().time) { s.textContent = (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); $('statl').textContent = '剩余时间'; }
    else if (M().sticks) { s.textContent = G.left; $('statl').textContent = '剩余竹签'; }
    else if (M().hearts) { s.textContent = G.hearts; $('statl').textContent = '还能气跑几个'; }
    else { s.textContent = G.level; $('statl').textContent = '第几锅'; }
    s.parentNode.classList.toggle('low', M().time ? t <= 15 : M().sticks ? G.left <= 2 : M().hearts ? G.hearts <= 1 : false);
    const o = $('oil'); o.classList.toggle('hot', hot); o.classList.toggle('half', e > .12); o.firstElementChild.style.transform = `scaleX(${e})`;
    o.lastElementChild.textContent = hot ? '沸腾 得分×5' : '红油 ' + Math.round(G.energy) + '%';
  }

  /* ---------- 画 ---------- */
  function drawStick(x, y, a, len, items, gold) {
    const s = gold ? { c: ['#fff6b0', '#ffb800'], tail: '#ff8a00' } : skin('stick');
    g.save(); g.translate(x, y); g.rotate(a);            // 尖朝上，签身往下
    g.beginPath(); g.moveTo(0, -5); g.lineTo(3.4, 8); g.lineTo(3.4, len); g.lineTo(-3.4, len); g.lineTo(-3.4, 8); g.closePath();
    g.lineWidth = 5; g.strokeStyle = Art.INK; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = s.c[1]; g.fill(); g.fillStyle = s.c[0]; g.fillRect(-3.2, 6, 3, len - 7);
    g.fillStyle = s.tail; g.fillRect(-3.4, len - 14, 6.8, 14);
    const n = items.length;
    for (let i = 0; i < n; i++) spr(items[i], 0, 22 + (n - 1 - i) * 24, 44, -a);
    g.restore();
  }
  function label(s, x, y, size, c, w = .22) {
    g.font = size + 'px SM,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = size * w; g.strokeStyle = Art.INK; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y);
  }
  function render() {
    const z = K * DPR; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, 390, VH);
    g.save();
    if (G.shake > 0 && !calm) g.translate(rnd(-1, 1) * G.shake * .5, rnd(-1, 1) * G.shake * .5);
    if (potImg) g.drawImage(potImg, 0, 0, 390, VH);
    const hot = G.boilT > 0, sk = skin('pot');
    g.save(); box(g, pot.x, pot.y, pot.hw + 1, pot.hh + 1, pot.r); g.clip();
    if (hot) { g.globalAlpha = .28 + .12 * Math.sin(G.t * 14); g.fillStyle = '#ffb300'; g.fillRect(0, 0, 390, VH); g.globalAlpha = 1; }
    for (const b of bubbles) if (b.ok) {
      g.globalAlpha = (1 - b.t) * .8; g.fillStyle = sk.oil; g.strokeStyle = '#fff3d0'; g.lineWidth = 2;
      g.beginPath(); g.arc(b.x, b.y, b.r * (.4 + b.t), 0, TAU); g.fill(); g.stroke();
    }
    if (G.freeze > 0) { g.globalAlpha = Math.min(.42, G.freeze); g.fillStyle = '#c9f0ff'; g.fillRect(0, 0, 390, VH); }
    g.globalAlpha = 1; g.restore();

    for (const f of G.foods) if (f.in >= 1) {             // 影子
      g.globalAlpha = .3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(f.x, f.y + 20, 23, 10, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    for (const f of G.foods) {
      const e = f.in, bob = e < 1 || G.freeze > 0 ? 0 : Math.sin(G.t * (hot ? 16 : 2.4) + f.ph) * (hot ? 3 : 1.8);
      const y = f.y + bob - (1 - e) * (1 - e) * 130, s = BOX * (1 + (1 - e) * .5);
      if (!isFood(f.k) && e === 1) {
        g.save(); g.translate(f.x, y); g.rotate(G.t * 1.3); g.fillStyle = '#ffe96b'; g.globalAlpha = .95;
        for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(-7, 23); g.lineTo(0, 40 + 3 * Math.sin(G.t * 6)); g.lineTo(7, 23); g.fill(); }
        g.beginPath(); g.arc(0, 0, 29, 0, TAU); g.fill(); g.restore();
      }
      g.globalAlpha = Math.min(1, e * 2); spr(f.k, f.x, y, isFood(f.k) ? s : s * .93, e < 1 ? 0 : Math.sin(G.t * 1.4 + f.ph) * .12); g.globalAlpha = 1;
    }
    for (const e of pot.bumps) { const q = 1 + .25 * Math.sin(e.t * Math.PI) * (1 - e.t); g.globalAlpha = .35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, e.y + 20, 25, 11, 0, 0, TAU); g.fill(); g.globalAlpha = 1; spr('egg', e.x, e.y, 60 * q); }
    for (const s of G.sticks) drawStick(s.x, s.y, s.ang, 146, s.items, s.gold > 0 || (s.pop && !s.demo));

    if (G.state !== 'home') { drawAim(hot); drawPlate(); }
    for (const f of G.fx) {
      const p = f.t / f.l; g.globalAlpha = 1 - p * p;
      if (f.k) spr(f.k, f.x, f.y, 44 * (1 - p * .4), f.w * f.t);
      else if (f.ring) { g.strokeStyle = '#fff3d0'; g.lineWidth = 3 * (1 - p) + .5; g.beginPath(); g.ellipse(f.x, f.y + 10, f.r * (.6 + p), f.r * (.35 + p * .6), 0, 0, TAU); g.stroke(); }
      else if (f.coin) { g.fillStyle = '#ffd21f'; g.strokeStyle = '#a86400'; g.lineWidth = 2; g.beginPath(); g.ellipse(f.x, f.y, f.r * Math.abs(Math.cos(f.t * 11)) + 1, f.r, 0, 0, TAU); g.fill(); g.stroke(); }
      else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - p * .6), 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const t of G.texts) { g.globalAlpha = Math.min(1, (1 - t.t) * 3); label(t.s, t.x, t.y - t.t * 38, t.size * Math.min(1, .5 + t.t * 5), t.c); }
    g.globalAlpha = 1; g.restore();
    const b = G.banner;
    if (b) {
      const q = Math.min(1, b.t * 7), s = b.size * (q < 1 ? .4 + q * .75 : 1 + .15 * Math.max(0, 1 - (b.t - .14) * 8));
      g.save(); g.globalAlpha = Math.min(1, (1.5 - b.t) * 4); g.translate(195, pot.y - pot.hh * .35); g.rotate(-.05);
      label(b.s, 0, 0, s, '#ffe14d', .26); g.restore();
    }
  }
  function drawAim(hot) {
    const a = G.aim, ready = G.state === 'aim' || G.state === 'boil';
    if (ready && G.held) {
      const s = { x: launch.x, y: launch.y, vx: Math.sin(a), vy: -Math.cos(a) }; let n = 0, d = 0, after = 0;
      g.lineWidth = 1.6; g.strokeStyle = Art.INK;
      while (d < 1400) {
        if (Core.advance(pot, s, 4, 5)) n++;
        if (n > 1 || after > 190) break; if (n) after += 4;
        d += 4;
        if (((d - Math.floor(G.t * 60)) % 20 + 20) % 20 < 4) { g.globalAlpha = n ? 1 - after / 210 : 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, s.y, 4, 0, TAU); g.fill(); g.stroke(); }
      }
      g.globalAlpha = 1;
    }
    if (!ready && G.state !== 'fly') return;
    // 锤子在签尾，一松手就敲上去
    const back = G.state === 'fly' ? 0 : G.held ? 13 : 5, tail = 62;
    if (ready) drawStick(launch.x, launch.y + 2, a, tail, [], hot || G.goldNext);
    g.save(); g.translate(launch.x, launch.y + 2); g.rotate(a); g.translate(0, tail + 2 + back * (1 - G.hammer));
    g.lineWidth = 3; g.strokeStyle = Art.INK; g.fillStyle = '#b06a2e';
    g.beginPath(); g.roundRect(10, 5, 46, 10, 5); g.fill(); g.stroke();
    g.fillStyle = '#8d97a3'; g.beginPath(); g.roundRect(-13, 0, 26, 22, 5); g.fill(); g.stroke(); g.fillStyle = '#dfe6ec'; g.fillRect(-10, 2.5, 20, 5);
    g.restore();
  }
  function drawPlate() {
    const s = skin('plate'), w = slotW(), y = plateY(), hw = w * cols() / 2 + 9, n = G.plate.length;
    g.fillStyle = '#c98508'; box(g, 195, y + 6, hw, 49, 20); g.fill();
    g.fillStyle = s.c[1]; g.strokeStyle = Art.INK; g.lineWidth = 3; box(g, 195, y, hw, 49, 20); g.fill(); g.stroke();
    g.fillStyle = s.c[0]; box(g, 195, y, hw - 5, 44, 15); g.fill();
    const tight = G.cap - n <= 3;
    for (let i = 0; i < G.cap; i++) {
      g.fillStyle = s.slot; if (tight && i >= n) { g.fillStyle = Math.sin(G.t * 9) > 0 ? '#ff6a50' : '#ffb3a3'; }
      box(g, slotX(i), slotY(i), w / 2 - 2, 19.5, 9); g.fill();
    }
    const canPick = G.state === 'pick';
    G.plate.forEach((p, i) => {
      const b = p.t < .2 ? 1 + .35 * Math.sin(p.t / .2 * Math.PI) : 1, sh = p.hot === 2 ? rnd(-2, 2) : 0;
      if (canPick) { g.strokeStyle = '#ff3a1f'; g.lineWidth = 3; box(g, p.x, p.y, w / 2 - 2, 20, 9); g.stroke(); }
      spr(p.k, p.x + sh, p.y + (canPick ? Math.sin(G.t * 9 + i) * 2 : 0), Math.min(50, w * 1.1) * b * (p.hot === 1 ? 1.18 : 1));
    });
    if (G.hold && G.hold.length) {
      const f = G.stickFrom || { t: 1 }, e = 1 - (1 - f.t) ** 3, len = 146;
      const tx = 195 + len / 2, ty = shelf + 22;
      let da = Math.PI / 2 - f.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      drawStick(f.x + (tx - f.x) * e, f.y + (ty - f.y) * e, Math.PI / 2 - da * (1 - e), len, G.state === 'place' && G.queue ? G.hold.slice().reverse() : G.hold, false);
    }
    if (G.fly) { const f = G.fly, t = Math.min(1, f.t); spr(f.k, f.x0 + (f.x1 - f.x0) * t, f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * 26, 54); }
  }

  /* ---------- 手指 ---------- */
  let ptr = null;
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / K, y: (e.clientY - r.top) / K }; };
  function aimTo(p) {
    // 按在锅里：朝手指射。按在锅下面：像弹弓一样往后拉
    let dx = p.x - launch.x, dy = p.y - launch.y;
    if (ptr.sling) { dx = ptr.x - p.x; dy = ptr.y - p.y; }
    const len = Math.hypot(dx, dy);
    ptr.ok = ptr.sling ? len > 14 && dy < -4 || (ptr.sling && len > 14 && p.y > ptr.y - 6) : p.y < launch.y + 26;
    if (len < 14) return;
    G.aim = clamp(Math.atan2(dx, Math.max(1, -dy)), -1.4, 1.4);
  }
  cv.addEventListener('pointerdown', e => {
    Sound.unlock(); if (ptr || G.paused || !$('sheet').hidden) return;
    const p = at(e);
    if (G.state === 'fly') { const s = G.sticks[0]; if (s && s.age > .12) { G.sticks = []; endStick(s); } return; }
    if (G.state === 'pick') {
      if (performance.now() - G.pickAt < 260 || Math.abs(p.y - plateY()) > 54) return;
      const i = G.plate.findIndex(q => Math.abs(q.x - p.x) < slotW() / 2 && Math.abs(q.y - p.y) < 22); if (i >= 0) crack(G.plate[i].k); return;
    }
    if (G.state !== 'aim' && G.state !== 'boil') return;
    ptr = { id: e.pointerId, x: p.x, y: p.y, sling: p.y > launch.y + 6 }; G.held = true;
    try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    aimTo(p);
  });
  cv.addEventListener('pointermove', e => { if (ptr && e.pointerId === ptr.id) aimTo(at(e)); });
  const up = e => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const ok = ptr.ok && e.type === 'pointerup'; ptr = null; G.held = false;
    if (ok && G.state === 'aim' && !G.paused) shoot();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => {
    if (!$('sheet').hidden || G.state === 'home') return;
    const l = e.key === 'ArrowLeft', r = e.key === 'ArrowRight';
    if (l || r) { if (G.state === 'hold') choose(r); else { G.aim = clamp(G.aim + (r ? .05 : -.05), -1.4, 1.4); if (G.state === 'aim') G.held = true; } e.preventDefault(); }
    if (e.key === ' ' && e.target === document.body) { e.preventDefault(); if (G.state === 'boil') G.held = true; else if (e.repeat) return; else if (G.state === 'aim') { G.held = false; shoot(); } else if (G.state === 'fly') { const s = G.sticks[0]; G.sticks = []; s && endStick(s); } }
    if (e.key === 'Escape') pause();
  });

  /* ---------- 弹窗 ---------- */
  let sheetAt = 0;
  function sheet(html, wait = 200, cls = '') { const s = $('sheet'), again = !s.hidden, top = s.scrollTop; s.innerHTML = `<div class="card ${cls}${again ? ' still' : ''}">${html}</div>`; s.hidden = false; s.scrollTop = again ? top : 0; sheetAt = performance.now() + wait; }
  const closeSheet = () => { $('sheet').hidden = true; $('sheet').innerHTML = ''; };
  const toggles = () => [['fx', '音效和震动'], ['music', '音乐'], ['voice', '方言台词']].map(([k, n]) => `<div class="tog"><span>${n}</span><button data-snd="${k}" aria-pressed="${store.sound[k]}">${store.sound[k] ? '开' : '关'}</button></div>`).join('');
  function pause() {
    if (['home', 'over', 'ask'].includes(G.state) || G.paused) return;
    G.paused = true; G.held = false; ptr = null; Sound.music(false);
    sheet(`<h2>歇口气</h2><p>锅给你留着的</p>${toggles()}<button class="go" data-do="resume">接着串</button><div class="two"><button class="btn" data-do="again">重来</button><button class="btn" data-do="home">回首页</button></div>`);
  }
  function settings() { sheet(`<h2>声音</h2>${toggles()}<button class="btn" data-do="close">好了</button>`); }
  /* 闯关地图 */
  function map() {
    const have = starSum(), open = (S.quest || 0) + 1;
    sheet(`<h2>闯关</h2><p>${ic('star', have + ' / 120')}</p>
      <div class="chests">${Meta.CHESTS.map(([n, p], i) => `<button data-chest="${i}" class="${store.chest[i] ? 'got' : have >= n ? 'can' : ''}" ${have >= n && !store.chest[i] ? '' : 'disabled'}>${n} 星<small>${store.chest[i] ? '领过了' : prize(p)}</small></button>`).join('')}</div>
      ${Meta.CHAPTERS.map((c, j) => `<h3>${c}</h3><div class="lvs">${Meta.QUEST.slice(j * 10, j * 10 + 10).map(q => `<button data-lv="${q.id}" ${q.id > open ? 'disabled' : ''} class="${q.id === open ? 'now' : ''}">${q.id}<small>${q.id > open ? '' : [1, 2, 3].map(n => `<i class="${(store.stars[q.id] || 0) >= n ? 'on' : ''}"></i>`).join('')}</small></button>`).join('')}</div>`).join('')}
      <button class="btn" data-do="close">回首页</button>`, 0, 'left');
  }
  /* 奖励：签到和每日任务 */
  const canSign = () => store.sign.d !== today();
  const openTasks = () => Meta.tasksOf(today()).map(i => Meta.TASKS[i]);
  const anyPrize = () => { dayCheck(); return canSign() || openTasks().some(t => taskNow(t) >= t.n && !store.day.got[t.k]) || Meta.CHESTS.some(([n], i) => starSum() >= n && !store.chest[i]); };
  function rewards() {
    dayCheck(); const n = store.sign.n % 7, can = canSign(), done = can ? n : (n || 7);
    sheet(`<h2>领奖励</h2><div class="sign">${Meta.SIGN.map((p, i) => `<div class="${i < done ? 'got' : i === n && can ? 'now' : ''}"><small>第 ${i + 1} 天</small>${prize(p)}</div>`).join('')}</div>
      <button class="go" data-do="sign" ${can ? '' : 'disabled'}>${can ? '签到' : '今天签过了'}</button><p><small>漏签不清零，签满 7 天从头再来</small></p>
      <h3>今天的任务</h3>${openTasks().map(t => { const v = taskNow(t), g = store.day.got[t.k]; return `<div class="task"><span>${t.text}<em><u style="width:${v / t.n * 100}%"></u></em></span><button data-task="${t.k}" ${v >= t.n && !g ? '' : 'disabled'}>${g ? '领了' : v >= t.n ? '领 ' + t.coins : v + ' / ' + t.n}</button></div>`; }).join('')}
      <p>三个都领完，再送 ${ic('coin', 50)} 和一个随机道具</p>
      <button class="btn" data-do="close">好了</button>`, 0);
  }
  function achs() {
    const [need, name] = Meta.rank(achN()), nx = Meta.RANKS.find(r => r[0] > achN());
    sheet(`<h2>${name}</h2><p>成就 ${achN()} / ${Meta.ACH.length}${nx ? `，${nx[0]} 个升“${nx[1]}”` : ''}</p>${[1, 2, 3, 4, 0].map(t => `<h3>${t ? Meta.TIER[t] + `　每个 ${Meta.PAY[t]} 金币` : '隐藏成就'}</h3>` + Meta.ACH.filter(a => t ? a.t === t && !a.h : a.h).map(a => {
      const ok = store.ach[a.id], v = Math.min(a.n, a.v(S));
      return `<div class="ach ${ok ? 'ok' : ''}"><img alt="" src="${Art.uri(ok ? 'cup' : 'lock')}"><span><b>${a.h && !ok ? '？？？' : a.name}</b><small>${a.h && !ok ? '自己碰运气' : a.desc}</small></span>${ok || a.h ? '' : `<em>${v} / ${a.n}</em>`}</div>`;
    }).join('')).join('')}<button class="btn" data-do="close">好了</button>`, 0, 'left');
  }
  function rules() {
    const row = (a, n = 0) => `<div class="eg">${Array.from({ length: 12 }, (_, i) => `<span class="${i >= 10 && i < 10 + n ? 'new' : ''}">${a[i] ? `<img alt="${nameOf(a[i])}" src="${Art.uri(a[i])}">` : ''}</span>`).join('')}</div>`;
    const Q = ['beef', 'chili', 'beef', 'ball', 'chili', 'corn'], P = [...Q, 'shrimp', 'shrimp', 'potato', 'potato'];
    sheet(`<h2>咋个耍</h2><div class="left">
      <h3>串</h3><p>按住锅瞄准，松手发射。碰到锅壁会反弹，最多两次。一签最多串 5 个，飞的时候点一下屏幕就提前收签。</p>
      <h3>放</h3><p>串到的食物按顺序放进餐盘，连着 3 个一样就消，上排末尾和下排开头也算挨着。12 格塞满就输了。比如这时串回一只虾、一片土豆：</p>
      ${row(P)}<p>正着放，满了，输：</p>${row([...P, 'shrimp', 'potato'], 2)}<p>倒着放，土豆先消，虾跟着消，一下空出一半：</p>${row(Q)}
      <h3>红油沸腾</h3><p>消除会攒红油，满了就沸腾 10 秒：按住连着射，串到就得分，分数乘 5，餐盘也会一起冲干净。</p>
      <h3>八种玩法</h3><p>闯关：消够要求的食材就过关，剩的签越多星越多。老板点菜：串到客人要的会直接端走，其余进餐盘，气跑 3 个客人就收摊。弹弹锅：锅里有卤蛋，最多弹 7 次，弹得越多，串到的分越高。福袋锅：满锅福袋。每日一锅：每天换花样。</p>
      <h3>道具</h3><div class="sp">${Object.entries(Meta.TOOLS).map(([k, s]) => `<img alt="" src="${Art.uri(k)}"><div><b>${s.name}</b>${s.desc}</div>`).join('')}</div><p>一局最多用 ${Meta.TOOL_MAX} 个，签到、任务送，商店也有。</p>
      <h3>特殊食材</h3><div class="sp">${Object.entries(Core.SPECIALS).map(([k, s]) => `<img alt="" src="${Art.uri(k)}"><div><b>${s.name}</b>${s.desc}</div>`).join('')}</div>
      <h3>福袋里有啥子</h3><p>40% 清空餐盘，25% 一颗金蒜，20% 后面 3 签得分翻倍，10% 餐盘多一格（本局有效，最多 14 格），5% 塞进来两个食材。</p></div>
      <button class="btn" data-do="close">晓得了</button>`);
  }
  const thumb = (t, s) => t === 'pot' ? `<svg viewBox="0 0 60 40"><rect x="6" y="3" width="48" height="34" rx="16" fill="${s.c[0]}" stroke="#3a363d" stroke-width="5"/>${s.c2 ? `<path d="M30 5q14 8 0 15t0 15h8q14 0 14-15T38 5z" fill="${s.c2[0]}"/>` : ''}<circle cx="20" cy="16" r="4" fill="${s.oil}"/><circle cx="26" cy="27" r="3" fill="${s.oil}"/></svg>`
    : t === 'stick' ? `<svg viewBox="0 0 60 40"><path d="M6 33L50 9" stroke="${Art.INK}" stroke-width="10" stroke-linecap="round"/><path d="M6 33L50 9" stroke="${s.c[1]}" stroke-width="5.5" stroke-linecap="round"/><path d="M6 33l9-5" stroke="${s.tail}" stroke-width="5.5" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 60 40"><rect x="3" y="9" width="54" height="23" rx="10" fill="${s.c[1]}" stroke="${Art.INK}" stroke-width="2.5"/><rect x="7" y="12.5" width="46" height="16" rx="7" fill="${s.c[0]}"/><g fill="${s.slot}"><rect x="11" y="15" width="11" height="11" rx="3"/><rect x="24.500" y="15" width="11" height="11" rx="3"/><rect x="38" y="15" width="11" height="11" rx="3"/></g></svg>`;
  function shop(msg) {
    const keep = $('sheet').scrollTop;
    sheet(`<h2>商店</h2><p>${msg || `有 ${store.coins} 枚金币，得分越高挣得越多`}</p><h3>道具</h3><div class="grid">${Object.entries(Meta.TOOLS).map(([k, t]) => `<button data-buy="${k}"><img class="ti" alt="" src="${Art.uri(k)}">${t.name} ×${store.tools[k]}<small>${t.price} 金币</small></button>`).join('')}</div>${[['pot', '锅底'], ['stick', '竹签'], ['plate', '餐具']].map(([t, n]) => `<h3>${n}</h3><div class="grid">${Object.entries(Art.SKINS[t]).map(([id, s]) => {
      const own = s.price === 0 || store.own[t + id], use = store.use[t] === id;
      return `<button class="${use ? 'use' : ''}" data-skin="${t},${id}">${thumb(t, s)}${s.name}<small>${use ? '正在用' : own ? '换上' : s.need || s.price + ' 金币'}</small></button>`;
    }).join('')}</div>`).join('')}<button class="btn" data-do="close">好了</button>`, 0, 'shop');
    $('sheet').scrollTop = keep;
  }
  $('sheet').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || performance.now() < sheetAt) return;
    Sound.unlock(); Sound.fx('tap');
    if (b.dataset.snd) {
      const k = b.dataset.snd; store.sound[k] = Sound.on[k] = !store.sound[k]; save(); b.textContent = store.sound[k] ? '开' : '关'; b.setAttribute('aria-pressed', store.sound[k]);
      if (k === 'voice' && store.sound[k]) Sound.voice('three'); return;
    }
    if (b.dataset.skin) {
      const [t, id] = b.dataset.skin.split(','), s = Art.SKINS[t][id];
      if (s.need && !store.own[t + id]) return shop(s.need + '就送');
      if (s.price && !store.own[t + id]) {
        if (store.coins < s.price) return shop(`还差 ${s.price - store.coins} 枚金币，再串几把`);
        store.coins -= s.price; store.own[t + id] = 1; dirty = 1; Sound.fx('buy');
      }
      store.use[t] = id; save(); paintPot(); return shop();
    }
    if (b.dataset.buy) { const k = b.dataset.buy, t = Meta.TOOLS[k]; if (store.coins < t.price) return shop(`还差 ${t.price - store.coins} 枚金币，再串几把`); store.coins -= t.price; store.tools[k]++; Sound.fx('buy'); save(); return shop(); }
    if (b.dataset.chest) { const i = +b.dataset.chest; if (store.chest[i]) return; store.chest[i] = 1; give(Meta.CHESTS[i][1]); Sound.fx('win'); dirty = 1; return map(); }
    if (b.dataset.lv) { closeSheet(); return start('quest', +b.dataset.lv); }
    if (b.dataset.task) {
      const t = openTasks().find(q => q.k === b.dataset.task); if (!t || store.day.got[t.k] || taskNow(t) < t.n) return rewards();
      store.day.got[t.k] = 1; earn(t.coins); st('tasks'); Sound.fx('buy');
      if (openTasks().every(q => store.day.got[q.k])) { const k = pick(Object.keys(Meta.TOOLS)); give({ coins: 50, [k]: 1 }); toast(`<span>今天的活路干完了！<small>+50 金币，送你一个${Meta.TOOLS[k].name}</small></span>`); }
      save(); return rewards();
    }
    const d = b.dataset.do;
    if (d === 'sign') { if (canSign()) { give(Meta.SIGN[store.sign.n % 7]); store.sign = { n: store.sign.n + 1, d: today() }; st('signs'); Sound.fx('win'); save(); } return rewards(); }
    closeSheet();
    if (d === 'save') return rescue(); if (d === 'dead') { G.state = 'over'; return over(true); }
    if (d === 'next') return start('quest', G.lv + 1); if (d === 'map') { goHome(); return map(); } if (d === 'ach') { goHome(); return achs(); }
    if (d === 'again') start(G.mode, G.lv); if (d === 'home') goHome();
    if (d === 'resume') { G.paused = false; Sound.music(true); }
    if (d === 'close') renderHome();
  });

  /* ---------- 首页 ---------- */
  function renderHome() {
    const q = Math.min(Meta.QUEST.length, (S.quest || 0) + 1), tw = Meta.twistOf(today()), paid = store.daily.d === today() && store.daily.paid;
    const card = (id, n, d, r, c = '') => `<button data-mode="${id}" class="${c}"><span><b>${n}</b><small>${d}</small></span>${r ? `<em>${r}</em>` : ''}</button>`;
    $('modes').innerHTML = card('quest', '闯关', `第 ${q} 关　${Meta.CHAPTERS[(q - 1) / 10 | 0]}`, ic('star', starSum()), 'wide red')
      + ['relax', 'endless', 'rage', 'order', 'pinball', 'luck'].map(id => card(id, Core.MODES[id].name, store.best[id] ? '最高 ' + store.best[id] : ({ relax: '10 签，慢慢串', endless: '塞满才算完', rage: '限时 180 秒', order: '莫让客人等', pinball: '弹得多，分就高', luck: '赌的就是手气' })[id], '')).join('')
      + card('daily', '每日一锅', tw.name + '：' + tw.desc, paid ? '最高 ' + store.daily.best : ic('coin', '+50'), 'wide dark');
    $('who').innerHTML = `<b>${Meta.rank(achN())[1]}</b>${ic('coin', store.coins)}`;
    $('bGift').classList.toggle('dot', anyPrize());
  }
  const ch = [['串', 62, -7], ['个', 148, 5], ['锤', 236, -4], ['子', 320, 7]];
  $('logo').innerHTML = `<g stroke-linejoin="round" stroke-linecap="round"><path d="M10 92L372 62" stroke="${Art.INK}" stroke-width="17"/><path d="M10 92L366 62.500" stroke="#f6dc9a" stroke-width="9"/><path d="M10 92l26-2" stroke="#e02a14" stroke-width="9"/></g>` +
    ch.map(([c, x, r]) => `<g transform="translate(${x} ${84 - x * .07}) rotate(${r})"><text text-anchor="middle" dy="34" font-family="HY" font-size="98" fill="#fff" stroke="${Art.INK}" stroke-width="18" stroke-linejoin="round" paint-order="stroke">${c}</text><text text-anchor="middle" dy="34" font-family="HY" font-size="98" fill="#e02a14" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${c}</text></g>`).join('');
  $('modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.unlock(); Sound.fx('tap'); b.dataset.mode === 'quest' ? map() : start(b.dataset.mode); } });
  $('tools').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.unlock(); useTool(b.dataset.tool); } });
  const tap = (id, fn) => $(id).addEventListener('click', () => { Sound.unlock(); Sound.fx('tap'); fn(); });
  tap('bShop', () => shop()); tap('bGift', rewards); tap('bAch', achs); tap('bRule', rules); tap('bSet', settings); tap('bPause', pause);
  $('bFwd').addEventListener('click', () => choose(false)); $('bRev').addEventListener('click', () => choose(true));

  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Sound.quiet(); } });
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', () => { const o = { ...pot }; layout(); for (const f of G.foods) { f.x = pot.x + (f.x - o.x) * pot.hw / o.hw; f.y = pot.y + (f.y - o.y) * pot.hh / o.hh; } });

  let lastT = 0;
  function frame(t) {
    const dt = Math.min(.034, (t - lastT) / 1000 || 0); lastT = t;
    if (!G.paused && !Bot.on) update(dt);
    render(); requestAnimationFrame(frame);
  }
  window.CHUAN = { S, lose, useTool, checkAch, goalDone, wants, G, Bot, update, shoot, place, crack, start, goHome, boil, openBag, pot, launch, store, render };   // 自动测试用
  goHome();
  Promise.all([loaded, document.fonts ? Promise.all([document.fonts.load('40px HY', '串'), document.fonts.load('40px SM', '串')]) : 0]).then(() => { makeSprites(); requestAnimationFrame(frame); });
})();
