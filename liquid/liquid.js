// Liquid-metal logo, vanilla port of paper-design/liquid-logo (PolyForm Shield 1.0.0,
// https://github.com/paper-design/liquid-logo). Fragment shader in frag.glsl is theirs, with the two
// colours turned into uniforms so the metal can take Cariño's palette.
(() => {
  const VERT = `#version 300 es
precision mediump float;
in vec2 a_position; out vec2 vUv;
void main(){ vUv = .5 * (a_position + 1.); gl_Position = vec4(a_position, 0., 1.); }`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fragP;
  const loadFrag = () => fragP || (fragP = fetch('liquid/frag.glsl').then(r => r.text()));
  const hexv = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  // black shape on white -> height field (distance-to-edge via a Poisson solve), as in the original
  function heightField(ctx, w, h) {
    const px = ctx.getImageData(0, 0, w, h).data, n = w * h;
    const inside = new Uint8Array(n), edge = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], a = px[i * 4 + 3]; inside[i] = (a === 0 || (r === 255 && g === 255 && b === 255)) ? 0 : 1; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!inside[i]) continue;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !inside[i - 1] || !inside[i + 1] || !inside[i - w] || !inside[i + w] ||
          !inside[i - w - 1] || !inside[i - w + 1] || !inside[i + w - 1] || !inside[i + w + 1]) edge[i] = 1;
    }
    let u = new Float32Array(n), v = new Float32Array(n);
    for (let it = 0; it < 220; it++) {
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x; if (!inside[i] || edge[i]) { v[i] = 0; continue; }
        v[i] = (0.01 + u[i + 1] + u[i - 1] + u[i + w] + u[i - w]) / 4;
      }
      const t = u; u = v; v = t;
    }
    let max = 0; for (let i = 0; i < n; i++) if (u[i] > max) max = u[i];
    const out = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      const g = inside[i] ? 255 * (1 - Math.pow(u[i] / max, 2)) : 255;
      out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = g; out[i * 4 + 3] = 255;
    }
    return out;
  }

  async function make(canvas, opts) {
    const { draw, w, h, c1 = '#f8f8ff', c2 = '#1a1a1a', params = {} } = opts;
    const P = { patternScale: 2, refraction: .015, edge: .4, patternBlur: .005, liquid: .07, speed: .3, ...params };
    const mask = document.createElement('canvas'); mask.width = w; mask.height = h;
    const mx = mask.getContext('2d', { willReadFrequently: true }); mx.fillStyle = '#fff'; mx.fillRect(0, 0, w, h);
    await draw(mx, w, h);
    const field = heightField(mx, w, h);
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    const frag = await loadFrag();
    const sh = (src, t) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(VERT, gl.VERTEX_SHADER)); gl.attachShader(pr, sh(frag, gl.FRAGMENT_SHADER)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);
    const U = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name; U[n] = gl.getUniformLocation(pr, n); }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a_position'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, field);
    gl.uniform1i(U.u_image_texture, 0);
    Object.entries({ u_patternScale: P.patternScale, u_refraction: P.refraction, u_edge: P.edge, u_patternBlur: P.patternBlur, u_liquid: P.liquid }).forEach(([k, v]) => gl.uniform1f(U[k], v));
    gl.uniform3fv(U.u_c1, hexv(c1)); gl.uniform3fv(U.u_c2, hexv(c2));

    function size() {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(2, Math.round(r.width * d)); canvas.height = Math.max(2, Math.round(r.height * d));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(U.u_ratio, canvas.width / canvas.height); gl.uniform1f(U.u_img_ratio, w / h);
    }
    size(); new ResizeObserver(size).observe(canvas);
    let t = 0, last = performance.now(), raf = 0, vis = true, boost = 0;
    const frame = now => { raf = 0; t += (now - last) * P.speed * (1 + boost); last = now; gl.uniform1f(U.u_time, t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (vis && !reduce) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(canvas);
    frame(performance.now());
    canvas.dataset.live = '1';
    return { setBoost(v) { boost = v; }, setColors(a, b) { gl.uniform3fv(U.u_c1, hexv(a)); gl.uniform3fv(U.u_c2, hexv(b)); if (reduce) frame(performance.now()); } };
  }

  const heartDraw = (ctx, w, h) => new Promise(res => { const i = new Image(); i.onload = () => { ctx.drawImage(i, 0, 0, w, h); res(); }; i.src = 'liquid/heart.svg'; });
  const heart2Draw = (ctx, w, h) => new Promise(res => { const i = new Image(); i.onload = () => { ctx.drawImage(i, 0, 0, w, h); res(); }; i.src = 'liquid/heart2.svg'; });
  const barDraw = (ctx, w, h) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); };
  const wordDraw = (ctx, w, h) => { ctx.fillStyle = '#000'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; let f = 100; ctx.font = `800 ${f}px Montserrat, sans-serif`; f = f * (w * .92) / ctx.measureText('CARIÑO').width; ctx.font = `800 ${f}px Montserrat, sans-serif`; ctx.fillText('CARIÑO', w / 2, h * .54); };

  window.CarinoLiquid = { make, heartDraw, heart2Draw, barDraw, wordDraw };
})();
