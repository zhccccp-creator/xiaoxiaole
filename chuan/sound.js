/* 串个锤子 · 声音：音效和音乐都是现场合成的；方言台词用手机自带的语音朗读。 */
const Sound = (() => {
  let ac, out, bgm, timer = 0, step = 0, hot = false;
  const on = { fx: true, music: true, voice: true };

  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
      out = ac.createGain(); out.gain.value = 0.5;
      const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
      bgm = ac.createGain(); bgm.gain.value = 0.22; bgm.connect(c);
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

  /* 背景小曲：五声音阶的拨弦，沸腾时加快 */
  const SEQ = [0, -1, 2, 3, -1, 2, 1, -1, 0, 1, -1, 3, 4, -1, 3, 2, 5, -1, 4, 3, -1, 2, 3, -1, 1, 2, -1, 0, 1, -1, -1, -1];
  function tick() {
    timer = setTimeout(tick, hot ? 120 : 205);
    if (!on.music || !ac || ac.state !== 'running') return;
    const n = SEQ[step % SEQ.length];
    if (n >= 0) tone(P[n] / 2, 0, 0.35, 'triangle', 0.5, 0, bgm);
    if (step % 4 === 0) tone([131, 131, 98, 110][(step >> 3) % 4], 0, 0.3, 'sine', 0.8, 0, bgm);
    step++;
  }
  const music = play => { clearTimeout(timer); if (play) tick(); };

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
  return { on, unlock, fx, music, voice, quiet, LINES, set hot(v) { hot = v; } };
})();
