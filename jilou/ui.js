/* 请问，几楼？—— 开电梯的画面：规则在 core.js，这里只管演 */
const Play = (() => {
  const $ = (q, r = document) => r.querySelector(q), el = (c, t, tag = 'div') => { const e = document.createElement(tag); if (c) e.className = c; if (t) e.innerHTML = t; return e; };
  const M = Store.M, FH = 5.1, HEART = 'M12 21C5 15.500 2 12 2 7.800 2 4.800 4.300 2.700 7 2.700c2 0 3.800 1 5 2.900 1.200-1.900 3-2.900 5-2.900 2.700 0 5 2.100 5 5.100 0 4.200-3 7.700-10 13.200z';
  let S = null, done = null, u = 54, rh = 28, cw = 4.06, vw = 7.26, pan = 0, T = [], shown = {}, forced = 0, greeted = 0, hintT = 0, alive = false, lastPos = 0; const els = new Map(), R = {};
  const fname = f => (S && f === S.floors + 1 ? '天台' : f + '楼'), fshort = f => (S && f === S.floors + 1 ? '顶' : String(f)), color = n => (n >= 8 ? 'g0' : n >= 4 ? 'g1' : 'g2'), head = id => `<img src="img/h-${id}.webp" alt="${Cast.P[id] ? Cast.P[id].n : ''}" draggable="false">`, eve = () => S.night === 7 && S.mode === 'run';

  /* —— 一串动画：能被下一步操作立刻催完 —— */
  const at = (ms, fn) => { const r = { fn }; r.id = setTimeout(() => { T.splice(T.indexOf(r), 1); fn(); }, ms); T.push(r); };
  function flush() { const q = T; T = []; for (const r of q) { clearTimeout(r.id); r.fn(1); } }

  /* —— 搭台子 —— */
  function open(state, end) {
    S = state; done = end; alive = true; greeted = 0; forced = 0; T = []; shown = {}; els.forEach(e => e.remove()); els.clear(); if (!S.said) S.said = {};
    Object.assign(R, { play: $('#play'), when: $('.when'), left: $('.left'), purse: $('.purse'), slips: $('.slips'), next: $('.next'), tower: $('.tower'), stage: $('.stage'), view: $('.view'), floors: $('.floors'), car: $('.car'), folk: $('.folk'), links: $('.links'), gate: $('.gate'), led: $('.led'), talk: $('.talk'), fx: $('.fx'), hint: $('.hint'), tip: $('.tip'), card: $('.card'), door: $('.door'), key: $('.key'), up: $('.ar.up'), dn: $('.ar.dn'), desk: $('.desk') });
    R.play.hidden = false; R.links.innerHTML = R.fx.innerHTML = R.talk.innerHTML = ''; R.tip.hidden = R.card.hidden = true; R.stage.querySelectorAll('.cover,.pad').forEach(e => e.remove()); chat.q = []; chat.on = 0; clearTimeout(chat.t);
    build(); fit(); R.floors.style.transition = 'none'; slide(S.pos, 0); sync(true); void R.floors.offsetWidth;
  }
  const kindOf = f => (f === S.floors + 1 ? 'roof' : S.shops[f] || (f === 1 ? 'lobby' : 'hall' + 'abc'[(f + S.seed) % 3]));
  const SHOP = { tea: '奶茶', chess: '棋牌', diner: '食堂' };
  function build() {
    const top = Core.top(S); let h = `<button class="row top" data-f="0" aria-label="最上面那颗没写字的按钮"><span class="no"><b>?</b></span><span class="well"></span><span class="q"></span></button>`, g = '';
    for (let f = top; f >= 1; f--) { const sh = S.shops[f], sign = f === Core.target(S) && f !== 1 && !['rain', 'dry'].includes(S.special) && !eve(); h += `<div class="row ${f > S.floors ? 'roof' : ''}" data-f="${f}"><span class="no"><b>${f > S.floors ? '顶' : f}</b></span><span class="well"></span><span class="q"></span><span class="shop">${sign ? '<em>今晚去</em>' : ''}${sh ? `<img src="img/t-${sh}.webp" alt="${SHOP[sh]}">` : ''}</span></div>`; }
    R.tower.innerHTML = h + '<div class="lift"><i></i></div>'; R.lift = $('.lift', R.tower);
    for (let f = 1; f <= top; f++) { const k = kindOf(f); g += `<div class="fl ${k === 'roof' ? 'roof' : k === 'diner' ? 'dark' : ''}" style="bottom:calc(var(--u)*${((f - 1) * FH).toFixed(2)});${k === 'roof' ? '' : `background-image:url(img/r-${k}.webp)`}"><b>${f > S.floors ? '天台' : f + '楼'}</b>${f === 1 && S.up.sofa ? '<img class="so" src="img/t-sofa.webp" alt="">' : ''}</div>`; }
    R.floors.innerHTML = g; const n = Core.CFG.cap + (S.up.wide || 0); cw = { 4: 4.06, 5: 4.5, 6: 4.9 }[n]; R.car.style.backgroundImage = `url(img/r-car${n}.webp)`;
    $('.mir').classList.toggle('on', !!S.up.mirror); $('.ral').classList.toggle('on', !!S.up.rail); $('.rad').classList.toggle('on', !!S.up.radio); $('.sof').classList.toggle('on', S.special === 'move'); R.key.hidden = !S.up.express; R.slips.classList.toggle('off', !!S.calm);
  }
  function fit() {
    if (!S || R.play.hidden) return; const a = $('#app'), W = a.clientWidth, H = R.play.clientHeight; u = W / 7.26; vw = 7.26; const rows = Core.top(S) + 1, fix = 50 + 46 + 76, rest = H - fix - 5.15 * u; rh = Math.max(19, Math.min(36, Math.floor(rest / rows)));
    const st = document.documentElement.style; st.setProperty('--u', u + 'px'); st.setProperty('--rh', rh + 'px'); st.setProperty('--cw', cw * u + 'px');
    const n = Core.CFG.cap + (S.up.wide || 0), w = { 4: 2.03, 5: 2.25, 6: 2.45 }[n]; R.led.style.left = (w + (w - .62) * .93) * u - 27 + 'px'; R.led.style.top = Math.max(5, R.stage.clientHeight - 4.43 * u - 16) + 'px';
  }

  /* —— 位置：单位是 u，原点在台子左下角 —— */
  const slots = () => Core.CFG.cap + (S.up.wide || 0);
  function slotX(i) { const n = slots(), m = .68, j = i + (S.special === 'move' ? 1 : 0); return m + (cw - m - .46) / (n - 1) * j; }
  const carX = (r, i) => slotX(i) + (r.m.length > 1 && i === 0 && S.special !== 'move' ? .2 : 0);
  function hallX(i, n) { const a = cw + .98, b = vw + pan - .42, w = b - a; return n === 1 ? a + Math.min(.5, w * .3) : a + Math.min(1, w / (n - 1)) * i; }
  const put = (e, x, y) => { e.style.transform = `translate3d(${(x * u).toFixed(1)}px,${(-y * u).toFixed(1)}px,0)`; };
  const isDue = r => r.to === S.pos;
  function make(r) {
    const e = el('p' + (r.m.length > 1 ? ' fam' : '') + (r.m.includes('magic') || r.m.includes('rider') ? ' tall' : '') + (r.m.length === 1 && r.m[0] === 'kid' ? ' kid' : ''), `<div class="bods">${r.m.map(id => Cast.body(id, 'fine')).join('')}</div><div class="tag"><b></b>${r.m.length > 1 ? '<span class="hm">家</span>' : ''}<i></i></div><div class="to"></div>`);
    e.dataset.k = r.k; $('.to', e).textContent = fshort(r.to); R.folk.append(e); els.set(r.k, e); return e;
  }
  function paint(r, n = shown[r.k]) { // 头顶的数字和表情
    const e = els.get(r.k); if (!e) return; const b = $('.tag b', e), old = +b.textContent; if (b.textContent !== String(n)) { b.textContent = n; b.classList.remove('hit', 'up'); if (b.dataset.on) { void b.offsetWidth; if (n - old <= -2) b.classList.add('hit'); else if (n > old) b.classList.add('up'); } b.dataset.on = 1; }
    b.className = b.className.replace(/g\d/, '').trim() + ' ' + color(n); e.classList.toggle('mad', n <= 3 && !r.z); if (!e.dataset.talk) e.querySelectorAll('.ch').forEach(c => Cast.setMood(c, r.z && c.dataset.id === 'worker' ? 'sleep' : r.z ? 'fine' : Cast.moodOf(n)));
  }
  function layout() {
    const seen = new Set(), here = S.hall.filter(r => r.from === S.pos), need = .98 + .42 + (here.length - 1) * .78; pan = S.open && here.length > 1 ? Math.max(0, Math.min(2.1, need - (vw - cw))) : 0; R.view.style.transform = pan ? `translateX(${(-pan * u).toFixed(1)}px)` : '';
    S.car.forEach((r, i) => { let e = els.get(r.k); seen.add(r.k); if (!e) e = make(r); e.classList.remove('h', 'ask'); e.style.zIndex = 10 + i; put(e, carX(r, i), .55); e.classList.toggle('due', isDue(r) && !r.z); const d = S.over ? -1 : Core.delta(S, i), t = $('.tag i', e), z = $('.zz', e); t.textContent = d === -1 || r.z ? '' : d === 0 ? '不掉' : d > 0 ? '+' + d : d; t.className = d >= 0 ? 'g' : ''; if (r.z && !z) e.append(el('zz', 'Zzz')); else if (!r.z && z) z.remove(); });
    const by = {}; for (const r of S.hall) (by[r.from] = by[r.from] || []).push(r);
    for (const f in by) by[f].forEach((r, i) => { let e = els.get(r.k), nw = !e; seen.add(r.k); if (nw) { e = make(r); e.style.transition = 'none'; put(e, hallX(i, by[f].length) + 1.6, .55 + (f - S.pos) * FH); void e.offsetWidth; e.style.transition = ''; } e.classList.add('h'); e.style.zIndex = 9 - Math.min(8, i); put(e, hallX(i, by[f].length), .55 + (f - S.pos) * FH); e.classList.toggle('ask', !!S.open && +f === S.pos && S.car.length < Core.capacity(S)); e.style.visibility = Math.abs(f - S.pos) > 2 ? 'hidden' : ''; });
    els.forEach((e, k) => { if (!seen.has(k) && !e.classList.contains('out')) { e.remove(); els.delete(k); } });
  }
  function links() { // 相邻两人中间的圆牌：一圈是聊天进度，中间是关系
    const seen = new Set(), c = S.car; if (!S.over) for (const [A, B] of Core.pairs(S)) {
      const k = Core.tk(A, B), i = c.indexOf(A), j = c.indexOf(B), need = Core.need(S, A, B), v = Math.min(1, (S.near[k] || 0) / need), b = Core.bond(S, A, B); let h = 0; for (const a of A.m) for (const x of B.m) { const r = Core.rel(S, a, x); if (r) h = Math.max(h, r.h); }
      const rem = Math.max(0, need - (S.near[k] || 0)), lo = Math.min(A.n + rem * Core.delta(S, i), B.n + rem * Core.delta(S, j)), col = v >= 1 ? '#9aa39f' : lo >= 8 ? '#2c8a57' : lo <= 3 && S.cat.at !== 'car' ? '#cf2a1c' : '#d59a26'; let e = R.links.querySelector(`[data-k="${k}"]`); seen.add(k); if (!e) { e = el('ln'); e.dataset.k = k; R.links.append(e); }
      e.classList.toggle('foe', !!b.foe); e.classList.toggle('pal', !!b.friend); e.style.left = (carX(A, i) + carX(B, j)) / 2 * u + 'px'; e.style.bottom = (j - i > 1 ? 1.75 : .92) * u + 'px'; e.style.setProperty('--v', v); e.style.setProperty('--c', col); e.style.zIndex = 28;
      const ic = b.foe ? '<path d="M13.500 2L5 13.500h5L8.500 22 19 9.500h-6z" fill="#cf2a1c"/>' : `<defs><linearGradient id="h${h}" x1="0" y1="1" x2="0" y2="0"><stop offset="${[0, .5, 1, 1][h]}" stop-color="#ee3f66"/><stop offset="${[0, .5, 1, 1][h]}" stop-color="#fff"/></linearGradient></defs><path d="${HEART}" fill="url(#h${h})" stroke="${h ? '#ee3f66' : '#a59a90'}" stroke-width="2"/>`; if (e.dataset.i !== h + '/' + b.foe) { e.dataset.i = h + '/' + b.foe; e.innerHTML = `<svg viewBox="0 0 24 24">${ic}</svg>`; }
    } R.links.querySelectorAll('.ln').forEach(e => { if (!seen.has(e.dataset.k)) e.remove(); });
  }
  function kitty() {
    let e = els.get('cat'); const c = S.cat; if (c.at === 'gone') { if (e) { e.remove(); els.delete('cat'); } return; } if (!e) { e = el('p cat', `<div class="bods">${Cast.body('cat')}</div>`); R.folk.append(e); els.set('cat', e); } e.classList.remove('out');
    if (c.at === 'car') put(e, cw - .02, .2); else put(e, vw - .5 + pan, .3 + (c.f - S.pos) * FH);
  }

  /* —— 把画面对齐到状态 —— */
  function hud() {
    const sp = S.special ? Talk.SP[S.special][0] : ''; $('b', R.when).textContent = S.mode === 'daily' ? '每日一楼' : S.mode === 'zen' ? '发呆' : eve() ? '跨年夜' : `第 ${S.night} 夜`; $('i', R.when).textContent = S.mode === 'zen' ? S.name || '' : sp || (S.mode === 'daily' ? +S.date.slice(5, 7) + ' 月 ' + +S.date.slice(8) + ' 日' : S.name || '');
    const left = S.steps ? S.steps - S.step : 0; R.left.hidden = !S.steps; $('b', R.left).textContent = String(left).padStart(2, '0'); R.left.classList.toggle('low', left <= 8 && !S.over);
    const f = S.mode === 'run' ? Core.fee(S) : 0, b = $('b', R.purse), v = '¥' + (S.mode === 'run' ? S.money : S.tonight); if (b.textContent !== v) b.textContent = v; R.purse.classList.toggle('ok', f > 0 && S.money >= f); $('i', R.purse).textContent = f ? (S.money >= f ? `够交 ${f} 了` : `物业费 ${f}`) : S.mode === 'run' ? '今晚不收费' : S.mode === 'daily' ? '今晚赚的' : '收着玩'; $('s', R.purse).style.width = f ? Math.min(100, S.money / f * 100) + '%' : '100%';
    R.slips.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i < S.strikes));
  }
  function preview() {
    const base = Math.floor(S.step / S.every) * S.every; R.next.innerHTML = S.queue.slice(0, 2).map((q, i) => { const a = base + S.every * (i + 1), no = S.steps && a >= S.steps, ms = q.ms.flat(); return `<button data-i="${i}" class="${ms.length > 1 || q.to > S.floors ? 'sq' : ''}" ${no ? 'style="opacity:.45"' : ''}><span class="hd">${ms.slice(0, 3).map(head).join('')}</span><p>${fname(q.from)}<em>→</em>${fname(q.to)}</p><small>${S.mode === 'zen' ? '' : no ? '不来了' : `${a - S.step}步后`}</small></button>`; }).join('');
  }
  function tower() {
    const by = {}; for (const r of S.hall) (by[r.from] = by[r.from] || []).push(r); const dest = new Set(S.car.map(r => r.to));
    R.tower.querySelectorAll('.row').forEach(row => { const f = +row.dataset.f; if (!f) return; row.classList.toggle('here', f === S.pos); row.classList.toggle('lit', dest.has(f)); const q = $('.q', row), list = by[f] || [], ids = new Set(list.map(r => 'k' + r.k)); if (S.cat.at === 'hall' && S.cat.f === f) ids.add('cat');
      q.querySelectorAll('.mini').forEach(m => { if (!ids.has(m.dataset.k)) m.remove(); }); const wide = list.reduce((a, r) => a + rh * (r.m.length > 1 ? 1.7 : .95) + 50, 0), room = R.tower.clientWidth - 72 - ($('.shop em', row) ? 84 : S.shops[f] ? 36 : 4); row.classList.toggle('tight', wide > room); row.classList.toggle('tiny', wide - list.length * 27 > room);
      for (const r of list) { let m = q.querySelector(`[data-k="k${r.k}"]`); if (!m) { m = el('mini', r.m.map(head).join('') + `<b></b><i>→${fshort(r.to)}</i>`); m.dataset.k = 'k' + r.k; q.append(m); } const b = $('b', m); b.textContent = r.n; b.className = color(r.n); }
      if (ids.has('cat') && !q.querySelector('[data-k="cat"]')) { const m = el('mini', head('cat')); m.dataset.k = 'cat'; q.append(m); } });
  }
  function desk() {
    const here = S.hall.filter(r => r.from === S.pos).length, full = S.car.length >= Core.capacity(S), b = $('b', R.door), i = $('i', R.door); let t = '开门', x = '', idle = false, big = false;
    if (S.over) { t = '收工'; idle = true; } else if (S.open) { idle = true; t = here ? (full ? '满员了' : '点人上车') : '门开着'; x = here && !full ? here + ' 人等' : ''; }
    else { const w = Core.use(S), p = Core.peek(S); if (p) { x = '+' + p.pay; big = true; } else if (w === 'asleep') { x = '叫不醒'; idle = true; } else if (w === 'no') idle = true; else x = here ? here + ' 人等' : '猫'; }
    b.textContent = t; i.textContent = x; R.door.classList.toggle('idle', idle); R.door.classList.toggle('big', big); R.up.disabled = !Core.can.move(S, 1); R.dn.disabled = !Core.can.move(S, -1); if (S.up.express) { $('b', R.key).textContent = S.keys; R.key.disabled = !S.keys || !!S.over; }
  }
  function led(dir) { const b = $('b', R.led), s = fshort(S.pos); b.textContent = s; b.className = s === '顶' ? 'zh' : ''; $('i', R.led).className = dir || ''; }
  function sync() { for (const r of S.car) shown[r.k] = r.n; for (const r of S.hall) shown[r.k] = r.n; layout(); for (const r of S.car) paint(r); for (const r of S.hall) paint(r); kitty(); links(); hud(); preview(); tower(); desk(); R.stage.classList.toggle('open', !!S.open); led(); }

  function slide(f, D) { R.floors.style.transition = D ? `transform ${D}ms cubic-bezier(.4,0,.3,1)` : 'none'; R.floors.style.transform = `translateY(${((f - 1) * FH * u).toFixed(1)}px)`; R.lift.style.transitionDuration = D + 'ms'; R.lift.style.transform = `translateY(${-(f - 1) * rh}px)`; lastPos = f; }

  /* —— 飘字、爱心、钱 —— */
  const keepIn = (e, x) => { const h = e.offsetWidth / 2 + 5; e.style.left = Math.max(h + pan * u, Math.min((vw + pan) * u - h, x)) + 'px'; };
  const fx = (c, t, x, y, ms = 1000) => { const e = el(c, t); e.style.left = x * u + 'px'; e.style.bottom = y * u + 'px'; R.fx.append(e); keepIn(e, x * u); setTimeout(() => e.remove(), ms); return e; };
  const xOf = k => { const i = S.car.findIndex(r => r.k === k); if (i >= 0) return carX(S.car[i], i); const e = els.get(k), m = e && /translate3d\(([-\d.]+)px/.exec(e.style.transform); return m ? m[1] / u : cw; };
  const shake = (k, c = 'shk') => { const e = els.get(k); if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), 400); };
  const num = (k, v) => { shown[k] = v; const r = S.car.find(r => r.k === k) || S.hall.find(r => r.k === k); if (r) paint(r); else { const e = els.get(k); if (e) $('.tag b', e).textContent = v; } };
  const heart = (x, y, lost) => fx('hrt', `<svg viewBox="0 0 24 24" width="30" height="30"><path d="${HEART}" fill="${lost ? '#8b8f94' : '#ff4f78'}" stroke="#fff" stroke-width="2"/></svg>`, x, y, 900);
  function coins(x, y, n) { const a = R.stage.getBoundingClientRect(), b = $('b', R.purse).getBoundingClientRect(), X = a.left + (x - pan) * u, Y = a.bottom - y * u; for (let i = 0; i < n; i++) { const c = el('coin'); c.style.left = X + (Math.random() - .5) * 50 + 'px'; c.style.top = Y + (Math.random() - .5) * 34 + 'px'; document.body.append(c); const r = c.getBoundingClientRect(), an = c.animate([{ transform: 'scale(.3)' }, { transform: 'translateY(-16px) scale(1.1)', offset: .25 }, { transform: `translate(${b.left + 22 - r.left}px,${b.top + 8 - r.top}px) scale(.6)` }], { duration: 480 + i * 45, easing: 'cubic-bezier(.5,0,.7,1)' }); an.onfinish = () => { c.remove(); R.purse.classList.remove('bump'); void R.purse.offsetWidth; R.purse.classList.add('bump'); }; } }
  function boast(html, ms = 1700) { const e = el('boast', html); e.style.cssText = `position:absolute;left:${(3.63 + pan) * u}px;bottom:${1.02 * u}px;transform:translateX(-50%);z-index:9;animation:pop2 .3s`; R.fx.append(e); setTimeout(() => { e.style.transition = 'opacity .3s'; e.style.opacity = 0; setTimeout(() => e.remove(), 300); }, ms); }
  function hint(t, ms = 1500) { R.hint.innerHTML = t; R.hint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => R.hint.classList.remove('on'), ms); }
  const small = (k, t) => { const e = els.get(k); if (!e) return; const s = el('sm', t); s.style.bottom = 3.25 * u + 'px'; R.fx.querySelectorAll('.sm').forEach(o => o.remove()); R.fx.append(s); keepIn(s, xOf(k) * u); setTimeout(() => s.remove(), 1500); };

  /* —— 说话：一句一句打出来，嘴跟着动，不挡操作 —— */
  const chat = { q: [], on: 0, t: 0,
    add(ls, cls = '') { this.q.push({ ls, cls }); if (this.q.length > 2) this.q.shift(); if (!this.on) this.go(); else this.hurry = 1; },
    go() { const c = this.q.shift(); if (!c) { this.on = 0; R.talk.classList.add('bye'); this.t = setTimeout(() => { R.talk.innerHTML = ''; R.talk.classList.remove('bye'); nextTip(); }, 360); return; } clearTimeout(this.t); this.on = 1; this.hurry = 0; R.talk.classList.remove('bye'); R.talk.innerHTML = ''; R.tip.hidden = true; let i = 0; const first = c.ls[0][0];
      const say = () => { if (!alive) return; if (i >= c.ls.length) { this.t = setTimeout(() => this.go(), this.q.length ? 700 : 2100); return; } const [w, s] = c.ls[i++], b = el('say ' + c.cls + (w !== first ? ' r' : ''), `${Cast.P[w] || w === 'cat' || w === 'me' ? head(w) : ''}<span></span>`), sp = $('span', b); if (Cast.P[w]) b.style.setProperty('--c', Cast.P[w].c); R.talk.append(b); while (R.talk.children.length > 3) R.talk.firstChild.remove(); mouth(w, c.cls === 'yell' ? 'yell' : 'talk', 260 + s.length * 42); let n = 0; const cs = [...s]; if (matchMedia('(prefers-reduced-motion: reduce)').matches || this.hurry) n = cs.length;
        const tick = () => { n = Math.min(cs.length, n + 1); if (this.hurry) n = cs.length; sp.textContent = cs.slice(0, n).join(''); if (n % 2 && Cast.P[w]) Sfx.talk(w, cs[n - 1], c.cls); this.t = setTimeout(n < cs.length ? tick : say, n < cs.length ? 34 : this.hurry ? 120 : 330); }; tick(); }; say(); } };
  function mouth(id, mood, ms) { const c = [...R.folk.querySelectorAll('.ch')].find(c => c.dataset.id === id); if (!c) return; const p = c.closest('.p'); p.dataset.talk = 1; Cast.setMood(c, mood); clearTimeout(c._t); c._t = setTimeout(() => { delete p.dataset.talk; if (!S) return; const r = S.car.concat(S.hall).find(r => r.k === +p.dataset.k); if (r) paint(r); }, ms); }
  const two = (a, b, x, y) => [[a, x], [b, y]], pick = (arr, salt) => arr[(S.step + salt) % arr.length];
  function lines(e) { // 这次聊什么
    const k = Talk.order(e.pa, e.pb), p = Talk.P[k], A = Talk.ONE[e.pa], B = Talk.ONE[e.pb]; const tell = i => { const nw = Store.hear(k, i); return { ls: p.t[i], nw }; };
    if (e.kind !== 'bad') { const U = m => { const u = S.units.find(u => u.m.includes(m)); return u ? u.m : [m]; }, c = Store.clue(S, U(e.pa), U(e.pb)); if (c) { S.case.got[c.i] = 1; return { ls: Talk.CASES[S.case.id].clue[c.i].map((s, i) => [i % 2 ? c.b : c.a, s]), cls: 'clue', clue: 1 }; } }
    if (e.kind === 'good') { if (e.what === 'peace') return { ls: two(e.pa, e.pb, A.sorry, B.ok) }; if (e.what) return tell(e.was); return { ls: e.was >= 2 || S.step % 2 ? two(e.pa, e.pb, pick(A.pal, 1), pick(B.pr, 2)) : two(e.pb, e.pa, pick(B.hey, 0), pick(A.re, 1)) }; }
    if (e.calm) { const c = pick(Talk.CALM, e.a); return { ls: c.map((s, i) => [s === '喵。' ? 'cat' : i % 2 ? e.pb : e.pa, s]) }; }
    if (e.kind === 'meh') return { ls: two(e.pa, e.pb, pick(A.hey, e.a), pick(B.re, e.b)) };
    if (!S.said[k]) { S.said[k] = 1; return { ...tell(3), cls: 'yell' }; } return { ls: two(e.pa, e.pb, A.mad, B.mr), cls: 'yell' };
  }

  /* —— 演一遍刚才发生的事 —— */
  function run(ev) {
    let t = 0, end = '', moved = false; const keep = S.car.map(r => r.k);
    for (const e of ev) switch (e.t) {
      case 'key': Sfx.play('key'); break;
      case 'move': { const D = Math.abs(e.to - e.from) > 1 ? 430 : 250; moved = true; R.stage.classList.remove('open'); R.card.hidden = true; slide(e.to, D); layout(); kitty(); led(e.to > e.from ? 'up' : 'dn'); R.view.classList.remove('rumble'); void R.view.offsetWidth; R.view.classList.add('rumble'); Sfx.play(Math.abs(e.to - e.from) > 1 ? 'zoom' : 'go', e.to); t = D * .5; break; }
      case 'tick': { const d = e.d; at(t, () => { for (const [k, x] of d) num(k, (shown[k] ?? 0) + x); }); break; }
      case 'chat': { const o = lines(e), x = () => (xOf(e.a) + xOf(e.b)) / 2; at(t + 60, () => { chat.add(o.ls, o.cls || ''); const q = R.links.querySelector(`[data-k="${e.a < e.b ? e.a + '_' + e.b : e.b + '_' + e.a}"]`); if (q) q.classList.add('beat'); if (e.kind === 'bad') { Sfx.play('fight'); shake(e.a); shake(e.b); } else Sfx.play(e.what ? 'heart' : 'chat');
          if (['heart', 'friend', 'wed'].includes(e.what)) heart(x(), 1.5); if (e.what === 'lose') heart(x(), 1.5, 1);
          if (o.clue) boast('<span style="margin-left:4px">听到一条线索</span>'); else if (e.what === 'friend') boast(head(e.pa) + head(e.pb) + '<span>成朋友了</span>'); else if (e.what === 'wed') { boast(head(e.pa) + head(e.pb) + '<span>明天搬到一起住</span>', 2400); Sfx.play('wed'); } else if (e.what === 'foe') boast(head(e.pa) + head(e.pb) + '<span>结仇了</span>'); else if (e.what === 'peace') boast(head(e.pa) + head(e.pb) + '<span>和好了</span>'); }); break; }
      case 'live': at(t + 120, () => { for (const r of S.car) num(r.k, (shown[r.k] ?? 0) + 1); fx('flt', '直播间 全车 +1', cw / 2, 2.9).style.setProperty('--k', '#6a35b8'); }); break;
      case 'catch': { const g = e.guard, th = e.thief, x = xOf(g); at(t + 40, () => { Store.hear('guard-thief', 0); chat.add([...Talk.P['guard-thief'].t[0], ['guard', '……你袋子里是什么？']]); Sfx.play('catch'); const q = els.get(th); shake(g); if (q) { shake(th); setTimeout(() => leave(th, 2.2), 500); } fx('pay', `<small>抓到小偷</small>+${e.pay}`, Math.max(1, x), 1.7, 1250); coins(x, 1.8, 6); hud(); }); break; }
      case 'quit': { const w = e.where; at(t + 80, () => { const q = els.get(e.k), id = q ? $('.ch', q).dataset.id : 'worker'; chat.add([[id, pick(Talk.ONE[id].bye, e.k)]], 'yell'); Sfx.play('quit'); if (q && w === 'car') fx('flt', '投诉！', xOf(e.k), 2.6); hint(`${Cast.P[id].n}投诉走了，${e.n >= 3 ? '满 3 次，提前收工' : '还剩 ' + (3 - e.n) + ' 次'}`, 1900); leave(e.k, 1.8); hud(); }); break; }
      case 'come': { const f = e.f; at(t + 60, () => { Sfx.play(f === S.pos ? 'step' : 'ding', f); layout(); tower(); }); break; }
      case 'cat': at(t, () => { kitty(); if (e.what === 'in') { Sfx.play('meow'); tip('cat'); } if (e.what === 'come') { tower(); Sfx.play('meow2'); } }); break;
      case 'hold': at(t, () => { fx('flt', '顶着门，不算步数', xOf(e.k), 2.7).style.setProperty('--k', '#1c55b0'); }); break;
      case 'open': at(t, () => { R.stage.classList.add('open'); Sfx.play('open'); led(); }); t += moved ? 170 : 120; break;
      case 'wake': at(t, () => { if (!e.self) { num(e.k, (shown[e.k] ?? 0) + Core.CFG.wake); shake(e.k); } fx('flt', e.self ? '睡饱了' : '撞醒了 +12', xOf(e.k), 2.7).style.setProperty('--k', '#1f5f9c'); Sfx.play('wake'); }); t += 160; break;
      case 'magic': at(t, () => { num(e.lo, e.to); fx('flt', `变！${e.from} → ${e.to}`, xOf(e.lo), 2.7).style.setProperty('--k', '#7a1a66'); Sfx.play('magic'); }); t += 260; break;
      case 'off': { const o = e; at(t, () => { o.ks.forEach((k, i) => { const p = o.parts.find(p => p.k === k); num(k, p.n); if (p.foe) fx('flt', '赌气 ×2', xOf(k), 2.9 + i * .3); leave(k, 2.6, i * 70); });
          const m = o.parts.map(p => (p.x > 1 ? `${p.n}×${p.x}` : p.n)), more = o.heads > 1 || o.shop > 1, s = (o.parts.length > 1 ? `(${m.join('+')})` : m[0]) + (o.heads > 1 ? `×${o.heads}人` : '') + (o.shop > 1 ? '×2 食堂' : ''); fx('pay', `${more || o.parts[0].x > 1 ? `<small>${s}</small>` : ''}+${o.pay}`, cw + .62 + pan * .5, 1.75, 1250); coins(cw + .6, 1.9, Math.min(9, 2 + Math.floor(o.pay / 18))); Sfx.play('pay', o.pay); hud();
          const big = o.parts.reduce((a, p) => (p.n * p.x > a.n * a.x ? p : a)), id = (o.ms[o.ks.indexOf(big.k)] || [])[0]; if (id && o.pay >= 40 && !chat.on) setTimeout(() => alive && !chat.on && chat.add([[id, Talk.ONE[id].thx]]), 250); }); t += 200;
          o.squeezed.forEach(([k, d]) => at(t - 90, () => { num(k, (shown[k] ?? 0) - d); shake(k); fx('flt', '挤 −' + d, xOf(k), 2.75); Sfx.play('squeeze'); }));
          o.hearts.forEach(([a, b, w], i) => at(t + i * 130, () => { heart(cw + .6 + i * .25, 1.6); Sfx.play('heart'); if (w === 'wed') boast(head(a) + head(b) + '<span>明天搬到一起住</span>', 2200); else if (w === 'friend') boast(head(a) + head(b) + '<span>成朋友了</span>'); })); break; }
      case 'in': { const k = e.k; shake(k, 'hopin'); Sfx.play('board'); const r = S.car.find(r => r.k === k); if (r) { const id = r.m[0]; small(k, pick(Talk.ONE[id].fl, k).replace('{f}', r.to > S.floors ? '天台' : r.to + ' 楼')); mouth(id, 'talk', 700); } break; }
      case 'sleep': at(240, () => { Sfx.play('snore'); tip('sleep'); }); break;
      case 'end': end = e.why; break;
    }
    at(t + 30, () => { sync(); }); if (!ev.some(e => e.t === 'move')) { layout(); desk(); hud(); preview(); tower(); links(); R.stage.classList.toggle('open', !!S.open); } else { hud(); desk(); preview(); }
    const now = S; if (end) setTimeout(() => S === now && finish(end), t + 900); else setTimeout(nextTip, t + 260);
    if (S.mode === 'zen') for (const w of Core.zenDay(S)) { M.homes[Talk.order(w.a, w.b)] = 1; Store.keep(); at(t + 700, () => { boast(head(w.a) + head(w.b) + '<span>搬到一起住了</span>', 2400); Sfx.play('wed'); }); }
    save();
  }
  function leave(k, dx, wait = 0) { const e = els.get(k); if (!e) return; els.delete(k); e.classList.add('out'); e.style.zIndex = 31; const m = /translate3d\(([-\d.]+)px,([-\d.]+)px/.exec(e.style.transform) || [0, 0, 0]; setTimeout(() => { e.style.transform = `translate3d(${+m[1] + dx * u}px,${m[2]}px,0)`; }, 20 + wait); setTimeout(() => e.remove(), 520 + wait); }
  const save = () => { if (S.mode === 'run') Store.save({ S, at: 'night' }); else if (S.mode === 'zen') Store.zen(S); };

  /* —— 玩家动手 —— */
  const ready = () => S && alive && !S.over && !R.play.hidden && !$('.cover', R.stage);
  function act(fn) { Sfx.wake(); flush(); R.card.hidden = true; if (!R.tip.hidden && ++tipAge > 2) R.tip.hidden = true; const ev = fn(); if (ev && ev.length) { run(ev); return true; } return false; }
  function move(d) { if (!ready()) return; done1('move'); if (!Core.can.move(S, d)) { hint(d > 0 ? (eve() ? '已经是天台了' : '到顶了') : '到底了', 900); Sfx.play('no'); return; } act(() => Core.act.move(S, d)); }
  function door() {
    if (!ready()) return; flush(); if (S.open) { const n = S.hall.filter(r => r.from === S.pos).length; hint(n ? (S.car.length >= Core.capacity(S) ? '满员了，先让里面的人下去' : '点门外的人，让他上车') : '门开着。上滑下滑，去下一层', 1500); return; }
    const w = Core.use(S); if (w !== 'yes' && forced !== S.step + '/' + S.pos) { forced = S.step + '/' + S.pos; hint(w === 'asleep' ? (S.mode === 'zen' ? '睡着了，叫不醒。等他睡饱吧' : '睡着了，叫不醒。要有人从他里面挤出去') : '这层没人上下。真要开，再点一次', 1900); Sfx.play('no'); return; }
    done1('door'); const first = !greeted && S.hall.some(r => r.from === S.pos); act(() => Core.act.open(S)); if (first) { greeted = 1; const e = fx('sm', '请问，几楼？', 1.1, .9, 1500); e.style.zIndex = 12; }
  }
  function board(k) { if (!S.open) { hint('先点门，把门打开', 1200); return; } if (S.car.length >= Core.capacity(S)) { hint('满员了，先让里面的人下去', 1500); Sfx.play('no'); return; } done1('board'); act(() => Core.act.board(S, k)); }
  function express() {
    if (!ready() || !S.keys) return; flush(); const p = el('pad', `<p>直达几楼？还剩 ${S.keys} 次，只算 1 步</p><div>${Array.from({ length: Core.top(S) }, (_, i) => i + 1).map(f => `<button data-f="${f}" ${f === S.pos ? 'disabled' : ''} class="${S.car.some(r => r.to === f) ? 'lit' : ''}">${f > S.floors ? '顶' : f}</button>`).join('')}</div><button class="x">不用了</button>`); R.stage.append(p); p.onclick = e => { const b = e.target.closest('button'); if (!b) return; p.remove(); if (b.dataset.f) act(() => Core.act.express(S, +b.dataset.f)); };
  }

  /* —— 点人看资料 —— */
  function info(r, q) {
    const ms = r ? r.m : q.ms.flat(), fam = ms.length > 1 && r ? Talk.P[Talk.order(ms[0], ms[1])].home : ''; const rel = []; for (const a of ms) for (const k in S.rel) { const [x, y] = k.split('-'), o = x === a ? y : y === a ? x : ''; if (!o || ms.includes(o)) continue; const z = S.rel[k]; if (z.h || z.foe) rel.push([o, z]); } rel.sort((a, b) => b[1].h - a[1].h);
    R.card.innerHTML = `<div class="who">${ms.map(id => `<div>${head(id)}<p><b>${Cast.P[id].n}</b>${Cast.P[id].t}。</p></div>`).join('')}</div><p class="ab">${fam ? `<em>${fam}</em>` : ''}${r ? `要去${fname(r.to)}，数字还有 ${r.n}` : `会在${fname(q.from)}等，要去${fname(q.to)}`}</p>${rel.length ? `<p class="rls">${rel.slice(0, 6).map(([o, z]) => `<span>${head(o)}${z.foe ? '冤家' : z.h > 1 ? '朋友' : '一颗心'}</span>`).join('')}</p>` : '<p class="rls no">还没和谁混熟</p>'}<button class="x">好</button>`; R.card.hidden = false; R.card.querySelector('.x').onclick = e => { e.stopPropagation(); R.card.hidden = true; };
  }

  /* —— 手势：滑一下走一层，点一下看落在谁身上 —— */
  function tap(x, y) {
    const b = R.stage.getBoundingClientRect(), X = (x - b.left) / u + pan, Y = (b.bottom - y) / u; if (Y > 3.5) { if (!S.open && X > cw - .1) door(); return; } const hall = S.hall.filter(r => r.from === S.pos), all = [];
    S.car.forEach((r, i) => all.push([Math.abs(X - carX(r, i)), r, 0])); hall.forEach((r, i) => all.push([Math.abs(X - hallX(i, hall.length)), r, 1])); all.sort((a, b) => a[0] - b[0]);
    const g = X > cw - .1 && X < cw + .66; if (!S.open && g && !(all[0] && all[0][0] < .12)) return door(); const q = S.open ? all.filter(a => a[2]).concat(all.filter(a => !a[2])).find(a => a[0] < (a[2] ? .62 : .5)) : all[0]; if (q && q[0] < .7) { if (q[2] && S.open) return board(q[1].k); if (q[2]) return door(); return info(q[1]); } if (X > cw - .1) door();
  }
  function bind() {
    let p = null; const down = e => { if (e.target.closest('.card,.tip button,.pad,.cover')) { p = null; return; } p = { x: e.clientX, y: e.clientY, t: e.timeStamp, on: e.currentTarget }; }, mv = e => { if (!p || p.go) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx) * 1.15) { p.go = 1; move(dy < 0 ? 1 : -1); } }, up = e => { if (!p) return; const q = p; p = null; if (q.go || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 14 || !ready()) return; if (!$('.card').hidden) { $('.card').hidden = true; return; } if (q.on === $('.stage')) tap(e.clientX, e.clientY); else { const r = e.target.closest && e.target.closest('.row'); if (r) row(+r.dataset.f); } };
    for (const s of ['.stage', '.tower']) { const e = $(s); e.addEventListener('pointerdown', down); e.addEventListener('pointermove', mv); e.addEventListener('pointerup', up); e.addEventListener('pointercancel', () => { p = null; }); } $('.tower').style.touchAction = 'none';
    $('.door').onclick = door; $('.ar.up').onclick = () => move(1); $('.ar.dn').onclick = () => move(-1); $('.key').onclick = express; $('.menu').onclick = () => { if (S) Pages.menu(S); }; $('.gate').addEventListener('keydown', e => { if (e.key === 'Enter') door(); });
    $('.next').onclick = e => { const b = e.target.closest('button'); if (b && S.queue[b.dataset.i]) info(null, S.queue[b.dataset.i]); };
    addEventListener('keydown', e => { if (!S || R.play.hidden || !$('#sheet').hidden || e.metaKey || e.ctrlKey) return; const d = $('.cover', R.stage); if (d && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); d.click(); return; } const k = e.key; if (k === 'ArrowUp') move(1); else if (k === 'ArrowDown') move(-1); else if (k === ' ' || (k === 'Enter' && e.target === document.body)) door(); else if (/^[1-9]$/.test(k)) { const q = S.hall.filter(r => r.from === S.pos)[k - 1]; if (q) board(q.k); } else if (k === 'Escape') Pages.menu(S); else return; e.preventDefault(); });
    addEventListener('resize', () => { if (S && !R.play.hidden) { fit(); slide(S.pos, 0); sync(); } });
  }
  function row(f) { if (!f) { Sfx.play('dull'); hint(Pages.blank ? Pages.blank() : '按了，没亮', 1200); return; } const n = S.hall.filter(r => r.from === f); if (n.length) info(n[0]); else if (S.shops[f]) hint({ tea: '奶茶店：从这里回家的人，数字多 8', chess: '棋牌室：一起在这里下车，两两加一颗心', diner: '深夜食堂：在这里下车，小费翻倍' }[S.shops[f]], 2000); else { const h = S.units.filter(x => x.home === f).flatMap(x => x.m); hint(h.length ? `${f} 楼住着 ${h.map(Cast.short).join('、')}` : `${f} 楼没人住`, 1600); } }

  /* —— 第一晚的便利贴：遇到了才说，一条只说一次 —— */
  const TIPS = {
    door: () => ['点门，把门打开', `门外有 ${S.hall.filter(r => r.from === S.pos).length} 个人在等。点底下的黄按钮也行，开门算 1 步。`], board: () => ['点门外的人，让他上车', '点谁谁先进，先进的站最里面。上车不算步数。'],
    move: () => ['上滑下滑，走一层', S.car.length ? '脚下的圆牌，是他要去几楼。走一层算 1 步，你不动，时间就不动。' : `${S.hall[0] ? S.hall[0].from + ' 楼有人在等。' : ''}走一层算 1 步，你不动，时间就不动。`],
    num: () => ['头顶的数字，是心情，也是小费', '每走 1 步掉 1。下车时剩多少，付多少；掉到 0，就投诉走人。'], due: () => ['到站了，开门', '按钮上写着这一下能收多少。'],
    multi: () => ['有人同一站下', '一起下，数字相加，再乘人数。多凑一个，多赚一大截。'], chat: () => ['挨着站，会聊天', '两人中间的圈满了就开口：绿圈聊得来，红圈要吵架。'], squeeze: () => ['先下的站在里面', '他出去要挤过外面的人，每挤一下掉 3。'],
    sleep: () => ['打工人睡着了', '不掉数字，到站也不醒。要有人从他里面挤出去，才会撞醒他。'], cat: () => ['橘猫上车了', '不占位置，不给钱。有它在，谁都吵不起来。'], strike: () => ['有人投诉了', '一晚满 3 次，提前收工。红数字的先送。']
  };
  let tq = [], tipAge = 0; const done1 = id => { if (!R.tip.hidden && R.tip.dataset.id === id) R.tip.hidden = true; };
  function tip(id) { if (M.tips[id] || tq.includes(id)) return; tq.push(id); if (!chat.on) setTimeout(nextTip, 50); }
  function nextTip() {
    if (!S || !alive || S.over || chat.on || !R.tip.hidden || $('.cover', R.stage)) return; const here = S.hall.some(r => r.from === S.pos), c = S.car;
    if (!M.tips.all) { const t = M.tips, want = !t.door && here && !S.open ? 'door' : !t.board && here && S.open ? 'board' : !t.move && !(here && S.open && c.length < Core.capacity(S)) && (c.length || !here) ? 'move' : !t.num && t.move && c.length && !S.open && S.step > 1 ? 'num' : !t.due && !S.open && c.some(r => r.to === S.pos && !r.z) ? 'due' : !t.multi && t.num && c.some((r, i) => c.some((q, j) => j > i && q.to === r.to)) ? 'multi' : !t.chat && t.due && Core.pairs(S).length ? 'chat' : !t.squeeze && t.chat && c.some((r, i) => c.slice(i + 1).some(q => q.to !== r.to) && Math.abs(r.to - S.pos) <= 1) ? 'squeeze' : !t.strike && S.strikes ? 'strike' : ''; if (want) tq.unshift(want); }
    let id; while ((id = tq.shift())) if (!M.tips[id]) break; if (!id) return; const t = TIPS[id](); if (!t) return; M.tips[id] = 1; tipAge = 0; Store.keep(); R.tip.className = 'tip top'; R.tip.dataset.id = id; R.tip.innerHTML = `<div style="flex:1"><b>${t[0]}</b>${t[1]}</div><button>知道了</button>`; R.tip.hidden = false; $('button', R.tip).onclick = e => { e.stopPropagation(); R.tip.hidden = true; nextTip(); };
  }

  /* —— 一晚的开头和结尾 —— */
  function intro(go) {
    const sp = S.special && Talk.SP[S.special], d = el('cover', S.mode === 'daily' ? `<h2>每日一楼</h2><h3>${+S.date.slice(5, 7)} 月 ${+S.date.slice(8)} 日</h3><p>今天所有人开的都是这一部电梯。一晚 60 步，比谁赚得多。</p>${sp ? `<h3>${sp[0]}</h3><p>${sp[1]}</p>` : ''}<em>点一下开工</em>` : S.mode === 'zen' ? `<h2>发呆模式</h2><p>没有物业费，没有投诉，也没有收工的时候。十四位住户都在，只管开电梯，听闲话。</p><em>点一下开门</em>` : `<h2>${eve() ? '跨年夜' : '第 ' + S.night + ' 夜'}</h2>${sp ? `<h3>${sp[0]}</h3>` : ''}<p>${sp ? sp[1] + '。' : Talk.NIGHT[S.night]}</p>${eve() ? '<p>数字从 30 起跳。不收物业费，也没人投诉。</p>' : ''}<em>点一下开工</em>`);
    R.stage.append(d); d.onclick = () => { Sfx.wake(); d.classList.add('bye'); setTimeout(() => { d.remove(); nextTip(); }, 280); if (go) go(); };
  }
  function finish(why) { if (!alive) return; flush(); sync(); alive = false; R.tip.hidden = R.card.hidden = true; R.stage.classList.remove('open'); Sfx.play('bell'); const t = { steps: ['收工', '60 步走完了'], strikes: ['提前收工', '投诉满 3 次了'], roof: ['都到天台了', '烟花要开始了'] }[why], d = el('cover', `<h2>${t[0]}</h2><p>${t[1]}</p><h3>今晚 ¥${S.tonight}</h3>`); R.stage.append(d); let once = 0; const go = () => { if (once++) return; done(S, why); }; d.onclick = go; setTimeout(go, 1900); }
  function close() { alive = false; clearTimeout(chat.t); chat.on = 0; chat.q = []; flush(); if (R.play) R.play.hidden = true; S = null; }

  return { open, close, intro, bind, fit, hint, get S() { return S; }, move, door, board, head, sync, fname };
})();
