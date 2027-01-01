/* 渲染：node r.js chars.js 名字,名字|- 高度 倍数 输出目录   （- 表示全部） */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const d = __dirname + '/';
const M = require(path.resolve(process.argv[2])), names = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',') : Object.keys(M), H = +(process.argv[4] || 300), SS = +(process.argv[5] || 1), out = path.resolve(process.argv[6] || 'out');
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const L = fs.readFileSync(d + 'lib.glsl', 'utf8'), t0 = Date.now(), q = names.filter(k => M[k]);
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage(); p.setDefaultTimeout(0); let k; while (k = q.shift()) {
      const m = M[k], [x0, y0, x1, y1] = m.box, W = Math.round(H * (m.h || 1) * (x1 - x0) / (y1 - y0)), hh = Math.round(H * (m.h || 1)), E = fs.readFileSync(d + (m.main || 'main.glsl'), 'utf8');
      const r = await p.evaluate(async ({ src, W, H, SS, cam, box }) => {
        const c = document.createElement('canvas'); c.width = W * SS; c.height = H * SS; const g = c.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, alpha: true }); const s = (t, x) => { const o = g.createShader(t); g.shaderSource(o, x); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; }; const P = g.createProgram();
        try { g.attachShader(P, s(g.VERTEX_SHADER, '#version 300 es\nin vec2 v;void main(){gl_Position=vec4(v,0,1);}')); g.attachShader(P, s(g.FRAGMENT_SHADER, src)); } catch (e) { return { err: e.message }; } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return { err: g.getProgramInfoLog(P) }; g.useProgram(P);
        const B = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, B); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, W * SS, H * SS); const U = n => g.getUniformLocation(P, n); g.uniform2f(U('R'), W * SS, H * SS); g.uniform4f(U('cam'), ...cam); g.uniform4f(U('box'), ...box);
        g.enable(g.SCISSOR_TEST); const st = 48; for (let y = 0; y < H * SS; y += st) { g.scissor(0, y, W * SS, st); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); await new Promise(r => setTimeout(r)); }
        const z = document.createElement('canvas'); z.width = W; z.height = H; const x = z.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H); const u = z.toDataURL('image/png'); g.getExtension('WEBGL_lose_context').loseContext(); return { u };
      }, { src: L + (m.pre || '') + m.ob + '\n' + E, W, H: hh, SS, cam: [(m.pitch ?? 7) * Math.PI / 180, (m.yaw ?? -14) * Math.PI / 180, 0, 0], box: m.box });
      if (r.err) console.log('!!', k, r.err.slice(0, 600)); else fs.writeFileSync(path.join(out, k + '.png'), Buffer.from(r.u.split(',')[1], 'base64'));
    }
  })); console.log(names.length, '个', ((Date.now() - t0) / 1000).toFixed(1) + 's'); await b.close();
})();
