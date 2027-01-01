/* 六种新玩法。每种是一个对象，game.js 在固定的时机调用这些函数：
   setup 开局、cell 每消一张、gain 每次得分、made 每合成一张特效牌、after 每步收尾、tick 计时、over 是否结束、hud / cards 界面
   局内状态全放在 G.x（纯数据，能存档） */
const Modes = (() => {
  const R = 8, C = 7;
  /* 闯关 60 关：目标由关号推出来，步数是机器人每关跑几百遍定的 */
  const MOVES = [13, 13, 11, 13, 15, 16, 24, 20, 22, 17, 24, 20, 29, 22, 24, 20, 27, 23, 47, 31, 40, 26, 45, 31, 54, 30, 44, 28, 49, 29,
    28, 22, 23, 19, 27, 23, 29, 24, 24, 20, 27, 25, 27, 36, 38, 26, 40, 34, 39, 35, 40, 30, 42, 37, 39, 36, 44, 28, 41, 34];
  function level(i) {
    const f = 1 + i / 12, eat = (k, m = 1) => ({ t: 'eat', k, n: Math.round(14 * f * m), p: 0 }), kinds = i < 6 ? 5 : i < 18 ? 6 : 7, fogN = 12 + Math.floor(i * .9), jarN = 6 + Math.floor(i / 3);
    const goals = [() => [eat(0), eat(1)], () => [{ t: 'fog', n: fogN, p: 0 }], () => [{ t: 'make', n: 3 + Math.floor(i / 6), p: 0 }, eat(0, .8)], () => [{ t: 'jar', n: jarN, p: 0 }], () => [eat(0, .8), eat(1, .8), eat(2, .8)], () => [{ t: 'fog', n: Math.round(fogN * .7), p: 0 }, { t: 'jar', n: Math.round(jarN * .7), p: 0 }]][i % 6]();
    if (i >= 30) { // 后 30 关：加上护送宝宝，目标混着来
      const j = i - 30, e2 = k => ({ t: 'eat', k, n: 22 + Math.floor(j / 3), p: 0 }), z = (t, n) => ({ t, n: Math.floor(n), p: 0 });
      return { kinds: j % 3 === 0 ? 5 : j < 12 ? 6 : 7, moves: MOVES[i] || 30, goals: [() => [z('cub', 2 + j / 15)], () => [z('fog', 18 + j / 3), e2(0)], () => [z('make', 5 + j / 8), z('jar', 8 + j / 6)], () => [z('cub', 1 + j / 15), z('fog', 16 + j / 4)], () => [e2(0), e2(1), e2(2)], () => [z('fog', 20 + j / 4), z('jar', 9 + j / 6), z('make', 3)]][j % 6]() };
    }
    return { kinds, goals, moves: MOVES[i] || 30 };
  }
  const rng = x => () => { x.seed = (x.seed + 0x6D2B79F5) | 0; let t = Math.imul(x.seed ^ x.seed >>> 15, 1 | x.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 摆雾气：从中间往外；摆坛子：随机撒在下半边 */
  const fogOf = n => { const a = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) a.push([Math.abs(r - 3.6) * 1.05 + Math.abs(c - 3), r * C + c]); const on = a.sort((x, y) => x[0] - y[0]).slice(0, n).map(q => q[1]); return Array.from({ length: R * C }, (_, i) => on.includes(i) ? 1 : 0); };
  function putJars(g, n, r = Math.random) { const a = []; for (let y = 3; y < R; y++) for (let x = 0; x < C; x++) if ((x + y) % 2) a.push([y, x]); mix(a, r).slice(0, n).forEach(([y, x]) => g[y][x] = { k: -2, s: null }); }

  function create(A) { // A：game.js 给的接口
    const { Core, Art, Meta, CONFIG, store, rnd, fmt, TOOLS } = A, G = () => A.G, X = () => A.G.x, kit = o => ({ ...o }), pic = k => Art.pieces[k].uri;
    const card = (img, text, p, cls = '') => `<div class="order one ${cls}"><img src="${img}" alt=""><div>${text}${p === null ? '' : `<div class="pg"><i style="width:${Math.max(0, Math.min(1, p)) * 100}%"></i></div>`}</div></div>`;
    const hearts = n => '<span class="hp">' + [0, 1, 2].map(i => `<img class="${i < n ? '' : 'off'}" src="${Art.heart}" alt="">`).join('') + '</span>', gift = (n = 1) => { const k = rnd(TOOLS.filter(t => t !== 'hot')); G().inv[k] = Math.min(9, G().inv[k] + n); A.paintProps(); return Art.specials[k].n; };
    const goalText = q => ({ eat: () => Art.pieces[q.k].n, fog: () => '擦掉雾气', jar: () => '打碎坛子', cub: () => '送宝宝回家', make: () => '合成特效牌' })[q.t](), goalPic = q => q.t === 'eat' ? pic(q.k) : q.t === 'jar' ? Art.jar.uri : q.t === 'cub' ? Art.cub.uri : q.t === 'fog' ? Art.fog : Art.specials.cross.uri;
    const hitGoal = (t, k) => { let d = false; for (const q of X().goals || []) if (q.t === t && (t !== 'eat' || q.k === k) && q.p < q.n) { q.p++; d = true; } if (d) A.paintOrders(); };
    const fogHit = (r, c) => { const x = X(), i = r * C + c; if (x.fog && x.fog[i]) { x.fog[i] = 0; return true; } return false; };
    /* 落到底的宝宝回家；补一只新的到最上面 */
    const homeCubs = async on => { for (; ;) { const g = G().g, out = []; for (let c = 0; c < C; c++) if (g[R - 1][c].k === -3) out.push(c); if (!out.length) return; for (const c of out) A.word(on(), c, R - 1.6); A.snd.order(); await A.leave(out.map(c => [R - 1, c])); A.paintHud(); await A.fall(); await A.settle(); } };
    const addCub = async () => { const g = G().g, free = [...Array(C).keys()].filter(c => g[0][c].k >= 0 && !g.some(q => q[c].k === -3)); if (free.length) await A.morph([[0, rnd(free)]], -3); };
    const BOSS = ['朝天椒精', '麻椒大王', '泡菜坛怪', '火锅魔君'], bossHp = n => 150 + n * 60, bossNeed = n => 26 + n * 5;
    const guest = (x, i) => { const used = x.g.filter((q, j) => q && j !== i).map(q => q.k), faces = x.g.filter((q, j) => q && j !== i).map(q => q.f), wait = Math.max(20000, 42000 - x.n * 550); return { f: rnd([8, 9, 10, 12, 14, 15].filter(f => !faces.includes(f))), k: rnd(G().kinds.filter(k => !used.includes(k))), n: Math.min(20, 7 + Math.floor(x.n / 3)), p: 0, t: wait, w: wait }; };
    const TEAM = [{ n: '熊猫队', k: 9 }, { n: '小熊猫队', k: 8 }], FORFEIT = ['给赢家捏肩三分钟', '请赢家喝奶茶', '今天的碗归输家洗', '夸赢家十句，不许重样', '给赢家讲个笑话，不笑重讲', '唱一首歌，赢家点', '下次吃火锅，输家负责烫菜'];
    const TWIST = [{ n: '主菜日', d: x => `每消一张${Art.pieces[x.main].n}，多得 100 分` }, { n: '连消日', d: () => '连消得分再乘一次连消数' }, { n: '坛子日', d: () => '开局 10 个坛子，打碎一个多得 300 分' }, { n: '大雾日', d: () => '擦掉一处雾气，多得 150 分' }, { n: '特效日', d: () => '开局送 6 张特效牌' }];
    const day = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

    const M = {
      map: {
        n: '川味闯关', tools: ['row', 'col', 'cross', 'bomb'], icon: Art.specials.cross.uri, d: '60 关，每关目标不同、步数有限。连着过关有礼物，星星拿去修茶馆。', note: () => `过了 ${Object.keys(store.map).length} / 60 关，${Object.values(store.map).reduce((a, b) => a + b, 0)} 颗星`,
        setup(run, lv = 0) { const q = level(lv); if (q.goals.some(z => z.t === 'cub')) run.pool = run.pool.filter(k => k !== 9); run.kinds = run.pool.slice(0, q.kinds); run.g = Core.make(run.kinds); run.inv = kit({ row: 1, col: 1, cross: 1, bomb: 1 }); run.station = Math.floor(lv / 12); const jar = q.goals.find(z => z.t === 'jar'), fog = q.goals.find(z => z.t === 'fog'); if (jar) putJars(run.g, jar.n); q.goals.forEach(z => { if (z.t === 'eat') z.k = run.kinds[z.k]; }); 
          if (q.goals.some(z => z.t === 'cub')) run.g[0][3] = { k: -3, s: null };
          const gift = Math.min(3, store.streak), spots = mix([...Array(R * C).keys()].filter(i => run.g[Math.floor(i / C)][i % C].k >= 0)); for (let i = 0; i < gift; i++) run.g[Math.floor(spots[i] / C)][spots[i] % C] = { k: -1, s: ['row', 'col', 'cross'][i] };
          run.x = { lv, moves: q.moves, all: q.moves, goals: q.goals, fog: fog && fogOf(fog.n), keep: store.streak, gift }; },
        hello: () => `第 ${X().lv + 1} 关，${X().moves} 步内完成上面的目标${X().gift ? `。连胜 ${X().keep} 场，送你 ${X().gift} 张特效牌` : ''}`, cell(t, r, c) { if (t.k >= 0) hitGoal('eat', t.k); if (t.k === -2) hitGoal('jar'); if (fogHit(r, c)) hitGoal('fog'); }, made: () => hitGoal('make'),
        async after(spent) { const x = X(); if (spent) { x.moves--; store.streak = 0; } const q = x.goals.find(z => z.t === 'cub'); if (q) { await homeCubs(() => { hitGoal('cub'); return '到家！'; }); if (q.p < q.n && !G().g.flat().some(t => t.k === -3)) await addCub(); } }, // 走了第一步，连胜先押上，过关再还
        over() { const x = X(); if (x.goals.every(q => q.p >= q.n)) return { win: true }; return x.moves <= 0 ? { win: false } : null; },
        hud: () => ({ a: ['剩余步数', X().moves], b: ['得分', A.big(G().score)], s: `第 ${X().lv + 1} 关<br>${Art.scenes[Math.floor(X().lv / 12)].n}`, p: X().goals.reduce((a, q) => a + q.p / q.n, 0) / X().goals.length, low: X().moves <= 3 }),
        cards: () => X().goals.map(q => card(goalPic(q), `${goalText(q)}<br>${q.p >= q.n ? '完成' : `还差 ${q.n - q.p}`}`, q.p / q.n, q.p >= q.n ? 'fin' : '')).join(''),
        lack: () => X().goals.filter(q => q.p < q.n).map(q => `${goalText(q)}还差 ${q.n - q.p}`).join('，'),
        end(o) { const x = X(), i = x.lv; if (!o.win) return { title: '差一点点', main: `第 ${i + 1} 关`, sub: M.map.lack(), pay: 0 }; store.streak = x.keep + 1; const left = x.left ?? x.moves; const s = left / x.all >= .3 ? 3 : left / x.all >= .12 ? 2 : 1, was = store.map[i] || 0; if (s > was) store.map[i] = s; return { title: `第 ${i + 1} 关过了`, stars: s, main: fmt(G().score), sub: `还剩 ${left} 步${s < 3 ? '，剩得越多星越多' : '，满星'}。连胜 ${store.streak} 场，下一关开局送 ${Math.min(3, store.streak)} 张特效牌`, pay: was ? (s > was ? 20 : 5) : 30 + i * 3 + (s === 3 ? 20 : 0), next: i < 59 ? i + 1 : null }; }
      },
      cub: {
        n: '熊猫回家', icon: Art.cub.uri, d: '熊猫宝宝卡在牌堆里。消掉它下面的牌，让它落到最底下回家。每送一只回家加几步。', note: () => store.cub ? `最多送回 ${store.cub} 只` : '还没送过',
        st: 2, setup(run) { run.pool = run.pool.filter(k => k !== 9); run.kinds = run.pool.slice(0, 5); run.g = Core.make(run.kinds); run.inv = kit({ col: 2, bomb: 1 }); run.g[0][2] = { k: -3, s: null }; run.x = { moves: 18, home: 0 }; }, hello: () => '消掉熊猫宝宝下面的牌，送它回家',
        async after(spent) {
          const x = X(), g = G().g; if (spent) x.moves--;
          await homeCubs(() => { const add = x.home < 6 ? 3 : x.home < 16 ? 2 : 1; x.home++; x.moves += add; if (x.home % 6 === 0) A.toast(`送回 ${x.home} 只，奖励${gift()}一个`); return `到家！+${add} 步`; });
          const n = g.flat().filter(t => t.k === -3).length, want = x.home < 3 ? 1 : x.home < 10 ? 2 : 3; if (n < want && x.moves > 0) await addCub();
          if (x.home >= 12) { if (G().kinds.length < 6) { G().kinds.push(G().pool[5]); A.toast(`牌变多了，来了${Art.pieces[G().pool[5]].n}`); } }
        },
        over: () => X().moves <= 0 ? {} : null, hud: () => ({ a: ['剩余步数', X().moves], b: ['已回家', X().home], s: `护送熊猫宝宝<br>最多 ${Math.max(store.cub || 0, X().home)} 只`, p: (X().home % 6) / 6, low: X().moves <= 3 }),
        cards() { const g = G().g, a = []; g.forEach((q, r) => q.forEach((t, c) => { if (t && t.k === -3) a.push(R - 1 - r); })); const near = a.length ? Math.min(...a) : null; return card(Art.cub.uri, near === null ? '宝宝马上就来' : `最近的一只<br>离家还有 ${near} 层`, near === null ? 0 : 1 - near / 7) + card(Art.specials.bomb.uri, `再送 ${6 - X().home % 6} 只<br>得一个道具`, X().home % 6 / 6); },
        end() { const n = X().home, rec = n > (store.cub || 0); if (rec) store.cub = n; return { title: '步数用完了', main: `${n} 只`, sub: rec ? '新纪录，熊猫妈妈谢谢你' : `最多一次送回 ${store.cub} 只`, pay: Math.min(200, n * 5) }; }
      },
      boss: {
        n: '大战辣椒精', st: 3, icon: Art.boss[0], d: '消牌就是打它，连消伤害翻倍。每 4 步它要出一次招，在那之前打够伤害就能打断。', note: () => store.boss ? `最多打倒 ${store.boss} 个` : '还没打过',
        setup(run) { run.kinds = run.pool.slice(0, 6); run.g = Core.make(run.kinds); run.inv = kit({ cross: 1, bomb: 1, scoop: 1 }); run.x = { n: 0, hp: bossHp(0), hearts: 3, cd: 4, hit: 0 }; }, hello: () => `${BOSS[0]}来了！4 步内打够 ${bossNeed(0)} 点，就能打断它`,
        gain(n) { const x = X(), d = n * G().chain * (G().hot ? 2 : 1); x.hp = Math.max(0, x.hp - d); x.hit += d; A.paintOrders(); A.bump('.bossbox'); },
        async after(spent) {
          const x = X(); if (x.hp <= 0) { x.n++; A.snd.stage(); A.burstAll(); A.word('打倒了！', 3, 3, 1.1); const heal = x.hearts < 3; if (heal) x.hearts++; const t = gift(); Object.assign(x, { hp: bossHp(x.n), cd: 4, hit: 0 }); A.toast(`${BOSS[x.n % 4]}上场，血更厚了。得${t}一个${heal ? '，回一颗心' : ''}`); A.paintOrders(); A.paintHud(); return; }
          if (!spent) return; x.cd--; if (x.cd > 0) return A.paintOrders(); const ok = x.hit >= bossNeed(x.n); Object.assign(x, { cd: 4, hit: 0 });
          if (ok) { A.snd.order(); A.word('打断了！', 3, 3, 1.1); } else { x.hearts--; A.snd.bomb(); A.shake(14); A.word('中招！', 3, 3, 1.2); A.paintOrders(); A.paintHud(); const g = G().g, free = []; g.forEach((q, r) => q.forEach((t, c) => { if (t.k >= 0 && r < R - 1) free.push([r, c]); })); if (x.hearts > 0) { if (Math.random() < .5) { A.toast('它扔来 3 个泡菜坛'); await A.morph(mix(free).slice(0, 3), -2); } else { A.toast('它把一片牌全变了脸'); await A.morph(mix(free).slice(0, 10), null); } await A.settle(); } }
          A.paintOrders(); A.paintHud();
        },
        over: () => X().hearts <= 0 ? {} : null, hud: () => ({ a: ['第几个', X().n + 1], b: ['得分', A.big(G().score)], s: `我的心${hearts(X().hearts)}`, p: 1 - X().hp / bossHp(X().n), low: X().hearts === 1 }),
        cards() { const x = X(), need = bossNeed(x.n); return `<div class="order bossbox"><img src="${Art.boss[x.n % 4]}" alt=""><div>${BOSS[x.n % 4]}<span class="r">${x.hp} / ${bossHp(x.n)}</span><div class="pg big"><i style="width:${x.hp / bossHp(x.n) * 100}%"></i></div><span class="${x.hit >= need ? 'good' : 'bad'}">${x.cd} 步后出招，${x.hit >= need ? '已经能打断' : `再打 ${need - x.hit} 点打断`}</span></div></div>`; },
        end() { const n = X().n, rec = n > (store.boss || 0); if (rec) store.boss = n; return { title: n ? '好汉，歇口气' : '太辣了，下次再来', main: `打倒 ${n} 个`, sub: `${BOSS[n % 4]}还剩 ${X().hp} 点血${rec ? '。这是新纪录' : `。最多打倒过 ${store.boss || 0} 个`}`, pay: Math.min(200, n * 25) }; }
      },
      cook: {
        n: '跑堂上菜', icon: Art.pieces[2].head, d: '三位客人同时点菜，趁他们没走，把菜消够端上去。走掉三位就打烊。', note: () => store.cook ? `最多招待 ${store.cook} 位` : '还没开张', clock: true,
        setup(run) { run.set = 'food'; run.pool = mix([0, 1, 2, 3, 4, 5, 6, 7]); run.kinds = run.pool.slice(0, 6); run.g = Core.make(run.kinds); run.inv = kit({ scoop: 2, face: 1 }); run.x = { n: 0, hearts: 3, g: [null, null, null] }; }, begin() { const x = X(); x.g = x.g.map((q, i) => q || (x.g[i] = guest(x, i))); }, hello: () => '开张！先上快没耐心的那桌',
        cell(t) { const x = X(), q = x.g.filter(z => z && z.k === t.k && z.p < z.n)[0]; if (q) { q.p++; x.dirty = true; } },
        tick(dt) {
          const x = X(); let d = x.dirty; x.dirty = false; x.g.forEach((q, i) => {
            if (q.p >= q.n) { x.n++; d = true; A.snd.order(); G().score += 100; A.toast(x.n % 5 ? `${Art.pieces[q.k].n}上桌，招待了 ${x.n} 位` : `招待了 ${x.n} 位，得${gift()}一个`); x.g[i] = guest(x, i); }
            else if ((q.t -= dt) <= 0) { x.hearts--; d = true; A.snd.no(); A.shake(8); A.toast('等太久，客人走了'); x.g[i] = guest(x, i); }
          }); if (d) { A.paintOrders(); A.paintHud(); } else document.querySelectorAll('.guest .wait i').forEach((e, i) => { const q = x.g[i]; if (q) { e.style.width = q.t / q.w * 100 + '%'; e.parentNode.classList.toggle('hurry', q.t < 9000); } });
        },
        over: () => X().hearts <= 0 ? {} : null, hud: () => ({ a: ['招待了', X().n], b: ['得分', A.big(G().score)], s: `口碑${hearts(X().hearts)}`, p: (X().n % 5) / 5, low: X().hearts === 1 }),
        cards: () => X().g.map(q => q ? `<div class="order guest"><img src="${Art.pieces[q.f].head}" alt="${Art.pieces[q.f].n}"><img src="${pic(q.k)}" alt="${Art.pieces[q.k].n}"><b>×${q.n - q.p}</b><div class="wait"><i style="width:${q.t / q.w * 100}%"></i></div></div>` : '').join(''),
        end() { const n = X().n, rec = n > (store.cook || 0); if (rec) store.cook = n; return { title: '今天打烊了', main: `${n} 位`, sub: rec ? '新纪录，生意兴隆' : `最多一次招待 ${store.cook} 位`, pay: Math.min(200, n * 5) }; }
      },
      duel: {
        n: '双人对战', st: 1, tools: ['row', 'cross', 'face'], icon: Art.pieces[8].head, d: '一部手机两个人玩，轮流走，各 10 步比分高。打出 3 连消以上能再走一步。', note: () => store.duel ? `已经打了 ${store.duel} 场` : '叫上另一个人',
        setup(run) { run.kinds = run.pool.slice(0, 6); run.g = Core.make(run.kinds); const k = { row: 1, cross: 1, face: 1 }; run.inv = kit(k); run.x = { who: (store.duel || 0) % 2, s: [0, 0], left: [10, 10], last: 0, inv: [kit(k), kit(k)] }; }, hello: () => `${TEAM[X().who].n}先走`,
        after(spent) {
          const x = X(), i = x.who, chain = G().chain; x.s[i] += G().score - x.last; x.last = G().score; if (!spent) return A.paintOrders(); x.left[i]--; const again = chain >= 3 && x.left[i] > 0 && x.left[1 - i] > 0;
          if (again) { x.left[i]++; if ((x.more = (x.more || 0) + 1) <= 2) { A.word('再走一步！', 3, 3, 1); return A.paintOrders(); } x.left[i]--; }
          x.more = 0; if (x.left[1 - i] > 0) { x.inv[i] = { ...G().inv }; x.who = 1 - i; G().inv = { ...Object.fromEntries(TOOLS.map(t => [t, 0])), ...x.inv[x.who] }; A.paintProps(); A.word(`轮到${TEAM[x.who].n}`, 3, 3, .85); } A.paintOrders(); A.paintHud();
        },
        over: () => X().left[0] + X().left[1] <= 0 ? {} : null, now: i => X().s[i] + (X().who === i ? G().score - X().last : 0),
        hud: () => ({ a: [TEAM[0].n, A.big(M.duel.now(0))], b: [TEAM[1].n, A.big(M.duel.now(1))], s: `轮到<br>${TEAM[X().who].n}`, p: M.duel.now(0) / Math.max(1, M.duel.now(0) + M.duel.now(1)), tug: true }),
        cards: () => TEAM.map((q, i) => card(pic(q.k), `${q.n}<br>还有 ${X().left[i]} 步`, X().left[i] / 10, X().who === i ? 'turn' : 'rest')).join(''),
        end() { const [a, b] = X().s; store.duel = (store.duel || 0) + 1; return { title: a === b ? '打平了' : `${TEAM[a > b ? 0 : 1].n}赢了`, main: `${fmt(a)} : ${fmt(b)}`, sub: a === b ? '两个人一起去吃火锅' : `输家：${rnd(FORFEIT)}`, pay: 10 }; }
      },
      daily: {
        n: '每日一席', st: 4, tools: ['row', 'col', 'hot'], icon: Art.pieces[0].head, d: '每天一副固定的牌、一条特别规则，20 步比谁高。同一天谁来玩，开局都一样。', note() { const q = store.daily; return q.d === day() ? `今天最高 ${A.big(q.best)} 分` : '今天还没玩'; },
        setup(run) {
          const d = day(), x = run.x = { seed: d * 7, day: d, moves: 20 }, r = rng(x); x.tw = Math.floor(r() * TWIST.length); run.set = 'mix'; run.pool = mix([0, 1, 2, 3, 4, 5, 6, 7], r).map((k, i) => i % 2 ? k : k + 8); run.kinds = run.pool.slice(0, 6); run.g = Core.make(run.kinds, r); run.inv = kit({ row: 1, col: 1, hot: 1 }); x.main = run.kinds[0];
          if (x.tw === 2) putJars(run.g, 10, r); if (x.tw === 3) x.fog = fogOf(24); if (x.tw === 4) mix([...Array(R * C).keys()], r).slice(0, 6).forEach((i, j) => run.g[Math.floor(i / C)][i % C] = { k: -1, s: ['row', 'col', 'cross', 'snake', 'row', 'col'][j] });
        },
        rng: () => rng(X()), hello: () => `${TWIST[X().tw].n}：${TWIST[X().tw].d(X())}`, mul: () => X().tw === 1 ? G().chain : 1,
        cell(t, r, c) { const x = X(), bonus = x.tw === 0 && t.k === x.main ? 100 : x.tw === 2 && t.k === -2 ? 300 : x.tw === 3 && fogHit(r, c) ? 150 : 0; if (bonus) { G().score += bonus; x.bonus = (x.bonus || 0) + bonus; A.paintHud(); } },
        after(spent) { if (spent) X().moves--; }, over: () => X().moves <= 0 ? {} : null, hud: () => ({ a: ['剩余步数', X().moves], b: ['得分', A.big(G().score)], s: `${TWIST[X().tw].n}<br>今天最高 ${A.big(store.daily.d === X().day ? store.daily.best : 0)}`, p: 1 - X().moves / 20, low: X().moves <= 3 }),
        cards: () => `<div class="order one wide"><img src="${[pic(X().main), Art.specials.wind.uri, Art.jar.uri, Art.fog, Art.specials.cross.uri][X().tw]}" alt=""><div>今日规则：${TWIST[X().tw].d(X())}</div></div>`,
        end() { const x = X(), q = store.daily, first = q.d !== x.day, was = first ? 0 : q.best, s = G().score; store.daily = { d: x.day, best: Math.max(was, s) }; return { title: TWIST[x.tw].n, main: fmt(s), sub: s > was ? (first ? '今天第一次，明天换新牌' : `比今天之前多 ${fmt(s - was)} 分`) : `今天最高 ${fmt(was)} 分`, pay: first ? 80 : 5 }; }
      }
    };
    for (const k in M) CONFIG[k] = { at: [0], mult: [1] };
    return M;
  }
  return { MOVES, COUNT: 60, level, fogOf, putJars, create };
})();
if (typeof module !== 'undefined') module.exports = Modes;
