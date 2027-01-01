/* 背景音乐：十一个背景各一首，全部原创，用 WebAudio 现场合成，没有外部素材。
   旋律用简谱写：数字是音，' 高八度，, 低八度，. 延长，0 休止；一格半拍，| 分小节。
   c 是每小节的和弦根音；bed 是伴奏，按和弦音写：a 根音 b 五音 c 高根音 d 高三音 e 高五音 f 再高根音 */
const Music = (() => {
  const SONGS = {
    kuanzhai: { n: '摆龙门阵', key: 62, bpm: 104, bar: 8, wet: .16, gain: 0.78, lead: ['pipa', 'yangqin'],
      A: ["3 5 3 2 1 . 2 3|5 . 6 5 3 . 0 5|6 1' 6 5 3 . 5 3|2 . 2 3 5 . 0 0|3 5 3 2 1 . 6, 1|2 3 2 1 6, . 0 1|2 . 5 3 2 1 6, 2|1 . . 5, 1 . 0 0", '1 1 6 5 1 4 5 1'],
      B: ["6 . 1' . 6 5 3 .|5 6 5 3 5 . . 0|6 . 1' 2' 1' 6 5 6|3' . 2' 1' 5 . . 0|6 6 5 6 1' . 6 5|3 5 6 5 3 2 3 .|2 3 5 6 5 3 2 3|5 . . . 0 0 0 0", '6 3 4 1 6 2 5 5'],
      bed: [['sanxian', 'a.c.b.c.', -1, .5], ['zheng', '..d...e.', 0, .22]], perc: [['wood', 'x..x..x.', .22], ['block', '....x...', .16], ['shaker', '.x.x.x.x', .1]] },
    dujiang: { n: '一江水', key: 65, bpm: 76, bar: 8, wet: .3, gain: 0.85, lead: ['dizi', 'zheng'],
      A: ["5 . . 6 1' . . .|2' . 1' 6 5 . . .|6 . . 1' 6 . 5 3|5 . . . . . 0 0|6 . 5 6 1' . 2' .|3' . . 2' 1' . 6 .|2 . 3 5 6 . 5 3|2 . . . . . 0 0", '1 5 6 3 4 1 2 5'],
      B: ["3' . . 2' 3' . 5' .|6 . . . 1' . 6 5|5 . . 3 5 . 6 1'|2' . . . . . 0 0|3' . 2' 1' 6 . 1' .|6 . 5 3 5 . 6 .|2 . 3 . 5 . 6 1'|1' . . . . . 0 0", '6 4 1 5 6 4 5 1'],
      bed: [['zheng', 'abcdecdbfecdbcba', -1, .2], ['pad', 'a', -1, .16]], perc: [] },
    qingcheng: { n: '问道青城', key: 60, bpm: 54, bar: 8, wet: .42, gain: 0.89, lead: ['xiao', 'xiao'],
      A: ["6, . . . . . 1 2|3 . . . . . 0 0|5 . 3 2 3 . . .|. . 0 0 2 . 1 .|2 . . . 3 5 3 2|1 . . 2 6, . . .|5, . 6, 1 2 . 3 .|6, . . . . . 0 0", '6 6 3 6 2 6 3 6'],
      B: ["6 . . . 5 6 . .|1' . 6 5 6 . . .|3 . 5 6 5 . 3 2|3 . . . . . 0 0|2 . 3 5 . . 3 2|1 . 2 . 3 . . .|2 . 1 6, 5, . 6, 1|6, . . . . . 0 0", '6 4 1 3 2 1 5 6'],
      bed: [['guqin', 'a...b...c.....b.', -1, .4], ['pad', 'a', -1, .1]], perc: [['wood', 'x...............', .1], ['drop', '..........x.....', .1]] },
    emei: { n: '云海钟声', key: 55, bpm: 60, bar: 8, wet: .46, gain: 0.93, lead: ['yangqin', 'xiao'],
      A: ["5 . . . 1' . 2' .|3' . 2' 1' 6 . . .|2' . . . 5 . 6 .|2 . . . . . 0 0|6 . 1' . 2' . 1' 6|5 . 3 . 5 . . .|2 . 3 5 6 . 5 3|5 . . . . . 0 0", '5 1 5 2 4 1 2 5'],
      B: ["1' . . 6 1' . 2' .|6 . . . . . 5 6|3' . . 2' 1' . 5 .|2' . . . . . 0 0|2' . 3' . 2' . 1' 6|1' . 6 5 6 . . .|5 . 6 . 2' . 1' 2'|5 . . . . . 0 0", '6 4 1 5 2 6 2 5'],
      bed: [['pad', 'a', 0, .13], ['bowl', 'a.......', -1, .34], ['zheng', '....b.d.', 0, .14]], perc: [] },
    jiuzhai: { n: '海子的颜色', key: 64, bpm: 84, bar: 6, wet: .36, gain: 0.85, lead: ['celesta', 'dizi'],
      A: ["1' . 5 3 . 5|6 . 5 3 . .|1' . 2' 3' . 2'|1' . . 6 . .|5 . 3' 2' . 1'|6 . 1' 5 . 3|2 . 3 5 . 6|2' . . . . 0", '1 3 6 4 1 6 2 5'],
      B: ["6 1' 6 3' . 1'|2' . 5 2' . .|5 6 5 3' . 2'|1' . . 6 . .|6 . 5 6 1' 2'|3' . 5' 3' . 1'|2' . 1' 6 . 2'|1' . . . . 0", '4 5 3 6 4 1 5 1'],
      bed: [['harp', 'abcdec', -1, .17], ['harp', '...f..', 0, .1], ['pad', 'a', -1, .12]], perc: [['drop', '....x.', .1]] },
    chui: { n: '火锅开起', key: 62, bpm: 126, bar: 8, wet: .14, gain: .85, lead: ['pipa', 'dizi'],
      A: ["5 5 6 5 3 . 5 .|1' . 6 5 3 5 6 .|5 5 6 5 3 2 1 2|3 . 5 . 2 . 0 0|5 5 6 5 3 . 5 .|1' . 2' 1' 6 5 6 .|5 3 2 3 5 3 2 1|1 . 1 . 1 . 0 0", '1 6 1 5 1 4 5 1'],
      B: ["6 1' 6 5 6 . . 0|5 6 5 3 5 . . 0|6 1' 2' 1' 6 5 3 5|2 . 2 3 5 . 0 0|3' . 2' 1' 2' . 1' 6|5 . 6 1' 5 . 3 .|2 3 5 3 2 3 2 1|1 . 1 . 1 . 0 0", '4 1 6 5 4 1 5 1'],
      bed: [['sanxian', 'a.cca.cb', -1, .42], ['zheng', '..d...d.', 0, .16]], perc: [['drum', 'x...x.x.', .3], ['wood', '..x...x.', .2], ['shaker', 'xxxxxxxx', .07]] },
    spring: { n: '桃花水', key: 67, bpm: 112, bar: 6, wet: .24, gain: 1.05, lead: ['dizi', 'pipa'],
      A: ["3 . 5 . 6 5|1' . . . 6 .|5 . 6 5 3 2|5 . . . . 0|3 . 5 . 6 1'|2' . 1' . 6 .|5 6 5 3 2 3|2 . . . . 0|3 . 5 . 6 5|1' . . . 2' .|3' . 2' 1' 6 1'|5 . . . . 0|6 . 1' . 6 5|3 . 5 . 6 .|5 . 3 2 . 3|1 . . . . 0", '1 6 4 5 1 6 2 5 1 6 4 5 6 4 5 1'],
      B: ["6 6 . 1' 6 .|5 5 . 6 5 .|6 1' . 2' 1' 6|5 . . . 3 .|2 3 . 5 3 2|1 . 3 . 6 .|1' . 6 . 5 6|2' . . . . 0", '6 3 4 1 2 6 4 5'],
      bed: [['zheng', 'a.c.d.', -1, .28], ['harp', '..e.f.', 0, .12]], perc: [['ling', 'x.....', .07], ['shaker', '..x.x.', .07]] },
    summer: { n: '花湖的风', key: 60, bpm: 100, bar: 8, wet: .22, gain: 0.99, lead: ['dizi', 'erhu'],
      A: ["6 . 3' . 2' 3' 1' .|6 . . . 5 6 . .|1' . 2' 1' 6 5 3 .|5 . . . . 0 5 6|1' . 1' 2' 3' . 5' .|3' . 2' 1' 6 . 1' .|2' 1' 6 5 3 . 5 .|6 . . . . . 0 0", '6 6 1 5 6 4 5 6'],
      B: ["3' 3' 5' 3' 2' . 1' .|2' . . . . 0 0 5|6 6 1' 6 5 . 3 5|6 . . . . 0 0 0|1' . 6 1' 2' . 3' .|5' . 3' 2' 1' . . .|2' . 3' 1' 6 5 3 5|6 . . . . . 0 0", '1 5 2 6 4 1 5 6'],
      bed: [['sanxian', 'a.cca.cb', -1, .4], ['sanxian', '..d...d.', 0, .2]], perc: [['drum', 'x..x..x.', .34], ['shaker', 'x.xxx.xx', .1]] },
    autumn: { n: '亚丁的秋', key: 65, bpm: 66, bar: 8, wet: .32, gain: 0.89, lead: ['erhu', 'zheng'],
      A: ["6 . . 5 6 . 1' .|6 . 5 3 . . 0 0|5 . . 3 5 . 6 1'|2' . . . . . 0 0|3' . . 2' 1' . 6 .|1' . 6 5 3 . . .|2 . 3 5 3 . 2 3|6, . . . . . 0 0", '6 4 1 5 2 6 3 6'],
      B: ["1' . . 2' 3' . 2' 1'|2' . . 1' 2' . . .|5 . 6 . 3' . 2' 1'|6 . . . . . 0 0|1' . 6 1' 5 . 6 5|3 . . 5 2 . 3 .|5 . 6 5 3 . 2 1|6, . . . . . 0 0", '4 5 3 6 4 1 3 6'],
      bed: [['harp', 'a.b.c.d.e.d.c.b.', -1, .15], ['pad', 'a', -1, .16]], perc: [] },
    winter: { n: '雪落四姑娘', key: 69, bpm: 88, bar: 6, wet: .4, gain: 0.76, lead: ['celesta', 'celesta'],
      A: ["5 . 3 . 5 .|2' . . . 1' .|1' . 6 . 1' .|5 . . . . 0|6 . 5 . 6 1'|5 . 3 . 1 .|2 . 3 . 5 .|2 . . . . 0", '1 5 6 3 4 1 2 5'],
      B: ["3' . 2' . 1' .|5 . . . 6 5|6 . 1' . 6 .|5 . 3 . . .|1' . 2' . 1' 6|5 . 6 . 3 .|2 . 3 5 . 2|1 . . . . 0", '6 3 4 1 4 3 2 1'],
      bed: [['harp', 'a.d.e.', -2, .24], ['pad', 'a', -1, .2]], perc: [['ling', 'x.x.x.', .05]] },
    night: { n: '星星睡着了', key: 63, bpm: 52, bar: 6, wet: .5, gain: 0.88, lead: ['kalimba', 'xiao'],
      A: ["3 . 5 5 . .|6 . 5 3 . .|2 . 3 1 . .|5, . . . . 0|1 . 2 3 . 5|6 . . 5 . 3|2 . 3 2 . 1|2 . . . . 0", '1 6 4 1 6 2 5 5'],
      B: ["1' . 6 1' . .|5 . 3 5 . .|6 . 5 2 . 3|1 . . 6, . .|1 . 2 6, . 1|3 . 5 3 . 2|2 . 1 5, . 2|1 . . . . 0", '4 1 2 6 4 1 5 1'],
      bed: [['kalimba', 'a..c..', -1, .3], ['pad', 'a', -1, .24], ['celesta', '.....f', 0, .07]], perc: [] },
    gold: { n: '金山日出', key: 60, bpm: 72, bar: 8, wet: .36, gain: 0.81, lead: ['horn', 'erhu'],
      A: ["1 . . 5 . . . .|6 . 5 3 5 . . .|1' . . 6 5 . 6 .|5 . . . . . 0 0|6 . . 1' 2' . 1' .|3' . 2' 1' 6 . . .|5 . 6 . 1' . 3' .|2' . . . . . 0 0", '1 1 4 1 6 4 5 5'],
      B: ["3' . . 2' 1' . 2' .|5 . . . 2' . . .|3' . 5' . 3' . 2' 1'|1' . . 5 . . . .|6 . 1' . 2' . 3' .|2' . . 1' 6 . 5 6|1' . . . . . . .|. . . . 0 0 0 0", '4 5 6 1 4 5 1 1'],
      bed: [['pad', 'a', -1, .28], ['yangqin', 'a.c.d.e.f.e.d.c.', -1, .2]], perc: [['drum', 'x.......x...x...', .3], ['bowlhit', 'x...............', .1]] }
  };
  const DEG = [0, 2, 4, 5, 7, 9, 11], semi = d => DEG[((d - 1) % 7 + 7) % 7] + 12 * Math.floor((d - 1) / 7), PENTA = [0, 2, 4, 7, 9], RATE = 32000;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  /* 简谱转成 [第几格, 半音, 几格长] */
  function read(str) {
    const out = []; let i = 0; for (const w of str.replace(/\|/g, ' ').split(/\s+/)) { if (w === '.') { if (out.length && !out.cut) out[out.length - 1][2]++; } else if (w === '0') out.cut = true; else { out.cut = false; out.push([i, semi(+w[0]) + 12 * ((w.match(/'/g) || []).length - (w.match(/,/g) || []).length), 1]); } i++; }
    return { notes: out, len: i };
  }
  for (const s of Object.values(SONGS)) for (const k of ['A', 'B']) { const q = read(s[k][0]); s[k] = { ...q, c: s[k][1].split(' ').map(Number) }; }
  /* 曲式：前奏、A、A 换乐器、B、A 加和声、间奏；一圈一两分钟 */
  const FORM = [['A', null, 2], ['A', 0], ['A', 1], ['B', 0], ['A', 0, 0, 1], ['B', 1, 0, 1], ['A', 1]];

  /* 弹拨和敲击类：先按泛音算好一段波形存着，放的时候只是播放，手机不累 */
  const STR = (n, pos, tilt) => Array.from({ length: n }, (_, i) => [i + 1, Math.abs(Math.sin(Math.PI * (i + 1) * pos)) / (i + 1) ** tilt]);
  const VOICE = { // 泛音表 [倍数, 强度]，基音衰减，高音衰减得多快，时长，拨弦声
    zheng: [STR(14, .17, 1), 1.5, .5, 2.8, .05], pipa: [STR(16, .11, .8), 3.6, .7, 1.3, .12], sanxian: [STR(12, .14, .9), 4.6, .8, 1.1, .16], guqin: [STR(9, .25, 1.4), .8, .5, 4, .04], harp: [STR(8, .35, 1.6), 1.7, .7, 2.6, .02],
    yangqin: [STR(12, .1, 1).flatMap(([m, a]) => [[m, a * .6], [m * 1.0025, a * .5]]), 2, .45, 2.4, .08], celesta: [[[1, 1], [2, .12], [4, .28], [6.3, .05]], 2.3, .9, 2.2, .02], kalimba: [[[1, 1], [2, .1], [5.42, .14], [8.6, .04]], 2.6, 1.4, 2, .05],
    bowl: [[[1, 1], [1.004, .7], [2.71, .5], [5.1, .22], [8.1, .07]], .55, .32, 5, 0]
  };
  const DRUMS = {
    wood: [.09, (t, r) => Math.sin(6.283 * 880 * t) * Math.exp(-t * 60) + r * Math.exp(-t * 300) * .3], block: [.1, t => (Math.sin(6.283 * 620 * t) + .5 * Math.sin(6.283 * 1010 * t)) * Math.exp(-t * 48)], shaker: [.09, (t, r, h) => h * Math.min(1, t * 90) * Math.exp(-t * 48)],
    drum: [.5, (t, r) => Math.sin(6.283 * (78 * t + 2.2 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 8) + r * Math.exp(-t * 90) * .15], ling: [1.1, t => (Math.sin(6.283 * 3150 * t) + .6 * Math.sin(6.283 * 4790 * t)) * Math.exp(-t * 5)],
    drop: [.16, t => Math.sin(6.283 * (900 * t + 2600 * t * t)) * Math.exp(-t * 30) * Math.min(1, t * 400)], bowlhit: [4, t => (Math.sin(6.283 * 131 * t) + .5 * Math.sin(6.283 * 355 * t)) * Math.exp(-t * 1.1) * Math.min(1, t * 200)]
  };

  function create(ac, dest) {
    let plan = null; const bufs = new Map(), bus = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(), rev = ac.createConvolver(); bus.connect(dry); bus.connect(rev); rev.connect(wet); dry.connect(dest); wet.connect(dest);
    { const L = Math.round(ac.sampleRate * 2.2), b = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let z = 0; for (let i = 0; i < L; i++) { const t = i / L, k = .55 - .42 * t; z += k * (Math.random() * 2 - 1 - z); d[i] = z * (1 - t) ** 3 * Math.min(1, i / 500); } } rev.buffer = b; }
    const wave = a => ac.createPeriodicWave(new Float32Array(a.length + 1), new Float32Array([0, ...a])), W = { dizi: wave([1, .55, .34, .2, .1, .05]), xiao: wave([1, .12, .22, .04, .03]), erhu: wave([1, .75, .6, .5, .36, .3, .2, .16, .1, .07]), horn: wave([1, .6, .34, .16, .07, .03]), pad: wave([1, .3, .16, .07, .03]) };
    const hiss = (() => { const b = ac.createBuffer(1, RATE, RATE), d = b.getChannelData(0); for (let i = 0; i < RATE; i++) d[i] = Math.random() * 2 - 1; return b; })();
    function store(key, n, fill) { let b = bufs.get(key); if (b) return b; b = ac.createBuffer(1, n, RATE); const d = b.getChannelData(0); fill(d); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= .8 / m; const f = Math.min(900, n); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; bufs.set(key, b); return b; }
    function tone(k, base) {
      const [P, dec, hi, len, tick] = VOICE[k]; return store(k + base, Math.round(RATE * len), d => {
        const f = hz(base), up = 2 ** ((base - 60) / 24); for (const [m, a] of P) { const w = 6.28318 * f * m * (1 + .00012 * m * m) / RATE; if (w > 2.6) continue; const r = Math.exp(-dec * up * (1 + hi * (m - 1)) / RATE), c = 2 * Math.cos(w) * r, r2 = r * r; let y1 = 0, y2 = -Math.sin(w) * a / r; for (let i = 0; i < d.length; i++) { const y = c * y1 - r2 * y2; d[i] += y; y2 = y1; y1 = y; } }
        for (let i = 0; i < 40; i++) d[i] *= i / 40; for (let i = 0; i < 500; i++) d[i] += (Math.random() * 2 - 1) * tick * Math.exp(-i / 90); });
    }
    const beat = k => { const [len, f] = DRUMS[k]; return store(k, Math.round(RATE * len), d => { let p = 0; for (let i = 0; i < d.length; i++) { const r = Math.random() * 2 - 1; d[i] = f(i / RATE, r, r - p); p = r; } }); };
    /* 先排一遍，记下要用哪些音色，再一格一格算好，免得开头卡一下 */
    function warm(key) { plan = new Map(); const s = start(key, 0), list = plan; try { s.all(); } finally { plan = null; s.drop(); } const todo = [...list.values()]; return () => { const f = todo.shift(); if (f) f(); return !todo.length; }; }
    function play(buf, t, v, rate, to) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(to); s.start(t); }
    /* 长音：笛、箫、二胡、号、笙 */
    function sing(k, m, t, d, v, to, from) {
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), q = hz(m), e = t + d, slow = k === 'horn' ? .16 : k === 'erhu' ? .07 : k === 'xiao' ? .1 : .035, rel = k === 'dizi' ? .09 : .2; o.setPeriodicWave(W[k]); f.type = 'lowpass'; f.frequency.value = k === 'erhu' ? 2600 : k === 'horn' ? 1100 : k === 'xiao' ? 2200 : 5200; f.Q.value = k === 'erhu' ? 1.6 : .4;
      o.frequency.setValueAtTime(from && k !== 'horn' ? hz(m + Math.max(-2, Math.min(2, from - m))) : q * .985, t); o.frequency.exponentialRampToValueAtTime(q, t + (k === 'erhu' ? .09 : .045));
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + slow); g.gain.setTargetAtTime(v * .78, t + slow, .35); g.gain.setTargetAtTime(0, Math.max(t + slow, e - .03), rel / 3); o.connect(f); f.connect(g); g.connect(to);
      if (d > .4 && k !== 'horn') { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = k === 'erhu' ? 5.8 : 5; a.gain.setValueAtTime(0, t); a.gain.setValueAtTime(0, t + .22); a.gain.linearRampToValueAtTime(q * (k === 'erhu' ? .0085 : .005), t + .6); l.connect(a); a.connect(o.frequency); l.start(t); l.stop(e + rel); }
      if (k === 'dizi' || k === 'xiao') { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), h = ac.createGain(); n.buffer = hiss; n.loop = true; b.type = 'bandpass'; b.frequency.value = Math.min(9000, q * 2); b.Q.value = 2.5; h.gain.setValueAtTime(v * .5, t); h.gain.setTargetAtTime(v * .12, t, .05); h.gain.setTargetAtTime(0, e, .03); n.connect(b); b.connect(h); h.connect(to); n.start(t, Math.random() * .5); n.stop(e + rel); }
      o.start(t); o.stop(e + rel * 1.6);
    }
    function pad(ms, t, d, v, to) { if (plan) return; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1300, t + d * .5); f.frequency.linearRampToValueAtTime(600, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(1, d * .4)); g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d * 1.15); f.connect(g); g.connect(to); ms.forEach((m, i) => { const o = ac.createOscillator(); o.setPeriodicWave(W.pad); o.frequency.value = hz(m); o.detune.value = i % 2 ? 5 : -5; o.connect(f); o.start(t); o.stop(t + d * 1.15 + .05); }); }
    const LEAD = { zheng: .95, pipa: 1.7, yangqin: 1.6, celesta: .6, kalimba: .62, dizi: 1.25, xiao: .55, erhu: 1.6, horn: .8 }; // 当主旋律时拉平响度
    const LONG = { dizi: .2, xiao: .34, erhu: .2, horn: .34 };
    function note(k, m, t, d, v, to, from) { if (LONG[k]) return plan ? 0 : sing(k, m, t, d * .96, v * LONG[k], to, from); const base = Math.round(m / 3) * 3; if (plan) { plan.set(k + base, () => tone(k, base)); return; } play(tone(k, base), t, v, 2 ** ((m - base) / 12), to); }

    /* 一首在放的曲子：自己的音量，换曲时淡出 */
    function start(key, at, pos) {
      const S = SONGS[key], g = ac.createGain(), end = ac.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(S.gain, at + (pos ? .4 : 1.2)); g.connect(end); end.connect(bus); if (!plan) { wet.gain.setTargetAtTime(S.wet * 2.4, at, .4); dry.gain.setTargetAtTime(1 - S.wet * .35, at, .4); }
      let [sec, bar] = pos || [0, 0], when = at + .15, last = 0, mark = [];
      const soft = d => { const k = (d - 1) % 7; return semi(d + (k === 3 || k === 6 ? 1 : 0)); }; // 和弦里的 4 和 7 换成相邻的五声音，不和旋律顶着
      const chord = d => { const o = d >= 5 ? 12 : 0, r = semi(d) - o, t = soft(d + 2) - o, f = soft(d + 4) - o; return { a: r, b: f, c: r + 12, d: t + 12, e: f + 12, f: r + 24, tri: [r, f, t + 12] }; };
      function one(pace) {
        const [name, who, cut, duo] = FORM[sec], X = S[name], bars = cut || X.len / S.bar, sl = 30 / S.bpm / pace, T = S.bar * sl, ch = chord(X.c[bar]), jig = () => Math.random() * .014, intro = who === null;
        S.bed.forEach(([k, p, o, v], j) => { if (intro && j > 1) return; if (k === 'pad') return pad(ch.tri.map(x => x + S.key + 12 * o), when, T, v * .32, g); const w = T / p.length; [...p].forEach((c, i) => { if (c !== '.') note(k, S.key + 12 * o + ch[c], when + i * w + jig(), w, v * (i === 0 ? 1 : .72 + Math.random() * .16), g); }); });
        if (!intro) S.perc.forEach(([k, p, v]) => { const w = T / p.length; [...p].forEach((c, i) => { if (c === 'x') if (plan) plan.set(k, () => beat(k)); else play(beat(k), when + i * w + jig() * .5, v * (i ? 1.3 : 1.8), 1, g); }); });
        if (!intro) { const k = S.lead[who], low = (k === 'erhu' || k === 'xiao' || k === 'zheng') && who === 1 && S.key + 12 > 75 ? -12 : 0; for (const [i, m, n] of X.notes) if (i >= bar * S.bar && i < (bar + 1) * S.bar) {
          const t = when + (i - bar * S.bar) * sl + jig(), M = S.key + m + low, v = (.62 + (i % 4 ? 0 : .1)) * (LEAD[k] || 1); note(k, M, t, n * sl, v, g, last); last = M;
          if (duo && n > 1) { let h = M - S.key; const o = Math.floor(h / 12), x = PENTA.indexOf(h - 12 * o); if (x >= 0) note(S.bed[0][0] === 'pad' ? 'harp' : LONG[S.bed[0][0]] ? 'harp' : S.bed[0][0], S.key + 12 * (o + (x < 2 ? -1 : 0)) + PENTA[(x + 3) % 5], t + .02, n * sl, .24, g); }
        } }
        mark.push([when, sec, bar]); while (mark.length > 1 && mark[1][0] <= ac.currentTime) mark.shift(); when += T; if (++bar >= bars) { bar = 0; if (++sec >= FORM.length) sec = 1; }
      }
      const where = () => { let p = mark[0]; for (const m of mark) if (m[0] <= ac.currentTime) p = m; return p ? [p[1], p[2]] : pos; };
      return { key, run(until, pace = 1) { if (when < ac.currentTime) when = ac.currentTime + .08; while (when < until) one(pace); }, all() { for (let n = 0; n < 2; n++) do one(1); while (sec !== 1 || bar); }, drop() { end.disconnect(); },
        stop(d = .8) { const p = where(), t = ac.currentTime; end.gain.setValueAtTime(1, t); end.gain.setTargetAtTime(0, t, d / 4); setTimeout(() => end.disconnect(), d * 1000 + 600); return p; } };
    }
    return { start, warm };
  }
  return { SONGS, FORM, create };
})();
if (typeof module !== 'undefined') module.exports = Music;
