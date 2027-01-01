/* 美术：全部是手写 SVG。棋子 0-7 美食，8-15 动物；同一余数(i%8)共用一种底色，所以混搭时每个底色只取一个，不会撞色 */
const Art = (() => {
  const e = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
  const c = (x, y, r, f, o = '') => e(x, y, r, r, f, o);
  const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
  const l = (d, s, w = 3, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  const steam = l('M36 18q-6-6 0-11M51 14q-6-6 0-12M66 18q-6-6 0-11', '#fff', 3.5, 'opacity=".85"');
  const chili = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${p('M-9-3Q0-7 10 3Q2 5-8 3Z', '#d81e12')}${l('M-9 0l-4-3', '#2f8a2b', 2.5)}</g>`;
  const eye = (x, y, r = 4.5) => c(x, y, r, '#1c1412') + c(x - r * .3, y - r * .35, r * .36, '#fff');

  const COLORS = ['#f02a1c', '#25b03c', '#ffb000', '#1c86ff', '#9238ee', '#ff5fa2', '#16306e', '#12bdb0'];
  /* 立体图：im 把一张渲染图放进画面 */
  const im = (k, x = 0, y = 0, w = 100, h = w) => `<image href="${A3[k]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const PIECES = [['hotpot', '鸳鸯火锅'], ['skewer', '串串香'], ['noodle', '担担面'], ['tea', '盖碗茶'], ['jelly', '红糖冰粉'], ['tangyuan', '赖汤圆'], ['rabbit', '麻辣兔头'], ['tofu', '麻婆豆腐'], ['redpanda', '小熊猫'], ['panda', '大熊猫'], ['monkey', '金丝猴'], ['crane', '黑颈鹤'], ['leopard', '雪豹'], ['pheasant', '绿尾虹雉'], ['fox', '藏狐'], ['yak', '牦牛']].map(([k, n]) => ({ k, n, d: im(k) }));
  const ar = d => p(d, '#a8650c', 'transform="translate(0 2.5)"') + p(d, '#ffd84f');
  /* a 是垫底的箭头，k 是立体图，box 是它的位置，top 是盖在上面的字 */
  const SPECIALS = {
    row: { n: '开水烫背', t: '让一哈！铜壶冲过去，消一整行', k: 'kettle', box: [9, 9, 82], a: ar('M0 50l13-13v26zM100 50l-13-13v26z') },
    col: { n: '遭不住', t: '冲天椒辣穿顶，消一整列', k: 'chili', box: [9, 9, 82], a: ar('M50 0L37 13h26zM50 100L37 87h26z') },
    cross: { n: '莫挨老子', t: '横竖一起消，哪个都莫挨过来', k: 'mask', box: [12, 12, 76], a: ar('M0 50l12-11v22zM100 50l-12-11v22zM50-2l11 11h-22zM50 102l11-11h-22z') },
    snake: { n: '梭边边', t: '竹叶青梭起走，弯弯拐拐吃一路', k: 'snake' },
    wind: { n: '飞起吃人', t: '红油龙卷风，飞起来吃人，全桌刮光', k: 'wind' },
    bomb: { n: '蜀道山', t: '老子数到三！炸开 5×5 一大片', k: 'bomb' },
    roll: { n: '爬远点', t: '熊猫滚起走，两条斜线都给我爬开', k: 'panda', box: [12, 12, 76], a: ar('M2 2l20 3-17 17zM98 2l-20 3 17 17zM2 98l20-3-17-17zM98 98l-20-3 17-17z') },
    scoop: { n: '七上八下', t: '毛肚烫好了，同一种牌全部捞走', k: 'scoop' },
    face: { n: '假巴意思', t: '装得像得很，3×3 全变成点中的那张', k: 'fan' },
    hot: { n: '雄起', t: '接下来 5 步得分翻倍', k: 'fire', top: '<text x="50" y="87" text-anchor="middle" font-size="32" font-weight="900" fill="#c21206" stroke="#fff3c4" stroke-width="5" paint-order="stroke" font-family="Arial,sans-serif">×2</text>' }
  };
  const PAO = '<text x="50" y="69" text-anchor="middle" font-size="16" font-weight="900" fill="#ffe08a" font-family="PingFang SC,Microsoft YaHei,sans-serif">泡</text>';

  const svg = (vb, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="200" height="200">${s}</svg>`;
  /* face、side、back 可以是一个颜色，也可以是一串颜色（画成斜向渐变，做金属和炫彩） */
  const paint = (id, v) => Array.isArray(v) ? [`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${v.map((q, i) => `<stop offset="${i / (v.length - 1)}" stop-color="${q}"/>`).join('')}</linearGradient>`, `url(#${id})`] : ['', v];
/* 牌身：厚底、侧边、象牙面，中间凹进去一块；光从左上来 */
  const LIGHT = `<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#000" stop-opacity=".28"/><stop offset=".12" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient><linearGradient id="e" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#5a3a10" stop-opacity=".45"/></linearGradient><linearGradient id="i" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#000" stop-opacity=".5"/><stop offset=".45" stop-color="#000" stop-opacity=".12"/><stop offset=".6" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></linearGradient><radialGradient id="r" cx=".5" cy=".4" r=".8"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>`;
  const tile = (bg, s, f0 = '#fffaf0', s0 = '#e2d2a8', b0 = '#0c7a52') => { const [d1, face] = paint('f', f0), [d2, side] = paint('s', s0), [d3, back] = paint('b', b0); const R = (x, y, w, h, q, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${o}/>`; return svg('0 0 100 100', `<defs>${LIGHT}${d1}${d2}${d3}</defs>${R(3, 10, 94, 89, 18, back)}${R(3, 10, 94, 89, 18, 'url(#h)')}${R(3, 5, 94, 88, 18, side)}${R(3, 5, 94, 88, 18, 'url(#h)')}${R(3, 1, 94, 86, 17, face)}${R(3, 1, 94, 86, 17, 'url(#v)', 'opacity=".45"')}${R(4, 2, 92, 84, 16, 'none', 'stroke="url(#e)" stroke-width="2"')}${R(6.5, 4.5, 87, 79, 13.5, bg)}${R(6.5, 4.5, 87, 79, 13.5, 'url(#r)')}${R(7.3, 5.3, 85.4, 77.4, 12.8, 'none', 'stroke="url(#i)" stroke-width="2"')}${s}`); };
  /* 图案在牌上的位置 */
  const ON = [8, 1.5, 84], on = b => !b ? ON : [9 + b[0] * .82, 3 + b[1] * .82, b[2] * .82], grp = q => q ? `<g transform="translate(9 3) scale(.82)">${q}</g>` : '';
  const uri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  /* 画布上用的图分层放：先底、再立体图、最后字。整张塞进 SVG 的话 Safari 第一次会画成空白 */
  const full = (b, ls, top) => svg('0 0 100 100', b + ls.map(q => im(...q)).join('') + (top || ''));
  const inner = s => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
  const skinned = (i, k) => { const b = tile(COLORS[i % 8], '', k.face, k.side, k.back), l = [[PIECES[i].k, ...ON]]; return { uri: uri(full(inner(b), l)), lay: { base: uri(b), l } }; };
  const pieces = PIECES.map((q, i) => ({ n: q.n, ...skinned(i, {}), head: A3[q.k] }));
  const specials = {}; for (const k in SPECIALS) { const q = SPECIALS[k], b = tile('#a80f06', grp(q.a), '#ffd257', '#c98a1c', '#6e0d06'), l = [[q.k, ...on(q.box)]], t = grp(q.top), l2 = [[q.k, ...(q.box || [0, 0, 100])]]; specials[k] = { n: q.n, t: q.t, uri: uri(full(inner(b), l, t)), lay: { base: uri(b), l, top: t && uri(svg('0 0 100 100', t)) }, icon: uri(full(q.a || '', l2, q.top)), ilay: { base: uri(svg('0 0 100 100', q.a || '')), l: l2, top: q.top && uri(svg('0 0 100 100', q.top)) } }; }
  const jar = { n: '泡菜坛', uri: uri(full('', [['jar', 0, 0, 100]], PAO)), lay: { base: '', l: [['jar', 0, 0, 100]], top: uri(svg('0 0 100 100', PAO)) } };

  /* ———— 场景 ———— */
  const roof = (x, y, w, f = '#3a2c3a', wall = '#f6e3c3') => {
    const h = w * .2; return `<g transform="translate(${x} ${y})"><rect x="${-w * .4}" y="0" width="${w * .8}" height="700" fill="${wall}"/><path d="M${-w * .4} 0h${w * .8}v14H${-w * .4}z" fill="#7a2a1a"/>` +
      [-.28, 0, .28].map(a => `<rect x="${a * w - w * .08}" y="${h * .75}" width="${w * .16}" height="${w * .22}" fill="#8d2c18"/><path d="M${a * w} ${h * .75}v${w * .22}M${a * w - w * .08} ${h * .75 + w * .11}h${w * .16}" stroke="#ffcf74" stroke-width="3"/>`).join('') +
      p(`M${-w * .58} ${-6}Q${-w * .4} ${-h * .1} ${-w * .3} ${-h}H${w * .3}Q${w * .4} ${-h * .1} ${w * .58} -6Q${w * .4} 10 0 10T${-w * .58} -6Z`, f) + l(`M${-w * .32} ${-h}H${w * .32}`, '#1f1822', 9) + [-.2, -.1, 0, .1, .2].map(a => l(`M${a * w} ${-h + 6}L${a * w * 1.6} 4`, '#574556', 3)).join('') + '</g>'; };
  const lantern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${l('M0-60V-26', '#5b1a10', 3)}${e(0, 0, 27, 24, '#e2261a')}${e(-7, 0, 9, 24, '#ff6a45')}<rect x="-13" y="-28" width="26" height="8" rx="2" fill="#f4bc3f"/><rect x="-13" y="20" width="26" height="8" rx="2" fill="#f4bc3f"/>${l('M-6 28v16M0 28v20M6 28v16', '#f4bc3f', 3)}</g>`;
  const bamboo = (x, f = '#1f7a45', g = '#4aa84f') => l(`M${x} 1000V-20`, f, 20) + [120, 290, 460, 630, 800].map(y => l(`M${x - 11} ${y}h22`, '#a8d86a', 5)).join('') + [100, 270, 450, 640].map((y, i) => { const s = i % 2 ? -1 : 1; return p(`M${x} ${y}q${50 * s}-14 ${104 * s} 34q${-62 * s} 10 ${-104 * s}-34zM${x} ${y + 6}q${30 * s} 14 ${46 * s} 78q${-44 * s}-26 ${-46 * s}-78z`, g); }).join('');
  const cloud = (x, y, s, f = '#fff', o = .9) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">${p('M-110 20Q-116-10-80-12Q-70-46-34-36Q-10-66 26-42Q64-50 70-14Q110-12 108 20Z', f)}</g>`;
  const hill = (y, a, f, k = 0) => p(`M-10 1010V${y}C${120 + k} ${y - a} ${240 + k} ${y - a * .9} ${380 + k} ${y}S${640 + k} ${y + a * .3} ${780 + k} ${y - a * .5}S${1060} ${y - a} 1210 ${y - a * .1}V1010Z`, f);
  const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const sky = (a, b) => { const id = 'sk' + a.slice(1); return `<defs>${grad(id, a, b)}</defs><rect width="1200" height="1000" fill="url(#${id})"/>`; };
  /* 十一幅背景都是立体渲染图，放在 img 里；mini 用小图。over 是盖在上面会动的东西 */
  const view = (k, bg, over = '', mini) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1200" height="1000" fill="${bg}"/><image href="img/t-${k}.webp" width="1200" height="1000" preserveAspectRatio="none"/>${mini ? '' : `<image href="img/bg-${k}.webp" width="1200" height="1000" preserveAspectRatio="none"/>${over}`}</svg>`;
  const sail = (x, y, w, o = .95) => `<g class="drift">${im('cloud', x, y, w)}</g>`;
  const scenes = [['宽窄巷子', 'kuanzhai', '#f0924c'], ['都江堰', 'dujiang', '#7cc4ee', sail(640, 40, 210)], ['青城山', 'qingcheng', '#a8d8cc'], ['峨眉金顶', 'emei', '#a08ec8'], ['九寨沟', 'jiuzhai', '#7cc0ee', sail(380, 60, 190)]].map(([n, k, c, over]) => ({ n, k, svg: mini => view(k, c, over, mini) }));

  /* 首页主画：三只动物围着火锅 */
  const head = (i, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${PIECES[i].d}</g>`;
  /* 手绘人物按风景排，最后一个坐在首页 */
  const girls = Girls.slice(0, 5); girls.coat = Girls[6];
  const hero = `<svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMax meet" role="img" aria-label="她和大熊猫、小熊猫一起吃火锅">` +
    im('redb', -70, 118, 300) + im('pandab', 326, 44, 390) +
    `<image href="${Girls[5].src}" x="90" y="46" width="354" height="330"/>` +
    `<defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a3301c"/><stop offset="1" stop-color="#7a1a10"/></linearGradient></defs>` + p('M-1400 392Q300 326 2000 392V430H-1400Z', 'url(#tb)') + p('M-1400 392Q300 326 2000 392V402Q300 336 -1400 402Z', '#e2553a') +
    im('_hotpot', 420, 232, 176) + im('_tofu', 26, 300, 104) + im('_tea', 116, 312, 96) + '</svg>';
  const chiliIcon = A3.chili;
  /* 10 亿分礼物：盖子单独一层，打开时飞走 */
  const heart = (x, y, s, f = '#ea3a1f') => `<g transform="translate(${x} ${y}) scale(${s})">${p('M0 30C-46 0-34-34-12-32Q-3-31 0-20Q3-31 12-32C34-34 46 0 0 30Z', f)}</g>`;
  const gift = `<svg viewBox="0 0 400 400" aria-hidden="true"><g class="pop">${im('heart', 154, -14, 92)}${im('heart', 64, 80, 66)}${im('heart', 270, 76, 72)}${im('panda', 112, 58, 176)}${im('heart', 152, 214, 96)}</g>${im('gbase', 30, 100, 340)}<g class="lid">${im('gtop', 30, 60, 340)}</g></svg>`;
  const coin = A3.coin;
  const giftIcon = A3.gbox;
  /* 每种牌掉的碎片：水晶用那张牌的底色，里面冻着那张牌的图案 */
  const HEX = 'M50 3L89 22 97 53 76 88 50 98 24 88 3 53 11 22Z', TW = '<path d="M88 2l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff3a0"/>';
  const crystal = c => `<defs><radialGradient id="g" cx=".35" cy=".25" r="1"><stop stop-color="#fff"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".9"/></radialGradient></defs><path d="${HEX}" fill="url(#g)"/>`, GLASS = `<g opacity=".3">${im('gem')}</g>`;
  const shardOf = k => ({ uri: uri(svg('0 0 100 100', crystal(COLORS[k % 8]) + im(PIECES[k].k, 17, 18, 66) + GLASS + TW)), lay: { base: uri(svg('0 0 100 100', crystal(COLORS[k % 8]))), l: [[PIECES[k].k, 17, 18, 66], ['gem', 0, 0, 100, 100, .3]], top: uri(svg('0 0 100 100', TW)) } });
  const shardLay = PIECES.map((q, k) => shardOf(k)), shards = shardLay.map(q => q.uri);
  /* 碎片 */
  const shard = uri(svg('0 0 100 100', crystal('#1fa871') + GLASS + TW));
  /* 新玩法用的图：爱心、雾气、熊猫宝宝、四个头目 */
  const heartIcon = A3.heart, star = A3.star;
  const FB = '<defs><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7fb0d6"/><stop offset="1" stop-color="#3f6d96"/></linearGradient></defs><rect width="100" height="100" rx="18" fill="url(#z)"/>', fog = uri(svg('0 0 100 100', FB + im('cloud', 4, 2, 72) + im('cloud', 28, 34, 72) + im('cloud', -4, 42, 62)));
  const CB = '<defs><radialGradient id="q" cx=".4" cy=".25" r=".9"><stop stop-color="#ffc9da"/><stop offset="1" stop-color="#f0749c"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="#c98a1c"/><circle cx="50" cy="48" r="47" fill="#ffd257"/><circle cx="50" cy="48" r="41" fill="url(#q)"/>', CL = [['panda', 14, 4, 72], ['basket', 6, 25, 88]];
  const cub = { uri: uri(full(CB, CL)), lay: { base: uri(svg('0 0 100 100', CB)), l: CL } };
  const boss = [0, 1, 2, 3].map(k => A3['boss' + k]);
  const lamp = A3.lamp, drum = A3.drum;
  const table = uri(svg('0 0 100 100', c(50, 50, 46, '#8f3322') + c(50, 50, 38, '#c98f4a') + `<g transform="translate(29 28) scale(.42)">${PIECES[0].d}</g>` + l('M50 18A32 32 0 0 1 81 44M50 82A32 32 0 0 1 19 56', '#fff3d6', 6) + p('M89 38L82 56 70 42ZM11 62L18 44 30 58Z', '#fff3d6'))), note = uri(svg('0 0 100 100', `<g transform="rotate(-7 50 50)">${p('M18 10H82V78L66 94H18Z', '#fff3c9') + p('M82 78H66V94Z', '#e2c069') + l('M30 34H70M30 50H70M30 66H54', '#c9a24a', 5)}</g>${heart(74, 24, .5)}`));
  /* 我的茶馆：按顺序修，每样两种款式可选；画的顺序由 z 决定 */
  /* 茶馆：每样东西都是单独的立体图，站在地上的东西垫一团影子 */
  const tp = (k, x, y, w, h, sh) => (sh ? `<ellipse cx="${x + w / 2}" cy="${y + h - sh}" rx="${w * .5}" ry="${sh * 1.4}" fill="url(#soft)"/>` : '') + `<image href="img/tea-${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  const SOFT = '<defs><radialGradient id="soft"><stop stop-color="#20140c" stop-opacity=".55"/><stop offset=".6" stop-color="#20140c" stop-opacity=".3"/><stop offset="1" stop-color="#20140c" stop-opacity="0"/></radialGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc93a"/><stop offset="1" stop-color="#d98a10"/></linearGradient></defs>';
  const both = k => { const q = tp(k, -46, -10, BW, 400); return q + `<g transform="matrix(-1 0 0 1 600 0)">${q}</g>`; }, BW = 190;
  const strung = k => l('M-10 78Q150 142 300 104T610 80', '#5b2a18', 4) + [[70, 97, 62], [190, 119, 68], [410, 91, 68], [532, 80, 62]].map(([x, y, w]) => k ? im(k, x - w / 2, y - 8, w) : `<image href="img/tea-lampy.webp" x="${x - w * .4}" y="${y - 6}" width="${w * .8}" height="${w}"/>`).join('');
  const board = k => tp(k, 213, 196, 174, 52) + `<text x="300" y="231" text-anchor="middle" font-size="26" font-weight="700" fill="url(#gd)" stroke="#5a2a04" stroke-width="2.5" paint-order="stroke" font-family="ZCOOL KuaiLe,PingFang SC,Microsoft YaHei,sans-serif">巴适茶馆</text>`;
  const skyT = (a, b, s) => `<defs><linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="moon" cx=".35" cy=".3" r=".8"><stop stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffe9a8"/><stop offset="1" stop-color="#d9a850"/></radialGradient><radialGradient id="halo"><stop stop-color="#fff0b8" stop-opacity=".6"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></radialGradient></defs><rect width="600" height="560" fill="url(#ts)"/>` + s;
  const SIT = { sitp: 1.686, sitr: 1.695 };
  const guests = k => [34, 242].map(x => tp(k, x, 548 - 124 * SIT[k], 124, 124 * SIT[k], 8)).join('') + im('heart', 172, 306, 56);
  const TEA = [
    { id: 'floor', n: '院坝', cost: 2, z: 5, say: '先把院坝铺平，草都长到膝盖了。', o: [['青石板', tp('floor1', 0, 368, 600, 200)], ['红砖地', tp('floor2', 0, 368, 600, 200)]] },
    { id: 'wall', n: '院墙', cost: 3, z: 2, say: '围墙倒了半边，野猫天天来串门。', o: [['白墙青瓦', tp('wall1', -4, 270, 608, 116)], ['竹篱笆', tp('wall2', -4, 274, 608, 112)]] },
    { id: 'seat', n: '桌椅', cost: 4, z: 7, say: '客人来了只能站着喝，不像话。', o: [['竹椅方桌', tp('seat1', 62, 392, 276, 139, 14)], ['红木桌椅', tp('seat2', 62, 392, 276, 139, 14)]] },
    { id: 'bamboo', n: '竹林', cost: 5, z: 1, say: '没得竹子，熊猫不肯来上班。', o: [['翠竹', both('bam1')], ['紫竹', both('bam2')]] },
    { id: 'dish', n: '桌上摆啥', cost: 5, z: 9, say: '桌子有了，摆点啥子招待客人？', o: [['盖碗茶', im('_tea', 158, 380, 84)], ['红油火锅', im('_hotpot', 150, 362, 100)]] },
    { id: 'house', n: '茶馆', cost: 6, z: 3, say: '正屋漏雨，这回翻新个大的。', o: [['青瓦房', tp('house1', 108, 160, 384, 240, 12)], ['琉璃金顶', tp('house2', 108, 160, 384, 240, 12)]] },
    { id: 'lamp', n: '灯笼', cost: 7, z: 10, say: '挂上灯笼，晚上也能摆龙门阵。', o: [['大红灯笼', strung('lamp')], ['暖黄灯笼', strung()]] },
    { id: 'sign', n: '招牌', cost: 8, z: 4, say: '招牌一挂，才算正式开张。', o: [['黑底金字', board('sign1')], ['红底金字', board('sign2')]] },
    { id: 'pond', n: '水池', cost: 9, z: 6, say: '挖个池子，听着水声喝茶才安逸。', o: [['锦鲤池', tp('pond1', 336, 442, 250, 93)], ['荷花池', tp('pond2', 336, 442, 250, 93)]] },
    { id: 'tree', n: '大树', cost: 10, z: 4.5, say: '院角空了一块，栽棵树嘛。', o: [['银杏', tp('tree1', 420, 183, 210, 257, 8)], ['桃花', tp('tree2', 420, 183, 210, 257, 8)]] },
    { id: 'sky', n: '天色', cost: 12, z: 0, say: '最后挑个好时辰，请客人进门。', o: [['满天星', skyT('#141d52', '#6a4a9a', '<circle cx="470" cy="56" r="80" fill="url(#halo)"/><circle cx="470" cy="56" r="32" fill="url(#moon)"/>' + Array.from({ length: 34 }, (_, i) => c(i * 97 % 600, i * 53 % 230, 1.5 + i % 3, '#fff6cf')).join(''))], ['晚霞', skyT('#e2566a', '#ffc97a', '<circle cx="300" cy="120" r="180" fill="url(#halo)"/><circle cx="300" cy="120" r="62" fill="url(#moon)"/>' + `<g opacity=".85">${im('cloud', 40, 0, 150)}${im('cloud', 430, 20, 130)}</g>`)]] },
    { id: 'pair', n: '两位贵客', cost: 14, z: 8, say: '茶馆修好了，就差你们两个来坐。', o: [['熊猫一对', guests('sitp')], ['小熊猫一对', guests('sitr')]] }
  ];
  const tea = (own, hot) => `<svg viewBox="0 0 600 560" role="img" aria-label="我的茶馆">${SOFT}${own.sky === undefined ? skyT('#6cc0f2', '#eaf6f0', im('cloud', 50, 10, 170) + im('cloud', 400, 50, 150)) : `<g class="${hot === 'sky' ? 'fresh' : ''}">${TEA[10].o[own.sky][1]}</g>`}<defs><linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9ccf94"/><stop offset="1" stop-color="#4f8a58"/></linearGradient></defs><g opacity="${own.sky === 0 ? .4 : .95}">${p('M-10 380V240Q90 150 200 236T400 206T610 236V380Z', '#8fbfa8') + p('M-10 380V280Q90 210 190 268T390 246T610 280V380Z', 'url(#hl)')}</g>${own.floor === undefined ? tp('floor0', 0, 362, 600, 206) : ''}${own.house === undefined ? tp('house0', 125, 162, 350, 244, 12) : ''}${TEA.filter(q => q.id !== 'sky' && own[q.id] !== undefined).sort((a, b) => a.z - b.z).map(q => `<g class="${hot === q.id ? 'fresh' : ''}">${q.o[own[q.id]][1]}</g>`).join('')}</svg>`;
  const cash = n => A3['cash' + n] || A3.hongbao; // 兑换页每一档的图
  return { im, A3, view, sail, shardLay, girls, lamp, drum, table, note, TEA, tea, heart: heartIcon, star, fog, cub, boss, shards, shard, cash, skinned, coin, giftIcon, gift, pieces, specials, jar, scenes, hero, COLORS, chiliIcon };
})();
if (typeof module !== 'undefined') module.exports = Art;
