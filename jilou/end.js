/* 请问，几楼？—— 跨年夜收工以后 */
/* 烟花：一发升空，炸开；每成一家，多放一颗心 */
function Fire(cv, o = {}) {
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, HUE = ['#ff6a52', '#ffd35c', '#8fe6c4', '#ff9ccd', '#9fd0ff', '#fff0c2']; let W = 0, H = 0, k = 1, P = [], R = [], G = [], raf = 0, last = 0, next = .15, on = true, want = [];
  const size = () => { k = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; }, rnd = (a, b) => a + Math.random() * (b - a);
  function burst(x, y, kind) {
    const c = kind === 'heart' ? '#ff5c86' : HUE[Math.floor(rnd(0, 6))], c2 = HUE[Math.floor(rnd(0, 6))], n = kind === 'heart' ? 72 : 120, v = W * rnd(.62, .86), type = Math.random(), ring = type < .25, wil = type > .78 && !kind; G.push({ x, y, c, t: 0 }); for (let i = 0; i < n; i++) { let vx, vy; if (kind === 'heart') { const t = i / n * 6.283; vx = 16 * Math.sin(t) ** 3 / 16 * W * .46; vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * W * .46; } else { const a = i / n * 6.283 * (ring ? 1 : 7) + rnd(-.05, .05), s = ring ? (i % 3 ? 1 : .5) * rnd(.96, 1.02) : Math.sqrt(rnd(.06, 1)); vx = Math.cos(a) * v * s; vy = Math.sin(a) * v * s; } const m = kind === 'heart' ? rnd(1.7, 2.1) : wil ? rnd(1.8, 2.7) : rnd(1.1, 1.9); P.push({ x, y, vx, vy, t: 0, m, c: wil ? (i % 4 ? '#ffcf6a' : '#fff3cf') : kind ? (i % 4 ? c : '#ffc2d2') : i % 3 ? c : c2, w: rnd(2.2, 3.6), l: wil ? .2 : .095, g: wil ? 78 : 40 }); }
    if (o.boom) o.boom(c);
  }
  function up(kind) { R.push({ x: rnd(.18, .82) * W, y: H, to: rnd(.16, .5) * H, v: H * rnd(1, 1.25), kind }); if (o.whistle) o.whistle(); }
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; if (cv.clientWidth !== W || cv.clientHeight !== H) size(); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (on && (next -= dt) <= 0) { up(want.shift()); if (!calm && Math.random() < .3) up(); next = calm ? 2.2 : rnd(o.gap || .45, (o.gap || .45) * 2.2); }
    for (const r of R) { r.y -= r.v * dt; r.v *= Math.exp(-.9 * dt); g.strokeStyle = '#ffe2a0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y + r.v * .07); g.stroke(); if (r.y <= r.to || r.v < H * .16) { r.dead = 1; burst(r.x, r.y, r.kind); } } R = R.filter(r => !r.dead);
    for (const q of G) { q.t += dt; const a = Math.max(0, 1 - q.t / .55), z = W * (.3 + q.t * .5), d = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, z); d.addColorStop(0, q.c); d.addColorStop(1, '#0000'); g.globalAlpha = a * .55; g.fillStyle = d; g.fillRect(q.x - z, q.y - z, z * 2, z * 2); } g.globalAlpha = 1; G = G.filter(q => q.t < .55);
    for (const p of P) { p.t += dt; const f = Math.exp(-2.1 * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.max(0, 1 - p.t / p.m); g.globalAlpha = a < .35 ? a / .35 * (Math.random() < .35 ? .35 : 1) : 1; g.strokeStyle = p.c; g.lineWidth = p.w * (.5 + a * .5); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * p.l, p.y - p.vy * p.l); g.stroke(); } g.globalAlpha = 1; P = P.filter(p => p.t < p.m);
  }
  size(); raf = requestAnimationFrame(frame); return { stop() { cancelAnimationFrame(raf); }, heart(n = 1) { for (let i = 0; i < n; i++) want.push('heart'); }, rest() { on = false; }, go() { on = true; } };
}

const End = (() => {
  const $ = (q, r = document) => r.querySelector(q), M = Store.M, C = Cast.P; let es = null, skip = null, u = 54;
  const LAST = { worker: '今晚我没睡着。', dog: '馒头给你占的座。', rider: '这单不急，您先吃。', aunt: '音响我关了，听烟花。', cake: '蛋糕给你留了一角。', coder: '我坐中间，也行。', thief: '你的钱包，还你。', guard: '今晚不查证件。', kid: '我只按了一颗按钮！', star: '没开播，就咱们看。', magic: '把人变齐，最难了。', match: '我早说这楼有缘。', coach: '今晚不算热量。', nurse: '都好好吃饭。', cat: '喵。' };
  const beat = ms => new Promise((ok, no) => { const t = setTimeout(go, ms); function go() { clearTimeout(t); skip = null; if (es && es.isConnected) ok(); else no('gone'); } skip = go; }), nap = ms => new Promise((ok, no) => setTimeout(() => (es && es.isConnected ? ok() : no('gone')), ms));
  function stage(cls, html) { Pages.show('end ' + cls, `<div class="es">${html}</div>`, () => { }); es = $('.es'); const W = $('#app').clientWidth; u = W / 7.26; document.documentElement.style.setProperty('--u', u + 'px'); es.onclick = () => skip && skip(); return es; }
  const cap = (a, b = '') => { const c = $('.cap', es); if (c) c.innerHTML = `<div><b>${a}</b>${b ? `<p>${b}</p>` : ''}</div>`; }, put = (e, x, y, k = 1) => { e.style.transform = `translate3d(${(x * u).toFixed(1)}px,${(-y * u).toFixed(1)}px,0) scale(${k})`; };
  function person(id, mood, box) { const e = document.createElement('div'); e.className = 'p' + (id === 'cat' ? ' cat' : ''); e.dataset.id = id; e.innerHTML = `<div class="bods">${Cast.body(id, mood)}</div>`; box.append(e); return e; }
  function say(e, t, cls = '') { const o = $('.sm', e); if (o) o.remove(); const s = document.createElement('div'); s.className = 'sm ' + cls; s.textContent = t; e.append(s); const id = e.dataset.id, ch = $('.ch', e); if (id !== 'cat') { Cast.setMood(ch, 'talk'); [...t].forEach((c, i) => i % 2 || setTimeout(() => Sfx.talk(id, c), i * 42)); setTimeout(() => Cast.setMood(ch, 'joy'), 350 + t.length * 45); } else Sfx.play('meow'); }

  async function go(S) {
    Core.marry(S); const sum = Core.summary(S), hearts = id => Object.keys(S.rel).reduce((a, k) => a + (k.split('-').includes(id) ? S.rel[k].h : 0), 0), warm = sum.warm.slice().sort((a, b) => hearts(a) - hearts(b)); Play.close();
    try { await roof(S, sum); await lift(S, warm); await feast(S, warm); light(S, sum); } catch (e) { if (e !== 'gone') throw e; }
  }

  /* 一、天台 */
  async function roof(S, sum) {
    stage('roofs', '<canvas></canvas><div class="rf"></div><div class="folk"></div><div class="glow"></div><div class="cap"></div><em class="nx2">点一下，往下看</em>'); Sfx.music('eve'); const box = $('.folk', es), ids = sum.living, gl = $('.glow', es), n = ids.length, per = Math.ceil(n / 2);
    const f = Fire($('canvas', es), { boom: c => { gl.style.setProperty('--f', c); gl.getAnimations().forEach(a => a.cancel()); gl.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 700 }); Sfx.play('boom'); }, whistle: () => Sfx.play('whistle') }); Pages.fire = f; f.heart(Math.max(1, sum.families.length));
    ids.forEach((id, i) => { const row = i < per ? 0 : 1, m = row ? n - per : per, j = row ? i - per : i, e = person(id, ['joy', 'happy', 'shock', 'joy', 'happy'][i % 5], box), gap = Math.min(1.25, 6.3 / Math.max(1, m - 1)); put(e, 3.63 + (j - (m - 1) / 2) * gap + (row ? .1 : -.1), row ? .5 : 1.42, row ? .72 : .66); e.style.zIndex = row ? 5 : 2; }); if (S.stat.cat) put(person('cat', 'joy', box), 6.7, .28, .9);
    cap('新年了'); await beat(3200); cap('满楼的人都在天台，仰着头', sum.families.length ? `今年，${sum.families.length} 户成了一家` : ''); await beat(4200); cap('你守着电梯，只听见响'); await beat(3600);
  }

  /* 二、电梯空了，又满了 */
  const PUSH = ['往里站站，师傅。', '挤一挤，都能上。', '借过借过。', '再往里点。', '师傅，别站门口。', '还有人！等等！', '我贴着墙站。'];
  async function lift(S, warm) {
    const cw = 4.9, top = S.floors + 1, FH = 5.1, fl = f => (f > top ? '' : f === top ? 'r-roof' : 'r-' + (S.shops[f] || (f === 1 ? 'lobby' : 'hall' + 'abc'[(f + S.seed) % 3])));
    stage('lifts', `<div class="cap"></div><div class="stage"><div class="view"><div class="strip"><div class="floors">${Array.from({ length: top + 1 }, (_, i) => i + 1).map(f => `<div class="fl ${f === top ? 'roof' : f > top ? 'sky' : ''}" style="bottom:calc(var(--u)*${((f - 1) * FH).toFixed(2)});${f < top ? `background-image:url(img/${fl(f)}.webp)` : ''}">${f > top ? '' : `<b>${f === top ? '天台' : f + '楼'}</b>`}</div>`).join('')}</div></div><div class="car" style="background-image:url(img/r-car6.webp)"></div><div class="led"><i></i><b>1</b></div><div class="folk"></div><div class="gate"><svg viewBox="0 0 30 200" preserveAspectRatio="none"><defs><pattern id="lat2" width="15" height="25" patternUnits="userSpaceOnUse"><path d="M0 0L15 25M15 0L0 25"/></pattern></defs><rect width="30" height="200" fill="url(#lat2)"/><path d="M1 0V200M15 0V200M29 0V200"/></svg></div><div class="post"></div></div><div class="dusk"></div></div>`);
    document.documentElement.style.setProperty('--cw', cw * u + 'px'); const st = $('.stage', es), box = $('.folk', es), led = $('.led', es), lb = $('b', led), fls = $('.floors', es); led.style.left = (2.45 + 1.83 * .93) * u - 27 + 'px'; led.style.top = Math.max(5, st.clientHeight - 4.43 * u - 16) + 'px';
    const me = person('me', 'fine', box); put(me, cw - .72, .55); me.style.zIndex = 20; Sfx.music('hush'); cap('烟花放完，电梯空了'); await beat(2600); cap('你正准备收工'); Cast.setMood($('.ch', me), 'sleep'); await beat(2200);
    st.classList.add('open'); Sfx.play('open'); Cast.setMood($('.ch', me), 'shock'); cap('门又开了'); await beat(1300); Sfx.music('end'); const who = warm.length ? warm : ['cat'], ps = [me];
    for (let i = 0; i < who.length; i++) {
      const id = who[i], e = person(id, 'joy', box); e.style.transition = 'none'; put(e, cw + 1.9, .55); void e.offsetWidth; e.style.transition = ''; e.style.zIndex = 21 + i; ps.push(e); const m = ps.length, a = .62, b = cw - .55; if (id === 'cat') put(e, cw - .1, .2); else ps.forEach((p, j) => put(p, a + (b - a) * (m === 2 ? (j ? 1 : .35) : j / (m - 1)), .55 - (j % 2 ? .1 : 0)));
      Sfx.play('step'); if (id !== 'cat' && i < 7 && i < who.length - 1 || (i === 0 && id !== 'cat')) { es.querySelectorAll('.sm').forEach(s => s.remove()); say(e, PUSH[i % PUSH.length]); } if (i === 1) Cast.setMood($('.ch', me), 'shy'); await nap(i < 2 ? 1150 : 620);
    }
    const last = ps[ps.length - 1]; es.querySelectorAll('.sm').forEach(s => s.remove()); await beat(700); st.classList.remove('open'); Sfx.play('open'); cap(who.length > 1 ? '他们一个个挤进来，把你挤到了最里面' : who[0] === 'cat' ? '进来的是那只橘猫' : '你被挤到了最里面'); await beat(2300);
    if (who[0] === 'cat') { say(last, '喵？', 'ask2'); cap('它坐在门边，回头看你', '好像在问：请问，几楼？'); } else { const nm = C[last.dataset.id].n; cap(`${nm}站在门边，手放在按钮上，回头问你`); await beat(1900); say(last, '请问，几楼？', 'ask2'); } await beat(2400);
    /* 那颗没写字的按钮 */
    const pan = document.createElement('div'); pan.className = 'pnl'; pan.innerHTML = `<p>最上面那颗没写字的按钮，亮了</p><div><button class="bk" data-f="0" aria-label="没写字的按钮"></button>${Array.from({ length: S.floors }, (_, i) => S.floors - i).map(f => `<button data-f="${f}">${f}</button>`).join('')}</div>`; es.append(pan); cap('“请问，几楼？”'); Sfx.play('glow');
    await new Promise((ok, no) => { pan.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.f !== '0') { Sfx.play('dull'); $('p', pan).textContent = '今晚不去那儿'; return; } b.classList.add('hit'); Sfx.play('key'); setTimeout(() => (es.isConnected ? ok() : no('gone')), 420); }; });
    pan.classList.add('bye'); es.querySelectorAll('.sm').forEach(s => s.remove()); cap(''); ps.forEach(p => p !== me && p.dataset.id !== 'cat' && Cast.setMood($('.ch', p), 'joy')); Cast.setMood($('.ch', me), 'happy'); const D = 3400; fls.style.transition = `transform ${D}ms cubic-bezier(.5,0,.35,1)`; fls.style.transform = `translateY(${top * FH * u}px)`; $('i', led).className = 'up'; $('.view', es).classList.add('ride'); Sfx.play('rise');
    const ease = t => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); for (let t = 0; t <= D; t += 110) { const f = 1 + Math.round(ease(t / D) * top); lb.textContent = f > top ? '家' : f === top ? '顶' : f; lb.className = f >= top ? 'zh' : ''; await nap(110); } $('.view', es).classList.remove('ride'); $('i', led).className = ''; Sfx.play('ding', 9); await nap(500); st.classList.add('open'); Sfx.play('open'); const w = document.createElement('div'); w.className = 'warm'; es.append(w); await nap(900);
  }

  /* 三、天台上面，多出来的一层 */
  async function feast(S, warm) {
    stage('feast', '<canvas></canvas><div class="cap"></div><div class="tb"><div class="rf2"></div><div class="folk"></div><img class="tbl" src="img/t-feast.webp" alt="一桌夜宵"><div class="folk fr"></div><button class="stool"><img src="img/t-stool.webp" alt=""><b>坐</b></button></div>'); const box = $('.folk', es), f = Fire($('canvas', es), { gap: 1.1, boom: () => Sfx.play('boom', .35) }); Pages.fire = f;
    const ids = warm.slice().reverse(), n = ids.length, r1 = n <= 7 ? n : Math.ceil(n * .56), ps = []; ids.forEach((id, i) => { const back = i >= r1, m = back ? n - r1 : r1, j = back ? i - r1 : i, t = m === 1 ? .5 : j / (m - 1), sp = back ? Math.min(.72, .17 * (m - 1)) : Math.min(1, .2 * (m - 1)), a = (t - .5) * sp * Math.PI * .9, e = person(id, 'joy', box); put(e, 3.63 + Math.sin(a) * (back ? 2.7 : 2.85), (back ? 2.62 : 1.1) + Math.cos(a) * (back ? .36 : .95), back ? .8 : .86); e.style.zIndex = back ? 1 : 10 - Math.round(Math.cos(a) * 5); ps.push(e); e.onclick = ev => { ev.stopPropagation(); talk(e); }; });
    const cat = person('cat', 'joy', $('.fr', es)); put(cat, n ? 6.1 : 3.63, n ? .05 : 2.9, n ? 1.15 : 1.35); if (!n) { cat.parentNode.classList.add('on'); cat.style.zIndex = 3; } cat.onclick = ev => { ev.stopPropagation(); talk(cat); };
    const talk = e => { es.querySelectorAll('.sm').forEach(s => s.remove()); es.querySelectorAll('.p').forEach(p => p.classList.remove('top2')); e.classList.add('top2'); say(e, LAST[e.dataset.id]); };
    cap('天台上面，多出来一层', '门牌还没写字'); await beat(2900); cap(n ? `桌边坐了 ${n} 个人，给你留了一张凳子` : '桌子早就摆好了', n ? '' : '橘猫在等你'); await beat(2200); const st = $('.stool', es); st.classList.add('on'); let sat = 0; const sit = new Promise((ok, no) => { st.onclick = e => { e.stopPropagation(); sat = 1; ok(); }; });
    (async () => { try { for (const e of [...ps, cat]) { if (sat) return; talk(e); await nap(2300); if (e === ps[3]) await nap(300); } } catch (x) { } })(); await sit; es.querySelectorAll('.sm').forEach(s => s.remove()); $('.tb', es).classList.add('in'); Sfx.play('cheer'); f.heart(3); cap(n ? '新年好，师傅' : '新年好', n ? '菜都齐了，就等你' : '猫也算一家人'); ps.forEach(p => Cast.setMood($('.ch', p), 'joy')); await nap(900); await beat(3600);
  }

  /* 四、这栋楼亮灯了 */
  function light(S, sum) {
    const nw = !M.street.some(b => b.seed === S.seed), d = new Date(), b = { name: S.name, seed: S.seed, when: `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`, earned: S.earned, living: sum.living, fam: sum.families.map(([a, c]) => [a, c, Talk.P[Talk.order(a, c)].home]), fr: sum.friends.map(f => f.slice(0, 2)), best: S.stat.best, bestM: S.stat.bestM };
    if (nw) { M.street.push(b); if (M.street.length > 60) M.street.shift(); M.wins++; for (const [a, c] of sum.families) M.homes[Talk.order(a, c)] = 1; M.best = Math.max(M.best, S.earned); Store.keep(); } Store.clear(); Sfx.music('street');
    Pages.show('street lit', `<div class="top"><h2>${S.name}亮灯了</h2></div><div class="one">${Pages.house(b, 0)}</div><div class="tri"><div><b>¥${S.earned}</b>一共赚了</div><div><b>${sum.families.length}</b>户一家人</div><div><b>${sum.friends.length}</b>对朋友</div></div><div class="foot"><button class="go" data-go="st"><b>去灯火长街</b></button><button class="go sub" data-go="home"><b>回门口</b></button></div>`, g => { if (g === 'b') Pages.one(b); if (g === 'st') Pages.street(); if (g === 'home') Pages.title(); });
    document.querySelectorAll('.one u').forEach((w, i) => { w.style.animation = `lamp .5s ${.5 + i * .17}s both`; setTimeout(() => w.isConnected && Sfx.play('lamp', i), 500 + i * 170); });
  }
  return { go };
})();
