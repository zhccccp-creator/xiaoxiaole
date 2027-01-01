/* 奖励与成就的数据。加成就只改 LIST：
   [编号, 名字, 说明, 等级 0-4, 图标, 进度函数(s 统计) , 目标]；编号上线后别改，存档靠它认 */
const Meta = (() => {
  const TIERS = [{ n: '铜牌', c: '#c9793f', coin: 20 }, { n: '银牌', c: '#9fb0bd', coin: 60 }, { n: '金牌', c: '#f2b51f', coin: 150 }, { n: '钻石', c: '#35b6e6', coin: 400 }, { n: '传说', c: '#e2341d', coin: 1000 }];
  const N = (o, k) => (o && o[k]) || 0, sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const FOOD = [0, 1, 2, 3, 4, 5, 6, 7], ANI = FOOD.map(i => i + 8), TOOLS = ['row', 'col', 'cross', 'wind', 'snake', 'bomb', 'roll', 'scoop', 'face', 'hot'];
  const kinds = (s, ks, v) => ks.filter(k => N(s.eat, k) >= v).length;
  const LIST = [
    // 铜牌：玩一两局就有
    ['tile1', '开张大吉', '累计消掉 100 张牌', 0, 0, s => s.tiles, 100], ['chain3', '有点巴适', '打出 3 连消', 0, 'row', s => s.chain, 3], ['order1', '头一单', '完成 1 张点单', 0, 7, s => s.order, 1],
    ['made1', '手艺初成', '合成 1 张特效牌', 0, 'cross', s => s.made, 1], ['tool1', '抄家伙', '用 1 次道具', 0, 'bomb', s => s.tool, 1], ['timed1', '三分钟热度', '打完 1 局限时', 0, 2, s => s.timed, 1],
    ['lt1', '微微出汗', '限时冲到简单', 0, 'hot', s => s.lvT, 1], ['le1', '出门逛逛', '无尽冲到简单', 0, 1, s => s.lvE, 1], ['jar1', '开坛', '打碎 1 个泡菜坛', 0, 'jar', s => s.jar, 1], ['sign1', '来都来了', '签到 1 次', 0, 3, s => s.sign, 1], ['buy1', '小本买卖', '在小卖部买 1 样东西', 0, 5, s => s.buy, 1],
    ['shard1','捡到宝了','掉出 1 片碎片',0,'shard',s=>s.shards,1],
    ['order5','跑腿的','完成 5 张点单',0,7,s=>s.order,5],
    ['made10','越做越顺','合成 10 张特效牌',0,'snake',s=>s.made,10],
    ['tool10','顺手得很','用 10 次道具',0,'scoop',s=>s.tool,10],
    ['hot1','多放辣椒','用 1 次雄起',0,'hot',s=>N(s.f,'hot'),1],
    // 银牌：认真玩一两天
    ['tile2', '嘴巴不停', '累计消掉 2,000 张牌', 1, 1, s => s.tiles, 2000], ['chain5', '要得要得', '打出 5 连消', 1, 'col', s => s.chain, 5], ['big30', '一口三十', '一步消掉 30 张牌', 1, 'snake', s => s.big, 30], ['order20', '熟练跑堂', '完成 20 张点单', 1, 7, s => s.order, 20],
    ['toolall', '十八般武艺', '十种道具效果都放过一次', 1, 'face', s => TOOLS.filter(k => N(s.f, k)).length, 10], ['lt3', '辣出感觉', '限时冲到高难度', 1, 'hot', s => s.lvT, 3], ['t15', '一万五', '限时一局拿 15,000 分', 1, 2, s => s.best, 15000], ['le2', '百万富翁', '无尽拿到 100 万分', 1, 4, s => s.top, 1e6],
    ['trip', '环游四川', '无尽里走完 5 处风景', 1, 9, s => s.trip, 5], ['jar30', '泡菜师傅', '打碎 30 个泡菜坛', 1, 'jar', s => s.jar, 30], ['food16', '开胃菜', '8 种美食各消 30 张', 1, 0, s => kinds(s, FOOD, 30), 8], ['ani16', '动物之友', '8 种动物各消 30 张', 1, 13, s => kinds(s, ANI, 30), 8], ['sign3', '回头客', '累计签到 3 天', 1, 3, s => s.sign, 3], ['skin1', '换身行头', '拥有 2 套牌面', 1, 12, s => s.skins, 2],
    ['shard10','碎片收藏家','累计掉出 5 片碎片',1,'shard',s=>s.shards,5],
    ['craft1','第一笔进账','用碎片换 1 次钱',1,'gift',s=>s.craft,1],
    ['timed10','十局老手','打完 10 局限时',1,2,s=>s.timed,10],
    ['fox300','藏狐饲养员','累计消掉 300 张藏狐',1,14,s=>N(s.eat,14),300],
    ['lt4','辣得冒汗','限时冲到超高难度',1,'col',s=>s.lvT,4],
    ['coin2k','荷包鼓起来','累计赚到 2,000 文',1,'coin',s=>s.earned,2000],
    ['cross30','变脸学徒','放出 30 次莫挨老子',1,'cross',s=>N(s.f,'cross'),30],
    // 金牌：要花工夫，也要点本事
    ['tile3', '万张牌', '累计消掉 10,000 张牌', 2, 6, s => s.tiles, 10000], ['chain6', '雄起', '打出 6 连消', 2, 'cross', s => s.chain, 6], ['big60', '风卷残云', '一步消掉 60 张牌', 2, 'wind', s => s.big, 60], ['order100', '金牌堂倌', '完成 100 张点单', 2, 7, s => s.order, 100], ['wind50', '龙卷风制造者', '放出 30 次飞起吃人', 2, 'wind', s => N(s.f, 'wind'), 30],
    ['snake100', '养蛇人', '放出 100 次梭边边', 2, 'snake', s => N(s.f, 'snake'), 100], ['lt5', '踏进噩梦', '限时冲到噩梦', 2, 'hot', s => s.lvT, 5], ['le5', '亿点点', '无尽拿到 1 亿分', 2, 4, s => s.top, 1e8], ['panda', '熊猫饲养员', '累计消掉 1,000 张大熊猫', 2, 9, s => N(s.eat, 9), 1000], ['hotpot', '火锅自由', '累计消掉 1,000 张鸳鸯火锅', 2, 0, s => N(s.eat, 0), 1000], ['timed30', '打卡上班', '打完 30 局限时', 2, 2, s => s.timed, 30], ['sign7', '一周常客', '累计签到 7 天', 2, 3, s => s.sign, 7],
    ['shard50','满地捡宝','累计掉出 20 片碎片',2,'shard',s=>s.shards,20],
    ['t50','五万分','限时一局拿 50,000 分',2,'hot',s=>s.best,50000],
    ['coin10k','万文户','累计赚到 10,000 文',2,'coin',s=>s.earned,10000],
    ['bomb50','麻椒专家','放出 50 次蜀道山',2,'bomb',s=>N(s.f,'bomb'),50],
    ['scoop50','捞捞捞','放出 50 次七上八下',2,'scoop',s=>N(s.f,'scoop'),50],
    ['roll50','滚滚大队','放出 50 次爬远点',2,'roll',s=>N(s.f,'roll'),50],
    ['rabbit','啃兔头的人','累计消掉 1,000 张麻辣兔头',2,6,s=>N(s.eat,6),1000],
    ['tool300','道具行家','用 300 次道具',2,'face',s=>s.tool,300],
    // 钻石：长期目标，或者要打出高光时刻
    ['tile4', '五万张牌', '累计消掉 50,000 张牌', 3, 10, s => s.tiles, 50000], ['chain8', '凶得很', '打出 8 连消', 3, 'col', s => s.chain, 8], ['big80', '寸草不生', '一步消掉 80 张牌', 3, 'bomb', s => s.big, 80], ['order500', '酒楼掌柜', '完成 500 张点单', 3, 7, s => s.order, 500], ['t70', '七万分', '限时一局拿 70,000 分', 3, 2, s => s.best, 70000], ['clean', '赤手空拳', '限时不用道具栏，拿 25,000 分', 3, 'row', s => s.clean, 25000],
    ['le10', '十亿俱乐部', '无尽拿到 10 亿分', 3, 4, s => s.top, 1e9], ['every', '川味图鉴', '16 种牌各消 1,000 张', 3, 8, s => kinds(s, [...FOOD, ...ANI], 1000), 16], ['jar500', '坛坛罐罐', '打碎 2,000 个泡菜坛', 3, 'jar', s => s.jar, 2000], ['sign30', '老茶客', '累计签到 30 天', 3, 3, s => s.sign, 30], ['skinall', '百变行头', '集齐 10 套牌面', 3, 12, s => s.skins, 10],
    ['shard200','碎片大户','累计掉出 60 片碎片',3,'shard',s=>s.shards,60],
    ['craft4','碎银几两','累计用碎片换 20 元',3,'gift',s=>s.cash,20],
    ['timed100','百局不倦','打完 100 局限时',3,2,s=>s.timed,100],
    ['wind150','风暴之眼','放出 150 次飞起吃人',3,'wind',s=>N(s.f,'wind'),150],
    ['made1500','手艺大师','合成 1,500 张特效牌',3,'cross',s=>s.made,1500],
    ['coin50k','五万文掌柜','累计赚到 50,000 文',3,'coin',s=>s.earned,50000],
    // 传说：极难
    ['tile5', '二十万张牌', '累计消掉 200,000 张牌', 4, 15, s => s.tiles, 200000], ['chain9', '硬是要得', '打出 9 连消', 4, 'cross', s => s.chain, 9], ['big100', '一桌不剩', '一步消掉 100 张牌', 4, 'wind', s => s.big, 100], ['t120', '限时宗师', '限时一局拿 100,000 分', 4, 'hot', s => s.best, 100000], ['fast', '噩梦早到', '限时还剩 60 秒就冲进噩梦', 4, 2, s => s.early, 60], ['le100', '百亿传说', '无尽拿到 100 亿分', 4, 4, s => s.top, 1e10], ['sign100', '百日之约', '累计签到 100 天', 4, 3, s => s.sign, 100],
    ['shard500','碎片之王','累计掉出 150 片碎片',4,'shard',s=>s.shards,150],
    ['craft8','腰缠万贯','累计用碎片换 50 元',4,'gift',s=>s.cash,50],
    ['order2000','天府总店','完成 2,000 张点单',4,7,s=>s.order,2000],
    ['timed500','五百局','打完 500 局限时',4,2,s=>s.timed,500],
    ['all', '川味之魂', '拿下其他所有公开成就', 4, 9, (s, got) => LIST.filter(a => !a[7] && a[0] !== 'all' && got[a[0]]).length, 0],
    // 隐藏：拿到之前只显示等级，第 8 项 true
    ['h_slip', '手滑了', '累计 15 次换了牌却没消掉', 0, 5, s => s.slip, 15, true], ['h_night', '深夜食堂', '凌晨 0 点到 4 点还在消', 0, 1, s => s.night, 1, true], ['h_fox', '藏狐的凝视', '连续点同一张藏狐 10 次', 0, 14, s => s.fox, 10, true],
    ['h_idle', '躺平大师', '无尽模式里 3 分钟没动', 1, 13, s => s.idle, 1, true], ['h_mild', '不吃辣', '限时打完还不到 1,000 分', 1, 4, s => s.mild, 1, true], ['h_666', '六六六', '分数里出现 666', 1, 'cross', s => s.n666, 1, true], ['h_row', '氪金手感', '连着用 5 个道具，中间不换牌', 1, 'scoop', s => s.spree, 5, true], ['h_dead', '山重水复', '限时一局里没得走、洗牌 3 次', 2, 'face', s => s.shuf, 3, true],
    ['h_panda', '国宝开会', '一步消掉 20 张大熊猫', 2, 9, s => s.pandas, 20, true], ['h_twin', '双龙出川', '两张飞起吃人对撞', 2, 'wind', s => s.twin, 1, true], ['h_jars', '坛子开会', '棋盘上同时有 8 个泡菜坛', 2, 'jar', s => s.jars, 8, true],
    ['h_full', '囤货大王', '十种道具同时囤满 9 个', 3, 'snake', s => s.full, 1, true], ['h_late', '踩点进门', '限时最后 5 秒才冲进噩梦', 3, 2, s => s.late, 1, true], ['h_gift', '心意收到', '打开 10 亿分的礼物', 3, 'gift', s => s.gift, 1, true], ['h_888', '发发发发', '分数里出现 8888', 4, 'hot', s => s.n888, 1, true],
    ['h_early','早起赶场','早上 5 点到 7 点在消',0,3,s=>s.dawn,1,true],
    ['h_look','看了又看','打开成就页 20 次',0,12,s=>s.look,20,true],
    ['h_520','五二零','5 月 20 日这天来玩',1,'gift',s=>s.d520,1,true],
    ['h_broke','花个精光','买完东西，铜钱剩不到 10 文',1,'coin',s=>s.broke,1,true],
    ['h_pshard','熊猫送宝','从大熊猫牌里掉出碎片',2,9,s=>s.pshard,1,true],
    ['h_table','满桌惊喜','棋盘上同时有 6 张特效牌',2,'snake',s=>s.spec,6,true],
    ['h_two','五子登科','一局里掉出 5 片碎片',3,'shard',s=>s.lootMax,5,true]
  ];
  const visible = LIST.filter(a => !a[7]); LIST.find(a => a[0] === 'all')[6] = visible.length - 1;
  const SKINS = [
    { id: 'jade', n: '翡翠麻将', face: '#fffaf0', side: '#e2d2a8', back: '#0c7a52', felt: ['#0b5c40', '#0a5239'], frame: ['#b3271a', '#6e0d06'] },
    { id: 'qing', n: '青花瓷', cost: 800, face: '#ffffff', side: '#c5d9ee', back: '#2457a8', felt: ['#1b4c93', '#174282'], frame: ['#f4f8fc', '#a9bfd8'] },
    { id: 'bam', n: '竹编茶桌', cost: 1500, face: '#fff6d6', side: '#d6bb77', back: '#7d5d20', felt: ['#a47a3a', '#987033'], frame: ['#5c4018', '#352408'] },
    { id: 'neon', n: '夜市灯火', cost: 3000, face: '#fff4fb', side: '#f0a7d0', back: '#7a2bb5', felt: ['#2d174d', '#271343'], frame: ['#ff5a36', '#a32a12'] },
    // fx：gleam 一道光扫过，rainbow 彩虹光扫过，rgb 每张牌边缘灯光流动
    { id: 'silver', n: '纯银', cost: 2000, fx: 'gleam', face: ['#ffffff', '#c3ccd6', '#f8fbff', '#9eabb9', '#eef3f8'], side: ['#dfe6ee', '#8291a1', '#c9d3dd'], back: ['#93a1b0', '#566473'], felt: ['#3d4a59', '#364250'], frame: ['#d9e1e9', '#7f8d9c'] },
    { id: 'puregold', n: '纯金', cost: 5000, fx: 'gleam', face: ['#fff6c2', '#f2b61d', '#ffeb93', '#d08d08', '#ffdf6b'], side: ['#f4c338', '#a76a04', '#e5ab1f'], back: ['#b87a08', '#6e4200'], felt: ['#40250a', '#382008'], frame: ['#ffd04a', '#a86f08'] },
    { id: 'holo', n: '炫彩', cost: 8000, fx: 'rainbow', face: ['#ff8fc7', '#ffd27a', '#a5f59a', '#7ce4ff', '#b79bff', '#ff8fc7'], side: ['#d94f97', '#e09a2c', '#3fb3c9', '#7c5be0'], back: ['#a1307a', '#4a3bb8', '#1d8aa8'], felt: ['#3a2a78', '#33246b'], frame: ['#ff9ad0', '#8a4fd8'] },
    { id: 'rgb', n: 'RGB 灯效', cost: 12000, fx: 'rgb', face: '#22222c', side: '#121218', back: '#060609', felt: ['#0d0d13', '#13131b'], frame: ['#1b1b24', '#050507'] },
    { id: 'panda', n: '黑白熊猫', need: 20, face: '#ffffff', side: '#c8c8c8', back: '#1f1f22', felt: ['#454a47', '#3d423f'], frame: ['#f6f6f2', '#b4b4ae'] },
    { id: 'gold', n: '满堂金', need: 45, face: '#fff3c4', side: '#e3aa28', back: '#9a6206', felt: ['#7f140b', '#721008'], frame: ['#f3bd35', '#a8770f'] }
  ];
  const PRICE = { row: 60, col: 60, cross: 90, wind: 240, snake: 150, bomb: 120, roll: 120, scoop: 120, face: 120, hot: 100 };
  /* 签到七天一轮，累计计数，断了不清零 */
  const SIGN = [{ coin: 50 }, { tool: 'bomb', q: 1 }, { coin: 100 }, { tool: 'scoop', q: 2 }, { coin: 150 }, { tool: 'face', q: 2 }, { coin: 1000, tool: 'wind', q: 5, shard: 1 }];
  const COIN = { order: 10, level: 30, station: 40, per: 500, cap: 200 }; // 每张点单、每升一级、每到一站；限时按 500 分 1 文，最多 200
  /* 碎片：每消一张牌按 rate 掉一片，一片换一元；cash 是可选的金额；old 是以前礼物用的片数，只用来退旧券 */
  const SHARD = { rate: 1 / 1999, cash: [5, 10, 20, 50, 100, 500, 1000], old: { cream: 10, scarf: 10, dress: 20, shoes: 20, makeup: 20, bag: 100, necklace: 100, bangle: 100 } };
  const value = (a, s, got) => +(a[5](s, got) || 0);
  return { TIERS, LIST, SKINS, PRICE, SIGN, COIN, SHARD, value };
})();
if (typeof module !== 'undefined') module.exports = Meta;
