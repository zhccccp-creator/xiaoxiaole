/* 猜拳：两个人轮流用同一部手机。选完马上藏起来，递给对方再选，最后一起看对决。
   选了什么只存在变量里，揭晓之前不写进页面、不发不同的声音，也没有任何地方能翻回去看。 */
const Rps = (() => {
  const HAND = ['石头', '剪刀', '布'], beats = (a, b) => (b - a + 3) % 3 === 1; // 石头赢剪刀，剪刀赢布，布赢石头
  const SKIN = '#ffd3ab', INK = '#4a1a0c';
  const fin = (x, y, w, h, r = 0, cx = 60, cy = 78) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" ${r ? `transform="rotate(${r} ${cx} ${cy})"` : ''}/>`;
  const SHAPE = [
    [`<rect x="26" y="40" width="68" height="56" rx="24"/>`, `<path d="M43 44v24M60 41v28M77 44v24" fill="none"/>${fin(28, 66, 46, 19).replace('rx="23"', 'rx="9.5"')}`],
    [`${fin(38, 6, 18, 66, -13, 47, 72)}${fin(63, 6, 18, 66, 13, 72, 72)}<rect x="30" y="56" width="60" height="44" rx="19"/>`, `${fin(64, 57, 15, 24)}${fin(77, 60, 13, 21)}${fin(32, 72, 40, 17).replace('rx="20"', 'rx="8.5"')}`],
    [`${fin(29, 20, 16, 56, -9, 37, 76)}${fin(45, 9, 16, 66, -2, 53, 76)}${fin(62, 11, 16, 64, 5, 70, 76)}${fin(77, 24, 15, 52, 13, 84, 76)}${fin(17, 58, 17, 40, -42, 32, 90)}<rect x="30" y="56" width="60" height="46" rx="18"/>`, `<path d="M42 84q12-12 34-7M46 94q10-7 22-5" fill="none" stroke-width="3"/>`]
  ];
  const hand = (i, cuff = '#c81f10') => `<svg viewBox="-4 0 128 124" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="${SKIN}"><g stroke-width="9"><rect x="42" y="92" width="36" height="24" rx="4"/>${SHAPE[i][0]}</g><g stroke="none"><rect x="42" y="90" width="36" height="20"/>${SHAPE[i][0]}</g>${SHAPE[i][1]}<rect x="36" y="103" width="48" height="15" rx="6" fill="${cuff}"/></g></svg>`;

  function create({ Art, Snd, $, home, calm, shard }) {
    const el = $('rps'), P = [{ n: '一号', c: '#d8301a', f: Art.pieces[8].head }, { n: '二号', c: '#0d7d55', f: Art.pieces[9].head }];
    const BET = ['不赌，耍起', '输的洗碗', '输的请奶茶', '输的捶背', '输的讲笑话', '输的亲一口'];
    let on = false, need = 1, bet = 0, pick = [], win = [0, 0], first = 0, turn = 0, round = 0, tok = 0, page = '', draws = 0, at = 0;
    const face = (i, s = '') => `<img class="face ${s}" src="${P[i].f}" alt="">`, top = (t = '不耍了') => `<button class="out" data-r="quit">${t}</button>`;
    const score = () => need > 1 ? `<p class="sc">${P[0].n} <b>${win[0]}</b> 比 <b>${win[1]}</b> ${P[1].n}</p>` : '';
    function put(k, bg, html) { page = k; at = performance.now(); el.className = k; el.style.setProperty('--c', bg); el.innerHTML = html; el.scrollTop = 0; }

    function setup() {
      tok++; pick = []; put('setup', '#7a1a10', `${top('回首页')}<h2>猜拳</h2><div class="vs">${face(0)}<i>${hand(0, P[0].c)}${hand(1, '#e8a91c')}${hand(2, P[1].c)}</i>${face(1)}</div>
        <p>两个人，一部手机。一个先选，选完就藏起来，再递给另一个选，最后一起看对决。</p>
        <div class="seg3" role="group" aria-label="几局定胜负">${[[1, '一局定胜负'], [2, '三局两胜'], [3, '五局三胜']].map(([n, t]) => `<button data-r="need:${n}" aria-pressed="${n === need}">${t}</button>`).join('')}</div>
        <div class="bets" role="group" aria-label="赌注">${BET.map((t, i) => `<button data-r="bet:${i}" aria-pressed="${i === bet}">${t}</button>`).join('')}</div><button class="big" data-r="start">开始猜拳</button>`);
    }
    function start() { win = [0, 0]; first = 0; round = 1; draws = 0; deal(); }
    function deal() { tok++; pick = []; turn = first; choose(); }
    /* 选拳。点一下就定，页面立刻换掉，不留选中的样子 */
    function choose() {
      const o = P[1 - turn]; put('pick', P[turn].c, `${top()}${score()}<div class="who">${face(turn)}<h2>${P[turn].n}来选</h2></div><p>${o.n}转过去，莫偷看！</p>
        <div class="hands">${HAND.map((n, i) => `<button data-r="pick:${i}">${hand(i, P[turn].c)}<b>${n}</b></button>`).join('')}</div><p class="sm">点一下就定了，马上藏起来</p>`);
    }
    function chosen(i) {
      if (page !== 'pick') return; pick[turn] = i; Snd.make(); const me = P[turn], o = P[1 - turn];
      if (pick[1 - turn] === undefined) put('pass', '#3b1408', `${top()}<div class="lock">${face(turn)}<span>？</span></div><h2>${me.n}的藏好了</h2><p>把手机递给${o.n}</p><div class="to">${face(turn)}<i></i>${face(1 - turn)}</div><button class="big" data-r="next" style="--b:${o.c}">我是${o.n}，该我选</button><button class="re" data-r="redo">${me.n}手滑了，重新选</button>`);
      else put('pass', '#3b1408', `${top()}<div class="lock two2"><div>${face(0)}<span>？</span></div><div>${face(1)}<span>？</span></div></div><h2>两个都藏好了</h2><p>${bet ? `说好了：${BET[bet]}。` : ''}喊对方过来，一起看！</p><button class="big" data-r="show">开始对决</button><button class="re" data-r="redo">${me.n}手滑了，重新选</button>`);
    }
    const nap = (ms, me) => new Promise(r => setTimeout(() => me === tok && r(), ms));
    /* 对决：两个拳头一起晃三下，喊完再亮 */
    async function show() {
      const me = ++tok, [a, b] = pick; put('duel', '#3b1408', `<div class="side s0">${face(0)}<b>${P[0].n}</b><div class="fist">${hand(0, P[0].c)}</div></div><strong class="cry" role="status"></strong><div class="side s1"><div class="fist">${hand(0, P[1].c)}</div><b>${P[1].n}</b>${face(1)}</div>`);
      const cry = el.querySelector('.cry'), fist = [...el.querySelectorAll('.fist')]; await nap(450, me);
      for (const w of HAND) { cry.textContent = w; Snd.drum(false); cry.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 260); if (!calm) fist.forEach((f, i) => f.animate([{ transform: 'none' }, { transform: `translateY(${i ? 34 : -34}px)` }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' })); await nap(540, me); }
      fist[0].innerHTML = hand(a, P[0].c); fist[1].innerHTML = hand(b, P[1].c); fist.forEach(f => f.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 320)); Snd.drum(true); cry.textContent = a === b ? '平！' : '亮！';
      const w = a === b ? -1 : beats(a, b) ? 0 : 1, gem = shard(w < 0 ? 0 : w); await nap(700, me);
      if (w >= 0) { win[w]++; el.querySelector('.s' + (1 - w)).classList.add('lost'); el.querySelector('.s' + w).classList.add('won'); } else draws++;
      const over = w >= 0 && win[w] >= need; over ? Snd.gift() : w < 0 ? Snd.no() : Snd.stage(); page = 'done'; at = performance.now(); el.classList.add('done');
      const hit = w < 0 ? `都出了${HAND[a]}，打平！` : `${HAND[pick[w]]}${['砸', '剪', '包'][pick[w]]}${HAND[pick[1 - w]]}`;
      el.querySelector('.cry').outerHTML = `<div class="res" role="status"><h2>${w < 0 ? hit : over && need > 1 ? `${P[w].n}拿下！` : `${P[w].n}赢！`}</h2><p>${w < 0 ? '心有灵犀，再来一次' : over && bet ? `${hit}。${P[1 - w].n}${BET[bet].slice(2)}！` : hit}</p>${score()}${gem ? `<p class="gem"><img src="${Art.shard}" alt="">掉了一片碎片！</p>` : ''}<button class="big" data-r="${over ? 'again' : 'more'}">${over ? '再来一盘' : w < 0 ? '重新猜' : `第 ${round + 1} 局`}</button>${over ? '<button class="re" data-r="set">换规则</button>' : ''}<button class="re" data-r="quit">不耍了</button></div>`;
      if (w >= 0) round++; first = 1 - first; /* 手机在后选的人手里，下一局就由他先选，少递一次 */
    }
    function enter() { on = true; el.hidden = false; $('home').hidden = true; setup(); }
    function leave() { on = false; tok++; pick = []; el.hidden = true; el.innerHTML = ''; home(); }
    /* 返回键：玩到一半回到规则页，这局作废，不会露出谁选了什么 */
    const back = () => page === 'setup' ? leave() : setup();
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-r]'); if (!b || performance.now() - at < 250) return; const [k, v] = b.dataset.r.split(':'); if (k !== 'pick') Snd.tap(); // 换页后四分之一秒内不收手指，免得连点误选
      ({ need: () => { need = +v; setup(); }, bet: () => { bet = +v; setup(); }, start, again: () => { win = [0, 0]; round = 1; deal(); }, more: deal, set: setup, pick: () => chosen(+v), next: () => { turn = 1 - turn; choose(); }, redo: () => { pick[turn] = undefined; choose(); }, show, quit: back })[k]?.();
    });
    addEventListener('keydown', e => { if (on && e.key === 'Escape') { e.preventDefault(); back(); } });
    return { enter, back, get on() { return on; }, hand };
  }
  return { create, beats, HAND };
})();
if (typeof module !== 'undefined') module.exports = Rps;
