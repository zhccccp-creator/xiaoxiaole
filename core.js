/* 规则：不碰界面的纯逻辑，可以单独在 node 里测试
   格子 {k,s}：k>=0 普通棋子编号；k=-1 特效牌（s 为种类）；k=-2 泡菜坛；k=-3 熊猫宝宝（炸不掉） */
const Core = (() => {
  const R = 8, C = 7, SP = -1, JAR = -2;
  const inside = (r, c) => r >= 0 && r < R && c >= 0 && c < C;
  const key = (r, c) => r * C + c;
  const pick = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)];
  const piece = k => ({ k, s: null });

  /* 找出所有相连的消除组，并判断该组能换来哪种特效牌 */
  function groups(g, moved = []) {
    const on = new Map(), mark = (r, c, t, n) => { const q = key(r, c), o = on.get(q) || { h: 0, v: 0, sq: 0 }; o[t] = Math.max(o[t], n); on.set(q, o); };
    const K = (r, c) => { const t = inside(r, c) && g[r][c]; return t && t.k >= 0 ? t.k : null; };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const k = K(r, c); if (k === null) continue;
      if (K(r, c - 1) !== k) { let n = 1; while (K(r, c + n) === k) n++; if (n > 2) for (let i = 0; i < n; i++) mark(r, c + i, 'h', n); }
      if (K(r - 1, c) !== k) { let n = 1; while (K(r + n, c) === k) n++; if (n > 2) for (let i = 0; i < n; i++) mark(r + i, c, 'v', n); }
      if (K(r, c + 1) === k && K(r + 1, c) === k && K(r + 1, c + 1) === k) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) mark(r + a, c + b, 'sq', 1);
    }
    const seen = new Set(), out = [];
    for (const q0 of on.keys()) {
      if (seen.has(q0)) continue;
      const k = g[Math.floor(q0 / C)][q0 % C].k, cells = [], st = [q0]; seen.add(q0);
      while (st.length) {
        const q = st.pop(), r = Math.floor(q / C), c = q % C; cells.push({ r, c, ...on.get(q) });
        for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const n = key(r + a, c + b); if (inside(r + a, c + b) && on.has(n) && !seen.has(n) && g[r + a][c + b].k === k) { seen.add(n); st.push(n); } }
      }
      const h = Math.max(...cells.map(q => q.h)), v = Math.max(...cells.map(q => q.v)), sq = cells.some(q => q.sq);
      const s = h > 4 || v > 4 ? 'wind' : cells.some(q => q.h && q.v) ? 'cross' : sq ? 'snake' : h > 3 ? 'row' : v > 3 ? 'col' : null;
      const at = cells.find(q => moved.some(m => m.r === q.r && m.c === q.c)) || (s === 'cross' && cells.find(q => q.h && q.v)) || cells[Math.floor(cells.length / 2)];
      out.push({ k, cells, s, at: { r: at.r, c: at.c } });
    }
    return out;
  }

  /* 蛇的路线：四行高的方波，弯弯拐拐从左走到右 */
  function snakePath(r) {
    const t = Math.max(0, Math.min(R - 4, r - 1)), p = []; let up = true;
    for (let c = 0; c < C; c++) {
      if (c % 2 === 0) { for (let i = 0; i < 4; i++) p.push({ r: up ? t + 3 - i : t + i, c }); up = !up; }
      else p.push({ r: up ? t + 3 : t, c });
    }
    return p;
  }
  function area(s, r, c, g) { // 返回 [{r,c,t}]，t 为毫秒延迟
    const o = [{ r, c, t: 0 }], add = (a, b, t) => inside(a, b) && o.push({ r: a, c: b, t });
    const line = (hr, vr) => { for (const d of hr) for (let x = 0; x < C; x++) add(r + d, x, Math.abs(x - c) * 42); for (const d of vr) for (let y = 0; y < R; y++) add(y, c + d, Math.abs(y - r) * 42); };
    if (s === 'row') line([0], []); if (s === 'col') line([], [0]); if (s === 'cross') line([0], [0]); if (s === 'mega') line([-1, 0, 1], [-1, 0, 1]);
    if (s === 'snake') snakePath(r).forEach((q, i) => add(q.r, q.c, 120 + i * 45));
    if (s === 'wind') for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) add(y, x, 180 + x * 125 + (y % 3) * 35);
    if (s === 'bomb') for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) add(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) * 70);
    if (s === 'roll') for (let i = 1; i < R; i++) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(r + a * i, c + b * i, i * 75);
    if (s === 'face') { const y = Math.max(1, Math.min(R - 2, r)), x = Math.max(1, Math.min(C - 2, c)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) add(y + i, x + j, 0); }
    if (s === 'scoop' && g) { const k = kindAt(g, r, c); let n = 0; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (g[y][x]?.k === k) add(y, x, 120 + n++ * 28); }
    return o;
  }
  /* 点中的花色；点到特效牌或坛子时，取全桌最多的那种 */
  function kindAt(g, r, c) { if (g[r][c]?.k >= 0) return g[r][c].k; const n = {}; let b = 0; for (const t of g.flat()) if (t?.k >= 0 && (n[t.k] = (n[t.k] || 0) + 1) > (n[b] || 0)) b = t.k; return b; }
  /* 连锁引爆：被波及的特效牌也会触发 */
  function blast(g, seeds) {
    const hit = new Map(), fx = [], fired = new Set(), q = seeds.map(s => ({ t: 0, ...s }));
    for (const s of seeds) fired.add(key(s.r, s.c));
    while (q.length) {
      q.sort((a, b) => a.t - b.t); const f = q.shift(); fx.push(f);
      for (const a of area(f.s, f.r, f.c, g)) {
        const n = key(a.r, a.c), t = f.t + a.t, cell = g[a.r][a.c]; if (!cell || cell.k === -3) continue;
        if (!hit.has(n) || hit.get(n).t > t) hit.set(n, { r: a.r, c: a.c, t, by: f.s });
        if (cell.k === SP && !fired.has(n)) { fired.add(n); q.push({ s: cell.s, r: a.r, c: a.c, t }); }
      }
    }
    return { hits: [...hit.values()], fx };
  }
  /* 两张特效牌互换时的合体 */
  function fuse(a, b) {
    const L = x => x === 'row' || x === 'col';
    if (a === 'wind' || b === 'wind') return ['wind']; if (L(a) && L(b)) return ['cross'];
    if ((a === 'cross' && (L(b) || b === 'cross')) || (b === 'cross' && L(a))) return ['mega']; return null;
  }
  const jarsNear = (g, cells) => { const o = new Map(); for (const q of cells) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (inside(q.r + a, q.c + b) && g[q.r + a][q.c + b]?.k === JAR) o.set(key(q.r + a, q.c + b), { r: q.r + a, c: q.c + b }); return [...o.values()]; };
  /* 下落补牌；from 是出发行，用于动画 */
  function collapse(g, kinds, rnd) {
    const mv = [];
    for (let c = 0; c < C; c++) {
      let w = R - 1;
      for (let r = R - 1; r >= 0; r--) if (g[r][c]) { if (r !== w) { g[w][c] = g[r][c]; g[r][c] = null; mv.push({ r: w, c, from: r }); } w--; }
      const n = w + 1; for (let r = w; r >= 0; r--) { g[r][c] = piece(pick(kinds, rnd)); mv.push({ r, c, from: r - n, fresh: true }); }
    }
    return mv;
  }
  const swap = (g, a, b) => { const t = g[a.r][a.c]; g[a.r][a.c] = g[b.r][b.c]; g[b.r][b.c] = t; };
  /* 找一步可走的：返回收益最大的 */
  function hint(g) {
    let best = null;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [a, b] of [[0, 1], [1, 0]]) {
      const A = { r, c }, B = { r: r + a, c: c + b }; if (!inside(B.r, B.c)) continue;
      const x = g[r][c], y = g[B.r][B.c]; if (x.k < 0 || y.k < 0 || x.k === y.k) continue;
      swap(g, A, B); const n = groups(g, [A, B]).reduce((s, q) => s + q.cells.length + (q.s ? 3 : 0), 0); swap(g, A, B);
      if (n && (!best || n > best.n)) best = { a: A, b: B, n };
    }
    if (!best) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c].k === SP) return { a: { r, c }, b: { r, c }, n: 1 };
    return best;
  }
  function make(kinds, rnd) {
    for (; ;) { const g = Array.from({ length: R }, () => Array.from({ length: C }, () => piece(pick(kinds, rnd)))); for (let i = 0; i < 80; i++) { const m = groups(g); if (!m.length) break; for (const q of m) { const x = pick(q.cells, rnd); g[x.r][x.c] = piece(pick(kinds, rnd)); } } if (!groups(g).length && hint(g)) return g; }
  }
  /* 洗牌：只动普通牌的花色，特效牌和坛子留在原位 */
  function shuffle(g, kinds, rnd = Math.random) {
    const spots = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c].k >= 0) spots.push({ r, c });
    for (let n = 0; n < 400; n++) {
      const ks = spots.map(q => n < 200 ? g[q.r][q.c].k : pick(kinds, rnd)); for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[ks[i], ks[j]] = [ks[j], ks[i]]; }
      spots.forEach((q, i) => g[q.r][q.c].k = ks[i]); if (!groups(g).length && hint(g)) return true;
    }
    return false;
  }
  return { R, C, SP, JAR, inside, key, pick, piece, groups, area, kindAt, snakePath, blast, fuse, jarsNear, collapse, swap, hint, make, shuffle };
})();
if (typeof module !== 'undefined') module.exports = Core;
