/* 请问，几楼？—— 规则。
   只算数，不碰界面：每个动作返回一串“发生了什么”（events），界面照着演。
   同一个种子、同样的操作，结果一定一样，所以存档、每日一楼和模拟器都用这一份。 */
const Core = (() => {
  /* 数值都在这里改 */
  const CFG = {
    steps: 60,                                // 一晚多少步
    start: n => (n === 1 ? 2 : 3),            // 开工时已经有几拨人在等
    nights: 7,
    purse: 80,                                // 开局口袋里有多少钱：正好垫上第一晚的物业费
    base: 15,                                 // 起始数字 = base + 要坐的层数
    eve: 30,                                  // 跨年夜从这个数起跳
    every: n => (n <= 2 ? 5 : 4),             // 几步来一位
    fee: [80, 120, 180, 260, 360, 480],       // 前六晚的物业费
    floors: [6, 6, 7, 7, 8, 8, 9],            // 每晚有几层
    cap: 4,                                   // 站几个人
    squeeze: 3, rail: 1,                      // 被挤一次减多少；装了扶手减多少
    chat: 3, radio: 2, aunt: 1,               // 挨着站几步聊天
    good: 8, bad: 3,                          // 都不低于 good 聊得来；有人不高于 bad 就吵
    strikes: 3,
    cost: n => 100 + 50 * n,                  // 第 n 次改造的价钱
    bring: 1,                                 // 平时出门叫上几位朋友；跨年夜全叫上
    caught: 150, wake: 12, cake: 8, rider: -4, tea: 8, express: 3, nurse: 10, nap: 24
  };
  /* 十四位住户。前十一位是原案里的，后三位是补的：三选一要选六次，十一位不够 */
  const CAST = ['worker', 'dog', 'rider', 'aunt', 'cake', 'thief', 'guard', 'coder', 'kid', 'star', 'magic', 'match', 'coach', 'nurse'];
  const FIRST = ['worker', 'dog', 'rider', 'aunt', 'cake', 'coder']; // 第一次玩，固定从这六位开始
  const UPS = { wide: 2, mirror: 1, rail: 1, express: 1, sofa: 1, radio: 1 };
  const SHOPS = ['tea', 'chess', 'diner'];
  const SPECIAL = ['rain', 'dry', 'move'];

  /* —— 随机数：状态存在存档里 —— */
  function rnd(S) { let t = S.rng = (S.rng + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const ri = (S, n) => Math.floor(rnd(S) * n);
  function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = ri(S, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* —— 关系：按人算，不按户算 —— */
  const key = (a, b) => (a < b ? a + '-' + b : b + '-' + a);
  const rel = (S, a, b) => S.rel[key(a, b)];
  const relW = (S, a, b) => S.rel[key(a, b)] || (S.rel[key(a, b)] = { h: 0, foe: 0, last: 0 });
  function bond(S, A, B) { // 两户之间的关系：有一对是朋友就算朋友，有一对是冤家就算冤家
    let f = 0, x = 0; if (A && B) for (const a of A.m) for (const b of B.m) { const r = S.rel[key(a, b)]; if (r) { if (r.h >= 2) f = 1; if (r.foe) x = 1; } } return { friend: f, foe: x };
  }
  const has = (r, t) => !!r && (r.m[0] === t || r.m[1] === t);
  const famOf = (S, id) => { const u = S.units.find(u => u.m[0] === id || u.m[1] === id); return u && u.m.length > 1 ? u : null; };
  const roof = S => S.floors + 1;
  const capacity = S => CFG.cap + (S.up.wide || 0) - (S.special === 'move' ? 1 : 0);
  const target = S => (S.sign && S.shops[S.sign] ? S.sign : 1); // 今晚出门往哪层跑

  /* 再走一步会掉多少（不含被偷的）；界面也用它来提示 */
  function drop(S, i) {
    const c = S.car, r = c[i], L = c[i - 1], R = c[i + 1];
    if (r.z) return 0;
    if ((has(L, 'nurse') || has(R, 'nurse')) && r.n < CFG.nurse) return -1;
    if (has(L, 'dog') || has(R, 'dog')) return 0;
    const a = bond(S, r, L), b = bond(S, r, R);
    if (a.friend || b.friend) return 0;
    if (i === 0 && has(r, 'coder')) return 0;
    let d = 1;
    if (i === 0 && S.up.mirror && S.step % 2 === 0) d = 0;
    if (has(L, 'aunt')) d++; if (has(R, 'aunt')) d++;
    if (L && R && has(r, 'coder')) d++;
    if (a.foe) d++; if (b.foe) d++;
    return d;
  }
  const steal = (S, i) => (has(S.car[i - 1], 'thief') ? 1 : 0) + (has(S.car[i + 1], 'thief') ? 1 : 0);
  const rich = r => (r && r.n > 0 ? 1 : 0); // 已经是 0 的人，偷不出东西
  const loot = (S, i) => (has(S.car[i], 'thief') ? rich(S.car[i - 1]) + rich(S.car[i + 1]) : 0);
  const delta = (S, i) => loot(S, i) - drop(S, i) - steal(S, i);

  /* 挨着站、会聊起来的几对；红娘两边的人隔着她也算 */
  function pairs(S) {
    const c = S.car, out = [];
    for (let i = 0; i + 1 < c.length; i++) out.push([c[i], c[i + 1]]);
    for (let i = 1; i + 1 < c.length; i++) if (has(c[i], 'match') && !c[i].z) out.push([c[i - 1], c[i + 1]]);
    return out.filter(([a, b]) => !a.z && !b.z);
  }
  const need = (S, a, b) => (has(a, 'aunt') || has(b, 'aunt') ? CFG.aunt : S.up.radio ? CFG.radio : CFG.chat);
  const tk = (a, b) => (a.k < b.k ? a.k + '_' + b.k : b.k + '_' + a.k);

  /* 一颗心：同一对每晚最多一颗（棋牌室除外）；有家的人最多和外人做朋友 */
  const capHeart = (S, a, b) => (S.wed.some(w => w !== key(a, b) && w.split('-').some(x => x === a || x === b)) || famOf(S, a) || famOf(S, b) ? 2 : 3);
  function addHeart(S, a, b, free) {
    const r = relW(S, a, b); if (r.foe) { r.foe = 0; r.h = 0; r.last = S.day; return 'peace'; }
    if (r.h >= capHeart(S, a, b) || (!free && r.last === S.day)) return '';
    r.h++; if (!free) r.last = S.day; if (r.h >= 3) { S.wed.push(key(a, b)); return 'wed'; }
    return r.h === 2 ? 'friend' : 'heart';
  }
  function subHeart(S, a, b) { const r = relW(S, a, b); if (r.foe) return 'still'; if (r.h > 0) { r.h--; return 'lose'; } r.foe = 1; return 'foe'; }

  function talk(S, A, B, ev) {
    // 一家人里挑一个来聊：先挑还能再进一步的那对
    let best = null; for (const a of A.m) for (const b of B.m) { const r = rel(S, a, b) || { h: 0, last: 0, foe: 0 }, cap = capHeart(S, a, b), can = r.h < cap && r.last !== S.day, v = (can ? 10 : 0) + r.h + (r.foe ? 20 : 0); if (!best || v > best.v) best = { a, b, v }; }
    const { a, b } = best, before = (rel(S, a, b) || { h: 0 }).h, lo = Math.min(A.n, B.n);
    let kind = lo >= CFG.good ? 'good' : lo <= CFG.bad ? 'bad' : 'meh'; const calm = kind === 'bad' && S.cat.at === 'car'; if (calm) kind = 'meh';
    const what = kind === 'good' ? addHeart(S, a, b, false) : kind === 'bad' ? subHeart(S, a, b) : '';
    S.stat.chats++; if (kind === 'bad') S.stat.fights++;
    ev.push({ t: 'chat', a: A.k, b: B.k, pa: a, pb: b, kind, what, was: before, h: rel(S, a, b) ? rel(S, a, b).h : 0, calm });
    if (S.car.some(r => has(r, 'star'))) { for (const r of S.car) r.n++; ev.push({ t: 'live', k: S.car.find(r => has(r, 'star')).k }); }
  }

  /* 保安抓小偷：挨着就抓；做了朋友，或者小偷有家人作保，就不抓 */
  function police(S, ev) {
    for (let i = 0; i + 1 < S.car.length; i++) {
      const A = S.car[i], B = S.car[i + 1], g = has(A, 'guard') ? A : has(B, 'guard') ? B : null, t = has(A, 'thief') ? A : has(B, 'thief') ? B : null;
      if (!g || !t || g === t || t.m.length > 1) continue; const r = rel(S, 'guard', 'thief'); if (r && r.h >= 2) continue;
      S.car.splice(S.car.indexOf(t), 1); S.jail = 1; gain(S, CFG.caught); S.stat.caught++; ev.push({ t: 'catch', guard: g.k, thief: t.k, pay: CFG.caught }); free(S, t); return police(S, ev);
    }
  }
  const gain = (S, x) => { S.money += x; S.tonight += x; S.earned += x; };
  function free(S, r) { const u = S.units.find(u => u.id === r.u); if (u) { u.on = 0; u.idle = S.step; if (r.dir === 'out') u.away = 1; else if (r.dir === 'home') u.away = 0; if (r.dir === 'roof') u.done = 1; } }

  /* —— 来客人 —— */
  const startNum = (S, m, from, to, dir) => {
    let n = (S.night === 7 && S.mode === 'run' ? CFG.eve : CFG.base) + Math.abs(to - from);
    if (m.includes('cake')) n += CFG.cake; if (m.includes('rider')) n += CFG.rider; if (dir === 'home' && S.shops[from] === 'tea') n += CFG.tea; return n;
  };
  function trip(S, u) { // 这一户下一趟从哪到哪
    const T = target(S);
    if (S.night === 7 && S.mode === 'run') return { from: u.home, to: roof(S), dir: 'roof' };
    if (S.special === 'rain') return { from: 1, to: u.home, dir: 'home' };
    const t = u.home === T ? 1 : T;
    if (S.special === 'dry') return { from: u.home, to: t, dir: 'out' };
    return u.away ? { from: t, to: u.home, dir: 'home' } : { from: u.home, to: t, dir: 'out' };
  }
  const canGo = (S, u) => !u.on && !u.done && !(S.jail && u.m.length === 1 && u.m[0] === 'thief');
  function enqueue(S) { // 按名单顺序找下一位有空的，预告位一直保持两位
    while (S.queue.length < 2) {
      if (S.bag.length < S.units.length) S.bag.push(...shuffle(S, S.units.map(u => u.id)));
      const at = id => { const u = S.units.find(u => u.id === id); return u && canGo(S, u) ? u : null; };
      const pick = () => { const j = S.bag.findIndex((id, i) => { const u = at(id); return u && (i > 30 || S.step - u.idle > 3 || S.step < 4); }); return j < 0 ? S.bag.findIndex(at) : j; };
      let j = pick(); if (j < 0 && S.units.some(u => canGo(S, u))) { S.bag = shuffle(S, S.units.map(u => u.id)); j = pick(); } // 发呆开久了，名单会被来不了的人塞满，重新排一份
      if (j < 0) return;
      const u = S.units.find(x => x.id === S.bag[j]); S.bag.splice(j, 1); const t = trip(S, u), group = [u]; u.on = 1;
      // 两颗心的朋友，出门会叫上对方
      if (t.dir !== 'home') for (const v of S.units) if (v !== u && canGo(S, v) && (t.dir === 'roof' || !v.away || S.special === 'dry') && group.length < (t.dir === 'roof' ? capacity(S) : 1 + CFG.bring) && bond(S, u, v).friend && v.home !== t.to) { v.on = 1; group.push(v); const i = S.bag.indexOf(v.id); if (i >= 0) S.bag.splice(i, 1); }
      // 雨夜，同一层的邻居一起淋着跑回来
      if (S.special === 'rain') { const v = S.units.find(v => v !== u && canGo(S, v) && v.home === u.home); if (v) { v.on = 1; group.push(v); const i = S.bag.indexOf(v.id); if (i >= 0) S.bag.splice(i, 1); } }
      S.queue.push({ us: group.map(g => g.id), ms: group.map(g => g.m.slice()), ...t });
    }
  }
  function arrive(S, ev) {
    enqueue(S); const q = S.queue.shift(); if (!q) { enqueue(S); return; }
    const ks = []; q.us.forEach((id, i) => { const m = q.ms[i], r = { k: ++S.kid, u: id, m, from: q.from, to: q.to, dir: q.dir, n: startNum(S, m, q.from, q.to, q.dir), z: 0 }; r.top = r.n; S.hall.push(r); ks.push(r.k); });
    S.stat.came += ks.length; ev.push({ t: 'come', ks, f: q.from }); enqueue(S);
  }

  /* —— 橘猫：不占位置，不给钱，想来就来，想走就走 —— */
  function catTurn(S, ev) {
    const c = S.cat; if (c.at === 'gone' && S.step >= c.when && S.mode !== 'x') { let f = 1 + ri(S, S.floors); if (f === S.pos) f = f % S.floors + 1; c.at = 'hall'; c.f = f; do c.to = 1 + ri(S, S.floors); while (c.to === f); ev.push({ t: 'cat', what: 'come', f }); }
  }
  function catDoor(S, ev) {
    const c = S.cat; if (c.at === 'car' && c.to === S.pos) { c.at = 'gone'; c.when = S.step + 8 + ri(S, 10); ev.push({ t: 'cat', what: 'out', f: S.pos }); }
    else if (c.at === 'hall' && c.f === S.pos) { c.at = 'car'; S.stat.cat++; ev.push({ t: 'cat', what: 'in', f: S.pos }); }
  }

  /* —— 走一步时间 —— */
  function tick(S, ev) {
    police(S, ev);
    const c = S.car, d = c.map((_, i) => delta(S, i)); S.step++; c.forEach((r, i) => { r.n += d[i]; });
    if (S.mode !== 'zen') for (const r of S.hall) if (!(S.up.sofa && r.from === 1)) r.n--; // 发呆的时候，门外的人也不急
    ev.push({ t: 'tick', d: c.map((r, i) => [r.k, d[i]]) });
    if (S.mode === 'zen') for (const r of c) if (r.z && ++r.z > CFG.nap) { r.z = 0; ev.push({ t: 'wake', k: r.k, self: 1 }); } // 发呆没有收工，睡够了自己会醒
    const now = new Set(); for (const [a, b] of pairs(S)) { const k = tk(a, b); now.add(k); S.near[k] = (S.near[k] || 0) + 1; if (S.near[k] === need(S, a, b)) talk(S, a, b, ev); } // 同一趟里，一对只聊一回
    for (const k in S.near) if (!now.has(k)) delete S.near[k];
    angry(S, ev);
    if (S.step % S.every === 0 && (S.steps ? S.step < S.steps : S.hall.length < 5)) arrive(S, ev); else enqueue(S);
    catTurn(S, ev);
  }
  function angry(S, ev) { // 掉到 0 就投诉走人；跨年夜和发呆模式没人投诉
    for (const [list, where] of [[S.car, 'car'], [S.hall, 'hall']]) for (let i = list.length - 1; i >= 0; i--) { const r = list[i]; if (r.n > 0) continue; r.n = 0; if (S.calm) continue; list.splice(i, 1); S.strikes++; S.stat.quit++; free(S, r); ev.push({ t: 'quit', k: r.k, where, n: S.strikes }); }
    if (ev.length) police(S, ev);
  }

  /* —— 开门：到站的下车、付钱，没下的被挤 —— */
  function door(S, ev, auto) {
    S.open = 1; const c = S.car, f = S.pos, off = []; const guard = c.some(r => has(r, 'guard'));
    for (const r of c) { if (r.z && off.length) { r.z = 0; r.n += CFG.wake; ev.push({ t: 'wake', k: r.k }); if (r.to === f) off.push(r); else r.hit = 1; } else if (!r.z && r.to === f) off.push(r); }
    ev.push({ t: 'open', f, auto: auto ? 1 : 0 });
    if (off.length) {
      if (off.some(r => has(r, 'magic')) && c.length > 1) { let lo = c[0], hi = c[0]; for (const r of c) { if (r.n < lo.n) lo = r; if (r.n > hi.n) hi = r; } if (lo !== hi && lo.n < hi.n) { ev.push({ t: 'magic', k: off.find(r => has(r, 'magic')).k, lo: lo.k, from: lo.n, to: hi.n }); lo.n = hi.n; } }
      const parts = off.map(r => { let x = 1; if (has(r, 'rider')) x *= 3; if (has(r, 'thief')) x *= 2; const foe = off.some(o => o !== r && bond(S, r, o).foe && Math.abs(c.indexOf(r) - c.indexOf(o)) > 1); if (foe) x *= 2; return { k: r.k, n: r.n, x, foe: foe ? 1 : 0, heads: r.m.length }; });
      const sum = parts.reduce((a, p) => a + p.n * p.x, 0), heads = parts.reduce((a, p) => a + p.heads, 0), shop = S.shops[f] === 'diner' ? 2 : 1, pay = sum * heads * shop;
      const squeezed = []; for (const r of c) if (!off.includes(r)) { const by = off.filter(o => c.indexOf(o) < c.indexOf(r)).length - (r.hit ? 1 : 0); delete r.hit; if (by > 0 && !guard) { const d = by * (S.up.rail ? CFG.rail : CFG.squeeze) * (has(r, 'cake') ? 2 : 1); r.n -= d; squeezed.push([r.k, d]); } }
      S.car = c.filter(r => !off.includes(r)); gain(S, pay); S.stat.off += heads; if (pay > S.stat.best) { S.stat.best = pay; S.stat.bestM = off.flatMap(r => r.m); S.stat.bestN = S.night; }
      const hearts = []; if (S.shops[f] === 'chess' && off.length > 1) for (let i = 0; i < off.length; i++) for (let j = i + 1; j < off.length; j++) for (const a of off[i].m) for (const b of off[j].m) { const w = addHeart(S, a, b, true); if (w) hearts.push([a, b, w, rel(S, a, b).h]); }
      ev.push({ t: 'off', ks: off.map(r => r.k), ms: off.map(r => r.m), parts, sum, heads, shop, pay, squeezed, hearts, f }); off.forEach(r => free(S, r));
      angry(S, ev);
    }
    catDoor(S, ev); police(S, ev); enqueue(S);
  }
  function finish(S, ev) { // 这晚该收工了吗
    if (S.over) return; let why = '';
    if (S.strikes >= CFG.strikes && !S.calm) why = 'strikes'; else if (S.steps && S.step >= S.steps) why = 'steps';
    else if (S.night === 7 && S.mode === 'run' && !S.hall.length && !S.car.length && S.units.every(u => u.done)) why = 'roof';
    if (why) { S.over = why; ev.push({ t: 'end', why }); }
  }

  /* —— 玩家的动作 —— */
  const top = S => (S.night === 7 && S.mode === 'run' ? roof(S) : S.floors);
  const can = {
    move: (S, d) => !S.over && S.pos + d >= 1 && S.pos + d <= top(S),
    open: S => !S.over && !S.open,
    express: (S, f) => !S.over && S.up.express && S.keys > 0 && f !== S.pos && f >= 1 && f <= top(S),
    board: (S, k) => !S.over && S.open && S.car.length < capacity(S) && S.hall.some(r => r.k === k && r.from === S.pos)
  };
  function go(S, f, ev) { S.open = 0; const was = S.pos; S.pos = f; ev.push({ t: 'move', from: was, to: f }); tick(S, ev); if (S.car.some(r => has(r, 'kid')) && !(S.strikes >= CFG.strikes && !S.calm)) door(S, ev, true); finish(S, ev); return ev; }
  const act = {
    move(S, d) { return can.move(S, d) ? go(S, S.pos + d, []) : []; },
    express(S, f) { if (!can.express(S, f)) return []; S.keys--; return go(S, f, [{ t: 'key' }]); },
    open(S) {
      if (!can.open(S)) return []; const ev = [], last = S.car[S.car.length - 1];
      if (has(last, 'coach') && !last.z) ev.push({ t: 'hold', k: last.k }); else tick(S, ev); // 教练顶着门，不算步数
      if (!(S.strikes >= CFG.strikes && !S.calm)) door(S, ev); finish(S, ev); return ev;
    },
    board(S, k) {
      if (!can.board(S, k)) return []; const i = S.hall.findIndex(r => r.k === k), r = S.hall[i]; S.hall.splice(i, 1); S.car.push(r); const ev = [{ t: 'in', k }];
      if (has(r, 'worker')) { r.z = 1; ev.push({ t: 'sleep', k }); } police(S, ev); return ev;
    }
  };
  /* 这层开门有没有用：没人上下就不浪费一步 */
  function use(S) { const f = S.pos; if (S.hall.some(r => r.from === f) || (S.cat.at === 'hall' && S.cat.f === f)) return 'yes'; const here = S.car.filter(r => r.to === f); if (here.some(r => !r.z)) return 'yes'; return here.length ? 'asleep' : 'no'; }

  /* —— 开局、每一晚、天亮 —— */
  const blank = () => ({ came: 0, off: 0, quit: 0, chats: 0, fights: 0, caught: 0, cat: 0, best: 0, bestM: [], bestN: 0 });
  function addUnit(S, m, home) { const u = { id: ++S.uid, m, home, away: 0, on: 0, idle: -9 }; S.units.push(u); return u; }
  function homeFor(S) { const n = {}; for (let f = 2; f <= S.floors; f++) n[f] = 0; for (const u of S.units) if (n[u.home] !== undefined) n[u.home] += u.m.length; const lo = Math.min(...Object.values(n)), c = Object.keys(n).filter(f => n[f] === lo).map(Number); return c[ri(S, c.length)]; }
  function create(seed, opt = {}) {
    const S = { v: 1, mode: opt.mode || 'run', seed: seed >>> 0, rng: seed >>> 0, night: 1, day: 1, step: 0, steps: CFG.steps, every: 5, floors: CFG.floors[0], money: opt.mode === 'daily' ? 0 : CFG.purse, earned: 0, tonight: 0, strikes: 0, calm: 0, units: [], uid: 0, kid: 0, rel: {}, wed: [], up: {}, bought: 0, shops: {}, sign: 0, special: '', plan: {}, pos: 1, open: 0, car: [], hall: [], queue: [], bag: [], near: {}, cat: { at: 'gone', when: 9, f: 0, to: 0 }, jail: 0, keys: 0, over: '', stat: blank(), nights: [] };
    const first = opt.cast || shuffle(S, CAST.slice()).slice(0, 6); for (const id of first) addUnit(S, [id], homeFor(S));
    const sp = shuffle(S, SPECIAL.slice()); S.plan = { 3: sp[0], 5: sp[1] }; if (opt.setup) opt.setup(S); return S;
  }
  function night(S) { // 天黑了，开工
    Object.assign(S, { step: 0, every: CFG.every(S.night), tonight: 0, strikes: 0, pos: 1, open: 0, car: [], hall: [], queue: [], bag: [], near: {}, jail: 0, keys: S.up.express ? CFG.express : 0, over: '' });
    S.special = special(S); S.calm = S.mode === 'zen' || (S.mode === 'run' && S.night === 7) ? 1 : 0;
    S.cat = { at: 'gone', when: 4 + ri(S, 14), f: 0, to: 0 };
    const half = shuffle(S, S.units.map(u => u.id)); S.units.forEach(u => { u.on = 0; u.done = 0; u.idle = -9; u.away = half.indexOf(u.id) < half.length / 2 ? 1 : 0; });
    enqueue(S); const ev = []; for (let i = 0; i < CFG.start(S.night); i++) arrive(S, ev); return ev;
  }
  const special = S => (S.mode === 'run' ? S.plan[S.night] || '' : S.special); // 今晚是什么夜，挂牌子之前就能看到
  const fee = S => (S.night <= CFG.fee.length ? CFG.fee[S.night - 1] : 0);
  /* 天亮：先交物业费，交不起就下岗；昨晚三颗心的搬到一起；楼可能加盖 */
  function dawn(S) {
    const f = fee(S), out = { fee: f, tonight: S.tonight, before: S.money, fired: false, wed: [], grow: 0 };
    S.nights.push({ n: S.night, got: S.tonight, step: S.step, strikes: S.strikes, sp: S.special });
    if (S.money < f) { out.fired = true; S.fired = 1; return out; } S.money -= f; out.wed = marry(S);
    S.night++; S.day++; const nf = CFG.floors[S.night - 1]; if (nf > S.floors) { S.floors = nf; out.grow = nf; } out.pick = offer(S); S.offer = out.pick; return out;
  }
  function marry(S) { const done = []; for (const w of S.wed) { const [a, b] = w.split('-'), A = S.units.find(u => u.m.includes(a)), B = S.units.find(u => u.m.includes(b)); if (!A || !B || A === B || A.m.length > 1 || B.m.length > 1) continue; A.m = [a, b]; S.units.splice(S.units.indexOf(B), 1); done.push({ a, b, home: A.home }); } S.wed = []; return done; }
  const living = S => S.units.flatMap(u => u.m);
  function offer(S) { const here = living(S); return shuffle(S, CAST.filter(c => !here.includes(c))).slice(0, 3); }
  function moveIn(S, id) { const h = homeFor(S); addUnit(S, [id], h); S.offer = []; return h; }
  const price = S => CFG.cost(S.bought);
  function canBuy(S, id) { if (S.money < price(S)) return false; return SHOPS.includes(id) ? !Object.values(S.shops).includes(id) : (S.up[id] || 0) < UPS[id]; }
  function buy(S, id, floor) { if (!canBuy(S, id)) return false; if (SHOPS.includes(id)) { if (floor < 2 || floor > S.floors || S.shops[floor]) return false; S.money -= price(S); S.shops[floor] = id; if (!S.sign) S.sign = floor; } else { S.money -= price(S); S.up[id] = (S.up[id] || 0) + 1; } S.bought++; return true; }

  /* 混熟了几个人、成了几家 */
  function summary(S) {
    const fam = S.units.filter(u => u.m.length > 1).map(u => u.m.slice()), fr = [], foes = [], warm = new Set(); for (const k in S.rel) { const r = S.rel[k], [a, b] = k.split('-'); if (r.h >= 2) { warm.add(a); warm.add(b); if (!fam.some(m => m.includes(a) && m.includes(b))) fr.push([a, b, r.h]); } if (r.foe) foes.push([a, b]); }
    return { families: fam, friends: fr, foes, warm: [...warm], living: living(S) };
  }

  /* —— 每日一楼：日期当种子，所有人是同一栋楼的同一晚 —— */
  function daily(date) {
    const S = create(hash('jilou-' + date), { mode: 'daily', setup(S) {
      S.night = 5; S.day = 5; S.floors = 7 + ri(S, 2); const pool = shuffle(S, CAST.filter(c => !living(S).includes(c))); for (let i = 0; i < 4; i++) addUnit(S, [pool[i]], homeFor(S));
      const all = shuffle(S, living(S)); const pr = (i, h, foe) => { const a = all[i * 2], b = all[i * 2 + 1]; S.rel[key(a, b)] = { h, foe: foe ? 1 : 0, last: 0 }; return [a, b]; };
      const w = pr(0, 3); const A = S.units.find(u => u.m.includes(w[0])), B = S.units.find(u => u.m.includes(w[1])); A.m = [w[0], w[1]]; S.units.splice(S.units.indexOf(B), 1); pr(1, 2); pr(2, 2); pr(3, 0, 1);
      const ups = shuffle(S, Object.keys(UPS)).slice(0, 2); ups.forEach(u => { S.up[u] = 1; }); const sh = shuffle(S, SHOPS.slice())[0], fl = 2 + ri(S, S.floors - 1); S.shops[fl] = sh; S.sign = fl; S.special = ['', '', '', 'rain', 'dry', 'move'][ri(S, 6)]; if (S.special === 'rain') S.special = ri(S, 2) ? 'rain' : '';
    } }); night(S); return S;
  }
  /* —— 发呆模式：没有物业费，没有投诉，也没有几步收工 —— */
  function zen(seed, cast) {
    const S = create(seed, { mode: 'zen', cast: cast || undefined, setup(S) { S.floors = 7; S.night = 1; S.steps = 0; S.up = { wide: 1 }; } }); night(S); S.every = 5; return S;
  }
  /* 发呆没有天亮，每 60 步算过了一天，被抓的小偷也放回来；三颗心的两位都闲着的时候，当场搬到一起 */
  function zenDay(S) { const day = 1 + Math.floor(S.step / 60); if (day !== S.day) { S.day = day; S.jail = 0; } const on = id => S.units.find(u => u.m.includes(id)).on, late = S.wed.filter(w => w.split('-').some(on)); S.wed = S.wed.filter(w => !late.includes(w)); const done = marry(S); S.wed = late; return done; }

  /* 复制一份状态，给提示和模拟器往前试 */
  function clone(S) {
    const o = Object.assign({}, S); o.car = S.car.map(r => Object.assign({}, r)); o.hall = S.hall.map(r => Object.assign({}, r)); o.queue = S.queue.slice(); o.bag = S.bag.slice(); o.near = Object.assign({}, S.near); o.cat = Object.assign({}, S.cat); o.units = S.units.map(u => Object.assign({}, u)); o.rel = {}; for (const k in S.rel) o.rel[k] = Object.assign({}, S.rel[k]); o.wed = S.wed.slice(); o.stat = Object.assign({}, S.stat); o.up = Object.assign({}, S.up); o.shops = Object.assign({}, S.shops); o.nights = S.nights.slice(); return o;
  }
  /* 现在开门能收多少 */
  function peek(S) { if (S.open || S.over) return null; const c = clone(S), ev = act.open(c), off = ev.find(e => e.t === 'off'); return off ? { pay: off.pay, heads: off.heads, sum: off.sum, shop: off.shop } : null; }

  return { CFG, CAST, FIRST, UPS, SHOPS, SPECIAL, key, rel, bond, has, famOf, roof, top, capacity, target, drop, steal, loot, delta, pairs, need, tk, can, act, use, create, night, special, fee, dawn, offer, living, moveIn, price, canBuy, buy, summary, daily, zen, zenDay, marry, clone, peek, hash, rnd, trip, startNum };
})();
if (typeof module !== 'undefined') module.exports = Core;
