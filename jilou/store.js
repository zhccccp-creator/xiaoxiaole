/* 存档、偷听本的记录、小悬案 */
const Store = (() => {
  const K = 'jilou.', get = (k, d) => { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set = (k, v) => { try { if (v === null) localStorage.removeItem(K + k); else localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) { } };
  const M = Object.assign({ runs: 0, wins: 0, street: [], heard: {}, homes: {}, cases: {}, daily: {}, tips: {}, snd: 1, mus: 1, best: 0 }, get('meta', {}));
  const keep = () => set('meta', M);

  /* 听到了哪一段：0～2 三段聊天，3 吵架 */
  const hear = (k, i) => { const was = M.heard[k] || 0; M.heard[k] = was | 1 << i; keep(); return !(was & 1 << i); };
  const count = () => Object.values(M.heard).reduce((a, v) => a + (v & 1) + (v >> 1 & 1) + (v >> 2 & 1) + (v >> 3 & 1), 0);

  /* 小悬案：每栋楼一桩，线索分给头几位住户里的三对 */
  function newCase(S) {
    const all = Talk.CASES.map((_, i) => i), left = all.filter(i => !M.cases[i]), pool = left.length ? left : all, id = pool[S.seed % pool.length];
    const p = Core.living(S).filter(x => x !== 'worker'), r = (S.seed >>> 7) % p.length, q = p.slice(r).concat(p.slice(0, r)), ok = (a, b) => a !== b && !(a + b === 'guardthief' || a + b === 'thiefguard'), w = [];
    for (let d = 1; d < q.length && w.length < 3; d++) for (let i = 0; i < q.length && w.length < 3; i++) { const a = q[i], b = q[(i + d) % q.length]; if (ok(a, b) && !w.some(x => x.includes(a) && x.includes(b)) && w.filter(x => x.includes(a)).length < 2 && w.filter(x => x.includes(b)).length < 2) w.push([a, b]); }
    S.case = { id, w, got: [0, 0, 0], done: 0 };
  }
  /* 这两户里有没有人知道点什么 */
  function clue(S, A, B) { const c = S.case; if (!c || c.done) return null; for (let i = 0; i < 3; i++) if (!c.got[i]) { const [x, y] = c.w[i]; if (A.includes(x) && B.includes(y)) return { i, a: x, b: y }; if (A.includes(y) && B.includes(x)) return { i, a: x, b: y }; } return null; }

  return { M, keep, hear, count, newCase, clue, save: o => set('save', o), load: () => get('save', null), clear: () => set('save', null), zen: o => (o ? set('zen', o) : get('zen', null)) };
})();
