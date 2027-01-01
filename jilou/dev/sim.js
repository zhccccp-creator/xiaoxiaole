/* 模拟器：让虚拟玩家玩很多局，看难度。
   node dev/sim.js greedy 3000        只看眼前一步，改造随便买
   node dev/sim.js plan 300 smart     多想一步；改造策略 smart / chess / diner / random
   后面可以加 purse=60 这样的，临时改一个数值 */
const C = require('../core.js'); const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const CF = C.CFG; for (const a of process.argv) { const m = /^(\w+)=(-?\d+)$/.exec(a); if (m) CF[m[1]] = +m[2]; } if (workerData && workerData.cfg) Object.assign(CF, workerData.cfg);
let R = 1; const rnd = () => { R = (R * 1664525 + 1013904223) >>> 0; return R / 4294967296; }; const ri = n => Math.floor(rnd() * n);

/* —— 怎么开电梯 —— */
function boardAll(S, order) { for (;;) { const w = S.hall.filter(r => r.from === S.pos); if (!w.length) return; if (order) w.sort(order); const r = w.find(r => C.can.board(S, r.k)); if (!r) return; C.act.board(S, r.k); } }
const toward = (S, f) => C.act.move(S, f > S.pos ? 1 : -1);
function greedy(S) { // 有人能上下就开门，不然去最近的一处
  const room = S.car.length < C.capacity(S), here = S.car.some(r => r.to === S.pos && !r.z), wait = room && S.hall.some(r => r.from === S.pos);
  if (S.open) boardAll(S); else if (here || wait) { C.act.open(S); if (!S.over) boardAll(S); return; }
  const goal = []; for (const r of S.car) if (!r.z) goal.push(r.to); if (S.car.length < C.capacity(S)) for (const r of S.hall) goal.push(r.from); if (!goal.length && S.queue[0]) goal.push(S.queue[0].from);
  const g = goal.filter(f => f !== S.pos); if (!g.length) { C.act.move(S, S.pos < C.top(S) ? 1 : -1); return; }
  g.sort((a, b) => Math.abs(a - S.pos) - Math.abs(b - S.pos)); toward(S, g[0]);
}
function casual(S) {
  const room = C.capacity(S) - S.car.length, order = (a, b) => Math.abs(b.to - S.pos) - Math.abs(a.to - S.pos); if (S.open) boardAll(S, order); const p = S.open ? null : C.peek(S), wait = S.hall.filter(r => r.from === S.pos);
  const awake = S.car.filter(r => !r.z), low = Math.min(99, ...awake.map(r => r.n)), mates = f => awake.filter(r => r.to === f).length;
  if (!S.open && ((p && p.pay) || (room > 0 && wait.length))) { C.act.open(S); if (!S.over) boardAll(S, order); return; }
  const goals = []; for (const r of awake) goals.push([r.to, r.n + (r.n < 7 ? 8 : 0) + mates(r.to) * 6]); if (room > 0) for (const r of S.hall) goals.push([r.from, r.n < 5 ? 14 : 8]); if (!goals.length && S.queue[0]) goals.push([S.queue[0].from, 1]);
  const g = goals.filter(x => x[0] !== S.pos); if (!g.length) { C.act.move(S, S.pos < C.top(S) ? 1 : -1); return; } g.sort((a, b) => b[1] / (1 + Math.abs(b[0] - S.pos)) - a[1] / (1 + Math.abs(a[0] - S.pos))); toward(S, g[0][0]);
}
const mult = r => (C.has(r, 'rider') ? 3 : 1) * (C.has(r, 'thief') ? 2 : 1);
function worth(S) { // 车上和门外的人还值多少：同一站的凑在一起更值钱
  let v = 0; const left = S.steps ? S.steps - S.step : 99, by = {}; for (const r of S.car) { const d = Math.abs(r.to - S.pos) + 1; if (d > left) continue; (by[r.to] = by[r.to] || []).push([Math.max(0, r.z ? r.n * .5 : r.n - d), r]); }
  for (const f in by) { let s = 0, h = 0; for (const [n, r] of by[f]) { s += n * mult(r); h += r.m.length; } v += s * h * (S.shops[f] === 'diner' ? 2 : 1) * .8; if (S.shops[f] === 'chess') v += h * 6; }
  for (const r of S.hall) { const d = Math.abs(r.from - S.pos) + Math.abs(r.to - r.from) + 2; if (d > left) continue; const n = r.n - d; v += n > 0 ? n * mult(r) * .55 : -25; } return v;
}
const score = S => S.tonight + worth(S) - (S.calm ? 0 : S.strikes * 45 + (S.strikes >= 3 ? 400 : 0)) + hearts(S) * HV(S);
const hearts = S => { let h = 0; for (const k in S.rel) h += S.rel[k].h * (S.rel[k].h >= 2 ? 1.3 : 1) - S.rel[k].foe * .5; return h; };
const HV = S => (S.night <= 5 ? 16 : S.night === 6 ? 10 : 0);
function runTo(S, f, plan) { // 一路开到 f 并开门
  let g = 0; while (S.pos !== f && !S.over && g++ < 12) { toward(S, f); if (S.open && S.hall.some(r => r.from === S.pos)) boardAll(S, lifo(S, plan)); } if (!S.over && !S.open && C.use(S) === 'yes') C.act.open(S); if (!S.over && S.open) boardAll(S, lifo(S, plan));
}
const lifo = (S, plan) => (a, b) => idx(S, plan, b.to) - idx(S, plan, a.to); // 晚下的先上，站里面不挤人
const idx = (S, plan, f) => { const i = plan.indexOf(f); return i < 0 ? 9 + Math.abs(f - S.pos) : i; };
function stops(S) { const s = new Set(); for (const r of S.car) if (!r.z) s.add(r.to); if (S.car.length < C.capacity(S) || S.car.some(r => r.to !== undefined)) for (const r of S.hall) s.add(S.open && r.from === S.pos ? r.to : r.from); for (const q of S.queue) s.add(q.from); return [...s]; }
function think(S) { // 把接下来两三站的走法都在心里试一遍，挑最划算的
  const W = S.open ? S.hall.filter(r => r.from === S.pos) : []; let best = null;
  const seqs = []; const F = stops(S).filter(f => f !== S.pos || !S.open); for (const a of F) { seqs.push([a]); for (const b of F) if (b !== a) { seqs.push([a, b]); if (F.length < 6) for (const c of F) if (c !== b) seqs.push([a, b, c]); } }
  for (const r of S.car) for (const f of [r.to]) for (const a of F) if (a !== f) seqs.push([a, f]);
  if (!seqs.length) { C.act.move(S, S.pos < C.top(S) ? 1 : -1); return; }
  const boards = W.length ? perms(W.map(r => r.k).slice(0, 3)) : [[]];
  for (const o of boards) for (const q of seqs) { const T = C.clone(S); for (const k of o) C.act.board(T, k); const t0 = T.step; for (const f of q) { if (T.over) break; runTo(T, f, q); } const v = (score(T) - score0(S)) / (T.step - t0 + 2.5); if (!best || v > best.v) best = { v, o, q }; }
  for (const k of best.o) C.act.board(S, k); const f = best.q[0]; if (S.pos === f && !S.open) { if (C.use(S) === 'yes') { C.act.open(S); return; } } if (S.pos === f) { C.act.move(S, S.pos < C.top(S) ? 1 : -1); return; } toward(S, f);
}
const score0 = S => S.tonight + worth(S) * .9 - S.strikes * 45 + hearts(S) * HV(S);
function perms(a) { if (a.length < 2) return [a, []]; const o = [[]]; const go = (p, r) => { if (p.length) o.push(p); r.forEach((x, i) => go([...p, x], r.filter((_, j) => j !== i))); }; go([], a); return o; }

/* —— 白天怎么花钱 —— */
const ORDER = { c3: ['chess', 'diner', 'wide', 'wide', 'radio', 'mirror', 'rail'], c4: ['chess', 'diner', 'wide', 'wide', 'radio', 'mirror', 'rail'], smart: ['chess', 'wide', 'diner', 'wide', 'radio', 'mirror', 'rail', 'sofa', 'express'], chess: ['chess', 'diner', 'wide', 'wide', 'radio', 'mirror'], diner: ['diner', 'wide', 'wide', 'radio', 'mirror', 'rail'], none: [] };
function shopping(S, how) {
  const mid = Math.round((S.floors + 2) / 2), keep = how === 'random' ? 0 : Math.max(0, C.fee(S) * 1.0 - expect(S)); const want = id => C.canBuy(S, id) && S.money - C.price(S) >= keep;
  const fl = () => { const n = {}; for (let f = 2; f <= S.floors; f++) if (!S.shops[f]) n[f] = S.units.filter(u => u.home === f).length * (how === 'random' ? 0 : 1) - Math.abs(f - mid) * .9; return +Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
  if (how === 'random' || how === 'careful') { if (S.night >= 7 || (how === 'careful' && S.money - C.price(S) + expect(S) < C.fee(S))) return; const all = [...Object.keys(C.UPS), ...C.SHOPS].filter(id => C.canBuy(S, id)); if (all.length) { const id = all[ri(all.length)]; C.buy(S, id, 2 + ri(S.floors - 1)); } const f = Object.keys(S.shops); S.sign = f.length ? +f[ri(f.length)] : 0; return; }
  for (const id of ORDER[how]) { if (S.night >= 7 && C.SHOPS.includes(id)) continue; if (want(id)) C.buy(S, id, fl()); else if (!C.canBuy(S, id) && S.money < C.price(S)) break; else if (S.money - C.price(S) < keep) break; }
  const at = t => +Object.keys(S.shops).find(f => S.shops[f] === t) || 0, last = { c3: 3, c4: 4, chess: 5, smart: 4 }[how] || 0; S.sign = how === 'diner' ? at('diner') : S.night <= last && at('chess') && !(C.special(S) === 'dry' && at('diner')) ? at('chess') : at('diner') || at('chess');
}
const expect = S => { const a = S.nights.slice(-2); return a.length ? a.reduce((x, y) => x + y.got, 0) / a.length * .85 : 60; };
function pickNew(S, how) { const V = ['guard', 'dog', 'rider', 'star', 'thief', 'cake', 'aunt', 'kid', 'nurse', 'match', 'magic', 'coach', 'coder', 'worker']; if (how === 'random' || how === 'careful' || how === 'none') return S.offer[ri(S.offer.length)]; return S.offer.slice().sort((a, b) => V.indexOf(a) - V.indexOf(b))[0]; }

function play(seed, bot, how, first) {
  R = (seed * 7919 + 13) >>> 0; const S = C.create(seed, first ? { cast: C.FIRST } : {}); const o = { seed, nights: [], ok: 0 };
  for (;;) { C.night(S); let g = 0; while (!S.over && g++ < 400) ({ greedy, casual }[bot] || think)(S); o.nights.push([S.tonight, S.strikes, S.step, S.special, S.stat.best]); if (S.night === 7) { o.ok = 1; break; } const d = C.dawn(S); if (d.fired) { o.dead = S.night; break; } C.moveIn(S, pickNew(S, how)); shopping(S, how); }
  const z = C.summary(S); o.earned = S.earned; o.left = S.money; o.fam = z.families.length; o.fr = z.friends.length; o.foes = z.foes.length; o.warm = z.warm.length; o.up = S.bought; o.stat = S.stat; o.six = S.earned - S.tonight; return o;
}
function report(a, label) {
  const n = a.length, avg = f => a.reduce((s, x) => s + f(x), 0) / n, live = a.filter(x => x.ok); console.log(`\n${label}：${n} 局，撑过六晚 ${(live.length / n * 100).toFixed(1)}%`); const dead = {}; a.forEach(x => { if (x.dead) dead[x.dead] = (dead[x.dead] || 0) + 1; }); console.log('  下岗在第几晚', JSON.stringify(dead));
  for (let i = 0; i < 7; i++) { const b = a.filter(x => x.nights[i]).map(x => x.nights[i]); if (!b.length) continue; const s = b.map(x => x[0]).sort((p, q) => p - q); console.log(`  第 ${i + 1} 晚 平均 ${Math.round(s.reduce((p, q) => p + q, 0) / s.length)}  最低一成 ${s[Math.floor(s.length * .1)]}  中位 ${s[s.length >> 1]}  最高一成 ${s[Math.floor(s.length * .9)]}  投诉 ${(b.reduce((p, x) => p + x[1], 0) / b.length).toFixed(2)}  步 ${(b.reduce((p, x) => p + x[2], 0) / b.length).toFixed(0)}  费 ${CF.fee[i] || '-'}`); }
  if (live.length) { const l = f => (live.reduce((s, x) => s + f(x), 0) / live.length); console.log(`  通关的：总小费 ${Math.round(l(x => x.earned))}，成家 ${l(x => x.fam).toFixed(1)}，朋友 ${l(x => x.fr).toFixed(1)}，冤家 ${l(x => x.foes).toFixed(1)}，混熟 ${l(x => x.warm).toFixed(1)}，改造 ${l(x => x.up).toFixed(1)}，最大一笔 ${Math.round(l(x => x.stat.best))}，投诉 ${l(x => x.stat.quit).toFixed(1)}，抓小偷 ${l(x => x.stat.caught).toFixed(1)}`); }
}
if (!isMainThread) { const { from, to, bot, how, first } = workerData, out = []; for (let s = from; s < to; s++) out.push(play(s, bot, how, first)); parentPort.postMessage(out); }
else if (require.main === module) {
  const arg = process.argv.slice(2).filter(a => !a.includes('=')), bot = arg[0] || 'greedy', n = +arg[1] || 1000, how = arg[2] || (bot === 'greedy' ? 'random' : 'smart'), first = arg[3] === 'first', T = 4, t0 = Date.now();
  Promise.all(Array.from({ length: T }, (_, i) => new Promise((ok, no) => { const w = new Worker(__filename, { workerData: { from: 1 + Math.floor(n * i / T), to: 1 + Math.floor(n * (i + 1) / T), bot, how, first, cfg: Object.fromEntries(Object.entries(CF).filter(([, v]) => typeof v === 'number')) } }); w.on('message', ok); w.on('error', no); }))).then(r => { report(r.flat(), `${bot} / ${how}`); console.log('  用时 ' + ((Date.now() - t0) / 1000).toFixed(1) + 's'); });
}
module.exports = { play, greedy, casual, think };
