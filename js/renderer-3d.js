/* =====================================================================
   CubeRenderer3D — Zero-Dependency 60fps 3D Canvas Engine for [t]^n
   Supports:
   • Smooth spherical orbit, pinch-zoom, wheel-zoom, camera presets
   • Smooth spring morphing: Hypercube [t]^n ↔ Type Simplex T_n^(t) ↔ 1D Strip
   • Glowing specular 3D spheres, depth-sorted volumetric lines
   • Animated wildcard line tracer (τ(1) → τ(2) → … → τ(t))
   • Exact screen-space point & line hover/click picking
   ===================================================================== */
'use strict';

class CubeRenderer3D {
  constructor(container, opts) {
    this.container = container;
    this.opts = opts || {};
    this.canvas = document.createElement('canvas');
    container.insertBefore(this.canvas, container.firstChild);
    this.ctx = this.canvas.getContext('2d');

    this.palette = opts.palette || ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#cc79a7', '#d55e00', '#b68eff'];
    this.t = 3;
    this.n = 3;
    this.col = [];
    this.words = [];
    this.lines = [];
    this.monoKeySet = new Set();
    this.display = 'all'; // all | mono | hover | none
    this.omega = null;

    // Camera state
    this.cam = { theta: 0.78, phi: 1.08, dist: 6.2, targetTheta: 0.78, targetPhi: 1.08, targetDist: 6.2 };
    this.autoOrbit = true;
    this.dragging = false;
    this.moved = 0;
    this.pointers = new Map();
    this.pinchD = 0;

    // Morphing state: 'cube' | 'simplex' | 'strip'
    this.morphMode = 'cube';
    this.curPos = [];
    this.targetPos = [];

    // Highlight & Animation state
    this.hoverIdx = null;
    this.hoverLine = null;
    this.boostSet = new Set();
    this.traceActive = false;
    this.traceLineIdx = 0;
    this.tracePhase = 0;
    this.clock = 0;

    this.screenPts = [];
    this.drawnSegs = [];

    this._bindEvents();
    this._resize();
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(container);

    this._raf = requestAnimationFrame(() => this._tick());
  }

  destroy() {
    cancelAnimationFrame(this._raf);
    this._ro.disconnect();
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.container.clientWidth || 640;
    const h = this.container.clientHeight || 420;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setState({ t, n, col, lines, monoKeySet, display, omega, resetCam }) {
    const sizeChanged = (t !== this.t || n !== this.n || this.words.length !== Math.pow(t, n));
    this.t = t;
    this.n = n;
    this.col = col.slice();
    this.lines = lines;
    this.monoKeySet = monoKeySet;
    this.display = display;
    this.omega = omega || null;
    if (sizeChanged) {
      this.words = HJ.words(t, n);
      this.curPos = this.words.map(w => this._computePos(w, 'cube'));
      this.traceLineIdx = 0;
    }
    this._recomputeTargets();
    if (resetCam || sizeChanged) this.setCameraPreset(n === 3 ? 'iso' : 'xy');
  }

  setMorphMode(mode) {
    this.morphMode = mode;
    this._recomputeTargets();
    if (mode === 'simplex' || mode === 'strip') {
      this.autoOrbit = false;
      this.setCameraPreset('xy');
    } else if (this.n === 3) {
      this.setCameraPreset('iso');
    }
  }

  setCameraPreset(preset) {
    const baseDist = 2.5 + 1.15 * this.t * (this.n === 3 ? 1.12 : 0.85);
    this.cam.targetDist = baseDist;
    if (preset === 'iso') {
      this.cam.targetTheta = 0.78;
      this.cam.targetPhi = 1.08;
    } else if (preset === 'xy') {
      this.cam.targetTheta = Math.PI / 2;
      this.cam.targetPhi = Math.PI / 2;
    } else if (preset === 'xz') {
      this.cam.targetTheta = Math.PI / 2;
      this.cam.targetPhi = 0.08;
    } else if (preset === 'yz') {
      this.cam.targetTheta = 0.001;
      this.cam.targetPhi = Math.PI / 2;
    }
  }

  setAutoOrbit(on) { this.autoOrbit = !!on; }
  setTrace(on) { this.traceActive = !!on; this.tracePhase = 0; }
  setBoost(idxs) { this.boostSet = new Set(idxs || []); }
  setExternalHover(idx, line) { this.hoverIdx = idx; this.hoverLine = line; }

  _computePos(w, mode) {
    const t = this.t, n = this.n;
    if (mode === 'cube') {
      const off = (t + 1) / 2;
      return {
        x: w[0] - off,
        y: n >= 2 ? w[1] - off : 0,
        z: n >= 3 ? w[2] - off : 0
      };
    }
    const tp = HJ.typeOf(w, t);
    if (mode === 'simplex') {
      const scale = Math.max(1.5, (t - 1) * 0.95);
      if (t === 2) {
        const u = (tp[1] / Math.max(1, n)) * 2 - 1;
        return { x: u * scale, y: 0, z: 0 };
      }
      if (t === 3) {
        const m = Math.max(1, n);
        const ax = -scale, ay = -scale * 0.65;
        const bx = scale,  by = -scale * 0.65;
        const cx = 0,      cy = scale * 0.95;
        return {
          x: (tp[0] * ax + tp[1] * bx + tp[2] * cx) / m,
          y: (tp[0] * ay + tp[1] * by + tp[2] * cy) / m,
          z: 0
        };
      }
      // t === 4: regular tetrahedron in 3D!
      const m = Math.max(1, n);
      const V = [
        { x:  1, y:  1, z:  1 },
        { x:  1, y: -1, z: -1 },
        { x: -1, y:  1, z: -1 },
        { x: -1, y: -1, z:  1 }
      ];
      let x = 0, y = 0, z = 0;
      for (let j = 0; j < 4; j++) {
        x += tp[j] * V[j].x;
        y += tp[j] * V[j].y;
        z += tp[j] * V[j].z;
      }
      return { x: (x / m) * scale * 0.85, y: (y / m) * scale * 0.85, z: (z / m) * scale * 0.85 };
    }
    // mode === 'strip' (1D weight level)
    const om = (this.omega && this.omega.length === t)
      ? this.omega : Array.from({ length: t }, (_, i) => i + 1);
    const lvls = HJ.realizedLevels(t, n, om);
    const lo = lvls[0], hi = lvls[lvls.length - 1];
    const v = HJ.weightF(om, tp);
    const u = hi === lo ? 0 : ((v - lo) / (hi - lo)) * 2 - 1;
    const span = Math.max(1.8, (t - 1) * 1.15);
    // Slight deterministic vertical jitter inside same level so words fan nicely
    const ix = HJ.wordIndex(w, t);
    const row = ((ix % 5) - 2) * 0.14;
    return { x: u * span, y: row, z: 0 };
  }

  _recomputeTargets() {
    this.targetPos = this.words.map(w => this._computePos(w, this.morphMode));
  }

  _project(p) {
    // Camera looking at (0,0,0) from spherical (theta, phi, dist)
    const sp = Math.sin(this.cam.phi), cp = Math.cos(this.cam.phi);
    const ct = Math.cos(this.cam.theta), st = Math.sin(this.cam.theta);
    const cx = this.cam.dist * sp * ct;
    const cy = this.cam.dist * cp;
    const cz = this.cam.dist * sp * st;

    // Forward vector F = normalize(-camPos)
    const fl = Math.hypot(cx, cy, cz) || 1;
    const fx = -cx / fl, fy = -cy / fl, fz = -cz / fl;
    // Right vector R = normalize(F x Up), Up = (0,1,0)
    let rx = -fz, ry = 0, rz = fx;
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl; rz /= rl;
    // Camera true up U = R x F
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    const dx = p.x - cx, dy = p.y - cy, dz = p.z - cz;
    const vx = dx * rx + dy * ry + dz * rz;
    const vy = dx * ux + dy * uy + dz * uz;
    const vz = dx * fx + dy * fy + dz * fz; // depth along camera forward

    const fov = 440 * (Math.min(this.w, this.h) / 480);
    const invZ = fov / Math.max(0.2, vz);
    return {
      x: this.w * 0.5 + vx * invZ,
      y: this.h * 0.5 - vy * invZ,
      z: vz,
      scale: invZ
    };
  }

  _tick() {
    this._raf = requestAnimationFrame(() => this._tick());
    this.clock += 0.016;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.autoOrbit && !this.dragging && !reduced && (this.n === 3 || (this.morphMode === 'simplex' && this.t === 4))) {
      this.cam.targetTheta += 0.0038;
    }

    // Smooth spring camera
    this.cam.theta += (this.cam.targetTheta - this.cam.theta) * 0.14;
    this.cam.phi += (this.cam.targetPhi - this.cam.phi) * 0.14;
    this.cam.dist += (this.cam.targetDist - this.cam.dist) * 0.14;

    // Smooth morph interpolation
    for (let i = 0; i < this.curPos.length; i++) {
      const c = this.curPos[i], tg = this.targetPos[i];
      if (!tg) continue;
      c.x += (tg.x - c.x) * 0.13;
      c.y += (tg.y - c.y) * 0.13;
      c.z += (tg.z - c.z) * 0.13;
    }

    // Advance animated line tracer
    if (this.traceActive && this.lines.length) {
      this.tracePhase += 0.015;
      if (this.tracePhase >= 1) {
        this.tracePhase = 0;
        const pool = this._tracePool();
        this.traceLineIdx = (this.traceLineIdx + 1) % Math.max(1, pool.length);
      }
    }

    this._render();
  }

  _tracePool() {
    const monos = this.lines.filter(l => this.monoKeySet.has(l.key));
    return monos.length ? monos : this.lines;
  }

  _render() {
    const g = this.ctx, w = this.w, h = this.h;
    g.clearRect(0, 0, w, h);
    if (!this.curPos.length) return;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    // Project all vertices
    this.screenPts = this.curPos.map((p, i) => ({ ...this._project(p), i }));

    // 1. Subtle wireframe cube & coordinate axes in cube mode
    if (this.morphMode === 'cube') {
      const ext = (this.t - 1) * 0.5 + 0.32;
      const ey = this.n >= 2 ? ext : 0;
      const ez = this.n >= 3 ? ext : 0;
      const corners = [
        { x: -ext, y: -ey, z: -ez }, { x: ext, y: -ey, z: -ez },
        { x: ext, y: ey, z: -ez },   { x: -ext, y: ey, z: -ez },
        { x: -ext, y: -ey, z: ez },  { x: ext, y: -ey, z: ez },
        { x: ext, y: ey, z: ez },    { x: -ext, y: ey, z: ez }
      ].map(p => this._project(p));
      const boxEdges = this.n === 3
        ? [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
        : this.n === 2 ? [[0,1],[1,2],[2,3],[3,0]] : [[0,1]];
      g.strokeStyle = isLight ? 'rgba(30,45,65,0.14)' : 'rgba(139,161,184,0.16)';
      g.lineWidth = 1;
      g.beginPath();
      for (const [a, b] of boxEdges) {
        g.moveTo(corners[a].x, corners[a].y);
        g.lineTo(corners[b].x, corners[b].y);
      }
      g.stroke();

      // Axis labels near bottom-left corner
      const orig = this._project({ x: -ext - 0.12, y: -ey - 0.12, z: -ez - 0.12 });
      const axNames = ['x₁', 'x₂', 'x₃'];
      const axVecs = [
        { x: -ext + 0.5, y: -ey - 0.12, z: -ez - 0.12 },
        { x: -ext - 0.12, y: -ey + 0.5, z: -ez - 0.12 },
        { x: -ext - 0.12, y: -ey - 0.12, z: -ez + 0.5 }
      ];
      g.font = 'italic 11px Georgia, serif';
      for (let d = 0; d < this.n; d++) {
        const end = this._project(axVecs[d]);
        g.strokeStyle = isLight ? 'rgba(24,104,168,0.45)' : 'rgba(86,180,233,0.45)';
        g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(orig.x, orig.y); g.lineTo(end.x, end.y); g.stroke();
        g.fillStyle = isLight ? '#1868a8' : '#7ec8f2';
        g.fillText(axNames[d], end.x + 3, end.y + 3);
      }
    }

    // 2. Collect lines to draw
    let toDraw = [];
    if (this.display === 'all') toDraw = this.lines;
    else if (this.display === 'mono') toDraw = this.lines.filter(l => this.monoKeySet.has(l.key));
    else if (this.display === 'hover' && this.hoverIdx !== null) {
      toDraw = this.lines.filter(l => l.points.includes(this.hoverIdx));
    }

    const tracePool = this.traceActive ? this._tracePool() : [];
    const tracedLine = tracePool.length ? tracePool[this.traceLineIdx % tracePool.length] : null;
    if (tracedLine && !toDraw.includes(tracedLine)) toDraw = toDraw.concat([tracedLine]);
    if (this.hoverLine && !toDraw.includes(this.hoverLine)) toDraw = toDraw.concat([this.hoverLine]);

    this.drawnSegs = [];
    const drawItems = [];

    // Add line segments to depth-sorted draw queue
    for (const l of toDraw) {
      const mono = this.monoKeySet.has(l.key);
      const hot = (this.hoverLine && this.hoverLine.key === l.key) || (tracedLine && tracedLine.key === l.key);
      for (let k = 0; k + 1 < l.points.length; k++) {
        const a = this.screenPts[l.points[k]];
        const b = this.screenPts[l.points[k + 1]];
        const depth = (a.z + b.z) * 0.5;
        drawItems.push({ kind: 'seg', depth, a, b, l, mono, hot });
        this.drawnSegs.push({ a, b, l });
      }
    }

    // Add spheres to depth-sorted draw queue
    const baseR = 0.115 + 0.045 * (4 - this.t) / 2 + (this.n < 3 ? 0.035 : 0);
    for (let i = 0; i < this.screenPts.length; i++) {
      const sp = this.screenPts[i];
      drawItems.push({ kind: 'pt', depth: sp.z, sp, i, r: Math.max(5, baseR * sp.scale) });
    }

    // Painter's algorithm: far to near (larger z first)
    drawItems.sort((a, b) => b.depth - a.depth);

    const pulse = 0.65 + 0.35 * Math.sin(this.clock * 3.2);

    for (const item of drawItems) {
      if (item.kind === 'seg') {
        const { a, b, l, mono, hot } = item;
        const cHex = this.palette[this.col[l.points[0]] % this.palette.length];
        g.save();
        if (mono) {
          g.strokeStyle = cHex;
          g.lineWidth = hot ? 5.2 : 3.4;
          g.shadowColor = cHex;
          g.shadowBlur = hot ? 18 : 10 * pulse;
          g.globalAlpha = hot ? 1 : 0.88;
        } else if (hot) {
          g.strokeStyle = isLight ? '#161c26' : '#f0ede4';
          g.lineWidth = 3.2;
          g.globalAlpha = 0.95;
        } else {
          g.strokeStyle = isLight ? 'rgba(30,50,75,0.2)' : 'rgba(139,161,184,0.22)';
          g.lineWidth = 1.25;
          g.globalAlpha = 1;
        }
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        g.restore();
      } else {
        const { sp, i, r } = item;
        const cHex = this.palette[this.col[i] % this.palette.length];
        const isHover = (this.hoverIdx === i) || this.boostSet.has(i) ||
          (this.hoverLine && this.hoverLine.points.includes(i));
        const rad = isHover ? r * 1.24 : r;

        // Soft 3D sphere shading via radial gradient
        const grad = g.createRadialGradient(
          sp.x - rad * 0.32, sp.y - rad * 0.32, rad * 0.1,
          sp.x, sp.y, rad
        );
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.28, cHex);
        grad.addColorStop(1, this._shadeHex(cHex, -48));

        g.save();
        if (isHover) {
          g.shadowColor = cHex;
          g.shadowBlur = 16;
        }
        g.beginPath();
        g.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
        g.fillStyle = grad;
        g.fill();

        if (isHover) {
          g.strokeStyle = isLight ? '#161c26' : '#ffffff';
          g.lineWidth = 2;
          g.stroke();
        }
        g.restore();

        // Subtle word label when zoomed/small or hovered
        if (isHover || (this.n <= 2 && this.t <= 4 && this.morphMode === 'cube')) {
          g.fillStyle = isLight ? 'rgba(20,28,38,0.82)' : 'rgba(236,232,220,0.88)';
          g.font = '600 10px ui-monospace, monospace';
          g.textAlign = 'center';
          g.fillText(this.words[i].join(''), sp.x, sp.y - rad - 5);
        }
      }
    }

    // 3. Draw Animated Line Tracer particle & wildcard badge
    if (tracedLine) {
      const pts = tracedLine.points.map(idx => this.screenPts[idx]);
      const segs = pts.length - 1;
      const posF = this.tracePhase * segs;
      const si = Math.min(segs - 1, Math.floor(posF));
      const frac = posF - si;
      const px = pts[si].x + (pts[si + 1].x - pts[si].x) * frac;
      const py = pts[si].y + (pts[si + 1].y - pts[si].y) * frac;
      const curLetter = Math.min(this.t, Math.floor(this.tracePhase * this.t) + 1);

      g.save();
      g.beginPath();
      g.arc(px, py, 7.5, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.shadowColor = '#56b4e9';
      g.shadowBlur = 18;
      g.fill();

      // Badge top-right
      const tag = `Tracing ${tracedLine.label}  (∗ = ${curLetter})`;
      g.font = '600 11px ui-monospace, monospace';
      const tw = g.measureText(tag).width + 20;
      g.fillStyle = isLight ? 'rgba(255,255,255,0.92)' : 'rgba(10,16,24,0.88)';
      g.strokeStyle = '#56b4e9';
      g.lineWidth = 1;
      g.beginPath();
      g.roundRect(w - tw - 12, 10, tw, 26, 7);
      g.fill();
      g.stroke();
      g.fillStyle = isLight ? '#161c26' : '#ece8dc';
      g.textAlign = 'left';
      g.fillText(tag, w - tw - 2, 27);
      g.restore();
    }
  }

  _shadeHex(hex, amt) {
    let col = hex.replace('#', '');
    if (col.length === 3) col = col.split('').map(c => c + c).join('');
    const num = parseInt(col, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
    const b = Math.max(0, Math.min(255, (num & 0xff) + amt));
    return `rgb(${r},${g},${b})`;
  }

  _pickPoint(px, py) {
    let best = null, bestZ = Infinity;
    const baseR = 0.125 + 0.045 * (4 - this.t) / 2 + (this.n < 3 ? 0.035 : 0);
    for (const sp of this.screenPts) {
      const rad = Math.max(10, baseR * sp.scale + 5);
      const d = Math.hypot(px - sp.x, py - sp.y);
      if (d <= rad && sp.z < bestZ) { bestZ = sp.z; best = sp.i; }
    }
    return best;
  }

  _pickLine(px, py) {
    let best = null, bestD = 9;
    for (const seg of this.drawnSegs) {
      const vx = seg.b.x - seg.a.x, vy = seg.b.y - seg.a.y;
      const L2 = vx * vx + vy * vy || 1e-9;
      let s = ((px - seg.a.x) * vx + (py - seg.a.y) * vy) / L2;
      s = Math.max(0, Math.min(1, s));
      const d = Math.hypot(px - (seg.a.x + s * vx), py - (seg.a.y + s * vy));
      if (d < bestD) { bestD = d; best = seg.l; }
    }
    return best;
  }

  _bindEvents() {
    const el = this.container;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.dragging = true;
      this.moved = 0;
      el.classList.add('grabbing');
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinchD = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });

    el.addEventListener('pointermove', e => {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      if (this.pointers.has(e.pointerId)) {
        const p = this.pointers.get(e.pointerId);
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        p.x = e.clientX; p.y = e.clientY;
        if (this.pointers.size === 1) {
          this.moved += Math.abs(dx) + Math.abs(dy);
          if (this.moved > 4) this.autoOrbit = false;
          this.cam.targetTheta += dx * 0.0085;
          this.cam.targetPhi = Math.min(Math.PI - 0.06, Math.max(0.06, this.cam.targetPhi - dy * 0.0085));
        } else if (this.pointers.size === 2) {
          const [a, b] = [...this.pointers.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (this.pinchD > 0) {
            this.cam.targetDist = Math.min(28, Math.max(2.2, this.cam.targetDist * this.pinchD / d));
          }
          this.pinchD = d; this.moved = 99;
        }
      } else {
        const idx = this._pickPoint(px, py);
        const line = idx === null ? this._pickLine(px, py) : null;
        this.hoverIdx = idx;
        this.hoverLine = line;
        if (this.opts.onHover) this.opts.onHover(idx, line, e.clientX, e.clientY);
      }
    });

    const endPtr = e => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 0) {
        this.dragging = false;
        el.classList.remove('grabbing');
        if (this.moved <= 5) {
          const rect = this.canvas.getBoundingClientRect();
          const idx = this._pickPoint(e.clientX - rect.left, e.clientY - rect.top);
          if (idx !== null && this.opts.onClickPoint) this.opts.onClickPoint(idx);
        }
      }
    };
    el.addEventListener('pointerup', endPtr);
    el.addEventListener('pointercancel', endPtr);
    el.addEventListener('pointerleave', () => {
      if (!this.dragging) {
        this.hoverIdx = null;
        this.hoverLine = null;
        if (this.opts.onHover) this.opts.onHover(null, null, NaN, NaN);
      }
    });
    el.addEventListener('wheel', e => {
      e.preventDefault();
      this.cam.targetDist = Math.min(28, Math.max(2.2, this.cam.targetDist * Math.exp(e.deltaY * 0.0011)));
    }, { passive: false });
  }
}

if (typeof window !== 'undefined') window.CubeRenderer3D = CubeRenderer3D;
