/* 第二批六种玩法，接口和 modes.js 一样，另外多几个可选的：
   hand 'line' 一笔连线 / 'pull' 拉动整排；still 落牌后不自动连消；hint 自己找提示；group 每组连线；tap 每次下手；quiet 不放背景音乐 */
const Modes2 = (() => {
  const R = 8, C = 7, SP = -1, isFood = k => k >= 0 && k < 8;
  /* 一根面：找一条至少 3 张的连线（八个方向） */
  function findLine(g) {
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (g[r][c].k < 0) continue; const k = g[r][c].k, path = [{ r, c }], seen = new Set([r * C + c]);
      for (; ;) { const p = path[path.length - 1]; let n = null; for (let a = -1; a < 2 && !n; a++) for (let b = -1; b < 2; b++) { const y = p.r + a, x = p.c + b; if (g[y]?.[x]?.k === k && !seen.has(y * C + x)) { n = { r: y, c: x }; break; } } if (!n) break; path.push(n); seen.add(n.r * C + n.c); }
      if (path.length > 2) return path;
    }
    return null;
  }
  /* 转转桌：把一整排或一整列转 k 格 */
  const cells = (row, i) => Array.from({ length: row ? C : R }, (_, j) => row ? { r: i, c: j } : { r: j, c: i });
  function shift(g, row, i, k) { const cs = cells(row, i), old = cs.map(q => g[q.r][q.c]), n = cs.length; cs.forEach((q, j) => g[q.r][q.c] = old[((j - k) % n + n) % n]); return cs; }
  function findPull(Core, g) {
    let best = null; for (const row of [true, false]) for (let i = 0; i < (row ? R : C); i++) for (let k = 1; k < (row ? C : R); k++) { const cs = shift(g, row, i, k), n = Core.groups(g, cs).reduce((s, q) => s + q.cells.length + (q.s ? 2 : 0), 0); shift(g, row, i, -k); if (n && (!best || n > best.n)) best = { row, i, k, n }; } return best;
  }
  /* 胡牌：四组牌算几番 */
  function fan(hand) {
    const n = {}; hand.forEach(q => n[q.k] = (n[q.k] || 0) + 1); const v = Object.values(n).sort((a, b) => b - a).join(''), out = [];
    out.push({ 4: ['清一色', 10], 31: ['三朵金花', 4], 22: ['双双对对', 4], 211: ['平胡', 1], 1111: ['四季发财', 3] }[v]);
    if (hand.every(q => isFood(q.k))) out.push(['全席', 2]); if (hand.every(q => q.k > 7)) out.push(['百兽', 2]); const g = hand.filter(q => q.n > 3).length; if (g) out.push([`${g} 杠`, g]); return out;
  }

  function create(A) {
    const { Core, Art, store, rnd, fmt, TOOLS } = A, G = () => A.G, X = () => A.G.x, pic = k => Art.pieces[k].uri, hi = k => store.hi[k] || 0;
    const card = (img, text, p, cls = '') => `<div class="order one ${cls}"><img src="${img}" alt=""><div>${text}${p == null ? '' : `<div class="pg"><i style="width:${Math.max(0, Math.min(1, p)) * 100}%"></i></div>`}</div></div>`;
    const rec = (k, v) => { const old = hi(k), n = v > old; if (n) store.hi[k] = v; return n; }, deal = (run, n) => { run.kinds = run.pool.slice(0, n); run.g = Core.make(run.kinds); };
    const drop = async (kinds) => { const free = []; G().g.forEach((q, r) => q.forEach((t, c) => t.k >= 0 && free.push([r, c]))); free.sort(() => Math.random() - .5); await A.special(kinds.map((s, i) => [...free[i], s])); };

    /* —— 江湖食谱：每过一关选一张秘方 —— */
    const PERK = {
      oil: { n: '红油秘方', d: x => `每消一张${Art.pieces[x.mark].n}，多得 60 分`, i: x => pic(x.mark) },
      slow: { n: '文火慢炖', d: () => '第 2 次连消起，得分再翻倍', i: () => Art.specials.wind.icon },
      force: { n: '大锅爆炒', d: () => '一次连 4 张以上，得分翻倍', i: () => Art.specials.bomb.icon },
      keep: { n: '细水长流', d: () => '每关剩下的每一步，换 200 分带到下一关', i: () => Art.coin },
      more: { n: '多烧把火', d: () => '每关多 2 步', i: () => Art.specials.hot.icon },
      free: { n: '顺手牵羊', d: () => '每关开始，桌上多 2 张特效牌', i: () => Art.specials.cross.icon },
      pop: { n: '爆香', d: () => '每合成一张特效牌，得 200 分', i: () => Art.specials.row.icon },
      last: { n: '压轴菜', d: () => '每关最后 3 步，得分 3 倍', i: () => Art.specials.roll.icon },
      first: { n: '开门红', d: () => '每关第一步，得分 4 倍', i: () => Art.specials.col.icon },
      food: { n: '好吃嘴', d: () => '每消一张美食，多得 25 分', i: () => pic(0) },
      zoo: { n: '动物之友', d: () => '每消一张动物，多得 25 分', i: () => pic(9) },
      snow: { n: '滚雪球', d: () => '以后每过一关，得分多两成', i: () => Art.shard },
      cheap: { n: '薄利多销', d: () => '以后每关的目标低一成半', i: () => Art.coin },
      bag: { n: '打包带走', d: () => '每关开始送一个道具', i: () => Art.specials.scoop.icon },
      less: { n: '做减法', d: () => '牌少一种，更容易连上', i: () => Art.specials.face.icon }
    };
    const has = (x, k) => x.perk.filter(p => p === k).length, goal = x => Math.round(500 * 1.42 ** x.stage * .85 ** has(x, 'cheap') / 50) * 50, steps = x => 8 + 2 * has(x, 'more'), here = () => G().score - X().base;
    async function open() { const x = X(); x.moves = steps(x); x.first = true; if (has(x, 'free')) await drop(Array.from({ length: Math.min(8, 2 * has(x, 'free')) }, () => rnd(['row', 'col', 'cross']))); for (let i = has(x, 'bag'); i--;) { const t = rnd(TOOLS.filter(q => q !== 'hot')); G().inv[t] = Math.min(9, G().inv[t] + 1); } A.paintProps(); A.paintOrders(); A.paintHud(); }
    async function pick() {
      const x = X(); if (!x.pick) { const no = k => (k === 'less' && G().kinds.length <= 4) || (['food', 'zoo', 'oil', 'slow', 'force', 'first', 'last'].includes(k) && has(x, k) > 1) || (k === 'cheap' && has(x, k) > 2); x.pick = Object.keys(PERK).filter(k => !no(k)).sort(() => Math.random() - .5).slice(0, 3); x.mark = rnd(G().kinds); A.save(); }
      const i = await A.ask(`第 ${x.stage} 关过了`, `挑一张秘方，这一局一直有效。下一关要 ${fmt(goal(x))} 分。`, x.pick.map(k => ({ img: PERK[k].i(x), t: PERK[k].n + (has(x, k) ? `（第 ${has(x, k) + 1} 张）` : ''), d: PERK[k].d(x) }))), k = x.pick[i];
      x.perk.push(k); if (k === 'oil') x.oil = [...(x.oil || []), x.mark]; x.pick = null; if (k === 'less') { const out = G().kinds.pop(); await A.change(t => t.k === out, () => rnd(G().kinds)); await A.settle(); } x.base = G().score - (x.save || 0); x.save = 0; await open();
    }

    /* —— 停电夜 —— */
    const lampSet = n => { const a = Array(R * C).fill(0); [...a.keys()].sort(() => Math.random() - .5).slice(0, n).forEach(i => a[i] = 1); return a; };
    const BEAT = 950, phase = () => { const p = (A.T % BEAT) / BEAT; return p > .5 ? p - 1 : p; };

    const M = {
      jianghu: {
        n: '江湖食谱', icon: Art.specials.hot.icon, d: '每关 8 步，打够分就过关，过一关挑一张秘方。秘方会叠加，越往后越离谱，看你能闯多远。', note: () => hi('jianghu') ? `最远闯过 ${hi('jianghu')} 关` : '还没出门', st: 2,
        setup(run) { deal(run, 6); run.inv = { row: 1, cross: 1, bomb: 1 }; run.x = { stage: 0, moves: 8, base: 0, perk: [], first: true }; }, hello: () => `第 1 关：8 步打够 ${goal(X())} 分`,
        mul(n) { const x = X(), g = G(); return (has(x, 'slow') && g.chain > 1 ? 2 ** has(x, 'slow') : 1) * (n > 3 && g.chain ? 2 ** has(x, 'force') : 1) * (x.first ? 4 ** has(x, 'first') : 1) * (x.moves <= 3 ? 3 ** has(x, 'last') : 1) * (1 + .2 * (x.snow || 0)); },
        cell(t) { const x = X(), b = (x.oil || []).filter(k => k === t.k).length * 60 + (isFood(t.k) ? has(x, 'food') * 25 : t.k > 7 ? has(x, 'zoo') * 25 : 0); if (b) G().score += Math.round(b * (1 + .2 * (x.snow || 0))); }, gain() { A.paintOrders(); }, made() { const n = has(X(), 'pop'); if (n) G().score += 200 * n; },
        async after(spent) { const x = X(); if (spent) { x.moves--; x.first = false; } if (x.pick) return pick(); A.paintOrders(); if (here() < goal(x)) return; x.save = x.moves * 200 * has(x, 'keep'); x.stage++; x.snow = (x.snow || 0) + has(x, 'snow'); A.snd.stage(); A.burstAll(); A.word('过关！', 3, 3, 1.1); await A.wait(900); await pick(); },
        over: () => X().moves <= 0 && here() < goal(X()) ? {} : null, hud: () => ({ a: ['剩余步数', X().moves], b: ['这关得分', A.big(here())], s: `第 ${X().stage + 1} 关<br>目标 ${A.big(goal(X()))}`, p: Math.min(1, here() / goal(X())), low: X().moves <= 2 }),
        cards: () => `<div class="order one perks"><div>${X().perk.length ? X().perk.map((k, i) => `<img src="${k === 'oil' ? pic(X().oil[X().perk.slice(0, i).filter(q => q === 'oil').length]) : PERK[k].i(X())}" alt="${PERK[k].n}" title="${PERK[k].n}">`).join('') : '过关就能挑秘方，挑到的会摆在这里'}</div></div>`,
        end() { const n = X().stage, r = rec('jianghu', n); return { title: '江湖再见', main: `闯过 ${n} 关`, sub: `这一关还差 ${fmt(goal(X()) - here())} 分。${r ? '新纪录！' : `最远闯过 ${hi('jianghu')} 关。`}${X().perk.length ? `秘方：${X().perk.map(k => PERK[k].n).join('、')}` : ''}`, pay: Math.min(250, n * 20) }; }
      },
      hupai: {
        n: '川麻胡牌', icon: pic(9), d: '自己连成的每一组牌都进手牌，凑满四组就胡。四组一样是清一色，番数最高。', more: '清一色 10 番，三组一样加一组 4 番，两两成对 4 番，四组都不同 3 番，其余平胡 1 番。四组全是美食或全是动物，加 2 番。一次连 4 张以上算杠，每杠加 1 番。掉下来自动连上的不进手牌。定缺的那种牌也不进。', note: () => hi('hupai') ? `最多一局 ${hi('hupai')} 番` : '三缺一，就等你',
        tools: ['face', 'bomb', 'cross'], st: 1, setup(run) { deal(run, 6); run.inv = { face: 2, bomb: 1, cross: 1 }; run.x = { moves: 24, hand: [], fan: 0, hu: 0, miss: rnd(run.kinds), log: '' }; }, hello: () => `这局定缺${Art.pieces[X().miss].n}，它不进手牌`,
        group(k, n) { const x = X(); if (G().chain !== 1 || k === x.miss || x.hand.length > 3) return; x.hand.push({ k, n }); A.word(n > 3 ? '杠！' : '碰！', 3, 1, .9); A.paintOrders(); },
        async after(spent) { const x = X(); if (spent) x.moves--; if (x.hand.length < 4) return A.paintOrders(); const f = fan(x.hand), n = f.reduce((a, q) => a + q[1], 0); x.fan += n; x.hu++; G().score += n * 500; A.snd.gift(); A.burstAll(); A.word('胡了！', 3, 2.4, 1.4); A.word(`${n} 番`, 3, 4.2, 1); A.toast(f.map(q => `${q[0]} ${q[1]} 番`).join('，'), 3200); await A.wait(1500); x.hand = []; x.miss = rnd(G().kinds); A.paintOrders(); A.toast(`下一把定缺${Art.pieces[x.miss].n}`); },
        over: () => X().moves <= 0 ? {} : null, hud: () => ({ a: ['剩余步数', X().moves], b: ['总番数', X().fan], s: `胡了 ${X().hu} 把<br>最多 ${Math.max(hi('hupai'), X().fan)} 番`, p: X().hand.length / 4, low: X().moves <= 3 }),
        cards: () => `<div class="order one hand"><div>${[0, 1, 2, 3].map(i => { const q = X().hand[i]; return `<span class="${q ? 'on' : ''}">${q ? `<img src="${pic(q.k)}" alt="${Art.pieces[q.k].n}"><b>${q.n > 3 ? '杠' : '碰'}</b>` : ''}</span>`; }).join('')}</div><div class="lack"><img src="${pic(X().miss)}" alt="${Art.pieces[X().miss].n}">缺</div></div>`,
        end() { const x = X(), r = rec('hupai', x.fan); return { title: '散场，数钱', main: `${x.fan} 番`, sub: `胡了 ${x.hu} 把${r ? '，新纪录' : `，最多一局 ${hi('hupai')} 番`}`, pay: Math.min(200, x.fan * 5) }; }
      },
      noodle: {
        n: '一根面', icon: Art.pieces[2].head, d: '手指不离开，把挨着的同种牌连成一根面，斜着也行。松手就消，越长分越高，90 秒。', more: '一根面连 6 张留开水烫背，8 张留莫挨老子，10 张以上留飞起吃人。往回划可以缩短。', note: () => hi('noodle') ? `最高 ${fmt(hi('noodle'))} 分` : '还没开火', hand: 'line', still: true, clock: true, tools: ['scoop', 'face', 'wind'],
        setup(run) { deal(run, 5); run.inv = { scoop: 1, face: 1, wind: 1 }; run.x = { ms: 90000, long: 0 }; }, hello: () => '按住一张，划过旁边一样的，松手', hint() { const p = findLine(G().g); return p && { a: p[0], b: p[1], all: p }; }, mul: n => G().line ? n / 3 : 1,
        pulled(n) { const x = X(); if (n > x.long) x.long = n; if (n > 5) A.word(n > 9 ? '好长一根！' : n > 7 ? '筋道！' : '不断！', 3, 3, 1); }, tick(dt) { const x = X(), a = Math.ceil(x.ms / 1000); x.ms = Math.max(0, x.ms - dt); const b = Math.ceil(x.ms / 1000); if (a !== b) { if (b < 11 && b) A.snd.tickk(); A.paintHud(); } },
        over: () => X().ms <= 0 ? {} : null, hud: () => { const s = Math.ceil(X().ms / 1000); return { a: ['剩余', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`], b: ['得分', A.big(G().score)], s: `最长一根<br>${X().long} 张`, p: X().ms / 90000, low: s <= 10 }; },
        cards: () => card(Art.specials.row.uri, '连 6 张<br>留开水烫背') + card(Art.specials.cross.uri, '连 8 张<br>留莫挨老子') + card(Art.specials.wind.uri, '连 10 张<br>留飞起吃人'),
        end() { const s = G().score, r = rec('noodle', s); return { title: '收摊，关火', main: fmt(s), sub: `最长一根 ${X().long} 张。${r ? '新纪录！' : `最高 ${fmt(hi('noodle'))} 分`}`, pay: Math.min(200, Math.floor(s / 400)) }; }
      },
      turn: {
        n: '转转桌', icon: Art.table, d: '像转火锅桌一样，按住一张牌，把整排或整列转起来。转到能连上的位置再松手，25 步。', note: () => hi('turn') ? `最高 ${fmt(hi('turn'))} 分` : '桌子还没转过', hand: 'pull', tools: ['cross', 'bomb', 'roll'], st: 3,
        setup(run) { deal(run, 7); run.inv = { cross: 1, bomb: 1, roll: 1 }; run.x = { moves: 25 }; }, hello: () => '按住拖动，整排一起转', hint() { const b = findPull(Core, G().g); if (!b) return null; const [p, q] = cells(b.row, b.i); return { a: p, b: q, all: cells(b.row, b.i), pull: b }; }, mul: n => n > 5 ? 2 : 1,
        after(spent) { if (spent) X().moves--; }, over: () => X().moves <= 0 ? {} : null, hud: () => ({ a: ['剩余步数', X().moves], b: ['得分', A.big(G().score)], s: `最高<br>${A.big(Math.max(hi('turn'), G().score))}`, p: X().moves / 25, low: X().moves <= 3 }),
        cards: () => card(Art.table, '左右拖转一整排，上下拖转一整列。一次连 6 张以上，得分翻倍'), end() { const s = G().score, r = rec('turn', s); return { title: '菜齐了，停', main: fmt(s), sub: r ? '新纪录！' : `最高 ${fmt(hi('turn'))} 分`, pay: Math.min(200, Math.floor(s / 60)) }; }
      },
      dark: {
        n: '停电夜', icon: Art.lamp, d: '整条街停电了，只看得清亮处。在有火星的格子上消牌，灯笼就亮。点亮所有灯笼，走到下一条街。', note: () => hi('dark') ? `最多点亮 ${hi('dark')} 盏` : '街上还黑着', tools: ['row', 'col', 'bomb'],
        setup(run) { deal(run, 6); run.inv = { row: 1, col: 1, bomb: 1 }; run.x = { moves: 18, street: 1, n: 0, lamp: lampSet(10), glow: [{ r: 3, c: 3, n: 4 }] }; }, hello: () => '在火星上消牌，点亮灯笼',
        cell(t, r, c) { const x = X(), i = r * C + c; if (x.lamp[i] === 1) { x.lamp[i] = 2; x.n++; G().score += 100; A.snd.make(); A.paintOrders(); } if (!x.glow.some(q => Math.abs(q.r - r) + Math.abs(q.c - c) < 2 && q.n > 3)) x.glow.push({ r, c, n: 4 }); },
        async after(spent) { const x = X(); if (spent) { x.moves--; x.glow.forEach(q => q.n--); x.glow = x.glow.filter(q => q.n > 0).slice(-10); } if (x.lamp.includes(1)) return A.paintOrders(); A.snd.stage(); A.burstAll(); A.word('来电了！', 3, 3, 1.1); await A.wait(1100); x.street++; const add = Math.max(4, 11 - x.street); x.moves += add; x.lamp = lampSet(Math.min(22, 8 + x.street * 2)); x.glow = [{ r: 3, c: 3, n: 4 }]; A.toast(`第 ${x.street} 条街，加 ${add} 步`); A.paintOrders(); },
        over: () => X().moves <= 0 ? {} : null, hud: () => ({ a: ['剩余步数', X().moves], b: ['点亮', X().n], s: `第 ${X().street} 条街<br>最多 ${Math.max(hi('dark'), X().n)} 盏`, p: X().lamp.filter(v => v === 2).length / X().lamp.filter(Boolean).length, low: X().moves <= 3 }),
        cards() { const l = X().lamp.filter(v => v === 1).length; return card(Art.lamp, `这条街还有 ${l} 盏没亮`, 1 - l / X().lamp.filter(Boolean).length); }, end() { const x = X(), r = rec('dark', x.n); return { title: '天亮了', main: `点亮 ${x.n} 盏`, sub: `走到第 ${x.street} 条街${r ? '，新纪录' : `，最多点亮过 ${hi('dark')} 盏`}`, pay: Math.min(200, x.n * 3) }; }
      },
      beat: {
        n: '锣鼓踩点', icon: Art.drum, d: '川剧锣鼓响起来，跟着鼓点下手。踩中一次倍数加一，最高 8 倍，踩空就回到 1 倍，75 秒。', note: () => hi('beat') ? `最高 ${fmt(hi('beat'))} 分` : '锣鼓都摆好了', clock: true, quiet: true, tools: [], st: 1,
        setup(run) { deal(run, 5); run.inv = {}; run.x = { ms: 75000, hit: 0, top: 0, n: 0 }; }, hello: () => '两个白点在中间碰头时，滑动换牌', mul: () => Math.min(8, 1 + X().hit),
        tap() { const x = X(), p = Math.abs(phase()) * BEAT; if (p < 190) { x.hit++; x.n++; x.top = Math.max(x.top, x.hit); A.snd.drum(true); A.word(p < 80 ? '正点！' : '踩中', 3, 0, .7); A.flash('hit'); } else { x.hit = 0; A.flash('miss'); } A.paintHud(); },
        tick(dt) { const x = X(), a = Math.ceil(x.ms / 1000), n = Math.floor(A.T / BEAT); x.ms = Math.max(0, x.ms - dt); if (x.last !== n) { if (x.last !== undefined) A.snd.drum(); x.last = n; } if (a !== Math.ceil(x.ms / 1000)) A.paintHud(); const e = document.querySelectorAll('.track i'), q = (A.T % BEAT) / BEAT; if (e.length) { e[0].style.left = 4 + q * 46 + '%'; e[1].style.left = 96 - q * 46 + '%'; } },
        over: () => X().ms <= 0 ? {} : null, hud: () => { const s = Math.ceil(X().ms / 1000); return { a: ['剩余', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`], b: ['得分', A.big(G().score)], s: `<b class="times">×${Math.min(8, 1 + X().hit)}</b>`, p: Math.min(1, X().hit / 7), low: s <= 10 }; },
        cards: () => `<div class="order one beatbox"><img src="${Art.drum}" alt=""><div class="track"><u></u><i></i><i></i></div></div>`, end() { const s = G().score, r = rec('beat', s); return { title: '锣鼓收声', main: fmt(s), sub: `踩中 ${X().n} 次，最长连着 ${X().top} 次。${r ? '新纪录！' : `最高 ${fmt(hi('beat'))} 分`}`, pay: Math.min(200, Math.floor(s / 150)) }; }
      }
    };
    return M;
  }
  /* 熊猫掌柜的小纸条：每走一步有小几率捡到一张没见过的 */
  const NOTES = ['今天的盖碗茶给你留起了，慢慢来。', '火锅要两个人吃，锅底才不浪费。', '你刚才那步，我在旁边看呆了。', '累了就歇会儿，牌又不会跑。', '据说捡到这张的人，今天会有好吃的。', '兔头先吃哪边？这是个严肃的问题。', '熊猫一天睡十个小时以上，你也早点睡。', '我数过了，竹子又长高了一截。', '下雨天和冰粉不太配，和你很配。', '辣椒是红的，花椒是麻的，你是巴适的。', '有些话不好意思讲，就写在纸条上。', '把这张给旁边的人看，对方要夸你一句。', '出门记得带伞，成都的雨不讲道理。', '赖汤圆说它不赖，是真的不赖。', '金丝猴托我问你，今天笑过没有。', '你离开的时候，灯笼我都没舍得关。', '雪豹很害羞，它喜欢你但是不说。', '钵钵鸡一块钱一串，开心不要钱。', '今天适合牵个手，不信你试一下。', '别人问你在玩啥，你就说在修茶馆。', '藏狐不是在瞪你，它天生就长那样。', '人生就像掏耳朵，舒服最重要。', '泡菜坛子里没有宝藏，我帮你看过了。', '输了也没得事，锅头还有肉。', '麻婆豆腐要趁热，想见的人要趁早。', '我把月亮挂在茶馆门口了，你看到没有？', '今天的你，比昨天多赢了一点点。', '摆龙门阵不需要理由，坐下就行。', '牦牛从高原走下来，就为了看你消一次五连。', '捡纸条的人，运气都不会太差。', '熊猫小时候是粉色的，只有手掌那么长。', '慢慢走，九寨沟的水又不会流完。', '想吃啥子就去吃，明天再说减肥的事。', '这张纸条是空的……骗你的，祝你开心。', '等茶馆修好了，靠窗那桌留给你们。', '最后一张了。谢谢你把每一张都捡起来。'];
  return { NOTES, findLine, findPull, shift, cells, fan, create };
})();
if (typeof module !== 'undefined') module.exports = Modes2;
