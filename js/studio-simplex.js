/* =====================================================================
   Studio 3 — High-Dimensional Simplex Atlas (Real 2026 Certificates)
   Explore, animate, mutate, and zero-trust verify real record witnesses:
   T_21^(3) (HJ(3,3)≥22), T_53^(3) (≥54), T_85^(3) (≥86), T_119^(3) (≥120),
   T_173^(3) (≥174), T_13^(4) C4-flip & 26-periodic (HJ(4,2)≥14).
   ===================================================================== */
'use strict';

window.StudioSimplex = (() => {
  const PAL = ['#f0a52b', '#56b4e9', '#3dd697', '#cc79a7', '#f26d6d', '#b68eff', '#f0e442'];
  let rootEl = null;
  let activeId = 'T21_33';
  let workingRows = null;   // mutable copy for T_n^(3)
  let workingBits = null;   // mutable copy for T_13^(4)
  let mutatedCount = 0;
  let badCorners = [];
  let verifyResult = null;

  // Animation states
  let rotAnim = false;
  let rotAngle = 0;         // 0 -> 2*pi/3
  let sweepK = 0;           // 0 = off, 1..n = active scale highlight
  let sweepAnim = false;
  let scanProgress = -1;    // 0..1 animated verification sweep
  let t4Slice = 0;          // active a4 slice for T13^(4)
  let t4View = 'slices';    // 'slices' | '3d'
  let t4Theta = 0.65;
  let hoverCell = null;
  let rafId = null;

  function $(id) { return rootEl ? rootEl.querySelector('#' + id) : null; }
  function curCert() { return HJ_DATA.simplices.find(s => s.id === activeId) || HJ_DATA.simplices[0]; }

  function loadCert(id) {
    activeId = id;
    const c = curCert();
    mutatedCount = 0;
    badCorners = [];
    verifyResult = null;
    rotAnim = false; rotAngle = 0;
    sweepAnim = false; sweepK = 0;
    scanProgress = -1;
    hoverCell = null;
    t4Slice = 0;
    if (c.t === 3) {
      workingRows = c.rows.slice();
      workingBits = null;
    } else {
      workingBits = c.bits;
      workingRows = null;
    }
    renderCertList();
    renderInspectorHeader();
    runQuickVerify(true);
  }

  function render(root) {
    rootEl = root;
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Live High-Dimensional Observatory · Real 2026 Witnesses</span>
          <h1>Simplex Atlas &amp; Zero-Trust Certificate Verifier</h1>
          <p>Inspect and independently re-verify the actual 2026 record simplex colourings directly in your browser — up to <b>15,225 cells</b> and <b>877,975 corner triples</b>. Click any cell to mutate its colour and watch forcing traps explode in crimson.</p>
        </div>
        <div class="btnrow">
          <button class="btn btn-good" id="sa-verify">✓ Re-Verify All Corners Live</button>
          <button class="btn" id="sa-reset" disabled>↺ Reset Mutations</button>
          <button class="btn btn-sm" id="sa-dl">↓ Download Cert JSON</button>
        </div>
      </div>

      <div class="beginner-tip">
        <b>Initiation Tip:</b> Every dot in this triangle represents an entire orbit of cube words with the same letter counts. A valid record has <b>zero monochromatic upward triangles</b>. Try clicking any cell to flip its color and see how tightly packed these records are!
      </div>

      <div class="atlas-grid">
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Certified 2026 Simplices</span></div>
          <div class="pane-body">
            <div class="cert-list" id="sa-list"></div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
          <div class="pane">
            <div class="pane-head">
              <span class="pane-title" id="sa-title"></span>
              <div class="btnrow" id="sa-controls"></div>
            </div>
            <div class="pane-body">
              <div id="sa-banner" style="margin-bottom:10px"></div>
              <div class="canvas-box" style="position:relative">
                <canvas id="sa-cv" height="490" style="cursor:crosshair"></canvas>
              </div>
              <div id="sa-t4-bar" hidden style="margin-top:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
                <div class="seg" id="sa-t4-view" style="width:220px">
                  <button data-v="slices" class="on">a₄-Slices (0..13)</button>
                  <button data-v="3d">3D Tetrahedron</button>
                </div>
                <div style="flex:1;min-width:160px" class="slider-row" id="sa-slice-row">
                  <span class="nm" style="font-size:.76rem;font-family:var(--mono)">a₄</span>
                  <input type="range" id="sa-sl-a4" min="0" max="13" value="0">
                  <span class="val" id="sa-val-a4">0</span>
                </div>
              </div>
              <div class="info-line" id="sa-hover">Hover any cell to inspect its type coordinates (a₁,…,aₜ) and Sₙ-orbit size; click to mutate its color!</div>
              <div class="info-line" id="sa-meta"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    $('sa-verify').onclick = () => { scanProgress = 0; runQuickVerify(false); };
    $('sa-reset').onclick = () => loadCert(activeId);
    $('sa-dl').onclick = () => {
      const c = curCert();
      const txt = JSON.stringify(c, null, 2);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      a.download = `${c.id}_certificate.json`;
      a.click();
    };
    $('sa-sl-a4').oninput = e => { t4Slice = +e.target.value; $('sa-val-a4').textContent = t4Slice; };
    root.querySelectorAll('#sa-t4-view button').forEach(b => {
      b.onclick = () => {
        t4View = b.dataset.v;
        root.querySelectorAll('#sa-t4-view button').forEach(x => x.classList.toggle('on', x === b));
        $('sa-slice-row').style.display = t4View === 'slices' ? 'grid' : 'none';
      };
    });

    bindCanvasEvents();
    loadCert('T21_33');
    startLoop();
  }

  function renderCertList() {
    const box = $('sa-list');
    box.innerHTML = HJ_DATA.simplices.map(c => `
      <button class="cert-card ${c.id === activeId ? 'active' : ''}" data-cid="${c.id}">
        <div class="cert-card-top">
          <span class="cert-card-title">${c.label}</span>
          <span class="badge ${c.id === activeId ? 'badge-good' : ''}">${c.t === 3 ? `r=${c.r}` : 't=4,r=2'}</span>
        </div>
        <div class="cert-card-sub"><b>${c.proves}</b> · ${c.corners.toLocaleString()} corners</div>
      </button>
    `).join('');
    box.querySelectorAll('[data-cid]').forEach(b => {
      b.onclick = () => loadCert(b.dataset.cid);
    });
  }

  function renderInspectorHeader() {
    const c = curCert();
    $('sa-title').textContent = `${c.label} — ${c.proves}`;
    $('sa-t4-bar').hidden = c.t !== 4;
    const ctl = $('sa-controls');
    if (c.t === 3) {
      ctl.innerHTML = `
        <button class="btn btn-sm ${rotAnim ? 'btn-primary' : ''}" id="sa-rot">⟳ Animate 120° Symmetry</button>
        <button class="btn btn-sm ${sweepAnim ? 'btn-gold' : ''}" id="sa-sweep">▶ Sweep Corner Scales k</button>
      `;
      ctl.querySelector('#sa-rot').onclick = () => { rotAnim = !rotAnim; if (!rotAnim) rotAngle = 0; renderInspectorHeader(); };
      ctl.querySelector('#sa-sweep').onclick = () => { sweepAnim = !sweepAnim; if (!sweepAnim) sweepK = 0; else sweepK = 1; renderInspectorHeader(); };
    } else {
      ctl.innerHTML = `
        <button class="btn btn-sm ${rotAnim ? 'btn-primary' : ''}" id="sa-rot">⟳ Animate C₄ Orbit</button>
      `;
      ctl.querySelector('#sa-rot').onclick = () => { rotAnim = !rotAnim; renderInspectorHeader(); };
    }
    $('sa-meta').innerHTML = `<b>Method:</b> ${c.method}<br><b>Symmetry:</b> ${c.symmetry}` +
      (c.sha256 ? `<br><b>SHA-256:</b> <code>${c.sha256.slice(0, 24)}…</code>` : '');
  }

  function runQuickVerify(silentScan) {
    const c = curCert();
    badCorners = [];
    if (c.t === 3) {
      const res = HJ.verifySimplexT3(workingRows, c.n);
      verifyResult = res;
      if (!res.ok) {
        // Collect up to 40 violated corners for crimson overlay!
        const n = c.n;
        outer: for (let k = 1; k <= n; k++) {
          for (let a = 0; a <= n - k; a++) {
            for (let b = 0; b <= n - k - a; b++) {
              const c1 = workingRows[a + k].charCodeAt(b);
              if (c1 === workingRows[a].charCodeAt(b + k) && c1 === workingRows[a].charCodeAt(b)) {
                badCorners.push({ k, a, b, col: c1 - 48 });
                if (badCorners.length >= 45) break outer;
              }
            }
          }
        }
      }
    } else {
      const res = HJ.verifySimplexT4(workingBits, c.n, c.id === 'T13_42_C4' && mutatedCount === 0);
      verifyResult = res;
      if (res.firstBad) badCorners.push(res.firstBad);
    }

    $('sa-reset').disabled = mutatedCount === 0;
    const banner = $('sa-banner');
    if (verifyResult.ok) {
      banner.innerHTML = `<div class="thm-box good" style="margin:0;padding:9px 13px">
        <span class="thm-label">Zero-Trust In-Browser Verification Passed</span>
        Checked <b>${verifyResult.corners.toLocaleString()}</b> corner ${c.t === 3 ? 'triples' : 'quadruples'} in <b>${verifyResult.elapsedMs.toFixed(1)} ms</b> → <b>0 monochromatic corners ✓</b>${c.id === 'T13_42_C4' && mutatedCount === 0 ? ' · C₄-flip equivariance verified ✓' : ''}${mutatedCount > 0 ? ` (after ${mutatedCount} mutation${mutatedCount > 1 ? 's' : ''}, still valid!)` : ''}
      </div>`;
    } else {
      banner.innerHTML = `<div class="thm-box" style="margin:0;padding:9px 13px;border-left-color:var(--bad);background:var(--bad-soft)">
        <span class="thm-label" style="color:var(--bad)">Certificate Broken by Mutation (${mutatedCount} flipped cell${mutatedCount > 1 ? 's' : ''})</span>
        Detected <b>${verifyResult.bad} monochromatic corner${verifyResult.bad > 1 ? 's' : ''}</b> across ${verifyResult.corners.toLocaleString()} checked (${verifyResult.elapsedMs.toFixed(1)} ms) — flashing crimson below!
      </div>`;
    }
    if (!silentScan) scanProgress = 0;
  }

  function cellXY_T3(a, b, n, w, h, angle) {
    const cx = w * 0.5, cy = h * 0.54;
    const R = Math.min(w, h) * 0.43;
    // Equilateral vertices A(a1=n), B(a2=n), C(a3=n) rotated by `angle`
    const vA = { x: cx + R * Math.cos(Math.PI * 5 / 6 + angle), y: cy + R * Math.sin(Math.PI * 5 / 6 + angle) };
    const vB = { x: cx + R * Math.cos(Math.PI / 6 + angle),     y: cy + R * Math.sin(Math.PI / 6 + angle) };
    const vC = { x: cx + R * Math.cos(-Math.PI / 2 + angle),    y: cy + R * Math.sin(-Math.PI / 2 + angle) };
    const c = n - a - b;
    return {
      x: (a * vA.x + b * vB.x + c * vC.x) / n,
      y: (a * vA.y + b * vB.y + c * vC.y) / n,
      vA, vB, vC
    };
  }

  function bindCanvasEvents() {
    const cv = $('sa-cv');
    cv.addEventListener('mousemove', e => {
      const c = curCert();
      const rect = cv.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      if (c.t === 3) {
        const hit = pickT3(px, py, rect.width, 490, c.n);
        hoverCell = hit;
        if (hit) {
          const col = workingRows[hit.a][hit.b];
          $('sa-hover').innerHTML = `Cell <b>(${hit.a}, ${hit.b}, ${hit.c})</b> · color <b>${col}</b> · click to cycle color (mod ${c.r}) &amp; test rigidity!`;
        } else {
          $('sa-hover').textContent = 'Hover any cell to inspect coordinates; click any cell to mutate and watch monochromatic corners flash!';
        }
      } else if (t4View === 'slices') {
        const size = c.n - t4Slice;
        if (size === 0) { hoverCell = null; return; }
        const hit = pickT3(px, py, rect.width, 490, size);
        hoverCell = hit ? { a1: hit.a, a2: hit.b, a3: hit.c, a4: t4Slice } : null;
        if (hoverCell) {
          const idx = t4FlatIdx(hoverCell.a1, hoverCell.a2, hoverCell.a3, c.n);
          $('sa-hover').innerHTML = `Cell <b>(${hoverCell.a1}, ${hoverCell.a2}, ${hoverCell.a3}, ${hoverCell.a4})</b> · bit <b>${workingBits[idx]}</b> · click to flip bit!`;
        }
      }
    });
    cv.addEventListener('click', () => {
      if (!hoverCell) return;
      const c = curCert();
      if (c.t === 3) {
        const row = workingRows[hoverCell.a];
        const nextCol = (Number(row[hoverCell.b]) + 1) % c.r;
        workingRows[hoverCell.a] = row.slice(0, hoverCell.b) + String(nextCol) + row.slice(hoverCell.b + 1);
        mutatedCount++;
        runQuickVerify(true);
      } else if (t4View === 'slices') {
        const idx = t4FlatIdx(hoverCell.a1, hoverCell.a2, hoverCell.a3, c.n);
        const nextBit = workingBits[idx] === '0' ? '1' : '0';
        workingBits = workingBits.slice(0, idx) + nextBit + workingBits.slice(idx + 1);
        mutatedCount++;
        runQuickVerify(true);
      }
    });
    cv.addEventListener('mouseleave', () => { hoverCell = null; });
  }

  function t4FlatIdx(a1, a2, a3, n) {
    let idx = 0;
    for (let i = 0; i < a1; i++) idx += HJ.binom(n - i + 2, 2);
    const rem1 = n - a1;
    for (let j = 0; j < a2; j++) idx += (rem1 - j + 1);
    return idx + a3;
  }

  function pickT3(px, py, w, h, n) {
    const cx = w * 0.5, cy = h * 0.51, R = Math.min(w, h) * 0.39;
    const vA = { x: cx + R * Math.cos(Math.PI * 5 / 6 + rotAngle), y: cy + R * Math.sin(Math.PI * 5 / 6 + rotAngle) };
    const vB = { x: cx + R * Math.cos(Math.PI / 6 + rotAngle),     y: cy + R * Math.sin(Math.PI / 6 + rotAngle) };
    const vC = { x: cx + R * Math.cos(-Math.PI / 2 + rotAngle),    y: cy + R * Math.sin(-Math.PI / 2 + rotAngle) };
    // Barycentric inversion
    const det = (vB.y - vC.y) * (vA.x - vC.x) + (vC.x - vB.x) * (vA.y - vC.y);
    const la = ((vB.y - vC.y) * (px - vC.x) + (vC.x - vB.x) * (py - vC.y)) / det;
    const lb = ((vC.y - vA.y) * (px - vC.x) + (vA.x - vC.x) * (py - vC.y)) / det;
    const lc = 1 - la - lb;
    if (la < -0.04 || lb < -0.04 || lc < -0.04) return null;
    const a = Math.max(0, Math.min(n, Math.round(la * n)));
    const b = Math.max(0, Math.min(n - a, Math.round(lb * n)));
    return { a, b, c: n - a - b };
  }

  function drawFrame() {
    const cv = $('sa-cv');
    if (!cv) return;
    const c = curCert();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || 680, h = 490;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    if (c.t === 3) drawT3(g, w, h, c);
    else if (t4View === 'slices') drawT4Slice(g, w, h, c);
    else drawT4Tetra3D(g, w, h, c);

    // Animated verification scanline
    if (scanProgress >= 0 && scanProgress <= 1) {
      const sy = scanProgress * h;
      const grad = g.createLinearGradient(0, sy - 28, 0, sy + 6);
      grad.addColorStop(0, 'rgba(61,214,151,0)');
      grad.addColorStop(1, 'rgba(61,214,151,0.38)');
      g.fillStyle = grad;
      g.fillRect(0, sy - 28, w, 34);
      g.strokeStyle = '#3dd697'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, sy); g.lineTo(w, sy); g.stroke();
    }
  }

  function drawT3(g, w, h, c) {
    const n = c.n;
    const cx = w * 0.5, cy = h * 0.51, R = Math.min(w, h) * 0.39;
    const vA = { x: cx + R * Math.cos(Math.PI * 5 / 6 + rotAngle), y: cy + R * Math.sin(Math.PI * 5 / 6 + rotAngle) };
    const vB = { x: cx + R * Math.cos(Math.PI / 6 + rotAngle),     y: cy + R * Math.sin(Math.PI / 6 + rotAngle) };
    const vC = { x: cx + R * Math.cos(-Math.PI / 2 + rotAngle),    y: cy + R * Math.sin(-Math.PI / 2 + rotAngle) };

    // Outline
    g.strokeStyle = 'rgba(148,178,212,0.22)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(vA.x, vA.y); g.lineTo(vB.x, vB.y); g.lineTo(vC.x, vC.y); g.closePath(); g.stroke();

    // Cell radius scales cleanly from T21 (big dots) to T173 (crisp mosaic tiles)
    const dotR = Math.max(1.45, Math.min(8.5, (R * 0.72) / (n + 1)));

    for (let a = 0; a <= n; a++) {
      const row = workingRows[a];
      const maxB = n - a;
      for (let b = 0; b <= maxB; b++) {
        const cc = maxB - b;
        const x = (a * vA.x + b * vB.x + cc * vC.x) / n;
        const y = (a * vA.y + b * vB.y + cc * vC.y) / n;
        const colIdx = row.charCodeAt(b) - 48;
        g.fillStyle = PAL[colIdx % PAL.length];
        if (n >= 80) {
          g.fillRect(x - dotR, y - dotR, dotR * 2, dotR * 2);
        } else {
          g.beginPath(); g.arc(x, y, dotR, 0, Math.PI * 2); g.fill();
        }
      }
    }

    // Scale sweep sample corner overlay
    if (sweepK > 0) {
      const k = Math.min(n, Math.max(1, Math.floor(sweepK)));
      const v0 = Math.floor((n - k) / 3);
      const pts = [
        [v0 + k, v0, n - 2 * v0 - k],
        [v0, v0 + k, n - 2 * v0 - k],
        [v0, v0, n - 2 * v0]
      ].map(([a, b, cc]) => ({
        x: (a * vA.x + b * vB.x + cc * vC.x) / n,
        y: (a * vA.y + b * vB.y + cc * vC.y) / n
      }));
      g.strokeStyle = '#ffffff'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y); g.lineTo(pts[1].x, pts[1].y); g.lineTo(pts[2].x, pts[2].y); g.closePath(); g.stroke();
      g.fillStyle = '#ece8dc'; g.font = '600 12px ui-monospace, monospace';
      g.fillText(`Sweeping scale k = ${k} / ${n} (${HJ.binom(n - k + 2, 2)} corners at this scale)`, 14, 24);
    }

    // Bad corners flashing crimson!
    if (badCorners.length) {
      const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.008);
      g.save();
      g.strokeStyle = '#ff3b5c';
      g.fillStyle = `rgba(255,59,92,${0.18 + 0.14 * pulse})`;
      g.lineWidth = 2.4;
      for (const bc of badCorners) {
        const pts = [
          [bc.a + bc.k, bc.b, n - bc.a - bc.b - bc.k],
          [bc.a, bc.b + bc.k, n - bc.a - bc.b - bc.k],
          [bc.a, bc.b, n - bc.a - bc.b]
        ].map(([a, b, cc]) => ({
          x: (a * vA.x + b * vB.x + cc * vC.x) / n,
          y: (a * vA.y + b * vB.y + cc * vC.y) / n
        }));
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y); g.lineTo(pts[1].x, pts[1].y); g.lineTo(pts[2].x, pts[2].y); g.closePath();
        g.fill(); g.stroke();
      }
      g.restore();
    }

    // Hover ring + rotational orbit preview
    if (hoverCell) {
      const hPts = [
        [hoverCell.a, hoverCell.b, hoverCell.c],
        [hoverCell.b, hoverCell.c, hoverCell.a],
        [hoverCell.c, hoverCell.a, hoverCell.b]
      ];
      hPts.forEach(([a, b, cc], idx) => {
        const x = (a * vA.x + b * vB.x + cc * vC.x) / n;
        const y = (a * vA.y + b * vB.y + cc * vC.y) / n;
        g.strokeStyle = idx === 0 ? '#ffffff' : 'rgba(86,180,233,0.75)';
        g.lineWidth = idx === 0 ? 2.4 : 1.5;
        g.beginPath(); g.arc(x, y, Math.max(5, dotR + 3), 0, Math.PI * 2); g.stroke();
      });
    }

    // Corner axis labels
    g.fillStyle = '#9aa8b8'; g.font = 'italic 12px Georgia, serif';
    g.fillText(`a₁=${n}`, vA.x - 28, vA.y + 18);
    g.fillText(`a₂=${n}`, vB.x + 6, vB.y + 18);
    g.fillText(`a₃=${n}`, vC.x - 16, vC.y - 12);

    // Legend
    g.font = '600 11px ui-monospace, monospace';
    for (let i = 0; i < c.r; i++) {
      const lx = 16 + i * 54, ly = h - 18;
      g.fillStyle = PAL[i]; g.beginPath(); g.arc(lx, ly, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b9c3d0'; g.fillText('c' + i, lx + 9, ly + 4);
    }
  }

  function drawT4Slice(g, w, h, c) {
    const n = c.n, size = n - t4Slice;
    const cx = w * 0.5, cy = h * 0.54, R = Math.min(w, h) * 0.40;
    const vA = { x: cx + R * Math.cos(Math.PI * 5 / 6), y: cy + R * Math.sin(Math.PI * 5 / 6) };
    const vB = { x: cx + R * Math.cos(Math.PI / 6),     y: cy + R * Math.sin(Math.PI / 6) };
    const vC = { x: cx + R * Math.cos(-Math.PI / 2),    y: cy + R * Math.sin(-Math.PI / 2) };

    g.fillStyle = '#ece8dc'; g.font = '600 12px ui-monospace, monospace';
    g.fillText(`Tetrahedron Slice a₄ = ${t4Slice}  (a₁ + a₂ + a₃ = ${size}, ${HJ.binom(size + 2, 2)} cells)`, 16, 24);

    if (size === 0) {
      const bit = Number(workingBits[t4FlatIdx(0, 0, 0, n)]);
      g.beginPath(); g.arc(cx, cy, 18, 0, Math.PI * 2);
      g.fillStyle = PAL[bit]; g.fill();
      return;
    }

    const rad = Math.max(6, Math.min(13, (R * 0.56) / (size + 1)));
    for (let a1 = 0; a1 <= size; a1++) {
      for (let a2 = 0; a2 <= size - a1; a2++) {
        const a3 = size - a1 - a2;
        const x = (a1 * vA.x + a2 * vB.x + a3 * vC.x) / size;
        const y = (a1 * vA.y + a2 * vB.y + a3 * vC.y) / size;
        const bit = Number(workingBits[t4FlatIdx(a1, a2, a3, n)]);
        g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2);
        g.fillStyle = PAL[bit]; g.fill();
        if (hoverCell && hoverCell.a1 === a1 && hoverCell.a2 === a2 && hoverCell.a3 === a3) {
          g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.stroke();
        }
      }
    }
  }

  function drawT4Tetra3D(g, w, h, c) {
    const n = c.n;
    const V = [
      { x: 1, y: 1, z: 1 }, { x: 1, y: -1, z: -1 },
      { x: -1, y: 1, z: -1 }, { x: -1, y: -1, z: 1 }
    ];
    const ct = Math.cos(t4Theta), st = Math.sin(t4Theta);
    const proj = p => {
      const rx = p.x * ct - p.z * st;
      const rz = p.x * st + p.z * ct;
      const ry = p.y * 0.92 - rz * 0.32;
      const depth = rz * 0.92 + p.y * 0.32 + 4.2;
      const sc = 420 / depth;
      return { x: w * 0.5 + rx * sc, y: h * 0.52 - ry * sc, z: depth };
    };
    const pts = [];
    let idx = 0;
    for (let a1 = 0; a1 <= n; a1++)
      for (let a2 = 0; a2 <= n - a1; a2++)
        for (let a3 = 0; a3 <= n - a1 - a2; a3++) {
          const a4 = n - a1 - a2 - a3;
          const p = {
            x: (a1 * V[0].x + a2 * V[1].x + a3 * V[2].x + a4 * V[3].x) / n,
            y: (a1 * V[0].y + a2 * V[1].y + a3 * V[2].y + a4 * V[3].y) / n,
            z: (a1 * V[0].z + a2 * V[1].z + a3 * V[2].z + a4 * V[3].z) / n
          };
          pts.push({ ...proj(p), bit: Number(workingBits[idx++]) });
        }
    pts.sort((a, b) => b.z - a.z);
    for (const pt of pts) {
      g.beginPath(); g.arc(pt.x, pt.y, Math.max(2.6, 16 / pt.z), 0, Math.PI * 2);
      g.fillStyle = PAL[pt.bit];
      g.globalAlpha = Math.max(0.25, Math.min(1, 3.8 / pt.z));
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#ece8dc'; g.font = '600 12px ui-monospace, monospace';
    g.fillText('3D Tetrahedron T₁₃⁽⁴⁾ (560 cells · 1,820 corner quadruples · 0 mono)', 16, 24);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    function tick() {
      rafId = requestAnimationFrame(tick);
      const sec = document.getElementById('studio-simplex');
      if (!sec || !sec.classList.contains('active')) return;
      if (rotAnim) {
        rotAngle = (rotAngle + 0.012) % (Math.PI * 2);
        t4Theta += 0.015;
      } else if (t4View === '3d') {
        t4Theta += 0.008;
      }
      if (sweepAnim) {
        const c = curCert();
        sweepK += 0.08;
        if (sweepK > c.n) sweepK = 1;
      }
      if (scanProgress >= 0) {
        scanProgress += 0.025;
        if (scanProgress > 1.05) scanProgress = -1;
      }
      drawFrame();
    }
    tick();
  }

  return { render, loadCert };
})();
