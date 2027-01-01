/* 规则测试：node dev/test.js */
const C = require('../core.js'), A = require('assert');
let n = 0; const ok = (name, f) => { f(); n++; console.log('  ✓', name); };
/* 搭一个空场面：没有人会自己冒出来 */
function stage(o = {}) { const S = C.create(1, { mode: 'x', cast: ['worker'] }); Object.assign(S, { step: 10, every: 1000, steps: 1000, units: [], queue: [], bag: [], floors: 9, pos: 1, calm: 0, money: 0, cat: { at: 'none' } }, o); return S; }
function put(S, m, to, num, extra) { const r = { k: ++S.kid, u: 0, m: [].concat(m), from: 1, to, dir: 'x', n: num, z: 0, ...extra }; S.car.push(r); return r; }
const X = ['nobody1', 'nobody2', 'nobody3', 'nobody4', 'nobody5']; // 没有特点的人

ok('原案里 5 楼的例子：甲 9、丙 7 一起下付 32，乙 12 被挤一下剩 9', () => {
  const S = stage({ pos: 5 }); put(S, X[0], 5, 10); const b = put(S, X[1], 1, 13); put(S, X[2], 5, 8); // 开门这一步先各减 1，变成 9、12、7
  const ev = C.act.open(S), off = ev.find(e => e.t === 'off'); A.equal(off.pay, 32); A.equal(b.n, 9); A.equal(S.money, 32); A.equal(S.car.length, 1);
});
ok('挨着站满 3 步聊天：都不低于 8 加一颗心，同一对每晚最多一颗', () => {
  const S = stage({ pos: 2 }); put(S, X[0], 9, 30); put(S, X[1], 9, 30); let ev = []; for (let i = 0; i < 3; i++) ev = C.act.move(S, 1); A.equal(ev.filter(e => e.t === 'chat').length, 1); A.equal(C.rel(S, X[0], X[1]).h, 1);
  S.near = {}; ev = []; for (let i = 0; i < 3; i++) ev = C.act.move(S, -1); A.equal(ev.filter(e => e.t === 'chat').length, 1); A.equal(C.rel(S, X[0], X[1]).h, 1);
  for (let i = 0; i < 5; i++) A.ok(!C.act.move(S, i % 2 ? 1 : -1).some(e => e.t === 'chat')); // 同一趟只聊一回
});
ok('有人只剩 3 就吵架：没心可扣成冤家，聊好一次和解', () => {
  const S = stage({ pos: 2 }); const a = put(S, X[0], 9, 6), b = put(S, X[1], 9, 30); for (let i = 0; i < 3; i++) C.act.move(S, 1); A.equal(C.rel(S, X[0], X[1]).foe, 1);
  S.near = {}; a.n = b.n = 40; C.act.move(S, -1); A.equal(a.n, 38); for (let i = 0; i < 2; i++) C.act.move(S, -1); A.equal(C.rel(S, X[0], X[1]).foe, 0); // 冤家挨着每步各多掉 1
});
ok('冤家隔开站、同一站下，都付双倍；挨着就不翻', () => {
  let S = stage({ pos: 5 }); S.rel[C.key(X[0], X[2])] = { h: 0, foe: 1, last: 0 }; put(S, X[0], 5, 11); put(S, X[1], 8, 20); put(S, X[2], 5, 11); A.equal(C.act.open(S).find(e => e.t === 'off').pay, (20 + 20) * 2);
  S = stage({ pos: 5 }); S.rel[C.key(X[0], X[2])] = { h: 0, foe: 1, last: 0 }; put(S, X[0], 5, 12); put(S, X[2], 5, 12); A.equal(C.act.open(S).find(e => e.t === 'off').pay, (10 + 10) * 2);
});
ok('朋友挨着不掉数字', () => { const S = stage({ pos: 5 }); S.rel[C.key(X[0], X[1])] = { h: 2, foe: 0, last: 0 }; const a = put(S, X[0], 9, 12), b = put(S, X[1], 9, 12); C.act.move(S, 1); A.equal(a.n, 12); A.equal(b.n, 12); });
ok('打工人：上车就睡，到站不醒；里面的人挤出去才撞醒，加 12', () => {
  const S = stage({ pos: 3 }); const c = put(S, 'coder', 5, 20), w = put(S, 'worker', 5, 18, { z: 1 }); C.act.move(S, 1); C.act.move(S, 1); A.equal(c.n, 20); A.equal(w.n, 18); // 社恐站最里面、打工人站外面，两个都不掉
  const off = C.act.open(S).find(e => e.t === 'off'); A.equal(off.pay, (20 + 30) * 2);
  const T = stage({ pos: 5 }); const z = put(T, 'worker', 5, 18, { z: 1 }); A.equal(C.use(T), 'asleep'); C.act.open(T); A.equal(T.car.length, 1); A.equal(z.z, 1);
});
ok('遛狗姑娘两边不掉；刘姨两边多掉 1；社恐被夹多掉 1', () => {
  let S = stage({ pos: 3 }); const a = put(S, X[0], 9, 20), d = put(S, 'dog', 9, 20), b = put(S, X[1], 9, 20); C.act.move(S, 1); A.deepEqual([a.n, d.n, b.n], [20, 19, 20]);
  S = stage({ pos: 3 }); const e = put(S, X[0], 9, 20), l = put(S, 'aunt', 9, 20); const ev = C.act.move(S, 1); A.deepEqual([e.n, l.n], [18, 19]); A.ok(ev.some(x => x.t === 'chat'));
  S = stage({ pos: 3 }); put(S, X[0], 9, 20); const c = put(S, 'coder', 9, 20); put(S, X[1], 9, 20); C.act.move(S, 1); A.equal(c.n, 18);
});
ok('小偷每步从左右各偷 1，下车付双倍；外卖小哥三倍；成一家是六倍、两个人头', () => {
  let S = stage({ pos: 3 }); const a = put(S, X[0], 9, 20), t = put(S, 'thief', 4, 20), b = put(S, X[1], 9, 20); C.act.move(S, 1); A.deepEqual([a.n, t.n, b.n], [18, 21, 18]); A.equal(C.act.open(S).find(e => e.t === 'off').pay, 22 * 2);
  S = stage({ pos: 4 }); put(S, ['rider', 'thief'], 4, 11); A.equal(C.act.open(S).find(e => e.t === 'off').pay, 10 * 6 * 2);
});
ok('保安在，谁都不怕挤；小偷挨着保安被抓，奖金 150', () => {
  let S = stage({ pos: 4 }); put(S, X[0], 4, 11); const b = put(S, X[1], 9, 11); put(S, 'guard', 9, 11); C.act.open(S); A.equal(b.n, 10);
  S = stage({ pos: 4, open: 1 }); put(S, 'guard', 9, 11); S.hall.push({ k: 99, u: 0, m: ['thief'], from: 4, to: 9, n: 10, z: 0 }); const ev = C.act.board(S, 99); A.ok(ev.some(e => e.t === 'catch')); A.equal(S.money, 150); A.equal(S.car.length, 1);
});
ok('蛋糕姑娘被挤掉双倍；扶手只减 1', () => {
  let S = stage({ pos: 4 }); put(S, X[0], 4, 11); const b = put(S, 'cake', 9, 21); C.act.open(S); A.equal(b.n, 14);
  S = stage({ pos: 4, up: { rail: 1 } }); put(S, X[0], 4, 11); const c = put(S, 'cake', 9, 21); C.act.open(S); A.equal(c.n, 18);
});
ok('熊孩子在车上，每层自动开门不花步数', () => { const S = stage({ pos: 3 }); put(S, 'kid', 9, 20); put(S, X[0], 4, 20); const s = S.step, ev = C.act.move(S, 1); A.equal(S.step, s + 1); A.ok(ev.some(e => e.t === 'off')); A.equal(S.open, 1); });
ok('主播：有人聊天全车加 1；魔术师下车：最低的变成和最高的一样', () => {
  let S = stage({ pos: 2 }); const a = put(S, X[0], 9, 30), s = put(S, 'star', 9, 30), b = put(S, X[1], 9, 30); for (let i = 0; i < 3; i++) C.act.move(S, 1); A.deepEqual([a.n, s.n, b.n], [29, 29, 29]);
  S = stage({ pos: 5 }); const x = put(S, X[0], 9, 5); put(S, X[1], 9, 25); put(S, 'magic', 5, 10); C.act.open(S); A.equal(x.n, 24);
});
ok('红娘两边的人隔着她也能聊；教练站门边开门不算步数；护士旁边低于 10 的每步加 1', () => {
  let S = stage({ pos: 2 }); put(S, X[0], 9, 30); put(S, 'match', 9, 30); put(S, X[1], 9, 30); let ev; for (let i = 0; i < 3; i++) ev = C.act.move(S, 1); A.equal(ev.filter(e => e.t === 'chat').length, 3);
  S = stage({ pos: 4 }); put(S, X[0], 4, 11); put(S, 'coach', 9, 11); const s = S.step; C.act.open(S); A.equal(S.step, s); A.equal(S.money, 11);
  S = stage({ pos: 4 }); const l = put(S, X[0], 9, 5), h = put(S, 'nurse', 9, 20), r = put(S, X[1], 9, 20); C.act.move(S, 1); A.deepEqual([l.n, h.n, r.n], [6, 19, 19]);
});
ok('橘猫在车上谁都吵不起来', () => { const S = stage({ pos: 2, cat: { at: 'car', to: 1 } }); put(S, X[0], 9, 6); put(S, X[1], 9, 30); let ev; for (let i = 0; i < 3; i++) ev = C.act.move(S, 1); const c = ev.find(e => e.t === 'chat'); A.equal(c.kind, 'meh'); A.equal(c.calm, true); });
ok('食堂翻倍，棋牌室两两加心不受每晚一颗限制，奶茶店回家多 8', () => {
  let S = stage({ pos: 4, shops: { 4: 'diner' } }); put(S, X[0], 4, 11); put(S, X[1], 4, 11); A.equal(C.act.open(S).find(e => e.t === 'off').pay, 80);
  S = stage({ pos: 4, shops: { 4: 'chess' } }); S.rel[C.key(X[0], X[1])] = { h: 1, foe: 0, last: S.day }; put(S, X[0], 4, 11); put(S, X[1], 4, 11); put(S, X[2], 4, 11); C.act.open(S); A.equal(C.rel(S, X[0], X[1]).h, 2); A.equal(C.rel(S, X[1], X[2]).h, 1);
  S = stage({ shops: { 4: 'tea' } }); A.equal(C.startNum(S, [X[0]], 4, 6, 'home'), 15 + 2 + 8);
});
ok('镜子：最里面的人两步掉 1；沙发：一楼等的人不掉；加宽最多两次', () => {
  const S = stage({ pos: 2, up: { mirror: 1, sofa: 1 } }); const a = put(S, X[0], 9, 20), b = put(S, X[1], 9, 20); S.hall.push({ k: 50, u: 0, m: [X[2]], from: 1, to: 5, n: 9 }, { k: 51, u: 0, m: [X[3]], from: 6, to: 5, n: 9 }); for (let i = 0; i < 4; i++) C.act.move(S, 1); A.equal(a.n, 18); A.equal(b.n, 16); A.equal(S.hall[0].n, 9); A.equal(S.hall[1].n, 5);
  const T = stage({ money: 9999 }); T.up = {}; A.ok(C.buy(T, 'wide')); A.ok(C.buy(T, 'wide')); A.ok(!C.buy(T, 'wide')); A.equal(C.capacity(T), 6); A.equal(T.money, 9999 - 100 - 150); T.special = 'move'; A.equal(C.capacity(T), 5);
});
ok('掉到 0 投诉走人，满 3 次收工；跨年夜没人投诉', () => {
  let S = stage({ pos: 3 }); for (let i = 0; i < 3; i++) put(S, X[i], 9, 1); const ev = C.act.move(S, 1); A.equal(ev.filter(e => e.t === 'quit').length, 3); A.equal(S.over, 'strikes');
  S = stage({ pos: 3, calm: 1 }); put(S, X[0], 9, 1); C.act.move(S, 1); C.act.move(S, 1); A.equal(S.car[0].n, 0); A.equal(S.strikes, 0);
});
ok('三颗心第二天搬到一起，占一个位置算两个人头；有家的人和外人最多做朋友', () => {
  const S = C.create(7, { cast: ['aunt', 'cake', 'dog', 'coder', 'rider', 'star'] }); S.rel[C.key('aunt', 'cake')] = { h: 2, foe: 0, last: 0 }; C.night(S); S.car = []; S.hall = []; S.queue = []; S.money = 500; S.cat = { at: 'none' };
  const a = { k: 901, u: 0, m: ['aunt'], from: 1, to: 6, n: 30, z: 0 }, b = { k: 902, u: 0, m: ['cake'], from: 1, to: 6, n: 30, z: 0 }; S.car.push(a, b); C.act.move(S, 1); A.equal(C.rel(S, 'aunt', 'cake').h, 3); const d = C.dawn(S); A.equal(d.wed.length, 1); A.equal(S.units.length, 5); A.equal(d.pick.length, 3);
});
ok('每日一楼：同一天开出来的一模一样，换一天就不一样', () => { A.equal(JSON.stringify(C.daily('2027-01-01')), JSON.stringify(C.daily('2027-01-01'))); A.notEqual(JSON.stringify(C.daily('2027-01-01')), JSON.stringify(C.daily('2027-01-02'))); });
ok('存档：转成文字再读回来，接着玩结果一样', () => { const S = C.create(42); C.night(S); for (let i = 0; i < 9; i++) C.act.move(S, i % 2 ? -1 : 1); const T = JSON.parse(JSON.stringify(S)); for (const Z of [S, T]) for (let i = 0; i < 20; i++) C.act.move(Z, i % 3 ? 1 : -1) || 0; A.equal(JSON.stringify(S), JSON.stringify(T)); });
ok('发呆：一直有人来，没人投诉，门外的人不掉数字，日子久了会成一家', () => {
  const S = C.zen(5, C.CAST.slice()); let off = 0, fam = 0, nap = 0, wake = 0, late = 0; for (let i = 0; i < 4000; i++) { const h = S.hall.find(r => r.from === S.pos), room = S.car.length < C.capacity(S); let ev; if (S.open && h && room) ev = C.act.board(S, h.k); else if (!S.open && C.use(S) === 'yes' && (room || S.car.some(r => r.to === S.pos && !r.z))) ev = C.act.open(S); else { const t = S.car.filter(r => !r.z).map(r => r.to).concat(room ? S.hall.map(r => r.from) : []).find(f => f !== S.pos); ev = C.act.move(S, t ? Math.sign(t - S.pos) : S.pos > 1 ? -1 : 1); } for (const e of ev) { if (e.t === 'off') { off += e.ks.length; if (i > 3200) late += e.ks.length; } if (e.t === 'wake') wake++; } fam += C.zenDay(S).length; nap = S.car.some(r => r.z) ? nap + 1 : 0; A.ok(nap < 60, '打工人一直不醒'); A.ok(S.hall.length <= 8); }
  A.ok(off > 400, '只送了 ' + off); A.ok(late > 60, '开久了没人来：' + late); A.ok(wake > 2); A.equal(S.stat.quit, 0); A.ok(!S.over); A.ok(fam >= 1, '没有成一家'); A.equal(S.units.reduce((a, u) => a + u.m.length, 0), 14);
});
console.log(n + ' 条规则都对');
