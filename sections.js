/* inisialisasi animasi dan efek halaman */
(() => {
  const sec   = document.getElementById('about');
  const track = document.getElementById('aboutTrack') || sec;
  const stage = document.getElementById('curveStage');

  /* latar kontur topografi webgl */
  const initTopo = (canvasId = 'aboutTopoCanvas', hostSec = sec, customOpts = {}) => {
    const canvas = document.getElementById(canvasId);
    const host   = canvas?.parentElement;
    if (!canvas || !host) return;

    const OPTS = {
      lineColor: [0.68, 0.62, 0.58], // warm stone gray (clearly visible on #0e0b0a)
      lineOpacity: 0.68,
      levels: 12,
      speed: 0.45,
      scale: 1,
      range: 0.95,
      ...customOpts
    };

    const gl = canvas.getContext('webgl', {
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      antialias: false
    });

    const createWebGLRenderer = (ctx) => {
      if (!ctx || !ctx.getExtension('OES_standard_derivatives')) return null;

      const compile = (type, src) => {
        const sh = ctx.createShader(type);
        if (!sh) return null;
        ctx.shaderSource(sh, src);
        ctx.compileShader(sh);
        if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
          console.warn('[topo] shader error:', ctx.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };

      const vs = compile(ctx.VERTEX_SHADER, `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`);
      const fs = compile(ctx.FRAGMENT_SHADER, `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 size;
uniform float dpr;
uniform float feature;
uniform float z;
uniform float uStep;
uniform float range;
uniform vec3 color;
uniform float lineOpacity;

vec3 mod289v(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
float mod289f(float x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
float perm(float x) { return mod289f(((x * 34.0) + 10.0) * x); }

float grad(float hash, float x, float y, float z) {
  float h = floor(fract(hash * (1.0 / 16.0)) * 16.0);
  float u = h < 8.0 ? x : y;
  float v = h < 4.0 ? y : (h == 12.0 || h == 14.0 ? x : z);
  float s1 = fract(h * 0.5) < 0.25 ? u : -u;
  float s2 = fract(floor(h * 0.5) * 0.5) < 0.25 ? v : -v;
  return s1 + s2;
}

float noise(vec3 p) {
  vec3 cell = mod289v(floor(p));
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float A = perm(cell.x) + cell.y;
  float AA = perm(A) + cell.z;
  float AB = perm(A + 1.0) + cell.z;
  float B = perm(cell.x + 1.0) + cell.y;
  float BA = perm(B) + cell.z;
  float BB = perm(B + 1.0) + cell.z;
  return mix(
    mix(
      mix(grad(perm(AA), f.x, f.y, f.z), grad(perm(BA), f.x - 1.0, f.y, f.z), u.x),
      mix(grad(perm(AB), f.x, f.y - 1.0, f.z), grad(perm(BB), f.x - 1.0, f.y - 1.0, f.z), u.x),
      u.y
    ),
    mix(
      mix(grad(perm(AA + 1.0), f.x, f.y, f.z - 1.0), grad(perm(BA + 1.0), f.x - 1.0, f.y, f.z - 1.0), u.x),
      mix(grad(perm(AB + 1.0), f.x, f.y - 1.0, f.z - 1.0), grad(perm(BB + 1.0), f.x - 1.0, f.y - 1.0, f.z - 1.0), u.x),
      u.y
    ),
    u.z
  );
}

void main() {
  vec2 point = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / dpr;
  vec2 n = point / feature;
  float value = noise(vec3(n, z)) * 1.1 + noise(vec3(n * 2.1, z * 1.7)) * 0.45;
  float level = (value + range) / uStep;
  float nearest = floor(level + 0.5);
  float slope = length(vec2(dFdx(level), dFdy(level)));
  float pixels = abs(level - nearest) / max(slope, 1e-6);
  bool major = mod(nearest, 5.0) == 0.0;
  float width = max(1.0, (major ? 1.5 : 1.0) * dpr);
  float alpha = slope > 1e-6 ? clamp(width * 0.5 + 0.5 - pixels, 0.0, 1.0) * (major ? 0.85 : 0.4) * lineOpacity : 0.0;
  gl_FragColor = vec4(color * alpha, alpha);
}
`);
      const prog = ctx.createProgram();
      if (!vs || !fs || !prog) return null;
      ctx.attachShader(prog, vs);
      ctx.attachShader(prog, fs);
      ctx.linkProgram(prog);
      if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) return null;

      ctx.useProgram(prog);
      const buf = ctx.createBuffer();
      ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
      ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
      const posLoc = ctx.getAttribLocation(prog, 'position');
      ctx.enableVertexAttribArray(posLoc);
      ctx.vertexAttribPointer(posLoc, 2, ctx.FLOAT, false, 0, 0);

      const uSize    = ctx.getUniformLocation(prog, 'size');
      const uDpr     = ctx.getUniformLocation(prog, 'dpr');
      const uFeature = ctx.getUniformLocation(prog, 'feature');
      const uZ       = ctx.getUniformLocation(prog, 'z');
      const uStep    = ctx.getUniformLocation(prog, 'uStep');
      const uRange   = ctx.getUniformLocation(prog, 'range');
      const uColor   = ctx.getUniformLocation(prog, 'color');
      const uOpacity = ctx.getUniformLocation(prog, 'lineOpacity');

      ctx.uniform1f(uRange, OPTS.range);

      return (w, h, dpr, elapsed) => {
        const pw = Math.max(1, Math.round(w * dpr));
        const ph = Math.max(1, Math.round(h * dpr));
        ctx.viewport(0, 0, pw, ph);
        ctx.uniform2f(uSize, pw, ph);
        ctx.uniform1f(uDpr, dpr);
        ctx.uniform1f(uFeature, 280 * OPTS.scale);
        ctx.uniform1f(uZ, 0.00005 * elapsed * OPTS.speed);
        ctx.uniform1f(uStep, 1.9 / Math.max(2, Math.round(OPTS.levels)));
        ctx.uniform3f(uColor, OPTS.lineColor[0], OPTS.lineColor[1], OPTS.lineColor[2]);
        ctx.uniform1f(uOpacity, OPTS.lineOpacity);
        ctx.clearColor(0, 0, 0, 0);
        ctx.clear(ctx.COLOR_BUFFER_BIT);
        ctx.drawArrays(ctx.TRIANGLES, 0, 3);
      };
    };

    let activeCanvas = canvas;
    const create2DRenderer = () => {
      // Replace canvas if WebGL context already bound to it
      let c2d = activeCanvas.getContext('2d');
      if (!c2d) {
        const fresh = document.createElement('canvas');
        fresh.id = activeCanvas.id;
        activeCanvas.replaceWith(fresh);
        activeCanvas = fresh;
        c2d = fresh.getContext('2d');
      }
      if (!c2d) return null;
      const hash = (x, y, z) => {
        const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
        return h - Math.floor(h);
      };
      const vnoise = (x, y, z) => {
        const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
        const fx = x - ix, fy = y - iy, fz = z - iz;
        const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
        const lerp = (a, b, t) => a + (b - a) * t;
        const n00 = lerp(hash(ix, iy, iz), hash(ix + 1, iy, iz), ux);
        const n10 = lerp(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), ux);
        const n01 = lerp(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), ux);
        const n11 = lerp(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), ux);
        return lerp(lerp(n00, n10, uy), lerp(n01, n11, uy), uz) * 2 - 1;
      };
      return (cw, ch, cdpr, elapsed) => {
        const pw = Math.max(1, Math.round(cw * cdpr));
        const ph = Math.max(1, Math.round(ch * cdpr));
        if (c2d.canvas.width !== pw || c2d.canvas.height !== ph) {
          c2d.canvas.width = pw; c2d.canvas.height = ph;
        }
        c2d.clearRect(0, 0, pw, ph);
        const cell = 14 * cdpr;
        const cols = Math.ceil(pw / cell) + 1;
        const rows = Math.ceil(ph / cell) + 1;
        const feat = 280 * OPTS.scale * cdpr;
        const z = 0.00005 * elapsed * OPTS.speed;
        const grid = new Float32Array(cols * rows);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = (c * cell) / feat, ny = (r * cell) / feat;
            grid[r * cols + c] = vnoise(nx, ny, z) * 1.1 + vnoise(nx * 2.1, ny * 2.1, z * 1.7) * 0.45;
          }
        }
        const levels = Math.max(2, Math.round(OPTS.levels));
        const stepSize = 1.9 / levels;
        const [cr, cg, cb] = OPTS.lineColor.map((v) => Math.round(v * 255));
        for (let li = -levels; li <= levels; li++) {
          const thr = li * stepSize;
          const major = li % 5 === 0;
          c2d.strokeStyle = `rgba(${cr},${cg},${cb},${((major ? 0.85 : 0.4) * OPTS.lineOpacity).toFixed(3)})`;
          c2d.lineWidth = Math.max(1, (major ? 1.5 : 1) * cdpr);
          c2d.beginPath();
          for (let r = 0; r < rows - 1; r++) {
            for (let c = 0; c < cols - 1; c++) {
              const i = r * cols + c;
              const a = grid[i], b = grid[i + 1], d = grid[i + cols + 1], e = grid[i + cols];
              const idx = (a > thr ? 8 : 0) | (b > thr ? 4 : 0) | (d > thr ? 2 : 0) | (e > thr ? 1 : 0);
              if (idx === 0 || idx === 15) continue;
              const x0 = c * cell, y0 = r * cell;
              const top = [x0 + cell * ((thr - a) / (b - a || 1e-6)), y0];
              const right = [x0 + cell, y0 + cell * ((thr - b) / (d - b || 1e-6))];
              const bot = [x0 + cell * ((thr - e) / (d - e || 1e-6)), y0 + cell];
              const left = [x0, y0 + cell * ((thr - a) / (e - a || 1e-6))];
              const seg = (p, q) => { c2d.moveTo(p[0], p[1]); c2d.lineTo(q[0], q[1]); };
              if (idx === 1 || idx === 14) seg(left, bot);
              else if (idx === 2 || idx === 13) seg(bot, right);
              else if (idx === 3 || idx === 12) seg(left, right);
              else if (idx === 4 || idx === 11) seg(top, right);
              else if (idx === 5) { seg(left, top); seg(bot, right); }
              else if (idx === 6 || idx === 9) seg(top, bot);
              else if (idx === 7 || idx === 8) seg(left, top);
              else if (idx === 10) { seg(top, right); seg(left, bot); }
            }
          }
          c2d.stroke();
        }
      };
    };

    const drawGL = createWebGLRenderer(gl) || create2DRenderer();
    if (!drawGL) return;

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      w = rect.width;
      h = rect.height;
      dpr = 0.85 * Math.min(window.devicePixelRatio || 1, 1);
      activeCanvas.width  = Math.max(1, Math.round(w * dpr));
      activeCanvas.height = Math.max(1, Math.round(h * dpr));
      drawGL(w, h, dpr, elapsed);
    };

    let elapsed = 0;
    let last = performance.now();
    let acc = 0;

    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(host);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    let inView = true;
    if (window.IntersectionObserver && hostSec) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          if (w < 2 || h < 2) resize();
          else drawGL(w, h, dpr, elapsed);
        }
      }, { threshold: 0 }).observe(hostSec);
    }

    const htmlEl = document.documentElement;
    if (htmlEl.classList.contains('cxi-run') || htmlEl.classList.contains('bits-run')) {
      const mo = new MutationObserver(() => {
        if (htmlEl.classList.contains('cxi-shown') || htmlEl.classList.contains('bits-done')) {
          if (w < 2 || h < 2) resize();
          else drawGL(w, h, dpr, elapsed);
          if (htmlEl.classList.contains('bits-done')) mo.disconnect();
        }
      });
      mo.observe(htmlEl, { attributes: true, attributeFilter: ['class'] });
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (w >= 2 && h >= 2) drawGL(w, h, dpr, 0);
    if (reducedMotion) return;

    const frame = (now) => {
      const dt = now - last;
      last = now;
      if (inView && !document.hidden) {
        if (w < 2 || h < 2) resize();
        acc += dt;
        if (acc >= 50 && w >= 2 && h >= 2) { // Eka's exact 20fps cadence when idle (0x32 = 50ms)
          elapsed += Math.min(acc, 64);
          acc = 0;
          drawGL(w, h, dpr, elapsed);
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  initTopo('aboutTopoCanvas', sec);
  const workSec = document.getElementById('projects');
  if (workSec) {
    initTopo('workTopoCanvas', workSec, {
      lineColor: [0.66, 0.54, 0.43], // warm taupe contour over #f3e0ca mug cream
      lineOpacity: 0.42
    });
  }

  /* akhir latar kontur topografi webgl */

  /* animasi scroll bagian tentang */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIn  = (t) => t * t * t;

  // Split .about-bio p into character spans for two26-style scroll-scrubbed reveal
  const bioP = sec?.querySelector('.about-bio p');
  const bioChars = [];
  if (bioP) {
    bioP.setAttribute('translate', 'no');
    bioP.classList.add('notranslate');
    const raw = bioP.textContent.trim();
    bioP.textContent = '';
    const tokens = raw.split(/(\s+)/);
    for (const tok of tokens) {
      if (/^\s+$/.test(tok)) {
        bioP.appendChild(document.createTextNode(' '));
      } else {
        const wSpan = document.createElement('span');
        wSpan.className = 'bio-word';
        for (const ch of tok) {
          const cSpan = document.createElement('span');
          cSpan.className = 'bio-ch';
          cSpan.textContent = ch;
          wSpan.appendChild(cSpan);
          bioChars.push(cSpan);
        }
        bioP.appendChild(wSpan);
      }
    }
  }

  const mixRgb = (a, b, t) => [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
  const BIO_DIM   = [118, 110, 104]; // muted warm gray before scroll reaches character
  const BIO_WAVE  = [239,  85,  51]; // #ef5533 Arif orange highlight wave
  const BIO_LIT   = [244, 240, 236]; // #f4f0ec settled readable text

  let currentP = -1;
  let targetP  = 0;
  let raf      = 0;

  const computeTarget = () => {
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const vh   = window.innerHeight || 800;
    const travel = Math.max(1, rect.height + vh * 0.40);
    return clamp01((vh * 0.90 - rect.top) / travel);
  };

  const applyProgress = (p) => {
    if (!stage) return;

    // 1. Title ("About Me"): masuk 0.03 -> 0.18, tetap tampil saat scroll ke Education
    const headIn = easeOut(clamp01((p - 0.03) / 0.15));
    stage.style.setProperty('--head-op', headIn.toFixed(3));
    stage.style.setProperty('--head-y', `${((1 - headIn) * 28).toFixed(1)}px`);
    stage.style.setProperty('--head-sc', (0.94 + headIn * 0.06).toFixed(3));

    // 2. Center photo: naik & scale 0.06 -> 0.21, tetap tampil
    const photoIn = easeOut(clamp01((p - 0.06) / 0.15));
    stage.style.setProperty('--photo-op', photoIn.toFixed(3));
    stage.style.setProperty('--photo-y', `${((1 - photoIn) * 48).toFixed(1)}px`);
    stage.style.setProperty('--photo-sc', (0.92 + photoIn * 0.08).toFixed(3));

    // 3. Left & right columns: masuk dari kiri/kanan (0.09 -> 0.23), tetap tampil
    const sideIn = easeOut(clamp01((p - 0.09) / 0.14));
    const leftX  = -(1 - sideIn) * 120;
    const rightX =  (1 - sideIn) * 120;
    stage.style.setProperty('--side-op', sideIn.toFixed(3));
    stage.style.setProperty('--left-x', `${leftX.toFixed(1)}px`);
    stage.style.setProperty('--right-x', `${rightX.toFixed(1)}px`);

    // 4. Bio character-by-character scroll scrub:
    //    Starts at p = 0.28 (after section stacks/settles at top) and runs slowly until p = 0.82
    if (bioChars.length) {
      const revealP = clamp01((p - 0.28) / 0.54);
      const n = bioChars.length;
      const spread = 12;
      const cursor = revealP * (n + spread);
      for (let i = 0; i < n; i++) {
        const t = clamp01((cursor - i) / spread);
        let rgb;
        if (t <= 0) rgb = BIO_DIM;
        else if (t >= 1) rgb = BIO_LIT;
        else if (t < 0.45) rgb = mixRgb(BIO_DIM, BIO_WAVE, t / 0.45);
        else rgb = mixRgb(BIO_WAVE, BIO_LIT, (t - 0.45) / 0.55);
        bioChars[i].style.color = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      }
    }
  };

  const tick = () => {
    raf = 0;
    targetP = computeTarget();
    if (currentP < 0) currentP = targetP;
    currentP += (targetP - currentP) * 0.16;

    applyProgress(currentP);

    if (Math.abs(targetP - currentP) > 0.001) {
      raf = requestAnimationFrame(tick);
    }
  };

  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  if (sec && stage) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    tick();
  }

  // baris aktif riwayat pendidikan saat scroll
  const eduRows = [...document.querySelectorAll('#education .edu-row')];
  if (eduRows.length >= 2) {
    const updateEduActive = () => {
      const vh = window.innerHeight || 800;
      const r2 = eduRows[1].getBoundingClientRect();
      const atBottom = (window.scrollY + vh) >= (document.documentElement.scrollHeight - 40);
      const secondActive = atBottom || (r2.top + r2.height * 0.5 < vh * 0.62);
      const activeIdx = secondActive ? 1 : 0;
      eduRows.forEach((row, idx) => {
        const on = idx === activeIdx;
        row.classList.toggle('is-active', on);
        row.querySelector('.edu-num')?.classList.toggle('is-active', on);
        row.querySelector('.edu-card')?.classList.toggle('is-active', on);
      });
    };
    window.addEventListener('scroll', updateEduActive, { passive: true });
    window.addEventListener('resize', updateEduActive, { passive: true });
    updateEduActive();
  }

  // tampilkan judul, lalu masuk melalui huruf O
  const pfPortal = document.getElementById('portfolio');
  const pfWord   = document.getElementById('pfWord');
  const pfO      = document.getElementById('pfO');
  if (pfPortal && pfWord && pfO) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let fitScale = 1;
    let centerShift = 0;
    const measureTitle = () => {
      const width = Math.max(1, pfWord.offsetWidth);
      const origin = pfO.offsetLeft + pfO.offsetWidth * 0.5;
      fitScale = Math.min(1, pfPortal.clientWidth * 0.92 / width);
      centerShift = width * 0.5 - origin;
      pfWord.style.setProperty('--pf-origin', `${origin}px`);
    };
    let pfCur = -1, pfRaf = 0;
    const updatePf = () => {
      pfRaf = 0;
      const r = pfPortal.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const travel = Math.max(1, r.height - vh * 0.35);
      const target = clamp01((vh * 0.65 - r.top) / travel);
      if (pfCur < 0 || reducedMotion.matches || target === 1) pfCur = target;
      pfCur += (target - pfCur) * 0.22;

      const enterT  = easeOut(clamp01(pfCur / 0.28));
      const zoomT   = reducedMotion.matches ? 0 : clamp01((pfCur - 0.38) / 0.58);
      const growth  = clamp01((zoomT - 0.18) / 0.82);
      const fadeOut = 1 - clamp01((pfCur - 0.78) / 0.20);
      const bgAlpha = 1 - clamp01((pfCur - 0.70) / 0.26);

      const baseScale = fitScale * (0.96 + enterT * 0.04);
      const scale = baseScale * Math.pow(36, growth * growth);
      const shift = centerShift * (1 - baseScale * (1 - easeOut(clamp01(growth * 2))));
      pfWord.style.setProperty('--pf-sc', scale.toFixed(3));
      pfWord.style.setProperty('--pf-x', `${shift.toFixed(2)}px`);
      pfWord.style.setProperty('--pf-rot', `${(-7 * growth).toFixed(2)}deg`);
      pfWord.style.setProperty('--pf-op', (enterT * fadeOut).toFixed(3));
      pfPortal.style.setProperty('--pf-bg', bgAlpha.toFixed(3));

      if (Math.abs(target - pfCur) > 0.001) pfRaf = requestAnimationFrame(updatePf);
    };
    const onPfScroll = () => { if (!pfRaf) pfRaf = requestAnimationFrame(updatePf); };
    const refreshTitle = () => { measureTitle(); onPfScroll(); };
    measureTitle();
    document.fonts?.ready.then(refreshTitle);
    window.addEventListener('resize', refreshTitle, { passive: true });
    window.addEventListener('scroll', onPfScroll, { passive: true });
    updatePf();
  }

  /* akhir animasi scroll bagian tentang */

  /* kursor titik putih dan efek foto tentang */
  const photoWrap = sec?.querySelector('.about-photo-wrap');
  if (photoWrap && window.matchMedia?.('(pointer: fine)').matches) {
    const dot = document.createElement('div');
    dot.className = 'about-cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);

    let tx = -100, ty = -100, cx = -100, cy = -100;
    let curRaf = 0;

    const animCur = () => {
      curRaf = 0;
      cx += (tx - cx) * 0.32;
      cy += (ty - cy) * 0.32;
      dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
        curRaf = requestAnimationFrame(animCur);
      }
    };

    // efek stipple organik pada foto tentang
    const revealCanvas = document.getElementById('aboutRevealCanvas');
    const initReveal = () => {
      if (!revealCanvas) return null;
      const photoWrapEl = revealCanvas.closest('.about-photo-wrap') || revealCanvas.parentElement;
      if (!photoWrapEl) return null;

      // Exact pivenilya /about preset values (about_preset.json)
      const PRESET = {
        lens: 0.26,
        lensSoftness: 0.85,
        trail: 2.0,
        rough: 0.85,
        brightness: 0.2,
        glow: 2.0
      };

      // Float brush field (96x96) — exact capsule brush from pivenilya main.js
      const B_COLS = 96, B_ROWS = 96;
      const brushField = new Float32Array(B_COLS * B_ROWS);
      const brushBytes = new Uint8Array(B_COLS * B_ROWS * 4);
      let brushLive = false;
      let brushAtX = null, brushAtY = null;

      const stepBrush = (dt, hovering, normX, normY) => {
        const sValid = hovering && PRESET.lens > 0;
        const sx = sValid ? normX * B_COLS : 0;
        const sy = sValid ? normY * B_ROWS : 0;
        const moved = sValid && brushAtX !== null && ((sx - brushAtX) ** 2 + (sy - brushAtY) ** 2) > 0.0025;
        const justEntered = sValid && brushAtX === null;
        if (!sValid) { brushAtX = null; brushAtY = null; }
        if (!brushLive && !moved && !justEntered) return false;

        let alive = false;
        if (dt > 0) {
          const decay = dt / Math.max(PRESET.trail, 0.05);
          for (let i = 0; i < brushField.length; i++) {
            if (brushField[i] > 0) {
              brushField[i] = Math.max(0, brushField[i] - decay);
              if (brushField[i] > 0) alive = true;
            }
          }
        }

        // Paint capsule ONLY when pointer moves (or once on enter) — when cursor stops, trail fades over 2s!
        if (moved || justEntered) {
          const ex = justEntered ? sx : brushAtX;
          const ey = justEntered ? sy : brushAtY;
          const r = Math.max(1, PRESET.lens * B_ROWS * 0.5);
          const c = Math.max(r * Math.min(1, Math.max(0.05, PRESET.lensSoftness)), 1);
          const u0 = Math.max(0, Math.floor(Math.min(ex, sx) - r));
          const u1 = Math.min(B_COLS - 1, Math.ceil(Math.max(ex, sx) + r));
          const v0 = Math.max(0, Math.floor(Math.min(ey, sy) - r));
          const v1 = Math.min(B_ROWS - 1, Math.ceil(Math.max(ey, sy) + r));
          const mx = sx - ex, my = sy - ey, g = mx * mx + my * my;
          for (let ty = v0; ty <= v1; ty++) {
            for (let tx = u0; tx <= u1; tx++) {
              const ox = tx + 0.5 - ex;
              const oy = ty + 0.5 - ey;
              const u = g > 0 ? Math.min(1, Math.max(0, (ox * mx + oy * my) / g)) : 0;
              const d = Math.hypot(ox - mx * u, oy - my * u);
              const f = Math.min(1, Math.max(0, (r - d) / c)) * 1.35;
              const idx = ty * B_COLS + tx;
              if (f > brushField[idx]) brushField[idx] = f;
              if (f > 0) alive = true;
            }
          }
          brushAtX = sx; brushAtY = sy;
        }
        brushLive = alive;
        for (let i = 0; i < brushField.length; i++) {
          const v = Math.round(Math.min(brushField[i], 1) * 255);
          const p = i * 4;
          brushBytes[p] = v; brushBytes[p + 1] = v; brushBytes[p + 2] = v; brushBytes[p + 3] = v;
        }
        return true;
      };

      /* fallback kanvas 2d */
      const init2DFallback = () => {
        const ctx2 = revealCanvas.getContext('2d');
        if (!ctx2) return null;

        const brushC = document.createElement('canvas');
        brushC.width = B_COLS; brushC.height = B_ROWS;
        const bctx = brushC.getContext('2d');
        const bImg = bctx.createImageData(B_COLS, B_ROWS);

        const tileSz = 128;
        const tileC  = document.createElement('canvas');
        tileC.width = tileC.height = tileSz;
        const tc = tileC.getContext('2d');
        const hash2 = (a, b) => { let h = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return h - Math.floor(h); };
        for (let py = 1; py < tileSz; py += 2) {
          for (let px = 1; px < tileSz; px += 2) {
            if (hash2(px + 500, py + 700) < 0.45) continue;
            const a = 0.35 + hash2(px + 300, py + 100) * 0.65;
            tc.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
            tc.fillRect(px, py, 1.2, 1.2);
          }
        }
        const stipplePat = ctx2.createPattern(tileC, 'repeat');

        let imgW = 294, imgH = 453, imgReady = false;
        const img2 = new Image();
        img2.onload = () => { imgW = img2.naturalWidth; imgH = img2.naturalHeight; imgReady = true; kick2(); };
        img2.src = 'assets/1c62c5595ecfd06584b886fe295cb1b59f05e1cbb4e360257b7e945387370a0f.png';

        let hovering = false, localX = -500, localY = -500, revRaf = 0, lastT = performance.now();
        const resize2 = () => {
          const r = photoWrapEl.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          revealCanvas.width  = Math.max(1, Math.round(r.width * dpr));
          revealCanvas.height = Math.max(1, Math.round(r.height * dpr));
        };
        resize2();
        if (window.ResizeObserver) new ResizeObserver(resize2).observe(photoWrapEl);

        const draw2 = (now) => {
          revRaf = 0;
          const dt = Math.min(0.05, Math.max(0.001, (now - lastT) * 0.001));
          lastT = now;
          const r2 = photoWrapEl.getBoundingClientRect();
          stepBrush(dt, hovering, localX / Math.max(1, r2.width), localY / Math.max(1, r2.height));

          if (imgReady) {
            bImg.data.set(brushBytes);
            bctx.putImageData(bImg, 0, 0);
            const cw = revealCanvas.width, ch = revealCanvas.height;
            const sc = Math.min(cw / imgW, ch / imgH);
            const dw = imgW * sc, dh = imgH * sc;
            const ox = (cw - dw) * 0.5, oy = ch - dh;
            ctx2.clearRect(0, 0, cw, ch);
            ctx2.globalCompositeOperation = 'source-over';
            ctx2.drawImage(brushC, 0, 0, cw, ch);
            ctx2.globalCompositeOperation = 'source-in';
            ctx2.fillStyle = '#252525';
            ctx2.fillRect(0, 0, cw, ch);
            ctx2.globalCompositeOperation = 'source-atop';
            ctx2.filter = 'grayscale(100%) contrast(150%) brightness(85%)';
            ctx2.drawImage(img2, ox, oy, dw, dh);
            ctx2.filter = 'none';
            if (stipplePat) {
              ctx2.globalCompositeOperation = 'source-atop';
              ctx2.globalAlpha = 0.45;
              ctx2.fillStyle = stipplePat;
              ctx2.fillRect(0, 0, cw, ch);
              ctx2.globalAlpha = 1;
            }
            ctx2.globalCompositeOperation = 'destination-in';
            ctx2.drawImage(img2, ox, oy, dw, dh);
            ctx2.globalCompositeOperation = 'source-over';
          }
          if (brushLive) revRaf = requestAnimationFrame(draw2);
        };
        const kick2 = () => { if (!revRaf) { lastT = performance.now(); revRaf = requestAnimationFrame(draw2); } };
        return {
          enter: (x, y) => { hovering = true; localX = x; localY = y; kick2(); },
          move:  (x, y) => { hovering = true; localX = x; localY = y; kick2(); },
          leave: ()     => { hovering = false; kick2(); }
        };
      };

      if (window.location.protocol === 'file:') return init2DFallback();

      /* jalur webgl shader stipple */
      const gl = revealCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true });
      if (!gl) return init2DFallback();

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.warn('[reveal] shader error:', gl.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`);

      const fs = compile(gl.FRAGMENT_SHADER, `
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uBrush;
uniform vec2  uRes;
uniform vec2  uImgRes;
uniform float uDpr;
uniform float uTime;

vec4 _perm(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 _tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod(i,289.0);
  vec4 p=_perm(_perm(_perm(
    i.z+vec4(0.0,i1.z,i2.z,1.0))
    +i.y+vec4(0.0,i1.y,i2.y,1.0))
    +i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=_tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

float hash12(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*0.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 hash22(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.xx+p3.yz)*p3.zy);
}

// Exact pivenilya brushMask (uBrushRough = 0.85)
float brushMask(float wear, vec2 q){
  if(wear<=0.0) return 0.0;
  float n=0.5+0.5*(
    0.5*snoise(vec3(q*5.0,  1.3))+
    0.3*snoise(vec3(q*16.0, 7.9))+
    0.2*snoise(vec3(q*45.0, 3.1))
  );
  float k=mix(0.5, 0.04+0.92*n, 0.85);
  return smoothstep(k-0.05, k+0.05, wear);
}

void main(){
  vec2 cssPx = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 boxSize = uRes / uDpr;

  float sc  = min(boxSize.x/uImgRes.x, boxSize.y/uImgRes.y);
  vec2 drawn = uImgRes * sc;
  vec2 off  = vec2((boxSize.x-drawn.x)*0.5, boxSize.y-drawn.y);
  vec2 uv   = (cssPx - off) / drawn;
  if(uv.x<0.0||uv.x>1.0||uv.y<0.0||uv.y>1.0){
    gl_FragColor=vec4(0.0); return;
  }

  vec2 screenUv = cssPx / boxSize;
  float wear = texture2D(uBrush, screenUv).r;
  if(wear<=0.002){ gl_FragColor=vec4(0.0); return; }

  vec2 q = (cssPx - off) / max(drawn.x, drawn.y);
  float mask = brushMask(wear, q);
  if(mask<=0.002){ gl_FragColor=vec4(0.0); return; }

  vec4 tex = texture2D(uTex, uv);

  // Fine isotropic sand/risograph stipple (matches reference: warm charcoal-taupe -> sand-cream, no wormy stripes)
  float luma = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));
  float tone = smoothstep(0.05, 0.90, luma);

  // Isotropic multi-scale sand grain (1px + 1.5px, zero directional snoise stripes)
  float gFine  = hash12(floor(cssPx) + 13.7);
  float gCoarse = hash12(floor(cssPx * 0.65) + 41.3);
  float grain  = mix(gFine, gCoarse, 0.35);

  // Exact pivenilya /about ash-gray & off-white stipple palette (#5f615e -> #8c8e89 -> #e2e0d6)
  vec3 darkCol  = vec3(0.373, 0.380, 0.369);
  vec3 midCol   = vec3(0.549, 0.557, 0.537);
  vec3 lightCol = vec3(0.886, 0.878, 0.839);

  // Stipple dither between dark/mid/light based on tone + grain
  float dither = clamp(tone + (grain - 0.5) * 0.52, 0.0, 1.0);
  vec3 col = dither < 0.5
    ? mix(darkCol, midCol, dither * 2.0)
    : mix(midCol, lightCol, (dither - 0.5) * 2.0);

  float outA = tex.a * mask;
  gl_FragColor = vec4(col * outA, outA);
}
`);

      const prog = gl.createProgram();
      if (!vs || !fs || !prog) { console.warn('[reveal] shader compile failed, using 2D'); return init2DFallback(); }
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('[reveal] link error:', gl.getProgramInfoLog(prog));
        return init2DFallback();
      }
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
      const aPosLoc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

      const photoTex = gl.createTexture();
      const brushTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, brushTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, B_COLS, B_ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, brushBytes);

      let imgW = 294, imgH = 453, texReady = false;
      const img = new Image();
      img.crossOrigin = '';
      img.onload = () => {
        imgW = img.naturalWidth  || 294;
        imgH = img.naturalHeight || 453;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, photoTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        texReady = true;
        kick();
      };
      img.src = 'assets/1c62c5595ecfd06584b886fe295cb1b59f05e1cbb4e360257b7e945387370a0f.png';

      const uLocs = {
        uTex:    gl.getUniformLocation(prog, 'uTex'),
        uBrush:  gl.getUniformLocation(prog, 'uBrush'),
        uRes:    gl.getUniformLocation(prog, 'uRes'),
        uImgRes: gl.getUniformLocation(prog, 'uImgRes'),
        uDpr:    gl.getUniformLocation(prog, 'uDpr'),
        uTime:   gl.getUniformLocation(prog, 'uTime'),
      };

      let hovering = false, localX = -500, localY = -500, revRaf = 0, lastT = performance.now();

      const resizeReveal = () => {
        const r = photoWrapEl.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        revealCanvas.width  = Math.max(1, Math.round(r.width  * dpr));
        revealCanvas.height = Math.max(1, Math.round(r.height * dpr));
      };
      resizeReveal();
      if (window.ResizeObserver) new ResizeObserver(resizeReveal).observe(photoWrapEl);

      const drawReveal = (now) => {
        revRaf = 0;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastT) * 0.001));
        lastT = now;

        const r = photoWrapEl.getBoundingClientRect();
        stepBrush(dt, hovering, localX / Math.max(1, r.width), localY / Math.max(1, r.height));

        if (texReady) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const w = revealCanvas.width;
          const h = revealCanvas.height;
          gl.viewport(0, 0, w, h);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, photoTex);
          gl.uniform1i(uLocs.uTex, 0);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, brushTex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, B_COLS, B_ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, brushBytes);
          gl.uniform1i(uLocs.uBrush, 1);

          gl.uniform2f(uLocs.uRes,    w, h);
          gl.uniform2f(uLocs.uImgRes, imgW, imgH);
          gl.uniform1f(uLocs.uDpr,    dpr);
          gl.uniform1f(uLocs.uTime,   now * 0.001);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        if (brushLive) revRaf = requestAnimationFrame(drawReveal);
      };

      const kick = () => { if (!revRaf) { lastT = performance.now(); revRaf = requestAnimationFrame(drawReveal); } };

      return {
        enter: (x, y) => { hovering = true;  localX = x; localY = y; kick(); },
        move:  (x, y) => { hovering = true;  localX = x; localY = y; kick(); },
        leave: ()     => { hovering = false; kick(); }
      };
    };

    const reveal = initReveal();

    const updateCur = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (cx < 0) { cx = tx; cy = ty; }
      if (!curRaf) curRaf = requestAnimationFrame(animCur);
      if (reveal) {
        const r = photoWrap.getBoundingClientRect();
        reveal.move(e.clientX - r.left, e.clientY - r.top);
      }
    };

    photoWrap.addEventListener('pointerenter', (e) => {
      document.body.classList.add('in-about-photo');
      if (reveal) {
        const r = photoWrap.getBoundingClientRect();
        reveal.enter(e.clientX - r.left, e.clientY - r.top);
      }
      updateCur(e);
    });
    photoWrap.addEventListener('pointermove', updateCur);
    photoWrap.addEventListener('pointerleave', () => {
      document.body.classList.remove('in-about-photo');
      reveal?.leave();
    });
  }

  /* akhir kursor titik putih dan efek foto tentang */

  /* kontur topografi kontak */
  (() => {
    const contactSec = document.getElementById('contact');
    if (contactSec) {
      initTopo('contactTopoCanvas', contactSec, {
        lineColor: [0.68, 0.62, 0.58],
        lineOpacity: 0.52,
        levels: 10,
        speed: 0.3,
        scale: 1.1,
      });
    }
  })();

  /* akhir kontur topografi kontak */

  /* notifikasi toast tombol aksi */
  const toast = document.getElementById('toast');
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('on'), 2600);
  };

  document.getElementById('viewCvBtn')?.addEventListener('click', e => {
    e.preventDefault();
    showToast('CV will be available soon — contact Arif for details.');
  });

  document.getElementById('viewProjectsBtn')?.addEventListener('click', e => {
    e.preventDefault();
    const pf = document.getElementById('portfolio');
    if (pf) {
      const y = Math.max(0, pf.getBoundingClientRect().top + window.scrollY + (window.innerHeight || 800) * 0.22);
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      showToast('Projects section coming soon.');
    }
  });

  // trek portofolio yang bisa digulir horizontal
  const certificates = document.querySelector('#workPanelCertificates > .work-viewport');
  const awards = document.getElementById('workPanelAwards');
  if (certificates && awards) awards.appendChild(certificates.cloneNode(true));
  const workTracks = [...document.querySelectorAll('.work-viewport > .work-list')];
  const workRuler = document.getElementById('workRulerFill');
  let refreshWorkScroll = () => {};
  if (workSec && workTracks.length) {
    let wCur = -1, wRaf = 0;
    const updateWorkScroll = () => {
      wRaf = 0;
      const workTrack = workTracks.find((track) => !track.closest('[hidden]'));
      if (!workTrack) return;
      const workViewport = workTrack.parentElement;
      if (window.innerWidth <= 767) {
        workTrack.style.setProperty('--work-x', '0px');
        const maxShift = workViewport.scrollWidth - workViewport.clientWidth;
        const progress = maxShift > 0 ? clamp01(workViewport.scrollLeft / maxShift) : 1;
        workRuler?.style.setProperty('--work-p', progress.toFixed(4));
        return;
      }
      const r = workSec.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const travel = Math.max(1, r.height - vh);
      const target = clamp01(-r.top / travel);
      if (wCur < 0) wCur = target;
      wCur += (target - wCur) * 0.16;

      const maxShift = Math.max(0, workTrack.scrollWidth - workViewport.clientWidth);
      workTrack.style.setProperty('--work-x', `${(-wCur * maxShift).toFixed(1)}px`);
      workRuler?.style.setProperty('--work-p', wCur.toFixed(4));

      if (Math.abs(target - wCur) > 0.001) wRaf = requestAnimationFrame(updateWorkScroll);
    };
    const onWorkScroll = () => { if (!wRaf) wRaf = requestAnimationFrame(updateWorkScroll); };
    refreshWorkScroll = () => {
      wCur = -1;
      onWorkScroll();
    };
    window.addEventListener('scroll', onWorkScroll, { passive: true });
    window.addEventListener('resize', onWorkScroll, { passive: true });
    workTracks.forEach((track) => {
      track.parentElement.addEventListener('scroll', onWorkScroll, { passive: true });
    });
    updateWorkScroll();
  }

  // tab portofolio dan tombol aksi
  const workTabs = document.querySelectorAll('.work-tab');
  const workPanels = document.querySelectorAll('.work-panel');
  workTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.tab;
      workTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      workPanels.forEach((p) => {
        const on = p.dataset.panel === key;
        p.classList.toggle('is-active', on);
        p.hidden = !on;
      });
      refreshWorkScroll();
    });
    tab.addEventListener('keydown', (event) => {
      let nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % workTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index + workTabs.length - 1) % workTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = workTabs.length - 1;
      if (nextIndex === undefined) return;
      event.preventDefault();
      workTabs[nextIndex].focus();
      workTabs[nextIndex].click();
    });
  });

  /* simpan posisi gulir saat membuka detail proyek */
  document.querySelectorAll('a[data-project-detail]').forEach((link) => {
    if (location.protocol !== 'file:') {
      link.href = link.getAttribute('href').replace(/\.html$/, '');
    }
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const y = Math.round(window.scrollY);
      try { window.name = '__returnState:' + JSON.stringify({ skipIntro: false, y }); } catch {}
      try { sessionStorage.setItem('returnScrollY', String(y)); } catch {}
    });
  });

  /* gulir langsung ke posisi proyek saat kembali dari halaman detail */
  if (window.__returnToProjects) {
    window.__returnToProjects = false;
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch {}
    const ld = document.getElementById('loader');
    if (ld) ld.classList.add('done', 'gone');
    const bt = document.getElementById('bits');
    if (bt) bt.style.display = 'none';
    let savedY = Number.isFinite(window.__returnY) ? window.__returnY : NaN;
    try {
      if (!Number.isFinite(savedY)) savedY = parseInt(sessionStorage.getItem('returnScrollY') || '', 10);
      sessionStorage.removeItem('returnScrollY');
    } catch {}
    const projSec = document.getElementById('projects');
    const jumpToProjects = () => {
      if (!projSec) return;
      const projTop = projSec.getBoundingClientRect().top + window.scrollY;
      const projMax = projTop + Math.max(0, projSec.offsetHeight - window.innerHeight - 120);
      const targetY = Number.isFinite(savedY) && savedY > 0
        ? Math.min(projMax, Math.max(projTop, savedY))
        : projTop + Math.round((projMax - projTop) * 0.12);
      const htmlEl = document.documentElement;
      const prevBehavior = htmlEl.style.scrollBehavior;
      htmlEl.style.scrollBehavior = 'auto';
      window.scrollTo(0, targetY);
      htmlEl.style.scrollBehavior = prevBehavior;
      window.dispatchEvent(new Event('scroll'));
    };
    jumpToProjects();
    requestAnimationFrame(jumpToProjects);
    setTimeout(jumpToProjects, 60);
    window.addEventListener('load', jumpToProjects, { once: true });
  }
  document.querySelectorAll('.proj-btn-visit[data-soon]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      showToast(a.dataset.soon);
    });
  });

  /* akhir notifikasi toast tombol aksi */

  /* galeri 3d scroll tunnel dan infinite drag */
  (() => {
    const gallerySec = document.getElementById('gallery');
    const galleryStage = document.getElementById('galleryStage');
    const galleryCue = document.getElementById('galleryCue');
    const cardEls = Array.from(document.querySelectorAll('.gallery-card'));
    if (!gallerySec || !galleryStage || !cardEls.length) return;

    if (document.getElementById('galleryTopoCanvas')) {
      initTopo('galleryTopoCanvas', gallerySec, {
        lineColor: [0.66, 0.54, 0.43], // warm taupe contour over #f3e0ca
        lineOpacity: 0.42,
        levels: 14,
        speed: 0.4,
        scale: 1.0,
      });
    }

    // Spread-out layouts compensated for Z perspective so cards don't overlap
    const cardLayouts = [
      { rx:  0.34, ry: -0.16, depth: 0.85 },
      { rx: -0.34, ry:  0.22, depth: 0.70 },
      { rx: -0.02, ry: -0.34, depth: 1.00 },
      { rx:  0.26, ry:  0.32, depth: 0.90 },
      { rx: -0.38, ry: -0.32, depth: 0.75 },
      { rx: -0.08, ry:  0.34, depth: 1.00 },
      { rx:  0.44, ry:  0.14, depth: 1.00 },
      { rx:  0.24, ry: -0.38, depth: 0.85 },
      { rx: -0.26, ry: -0.02, depth: 0.90 }
    ];

    const total = cardEls.length;
    const cards = cardEls.map((el, i) => {
      const l = cardLayouts[i % cardLayouts.length];
      return {
        el,
        index: i,
        rx: l.rx,
        ry: l.ry,
        depth: l.depth,
        k: 0.45 + 0.55 * l.depth,
        rotationZ: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2),
      };
    });

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rawTarget = 0;
    let smoothProgress = 0;
    let smoothVel = 0;

    let ptrTargetX = 0, ptrTargetY = 0;
    let ptrX = 0, ptrY = 0;
    let ptrVx = 0, ptrVy = 0;

    // Infinite drag + trail inertia (annakurilets.com)
    let dragX = 0, dragY = 0;
    let dragState = null;   // { x, y, trail: [[t, dragX, dragY]] }
    let glideState = null;  // { from: [x,y], by: [dx,dy], start, duration }
    let activePointerId = -1;

    const DRAG_CFG = {
      sample: 90,
      minDuration: 320,
      maxDuration: 1150,
      resistance: 1800,
    };

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const wrapRange = (min, max, val) => {
      const range = max - min;
      return range > 0 ? min + (((val - min) % range) + range) % range : val;
    };

    let gRaf = 0;
    let lastTime = 0;

    const computeScrollTarget = () => {
      const r = gallerySec.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // offset: ["start 30%", "end end"]
      const travel = Math.max(1, r.height - 0.70 * vh);
      rawTarget = clamp01((0.30 * vh - r.top) / travel);
    };

    const evalOpacity = (p) => {
      if (p <= 0) return 0;
      if (p < 0.18) return p / 0.18;
      if (p <= 0.82) return 1;
      if (p < 0.98) return 1 - (p - 0.82) / (0.98 - 0.82);
      return 0;
    };

    const renderGallery = (now) => {
      gRaf = 0;
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001)) : 0.016;
      lastTime = now;

      computeScrollTarget();

      // Spring for scroll progress (stiffness: 80, damping: 30)
      const fScroll = 80 * (rawTarget - smoothProgress) - 30 * smoothVel;
      smoothVel += fScroll * dt;
      smoothProgress += smoothVel * dt;

      // Spring for pointer parallax (stiffness: 60, damping: 25, mass: 0.5)
      if (!prefersReduced) {
        const fx = (60 * (ptrTargetX - ptrX) - 25 * ptrVx) / 0.5;
        const fy = (60 * (ptrTargetY - ptrY) - 25 * ptrVy) / 0.5;
        ptrVx += fx * dt;
        ptrVy += fy * dt;
        ptrX += ptrVx * dt;
        ptrY += ptrVy * dt;
      }

      // Drag inertia glide
      if (glideState) {
        const t = Math.min(1, (now - glideState.start) / glideState.duration);
        const e = easeOutCubic(t);
        dragX = glideState.from[0] + glideState.by[0] * e;
        dragY = glideState.from[1] + glideState.by[1] * e;
        if (t >= 1) glideState = null;
      }

      // Map [0, 1] -> [0.20, 1.02] agar kartu langsung terlihat lebih dekat di awal section
      const progress = 0.20 + smoothProgress * (1.02 - 0.20);

      if (galleryCue) {
        const cueOp = clamp01(1 - smoothProgress / 0.16);
        galleryCue.style.opacity = cueOp.toFixed(3);
      }

      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const isMobile = vw < 768;
      const persp = isMobile ? 900 : 1200;

      const zMin = isMobile ? -1200 : -1700;
      const zMax = isMobile ? 350 : 500;
      const cardW = isMobile
        ? Math.max(135, Math.min(185, 0.38 * vw))
        : Math.max(195, Math.min(285, 0.19 * vw));
      const cardH = cardW * 1.25;
      const ptrRange = isMobile ? 20 : 45;

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const start = (c.index / total) * (1 - 0.55);
        const localP = clamp01((progress - start) / 0.55);
        const z = zMin + localP * (zMax - zMin);
        const op = evalOpacity(localP);

        const ox = vw * (isMobile ? c.rx * 0.85 : c.rx);
        const oy = vh * c.ry;

        const perspScale = persp / Math.max(120, persp - z);
        const effW = cardW * perspScale;
        const effH = cardH * perspScale;

        const rawScreenX = vw * 0.5 + (ox - ptrX * ptrRange) * perspScale + dragX * c.k;
        const rawScreenY = vh * 0.5 + (oy - ptrY * ptrRange) * perspScale + dragY * c.k;

        const halfPadX = effW * 0.62 + 24;
        const halfPadY = effH * 0.62 + 24;
        const wrappedScreenX = wrapRange(-halfPadX, vw + halfPadX, rawScreenX);
        const wrappedScreenY = wrapRange(-halfPadY, vh + halfPadY, rawScreenY);

        const tx = (wrappedScreenX - vw * 0.5) / perspScale;
        const ty = (wrappedScreenY - vh * 0.5) / perspScale;

        c.el.style.width = `${cardW.toFixed(1)}px`;
        c.el.style.zIndex = String(c.index + 1);
        c.el.style.opacity = op.toFixed(3);
        c.el.style.pointerEvents = (localP > 0.06 && localP < 0.86) ? 'auto' : 'none';
        c.el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), ${z.toFixed(1)}px) rotateZ(${c.rotationZ}deg)`;
      }

      const settled =
        !dragState &&
        !glideState &&
        Math.abs(rawTarget - smoothProgress) < 0.0004 &&
        Math.abs(smoothVel) < 0.0008 &&
        Math.abs(ptrTargetX - ptrX) < 0.001 &&
        Math.abs(ptrTargetY - ptrY) < 0.001 &&
        Math.abs(ptrVx) < 0.002 &&
        Math.abs(ptrVy) < 0.002;

      if (!settled) {
        gRaf = requestAnimationFrame(renderGallery);
      } else {
        lastTime = 0;
      }
    };

    const kickGallery = () => {
      if (!gRaf) gRaf = requestAnimationFrame(renderGallery);
    };

    const beginDrag = (x, y, t) => {
      glideState = null;
      dragState = { x, y, trail: [[t, dragX, dragY]] };
      galleryStage.classList.add('is-dragging');
    };

    const moveDrag = (x, y, t) => {
      if (!dragState) return;
      dragX += x - dragState.x;
      dragY += y - dragState.y;
      dragState.x = x;
      dragState.y = y;
      dragState.trail.push([t, dragX, dragY]);
      while (dragState.trail.length > 2 && t - dragState.trail[0][0] > DRAG_CFG.sample) {
        dragState.trail.shift();
      }
      kickGallery();
    };

    const finishDrag = (t, commit) => {
      if (!dragState) return;
      const [t0, x0, y0] = dragState.trail[0];
      const dtSec = (t - t0) / 1000;
      const recent = (t - dragState.trail[dragState.trail.length - 1][0]) < DRAG_CFG.sample;
      dragState = null;
      galleryStage.classList.remove('is-dragging');
      if (!commit || !recent || dtSec <= 0) return;

      const vx = (dragX - x0) / dtSec;
      const vy = (dragY - y0) / dtSec;
      const speed = Math.hypot(vx, vy);
      const duration = Math.min(DRAG_CFG.maxDuration, Math.max(DRAG_CFG.minDuration, (speed / DRAG_CFG.resistance) * 1000));
      glideState = {
        from: [dragX, dragY],
        by: [(vx * duration) / 3000, (vy * duration) / 3000],
        start: performance.now(),
        duration,
      };
      kickGallery();
    };

    galleryStage.addEventListener('pointerdown', (e) => {
      if (dragState || (e.pointerType === 'mouse' && e.button !== 0)) return;
      activePointerId = e.pointerId;
      try { galleryStage.setPointerCapture(e.pointerId); } catch (_) {}
      beginDrag(e.clientX, e.clientY, e.timeStamp);
    });

    window.addEventListener('pointermove', (e) => {
      if (dragState && e.pointerId === activePointerId) {
        moveDrag(e.clientX, e.clientY, e.timeStamp);
        return;
      }
      if (!prefersReduced) {
        const r = gallerySec.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (r.bottom < -250 || r.top > vh + 250) return;
        ptrTargetX = 2 * (e.clientX / (window.innerWidth || 1440) - 0.5);
        ptrTargetY = 2 * (e.clientY / vh - 0.5);
        kickGallery();
      }
    }, { passive: true });

    const onPointerEnd = (e) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = -1;
      try {
        if (galleryStage.hasPointerCapture(e.pointerId)) galleryStage.releasePointerCapture(e.pointerId);
      } catch (_) {}
      finishDrag(e.timeStamp, e.type !== 'pointercancel');
    };

    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);

    window.addEventListener('scroll', kickGallery, { passive: true });
    window.addEventListener('resize', kickGallery, { passive: true });

    // Initial render
    computeScrollTarget();
    smoothProgress = rawTarget;
    renderGallery(performance.now());
  })();

  /* akhir galeri 3d scroll tunnel dan infinite drag */

  /* smooth scroll halaman */
  (() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const htmlEl = document.documentElement;
    const pdfViewer = document.getElementById('portfolioPdf');
    htmlEl.classList.add('lenis', 'lenis-smooth');

    const DURATION = 1.1;
    const easing = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

    let currentY = window.scrollY || 0;
    let startY   = currentY;
    let targetY  = currentY;
    let elapsed  = 0;
    let sRaf     = 0;
    let lastTs   = 0;
    let driving  = false;

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stepScroll = (now) => {
      if (pdfViewer?.open) {
        sRaf = 0;
        lastTs = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001)) : 0.016;
      lastTs = now;
      elapsed += dt;

      const p = Math.min(1, elapsed / DURATION);
      currentY = startY + (targetY - startY) * easing(p);

      driving = true;
      window.scrollTo({ top: currentY, behavior: 'instant' });
      driving = false;

      if (p >= 1 || Math.abs(targetY - currentY) < 0.25) {
        currentY = targetY;
        driving = true;
        window.scrollTo({ top: currentY, behavior: 'instant' });
        driving = false;
        sRaf = 0;
        lastTs = 0;
        return;
      }

      sRaf = requestAnimationFrame(stepScroll);
    };

    window.addEventListener('wheel', (e) => {
      // Do not interfere with onboarding or bits-decode scroll triggers
      if (htmlEl.classList.contains('bits-run')) return;
      if (htmlEl.classList.contains('cxi-run') && !htmlEl.classList.contains('cxi-shown')) return;
      if (e.ctrlKey || e.metaKey) return;
      if (e.target?.closest?.('[data-lenis-prevent]')) return;
      if (Math.abs(e.deltaY) < 0.5) return;

      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 32;
      else if (e.deltaMode === 2) dy *= window.innerHeight;

      if (!sRaf) {
        currentY = window.scrollY || 0;
        targetY  = currentY;
      }
      startY  = currentY;
      targetY = Math.min(maxScroll(), Math.max(0, targetY + dy));
      elapsed = 0;

      if (!sRaf) {
        lastTs = 0;
        sRaf = requestAnimationFrame(stepScroll);
      }
    }, { passive: false });

    // Sync if scrollbar dragged or programmatic scrollTo happens
    window.addEventListener('scroll', () => {
      if (driving) return;
      if (!sRaf) {
        currentY = window.scrollY || 0;
        startY   = currentY;
        targetY  = currentY;
      }
    }, { passive: true });
  })();

  /* akhir smooth scroll halaman */

  /* bagian hubungi saya dan validasi form */
  (() => {
    const contactSec = document.getElementById('contact');
    if (!contactSec) return;

    if (document.getElementById('contactTopoCanvas')) {
      initTopo('contactTopoCanvas', contactSec, {
        lineColor: [0.96, 0.89, 0.80],
        lineOpacity: 0.16,
        levels: 14,
        speed: 0.35,
        scale: 1.0,
      });
    }

    const form = document.getElementById('contactForm');
    const feedback = document.getElementById('formFeedback');
    const wordCounter = document.getElementById('wordCounter');
    const sendBtn = document.getElementById('sendBtn');
    const sendBtnText = document.getElementById('sendBtnText');
    const sendWaBtn = document.getElementById('sendWaBtn');
    const sendWaBtnText = document.getElementById('sendWaBtnText');
    const nameBox = document.getElementById('nameBox');
    const emailBox = document.getElementById('emailBox');
    const messageBox = document.getElementById('messageBox');
    if (!form) return;

    const CFG = Object.freeze({
      MAX_NAME: 35,
      MAX_EMAIL: 50,
      MAX_CHARS: 120,
      MIN_CHARS: 10,
      COOLDOWN_MS: 60000,
      WINDOW_MS: 10 * 60000,
      MAX_IN_WINDOW: 3,
      MIN_FILL_MS: 2000,
      STORAGE_KEY: 'arif_contact_rate_v1',
      TARGET_EMAIL: 'muhammadarifu340@gmail.com',
      TARGET_WA: '6285888060024',
    });
    const loadedAt = Date.now();

    let isSubmitting = false;
    let cooldownTimer = 0;
    let perfCooldownUntil = 0;

    const nameInput = form.elements.name;
    const emailInput = form.elements.email;
    const msgInput = form.elements.message;
    const hpInput = form.elements.website;

    const hasDangerousPayload = (str) => {
      if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(str)) return true;
      if (/[<>]/.test(str)) return true;
      if (/(\bjavascript:|\bvbscript:|data:text\/html|<\/?script|on[a-z]+\s*=|\beval\s*\(|\bFunction\s*\(|document\.cookie|window\.location)/i.test(str)) return true;
      if (/(\bunion\s+select\b|\bdrop\s+table\b|\binsert\s+into\b|\bdelete\s+from\b|\bor\s+1\s*=\s*1\b)/i.test(str)) return true;
      return false;
    };

    const readStore = (raw) => {
      try {
        const parsed = JSON.parse(raw || '[]');
        const now = Date.now();
        return Array.isArray(parsed)
          ? parsed.filter((t) => typeof t === 'number' && Number.isFinite(t) && t <= now && now - t < CFG.WINDOW_MS)
          : [];
      } catch (_) {
        return [];
      }
    };

    const getHistory = () => {
      const all = [];
      try { all.push(...readStore(localStorage.getItem(CFG.STORAGE_KEY))); } catch (_) {}
      try { all.push(...readStore(sessionStorage.getItem(CFG.STORAGE_KEY))); } catch (_) {}
      try {
        if (typeof window.name === 'string' && window.name.startsWith('ARIF_RL:')) {
          all.push(...readStore(window.name.slice(8)));
        }
      } catch (_) {}
      return Array.from(new Set(all)).sort((a, b) => a - b);
    };

    const saveSubmissionTime = () => {
      const hist = getHistory();
      hist.push(Date.now());
      const payload = JSON.stringify(hist.slice(-10));
      try { localStorage.setItem(CFG.STORAGE_KEY, payload); } catch (_) {}
      try { sessionStorage.setItem(CFG.STORAGE_KEY, payload); } catch (_) {}
      try { window.name = `ARIF_RL:${payload}`; } catch (_) {}
    };

    const getRemainingCooldownMs = () => {
      const perfRem = Math.max(0, perfCooldownUntil - performance.now());
      const hist = getHistory();
      const storeRem = hist.length
        ? Math.max(0, CFG.COOLDOWN_MS - (Date.now() - hist[hist.length - 1]))
        : 0;
      return Math.max(perfRem, storeRem);
    };

    const showFeedback = (msg, isError = false) => {
      feedback.textContent = msg;
      feedback.classList.toggle('is-error', isError);
      feedback.classList.add('is-visible');
    };

    const clearErrors = () => {
      nameBox.classList.remove('is-invalid');
      emailBox.classList.remove('is-invalid');
      messageBox.classList.remove('is-invalid');
    };

    const setButtonsDisabled = (disabled, labelEmail, labelWa) => {
      sendBtn.disabled = disabled;
      if (sendWaBtn) sendWaBtn.disabled = disabled;
      if (labelEmail) sendBtnText.textContent = labelEmail;
      if (labelWa && sendWaBtnText) sendWaBtnText.textContent = labelWa;
    };

    const startCooldown = (msLeft) => {
      clearInterval(cooldownTimer);
      perfCooldownUntil = Math.max(perfCooldownUntil, performance.now() + msLeft);
      const updateBtn = () => {
        const remMs = getRemainingCooldownMs();
        const rem = Math.ceil(remMs / 1000);
        if (rem <= 0) {
          clearInterval(cooldownTimer);
          perfCooldownUntil = 0;
          setButtonsDisabled(false, 'Via Email', 'Via WhatsApp');
          return;
        }
        setButtonsDisabled(true, `Tunggu ${rem}d...`, `Tunggu ${rem}d...`);
      };
      updateBtn();
      cooldownTimer = setInterval(updateBtn, 500);
    };

    const initialRem = getRemainingCooldownMs();
    if (initialRem > 0) startCooldown(initialRem);

    msgInput.addEventListener('input', () => {
      messageBox.classList.remove('is-invalid');
      // Hanya izinkan huruf, angka, spasi/newline, dan @ . , serta wajib diawali huruf
      const cleanMsg = msgInput.value
        .replace(/[^\p{L}0-9\s@.,]/gu, '')
        .replace(/^[^\p{L}]+/u, '')
        .slice(0, CFG.MAX_CHARS);
      if (msgInput.value !== cleanMsg) msgInput.value = cleanMsg;
      const len = msgInput.value.length;
      wordCounter.textContent = `${len} / ${CFG.MAX_CHARS} karakter`;
      wordCounter.classList.toggle('is-over', len > CFG.MAX_CHARS);
    });
    nameInput.addEventListener('input', () => {
      nameBox.classList.remove('is-invalid');
      // Nama hanya boleh huruf & spasi, wajib diawali huruf, maks 35 karakter
      const cleanName = nameInput.value
        .replace(/[^\p{L}\s]/gu, '')
        .replace(/^\s+/, '')
        .slice(0, CFG.MAX_NAME);
      if (nameInput.value !== cleanName) nameInput.value = cleanName;
    });
    emailInput.addEventListener('keydown', (e) => {
      if (e.key === ' ') e.preventDefault();
    });
    const blockLeadingSpace = (e) => {
      if (e.key === ' ' && (e.target.selectionStart === 0 || !e.target.value.length)) {
        e.preventDefault();
      }
    };
    nameInput.addEventListener('keydown', blockLeadingSpace);
    msgInput.addEventListener('keydown', blockLeadingSpace);

    emailInput.addEventListener('input', () => {
      emailBox.classList.remove('is-invalid');
      // Email wajib diawali huruf, tanpa spasi, maks 50 karakter
      const cleanEmail = emailInput.value
        .replace(/[^a-zA-Z0-9@._+-]/g, '')
        .replace(/^[^a-zA-Z]+/, '')
        .slice(0, CFG.MAX_EMAIL);
      if (emailInput.value !== cleanEmail) emailInput.value = cleanEmail;
    });

    const handleSend = (channel) => {
      clearErrors();
      if (isSubmitting) return;

      const cdLeft = getRemainingCooldownMs();
      if (cdLeft > 0) {
        const remSec = Math.ceil(cdLeft / 1000);
        startCooldown(cdLeft);
        showFeedback(`Mohon tunggu ${remSec} detik sebelum mengirim lagi.`, true);
        return;
      }
      if (sendBtn.disabled) return;
      if (hpInput.value.trim() !== '') return;
      if (Date.now() - loadedAt < CFG.MIN_FILL_MS) {
        showFeedback('Mohon tunggu sebentar sebelum mengirim pesan.', true);
        return;
      }

      const hist = getHistory();
      if (hist.length >= CFG.MAX_IN_WINDOW) {
        showFeedback('Batas kirim tercapai (maks. 3 pesan per 10 menit). Coba lagi nanti.', true);
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const msg = msgInput.value.trim();

      if (name.length < 2 || name.length > CFG.MAX_NAME || /[\r\n]/.test(name) || hasDangerousPayload(name) || !/^\p{L}[\p{L}\s]*$/u.test(name)) {
        nameBox.classList.add('is-invalid');
        showFeedback(`Nama wajib diawali huruf dan hanya huruf/spasi (2–${CFG.MAX_NAME} karakter).`, true);
        nameInput.focus();
        return;
      }

      const emailRe = /^[a-zA-Z][^\s@<>()[\]\\,;:"']*@[^\s@<>()[\]\\,;:"']+\.[a-zA-Z]{2,}$/;
      if (email.length > CFG.MAX_EMAIL || /[\r\n]/.test(email) || hasDangerousPayload(email) || !emailRe.test(email)) {
        emailBox.classList.add('is-invalid');
        showFeedback(`Email wajib diawali huruf dan valid (maks. ${CFG.MAX_EMAIL} karakter).`, true);
        emailInput.focus();
        return;
      }

      if (msg.length < CFG.MIN_CHARS) {
        messageBox.classList.add('is-invalid');
        showFeedback(`Pesan terlalu singkat (minimal ${CFG.MIN_CHARS} karakter).`, true);
        msgInput.focus();
        return;
      }
      if (msg.length > CFG.MAX_CHARS) {
        messageBox.classList.add('is-invalid');
        showFeedback(`Pesan melebihi batas maksimal ${CFG.MAX_CHARS} karakter (${msg.length} karakter).`, true);
        msgInput.focus();
        return;
      }
      if (hasDangerousPayload(msg) || !/^\p{L}[\p{L}0-9\s@.,]*$/u.test(msg)) {
        messageBox.classList.add('is-invalid');
        showFeedback('Pesan wajib diawali huruf dan hanya boleh huruf, angka, spasi, serta @ . , saja.', true);
        msgInput.focus();
        return;
      }

      isSubmitting = true;
      setButtonsDisabled(true, 'Mengirim...', 'Mengirim...');

      const targetUrl = channel === 'wa'
        ? `https://wa.me/${CFG.TARGET_WA}?text=${encodeURIComponent(`Halo Arif, saya ${name} (${email}).\n\n${msg}`)}`
        : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CFG.TARGET_EMAIL)}&su=${encodeURIComponent(`Pesan Portfolio dari ${name}`)}&body=${encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${msg}`)}`;

      setTimeout(() => {
        isSubmitting = false;
        saveSubmissionTime();
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        showFeedback(
          channel === 'wa'
            ? `Terima kasih ${name}! Membuka WhatsApp ke 0858-8806-0024.`
            : `Terima kasih ${name}! Membuka Gmail menuju ${CFG.TARGET_EMAIL}.`,
          false
        );
        form.reset();
        wordCounter.textContent = `0 / ${CFG.MAX_CHARS} karakter`;
        wordCounter.classList.remove('is-over');
        startCooldown(CFG.COOLDOWN_MS);
      }, 350);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSend('email');
    });
    sendWaBtn?.addEventListener('click', () => handleSend('wa'));
  })();
  /* akhir bagian hubungi saya dan validasi form */
})();
