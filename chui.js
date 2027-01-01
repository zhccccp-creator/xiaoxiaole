/* 串个锤子：发射竹签串火锅，装在消消乐里的完整小游戏。
   样式和页面放在 shadow DOM 里，变量都在 create 里面，和消消乐互不干扰；铜钱、碎片、声音开关通过 host 和消消乐共用。
   顺序：页面和样式 → 规则数值 Core → 关卡成就 Meta → 图 Art → 声音 Sound → 主流程 */
const Chui = { create(host) {
const el = host.el, root = el.attachShadow({ mode: 'open' });
root.innerHTML = `<style>
:host{--ink:#2a0f08;--yel:#ffc32b;--red:#e02a14;--blue:#1f4fa3;--paper:#fffaf0;color-scheme:light}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
[hidden],:host([hidden]){display:none!important}
:host{position:fixed;inset:0;z-index:40;overflow:hidden;overscroll-behavior:none;text-align:left;color:var(--ink);font:16px/1.5 CSM,"PingFang SC","Microsoft YaHei",sans-serif;-webkit-user-select:none;user-select:none;touch-action:none;
  background:var(--yel) repeating-linear-gradient(90deg,#0000 0 94px,#e9a513 94px 97px)}
#wrap{position:absolute;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#stage{position:absolute;left:50%;top:0;transform:translateX(-50%);overflow:hidden}
#cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#ui{position:absolute;left:0;top:0;width:390px;transform-origin:0 0;pointer-events:none}
#ui button{pointer-events:auto}
button{font:inherit;color:inherit;border:3px solid var(--ink);border-radius:16px;background:var(--paper);box-shadow:0 4px 0 var(--ink);cursor:pointer;padding:0 14px;min-height:46px}
button:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ink)}
button:focus-visible{outline:4px solid var(--blue);outline-offset:2px}
button:disabled{opacity:.45}

#home{position:absolute;inset:0}
h1{font-weight:400;position:absolute;top:calc(var(--vh)*.035);width:390px}h1 svg{display:block;width:100%}
.tag{position:absolute;top:calc(var(--vh)*.035 + 146px);width:100%;text-align:center;font-size:21px}
#who{display:flex;justify-content:center;align-items:center;gap:12px;font-size:20px;line-height:1}#who button{min-height:38px;font-size:18px;padding:0 12px;border-radius:12px;box-shadow:0 3px 0 var(--ink)}#who b{font-weight:400;background:var(--ink);color:#fff;padding:6px 12px;border-radius:10px}
.ic{font-style:normal;display:inline-flex;align-items:center;gap:2px;vertical-align:middle;margin:0 2px}.ic img{width:26px;height:26px}.ic b{font-weight:400}
#modes{position:absolute;left:16px;right:16px;bottom:78px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#modes button{display:flex;justify-content:space-between;align-items:center;text-align:left;min-height:58px;padding:4px 14px;line-height:1.15;background:#fff}
#modes b{font-size:23px;font-weight:400;display:block}#modes small{font-size:14px;display:block}#modes em{font-style:normal;font-size:20px;white-space:nowrap}#modes em b{font-size:20px}
#modes .wide{grid-column:1/-1;min-height:64px}#modes .wide b{font-size:26px}#modes .wide em b{font-size:20px}
#modes .red{background:var(--yel)}#modes .dark{background:var(--ink);color:#fff;border-color:#fff}
nav{position:absolute;left:16px;right:16px;bottom:18px;display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
nav button{font-size:18px;height:48px;padding:0;position:relative}
.dot::after{content:"";position:absolute;right:-5px;top:-7px;width:17px;height:17px;border-radius:50%;background:var(--red);border:3px solid #fff}

#strip{position:absolute;left:12px;right:12px;top:100px;height:52px;display:flex;gap:6px;align-items:center;justify-content:center}
#strip.quest{background:#fff;border:3px solid var(--ink);border-radius:14px;gap:12px;font-size:20px;height:44px}
#strip.quest b{font-weight:400}#strip .ic img{width:32px;height:32px}#strip .done{opacity:.45}
#strip.order>div{flex:1;height:52px;background:#fff;border:3px solid var(--ink);border-radius:13px;position:relative;display:flex;align-items:center;overflow:hidden}
#strip.order .no{opacity:.35}#strip .ok{background:#c8f0a8!important}#strip .bad{background:#ffb3a3!important}
#strip .who{width:36px;height:36px;margin-bottom:6px}#strip.order span{display:flex;margin-bottom:6px}#strip.order span img{width:25px;height:25px}#strip .got{opacity:.22}
#strip em{position:absolute;left:0;right:0;bottom:0;height:7px;background:#e9dcc4}#strip u{display:block;height:100%;background:var(--red);transform-origin:0 0}
#tools button,#tools i{position:absolute;top:calc(var(--shelf) + 26px);width:50px;height:50px;padding:0}#tools>:nth-child(1){left:12px}#tools>:nth-child(2){left:68px}#tools>:nth-child(3){right:12px}
#tools img{width:36px;height:36px;display:block;margin:auto}#tools b{position:absolute;right:-5px;top:-7px;min-width:20px;border-radius:10px;background:var(--ink);color:#fff;font-weight:400;font-size:14px;line-height:20px}#tools .sel{background:var(--yel)}
#toast{position:absolute;left:50%;top:10px;transform:translateX(-50%);width:max-content;max-width:94%;z-index:9;pointer-events:none;display:flex;align-items:center;gap:8px;background:var(--ink);color:#fff;border:3px solid #ffc91f;border-radius:18px;padding:8px 16px;font-size:19px;line-height:1.2;animation:drop .3s cubic-bezier(.2,1.5,.5,1)}
#toast small{display:block;font-size:14px}#toast .ic img{width:38px;height:38px}@keyframes drop{from{translate:0 -80px}}

#hud{position:absolute;left:12px;right:12px;top:10px;height:84px}
#bPause{position:absolute;left:0;top:0;width:48px;height:46px;display:flex;gap:6px;justify-content:center;align-items:center;padding:0}
#bPause i{width:7px;height:20px;border-radius:3px;background:var(--ink)}
.score,.stat{position:absolute;top:-4px;text-align:center;line-height:1}
.score{left:60px;right:84px}.score b{font-size:40px;font-weight:400;display:block}
.score span{font-size:15px;color:#a31808;display:block;height:16px;white-space:nowrap}
.stat{right:0;width:84px;text-align:right}.stat b{font-size:34px;font-weight:400;display:block}.stat span{font-size:14px}
.stat.low b{color:var(--red)}
.oil{position:absolute;left:0;right:0;bottom:0;height:22px;border:3px solid var(--ink);border-radius:11px;background:#fff4d0;overflow:hidden}
.oil i{position:absolute;inset:0;transform-origin:0 0;transform:scaleX(0);background:linear-gradient(#ff6a2c,#d31d0c);transition:transform .25s}
.oil span{position:absolute;left:10px;top:0;font-size:14px;line-height:16px;color:var(--ink)}
.oil.half span{color:#fff}
.oil.hot i{transition:none;background:linear-gradient(#ffe14d,#ff7a00)}.oil.hot span{color:var(--ink)}

#pick{position:absolute;left:12px;right:12px;top:calc(var(--shelf) + 46px);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#pick button{height:62px;padding:2px 4px;line-height:1}
#pick button:first-child{background:#fff}#pick button:last-child{background:var(--ink);color:#fff}
#pick b{font-size:20px;font-weight:400;display:block}
#pick span{display:flex;justify-content:center;align-items:center;height:28px}
#pick span img{width:26px;height:26px}
#pick span::before{content:"先";font-size:14px;margin-right:3px}
#pick span::after{content:"后";font-size:14px;margin-left:3px}
#hint{position:absolute;left:0;right:0;top:calc(var(--shelf) + 82px);text-align:center;font-size:18px}

#sheet{position:absolute;inset:0;background:#2a0f08cc;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;overflow-y:auto;touch-action:pan-y;padding:16px;z-index:5}
.card{width:min(360px,100%);background:var(--paper);border:4px solid var(--ink);border-radius:26px;padding:20px 18px;text-align:center;animation:in .22s cubic-bezier(.2,1.5,.5,1)}
.still{animation:none}
@keyframes in{from{transform:scale(.85);opacity:0}}
.card h2{font-size:36px;font-weight:400;line-height:1.1}
.card p{font-size:17px;margin:6px 0}
.card .big{font-size:60px;line-height:1.05;color:var(--red)}
.card .why{background:var(--yel);border-radius:14px;padding:8px 10px;font-size:18px;margin:10px 0}
.card .why img{width:34px;vertical-align:middle;margin:-4px 2px}
.card .row{display:grid;grid-template-columns:repeat(3,1fr);margin:10px 0}
.card .row b{display:block;font-size:26px;font-weight:400;line-height:1.1}.card .row span{font-size:14px}
.card .go{background:var(--red);color:#fff;font-size:26px;width:100%;height:62px;margin-top:8px}
.card .btn{width:100%;font-size:19px;height:50px;margin-top:12px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tog{display:flex;justify-content:space-between;align-items:center;font-size:20px;margin-top:10px}
.tog button{width:84px}.tog button[aria-pressed=true]{background:var(--red);color:#fff}
.left{text-align:left}.left h3{font-size:22px;font-weight:400;margin:14px 0 4px}
.eg{display:grid;grid-template-columns:repeat(6,1fr);width:240px;margin-inline:auto!important;margin:6px 0;background:#fff;border:3px solid var(--blue);border-radius:12px;padding:3px}
.eg span{aspect-ratio:1;border-radius:7px;background:#e3ebf7;margin:1px;display:grid;place-items:center}.eg img{width:96%}
.eg .new{background:#ffd76a}
.sp{display:grid;grid-template-columns:44px 1fr;gap:4px 10px;align-items:center;font-size:15px;line-height:1.3}.sp img{width:44px}.sp b{font-weight:400;font-size:18px;display:block}
.shop h3{text-align:left!important;font-size:20px;font-weight:400;margin:12px 0 4px}
.shop .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.shop .grid button{padding:6px 2px;font-size:14px;line-height:1.25;border-radius:14px;box-shadow:0 3px 0 var(--ink)}
.shop .grid svg{display:block;width:60px;height:40px;margin:0 auto 3px}
.shop .grid .use{background:var(--yel)}
.shop small{font-size:14px;display:block}
#sheet h3{font-size:20px;font-weight:400;margin:14px 0 6px}.left>h2,.left>h2+p{text-align:center}
#sheet button small{font-size:13px;display:block}.card small{font-size:14px}
.stars img{width:64px}.stars .off{filter:grayscale(1);opacity:.3}
.card>*{min-width:0}.lvs{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.lvs button{padding:0;height:52px;font-size:22px;line-height:1}.lvs .now{background:var(--yel)}
.lvs i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#dccfb5;margin:3px 1px 0}.lvs .on{background:#f0a400}
.chests{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;touch-action:pan-x}.chests button{flex:none;min-width:92px;padding:4px 8px;font-size:18px;line-height:1.2}.chests .ic img{width:20px;height:20px}.chests .can{background:var(--yel);opacity:1}.chests small{white-space:nowrap}
.sign{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.sign div{border:2px solid var(--ink);border-radius:12px;padding:3px 1px;background:#fff;line-height:1.1;min-height:60px}.sign div:last-child{grid-column:span 2}.sign small{display:block;font-size:13px}.sign .got{opacity:.4}.sign .now{background:var(--yel)}
.task{display:grid;grid-template-columns:1fr 92px;gap:10px;align-items:center;text-align:left;margin:8px 0;font-size:17px}.task button{padding:0;font-size:17px}.task button:not(:disabled){background:var(--yel)}
.task em{display:block;height:8px;border-radius:4px;background:#eadfc8;overflow:hidden}.task u{display:block;height:100%;background:var(--red)}
.ach{display:grid;grid-template-columns:38px 1fr auto;gap:8px;align-items:center;padding:6px 0;border-bottom:2px solid #eadfc8;opacity:.72}.ach.ok{opacity:1}.ach img{width:38px}.ach b{font-weight:400;font-size:18px;display:block;line-height:1.2}.ach small{display:block;line-height:1.2}.ach em{font-style:normal;font-size:15px}
.ti{width:40px;height:40px;display:block;margin:0 auto 2px}.go .ic{margin-right:8px}
@media(prefers-reduced-motion:reduce){.card,#toast{animation:none}}
</style>
<div id="wrap"><main id="stage">
  <canvas id="cv" aria-label="火锅"></canvas>
  <div id="ui">
    <section id="home" hidden>
      <h1 aria-label="串个锤子"><svg viewBox="0 0 390 150" aria-hidden="true">
        <g id="logo"></g></svg></h1>
      <p class="tag" id="who"></p>
      <div id="modes"></div>
      <nav><button id="bGift">领奖</button><button id="bAch">成就</button><button id="bShop">商店</button><button id="bRule">玩法</button><button id="bSet">声音</button></nav>
    </section>
    <section id="hud" hidden>
      <button id="bPause" aria-label="暂停"><i></i><i></i></button>
      <div class="score"><b id="score">0</b><span id="sub"></span></div>
      <div class="stat"><b id="stat"></b><span id="statl"></span></div>
      <div class="oil" id="oil"><i></i><span>红油</span></div>
    </section>
    <div id="strip" hidden></div>
    <div id="tools" hidden></div>
    <section id="pick" hidden>
      <button id="bFwd"><b>正着放</b><span></span></button>
      <button id="bRev"><b>倒着放</b><span></span></button>
    </section>
    <p id="hint" hidden></p>
  </div>
  <div id="sheet" hidden></div>
  <div id="toast" role="status" hidden></div>
</main></div>`;

/* 串个锤子 · 规则和数值。这里不碰画面，可以直接在 node 里测。 */
const Core = (() => {
  const CONFIG = {
    plate: 12,           // 餐盘格子
    plateMax: 14,        // 福袋最多把餐盘加到几格
    carry: 5,            // 一根签最多串几个
    bounces: 2,          // 最多反弹几次
    speed: 600,          // 竹签飞行速度
    freeze: 5,           // 冰块停几秒
    gold: 3,             // 黄金竹签几秒
    boil: 10,            // 红油沸腾几秒
    boilMult: 5,         // 沸腾时得分倍数
    boilFire: 0.15,      // 沸腾时连发间隔
    energyPerClear: 17,  // 每次消除攒多少能量（满 100）
    doubleSticks: 3,     // 福袋“翻倍”管几签
    streakGrace: 2,      // 连着几签没消除，连消就断
    score: { 3: 100, 4: 220, 5: 400 },
    fullStick: 50,       // 串满 5 个
    zapped: 20,          // 被道具清掉的食物，每个
    popped: 6,           // 沸腾、黄金竹签串到的食物，每个
    emptyPlate: 200,     // 餐盘清空
    coinPer: 40,         // 多少分换 1 枚金币，4000 分以上只按五分之一算
    mercy: 0.35,         // 盘子快满时，补盘尾同款食物的概率
    special: 0.13,       // 补货时出特殊食材的概率
    specialMax: 2        // 锅里同时最多几个特殊食材
  };

  const MODES = {
    relax:  { name: '休闲模式', desc: '10 根竹签，不限时间', sticks: 10, foods: 15, kinds: 4, drift: 13 },
    endless:{ name: '无尽模式', desc: '竹签随便用，塞满才算完', foods: 13, kinds: 4, drift: 15 },
    rage:   { name: '狂暴模式', desc: '限时 180 秒，食材到处跑', time: 180, foods: 17, kinds: 5, drift: 55 },
    order:  { name: '老板点菜', desc: '串客人要的，莫让人等冒火', foods: 16, kinds: 5, drift: 14, strip: 1, hearts: 3 },
    pinball:{ name: '弹弹锅',   desc: '12 签，弹得越多分越高', sticks: 12, foods: 15, kinds: 4, drift: 13, bumps: 5, bounces: 7 },
    luck:   { name: '福袋锅',   desc: '10 签，满锅都是福袋', sticks: 10, foods: 16, kinds: 4, drift: 13, special: .55, specialMax: 7, bagW: 90 },
    daily:  { name: '每日一锅', desc: '', sticks: 12, foods: 15, kinds: 4, drift: 14 },
    quest:  { name: '闯关', desc: '', foods: 15, strip: 1 }
  };

  const FOODS = {
    beef: '牛肉', shrimp: '大虾', potato: '土豆片', mushroom: '香菇',
    corn: '玉米', greens: '青菜', chili: '辣椒', ball: '贡丸'
  };
  const SPECIALS = {
    bag:    { name: '神秘福袋', w: 32, desc: '放进餐盘才打开，好坏全看手气' },
    garlic: { name: '金色大蒜', w: 17, desc: '可以代替任意食材' },
    devil:  { name: '魔鬼辣椒', w: 15, desc: '炸掉餐盘里随机 3 个食物' },
    cracker:{ name: '鞭炮',     w: 12, desc: '点一种食物，把它全部炸掉' },
    ice:    { name: '冰块',     w: 11, desc: '串到就生效，食材停 5 秒' },
    gold:   { name: '黄金竹签', w: 9,  desc: '串到就生效，3 秒无限反弹，碰到就消' },
    dragon: { name: '龙形丸子', w: 4,  desc: '清空整个餐盘' }
  };
  const INSTANT = { ice: 1, gold: 1 };      // 串到就生效，不占签子
  const BAG = [
    { id: 'clear',  p: 40, text: '清空餐盘！' },
    { id: 'garlic', p: 25, text: '送你一颗金蒜！' },
    { id: 'double', p: 20, text: '后面 3 签得分翻倍！' },
    { id: 'slot',   p: 10, text: '餐盘多一格！' },
    { id: 'junk',   p: 5,  text: '遭了，塞进来两个！' }
  ];

  function weighted(list, key, rnd) {
    let sum = 0;
    for (const o of list) sum += o[key];
    let r = (rnd || Math.random)() * sum;
    for (const o of list) if ((r -= o[key]) < 0) return o;
    return list[list.length - 1];
  }
  const rollBag = rnd => weighted(BAG, 'p', rnd).id;
  const rollSpecial = bagW => weighted(Object.keys(SPECIALS).map(id => ({ id, w: id === 'bag' && bagW || SPECIALS[id].w })), 'w').id;
  const EGG = 23;              // 卤蛋半径
  /* 卤蛋摆法，位置按锅的半宽半高算 */
  const EGGS = [[], [[0, -.25]], [[-.45, -.1], [.45, -.1]], [[0, -.45], [-.5, .1], [.5, .1]], [[-.45, -.45], [.45, -.45], [-.45, .2], [.45, .2]], [[0, -.15], [-.5, -.5], [.5, -.5], [-.55, .22], [.55, .22]]];

  /* 找一段连着的、至少 3 个相同的食物，金蒜当什么都行。返回 [起, 止) */
  function findMatch(p) {
    for (let i = 0; i < p.length; i++) {
      let kind = null, j = i;
      while (j < p.length) {
        if (p[j] !== 'garlic') {
          if (kind && p[j] !== kind) break;
          kind = p[j];
        }
        j++;
      }
      if (j - i >= 3) return [i, j];
    }
    return null;
  }

  /* 只推算普通食物和金蒜：按顺序一个个放，看会不会塞满。有其他道具时返回 null */
  function simulate(plate, items, cap) {
    const p = plate.slice();
    let clears = 0;
    for (const it of items) {
      if (!FOODS[it] && it !== 'garlic') return null;
      p.push(it);
      let m;
      while ((m = findMatch(p))) { p.splice(m[0], m[1] - m[0]); clears++; }
      if (p.length >= cap) return { lose: true, plate: p, clears };
    }
    return { lose: false, plate: p, clears };
  }

  /* 锅是一个大圆角方块：到锅壁的距离（锅内为负）和朝外的方向 */
  function wall(pot, x, y) {
    const px = x - pot.x, py = y - pot.y, r = pot.r;
    const qx = Math.abs(px) - (pot.hw - r), qy = Math.abs(py) - (pot.hh - r);
    const sx = px < 0 ? -1 : 1, sy = py < 0 ? -1 : 1;
    if (qx > 0 && qy > 0) {
      const l = Math.hypot(qx, qy);
      return { d: l - r, nx: sx * qx / l, ny: sy * qy / l };
    }
    return qx > qy ? { d: qx - r, nx: sx, ny: 0 } : { d: qy - r, nx: 0, ny: sy };
  }

  /* 走一小步，撞到锅壁就反弹。s 有 x y vx vy（单位方向）。返回是否撞了 */
  function advance(pot, s, step, pad) {
    s.x += s.vx * step; s.y += s.vy * step;
    for (const e of pot.bumps || []) {
      const dx = s.x - e.x, dy = s.y - e.y, d = Math.hypot(dx, dy) || 1, dot = s.vx * dx / d + s.vy * dy / d;
      if (d < EGG + pad && dot < 0) {
        s.x = e.x + dx / d * (EGG + pad); s.y = e.y + dy / d * (EGG + pad);
        s.vx -= 2 * dot * dx / d; s.vy -= 2 * dot * dy / d; s.egg = e; return true;
      }
    }
    const w = wall(pot, s.x, s.y), over = w.d + pad;
    if (over <= 0) return false;
    const dot = s.vx * w.nx + s.vy * w.ny;
    if (dot <= 0) return false;
    s.x -= w.nx * over; s.y -= w.ny * over;
    s.vx -= 2 * dot * w.nx; s.vy -= 2 * dot * w.ny;
    return true;
  }

  const api = { CONFIG, MODES, FOODS, SPECIALS, INSTANT, BAG, rollBag, rollSpecial, EGG, EGGS, findMatch, simulate, wall, advance };
  return api;
})();

/* 串个锤子 · 关卡、任务、签到、成就的数据。加内容只改这里；已有的编号不要改，存档靠它认。 */
const Meta = (() => {
  const CODE = { b: 'beef', s: 'shrimp', p: 'potato', m: 'mushroom', c: 'corn', g: 'greens', l: 'chili', a: 'ball' };

  /* 关卡：锅里有哪些食材 | 要消掉什么 | 竹签数 | 选项（o 卤蛋个数，d 食材漂移速度，n 不出特殊食材，x 特殊食材多） */
  const CHAPTERS = ['巷子口小摊', '夜市大排档', '老火锅店', '坝坝宴'];
  const QUEST = `bsp|b3|8|n
bsc|s3 c3|10|n
pgc|p3 g3|10|n
bml|b3 m3|10|
sca|a6|12|
bspg|b3 g3|12|
mcla|m3 l3|12|
bspc|s6|13|
gmab|#clear5|14|
bspm|b6 p3|15|x
scl|s3 l3|12|o1
bgca|g6|14|o1
pmls|p3 m3|14|o2
bsca|b3 s3 c3|16|o2
gmpl|g6 l3|16|d24
bspc|#score2500|15|x
mcab|m6 a3|17|o2
sglp|s3 g3 p3|17|d26
bcma|#clear8|18|o3
bspgc|b6 c3|18|x
lmas|l6 a3|18|o1 d24
pgcb|p6 g3|18|o3
smcl|s3 m3 c3|18|d30
bagp|#bag2|16|x
bspml|b3 p3 l3|24|o2
gcas|g6 c6|21|d26
mlbp|#score4000|18|x o2
sacgb|s6 a3|20|o4
pmbl|p6 m6|22|
bgsca|#clear10|22|o3
bscma|b6 s6|23|x
lgpm|l6 g6|23|o3
bsplc|s3 p3 l3 c3|24|d30
gamb|a6 m6|23|o4
bspgm|#score4500|22|x
clsag|c6 l6|24|d34 x
pbmgs|p6 b6 m3|27|o3
agcls|#bag4|24|x
bspgcm|b3 s3 p3 g3 c3|28|o2 x
bscmla|b6 s6 a6|32|o3 x`.split('\n').map((l, i) => {
    const [k, g, n, o] = l.split('|'), opt = o || '', num = c => +((opt.match(new RegExp(c + '(\\d+)')) || [])[1] || 0);
    const q = { id: i + 1, pool: [...k].map(c => CODE[c]), sticks: +n, need: {}, bumps: num('o'), drift: num('d') || 14, special: /n/.test(opt) ? 0 : /x/.test(opt) ? .24 : .12 };
    const m = g.match(/^#([a-z]+)(\d+)/);
    if (m) { q.goal = [m[1], +m[2]]; if (m[1] === 'bag') Object.assign(q, { special: .42, specialMax: 4, bagW: 70 }); } else g.split(' ').forEach(t => q.need[CODE[t[0]]] = +t.slice(1));
    return q;
  });
  const GOAL = { clear: '消除', score: '得分', bag: '开福袋' };
  /* 每关剩下的竹签占多少给几颗星 */
  const stars = (left, all) => left >= all * .5 ? 3 : left >= all * .18 ? 2 : 1;
  const CHESTS = [[10, { coins: 60, scoop: 1 }], [25, { coins: 100, cracker: 1, gold: 1 }], [45, { coins: 150, scoop: 2 }], [60, { skin: 'potnine' }], [80, { coins: 300, gold: 2 }], [100, { coins: 400, cracker: 3 }], [120, { coins: 1000, scoop: 3, cracker: 3, gold: 3 }]];

  const TOOLS = {
    scoop:   { name: '漏勺', price: 40, desc: '舀走餐盘最后 3 个食物' },
    cracker: { name: '鞭炮', price: 60, desc: '点一种食物，全部炸掉' },
    gold:    { name: '黄金签', price: 80, desc: '下一签变黄金竹签，3 秒无限反弹' }
  };
  const TOOL_MAX = 3;         // 一局最多用几个道具
  const REVIVE = 30;          // 抢救一次多少铜钱
  const SIGN = [{ coins: 30 }, { scoop: 1 }, { coins: 60 }, { cracker: 1 }, { coins: 100 }, { gold: 1 }, { coins: 200, scoop: 1, cracker: 1, gold: 1 }];

  /* 每日任务：数的是当天新增的统计 */
  const TASKS = [
    { k: 'games', n: 3, text: '玩 3 局', coins: 30 }, { k: 'clears', n: 15, text: '消除 15 次', coins: 40 },
    { k: 'boils', n: 1, text: '红油沸腾 1 次', coins: 40 }, { k: 'bags', n: 2, text: '开 2 个福袋', coins: 40 },
    { k: 'full5', n: 2, text: '一签串满 5 个，2 次', coins: 30 }, { k: 'dbl', n: 2, text: '二连消 2 次', coins: 50 },
    { k: 'bounces', n: 50, text: '竹签反弹 50 次', coins: 30 }, { k: 'served', n: 5, text: '老板点菜端 5 份', coins: 50 },
    { k: 'wins', n: 2, text: '闯过 2 关', coins: 50 }, { k: 'dailies', n: 1, text: '玩一把每日一锅', coins: 40 },
    { k: 'specials', n: 5, text: '串到 5 个特殊食材', coins: 40 }, { k: 'revs', n: 6, text: '倒着放 6 次', coins: 30 }
  ];
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const shuffled = (n, seed) => { const a = Array.from({ length: n }, (_, i) => i); let h = seed || 1; for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ h >>> 15, 2246822519) + 1 >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tasksOf = day => shuffled(TASKS.length, hash('t' + day)).slice(0, 3);

  /* 每日一锅：每天换一种花样 */
  const TWISTS = [
    { name: '卤蛋挡路', desc: '锅里有 4 颗卤蛋，碰到就弹', bumps: 4, bounces: 4 },
    { name: '食材赛跑', desc: '食材跑得飞快', drift: 60 },
    { name: '福气满锅', desc: '特殊食材特别多', special: .4, specialMax: 5 },
    { name: '火力全开', desc: '红油攒得快一倍', oil: 2 },
    { name: '弹力锅壁', desc: '最多反弹 5 次', bounces: 5 },
    { name: '三样菜', desc: '只有 3 种食材，往死里消', kinds: 3, foods: 18 },
    { name: '大杂烩', desc: '8 种食材一锅端，餐盘多 2 格', kinds: 8, foods: 19, cap: 14, special: .2 }
  ];
  const twistOf = day => TWISTS[hash('d' + day) % TWISTS.length];
  const DAILY = { coins: 50 };

  /* 成就：v 取一个数，到 n 就达成。t：1 铜 2 银 3 金 4 传说，h 是隐藏 */
  const A = (id, t, name, desc, v, n = 1, h = 0) => ({ id, t, name, desc, v: typeof v === 'string' ? s => s[v] || 0 : v, n, h });
  const ACH = [
    A('first', 1, '开张大吉', '第一次消除', 'clears'), A('c50', 1, '有点手感了', '累计消除 50 次', 'clears', 50),
    A('c300', 2, '串串熟手', '累计消除 300 次', 'clears', 300), A('c1500', 3, '手起签落', '累计消除 1500 次', 'clears', 1500), A('c5000', 4, '锅王之王', '累计消除 5000 次', 'clears', 5000),
    A('g10', 1, '再来一把', '玩 10 局', 'games', 10), A('g60', 2, '说好最后一把', '玩 60 局', 'games', 60), A('g200', 3, '锅都烧干了', '玩 200 局', 'games', 200),
    A('k3', 1, '巴适得板', '3 连消', 'combo', 3), A('k5', 2, '你娃儿有点东西', '5 连消', 'combo', 5), A('k10', 3, '停不下来', '10 连消', 'combo', 10), A('k20', 4, '打遍火锅街', '20 连消', 'combo', 20),
    A('d1', 1, '顺带一个', '一签二连消', 'dbl'), A('d30', 2, '一箭双雕', '一签二连消 30 次', 'dbl', 30), A('d3', 3, '串通一气', '一签三连消', 'tri'),
    A('f1', 1, '拿个大盘子来', '一签串满 5 个', 'full5'), A('f50', 2, '贪心不足', '串满 5 个，累计 50 次', 'full5', 50), A('f300', 3, '老板都怕你', '串满 5 个，累计 300 次', 'full5', 300),
    A('b1', 1, '水开了', '第一次红油沸腾', 'boils'), A('b20', 2, '火力旺', '红油沸腾 20 次', 'boils', 20), A('b100', 3, '灶王爷', '红油沸腾 100 次', 'boils', 100), A('bp', 3, '满天下雨', '一次沸腾串到 80 个', 'boilMax', 80),
    A('e1', 2, '安逸惨了', '把餐盘消得一个不剩', 'empty'), A('e25', 3, '光盘行动', '清空餐盘 25 次', 'empty', 25),
    A('l1', 1, '手气试一哈', '开 1 个福袋', 'bags'), A('l30', 2, '福气多', '开 30 个福袋', 'bags', 30), A('l150', 3, '财神是你亲戚', '开 150 个福袋', 'bags', 150),
    A('s20', 1, '啥子都要', '串到 20 个特殊食材', 'specials', 20), A('s200', 3, '山珍海味', '串到 200 个特殊食材', 'specials', 200), A('dr', 2, '龙来了', '串到龙形丸子', 'dragon'),
    A('r3', 2, '休闲不闲', '休闲模式 5000 分', 'b_relax', 5000), A('r8', 3, '十签定江山', '休闲模式 9000 分', 'b_relax', 9000),
    A('en1', 2, '越煮越香', '无尽模式 15000 分', 'b_endless', 15000), A('en2', 3, '长流水', '无尽模式 40000 分', 'b_endless', 40000), A('en3', 4, '煮到天亮', '无尽模式 100000 分', 'b_endless', 100000),
    A('ra1', 2, '手快', '狂暴模式 8000 分', 'b_rage', 8000), A('ra2', 3, '撑满三分钟', '狂暴模式撑到时间结束', 'rageEnd'), A('ra3', 4, '狂暴本人', '狂暴模式 20000 分', 'b_rage', 20000),
    A('o1', 1, '幺妹儿上菜', '老板点菜端出 5 份', 'served', 5), A('o2', 2, '跑堂的', '一局端出 12 份', 'servedMax', 12), A('o3', 3, '回头客', '累计端出 200 份', 'served', 200),
    A('p1', 1, '弹起来', '累计反弹 200 次', 'bounces', 200), A('p2', 2, '卤蛋没得罪你', '碰到卤蛋 200 次', 'bumped', 200), A('p3', 3, '弹弹锅高手', '弹弹锅 8000 分', 'b_pinball', 8000), A('lk', 2, '手气王', '福袋锅 6000 分', 'b_luck', 6000),
    A('q1', 1, '出摊', '闯过第 5 关', 'quest', 5), A('q2', 2, '夜市扛把子', '闯过第 20 关', 'quest', 20), A('q3', 3, '坝坝宴总管', '闯过第 40 关', 'quest', 40), A('q4', 4, '满天星', '拿满 120 颗星', 'stars', 120),
    A('t1', 1, '天天来', '签到 7 天', 'signs', 7), A('t2', 3, '老主顾', '签到 30 天', 'signs', 30), A('t3', 2, '勤快人', '做完 30 个每日任务', 'tasks', 30), A('t4', 2, '每天一锅', '玩过 7 天每日一锅', 'dailyDays', 7),
    A('w1', 2, '换身皮', '拥有 5 款行头', 'skins', 5), A('w2', 3, '全套行头', '拥有 15 款行头', 'skins', 15), A('co', 2, '小金库', '累计挣 3000 铜钱', 'earned', 3000),
    A('h1', 2, '串了个寂寞', '累计 10 根空签', 'air', 10, 1), A('h2', 2, '喊你莫贪嘛', '累计塞满盘子 20 次', 'lost', 20, 1), A('h3', 2, '反着放就活了', '因为放反了输掉', 'wrongWay', 1, 1),
    A('h4', 3, '悬崖边上', '只剩 1 格的时候消掉了', 'edge', 1, 1), A('h5', 2, '福兮祸兮', '福袋塞了两个食材进来', 'junk', 1, 1), A('h6', 3, '死里逃生', '抢救以后又消了 10 次', 'afterSave', 10, 1),
    A('h7', 2, '宵夜', '夜里 11 点以后开一锅', 'night', 1, 1), A('h8', 3, '五福临门', '一局开 5 个福袋', 'bagMax', 5, 1), A('h9', 3, '锅里游龙', '一根签子碰到 6 次', 'bounceMax', 6, 1), A('h10', 2, '收手', '串到 1 个就收签，累计 20 次', 'single', 20, 1)
  ];
  const PAY = [0, 20, 50, 120, 300], TIER = ['', '铜', '银', '金', '传说'];
  const RANKS = [[0, '洗碗小工'], [5, '串串学徒'], [12, '摆摊老板'], [22, '火锅师傅'], [34, '坝坝宴总厨'], [48, '串串大王'], [ACH.length, '锤子宗师']];
  const rank = n => RANKS.filter(r => n >= r[0]).pop();

  const CUSTOMERS = ['嬢嬢', '大爷', '妹儿', '熊猫'];
  return { QUEST, CHAPTERS, GOAL, stars, CHESTS, TOOLS, TOOL_MAX, REVIVE, SIGN, TASKS, tasksOf, twistOf, DAILY, ACH, PAY, TIER, RANKS, rank, CUSTOMERS };
})();

/* 串个锤子 · 美术：食材、道具、锅底、竹签、餐具。全部是代码画的。 */
const Art = (() => {
  const INK = '#2a0f08';
  const face = (x, y, s = 1, mouth = 'smile') =>
    `<g transform="translate(${x} ${y}) scale(${s})" stroke="none">
      <ellipse cx="-9" cy="0" rx="4" ry="5" fill="${INK}"/><ellipse cx="9" cy="0" rx="4" ry="5" fill="${INK}"/>
      <circle cx="-7.6" cy="-2" r="1.6" fill="#fff"/><circle cx="10.4" cy="-2" r="1.6" fill="#fff"/>
      ${mouth === 'smile' ? `<path d="M-5 6Q0 12 5 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M-6 6h12q-1 8-6 8t-6-8z" fill="#7d1020" stroke="${INK}" stroke-width="2"/>`}</g>`;
  const wrap = s => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
  const no = 'stroke="none"';

  const SVG = {
    beef: `<path d="M12 40Q10 20 30 18q14-1 22 6 10 8 22 2 15-3 16 14 1 12-6 22-5 20-24 22-14 1-24-6-8-4-14-4Q10 70 12 40z" fill="#e5384a"/>
      <path d="M17 42Q16 25 31 23q12 0 19 6 11 9 25 3" fill="none" stroke="#fff1e6" stroke-width="7"/>
      <path d="M28 62q10 2 18 9 9 7 19 3M70 46q8 0 11 5M24 50q6-3 9 1" fill="none" stroke="#ffc9c4" stroke-width="5"/>
      ${face(50, 48, 1.05)}`,
    shrimp: `<path d="M74 22Q46 6 24 26 6 46 20 70q12 18 34 16l2-12Q38 76 32 60q-4-14 8-22 12-7 24 0z" fill="#ff8a3c"/>
      <path d="M54 88l20-10-4 10 10 6-22 2z" fill="#ff5a2b"/>
      <path d="M38 17l6 18M20 32l15 10M13 52l18 1M20 72l14-9M40 86l2-13" fill="none" stroke="#c9400f" stroke-width="4"/>
      <path d="M58 16Q82 12 88 30q0 14-16 14-10 0-16-6z" fill="#ffa45c"/>
      <path d="M86 24q10-6 6-16M84 20Q86 8 76 5" fill="none" stroke-width="3.4"/>
      <circle cx="74" cy="28" r="5.5" fill="${INK}" ${no}/><circle cx="75.8" cy="26" r="2" fill="#fff" ${no}/>
      <path d="M30 28q6-7 14-8" fill="none" stroke="#ffe0bd" stroke-width="4"/>`,
    potato: `<path d="M50 14q14-3 22 6 14 4 15 19 7 13-3 24-2 16-18 18-12 9-24 2-16 2-21-12Q8 62 13 47q-2-16 13-21 8-12 24-12z" fill="#a8662a"/>
      <path d="M50 21q12-3 19 6 11 3 12 15 6 11-3 20-2 13-15 15-10 7-20 1-13 2-17-10-10-7-6-19-1-13 11-17 7-11 19-11z" fill="#ffe27a" stroke="none"/>
      <path d="M30 38q4-9 13-11" fill="none" stroke="#fffbe0" stroke-width="5"/>
      <g fill="#e9b93f" ${no}><circle cx="66" cy="36" r="3"/><circle cx="31" cy="64" r="3"/><circle cx="68" cy="67" r="2.6"/></g>${face(50, 51, 1.15)}`,
    mushroom: `<path d="M36 54h28l3 26q-1 10-17 10t-17-10z" fill="#ffeccb"/>
      <path d="M8 50Q10 12 50 12t42 38q0 12-14 12H22Q8 62 8 50z" fill="#8a4a26"/>
      <path d="M50 20v24M34 30l32 6M66 24L36 42" fill="none" stroke="#f7d9a8" stroke-width="6"/>
      <path d="M17 42q3-12 12-18" fill="none" stroke="#c98a5c" stroke-width="4"/>${face(50, 70, .9)}`,
    corn: `<rect x="28" y="8" width="44" height="74" rx="21" fill="#ffc414"/>
      <g fill="#ffe46b" ${no}>${[18, 30, 42, 54].map((y, r) => [37, 50, 63].map(x => `<rect x="${x - 5.4}" y="${y - (r ? 0 : -1)}" width="10.8" height="9" rx="4"/>`).join('')).join('')}</g>
      <path d="M50 92Q20 92 16 50q18 4 26 26 2 6 8 16zM50 92q30 0 34-42-18 4-26 26-2 6-8 16z" fill="#4fae34"/>
      <path d="M24 60q9 8 14 22M76 60q-9 8-14 22" fill="none" stroke="#2f7d1f" stroke-width="3"/>${face(50, 44, 1)}`,
    greens: `<path d="M50 50Q28 52 14 34 8 14 26 12q6-8 16-2 8-8 16 0 10-6 16 2 18 2 12 22-14 18-36 16z" fill="#35a63a"/>
      <path d="M50 48V16M34 42Q28 30 24 24M66 42q6-12 10-18" fill="none" stroke="#b9ef8e" stroke-width="4"/>
      <path d="M30 42q-10 16-6 32 6 17 26 17t26-17q4-16-6-32-6 12-20 12T30 42z" fill="#f2ffe3"/>
      <path d="M36 58q-4 12 2 24M64 58q4 12-2 24" fill="none" stroke="#b5dd98" stroke-width="3.4"/>${face(50, 68, .95)}`,
    chili: `<path d="M66 26q20 8 16 30-6 28-34 34-20 4-36-2 24-4 30-22 4-14 2-26 4-16 22-14z" fill="#f0230f"/>
      <path d="M70 34q8 8 4 22" fill="none" stroke="#ffb09c" stroke-width="5"/>
      <path d="M44 30q4-14 20-12 16-2 18 12-6 6-12 1-4 7-10 1-8 6-16-2z" fill="#3a9c2c"/>
      <path d="M64 18q0-8 9-11" fill="none" stroke-width="9"/><path d="M64 18q0-8 9-11" fill="none" stroke="#3a9c2c" stroke-width="4"/>${face(58, 50, .95)}`,
    ball: `<circle cx="50" cy="50" r="39" fill="#c98468"/>
      <path d="M17 62a36 36 0 0 0 66 0q-10 14-33 14T17 62z" fill="#a8624a" ${no}/>
      <path d="M24 38q6-14 20-18" fill="none" stroke="#ffe3d3" stroke-width="7"/>
      <g ${no}><rect x="62" y="24" width="9" height="5" rx="2" fill="#59b52f" transform="rotate(30 66 26)"/><rect x="24" y="66" width="9" height="5" rx="2" fill="#59b52f" transform="rotate(-20 28 68)"/><rect x="68" y="68" width="8" height="5" rx="2" fill="#59b52f"/><circle cx="74" cy="42" r="2.6" fill="#7d3f2b"/><circle cx="42" cy="78" r="2.6" fill="#7d3f2b"/></g>${face(50, 50, 1.25, 'open')}`,

    garlic: `<path d="M50 8q3 14 12 22 24 10 24 34-2 26-36 27-34-1-36-27 0-24 24-34 9-8 12-22z" fill="#ffc91f"/>
      <path d="M50 22q-16 26-10 66M50 22q16 26 10 66M36 34q-16 18-10 44M64 34q16 18 10 44" fill="none" stroke="#c98a00" stroke-width="3.4"/>
      <path d="M26 50q3-9 9-13" fill="none" stroke="#fffbd6" stroke-width="6"/>${face(50, 62, 1.1)}`,
    devil: `<path d="M34 24Q20 20 22 6q12 2 18 12M62 24q14-4 12-18-12 2-18 12" fill="#ffb300"/>
      <path d="M72 26q18 12 12 34-8 24-34 30-20 4-36-4 24-2 28-18 2-10-6-20-8-20 10-28 16-4 26 6z" fill="#6a1b9a"/>
      <path d="M72 36q8 10 2 24" fill="none" stroke="#d79bff" stroke-width="5"/>
      <g ${no}><path d="M36 40l16 6q-4 9-11 6-5-3-5-12zM74 40l-16 6q4 9 11 6 5-3 5-12z" fill="#ffe14d"/><circle cx="45" cy="47" r="3" fill="${INK}"/><circle cx="65" cy="47" r="3" fill="${INK}"/></g>
      <path d="M44 60q12 8 22-1l-3 10-5-5-5 6-4-6z" fill="#fff" stroke-width="3"/>`,
    ice: `<path d="M50 8l38 20v42L50 92 12 70V28z" fill="#7fd4f7"/><path d="M50 8l38 20-38 20-38-20z" fill="#e4f9ff"/><path d="M50 48l38-20v42L50 92z" fill="#4fb4e6"/>
      <path d="M22 42v18M30 46v8M62 58l14-8M62 70l20-12" fill="none" stroke="#fff" stroke-width="4"/>${face(34, 64, .7)}`,
    cracker: `<path d="M50 30Q48 14 62 12" fill="none" stroke-width="5"/>
      <path d="M62 2l4 7 8-3-3 8 7 4-8 2 1 8-7-5-6 5 1-8-8-3 8-3z" fill="#ffd21f" stroke-width="3"/>
      ${[[18, -14], [41, 0], [64, 14]].map(([x, a]) => `<g transform="rotate(${a} ${x + 9} 60)"><rect x="${x}" y="30" width="19" height="58" rx="5" fill="#ef2b1d"/><path d="M${x + 1} 42h17M${x + 1} 76h17" stroke="#ffd21f" stroke-width="5" stroke-linecap="butt"/><path d="M${x + 6} 50v18" stroke="#ff9d8c" stroke-width="3"/></g>`).join('')}`,
    gold: `<g transform="rotate(38 50 50)"><path d="M43 2h9l-1 92q-3 6-6 0z" fill="#ffc400"/><path d="M43 2h9v22h-9z" fill="#d0281a"/></g>
      <g transform="rotate(-38 50 50)"><path d="M48 2h9l-1 92q-3 6-6 0z" fill="#ffdb45"/><path d="M48 2h9v22h-9z" fill="#ef3a28"/></g>
      <path d="M50 40l3.6 7.6 8 1-6 5.6 1.6 8-7.2-4-7.2 4 1.6-8-6-5.6 8-1z" fill="#fff6c2" stroke-width="2.6"/>`,
    dragon: `<path d="M24 30Q10 20 16 4q10 2 13 12 6-2 9 6M76 30q14-10 8-26-10 2-13 12-6-2-9 6" fill="#fff1c9"/>
      <circle cx="50" cy="55" r="37" fill="#1f9e6d"/><path d="M50 18l6 12H44zM26 30l10 6-9 7zM74 30l-10 6 9 7z" fill="#ffc91f" stroke-width="3"/>
      <ellipse cx="50" cy="69" rx="24" ry="15" fill="#ffe9a8" stroke-width="3"/><g ${no} fill="${INK}"><circle cx="43" cy="65" r="2.6"/><circle cx="57" cy="65" r="2.6"/></g>
      <path d="M40 73q10 7 20 0" fill="none" stroke-width="3"/>
      <g ${no}><circle cx="35" cy="46" r="8" fill="#fff"/><circle cx="65" cy="46" r="8" fill="#fff"/><circle cx="37" cy="47" r="4.4" fill="${INK}"/><circle cx="63" cy="47" r="4.4" fill="${INK}"/></g>
      <path d="M22 68Q8 66 6 78M78 68q14-2 16 10" fill="none" stroke="#ffc91f" stroke-width="5"/>`,
    bag: `<path d="M30 30Q6 52 14 76q6 16 36 16t36-16q8-24-16-46z" fill="#e0219a"/><path d="M28 12q11 6 22 0 11 6 22 0-2 12-6 18H34q-4-6-6-18z" fill="#ff6cc4"/>
      <path d="M28 31h44" stroke="${INK}" stroke-width="12"/><path d="M28 31h44" stroke="#ffd21f" stroke-width="6"/>
      <path d="M22 62q2-12 10-20" fill="none" stroke="#ff9ddb" stroke-width="5"/>
      <path d="M40 53q0-11 11-11t11 10q0 7-7 10-4 2-4 7M51 79v.5" fill="none" stroke="${INK}" stroke-width="12"/><path d="M40 53q0-11 11-11t11 10q0 7-7 10-4 2-4 7M51 79v.5" fill="none" stroke="#fff3b0" stroke-width="6.5"/>`
  };

  SVG.egg = `<circle cx="50" cy="50" r="43" fill="#a9622e"/><path d="M12 62a40 40 0 0 0 76 0q-12 16-38 16T12 62z" fill="#7c4119" ${no}/><path d="M20 38q7-17 24-21" fill="none" stroke="#f0bd86" stroke-width="8"/><path d="M66 20l8 9-6 6 9 8" fill="none" stroke="#5f2d0e" stroke-width="3.400"/><path d="M28 42l12 5M72 42l-12 5" stroke-width="5"/>${face(50, 55, 1.2)}`;
  SVG.scoop = `<path d="M62 50L90 10" stroke-width="13"/><path d="M62 50L90 10" stroke="#c98a45" stroke-width="6"/><circle cx="40" cy="62" r="30" fill="#dfe6ec"/><circle cx="40" cy="62" r="21" fill="#aab6c1" stroke-width="3"/><g fill="${INK}" ${no}>${[[32, 54], [48, 54], [40, 62], [32, 70], [48, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.400"/>`).join('')}</g>`;
  SVG.coin = `<circle cx="50" cy="50" r="40" fill="#ffc91f"/><circle cx="50" cy="50" r="29" fill="#ffe27a" stroke="#c98a00"/><rect x="39" y="39" width="22" height="22" rx="3" fill="#c98a00" stroke-width="3"/>`;
  SVG.star = `<path d="M50 7l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 39l30-4z" fill="#ffc91f"/><path d="M38 41l-15 3" stroke="#fff6c2" stroke-width="5"/>`;
  SVG.cup = `<path d="M26 20H8q0 28 22 30M74 20h18q0 28-22 30" fill="none" stroke-width="12"/><path d="M26 20H8q0 28 22 30M74 20h18q0 28-22 30" fill="none" stroke="#ffc91f" stroke-width="5"/><path d="M24 10h52q2 46-26 52-28-6-26-52z" fill="#ffc91f"/><path d="M45 62h10v16H45zM30 78h40v13H30z" fill="#e02a14"/><path d="M34 18q0 20 7 30" fill="none" stroke="#fff6c2" stroke-width="5"/>`;
  SVG.lock = `<path d="M30 46V32a20 20 0 0 1 40 0v14" fill="none" stroke-width="13"/><rect x="18" y="44" width="64" height="46" rx="9" fill="#8d97a3"/><circle cx="50" cy="66" r="7" fill="${INK}"/>`;
  const head = (body, mid) => `<path d="M10 99q3-25 40-25t40 25z" fill="${body}"/>${mid}`, skinC = '#ffd3ad';
  SVG.c0 = head('#8e44ad', `<circle cx="50" cy="38" r="34" fill="#3b2016"/><g fill="#3b2016"><circle cx="20" cy="30" r="11"/><circle cx="80" cy="30" r="11"/><circle cx="36" cy="12" r="10"/><circle cx="64" cy="12" r="10"/></g><circle cx="50" cy="48" r="26" fill="${skinC}"/>${face(50, 48, 1.15)}`);
  SVG.c1 = head('#1f4fa3', `<circle cx="50" cy="46" r="30" fill="${skinC}"/><path d="M19 38q2-26 31-26t31 26q-31-9-62 0z" fill="#5b6470"/><path d="M34 58q8-7 16-1 8-6 16 1-8 7-16 3-8 4-16-3z" fill="#fff" stroke-width="3"/>${face(50, 46, 1.1)}`);
  SVG.c2 = head('#ff6c9c', `<path d="M16 76Q8 10 50 8t34 68z" fill="#2c1a14"/><circle cx="50" cy="46" r="26" fill="${skinC}"/><path d="M24 40q6-20 26-20t26 20q-16-2-26-12-10 10-26 12z" fill="#2c1a14"/><circle cx="76" cy="20" r="8" fill="#ffc91f"/>${face(50, 49, 1.1)}`);
  SVG.c3 = head('#35a63a', `<g fill="#1d1a20"><circle cx="22" cy="20" r="13"/><circle cx="78" cy="20" r="13"/></g><ellipse cx="50" cy="46" rx="36" ry="32" fill="#fff"/><g fill="#1d1a20" ${no}><ellipse cx="35" cy="45" rx="10" ry="12" transform="rotate(25 35 45)"/><ellipse cx="65" cy="45" rx="10" ry="12" transform="rotate(-25 65 45)"/><ellipse cx="50" cy="56" rx="6" ry="4"/></g><g fill="#fff" ${no}><circle cx="37" cy="43" r="3.500"/><circle cx="63" cy="43" r="3.500"/></g><path d="M42 64q8 7 16 0" fill="none" stroke-width="3.400"/>`);

  const svg = id => wrap(SVG[id]);
  const uri = id => 'data:image/svg+xml,' + encodeURIComponent(svg(id));

  /* 皮肤：只换样子，不影响玩法 */
  const SKINS = {
    pot: {
      red:    { name: '牛油红锅', price: 0,    c: ['#ef3a1a', '#b3160c'], oil: '#ff9a3c', bit: '#7d0a06' },
      tomato: { name: '番茄锅',   price: 150,  c: ['#ff7a3d', '#d8401c'], oil: '#ffd08a', bit: '#b02a10' },
      fungus: { name: '菌汤锅',   price: 300,  c: ['#d9a45b', '#a06a2c'], oil: '#fff0b8', bit: '#6a4218' },
      green:  { name: '藤椒锅',   price: 500,  c: ['#8fae2e', '#567a18'], oil: '#e4f58a', bit: '#2f5210' },
      duo:    { name: '鸳鸯锅',   price: 900,  c: ['#ef3a1a', '#b3160c'], c2: ['#fff0cf', '#e3c68c'], oil: '#ff9a3c', bit: '#7d0a06' },
      night:  { name: '墨鱼黑锅', price: 1500, c: ['#4a3f6b', '#1f1838'], oil: '#a99be8', bit: '#0f0a20' },
      nine:   { name: '老九宫格', need: '闯关 60 颗星', nine: 1, c: ['#e8401c', '#93100a'], oil: '#ffb04a', bit: '#5c0704' }
    },
    stick: {
      bamboo: { name: '竹签',     price: 0,    c: ['#f6dc9a', '#c79545'], tail: '#c79545' },
      steel:  { name: '铁签',     price: 120,  c: ['#eef3f7', '#8796a3'], tail: '#55626e' },
      hawthorn:{ name: '糖葫芦签', price: 280, c: ['#ffd9c9', '#e2553f'], tail: '#b81f1f' },
      jade:   { name: '玉签',     price: 600,  c: ['#d3ffe9', '#37b585'], tail: '#14805a' },
      fire:   { name: '火锅神签', price: 1200, c: ['#fff3a0', '#ff6a00'], tail: '#e01f00' },
      dragon: { name: '龙签',     need: '拿 30 个成就', c: ['#9dffd0', '#0f8f5c'], tail: '#ffc91f' }
    },
    plate: {
      enamel: { name: '搪瓷盘',   price: 0,    c: ['#ffffff', '#1f4fa3'], slot: '#e3ebf7' },
      bamboo: { name: '竹编盘',   price: 150,  c: ['#f2cf84', '#9a6424'], slot: '#dcae58' },
      clay:   { name: '土陶盘',   price: 320,  c: ['#b5653a', '#5f2d16'], slot: '#96502b' },
      lacquer:{ name: '漆器盘',   price: 700,  c: ['#33110d', '#d0281a'], slot: '#561a13' },
      goldp:  { name: '金盘子',   price: 1600, c: ['#ffdf6b', '#b47a00'], slot: '#f0bd2c' },
      china:  { name: '青花瓷',   need: '签到满 7 天', c: ['#f4fbff', '#2b5fc4'], slot: '#b9d3f5' }
    }
  };
  return { INK, SVG, svg, uri, SKINS };
})();

/* 串个锤子 · 声音：音效和音乐都是现场合成的；方言台词用手机自带的语音朗读。 */
const Sound = (() => {
  let ac, out, hot = false;
  const on = { fx: true, music: true, voice: true };

  function unlock() {
    host.unlock();
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
      out = ac.createGain(); out.gain.value = 0.5;
      const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function tone(f, t, d, type = 'triangle', v = 0.3, to = 0, dest = out) {
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s);
    if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(v, s + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g); g.connect(dest); o.start(s); o.stop(s + d + 0.02);
  }
  let buf;
  function noise(t, d, f, v = 0.3, to = 0, q = 1) {
    if (!buf) {
      buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const a = buf.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + t;
    n.buffer = buf; n.loop = true; b.type = 'bandpass'; b.Q.value = q;
    b.frequency.setValueAtTime(f, s);
    if (to) b.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    n.connect(b); b.connect(g); g.connect(out); n.start(s, Math.random() * 0.5); n.stop(s + d);
  }
  const P = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
  const FX = {
    shoot: () => noise(0, 0.18, 900, 0.5, 3600, 0.8),
    stab: n => { noise(0, 0.06, 1800, 0.5); tone(P[Math.min(n, 9)], 0, 0.16, 'triangle', 0.35); },
    bounce: () => { tone(240, 0, 0.09, 'square', 0.14, 120); noise(0, 0.05, 2600, 0.3, 0, 4); },
    back: () => noise(0, 0.16, 2600, 0.25, 700),
    put: () => { tone(330, 0, 0.07, 'sine', 0.35, 200); },
    clear: n => [0, 2, 4].forEach((k, i) => tone(P[Math.min(9, k + Math.min(n, 5))], i * 0.06, 0.28, 'triangle', 0.34)),
    boom: () => { noise(0, 0.4, 500, 0.9, 90, 0.6); tone(150, 0, 0.35, 'sine', 0.5, 45); },
    cracker: () => { for (let i = 0; i < 7; i++) noise(i * 0.055, 0.05, 1500 + Math.random() * 1500, 0.7, 300); },
    ice: () => [2093, 2637, 3136].forEach((f, i) => tone(f, i * 0.05, 0.35, 'sine', 0.16)),
    gold: () => [0, 2, 4, 5, 7, 9].forEach((k, i) => tone(P[k], i * 0.045, 0.22, 'square', 0.1)),
    dragon: () => { tone(110, 0, 0.7, 'sawtooth', 0.28, 330); noise(0, 0.6, 300, 0.5, 1800); },
    bag: () => [0, 1, 2, 3, 4, 5].forEach(i => tone(400 + i * 90, i * 0.07, 0.07, 'square', 0.1)),
    bad: () => { tone(300, 0, 0.2, 'sawtooth', 0.18, 200); tone(220, 0.18, 0.35, 'sawtooth', 0.18, 120); },
    boil: () => { noise(0, 1, 200, 0.8, 2400, 0.6); [0, 3, 5, 7, 9].forEach((k, i) => tone(P[k], 0.15 + i * 0.09, 0.3, 'sawtooth', 0.12)); },
    pop: () => tone(500 + Math.random() * 500, 0, 0.08, 'sine', 0.22, 1400),
    lose: () => [392, 349, 311, 233].forEach((f, i) => tone(f, i * 0.2, i === 3 ? 0.8 : 0.22, 'sawtooth', 0.16, i === 3 ? 160 : 0)),
    win: () => [0, 3, 5, 7, 8].forEach((k, i) => tone(P[k], i * 0.1, 0.4, 'triangle', 0.3)),
    tap: () => tone(620, 0, 0.05, 'sine', 0.22),
    buy: () => [0, 4, 7].forEach((k, i) => tone(P[k], i * 0.07, 0.22, 'square', 0.1))
  };
  const fx = (id, a = 0) => { if (on.fx && ac && ac.state === 'running') FX[id](a); };

  /* 背景音乐用消消乐那套（music.js 里的“火锅开起”），沸腾时加快 */
  let playing = false;
  const music = play => { playing = play; host.music(play, hot ? 1.7 : .8); };

  /* 台词。say 是给普通话语音念的谐音写法：四川话的调子和普通话不同，
     换成调子接近的字，念出来更像。手机装了四川话语音时直接念原文。 */
  const LINES = {
    three: { text: '巴适得板！', say: '巴死得办！' },
    five:  { text: '你娃儿有点东西哦！', say: '腻瓦儿又店东西哦！' },
    full5: { text: '老板，拿个大盘子来！', say: '涝办，哪果打盘子来！' },
    near:  { text: '莫慌，稳到起！', say: '抹慌，问岛气！' },
    lose:  { text: '喊你莫贪嘛！', say: '汉腻抹贪嘛！' },
    empty: { text: '安逸惨了！', say: '安以灿咯！' }
  };
  function voice(id) {
    const L = LINES[id], sy = window.speechSynthesis;
    if (!on.voice || !sy || !window.SpeechSynthesisUtterance) return;
    try {
      const vs = sy.getVoices();
      const sc = vs.find(v => /sichuan|四川|panpan|盼盼/i.test(v.name + v.lang + v.voiceURI));
      const zh = vs.find(v => /^(zh|cmn)[-_]?(CN|Hans)?/i.test(v.lang) && !/HK|TW|yue/i.test(v.lang));
      if (vs.length && !sc && !zh) return;
      const u = new SpeechSynthesisUtterance(sc ? L.text : L.say);
      u.lang = sc ? sc.lang : 'zh-CN'; u.voice = sc || zh || null;
      u.rate = 1.15; u.pitch = 1.1; u.volume = 1;
      sy.cancel(); sy.speak(u);
    } catch (e) { /* 没有语音就只看字幕 */ }
  }
  const quiet = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } if (ac && ac.state === 'running') ac.suspend().catch(() => {}); };
  return { on, unlock, fx, music, voice, quiet, LINES, set hot(v) { if (hot === v) return; hot = v; if (playing) music(true); }, get playing() { return playing; } };
})();

/* 串个锤子 · 主流程和画面。数值在 core.js 的 CONFIG 和 MODES。 */
  const C = Core.CONFIG, $ = id => root.getElementById(id), TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const isFood = k => !!Core.FOODS[k], nameOf = k => Core.FOODS[k] || Core.SPECIALS[k].name;

  /* ---------- 存档 ---------- */
  const Bot = { on: false };      // 自动测试用
  const KEY = 'chuan-ge-chuizi';
  const store = { best: {}, own: {}, use: { pot: 'red', stick: 'bamboo', plate: 'enamel' }, sound: { fx: true, music: true, voice: true }, plays: 0,
    tools: { scoop: 2, cracker: 1, gold: 1 }, stat: {}, ach: {}, stars: {}, chest: {}, sign: { n: 0, d: '' }, day: { d: '', base: {}, got: {} }, daily: { d: '', best: 0 } };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const k in store) if (s[k] !== undefined) store[k] = typeof store[k] === 'object' ? Object.assign(store[k], s[k]) : s[k];
  } catch (e) { }
  /* 铜钱和消消乐是同一个钱包 */
  Object.defineProperty(store, 'coins', { get: () => host.coin, set: v => { host.coin = v; } });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } };
  const syncSound = () => { store.sound.fx = host.fxOn; store.sound.music = host.musicOn; Object.assign(Sound.on, store.sound); }; syncSound();
  const skin = t => Art.SKINS[t][store.use[t]] || Object.values(Art.SKINS[t])[0];

  /* ---------- 统计、奖励、成就 ---------- */
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let dirty = 1;
  const S = store.stat;
  const st = (k, n = 1) => { S[k] = (S[k] || 0) + n; dirty = 1; };
  const mx = (k, v) => { if (v > (S[k] || 0)) { S[k] = v; dirty = 1; } };
  const starSum = () => Object.values(store.stars).reduce((a, b) => a + b, 0);
  const achN = () => Object.keys(store.ach).length;
  function dayCheck() { if (store.day.d !== today()) { store.day = { d: today(), base: { ...S }, got: {} }; save(); } }
  const taskNow = t => Math.min(t.n, (S[t.k] || 0) - (store.day.base[t.k] || 0));
  function earn(n) { if (n) host.earn(n); st('earned', n); }
  function give(o) {                       // 发奖励，返回图标文字
    for (const k in o) { if (k === 'coins') earn(o.coins); else if (k === 'skin') { store.own[o.skin] = 1; } else store.tools[k] += o[k]; }
    save();
  }
  const ic = (k, n) => `<i class="ic"><img alt="" src="${Art.uri(k)}">${n !== undefined ? `<b>${n}</b>` : ''}</i>`;
  const skinName = id => { for (const t in Art.SKINS) if (id.startsWith(t)) { const q = Art.SKINS[t][id.slice(t.length)]; if (q) return q.name; } };
  const prize = o => Object.keys(o).map(k => k === 'skin' ? skinName(o.skin) : ic(k === 'coins' ? 'coin' : k, k === 'coins' ? o[k] : '×' + o[k])).join('');
  function checkAch() {
    dirty = 0;
    S.stars = starSum(); S.skins = 3 + Object.keys(store.own).length;
    for (const k in store.best) S['b_' + k] = store.best[k];
    for (const a of Meta.ACH) if (!store.ach[a.id] && a.v(S) >= a.n) {
      store.ach[a.id] = today(); earn(Meta.PAY[a.t]); dirty = 1;
      toast(`${ic('cup')}<span>成就：${a.name}<small>${a.desc}　+${Meta.PAY[a.t]} 铜钱</small></span>`);
    }
    const own = (id, ok) => { if (ok && !store.own[id]) { store.own[id] = 1; dirty = 1; toast(`<span>新行头：${skinName(id)}<small>去商店里换上</small></span>`); } };
    own('stickdragon', achN() >= 30); own('platechina', (S.signs || 0) >= 7);
    if (dirty) save();
  }
  const toasts = []; let toastOn = 0;
  function toast(html) { if (Bot.on) return; toasts.push(html); if (!toastOn) nextToast(); }
  function nextToast() {
    const h = toasts.shift(), t = $('toast'); if (!h) { toastOn = 0; t.hidden = true; return; }
    toastOn = 1; t.hidden = true; t.innerHTML = h; void t.offsetWidth; t.hidden = false; Sound.fx('win'); setTimeout(nextToast, 2300);
  }

  /* ---------- 画布和布局：宽固定 390，高随屏幕变 ---------- */
  const cv = $('cv'), g = cv.getContext('2d');
  let K = 1, VH = 800, DPR = 1, shelf = 0;
  const pot = { x: 195, y: 300, hw: 177, hh: 220, r: 150 };
  const launch = { x: 195, y: 500 };
  function layout() {
    const w = $('wrap').clientWidth, h = $('wrap').clientHeight; if (!w) return;
    K = w / 390;
    if (h / K < 660) K = h / (w > 600 ? 740 : 660);
    VH = Math.min(h / K, 900);
    const sw = Math.round(390 * K), sh = Math.round(VH * K);
    DPR = Math.min(devicePixelRatio || 1, 2.5);
    const st = $('stage').style; st.width = sw + 'px'; st.height = sh + 'px'; st.top = (h - sh) / 2 + 'px';
    cv.width = sw * DPR; cv.height = sh * DPR;
    const ui = $('ui').style; ui.transform = `scale(${K})`; ui.height = VH + 'px';
    ui.setProperty('--vh', VH + 'px');
    if (G.state === 'home') Object.assign(pot, { hw: 212, hh: 330, r: 205, y: VH * .035 + 196 + 330 });
    else {
      shelf = VH - 232;
      const top = M().strip ? 170 : 110, room = shelf - 14 - top, hh = Math.min(245, room / 2);
      Object.assign(pot, { hw: 177, hh, r: Math.min(hh, 140), y: top + room / 2 });
    }
    pot.bumps = G.state === 'home' ? [] : Core.EGGS[M().bumps || 0].map(([a, b]) => ({ x: pot.x + a * pot.hw, y: pot.y + b * pot.hh, t: 1 }));
    launch.x = pot.x; launch.y = pot.y + pot.hh - 7;
    ui.setProperty('--shelf', shelf + 'px');
    paintPot(); makeSprites();
  }

  /* ---------- 贴图 ---------- */
  const IMG = {}, SP = {}, BOX = 64;
  const loaded = Promise.all(Object.keys(Art.SVG).map(id => new Promise(ok => {
    const im = IMG[id] = new Image(); im.onload = im.onerror = ok; im.src = Art.uri(id);
  })));
  const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  function makeSprites() {
    const n = Math.ceil(BOX * K * DPR);
    if (SP.n === n) return;
    for (const id in IMG) {
      if (!IMG[id].complete || !IMG[id].naturalWidth) return;
      const pad = n * .07, a = sheetOf(n, n), x = a.getContext('2d');
      x.drawImage(IMG[id], pad, pad, n - pad * 2, n - pad * 2);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, n, n);
      const b = sheetOf(n, n), y = b.getContext('2d');
      for (let i = 0; i < 16; i++) y.drawImage(a, Math.cos(i / 16 * TAU) * n * .045, Math.sin(i / 16 * TAU) * n * .045);
      y.drawImage(IMG[id], pad, pad, n - pad * 2, n - pad * 2);
      SP[id] = b;
    }
    SP.n = n;
  }
  function spr(id, x, y, size, rot = 0) {
    const s = SP[id]; if (!s) return;
    if (!rot) return g.drawImage(s, x - size / 2, y - size / 2, size, size);
    g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(s, -size / 2, -size / 2, size, size); g.restore();
  }

  /* ---------- 锅 ---------- */
  function box(c, x, y, hw, hh, r) { c.beginPath(); c.roundRect(x - hw, y - hh, hw * 2, hh * 2, Math.min(r, hw, hh)); }
  let potImg;
  function paintPot() {
    potImg = sheetOf(cv.width, cv.height);
    const c = potImg.getContext('2d'), s = skin('pot'), { x, y, hw, hh, r } = pot;
    c.scale(K * DPR, K * DPR);
    c.fillStyle = '#c98508'; box(c, x, y + 12, hw + 13, hh + 13, r + 13); c.fill();
    const m = c.createLinearGradient(0, y - hh, 0, y + hh);
    m.addColorStop(0, '#6d6a72'); m.addColorStop(.5, '#3a363d'); m.addColorStop(1, '#1d1a20');
    c.fillStyle = m; c.strokeStyle = Art.INK; c.lineWidth = 3;
    box(c, x, y, hw + 13, hh + 13, r + 13); c.fill(); c.stroke();
    c.strokeStyle = '#a9a5b0'; c.lineWidth = 3; box(c, x, y, hw + 8, hh + 8, r + 8); c.stroke();
    c.save(); box(c, x, y, hw + 2, hh + 2, r + 2); c.clip();
    const fill = (a, b) => { const q = c.createRadialGradient(x, y - hh * .25, 20, x, y, hh * 1.15); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    c.fillStyle = fill(...s.c); c.fillRect(0, y - hh - 4, 390, hh * 2 + 8);
    if (s.c2) {
      const cut = () => { c.moveTo(x, y - hh - 9); c.bezierCurveTo(x + 150, y - hh * .5, x - 150, y + hh * .5, x, y + hh + 9); };
      c.beginPath(); cut(); c.lineTo(420, y + hh + 9); c.lineTo(420, y - hh - 9); c.fillStyle = fill(...s.c2); c.fill();
      c.beginPath(); cut(); c.lineWidth = 9; c.strokeStyle = '#3a363d'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#a9a5b0'; c.stroke();
    }
    if (s.nine) for (const w of [9, 3]) {
      c.strokeStyle = w > 5 ? '#3a363d' : '#a9a5b0'; c.lineWidth = w; c.beginPath();
      for (const q of [-1, 1]) { c.moveTo(x + q * hw / 3, y - hh - 4); c.lineTo(x + q * hw / 3, y + hh + 4); c.moveTo(x - hw - 4, y + q * hh / 3); c.lineTo(x + hw + 4, y + q * hh / 3); } c.stroke();
    }
    let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {          // 油花
      const px = x + (R() * 2 - 1) * hw, py = y + (R() * 2 - 1) * hh, q = 3 + R() * 13;
      c.globalAlpha = .28; c.fillStyle = s.oil; c.beginPath(); c.arc(px, py, q, 0, TAU); c.fill();
      c.globalAlpha = .5; c.strokeStyle = s.oil; c.lineWidth = 1.5; c.stroke();
    }
    for (let i = 0; i < 60; i++) {          // 花椒和干辣椒
      const px = x + (R() * 2 - 1) * hw, py = y + (R() * 2 - 1) * hh, a = R() * 6;
      c.globalAlpha = .55; c.fillStyle = c.strokeStyle = s.bit;
      if (i % 4) { c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill(); }
      else { c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 13, py + Math.sin(a) * 13); c.stroke(); }
    }
    c.globalAlpha = .35; c.strokeStyle = '#000'; c.lineWidth = 16; box(c, x, y - 2, hw + 6, hh + 8, r + 6); c.stroke();
    c.restore();
  }

  /* ---------- 一局的状态 ---------- */
  const G = { state: 'home', paused: false, foods: [], sticks: [], plate: [], fx: [], texts: [], q: [], aim: 0, shake: 0, score: 0, t: 0 };
  const bubbles = Array.from({ length: 26 }, () => ({ x: 0, y: 0, t: rnd(0, 1), v: 1, r: 4 }));
  const after = (t, fn) => G.q.push({ t, fn });
  const M = () => G.cfg;

  function start(mode, lv) {
    G.mode = mode; G.cfg = { ...Core.MODES[mode] }; G.lv = lv;
    if (mode === 'quest') Object.assign(G.cfg, Meta.QUEST[lv - 1]);
    if (mode === 'daily') Object.assign(G.cfg, Meta.twistOf(today()));
    st('games'); if (mode === 'daily') { st('dailies'); if (store.daily.d !== today()) { store.daily = { d: today(), best: 0, paid: 0 }; st('dailyDays'); } }
    if (new Date().getHours() >= 23) st('night');
    Object.assign(G, {
      state: 'aim', paused: false, foods: [], sticks: [], plate: [], fx: [], texts: [], q: [], banner: null, hold: null, fly: null,
      aim: 0, shake: 0, score: 0, t: 0, cap: M().cap || C.plate, energy: 0, streak: 0, miss: 0, best: 0, clears: 0, shots: 0, freeze: 0,
      dbl: 0, boilT: 0, fireT: 0, left: M().sticks || 0, time: M().time || 0, level: 1, spawnT: 0, nearT: 0, lastBag: 0, hammer: 0, last: null, held: false, old: mode === 'daily' ? store.daily.best : store.best[mode] || 0,
      goals: { ...M().need }, count: 0, bags: 0, used: 0, saved: 0, saveClears: 0, goldNext: 0, popN: 0, loot: 0, cust: [], hearts: M().hearts || 0, served: 0, tips: 0, custT: .4, tool: 0
    });
    const all = Object.keys(Core.FOODS).sort(() => Math.random() - .5);
    G.kinds = M().pool ? M().pool.slice() : all.slice(0, M().kinds); G.rest = all.filter(k => !G.kinds.includes(k));
    layout(); show('hud');
    for (let i = 0; i < M().foods; i++) spawn(true);
    Sound.hot = false; Sound.music(true); strip(); hud(); idle();
  }
  function goHome() {
    Object.assign(G, { state: 'home', paused: false, mode: 'endless', cfg: Core.MODES.endless, foods: [], sticks: [], plate: [], fx: [], texts: [], q: [], banner: null, hold: null, fly: null, level: 1, freeze: 0, kinds: Object.keys(Core.FOODS), boilT: 0, demo: 1.5, shake: 0 });
    layout(); show('home'); renderHome(); Sound.hot = false; Sound.music(true);
    for (let i = 0; i < 17; i++) spawn(true);
  }
  const show = id => { for (const s of ['home', 'hud']) $(s).hidden = s !== id; $('pick').hidden = true; $('hint').hidden = true; $('tools').hidden = true; $('strip').hidden = true; };

  /* ---------- 食材 ---------- */
  const tight = () => G.state !== 'home' && G.plate.length >= G.cap - 4;
  const wantFoods = () => G.state === 'home' ? 17 : G.boilT > 0 ? 24 : M().foods + (G.mode === 'endless' ? Math.min(11, (G.level - 1) * 1.5 | 0) : 0);
  const drift = () => G.state === 'home' ? 12 : M().drift + (G.mode === 'endless' ? Math.min(40, (G.level - 1) * 4) : 0);
  function spawn(now) {
    const sp = G.foods.filter(f => !isFood(f.k)).length;
    let k;
    if ((!now || M().special > .3) && !(G.boilT > 0) && sp < (M().specialMax || C.specialMax) && Math.random() < (M().special ?? C.special) * (tight() ? 1.6 : 1)) k = Core.rollSpecial(M().bagW);
    else {
      // 锅里少的种类多补一点，免得想串的一直不来
      const n = {}; G.kinds.forEach(x => n[x] = 0); G.foods.forEach(f => n[f.k]++);
      const low = Math.min(...G.kinds.map(x => n[x]));
      k = pick(Math.random() < .5 ? G.kinds.filter(x => n[x] === low) : G.kinds);
      // 盘子快满时，多补一点盘尾的食物，给人留条活路
      const tail = !now && tight() && kinds().filter(isFood).pop();
      if (tail && Math.random() < C.mercy) k = tail;
      // 客人点的、关卡要的，也多来一点
      const want = G.state === 'home' ? [] : [...G.cust.flatMap(c => c.want.filter((_, i) => !c.got[i])), ...Object.keys(G.goals).filter(q => G.goals[q] > 0)];
      if (want.length && Math.random() < .3) k = pick(want);
    }
    let x, y, best = -1;
    for (let i = 0; i < 14; i++) {
      const a = pot.x + rnd(-1, 1) * (pot.hw - 28), b = pot.y + rnd(-1, .62) * (pot.hh - 28);
      if (Core.wall(pot, a, b).d > -27) continue;
      let d = 999; for (const f of G.foods) d = Math.min(d, Math.hypot(f.x - a, f.y - b));
      if (d > best) { best = d; x = a; y = b; }
      if (d > 50) break;
    }
    if (best < 0) { x = pot.x; y = pot.y; }
    G.foods.push({ k, x, y, vx: 0, vy: 0, a: rnd(0, TAU), ph: rnd(0, TAU), in: now ? 1 : 0 });
  }
  function moveFoods(dt) {
    const sp = drift(), fs = G.foods, still = G.freeze > 0;
    for (const f of fs) {
      if (f.in < 1) { f.in = Math.min(1, f.in + dt * 3.2); if (f.in === 1) ring(f.x, f.y); continue; }
      if (still) continue;
      f.a += rnd(-2.2, 2.2) * dt;
      f.vx += (Math.cos(f.a) * sp - f.vx) * dt * 2; f.vy += (Math.sin(f.a) * sp - f.vy) * dt * 2;
      const dx = f.x - launch.x, dy = f.y - launch.y, d = Math.hypot(dx, dy);
      if (d < 75) { f.x += dx / d * 40 * dt; f.y += dy / d * 40 * dt; f.a = Math.atan2(dy, dx); }
      f.x += f.vx * dt; f.y += f.vy * dt;
      for (const e of pot.bumps) { const ex = f.x - e.x, ey = f.y - e.y, ed = Math.hypot(ex, ey) || 1; if (ed < 48) { f.x = e.x + ex / ed * 48; f.y = e.y + ey / ed * 48; f.a = Math.atan2(ey, ex); } }
      const w = Core.wall(pot, f.x, f.y);
      if (w.d > -27) { f.x -= w.nx * (w.d + 27); f.y -= w.ny * (w.d + 27); f.a = Math.atan2(-w.ny, -w.nx) + rnd(-1, 1); }
    }
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
      const a = fs[i], b = fs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d < 50 && !still) { const p = (50 - d) * Math.min(.5, dt * 8); a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; }
    }
    if ((G.spawnT -= dt) <= 0 && fs.length < wantFoods()) { spawn(); G.spawnT = G.boilT > 0 ? .1 : .32; }
  }

  /* ---------- 竹签 ---------- */
  function shoot(demo) {
    const a = G.aim;
    G.sticks.push({ x: launch.x, y: launch.y, vx: Math.sin(a), vy: -Math.cos(a), ang: a, n: 0, items: [], gold: 0, pop: demo || G.boilT > 0, demo, age: 0 });
    if (demo) return;
    if (G.goldNext && !(G.boilT > 0)) { G.sticks[G.sticks.length - 1].gold = C.gold; G.goldNext = 0; Sound.fx('gold'); }
    G.hammer = 1; G.shots++; Sound.fx('shoot');
    if (G.boilT > 0) return;
    if (M().sticks) G.left--;
    G.state = 'fly'; $('hint').hidden = true; tools(); hud();
  }
  function flyStick(s, dt) {
    s.age += dt;
    if (s.gold > 0 && (s.gold -= dt) <= 0) return endStick(s);
    const want = Math.atan2(s.vx, -s.vy); let da = want - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); s.ang += da * Math.min(1, dt * 22);
    let dist = C.speed * (s.gold > 0 ? 1.35 : 1) * dt;
    while (dist > 0) {
      if (Core.advance(pot, s, Math.min(5, dist), 5)) {
        if (s.egg) { s.egg.t = 0; if (!s.demo) st('bumped'); s.egg = null; }
        s.hits = (s.hits || 0) + 1; if (!s.demo) { st('bounces'); if (!s.pop && !(s.gold > 0)) mx('bounceMax', Math.min(s.hits, (M().bounces || C.bounces))); }
        if (!(s.gold > 0) && ++s.n > (s.pop ? C.bounces : M().bounces || C.bounces)) return endStick(s);
        if (!s.demo) Sound.fx('bounce'); sparks(s.x, s.y, '#fff3b0', 5);
      }
      dist -= 5;
      for (let i = G.foods.length - 1; i >= 0; i--) {
        const f = G.foods[i];
        if (f.in < 1 || Math.hypot(f.x - s.x, f.y - s.y) > 27) continue;
        G.foods.splice(i, 1); stab(s, f);
        if (s.items.length >= C.carry) return endStick(s);
      }
    }
    if (s.gold > 0 && Math.random() < .6) sparks(s.x, s.y, '#ffe14d', 1);
  }
  function stab(s, f) {
    sparks(f.x, f.y, skin('pot').oil, 6);
    if (s.demo) return;
    buzz(8);
    if (s.pop || (s.gold > 0 && isFood(f.k))) {        // 沸腾、黄金竹签：串到就得分
      add(isFood(f.k) ? C.popped : C.popped * 3, f.x, f.y, 24);
      if (s.gold > 0) addOil(1.5);
      if (isFood(f.k)) { got(f.k); serve(f.k, f.x, f.y); } if (s.pop) G.popN++;
      coins(f.x, f.y, 2); Sound.fx('pop'); return;
    }
    if (!isFood(f.k)) { st('specials'); if (f.k === 'dragon') st('dragon'); }
    if (f.k === 'ice') { G.freeze = C.freeze; Sound.fx('ice'); text('冻起！5 秒', f.x, f.y - 24, 26, '#dff6ff'); sparks(f.x, f.y, '#bfefff', 16); return; }
    if (f.k === 'gold') { s.gold = C.gold; Sound.fx('gold'); text('黄金竹签！', f.x, f.y - 24, 28, '#ffe14d'); sparks(f.x, f.y, '#ffe14d', 18); return; }
    s.items.push(f.k); Sound.fx('stab', s.items.length - 1);
    if (G.mode === 'pinball' && s.n) add(15 * s.n, f.x, f.y - 20, 22);
    if (s.items.length === C.carry) { st('full5'); add(C.fullStick, s.x, s.y); line('full5'); }
  }
  function endStick(s) {
    s.dead = true;
    if (s.pop) return;
    Sound.fx('back');
    G.stickFrom = { x: s.x, y: s.y, a: s.ang, t: 0 };
    if (!s.items.length) { if (!(s.age > 0 && s.gold)) { text('串了个空气', pot.x, pot.y, 28, '#fff'); st('air'); } G.state = 'place'; return after(.2, () => endPlace(false)); }
    G.hold = s.items; if (s.items.length === 1) st('single');
    const same = s.items.every(k => k === s.items[0]);
    G.state = 'hold';
    if (same) { G.state = 'place'; return after(.3, () => place(false)); }
    fillPick(); G.pickAt = performance.now(); $('pick').hidden = false;
  }
  function fillPick() {
    const im = a => a.map(k => `<img alt="${nameOf(k)}" src="${Art.uri(k)}">`).join('');
    $('bFwd').lastElementChild.innerHTML = im(G.hold);
    $('bRev').lastElementChild.innerHTML = im(G.hold.slice().reverse());
  }

  /* ---------- 放进餐盘 ---------- */
  const kinds = () => G.plate.map(p => p.k);
  const cols = () => Math.ceil(G.cap / 2);        // 餐盘两排，从左到右、先上后下，上排末尾和下排开头算挨着
  const slotW = () => Math.min(58, 358 / cols());
  const slotX = i => 195 + (i % cols() - (cols() - 1) / 2) * slotW();
  const plateY = () => VH - 58;
  const slotY = i => plateY() + (i < cols() ? -21.5 : 21.5);
  function choose(rev) {
    if (G.state !== 'hold' || G.paused || performance.now() - G.pickAt < 260) return;
    Sound.fx('tap'); if (rev) st('revs'); place(rev);
  }
  function place(rev) {
    $('pick').hidden = true; G.state = 'place';
    const order = rev ? G.hold.slice().reverse() : G.hold.slice();
    G.last = { plate: kinds(), order, cap: G.cap }; G.queue = order.slice(); G.cleared = 0; G.hold = order.slice();
    next();
  }
  function next() {
    if (!G.queue.length) {
      G.hold = null;
      if (G.tool) { G.tool = 0; return rest(); }
      return endPlace(G.cleared > 0);
    }
    const k = G.queue.shift(); G.hold = G.queue.slice();
    const c = wants(k);
    if (c) {                                   // 客人点了这个，直接端走
      G.fly = { k, t: 0, x0: 145, y0: shelf + 22, x1: custX(c), y1: 128 };
      return after(.19, () => { G.fly = null; if (!serve(k, custX(c), 150)) { put(k); return settle(check); } G.cleared = G.cleared || .5; after(.05, next); });
    }
    G.fly = { k, t: 0, x0: 195 - 50, y0: shelf + 22, x1: isFood(k) || k === 'garlic' ? slotX(G.plate.length) : 195, y1: isFood(k) || k === 'garlic' ? slotY(G.plate.length) : plateY() - 30 };
    after(.19, () => { G.fly = null; isFood(k) || k === 'garlic' ? (put(k), settle(check)) : effect(k); });
  }
  function put(k) { const i = G.plate.length; G.plate.push({ k, x: slotX(i), y: slotY(i), t: 0 }); Sound.fx('put'); buzz(6); }
  function check() {
    if (G.plate.length >= G.cap) return lose();
    if (G.plate.length >= G.cap - 3 && G.nearT <= 0) { G.nearT = 25; line('near'); if (store.tools.scoop && G.used < Meta.TOOL_MAX && store.plays < 8) G.tip = '盘子快满了，可以用漏勺'; }
    after(.05, next);
  }
  function kill(idx, color) {             // 从餐盘拿掉这些位置
    idx.forEach(i => { const p = G.plate[i]; sparks(p.x, p.y, color || '#ffe14d', 9); sprite(p.k, p.x, p.y); if (isFood(p.k)) got(p.k); });
    G.plate = G.plate.filter((_, i) => !idx.includes(i));
  }
  function settle(done) {
    const m = Core.findMatch(kinds());
    if (!m) return done();
    const idx = []; for (let i = m[0]; i < m[1]; i++) { idx.push(i); G.plate[i].hot = 1; }
    after(.16, () => {
      const n = idx.length, was = G.plate.length, mid = (slotX(m[0]) + slotX(m[1] - 1)) / 2;
      kill(idx); G.clears++; G.cleared = Math.floor(G.cleared) + 1; st('clears'); if (G.cleared === 2) st('dbl'); if (G.cleared === 3) st('tri'); if (was >= G.cap - 1) st('edge'); if (G.saved) mx('afterSave', ++G.saveClears); G.streak++; G.miss = 0; G.best = Math.max(G.best, G.streak); mx('combo', G.streak);
      add((C.score[Math.min(5, n)]) * G.cleared * (1 + .2 * Math.min(10, G.streak - 1)), mid, slotY(m[0]) - 36, 34);
      addOil(C.energyPerClear + (G.cleared - 1) * 10 + (n - 3) * 5);
      Sound.fx('clear', G.streak - 1); buzz(20); G.shake = Math.max(G.shake, 4);
      if (!G.plate.length) { add(C.emptyPlate, 195, plateY() - 70, 30); line('empty'); st('empty'); }
      else if (G.streak === 3) line('three');
      else if (G.streak === 5 || (G.streak > 5 && G.streak % 5 === 0)) line('five');
      else if (G.cleared > 1) banner('二连消！');
      else if (G.streak > 1) banner(G.streak + ' 连消！', 24);
      hud(); after(.14, () => settle(done));
    });
  }
  function zap(idx, color) { const n = idx.length; if (n) { kill(idx, color); add(n * C.zapped, 195, plateY() - 46, 28); addOil(n * 2); } }
  function effect(k) {
    const P = G.plate, all = () => P.map((_, i) => i), then = (t = .3) => after(t, () => settle(check));
    G.shake = 8;
    if (k === 'devil') {
      Sound.fx('boom'); banner('魔鬼辣椒！');
      zap(all().sort(() => Math.random() - .5).slice(0, 3), '#b45cff'); then();
    } else if (k === 'dragon') {
      Sound.fx('dragon'); zap(all(), '#3ce0a0'); add(200, 195, plateY() - 76, 30); line('empty'); then(.5);
    } else if (k === 'cracker') {
      const ks = [...new Set(kinds())];
      if (ks.length < 2) return crack(ks[0]);
      G.state = 'pick'; G.pickAt = performance.now(); hint('点盘子里的一种食物，炸光它');
    } else {                                   // 福袋
      Sound.fx('bag'); text('福袋开起……', 195, plateY() - 60, 26, '#ffd0ef');
      after(.55, () => openBag(Core.rollBag()));
    }
  }
  function crack(k) {
    G.state = 'place'; hint(''); Sound.fx('cracker'); G.shake = 9; buzz([20, 30, 20, 30, 40]);
    for (let i = 0; i < 4; i++) sparks(rnd(60, 330), plateY(), pick(['#ffd21f', '#ff4a2a', '#fff']), 10);
    zap(G.plate.map((p, i) => p.k === k ? i : -1).filter(i => i >= 0), '#ff4a2a');
    if (!k) add(C.zapped * 2, 195, plateY() - 46);
    after(.3, () => settle(check));
  }
  function openBag(id) {
    G.lastBag = id; st('bags'); mx('bagMax', ++G.bags); strip(); if (id === 'junk') st('junk'); const b = Core.BAG.find(x => x.id === id), bad = id === 'junk';
    banner(b.text); Sound.fx(bad ? 'bad' : 'win'); if (!bad) coins(195, plateY() - 30, 12);
    if (id === 'clear') { zap(G.plate.map((_, i) => i), '#ff6cc4'); Sound.voice('empty'); }
    if (id === 'double') G.dbl = C.doubleSticks + 1;     // 这一签也算
    if (id === 'slot') { if (G.cap < C.plateMax) G.cap++; else add(300, 195, plateY() - 50); }
    if (id === 'garlic') {
      // 奖励不该害人：能凑成一组就插到那里；快满了就把最后一个换成金蒜
      const p = kinds(); let at = p.length;
      for (let i = 0; i <= p.length; i++) { const q = p.slice(); q.splice(i, 0, 'garlic'); if (Core.findMatch(q)) { at = i; break; } }
      if (at === p.length && p.length >= G.cap - 1 && !Core.findMatch([...p, 'garlic'])) { G.plate.pop(); at = p.length - 1; }
      G.plate.splice(at, 0, { k: 'garlic', x: slotX(at), y: slotY(at), t: 0 });
    }
    if (id === 'junk') {
      const two = [pick(G.kinds), pick(G.kinds)];
      G.last = { junk: true, order: two };
      return after(.4, () => { put(two[0]); settle(() => G.plate.length >= G.cap ? lose() : (put(two[1]), settle(check))); });
    }
    hud(); after(.45, () => settle(check));
  }
  function endPlace(hit) {
    if (!hit && ++G.miss >= C.streakGrace && G.streak) { if (G.streak > 2) text('连消断了', 195, plateY() - 50, 22, '#fff'); G.streak = 0; }
    if (G.dbl > 0) G.dbl--;
    if (G.mode === 'endless') {
      const lv = 1 + (G.clears / 5 | 0);
      if (lv > G.level) { G.level = lv; if (G.rest.length && lv % 2 === 0) { const k = G.rest.pop(); G.kinds.push(k); banner('加菜：' + Core.FOODS[k]); } else text('火力加大！', pot.x, pot.y, 30, '#ffe14d'); }
    }
    rest();
  }
  function rest() {
    G.state = 'aim';
    if (G.energy >= 100) return boil();
    idle(); hud();
  }
  function idle() {
    if (G.state !== 'aim') return;
    if (G.mode === 'quest' && goalDone()) return over(false);
    if (G.mode === 'order' && G.hearts <= 0) return over(false);
    tools(); hint(G.tip || ''); G.tip = '';
    if (M().sticks && G.left <= 0) return over(false);
    if (store.plays < 2 && G.shots < 2) hint(G.shots ? '串的时候点一下屏幕，提前收签' : '按住锅瞄准，松手就发射');
  }
  const hint = s => { $('hint').hidden = !s; $('hint').textContent = s; };

  /* ---------- 红油沸腾 ---------- */
  function addOil(n) { if (!(G.boilT > 0)) G.energy = Math.min(100, G.energy + n * (M().oil || 1)); }
  function boil() {
    G.boilT = C.boil; G.state = 'boil'; st('boils'); G.popN = 0; tools(); G.fireT = .5;
    if (G.plate.length) zap(G.plate.map((_, i) => i), '#ff9a1f');   // 开锅时把餐盘也冲干净
    G.energy = 100; G.shake = 14; Sound.hot = true; Sound.fx('boil'); buzz([40, 40, 80]);
    G.held = false; banner('红油沸腾！', 52); hint('按住不放，连着射！');
  }
  function endBoil() { mx('boilMax', G.popN); G.boilT = 0; G.energy = 0; G.state = 'aim'; G.held = false; G.sticks = []; Sound.hot = false; hint(''); idle(); hud(); }

  /* ---------- 得分和结算 ---------- */
  function add(n, x, y, size = 26) {
    const m = (G.dbl > 0 ? 2 : 1) * (G.boilT > 0 ? C.boilMult : 1); n = Math.round(n * m);
    G.score += n; if (G.mode === 'quest') strip(); text('+' + n, x, y, m > 1 ? size * 1.15 : size, m > 1 ? '#ffe14d' : '#fff'); hud();
  }
  function lose() {
    G.state = 'ask'; G.shake = 16; Sound.fx('lose'); buzz([60, 40, 120]); line('lose'); tools();
    G.plate.forEach(p => p.hot = 2);
    const free = !S.saves;
    if (Bot.on || G.saved || !(free || store.coins >= Meta.REVIVE)) return after(1.25, () => { G.state = 'over'; over(true); });
    after(1.1, () => sheet(`<h2>抢救一下？</h2><p class="why">${why()}</p><p>舀走盘子里最后 6 个，接着串。一局只能抢救一次。</p>
      <button class="go" data-do="save">${free ? '第一次不要钱' : ic('coin', Meta.REVIVE) + '抢救'}</button><button class="btn" data-do="dead">算了</button>`, 400));
  }
  function rescue() {
    if (S.saves) { store.coins -= Meta.REVIVE; } st('saves'); save();
    G.saved = 1; G.state = 'place'; G.plate.forEach(p => p.hot = 0); Sound.fx('win');
    const n = G.plate.length; zap(G.plate.map((_, i) => i).slice(Math.max(0, n - 6)), '#dfe6ec'); banner('捞回来了！');
    after(.4, () => settle(check));
  }
  function why() {
    if (G.mode === 'order') return '客人没点的，莫串那么多';
    const L = G.last, im = k => `<img alt="${nameOf(k)}" src="${Art.uri(k)}">`;
    if (!L) return '';
    if (L.junk) return '福袋塞进来两个，硬是把盘子撑爆了';
    const back = Core.simulate(L.plate, L.order.slice().reverse(), L.cap);
    if (L.order.length > 1 && back && !back.lose) return '要是反着放，这一把就活了！';
    for (let n = L.order.length - 1; n > 0; n--) {
      for (const o of [L.order.slice(0, n), L.order.slice(0, n).reverse()]) { const r = Core.simulate(L.plate, o, L.cap); if (r && !r.lose) return `就是多串了 ${L.order.slice(n).map(im).join('')}，不然还稳得起`; }
    }
    const p = kinds();
    for (let i = 1; i < p.length; i++) if (p[i] === p[i - 1]) return `就差一个 ${im(p[i])} 就消了`;
    return '盘子塞满了，下一把少串点';
  }
  function over(lost) {
    G.state = 'over'; hint(''); tools(); $('pick').hidden = true; Sound.music(false); Sound.hot = false;
    const Q = G.mode === 'quest', win = Q && !lost && goalDone();
    if (win) G.score += G.left * 100;
    const won = Math.floor(Math.min(G.score, 4000) / C.coinPer + Math.max(0, G.score - 4000) / C.coinPer / 5) + G.tips, day = G.mode === 'daily', rec = !Q && G.score > G.old;
    earn(won); store.plays++; if (lost) { st('lost'); if (/反着放/.test(why())) st('wrongWay'); }
    if (G.mode === 'rage' && !lost) st('rageEnd');
    mx('servedMax', G.served);
    if (rec) { if (day) store.daily.best = G.score; else store.best[G.mode] = G.score; }
    let extra = '', title = lost ? '喊你莫贪嘛！' : G.mode === 'rage' ? '时间到！' : G.mode === 'order' ? '客人都跑了！' : '签子耍完了！';
    if (day && !store.daily.paid) { store.daily.paid = 1; give(Meta.DAILY); extra = `<p>今天第一锅 ${prize(Meta.DAILY)}</p>`; }
    if (Q) {
      if (win) {
        const n = Meta.stars(G.left, M().sticks), old = store.stars[G.lv] || 0, plus = Math.max(0, n - old);
        store.stars[G.lv] = Math.max(n, old); st('wins'); mx('quest', G.lv); earn(plus * 10); title = '过关！';
        extra = `<p class="stars">${[1, 2, 3].map(i => `<img class="${i <= n ? '' : 'off'}" alt="" src="${Art.uri('star')}">`).join('')}</p>${plus ? `<p>新得 ${plus} 颗星 ${ic('coin', plus * 10)}</p>` : ''}`;
        Sound.voice('five');
      } else { title = lost ? title : '差一点点！'; extra = `<p class="why">${lost ? why() : '还差 ' + goalLeft()}</p>`; }
    } else if (lost) extra += `<p class="why">${why()}</p>`;
    save(); if (!lost) Sound.fx('win'); dirty = 1;
    const next = win && G.lv < Meta.QUEST.length;
    sheet(`<h2>${title}</h2>${Q ? `<p>第 ${G.lv} 关</p>` : `<p class="big">${G.score}</p><p>${rec ? '新纪录！' : '最高 ' + Math.max(G.old, G.score)}</p>`}${extra}
      ${G.loot ? `<p class="why"><img alt="" src="${host.shardIcon}">掉了 ${G.loot} 片碎片，值 ${G.loot} 元</p>` : ''}<div class="row"><div><b>${G.mode === 'order' ? G.served : G.clears}</b><span>${G.mode === 'order' ? '端出几份' : '消除'}</span></div><div><b>${G.best}</b><span>最长连消</span></div><div><b>+${won}</b><span>铜钱</span></div></div>
      <button class="go" data-do="${next ? 'next' : 'again'}">${next ? '下一关' : '再来一把'}</button><div class="two"><button class="btn" data-do="${Q ? 'map' : 'ach'}">${Q ? '选关' : '看成就'}</button><button class="btn" data-do="home">回首页</button></div>`, 450);
  }

  /* ---------- 关卡目标、客人 ---------- */
  function got(k, n = 1) {
    st('foods', n);
    /* 每消一个食材，都和消消乐一样有机会掉碎片 */
    for (let i = 0; i < n; i++) if (host.shard()) { G.loot++; banner('掉碎片了！', 46); coins(195, pot.y, 16); sparks(195, pot.y, '#ffe14d', 30); toast(`<i class="ic"><img alt="" src="${host.shardIcon}"></i><span>掉出一片碎片！<small>这片值 1 元，回消消乐去换</small></span>`); }
    if (G.goals[k] > 0) { G.goals[k] = Math.max(0, G.goals[k] - n); strip(); } }
  const goalNow = () => ({ clear: G.clears, score: G.score, bag: G.bags })[M().goal[0]];
  const goalDone = () => M().goal ? goalNow() >= M().goal[1] : Object.values(G.goals).every(n => n <= 0);
  const goalLeft = () => M().goal ? Meta.GOAL[M().goal[0]] + ' ' + (M().goal[1] - goalNow()) : Object.keys(G.goals).filter(k => G.goals[k] > 0).map(k => ic(k, '×' + G.goals[k])).join('');
  const custX = c => 72 + G.cust.indexOf(c) * 123;
  const wants = k => G.mode === 'order' && isFood(k) && G.cust.find(c => !c.bye && c.want.some((w, i) => w === k && !c.got[i]));
  function serve(k, x, y) {
    const c = wants(k); if (!c) return false;
    c.got[c.want.findIndex((w, i) => w === k && !c.got[i])] = 1; got(k); add(30, x, y, 22); addOil(3); Sound.fx('stab', 3);
    if (c.got.filter(Boolean).length === c.want.length) {
      c.bye = .7; c.ok = 1; G.served++; G.tips += 2; st('served'); add(40 * c.want.length, custX(c), 175, 30); coins(custX(c), 140, 8); Sound.fx('win');
      if (G.served % 5 === 0 && G.rest.length && G.kinds.length < 8) { const q = G.rest.pop(); G.kinds.push(q); banner('加菜：' + Core.FOODS[q]); }
    }
    strip(); return true;
  }
  function tickOrder(dt) {
    let ch = 0;
    for (const c of G.cust) {
      if (c.bye) { if ((c.bye -= dt) <= 0) { c.gone = 1; ch = 1; } continue; }
      if (G.freeze > 0 || G.boilT > 0 || G.state === 'pick') continue;
      if ((c.t -= dt) <= 0) { c.bye = .9; G.hearts--; Sound.fx('bad'); text('不等了！', custX(c), 176, 26, '#ffb3a3'); G.shake = 8; ch = 1; if (G.hearts <= 0 && G.state === 'aim') { strip(); return over(false); } }
    }
    const i = G.cust.findIndex(c => c.gone);
    if (i >= 0) G.cust[i] = newCust(); else if (G.cust.length < 3 && (G.custT -= dt) <= 0) { G.custT = 4; G.cust.push(newCust()); ch = 1; }
    if (ch) strip();
    root.querySelectorAll('#strip u').forEach((u, i) => { const c = G.cust[i]; if (c) u.style.transform = `scaleX(${Math.max(0, c.t / c.T)})`; });
  }
  function newCust() {
    const n = clamp(2 + (Math.random() * (1 + G.served / 8) | 0), 2, 3), T = Math.max(13, 58 - G.served * 1.1);
    return { who: Math.random() * 4 | 0, want: Array.from({ length: n }, () => pick(G.kinds)), got: [], t: T, T };
  }
  function strip() {
    const s = $('strip'); if (G.state === 'home' || !M().strip) { s.hidden = true; return; }
    s.hidden = false; s.className = G.mode;
    if (G.mode === 'order') s.innerHTML = [0, 1, 2].map(i => { const c = G.cust[i]; return c ? `<div class="${c.ok ? 'ok' : c.bye ? 'bad' : ''}"><img class="who" alt="${Meta.CUSTOMERS[c.who]}" src="${Art.uri('c' + c.who)}"><span>${c.want.map((k, j) => `<img class="${c.got[j] ? 'got' : ''}" alt="${nameOf(k)}" src="${Art.uri(k)}">`).join('')}</span><em><u></u></em></div>` : '<div class="no"></div>'; }).join('');
    else { const q = M().goal; s.innerHTML = `<b>第 ${G.lv} 关</b>` + (q ? `<span>${Meta.GOAL[q[0]]} ${Math.min(q[1], goalNow())} / ${q[1]}</span>` : Object.keys(G.goals).map(k => `<span class="${G.goals[k] ? '' : 'done'}">${ic(k)}${G.goals[k] || '够了'}</span>`).join('')); }
  }

  /* ---------- 局内道具 ---------- */
  function tools() {
    const on = G.state === 'aim' && G.used < Meta.TOOL_MAX, el = $('tools');
    el.hidden = !on; if (!on) return;
    el.innerHTML = Object.keys(Meta.TOOLS).map(k => store.tools[k] ? `<button data-tool="${k}" class="${k === 'gold' && G.goldNext ? 'sel' : ''}" aria-label="${Meta.TOOLS[k].name}"><img alt="" src="${Art.uri(k)}"><b>${store.tools[k]}</b></button>` : '<i></i>').join('');
  }
  function useTool(k) {
    if (G.state !== 'aim' || G.paused || !store.tools[k] || G.used >= Meta.TOOL_MAX) return;
    if (k === 'gold') { if (G.goldNext) return; G.goldNext = 1; hint('下一签是黄金签'); }
    else {
      if (!G.plate.length) return hint('盘子是空的，先留着');
      G.state = 'place'; G.tool = 1; G.queue = []; G.cleared = 0;
      if (k === 'scoop') { const n = G.plate.length; Sound.fx('back'); banner('漏勺一舀！'); zap(G.plate.map((_, i) => i).slice(-3), '#dfe6ec'); after(.3, () => settle(check)); }
      else effect('cracker');
    }
    store.tools[k]--; G.used++; st('tools'); save(); tools();
  }

  /* ---------- 特效 ---------- */
  const buzz = p => { if (store.sound.fx) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
  const room = () => G.fx.length < 260;
  function sparks(x, y, c, n) { for (; n-- > 0 && room();) { const a = rnd(0, TAU), v = rnd(40, 210); G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 420, t: 0, l: rnd(.3, .65), c, r: rnd(2, 5) }); } }
  function coins(x, y, n) { for (; n-- > 0 && room();) G.fx.push({ x, y, vx: rnd(-120, 120), vy: rnd(-330, -150), g: 760, t: 0, l: rnd(.6, .95), coin: 1, r: rnd(6, 9) }); }
  function sprite(k, x, y) { if (room()) G.fx.push({ x, y, vx: rnd(-90, 90), vy: rnd(-380, -250), g: 900, t: 0, l: .8, k, r: 20, w: rnd(-8, 8) }); }
  function ring(x, y) { if (room()) G.fx.push({ x, y, vx: 0, vy: 0, g: 0, t: 0, l: .45, ring: 1, r: 26 }); }
  function text(s, x, y, size = 26, c = '#fff') { if (G.texts.length > 14) G.texts.shift(); G.texts.push({ s, x: clamp(x, 56, 334), y, size, c, t: 0 }); }
  function banner(s, size = 40) { G.banner = { s, size: Math.min(size, 340 / s.length), t: 0 }; }
  function line(id) { banner(Sound.LINES[id].text, 46); Sound.voice(id); }

  /* ---------- 每一帧 ---------- */
  function update(dt) {
    G.t += dt; if (dirty) checkAch();
    for (const e of pot.bumps) e.t = Math.min(1, e.t + dt * 4);
    for (const f of G.fx) { f.t += dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    G.fx = G.fx.filter(f => f.t < f.l);
    for (const t of G.texts) t.t += dt; G.texts = G.texts.filter(t => t.t < 1);
    if (G.banner && (G.banner.t += dt) > 1.5) G.banner = null;
    G.shake = Math.max(0, G.shake - dt * 32); G.hammer = Math.max(0, (G.hammer || 0) - dt * 5);
    for (const b of bubbles) if ((b.t += dt * b.v * (G.boilT > 0 ? 3 : 1)) > 1) { b.t = 0; b.v = rnd(.6, 1.4); b.r = rnd(4, 11) * (G.boilT > 0 ? 1.7 : 1); b.x = pot.x + rnd(-1, 1) * (pot.hw - 14); b.y = pot.y + rnd(-1, 1) * (pot.hh - 14); b.ok = Core.wall(pot, b.x, b.y).d < -14; }
    if (G.freeze > 0) G.freeze -= dt;
    if (G.stickFrom) G.stickFrom.t = Math.min(1, G.stickFrom.t + dt * 5);
    if (G.fly) G.fly.t += dt / .19;
    G.plate.forEach((p, i) => { const e = Math.min(1, dt * 14); p.x += (slotX(i) - p.x) * e; p.y += (slotY(i) - p.y) * e; p.t += dt; });
    moveFoods(dt);
    for (const s of G.sticks) flyStick(s, dt);
    G.sticks = G.sticks.filter(s => !s.dead);
    const due = G.q.filter(q => (q.t -= dt) <= 0); if (due.length) { G.q = G.q.filter(q => q.t > 0); due.forEach(q => q.fn()); }

    if (G.state === 'home') { if ((G.demo -= dt) < 0) { G.demo = 3; G.aim = rnd(-.9, .9); shoot(true); } return; }
    if (G.state === 'over' || G.state === 'ask') return;
    if (G.mode === 'order') { tickOrder(dt); if (G.state === 'over') return; }
    G.nearT -= dt;
    if (G.boilT > 0) {
      G.boilT -= dt; G.fireT -= dt;
      if (G.held && G.fireT <= 0 && G.boilT > .25) { G.fireT = C.boilFire; shoot(); }
      if (Math.random() < dt * 9) coins(rnd(40, 350), -10, 1);
      if (G.boilT <= 0) endBoil();
    }
    if (M().time && G.state !== 'over') {
      const was = Math.ceil(G.time); G.time -= dt;
      if (Math.ceil(G.time) !== was && G.time < 10) Sound.fx('tap');
      if (G.time <= 0) { G.time = 0; if (G.state !== 'place') { G.hold = null; return over(false); } }
    }
    hudTick();
  }
  function hud() {
    if (G.state === 'home') return;
    $('score').textContent = G.score;
    $('sub').textContent = [G.streak > 1 ? G.streak + ' 连消' : '', G.dbl > 0 ? `得分翻倍 剩 ${Math.min(G.dbl, C.doubleSticks)} 签` : ''].filter(Boolean).join('  ');
    hudTick();
  }
  let hudKey = '';
  function hudTick() {
    const t = Math.ceil(G.time), hot = G.boilT > 0, e = hot ? G.boilT / C.boil : G.energy / 100;
    const key = [t, G.left, G.level, G.hearts, e.toFixed(hot ? 2 : 3), hot, G.mode].join();
    if (key === hudKey) return; hudKey = key;
    const s = $('stat');
    if (M().time) { s.textContent = (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); $('statl').textContent = '剩余时间'; }
    else if (M().sticks) { s.textContent = G.left; $('statl').textContent = '剩余竹签'; }
    else if (M().hearts) { s.textContent = G.hearts; $('statl').textContent = '还能气跑几个'; }
    else { s.textContent = G.level; $('statl').textContent = '第几锅'; }
    s.parentNode.classList.toggle('low', M().time ? t <= 15 : M().sticks ? G.left <= 2 : M().hearts ? G.hearts <= 1 : false);
    const o = $('oil'); o.classList.toggle('hot', hot); o.classList.toggle('half', e > .12); o.firstElementChild.style.transform = `scaleX(${e})`;
    o.lastElementChild.textContent = hot ? '沸腾 得分×5' : '红油 ' + Math.round(G.energy) + '%';
  }

  /* ---------- 画 ---------- */
  function drawStick(x, y, a, len, items, gold) {
    const s = gold ? { c: ['#fff6b0', '#ffb800'], tail: '#ff8a00' } : skin('stick');
    g.save(); g.translate(x, y); g.rotate(a);            // 尖朝上，签身往下
    g.beginPath(); g.moveTo(0, -5); g.lineTo(3.4, 8); g.lineTo(3.4, len); g.lineTo(-3.4, len); g.lineTo(-3.4, 8); g.closePath();
    g.lineWidth = 5; g.strokeStyle = Art.INK; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = s.c[1]; g.fill(); g.fillStyle = s.c[0]; g.fillRect(-3.2, 6, 3, len - 7);
    g.fillStyle = s.tail; g.fillRect(-3.4, len - 14, 6.8, 14);
    const n = items.length;
    for (let i = 0; i < n; i++) spr(items[i], 0, 22 + (n - 1 - i) * 24, 44, -a);
    g.restore();
  }
  function label(s, x, y, size, c, w = .22) {
    g.font = size + 'px CSM,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = size * w; g.strokeStyle = Art.INK; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y);
  }
  function render() {
    const z = K * DPR; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, 390, VH);
    g.save();
    if (G.shake > 0 && !calm) g.translate(rnd(-1, 1) * G.shake * .5, rnd(-1, 1) * G.shake * .5);
    if (potImg) g.drawImage(potImg, 0, 0, 390, VH);
    const hot = G.boilT > 0, sk = skin('pot');
    g.save(); box(g, pot.x, pot.y, pot.hw + 1, pot.hh + 1, pot.r); g.clip();
    if (hot) { g.globalAlpha = .28 + .12 * Math.sin(G.t * 14); g.fillStyle = '#ffb300'; g.fillRect(0, 0, 390, VH); g.globalAlpha = 1; }
    for (const b of bubbles) if (b.ok) {
      g.globalAlpha = (1 - b.t) * .8; g.fillStyle = sk.oil; g.strokeStyle = '#fff3d0'; g.lineWidth = 2;
      g.beginPath(); g.arc(b.x, b.y, b.r * (.4 + b.t), 0, TAU); g.fill(); g.stroke();
    }
    if (G.freeze > 0) { g.globalAlpha = Math.min(.42, G.freeze); g.fillStyle = '#c9f0ff'; g.fillRect(0, 0, 390, VH); }
    g.globalAlpha = 1; g.restore();

    for (const f of G.foods) if (f.in >= 1) {             // 影子
      g.globalAlpha = .3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(f.x, f.y + 20, 23, 10, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    for (const f of G.foods) {
      const e = f.in, bob = e < 1 || G.freeze > 0 ? 0 : Math.sin(G.t * (hot ? 16 : 2.4) + f.ph) * (hot ? 3 : 1.8);
      const y = f.y + bob - (1 - e) * (1 - e) * 130, s = BOX * (1 + (1 - e) * .5);
      if (!isFood(f.k) && e === 1) {
        g.save(); g.translate(f.x, y); g.rotate(G.t * 1.3); g.fillStyle = '#ffe96b'; g.globalAlpha = .95;
        for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(-7, 23); g.lineTo(0, 40 + 3 * Math.sin(G.t * 6)); g.lineTo(7, 23); g.fill(); }
        g.beginPath(); g.arc(0, 0, 29, 0, TAU); g.fill(); g.restore();
      }
      g.globalAlpha = Math.min(1, e * 2); spr(f.k, f.x, y, isFood(f.k) ? s : s * .93, e < 1 ? 0 : Math.sin(G.t * 1.4 + f.ph) * .12); g.globalAlpha = 1;
    }
    for (const e of pot.bumps) { const q = 1 + .25 * Math.sin(e.t * Math.PI) * (1 - e.t); g.globalAlpha = .35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, e.y + 20, 25, 11, 0, 0, TAU); g.fill(); g.globalAlpha = 1; spr('egg', e.x, e.y, 60 * q); }
    for (const s of G.sticks) drawStick(s.x, s.y, s.ang, 146, s.items, s.gold > 0 || (s.pop && !s.demo));

    if (G.state !== 'home') { drawAim(hot); drawPlate(); }
    for (const f of G.fx) {
      const p = f.t / f.l; g.globalAlpha = 1 - p * p;
      if (f.k) spr(f.k, f.x, f.y, 44 * (1 - p * .4), f.w * f.t);
      else if (f.ring) { g.strokeStyle = '#fff3d0'; g.lineWidth = 3 * (1 - p) + .5; g.beginPath(); g.ellipse(f.x, f.y + 10, f.r * (.6 + p), f.r * (.35 + p * .6), 0, 0, TAU); g.stroke(); }
      else if (f.coin) { g.fillStyle = '#ffd21f'; g.strokeStyle = '#a86400'; g.lineWidth = 2; g.beginPath(); g.ellipse(f.x, f.y, f.r * Math.abs(Math.cos(f.t * 11)) + 1, f.r, 0, 0, TAU); g.fill(); g.stroke(); }
      else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - p * .6), 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const t of G.texts) { g.globalAlpha = Math.min(1, (1 - t.t) * 3); label(t.s, t.x, t.y - t.t * 38, t.size * Math.min(1, .5 + t.t * 5), t.c); }
    g.globalAlpha = 1; g.restore();
    const b = G.banner;
    if (b) {
      const q = Math.min(1, b.t * 7), s = b.size * (q < 1 ? .4 + q * .75 : 1 + .15 * Math.max(0, 1 - (b.t - .14) * 8));
      g.save(); g.globalAlpha = Math.min(1, (1.5 - b.t) * 4); g.translate(195, pot.y - pot.hh * .35); g.rotate(-.05);
      label(b.s, 0, 0, s, '#ffe14d', .26); g.restore();
    }
  }
  function drawAim(hot) {
    const a = G.aim, ready = G.state === 'aim' || G.state === 'boil';
    if (ready && G.held) {
      const s = { x: launch.x, y: launch.y, vx: Math.sin(a), vy: -Math.cos(a) }; let n = 0, d = 0, after = 0;
      g.lineWidth = 1.6; g.strokeStyle = Art.INK;
      while (d < 1400) {
        if (Core.advance(pot, s, 4, 5)) n++;
        if (n > 1 || after > 190) break; if (n) after += 4;
        d += 4;
        if (((d - Math.floor(G.t * 60)) % 20 + 20) % 20 < 4) { g.globalAlpha = n ? 1 - after / 210 : 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, s.y, 4, 0, TAU); g.fill(); g.stroke(); }
      }
      g.globalAlpha = 1;
    }
    if (!ready && G.state !== 'fly') return;
    // 锤子在签尾，一松手就敲上去
    const back = G.state === 'fly' ? 0 : G.held ? 13 : 5, tail = 62;
    if (ready) drawStick(launch.x, launch.y + 2, a, tail, [], hot || G.goldNext);
    g.save(); g.translate(launch.x, launch.y + 2); g.rotate(a); g.translate(0, tail + 2 + back * (1 - G.hammer));
    g.lineWidth = 3; g.strokeStyle = Art.INK; g.fillStyle = '#b06a2e';
    g.beginPath(); g.roundRect(10, 5, 46, 10, 5); g.fill(); g.stroke();
    g.fillStyle = '#8d97a3'; g.beginPath(); g.roundRect(-13, 0, 26, 22, 5); g.fill(); g.stroke(); g.fillStyle = '#dfe6ec'; g.fillRect(-10, 2.5, 20, 5);
    g.restore();
  }
  function drawPlate() {
    const s = skin('plate'), w = slotW(), y = plateY(), hw = w * cols() / 2 + 9, n = G.plate.length;
    g.fillStyle = '#c98508'; box(g, 195, y + 6, hw, 49, 20); g.fill();
    g.fillStyle = s.c[1]; g.strokeStyle = Art.INK; g.lineWidth = 3; box(g, 195, y, hw, 49, 20); g.fill(); g.stroke();
    g.fillStyle = s.c[0]; box(g, 195, y, hw - 5, 44, 15); g.fill();
    const tight = G.cap - n <= 3;
    for (let i = 0; i < G.cap; i++) {
      g.fillStyle = s.slot; if (tight && i >= n) { g.fillStyle = Math.sin(G.t * 9) > 0 ? '#ff6a50' : '#ffb3a3'; }
      box(g, slotX(i), slotY(i), w / 2 - 2, 19.5, 9); g.fill();
    }
    const canPick = G.state === 'pick';
    G.plate.forEach((p, i) => {
      const b = p.t < .2 ? 1 + .35 * Math.sin(p.t / .2 * Math.PI) : 1, sh = p.hot === 2 ? rnd(-2, 2) : 0;
      if (canPick) { g.strokeStyle = '#ff3a1f'; g.lineWidth = 3; box(g, p.x, p.y, w / 2 - 2, 20, 9); g.stroke(); }
      spr(p.k, p.x + sh, p.y + (canPick ? Math.sin(G.t * 9 + i) * 2 : 0), Math.min(50, w * 1.1) * b * (p.hot === 1 ? 1.18 : 1));
    });
    if (G.hold && G.hold.length) {
      const f = G.stickFrom || { t: 1 }, e = 1 - (1 - f.t) ** 3, len = 146;
      const tx = 195 + len / 2, ty = shelf + 22;
      let da = Math.PI / 2 - f.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      drawStick(f.x + (tx - f.x) * e, f.y + (ty - f.y) * e, Math.PI / 2 - da * (1 - e), len, G.state === 'place' && G.queue ? G.hold.slice().reverse() : G.hold, false);
    }
    if (G.fly) { const f = G.fly, t = Math.min(1, f.t); spr(f.k, f.x0 + (f.x1 - f.x0) * t, f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * 26, 54); }
  }

  /* ---------- 手指 ---------- */
  let ptr = null;
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / K, y: (e.clientY - r.top) / K }; };
  function aimTo(p) {
    // 按在锅里：朝手指射。按在锅下面：像弹弓一样往后拉
    let dx = p.x - launch.x, dy = p.y - launch.y;
    if (ptr.sling) { dx = ptr.x - p.x; dy = ptr.y - p.y; }
    const len = Math.hypot(dx, dy);
    ptr.ok = ptr.sling ? len > 14 && dy < -4 || (ptr.sling && len > 14 && p.y > ptr.y - 6) : p.y < launch.y + 26;
    if (len < 14) return;
    G.aim = clamp(Math.atan2(dx, Math.max(1, -dy)), -1.4, 1.4);
  }
  cv.addEventListener('pointerdown', e => {
    Sound.unlock(); if (ptr || G.paused || !$('sheet').hidden) return;
    const p = at(e);
    if (G.state === 'fly') { const s = G.sticks[0]; if (s && s.age > .12) { G.sticks = []; endStick(s); } return; }
    if (G.state === 'pick') {
      if (performance.now() - G.pickAt < 260 || Math.abs(p.y - plateY()) > 54) return;
      const i = G.plate.findIndex(q => Math.abs(q.x - p.x) < slotW() / 2 && Math.abs(q.y - p.y) < 22); if (i >= 0) crack(G.plate[i].k); return;
    }
    if (G.state !== 'aim' && G.state !== 'boil') return;
    ptr = { id: e.pointerId, x: p.x, y: p.y, sling: p.y > launch.y + 6 }; G.held = true;
    try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    aimTo(p);
  });
  cv.addEventListener('pointermove', e => { if (ptr && e.pointerId === ptr.id) aimTo(at(e)); });
  const up = e => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const ok = ptr.ok && e.type === 'pointerup'; ptr = null; G.held = false;
    if (ok && G.state === 'aim' && !G.paused) shoot();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => {
    if (!live) return; if (e.key === 'Escape') return back(); if (!$('sheet').hidden || G.state === 'home') return;
    const l = e.key === 'ArrowLeft', r = e.key === 'ArrowRight';
    if (l || r) { if (G.state === 'hold') choose(r); else { G.aim = clamp(G.aim + (r ? .05 : -.05), -1.4, 1.4); if (G.state === 'aim') G.held = true; } e.preventDefault(); }
    if (e.key === ' ' && !root.activeElement) { e.preventDefault(); if (G.state === 'boil') G.held = true; else if (e.repeat) return; else if (G.state === 'aim') { G.held = false; shoot(); } else if (G.state === 'fly') { const s = G.sticks[0]; G.sticks = []; s && endStick(s); } }
  });

  /* ---------- 弹窗 ---------- */
  let sheetAt = 0;
  function sheet(html, wait = 200, cls = '') { const s = $('sheet'), again = !s.hidden, top = s.scrollTop; s.innerHTML = `<div class="card ${cls}${again ? ' still' : ''}">${html}</div>`; s.hidden = false; s.scrollTop = again ? top : 0; sheetAt = performance.now() + wait; }
  const closeSheet = () => { $('sheet').hidden = true; $('sheet').innerHTML = ''; };
  const toggles = () => [['fx', '音效和震动'], ['music', '音乐'], ['voice', '方言台词']].map(([k, n]) => `<div class="tog"><span>${n}</span><button data-snd="${k}" aria-pressed="${store.sound[k]}">${store.sound[k] ? '开' : '关'}</button></div>`).join('');
  function pause() {
    if (['home', 'over', 'ask'].includes(G.state) || G.paused) return;
    G.paused = true; G.held = false; ptr = null; Sound.music(false);
    sheet(`<h2>歇口气</h2><p>锅给你留着的</p>${toggles()}<button class="go" data-do="resume">接着串</button><div class="two"><button class="btn" data-do="again">重来</button><button class="btn" data-do="home">回首页</button></div>`);
  }
  function settings() { sheet(`<h2>声音</h2>${toggles()}<button class="btn" data-do="close">好了</button>`); }
  /* 闯关地图 */
  function map() {
    const have = starSum(), open = (S.quest || 0) + 1;
    sheet(`<h2>闯关</h2><p>${ic('star', have + ' / 120')}</p>
      <div class="chests">${Meta.CHESTS.map(([n, p], i) => `<button data-chest="${i}" class="${store.chest[i] ? 'got' : have >= n ? 'can' : ''}" ${have >= n && !store.chest[i] ? '' : 'disabled'}>${n} 星<small>${store.chest[i] ? '领过了' : prize(p)}</small></button>`).join('')}</div>
      ${Meta.CHAPTERS.map((c, j) => `<h3>${c}</h3><div class="lvs">${Meta.QUEST.slice(j * 10, j * 10 + 10).map(q => `<button data-lv="${q.id}" ${q.id > open ? 'disabled' : ''} class="${q.id === open ? 'now' : ''}">${q.id}<small>${q.id > open ? '' : [1, 2, 3].map(n => `<i class="${(store.stars[q.id] || 0) >= n ? 'on' : ''}"></i>`).join('')}</small></button>`).join('')}</div>`).join('')}
      <button class="btn" data-do="close">回首页</button>`, 0, 'left');
  }
  /* 奖励：签到和每日任务 */
  const canSign = () => store.sign.d !== today();
  const openTasks = () => Meta.tasksOf(today()).map(i => Meta.TASKS[i]);
  const anyPrize = () => { dayCheck(); return canSign() || openTasks().some(t => taskNow(t) >= t.n && !store.day.got[t.k]) || Meta.CHESTS.some(([n], i) => starSum() >= n && !store.chest[i]); };
  function rewards() {
    dayCheck(); const n = store.sign.n % 7, can = canSign(), done = can ? n : (n || 7);
    sheet(`<h2>领奖励</h2><div class="sign">${Meta.SIGN.map((p, i) => `<div class="${i < done ? 'got' : i === n && can ? 'now' : ''}"><small>第 ${i + 1} 天</small>${prize(p)}</div>`).join('')}</div>
      <button class="go" data-do="sign" ${can ? '' : 'disabled'}>${can ? '签到' : '今天签过了'}</button><p><small>漏签不清零，签满 7 天从头再来</small></p>
      <h3>今天的任务</h3>${openTasks().map(t => { const v = taskNow(t), g = store.day.got[t.k]; return `<div class="task"><span>${t.text}<em><u style="width:${v / t.n * 100}%"></u></em></span><button data-task="${t.k}" ${v >= t.n && !g ? '' : 'disabled'}>${g ? '领了' : v >= t.n ? '领 ' + t.coins : v + ' / ' + t.n}</button></div>`; }).join('')}
      <p>三个都领完，再送 ${ic('coin', 50)} 和一个随机道具</p>
      <button class="btn" data-do="close">好了</button>`, 0);
  }
  function achs() {
    const [need, name] = Meta.rank(achN()), nx = Meta.RANKS.find(r => r[0] > achN());
    sheet(`<h2>${name}</h2><p>成就 ${achN()} / ${Meta.ACH.length}${nx ? `，${nx[0]} 个升“${nx[1]}”` : ''}</p>${[1, 2, 3, 4, 0].map(t => `<h3>${t ? Meta.TIER[t] + `　每个 ${Meta.PAY[t]} 铜钱` : '隐藏成就'}</h3>` + Meta.ACH.filter(a => t ? a.t === t && !a.h : a.h).map(a => {
      const ok = store.ach[a.id], v = Math.min(a.n, a.v(S));
      return `<div class="ach ${ok ? 'ok' : ''}"><img alt="" src="${Art.uri(ok ? 'cup' : 'lock')}"><span><b>${a.h && !ok ? '？？？' : a.name}</b><small>${a.h && !ok ? '自己碰运气' : a.desc}</small></span>${ok || a.h ? '' : `<em>${v} / ${a.n}</em>`}</div>`;
    }).join('')).join('')}<button class="btn" data-do="close">好了</button>`, 0, 'left');
  }
  function rules() {
    const row = (a, n = 0) => `<div class="eg">${Array.from({ length: 12 }, (_, i) => `<span class="${i >= 10 && i < 10 + n ? 'new' : ''}">${a[i] ? `<img alt="${nameOf(a[i])}" src="${Art.uri(a[i])}">` : ''}</span>`).join('')}</div>`;
    const Q = ['beef', 'chili', 'beef', 'ball', 'chili', 'corn'], P = [...Q, 'shrimp', 'shrimp', 'potato', 'potato'];
    sheet(`<h2>咋个耍</h2><div class="left">
      <h3>串</h3><p>按住锅瞄准，松手发射。碰到锅壁会反弹，最多两次。一签最多串 5 个，飞的时候点一下屏幕就提前收签。</p>
      <h3>放</h3><p>串到的食物按顺序放进餐盘，连着 3 个一样就消，上排末尾和下排开头也算挨着。12 格塞满就输了。比如这时串回一只虾、一片土豆：</p>
      ${row(P)}<p>正着放，满了，输：</p>${row([...P, 'shrimp', 'potato'], 2)}<p>倒着放，土豆先消，虾跟着消，一下空出一半：</p>${row(Q)}
      <h3>红油沸腾</h3><p>消除会攒红油，满了就沸腾 10 秒：按住连着射，串到就得分，分数乘 5，餐盘也会一起冲干净。</p>
      <h3>八种玩法</h3><p>闯关：消够要求的食材就过关，剩的签越多星越多。老板点菜：串到客人要的会直接端走，其余进餐盘，气跑 3 个客人就收摊。弹弹锅：锅里有卤蛋，最多弹 7 次，弹得越多，串到的分越高。福袋锅：满锅福袋。每日一锅：每天换花样。</p>
      <h3>道具</h3><div class="sp">${Object.entries(Meta.TOOLS).map(([k, s]) => `<img alt="" src="${Art.uri(k)}"><div><b>${s.name}</b>${s.desc}</div>`).join('')}</div><p>一局最多用 ${Meta.TOOL_MAX} 个，签到、任务送，商店也有。</p>
      <h3>特殊食材</h3><div class="sp">${Object.entries(Core.SPECIALS).map(([k, s]) => `<img alt="" src="${Art.uri(k)}"><div><b>${s.name}</b>${s.desc}</div>`).join('')}</div>
      <h3>福袋里有啥子</h3><p>40% 清空餐盘，25% 一颗金蒜，20% 后面 3 签得分翻倍，10% 餐盘多一格（本局有效，最多 14 格），5% 塞进来两个食材。</p></div>
      <button class="btn" data-do="close">晓得了</button>`);
  }
  const thumb = (t, s) => t === 'pot' ? `<svg viewBox="0 0 60 40"><rect x="6" y="3" width="48" height="34" rx="16" fill="${s.c[0]}" stroke="#3a363d" stroke-width="5"/>${s.c2 ? `<path d="M30 5q14 8 0 15t0 15h8q14 0 14-15T38 5z" fill="${s.c2[0]}"/>` : ''}<circle cx="20" cy="16" r="4" fill="${s.oil}"/><circle cx="26" cy="27" r="3" fill="${s.oil}"/></svg>`
    : t === 'stick' ? `<svg viewBox="0 0 60 40"><path d="M6 33L50 9" stroke="${Art.INK}" stroke-width="10" stroke-linecap="round"/><path d="M6 33L50 9" stroke="${s.c[1]}" stroke-width="5.5" stroke-linecap="round"/><path d="M6 33l9-5" stroke="${s.tail}" stroke-width="5.5" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 60 40"><rect x="3" y="9" width="54" height="23" rx="10" fill="${s.c[1]}" stroke="${Art.INK}" stroke-width="2.5"/><rect x="7" y="12.5" width="46" height="16" rx="7" fill="${s.c[0]}"/><g fill="${s.slot}"><rect x="11" y="15" width="11" height="11" rx="3"/><rect x="24.500" y="15" width="11" height="11" rx="3"/><rect x="38" y="15" width="11" height="11" rx="3"/></g></svg>`;
  function shop(msg) {
    const keep = $('sheet').scrollTop;
    sheet(`<h2>商店</h2><p>${msg || `有 ${store.coins} 文铜钱，得分越高挣得越多`}</p><h3>道具</h3><div class="grid">${Object.entries(Meta.TOOLS).map(([k, t]) => `<button data-buy="${k}"><img class="ti" alt="" src="${Art.uri(k)}">${t.name} ×${store.tools[k]}<small>${t.price} 铜钱</small></button>`).join('')}</div>${[['pot', '锅底'], ['stick', '竹签'], ['plate', '餐具']].map(([t, n]) => `<h3>${n}</h3><div class="grid">${Object.entries(Art.SKINS[t]).map(([id, s]) => {
      const own = s.price === 0 || store.own[t + id], use = store.use[t] === id;
      return `<button class="${use ? 'use' : ''}" data-skin="${t},${id}">${thumb(t, s)}${s.name}<small>${use ? '正在用' : own ? '换上' : s.need || s.price + ' 铜钱'}</small></button>`;
    }).join('')}</div>`).join('')}<button class="btn" data-do="close">好了</button>`, 0, 'shop');
    $('sheet').scrollTop = keep;
  }
  $('sheet').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || performance.now() < sheetAt) return;
    Sound.unlock(); Sound.fx('tap');
    if (b.dataset.snd) {
      const k = b.dataset.snd; store.sound[k] = Sound.on[k] = !store.sound[k]; if (k !== 'voice') host.setSound(k, store.sound[k]); save(); b.textContent = store.sound[k] ? '开' : '关'; b.setAttribute('aria-pressed', store.sound[k]);
      if (k === 'voice' && store.sound[k]) Sound.voice('three'); return;
    }
    if (b.dataset.skin) {
      const [t, id] = b.dataset.skin.split(','), s = Art.SKINS[t][id];
      if (s.need && !store.own[t + id]) return shop(s.need + '就送');
      if (s.price && !store.own[t + id]) {
        if (store.coins < s.price) return shop(`还差 ${s.price - store.coins} 文铜钱，再串几把`);
        store.coins -= s.price; store.own[t + id] = 1; dirty = 1; Sound.fx('buy');
      }
      store.use[t] = id; save(); paintPot(); return shop();
    }
    if (b.dataset.buy) { const k = b.dataset.buy, t = Meta.TOOLS[k]; if (store.coins < t.price) return shop(`还差 ${t.price - store.coins} 文铜钱，再串几把`); store.coins -= t.price; store.tools[k]++; Sound.fx('buy'); save(); return shop(); }
    if (b.dataset.chest) { const i = +b.dataset.chest; if (store.chest[i]) return; store.chest[i] = 1; give(Meta.CHESTS[i][1]); Sound.fx('win'); dirty = 1; return map(); }
    if (b.dataset.lv) { closeSheet(); return start('quest', +b.dataset.lv); }
    if (b.dataset.task) {
      const t = openTasks().find(q => q.k === b.dataset.task); if (!t || store.day.got[t.k] || taskNow(t) < t.n) return rewards();
      store.day.got[t.k] = 1; earn(t.coins); st('tasks'); Sound.fx('buy');
      if (openTasks().every(q => store.day.got[q.k])) { const k = pick(Object.keys(Meta.TOOLS)); give({ coins: 50, [k]: 1 }); toast(`<span>今天的活路干完了！<small>+50 铜钱，送你一个${Meta.TOOLS[k].name}</small></span>`); }
      save(); return rewards();
    }
    const d = b.dataset.do;
    if (d === 'sign') { if (canSign()) { give(Meta.SIGN[store.sign.n % 7]); store.sign = { n: store.sign.n + 1, d: today() }; st('signs'); Sound.fx('win'); save(); } return rewards(); }
    closeSheet();
    if (d === 'save') return rescue(); if (d === 'dead') { G.state = 'over'; return over(true); }
    if (d === 'next') return start('quest', G.lv + 1); if (d === 'map') { goHome(); return map(); } if (d === 'ach') { goHome(); return achs(); }
    if (d === 'again') start(G.mode, G.lv); if (d === 'home') goHome();
    if (d === 'resume') { G.paused = false; Sound.music(true); }
    if (d === 'close') renderHome();
  });

  /* ---------- 首页 ---------- */
  function renderHome() {
    const q = Math.min(Meta.QUEST.length, (S.quest || 0) + 1), tw = Meta.twistOf(today()), paid = store.daily.d === today() && store.daily.paid;
    const card = (id, n, d, r, c = '') => `<button data-mode="${id}" class="${c}"><span><b>${n}</b><small>${d}</small></span>${r ? `<em>${r}</em>` : ''}</button>`;
    $('modes').innerHTML = card('quest', '闯关', `第 ${q} 关　${Meta.CHAPTERS[(q - 1) / 10 | 0]}`, ic('star', starSum()), 'wide red')
      + ['relax', 'endless', 'rage', 'order', 'pinball', 'luck'].map(id => card(id, Core.MODES[id].name, store.best[id] ? '最高 ' + store.best[id] : ({ relax: '10 签，慢慢串', endless: '塞满才算完', rage: '限时 180 秒', order: '莫让客人等', pinball: '弹得多，分就高', luck: '赌的就是手气' })[id], '')).join('')
      + card('daily', '每日一锅', tw.name + '：' + tw.desc, paid ? '最高 ' + store.daily.best : ic('coin', '+50'), 'wide dark');
    $('who').innerHTML = `<button id="bBack">回消消乐</button><b>${Meta.rank(achN())[1]}</b>${ic('coin', store.coins)}`;
    $('bGift').classList.toggle('dot', anyPrize());
  }
  const ch = [['串', 62, -7], ['个', 148, 5], ['锤', 236, -4], ['子', 320, 7]];
  $('logo').innerHTML = `<g stroke-linejoin="round" stroke-linecap="round"><path d="M10 92L372 62" stroke="${Art.INK}" stroke-width="17"/><path d="M10 92L366 62.500" stroke="#f6dc9a" stroke-width="9"/><path d="M10 92l26-2" stroke="#e02a14" stroke-width="9"/></g>` +
    ch.map(([c, x, r]) => `<g transform="translate(${x} ${84 - x * .07}) rotate(${r})"><text text-anchor="middle" dy="34" font-family="CHY" font-size="98" fill="#fff" stroke="${Art.INK}" stroke-width="18" stroke-linejoin="round" paint-order="stroke">${c}</text><text text-anchor="middle" dy="34" font-family="CHY" font-size="98" fill="#e02a14" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${c}</text></g>`).join('');
  $('modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.unlock(); Sound.fx('tap'); b.dataset.mode === 'quest' ? map() : start(b.dataset.mode); } });
  $('tools').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.unlock(); useTool(b.dataset.tool); } });
  const tap = (id, fn) => $(id).addEventListener('click', () => { Sound.unlock(); Sound.fx('tap'); fn(); });
  tap('bShop', () => shop()); tap('bGift', rewards); tap('bAch', achs); tap('bRule', rules); tap('bSet', settings); tap('bPause', pause);
  $('bFwd').addEventListener('click', () => choose(false)); $('bRev').addEventListener('click', () => choose(true));

  document.addEventListener('visibilitychange', () => { if (live && document.hidden) { pause(); Sound.quiet(); } });
  root.addEventListener('contextmenu', e => e.preventDefault());
  $('who').addEventListener('click', e => { if (e.target.closest('button')) { Sound.fx('tap'); leave(); } });
  addEventListener('resize', () => { if (!live) return; const o = { ...pot }; layout(); for (const f of G.foods) { f.x = pot.x + (f.x - o.x) * pot.hw / o.hw; f.y = pot.y + (f.y - o.y) * pot.hh / o.hh; } });

  let lastT = 0, live = false;
  function frame(t) {
    if (!live) return;
    const dt = Math.min(.034, (t - lastT) / 1000 || 0); lastT = t;
    if (!G.paused && !Bot.on) update(dt);
    render(); requestAnimationFrame(frame);
  }
  window.CHUAN = { S, lose, useTool, checkAch, goalDone, wants, G, Bot, update, shoot, place, crack, start, goHome, boil, openBag, pot, launch, store, render };   // 自动测试用
  /* ---------- 进来、出去 ---------- */
  function enter() {
    live = true; syncSound(); el.hidden = false; closeSheet(); goHome(); Sound.unlock();
    Promise.all([loaded, ...['40px CHY', '40px CSM'].map(f => document.fonts ? document.fonts.load(f, '串').catch(() => { }) : 0)]).then(() => { if (!live) return; layout(); lastT = performance.now(); requestAnimationFrame(frame); });
  }
  function leave() { live = false; ptr = null; toasts.length = 0; save(); closeSheet(); Sound.hot = false; Sound.quiet(); el.hidden = true; host.leave(); }
  /* 手机返回键：弹窗先关弹窗，玩着先暂停，在首页就回消消乐 */
  function back() {
    if (!$('sheet').hidden) { const q = ['resume', 'close', 'dead', 'home'].map(d => $('sheet').querySelector(`[data-do=${d}]`)).find(Boolean); return q && q.click(); }
    G.state === 'home' ? leave() : pause();
  }
  return { enter, leave, back, pic: k => Art.uri(k), get on() { return live; }, get musicOn() { return live && !G.paused && Sound.playing; } };
} };
