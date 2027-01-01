/* 莫纠结：选择困难时帮两个人拿主意的转盘。每一格机会一样大；两个人各能说一次“不干”，划掉重转。
   选项可以自己改，按话题存在 store.choose 里。 */
const Choose = (() => {
  const TOPIC = {
    eat: ['吃啥子', ['火锅', '串串', '烧烤', '冒菜', '小面', '炒菜', '汉堡炸鸡', '自己煮']],
    drink: ['喝啥子', ['奶茶', '咖啡', '盖碗茶', '果汁', '汽水', '白开水']],
    play: ['耍啥子', ['看电影', '逛街', '打游戏', '散步', '唱歌', '在家躺平']],
    who: ['哪个去', ['我去', '你去', '一起去']],
    yes: ['要不要', ['要', '不要', '听你的']]
  }, MAX = 10, LEN = 8;
  const COL = ['#e2391f', '#0d7d55', '#d98a06', '#7a3fa0', '#2373b8', '#cf3d74', '#5d8a1f', '#a84a16', '#0f7f8c', '#8c1a0e'];
  const SAY = ['莫纠结了，就它！', '天意，走起！', '转都转了，认嘛！', '巴适，就这么定！', '掌柜拍板，不得改！'];
  const clean = s => [...String(s).replace(/\s+/g, ' ').trim()].slice(0, LEN).join('');
  /* 第 i 格（共 n 格）停在正上方要转到的角度；q 是格子里的偏移，-1 到 1，不压线 */
  const stop = (i, n, q) => 360 - (i + .5) * 360 / n + q * 360 / n * .38, landed = (deg, n) => Math.floor((((-deg % 360) + 360) % 360) / (360 / n)) % n;

  function create({ Art, Snd, $, home, calm, store, save, shard }) {
    const el = $('spin'), P = [['一号', Art.pieces[8].head], ['二号', Art.pieces[9].head]], esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    let on = false, db, page = '', off = [], no = [0, 0], deg = 0, tok = 0, at = 0, got = -1;
    const all = (t = db.t) => db.l[t] || TOPIC[t][1], left = () => all().filter(s => !off.includes(s));
    function load() { const c = store.choose; db = store.choose = { t: c && TOPIC[c.t] ? c.t : 'eat', l: c && c.l || {} }; for (const t in db.l) { const a = Array.isArray(db.l[t]) ? [...new Set(db.l[t].map(clean).filter(Boolean))].slice(0, MAX) : []; if (TOPIC[t] && a.length > 1) db.l[t] = a; else delete db.l[t]; } }
    const fresh = () => { off = []; no = [0, 0]; deg = 0; got = -1; };

    function wheel(a) {
      const n = a.length, w = 360 / n, xy = (r, d) => `${(r * Math.sin(d * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(d * Math.PI / 180)).toFixed(2)}`;
      return `<svg viewBox="-160 -160 320 320" aria-hidden="true"><circle r="158" fill="#4a1a0c"/><circle r="152" fill="#ffcf4d"/><g class="disc" style="transform:rotate(${deg}deg)">${a.map((s, i) => {
        const c = COL[n % COL.length === 1 && i === n - 1 ? 3 : i % COL.length], ch = [...s], two = ch.length > 4, L = two ? [ch.slice(0, Math.ceil(ch.length / 2)), ch.slice(Math.ceil(ch.length / 2))] : [ch], most = L[0].length, size = Math.min(30, 1.9 * 108 * Math.sin(Math.min(90, w / 2) * Math.PI / 180) / most, 110 / most);
        return `<path d="M0 0L${xy(143, i * w)}A143 143 0 ${w > 180 ? 1 : 0} 1 ${xy(143, (i + 1) * w)}Z" fill="${c}" stroke="#fff3d6" stroke-width="3"/><g transform="rotate(${(i + .5) * w})" font-size="${size.toFixed(1)}">${L.map((q, j) => `<text y="${(-108 + j * size * 1.1 + (two ? 0 : size * .35)).toFixed(1)}">${esc(q.join(''))}</text>`).join('')}</g>`;
      }).join('')}</g><circle r="41" fill="#fffaf0" stroke="#4a1a0c" stroke-width="5"/><image href="${Art.pieces[9].head}" x="-31" y="-31" width="62" height="62"/><path class="needle" d="M-17 -158h34L0 -119z" fill="#fffaf0" stroke="#4a1a0c" stroke-width="5" stroke-linejoin="round"/></svg>`;
    }
    function put(k, html) { page = k; at = performance.now(); el.className = k; el.innerHTML = html; el.scrollTop = 0; }
    function main() {
      tok++; const a = left(); put('main', `<button class="out" data-c="quit">回首页</button><h2>莫纠结</h2><div class="tabs2" role="group" aria-label="纠结啥子">${Object.entries(TOPIC).map(([k, q]) => `<button data-c="t:${k}" aria-pressed="${k === db.t}">${q[0]}</button>`).join('')}</div>
        <div class="wheel" data-c="go">${wheel(a)}</div><p class="say" role="status">${off.length ? `划掉了：${off.map(esc).join('、')}` : '点转盘，让掌柜帮你们定'}</p><button class="gobtn" data-c="go">转起！</button><button class="re" data-c="edit">改选项（${all().length} 个）</button>`);
    }
    /* 先公平抽出结果，再让转盘停过去 */
    async function go() {
      if (page !== 'main') return; const a = left(), n = a.length, me = ++tok, i = Math.floor(Math.random() * n), from = deg % 360, to = from + 360 * (calm ? 1 : 5) + ((stop(i, n, Math.random() * 2 - 1) - from) % 360 + 360) % 360, T = calm ? 900 : 4300;
      page = 'run'; el.classList.add('run'); el.querySelector('.say').textContent = '转起来了……'; Snd.swap(); const disc = el.querySelector('.disc'), pin = el.querySelector('.needle'), t0 = performance.now(); let seg = -1;
      await new Promise(done => { const f = () => { if (me !== tok) return; const k = Math.min(1, (performance.now() - t0) / T); deg = from + (to - from) * (1 - (1 - k) ** 3.4); disc.style.transform = `rotate(${deg}deg)`; const s = landed(deg, n); if (s !== seg) { seg = s; Snd.tickk(); if (!calm) pin.animate([{ transform: 'rotate(-14deg)' }, { transform: 'none' }], 110); } k < 1 ? requestAnimationFrame(f) : done(); }; f(); });
      await new Promise(r => setTimeout(r, 350)); if (me === tok) result(a[landed(deg, n)]);
    }
    function result(s, only) {
      got = s; const gem = !only && shard(), can = left().length > 1; Snd.gift();
      put('res2', `<div class="card2" role="status"><img class="boss" src="${Art.pieces[9].head}" alt=""><p>${TOPIC[db.t][0]}？</p><h2>${esc(s)}</h2><p>${only ? '划来划去只剩它了，就它！' : SAY[Math.floor(Math.random() * SAY.length)]}</p>${gem ? `<p class="gem2"><img src="${Art.shard}" alt="">掉了一片碎片！</p>` : ''}</div>
        <button class="gobtn" data-c="ok">要得，就这么定</button>${can && no.some(v => !v) ? `<p class="say">实在不想？一人只能反悔一次</p><div class="nos">${P.map(([m, f], i) => `<button data-c="no:${i}" ${no[i] ? 'disabled' : ''}><img src="${f}" alt="">${m}${no[i] ? '反悔过了' : '不干'}</button>`).join('')}</div>` : `<p class="say">${can ? '两个都反悔过了，这回不得改了' : ''}</p>`}`);
    }
    function veto(i) { if (no[i]) return; no[i] = 1; off.push(got); deg = 0; Snd.no(); const a = left(); a.length > 1 ? main() : result(a[0], true); }

    function edit(msg = '') {
      tok++; const a = all(); put('edit', `<button class="out" data-c="back">返回</button><h2>${TOPIC[db.t][0]}</h2><p class="say" role="status">${msg || `最少 2 个，最多 ${MAX} 个，每个机会一样大`}</p><div class="chips">${a.map((s, i) => `<button data-c="del:${i}" aria-label="删掉${esc(s)}">${esc(s)}<i>×</i></button>`).join('')}</div>
        <form><input id="spin-in" maxlength="${LEN}" placeholder="写一个，最多 ${LEN} 个字" aria-label="新选项" autocomplete="off" enterkeyhint="done"><button>加上</button></form><button class="gobtn" data-c="back">好了，去转</button>${db.l[db.t] ? '<button class="re" data-c="reset">换回原来的选项</button>' : ''}`);
    }
    const set = a => { db.l[db.t] = a; fresh(); save(); };
    el.addEventListener('submit', e => { e.preventDefault(); const s = clean($('spin-in').value), a = all(); const bad = !s ? '先写点啥子' : a.includes(s) ? '这个已经有了' : a.length >= MAX ? `最多 ${MAX} 个，先删一个` : ''; if (bad) Snd.no(); else { set([...a, s]); Snd.make(); } edit(bad); $('spin-in').focus(); });
    function enter() { load(); fresh(); on = true; el.hidden = false; $('home').hidden = true; main(); }
    function leave() { on = false; tok++; el.hidden = true; el.innerHTML = ''; home(); }
    const back = () => { if (page === 'main') return leave(); if (page === 'res2') fresh(); main(); };
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b || b.disabled || performance.now() - at < 250) return; const [k, v] = b.dataset.c.split(':'); if (page === 'run' && k !== 'quit') return; if (k !== 'go') Snd.tap();
      ({ quit: back, back, go, t: () => { db.t = v; fresh(); save(); main(); }, edit: () => edit(), ok: () => { fresh(); main(); }, no: () => veto(+v), del: () => { const a = all(); if (a.length < 3) { Snd.no(); return edit('起码留两个，不然还选啥子'); } set(a.filter((_, i) => i !== +v)); edit(); }, reset: () => { delete db.l[db.t]; fresh(); save(); edit(); } })[k]?.();
    });
    addEventListener('keydown', e => { if (on && e.key === 'Escape') { e.preventDefault(); back(); } });
    return { enter, back, get on() { return on; } };
  }
  return { create, stop, landed, clean, TOPIC };
})();
if (typeof module !== 'undefined') module.exports = Choose;
