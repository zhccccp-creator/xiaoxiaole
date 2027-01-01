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
  const REVIVE = 30;          // 抢救一次多少金币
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
    A('w1', 2, '换身皮', '拥有 5 款行头', 'skins', 5), A('w2', 3, '全套行头', '拥有 15 款行头', 'skins', 15), A('co', 2, '小金库', '累计挣 3000 金币', 'earned', 3000),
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
