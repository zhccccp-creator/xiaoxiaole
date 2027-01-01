/* 串个锤子 · 规则和数值。这里不碰画面，可以直接在 node 里测。 */
(function (root) {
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
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);
