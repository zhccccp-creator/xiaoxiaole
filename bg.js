/* 川西四季背景：六幅立体渲染的风景，加上会动的特效（燕子、蝉、落叶、雪花、流星、云、经幡） */
const Bg = (() => {
  const { im, view, sail } = Art;
  const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
  /* 经幡：绳子加小旗，旗面带明暗，像被风鼓起来 */
  const FL = ['#2f7fd6', '#fbf7ec', '#e23b2c', '#2ea05a', '#ffc933'];
  const flags = (a, b, x, y, sag, n) => { const q = t => [a + (x - a) * t, b + (y - b) * t + sag * 4 * t * (1 - t)]; return `<path d="M${a} ${b}Q${(a + x) / 2} ${(b + y) / 2 + sag * 2} ${x} ${y}" fill="none" stroke="#7a5a3c" stroke-width="2.5"/><g class="wave">${Array.from({ length: n }, (_, i) => { const [u, v] = q((i + .5) / n).map(z => +z.toFixed(1)), d = `M${u - 8} ${v}h16q4 9-1 20q-8 3-14-1q4-10-1-19Z`; return p(d, FL[i % 5]) + p(d, 'url(#fold)'); }).join('')}</g>`; };
  const FOLD = '<defs><linearGradient id="fold"><stop stop-color="#000" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".45"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>';
  /* 蝉趴在树枝上；叫的时候身边荡出一圈圈 */
  const bug = (x, y, w, flip) => `<g transform="translate(${flip ? x + w : x} ${y}) scale(${flip ? -1 : 1} 1)">${im('cicada', 0, 0, w)}<g transform="translate(${w * .48} ${w * .56})">${[0, 1, 2].map(i => `<circle class="ring r${i}" r="${w * .16}" fill="none" stroke="#fff" stroke-width="4"/>`).join('')}</g></g>`;
  const puffs = (x, y) => `<g class="smoke">${im('cloud', x - 16, y - 20, 32)}${im('cloud', x - 12, y - 48, 44)}${im('cloud', x - 24, y - 84, 60)}</g>`;
  const OVER = {
    spring: FOLD + `<g class="drift">${im('cloud', 180, 90, 230)}${im('cloud', 700, 40, 280)}</g>` + flags(430, 392, 604, 418, 26, 10) + flags(604, 418, 751, 374, 26, 9),
    summer: '<defs><linearGradient id="bark" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b07c50"/><stop offset=".5" stop-color="#8a5b36"/><stop offset="1" stop-color="#5a381f"/></linearGradient></defs>' + p('M780 132Q880 78 1010 86T1210 40V92Q1100 120 1010 116T786 162Q770 148 780 132Z', 'url(#bark)') + bug(470, 30, 350) + bug(850, 70, 360) + bug(-14, 260, 330, 1),
    autumn: FOLD + flags(655, 556, 360, 520, 34, 17) + flags(655, 556, 930, 510, 34, 16),
    winter: `<g opacity=".8">${puffs(500, 478)}${puffs(716, 478)}</g>`,
    night: '<defs><radialGradient id="glow"><stop stop-color="#ffb84d" stop-opacity=".62"/><stop offset="1" stop-color="#ff8a2c" stop-opacity="0"/></radialGradient><radialGradient id="fl" cx=".5" cy=".8" r=".8"><stop stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".75" stop-color="#ff7a1c"/><stop offset="1" stop-color="#d9280a"/></radialGradient></defs>' + [[420, 90, 4], [560, 60, 3], [690, 130, 4], [500, 210, 3], [790, 80, 3], [380, 260, 3], [240, 120, 4], [930, 150, 4], [1080, 90, 3], [120, 230, 3], [760, 240, 3]].map(([x, y, r], i) => `<circle class="tw" style="animation-delay:-${i * .37}s" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('') + '<circle cx="770" cy="800" r="170" fill="url(#glow)"/><circle cx="470" cy="800" r="150" fill="url(#glow)" opacity=".6"/><g class="fire">' + p('M742 816Q726 780 752 756Q752 772 762 772Q756 738 782 716Q780 744 796 756Q816 778 798 816Q770 830 742 816Z', 'url(#fl)') + '</g>',
    gold: `<g class="drift" opacity=".92">${im('cloud', 60, 520, 260)}${im('cloud', 880, 515, 280)}</g>`
  };
  const TONE = { spring: '#8fc8f0', summer: '#6cc0f5', autumn: '#7fb0dc', winter: '#9db8e6', night: '#2b2a68', gold: '#c08fb0' };
  const LIST = [['spring', '春 · 桃花沟', '燕子飞过，桃花瓣飘落'], ['summer', '夏 · 花湖草原', '蝉在树上叫，云慢慢走'], ['autumn', '秋 · 亚丁金林', '满天落叶，经幡在飘'], ['winter', '冬 · 四姑娘山', '下着雪，屋头亮着灯'], ['night', '夜 · 贡嘎星空', '星星在闪，时不时有流星'], ['gold', '晨 · 日照金山', '云海翻过来，雪山变金色']]
    .map(([k, n, d]) => ({ k, n, d, svg: mini => view(k, TONE[k], OVER[k], mini) }));
  const bySeason = m => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m];

  /* ———— 会动的东西：后面一层在棋盘背后，前面一层只有零星几个，轻轻飘过 ———— */
  const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)];
  function engine({ back, front, snd, still, quiet }) {
    let kind = '', W = 0, H = 0, D = 1, P = [], fly = [], last = 0, nextFly = 0, nextSound = 0, clock = 0;
    const size = () => { W = innerWidth; H = innerHeight; D = Math.min(1.75, devicePixelRatio || 1); for (const v of [back, front]) { v.width = W * D; v.height = H * D; } };
    const make = (f, any) => { const s = f ? rand(.55, .8) : rand(.6, 1.25), q = { f, s, x: rand(-.1, 1.1) * W, y: any ? rand(-.1, 1) * H : rand(-90, -20), r: rand(0, TAU), v: rand(-1.4, 1.4), p: rand(0, TAU), w: rand(.6, 1.6) };
      if (kind === 'autumn') Object.assign(q, { vy: rand(46, 84) * s, vx: rand(-34, 8), col: one(['#f2a01f', '#e8622a', '#cf3422', '#ffc93c', '#b8541f']), t: one([0, 0, 1, 2]) }); else if (kind === 'winter') Object.assign(q, { vy: rand(28, 62) * s, vx: rand(-14, 10), t: Math.random() < .3 ? 1 : 0 }); else if (kind === 'spring') Object.assign(q, { vy: rand(26, 52) * s, vx: rand(-40, -8), col: one(['#ffb3cc', '#ff94b8', '#fff']) }); else return null; return q; };
    const count = () => still ? 0 : { autumn: 30, winter: 60, spring: 26 }[kind] ? Math.round({ autumn: 30, winter: 60, spring: 26 }[kind] * Math.min(1.8, Math.max(.8, W * H / 420000))) : 0;
    function set(k) { if (k === kind) return; kind = k; P = []; fly = []; nextFly = clock + 1.2; nextSound = clock + 2; const n = count(); for (let i = 0; i < n; i++) P.push(make(false, true)); for (let i = 0; i < (n ? 6 : 0); i++) P.push(make(true, true)); clear(); }
    const clear = () => [back, front].forEach(v => v.getContext('2d').clearRect(0, 0, v.width, v.height));
    function leaf(g, q) {
      const k = q.s * 15; g.scale(Math.cos(q.p) * .85 + .15 * Math.sign(Math.cos(q.p) || 1), 1); g.fillStyle = q.col; g.beginPath();
      if (q.t === 0) { g.moveTo(0, -k); g.quadraticCurveTo(k * .95, -k * .2, 0, k); g.quadraticCurveTo(-k * .95, -k * .2, 0, -k); } // 桦树叶
      else if (q.t === 1) { g.moveTo(0, k * .5); g.quadraticCurveTo(-k * 1.1, k * .1, -k, -k * .5); g.quadraticCurveTo(-k * .5, -k * .95, -k * .06, -k * .7); g.lineTo(0, -k * .35); g.lineTo(k * .06, -k * .7); g.quadraticCurveTo(k * .5, -k * .95, k, -k * .5); g.quadraticCurveTo(k * 1.1, k * .1, 0, k * .5); } // 银杏
      else { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, m = i % 2 ? .42 : 1; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k * m, Math.sin(a) * k * m); } g.closePath(); } // 红枫
      g.fill(); g.strokeStyle = '#7a2f12'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -k * .5); g.lineTo(0, k * 1.35); g.stroke();
    }
    function flake(g, q) { const k = q.s * (q.t ? 9 : 4.2); if (!q.t) { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, k, 0, TAU); g.fill(); return; } g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6, x = Math.cos(a), y = Math.sin(a); g.moveTo(0, 0); g.lineTo(x * k, y * k); for (const s of [-.6, .6]) { g.moveTo(x * k * .55, y * k * .55); g.lineTo(x * k * .55 + Math.cos(a + s) * k * .38, y * k * .55 + Math.sin(a + s) * k * .38); } } g.stroke(); }
    function petal(g, q) { const k = q.s * 9; g.scale(1, Math.abs(Math.cos(q.p)) * .7 + .3); g.fillStyle = q.col; g.beginPath(); g.moveTo(0, k); g.bezierCurveTo(-k * 1.2, k * .2, -k * .8, -k, -k * .12, -k * .8); g.lineTo(0, -k * .55); g.lineTo(k * .12, -k * .8); g.bezierCurveTo(k * .8, -k, k * 1.2, k * .2, 0, k); g.fill(); }
    /* 燕子：剪刀尾，扇几下翅膀滑一段 */
    function swallow(g, b) {
      const k = b.s, w = Math.sin(b.t * 13) * (Math.sin(b.t * 1.7) > -.2 ? 1 : .15); g.save(); g.translate(b.x, b.y); g.scale(b.dir * k, k); g.rotate(b.tilt); const wing = (m, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(8, -2); g.quadraticCurveTo(0, -22 * w * m - 4, -26, -40 * w * m - 2); g.quadraticCurveTo(-14, -12 * w * m, -9, 2); g.closePath(); g.fill(); };
      wing(.85, '#3d4f86'); g.fillStyle = '#1d2a55'; g.beginPath(); g.moveTo(-14, -3); g.lineTo(-46, -11); g.lineTo(-24, 1); g.lineTo(-46, 9); g.lineTo(-13, 5); g.closePath(); g.fill(); g.beginPath(); g.ellipse(0, 0, 18, 7, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(16, -3, 7, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-1, 3.4, 14, 3.8, 0, 0, TAU); g.fill(); g.fillStyle = '#d8502c'; g.beginPath(); g.arc(18, 0, 3.8, 0, TAU); g.fill(); g.fillStyle = '#1d2a55'; g.beginPath(); g.moveTo(22, -5); g.lineTo(29, -2); g.lineTo(22, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(17.5, -4.6, 1.5, 0, TAU); g.fill(); wing(1, '#27376b'); g.restore();
    }
    function spawn() {
      if (kind === 'spring') { const dir = one([1, -1]), y = H * rand(.12, .28), n = one([2, 3, 3, 4]); for (let i = 0; i < n; i++) fly.push({ t: rand(0, 3), dir, s: rand(.75, 1.15), x: dir > 0 ? -60 - i * rand(50, 90) : W + 60 + i * rand(50, 90), y0: y + rand(-26, 26), a: rand(14, 40), v: rand(120, 170) }); nextFly = clock + rand(4, 7); }
      else if (kind === 'night') { fly.push({ m: 1, x: rand(.25, 1.05) * W, y: rand(0, .2) * H, t: 0, v: rand(420, 640) }); nextFly = clock + (Math.random() < .25 ? .35 : rand(2.5, 6)); }
      else nextFly = clock + 9;
    }
    function frame(now) {
      requestAnimationFrame(frame); const dt = Math.min(.06, (now - last) / 1000); if (now - last < 30) return; last = now; if (!kind || document.hidden) return; clock += dt;
      if (clock > nextSound) { nextSound = clock + (kind === 'summer' ? rand(9, 15) : rand(8, 15)); if (!quiet()) snd(kind); }
      if (still || (!P.length && kind !== 'night')) return; if (clock > nextFly) spawn();
      const B = back.getContext('2d'), F = front.getContext('2d'); clear(); const gust = Math.sin(clock * .5) * 18; const paint = { autumn: leaf, winter: flake, spring: petal }[kind];
      for (let i = 0; i < P.length; i++) { const q = P[i]; q.p += dt * q.w * 2; q.r += dt * q.v; q.y += q.vy * dt; q.x += (q.vx + gust + Math.sin(q.p) * 26) * dt; if (q.y > H + 30 || q.x < -.16 * W - 40 || q.x > 1.16 * W + 40) { P[i] = make(q.f); continue; } const g = q.f ? F : B; g.setTransform(D, 0, 0, D, q.x * D, q.y * D); g.globalAlpha = q.f ? .6 : 1; g.rotate(q.r); paint(g, q); }
      B.setTransform(D, 0, 0, D, 0, 0); F.setTransform(1, 0, 0, 1, 0, 0); B.globalAlpha = F.globalAlpha = 1;
      fly = fly.filter(b => { b.t += dt; if (b.m) { b.x -= b.v * dt; b.y += b.v * .5 * dt; const al = Math.min(1, b.t * 6) * Math.max(0, 1 - b.t / .95), z = B.createLinearGradient(b.x, b.y, b.x + 130, b.y - 65); z.addColorStop(0, `rgba(255,255,255,${al})`); z.addColorStop(1, 'rgba(255,255,255,0)'); B.strokeStyle = z; B.lineWidth = 3; B.lineCap = 'round'; B.beginPath(); B.moveTo(b.x, b.y); B.lineTo(b.x + 130, b.y - 65); B.stroke(); return b.t < .95; }
        b.x += b.v * b.dir * dt; const o = b.y; b.y = b.y0 + Math.sin(b.t * 1.5) * b.a; b.tilt = o ? Math.max(-.5, Math.min(.5, (b.y - o) / dt / 160)) : 0; swallow(B, b); return b.dir > 0 ? b.x < W + 90 : b.x > -90; });
    }
    size(); addEventListener('resize', () => { size(); const k = kind; kind = ''; set(k); }); requestAnimationFrame(frame); return { set, get state() { return { kind, n: P.length, fly: fly.length }; }, spawn };
  }
  return { LIST, bySeason, engine };
})();
if (typeof module !== 'undefined') module.exports = Bg;
