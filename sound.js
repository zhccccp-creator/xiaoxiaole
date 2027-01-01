/* 声音：全部用 WebAudio 现场合成，五声音阶，没有外部素材 */
const Snd = (() => {
  let ac, out, fxg, mug, noise, timer, shift = 1; /* 音效跟着当前曲子的调走 */ const on = { sound: true, music: true }; let pace = 1, playing = false;
  const N = i => shift * 261.63 * 2 ** ([0, 2, 4, 7, 9][((i % 5) + 5) % 5] / 12 + Math.floor(i / 5));
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    fxg = ac.createGain(); fxg.connect(out); mug = ac.createGain(); mug.connect(out); apply();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = noise.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    timer = setInterval(tick, 60);
  }
  function apply() { if (ac) { fxg.gain.value = on.sound ? .8 : 0; mug.gain.value = on.music ? .42 : 0; } }
  function pluck(f, t = 0, v = .3, d = .5, type = 'triangle', to = fxg) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = Math.max(ac.currentTime, ac.currentTime + t); o.type = type; o.frequency.setValueAtTime(f * 1.012, s); o.frequency.exponentialRampToValueAtTime(f, s + .04); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g); g.connect(to); o.start(s); o.stop(s + d + .05); }
  function slide(a, b, t, d, v = .25, type = 'sine') { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(a, s); o.frequency.exponentialRampToValueAtTime(b, s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g); g.connect(fxg); o.start(s); o.stop(s + d); }
  function wash(t, d, a, b, v = .3) { if (!ac) return; const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + t; n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(a, s); f.frequency.exponentialRampToValueAtTime(b, s + d); g.gain.setValueAtTime(.001, s); g.gain.linearRampToValueAtTime(v, s + d * .3); g.gain.exponentialRampToValueAtTime(.001, s + d); n.connect(f); f.connect(g); g.connect(fxg); n.start(s); n.stop(s + d); }
  /* 配乐在 music.js：一个背景一首；换背景淡出换曲，暂停后从原来那一小节接着放 */
  let band, song, want = '', heat, warmed = ''; const spot = {};
  function hush(d) { if (song) { spot[song.key] = song.stop(d); song = null; } }
  function tick() {
    if (!playing || !on.music) return hush(.3); if (ac.state !== 'running' || !want) return; band ||= Music.create(ac, mug);
    if (song && song.key !== want) { hush(1.2); delete spot[want]; }
    if (!song) { if (warmed !== want) { if (!heat || heat.key !== want) heat = { key: want, go: band.warm(want) }; let done = false; for (const t = performance.now(); !done && performance.now() - t < 9;) done = heat.go(); if (!done) return; warmed = want; } shift = 2 ** ((((Music.SONGS[want].key % 12) + 6) % 12 - 6) / 12); song = band.start(want, ac.currentTime, spot[want]); }
    song.run(ac.currentTime + .5, pace);
  }
  return {
    on, init, apply, music(p, s = 1) { playing = p; pace = s > 1.1 ? 1 + (s - 1.1) * .6 : 1; if (ac) tick(); }, scene(k) { want = k; }, get now() { return song ? song.key : ''; },
    tap() { pluck(N(7), 0, .15, .12); }, swap() { slide(420, 620, 0, .09, .12); }, no() { pluck(N(-3), 0, .2, .15); pluck(N(-4), .08, .2, .2); },
    match(ch) { const b = Math.min(ch + 2, 13); pluck(N(b), 0, .3); pluck(N(b + 2), .05, .25); pluck(N(b + 4), .1, .2); wash(0, .1, 2600, 1800, .12); },
    land() { slide(170, 90, 0, .07, .16); }, make() { [5, 7, 9, 12].forEach((n, i) => pluck(N(n), i * .05, .22, .5)); }, jar() { wash(0, .18, 1400, 500, .5); slide(240, 90, 0, .16, .3, 'square'); },
    row() { wash(0, .45, 900, 5200, .45); pluck(N(10), 0, .2); }, col() { slide(300, 1700, 0, .35, .16, 'sawtooth'); wash(.1, .3, 3000, 900, .3); },
    cross() { [0, .07, .14].forEach((t, i) => { pluck(N(5 + i * 3), t, .3, .5, 'square'); }); wash(0, .5, 700, 5000, .5); }, mega() { this.cross(); wash(.1, .8, 200, 2500, .7); },
    snake() { wash(0, 1.1, 5200, 3400, .28); for (let i = 0; i < 9; i++) pluck(N(3 + i), .12 + i * .1, .16, .2); }, wind() { wash(0, 1.5, 260, 1500, .9); wash(.2, 1.3, 1200, 300, .5); },
    bomb() { slide(160, 40, 0, .5, .6); wash(0, .5, 2400, 200, .9); }, roll() { for (let i = 0; i < 6; i++) slide(150 + i * 25, 90, i * .08, .09, .3); wash(0, .6, 300, 900, .4); },
    scoop() { wash(0, .5, 700, 2600, .4); for (let i = 0; i < 6; i++) slide(400 + i * 90, 700 + i * 110, .1 + i * .06, .06, .14); }, face() { wash(0, .2, 3000, 6000, .4); [6, 9, 13].forEach((n, i) => pluck(N(n), .05 + i * .06, .25, .3, 'square')); }, hot() { wash(0, .7, 500, 4000, .5); slide(200, 900, 0, .4, .14, 'sawtooth'); },
    gift() { [5, 7, 9, 10, 12, 14, 15, 17, 20].forEach((n, i) => pluck(N(n), i * .13, .3, 1.4)); },
    order() { [5, 8, 10, 13, 15].forEach((n, i) => pluck(N(n), i * .07, .26, .7)); }, stage() { [0, 5, 10].forEach((n, i) => pluck(N(n), i * .13, .35, 1, 'triangle')); wash(.2, 1, 3000, 6000, .15); }, /* 背景里的自然声：蝉、燕子、落叶、风雪、虫鸣、钟 */
    amb(k) {
      if (!ac || !on.sound || ac.state !== 'running') return; if (k === 'spring') { let t = 0; for (let i = 0; i < 7; i++) { const f = 3000 + Math.random() * 1600; slide(f, f * (Math.random() < .5 ? 1.35 : .75), t, .07, .035); t += .08 + Math.random() * .1; } }
      else if (k === 'summer') { for (let n = 0; n < 2; n++) { const s = ac.currentTime + n * 1.7, o = ac.createOscillator(), a = ac.createGain(), m = ac.createOscillator(), d = ac.createGain(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(3700, s); o.frequency.linearRampToValueAtTime(4300, s + .5); o.frequency.setValueAtTime(4300, s + 1.1); o.frequency.linearRampToValueAtTime(3300, s + 1.6); m.type = 'square'; m.frequency.value = 74; d.gain.value = .5; a.gain.value = .5; m.connect(d); d.connect(a.gain); b.type = 'bandpass'; b.frequency.value = 4300; b.Q.value = 3; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(.05, s + .5); g.gain.setValueAtTime(.05, s + 1.1); g.gain.linearRampToValueAtTime(.0001, s + 1.65); o.connect(a); a.connect(b); b.connect(g); g.connect(fxg); o.start(s); m.start(s); o.stop(s + 1.7); m.stop(s + 1.7); } }
      else if (k === 'autumn') { wash(0, 1.8, 1500, 700, .07); wash(.7, 1.4, 2600, 1200, .04); } else if (k === 'winter') wash(0, 2.8, 380, 620, .13); else if (k === 'night') for (let i = 0; i < 9; i++) slide(4100, 4000, Math.floor(i / 3) * .5 + i % 3 * .06, .04, .025); else if (k === 'gold') { pluck(N(0), 0, .1, 3, 'sine'); pluck(N(5) * 1.01, 0, .05, 2.4, 'sine'); }
    }, drum(hit) { slide(hit ? 190 : 120, 45, 0, hit ? .22 : .16, hit ? .5 : .28); if (hit) { wash(0, .5, 5200, 3800, .3); pluck(N(10), 0, .15, .4, 'square'); } else wash(0, .05, 900, 400, .2); }, tickk() { pluck(N(12), 0, .16, .08, 'square'); }, end() { [10, 9, 8, 7, 5].forEach((n, i) => pluck(N(n), i * .13, .3, .9)); }
  };
})();
