/* =====================================================================
   Studio 2 — 3D Cube Lab ([t]^n, 4 Line Families, Linked Simplex & Rado)
   Upgraded with zero-dependency CubeRenderer3D, live Cube↔Simplex
   ↔Strip morphing, animated wildcard tracer, equivariant painting, and
   2026 presets (Rabung p=13, m=3 Zipper p=37, T13 C4-flip slice).
   Exposes window.HJX so Studio 5 (Forcing Graphs) stays live-synced.
   ===================================================================== */
'use strict';

window.StudioCube = (() => {
  const PALETTE = ['#f0a52b', '#56b4e9', '#3dd697', '#f0e442', '#cc79a7', '#d55e00'];
  const FAMNAME = { comb: 'combinatorial', unit: 'unit-cyclic', geom: 'geometric', cyc: 'cyclic' };
  const SUP = n => ({ 1: '¹', 2: '²', 3: '³' })[n] || ('^' + n);

  const S = {
    t: 3, n: 3, r: 2,
    family: 'comb',
    restrict: 'all', K: 1, q: 1,
    display: 'all',
    paint: 0, paintMode: 'single', // single | orbit | equiv
    col: [],
    info: { kind: 'random', desc: 'random', omega: null, chi: null },
    regen: null
  };

  const lineCache = new Map();
  let renderer3d = null;
  let rootEl = null;
  let cellHits = [];
  let simplexHoverKey = null;

  function $(id) { return rootEl ? rootEl.querySelector('#' + id) : document.getElementById(id); }

  function familyLines(fam) {
    const key = S.t + '|' + S.n + '|' + fam;
    if (!lineCache.has(key)) lineCache.set(key, HJ.lines(S.t, S.n, fam));
    return lineCache.get(key);
  }
  function currentLines(fam) {
    let ls = familyLines(fam);
    if (S.restrict === 'K') ls = ls.filter(l => l.active.length <= S.K);
    if (S.restrict === 'q') ls = ls.filter(l => l.nIntervals <= S.q);
    return ls;
  }
  function restrictText() {
    return S.restrict === 'K' ? ` in L[${S.K}]` : S.restrict === 'q' ? ` in L(${S.q})` : '';
  }

  function log(html) {
    const box = $('lablog');
    if (!box) return;
    const d = document.createElement('div');
    d.className = 'ent';
    const tm = new Date().toTimeString().slice(0, 8);
    d.innerHTML = `<span class="tm">${tm}</span> · ${html}`;
    box.appendChild(d);
    while (box.children.length > 18) box.removeChild(box.firstChild);
  }

  function owPreset(omega, chi, desc) {
    const info = { kind: 'ow', desc, omega, chi };
    return (t, n, r) => t !== omega.length ? null
      : { col: HJ.oneWeight(t, n, omega, x => ((chi(x) % r) + r) % r), info };
  }

  const PRESETS = [
    {
      id: 'p314', label: '⌊(σ mod 4)/2⌋ — HJ(3,2)=4 witness (arXiv:2606.22155)', t: 3, n: 3, r: 2,
      note: 'Classic symmetric 2-coloring of [3]³ with 0 monochromatic combinatorial lines.',
      make: () => {
        const chi = s => Math.floor((s % 4) / 2);
        const info = { kind: 'sum', desc: '⌊(σ mod 4)/2⌋ (arXiv:2606.22155)', omega: [1, 2, 3], chi };
        return { mk: (t, n) => t === 3 ? { col: HJ.sumType(3, n, chi), info } : null };
      }
    },
    {
      id: 'a1', label: 'T₂₁⁽³⁾ slice — HJ(3,3) ≥ 22 (HJBounds.hj33_sym_ge_22)', t: 3, n: 3, r: 3,
      note: 'Monotonicity shift of the 253-cell HJ(3,3) ≥ 22 witness down to [3]³.',
      make: () => {
        const tail = { 18: '1001', 19: '120', 20: '20', 21: '0' };
        return {
          mk: (t, n, r) => {
            if (t !== 3 || n !== 3 || r < 3) return null;
            const d = new Map();
            for (const c of HJ.simplex(3, 3)) d.set(HJ.cellKey(c), +tail[18 + c[0]][c[1]]);
            return { col: HJ.liftDescent(d, 3, 3), info: { kind: 'sym', desc: 'T₂₁⁽³⁾ monotonicity slice (HJBounds.hj33_sym_ge_22)', omega: null, chi: null } };
          }
        };
      }
    },
    {
      id: 'rec26', label: 'ω=(0,2,3,5) mod 26 — HJ(4,2) ≥ 14 (arXiv:2606.22155)', t: 4, r: 2,
      note: 'Line-free on [4]ⁿ for all n ≤ 13; bracket cap 12 + boundary scale 1.',
      make: () => ({
        mk: owPreset([0, 2, 3, 5],
          HJ.periodic([1, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0]),
          'ω=(0,2,3,5) mod 26 (HJ(4,2)≥14, HJBounds.hj42_ge_14_oneweight)')
      })
    },
    {
      id: 'rab13', label: 'Gen. Rabung p=13, S={0,1,3,11} — HJ(4,2) ≥ 14', t: 4, r: 2,
      note: 'Power-residue one-weight coloring on 𝔽₁₃ (maximal prime for (4,2) under single-step Weil ceiling).',
      make: () => ({
        mk: owPreset([0, 1, 3, 11], HJ.zipperPalette(13, 2, 2, 1, [0, 1, 3, 11]),
          'Gen. Rabung p=13, g=2, S={0,1,3,11}')
      })
    },
    {
      id: 'zip37', label: 'm=3 Cyclic Zipper p=37 — HJ(4,3) ≥ 112', t: 4, r: 3,
      note: 'CRT-lifted weights (0,75,76,110) mod 111 using Subgroup m-Fold Cyclic Zipper (HJBounds.AlgebraicCertificates).',
      make: () => ({
        mk: owPreset([0, 75, 76, 110], HJ.zipperPalette(37, 2, 3, 3, [0, 1, 2, 36], [0, 0, 1, 2]),
          'm=3 Zipper p=37, CRT=(0,75,76,110)')
      })
    },
    {
      id: 'psi13', label: 'ω=(0,5,7), ψ mod 13 — HJ^[12](3,3) = ∞ (arXiv:2606.22155)', t: 3, r: 3,
      note: 'Periodic one-weight palette at (3,3): exceeds sum-type ceiling κ_sum(3,3)=11.',
      make: () => ({
        mk: owPreset([0, 5, 7], HJ.periodic([1, 0, 0, 1, 0, 1, 0, 0, 1, 2, 2, 2, 2]),
          'ω=(0,5,7), ψ mod 13 (κ_ow ≥ 12, arXiv:2606.22155)')
      })
    },
    {
      id: 'sum1233', label: '12-periodic sum palette — κ_sum(3,3) = 11', t: 3, r: 3,
      note: 'No monochromatic 3-AP of gap ≤ 11 in any dimension.',
      make: () => ({
        mk: owPreset([1, 2, 3], HJ.periodic([2, 0, 1, 2, 1, 1, 0, 1, 2, 0, 0, 2]),
          '12-periodic sum palette (κ_sum(3,3)=11)')
      })
    },
    {
      id: 'chi13', label: 'ω=(0,2,3,5), χ₀ mod 13 — HJ^[12](4,2) = ∞ (arXiv:2606.22155)', t: 4, r: 2,
      note: 'Line-free at every bracket K ≤ 12 in arbitrary dimension.',
      make: () => ({
        mk: owPreset([0, 2, 3, 5], x => [4, 5, 7, 9, 11, 12].includes(((x % 13) + 13) % 13) ? 1 : 0,
          'ω=(0,2,3,5), χ₀ mod 13 (arXiv:2606.22155)')
      })
    },
    {
      id: 'summodr', label: 'σ mod r — Boolean level witness HJ(2,r) = r',
      note: 'Line-free iff n < r; tight for t = 2.',
      make: () => ({
        mk: (t, n, r) => {
          const chi = x => ((x % r) + r) % r;
          return { col: HJ.sumType(t, n, chi), info: { kind: 'sum', desc: `σ mod ${r}`, omega: Array.from({ length: t }, (_, i) => i + 1), chi } };
        }
      })
    },
    {
      id: 'parity', label: 'Parity σ mod 2 — avoids L^[1]',
      note: 'Switches restriction to K = 1: every 1-active line alternates colors.',
      make: () => {
        const chi = x => ((x % 2) + 2) % 2;
        return {
          restrict: { mode: 'K', val: 1 },
          mk: (t, n, r) => r < 2 ? null : {
            col: HJ.sumType(t, n, chi),
            info: { kind: 'sum', desc: 'parity σ mod 2 (L^[1] free)', omega: Array.from({ length: t }, (_, i) => i + 1), chi }
          }
        };
      }
    },
    {
      id: 'block', label: 'Block palette 0^{t−1}…(r−1)^{t−1}',
      note: 'Avoids every line with < (t−1)r active coordinates in any dimension.',
      make: () => ({
        mk: (t, n, r) => {
          const b = t - 1, m = b * r;
          const chi = x => Math.floor((((x % m) + m) % m) / b);
          return { col: HJ.sumType(t, n, chi), info: { kind: 'sum', desc: `block palette, period ${m}`, omega: Array.from({ length: t }, (_, i) => i + 1), chi } };
        }
      })
    },
    {
      id: 'unit2', label: '(i+j) mod t ∈ {0,1} — unit-line-free on ℤ_t²',
      n: 2, r: 2, family: 'unit',
      note: 'Switches family to unit-cyclic; separates HJ_cyc(3,2)=2 < HJ_unit(3,2)=3.',
      make: () => ({
        mk: (t, n) => {
          if (t < 3 || n !== 2) return null;
          const col = HJ.words(t, 2).map(w => ((w[0] % t) + (w[1] % t)) % t <= 1 ? 1 : 0);
          return { col, info: { kind: 'preset', desc: '(i+j) mod t ∈ {0,1} (unit-line-free)', omega: null, chi: null } };
        }
      })
    },
    {
      id: 'radix', label: 'Radix one-weight ω=(0,1,p,p²) — ow = sym (HJBounds.radix_encoding_injective)',
      note: 'p = n + 1 makes ⟨ω, type⟩ injective on T_n^(t), realizing any symmetric coloring.',
      make: () => ({
        mk: (t, n, r) => {
          const p = n + 1, omega = [0, 1, p, p * p].slice(0, t);
          const map = new Map();
          HJ.realizedLevels(t, n, omega).forEach(l => map.set(l, Math.floor(Math.random() * r)));
          const chi = x => map.has(x) ? map.get(x) : 0;
          return { col: HJ.oneWeight(t, n, omega, chi), info: { kind: 'ow', desc: `radix ω=(${omega.join(',')})`, omega, chi } };
        }
      })
    }
  ];

  function render(root) {
    rootEl = root;
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Interactive 3D Laboratory · [t]ⁿ ↔ Tₙ⁽ᵗ⁾ ↔ Λ_ω</span>
          <h1>3D Hypercube Lab &amp; Linked Reductions</h1>
          <p>Orbit, paint words or full Sₙ-orbits, morph smoothly from the 3D hypercube into the Type Simplex or Weight Strip, verify all 4 line families against closed-form formulas, inspect Rado equations, and run exact backtracking censuses.</p>
        </div>
        <div class="btnrow">
          <button class="btn btn-sm" id="b-export">↓ Export JSON</button>
          <button class="btn btn-sm" id="b-import">↑ Import JSON</button>
        </div>
      </div>

      <div class="beginner-tip">
        <b>Initiation Tip:</b> Try clicking <b>Morph → Simplex</b> above the 3D cube to watch all 27 words move into their 10 simplex cells, or click <b>▶ Trace Line</b> to watch wildcard substitution in real time.
      </div>

      <div class="cube-lab-grid">
        <!-- Controls -->
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Instrument Controls</span></div>
          <div class="pane-body ctl-stack">
            <div class="ctl-group">
              <span class="eyebrow">Parameters</span>
              <div class="slider-row"><span class="nm">t</span><input type="range" id="sl-t" min="2" max="4" step="1" value="3"><span class="val" id="v-t">3</span></div>
              <div class="slider-row"><span class="nm">n</span><input type="range" id="sl-n" min="1" max="3" step="1" value="3"><span class="val" id="v-n">3</span></div>
              <div class="slider-row"><span class="nm">r</span><input type="range" id="sl-r" min="1" max="6" step="1" value="2"><span class="val" id="v-r">2</span></div>
            </div>

            <div class="ctl-group">
              <span class="eyebrow">Colourings &amp; Certificates</span>
              <div class="btnrow">
                <button class="btn btn-sm" id="b-random">Random</button>
                <button class="btn btn-sm" id="b-randsym">Symmetric</button>
                <button class="btn btn-sm" id="b-clear">Clear</button>
              </div>
              <select id="sel-preset" aria-label="Preset certificates"></select>
              <button class="btn btn-primary btn-sm" id="b-preset">Load Selected Preset</button>
              <div class="field-note" id="preset-note"></div>
            </div>

            <div class="ctl-group">
              <span class="eyebrow">One-Weight c<sub>ω,χ</sub></span>
              <input type="text" id="in-omega" value="0, 5, 7" placeholder="ω weights e.g. 0, 5, 7" spellcheck="false">
              <select id="sel-chi">
                <option value="periodic" selected>Periodic pattern (mod m)</option>
                <option value="modr">x mod r</option>
                <option value="random">Random on realized levels</option>
              </select>
              <input type="text" id="in-pattern" value="1,0,0,1,0,1,0,0,1,2,2,2,2" placeholder="palette digits" spellcheck="false">
              <button class="btn btn-sm" id="b-ow">Apply One-Weight</button>
            </div>

            <div class="ctl-group">
              <span class="eyebrow">Line Family &amp; Restrictions</span>
              <div class="seg" id="seg-family">
                <button data-v="comb" class="on">comb</button>
                <button data-v="unit">unit</button>
                <button data-v="geom">geom</button>
                <button data-v="cyc">cyclic</button>
              </div>
              <div class="seg" id="seg-restrict">
                <button data-v="all" class="on">all</button>
                <button data-v="K">L<sup>[K]</sup></button>
                <button data-v="q">L<sup>(q)</sup></button>
              </div>
              <div class="slider-row" id="row-Kq" hidden>
                <span class="nm" id="nm-Kq">K</span>
                <input type="range" id="sl-Kq" min="1" max="3" step="1" value="1">
                <span class="val" id="v-Kq">1</span>
              </div>
              <div class="seg" id="seg-display">
                <button data-v="all" class="on">all</button>
                <button data-v="mono">mono</button>
                <button data-v="hover">hover</button>
                <button data-v="none">none</button>
              </div>
            </div>

            <div class="ctl-group">
              <span class="eyebrow">Interactive Paint</span>
              <div class="chips" id="chips"></div>
              <div class="seg" id="seg-paintmode">
                <button data-v="single" class="on">1 word</button>
                <button data-v="orbit">Sₙ-orbit</button>
                <button data-v="equiv">Equivariant</button>
              </div>
            </div>

            <div class="ctl-group">
              <span class="eyebrow">Exact Backtracking Engine</span>
              <div class="btnrow">
                <button class="btn btn-sm btn-good" id="b-find">Find line-free</button>
                <button class="btn btn-sm" id="b-diag">Diagonal-only</button>
              </div>
              <div class="btnrow">
                <button class="btn btn-sm" id="b-countsym">Count sym</button>
                <button class="btn btn-sm" id="b-countall">Count all</button>
                <button class="btn btn-sm" id="b-minmono">Min mono</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 3D Viewport + Verdict + Rado -->
        <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
          <div class="pane">
            <div class="pane-head">
              <span class="pane-title">Grid <span id="gridLabel" class="mono"></span></span>
              <span id="lineTally" class="mono" style="font-size:.7rem;color:var(--ink-3)"></span>
            </div>
            <div class="stage-wrap" id="cube-stage">
              <div class="stage-overlay-tl">
                <div class="seg" id="seg-morph" style="background:rgba(10,15,24,0.82)">
                  <button data-m="cube" class="on">Cube [t]ⁿ</button>
                  <button data-m="simplex">Morph → Simplex</button>
                  <button data-m="strip">Morph → 1D Strip</button>
                </div>
              </div>
              <div class="stage-overlay-bl">
                <div class="btnrow">
                  <button class="btn btn-sm" id="cam-iso">Iso</button>
                  <button class="btn btn-sm" id="cam-xy">Top XY</button>
                  <button class="btn btn-sm" id="cam-orbit">⟳ Orbit</button>
                  <button class="btn btn-sm btn-primary" id="btn-trace">▶ Trace Line</button>
                </div>
              </div>
              <div class="stage-tip" id="cube-tip" hidden></div>
            </div>
            <div class="pane-body" style="border-top:1px solid var(--hair)">
              <div id="verdict" class="mono" style="font-size:.82rem"></div>
              <div id="colourCounts" style="margin-top:8px;display:flex;gap:12px;flex-wrap:wrap;font-family:var(--mono);font-size:.7rem;color:var(--ink-2)"></div>
            </div>
          </div>

          <!-- Live Rado & Homothets Panel -->
          <div class="pane">
            <div class="pane-head">
              <span class="pane-title">Live Rado System E<sub>s</sub> &amp; Forward vs Reflected Homothets (arXiv:2606.22155)</span>
            </div>
            <div class="pane-body">
              <div class="info-line" id="radoS" style="margin-top:0"></div>
              <div class="info-line" id="radoEq"></div>
              <div class="canvas-box" style="margin-top:10px"><canvas id="radoStrip" height="72"></canvas></div>
              <div class="info-line" id="radoCounts"></div>
              <div class="info-line" id="radoBound"></div>
            </div>
          </div>
        </div>

        <!-- Dossier -->
        <div class="cube-dossier">
          <div class="pane">
            <div class="pane-head">
              <span class="pane-title">Line Families Census</span>
              <span class="mono" id="formulaOK" style="font-size:.66rem;color:var(--good)"></span>
            </div>
            <div class="pane-body">
              <table class="stats" id="famTable"></table>
            </div>
          </div>

          <div class="pane">
            <div class="pane-head">
              <span class="pane-title">Monochromatic Lines</span>
              <span class="mono" id="monoCount" style="font-size:.72rem"></span>
            </div>
            <div class="pane-body">
              <div class="lista" id="monoList"></div>
              <div class="info-line" id="rainbowNote"></div>
            </div>
          </div>

          <div class="pane">
            <div class="pane-head">
              <span class="pane-title">Type Simplex <span id="simplexLabel"></span></span>
            </div>
            <div class="pane-body">
              <div class="canvas-box"><canvas id="simplex" height="210"></canvas></div>
              <div class="info-line" id="cellInfo">Click a simplex cell to paint its full Sₙ-orbit.</div>
              <div class="info-line" id="cornerInfo"></div>
            </div>
          </div>

          <div class="pane" id="stripPane" hidden>
            <div class="pane-head">
              <span class="pane-title">Weight Levels ⟨ω, type⟩</span>
              <span class="mono" id="stripLabel" style="font-size:.66rem;color:var(--ink-3)"></span>
            </div>
            <div class="pane-body">
              <div class="canvas-box"><canvas id="strip" height="72"></canvas></div>
              <div class="info-line" id="stripInfo">Hover a combinatorial line to inspect its homothet b + k·S<sub>ω</sub>.</div>
            </div>
          </div>

          <div class="pane">
            <div class="pane-head"><span class="pane-title">Lab Notebook</span></div>
            <div class="pane-body"><div id="lablog"></div></div>
          </div>
        </div>
      </div>

      <dialog id="dlg-import">
        <h3 style="font-style:italic;margin-bottom:8px">Import a Colouring JSON</h3>
        <p class="field-note" style="margin:0 0 10px">Matches <code>python/check_line_free.py</code> format: <code>{"t":3,"n":3,"r":2,"colours":[…]}</code></p>
        <textarea id="import-text" style="min-height:130px" spellcheck="false"></textarea>
        <div class="btnrow" style="margin-top:12px;justify-content:flex-end">
          <button class="btn btn-sm" id="b-import-cancel">Cancel</button>
          <button class="btn btn-sm btn-primary" id="b-import-load">Load JSON</button>
        </div>
      </dialog>
    `;

    renderer3d = new CubeRenderer3D($('cube-stage'), {
      palette: PALETTE,
      onHover: handleStageHover,
      onClickPoint: handlePaintPoint
    });

    bindControls();
    populatePresets();
    loadPreset('p314');
    log('Loaded <b>symmetric 2-coloring of [3]³</b> (arXiv:2606.22155). Try Morph → Simplex or load a Zipper/Rabung preset.');
  }

  function handlePaintPoint(idx) {
    const paint = Math.min(S.paint, S.r - 1);
    const W = HJ.words(S.t, S.n);
    const word = W[idx];
    const tp = HJ.typeOf(word, S.t);
    const tpKey = HJ.cellKey(tp);

    if (S.paintMode === 'single') {
      S.col[idx] = paint;
    } else if (S.paintMode === 'orbit') {
      W.forEach((w, i) => { if (HJ.cellKey(HJ.typeOf(w, S.t)) === tpKey) S.col[i] = paint; });
    } else {
      // Equivariant paint: cyclic letter rotation (1->2->...->t) shifts color mod r
      const rotOrbit = new Map();
      let curTp = tp.slice(), curCol = paint;
      for (let step = 0; step < S.t; step++) {
        rotOrbit.set(HJ.cellKey(curTp), curCol);
        curTp = curTp.slice(1).concat([curTp[0]]);
        curCol = (curCol + 1) % S.r;
      }
      W.forEach((w, i) => {
        const k = HJ.cellKey(HJ.typeOf(w, S.t));
        if (rotOrbit.has(k)) S.col[i] = rotOrbit.get(k);
      });
    }
    S.info = { kind: 'manual', desc: `hand-painted (${S.paintMode})`, omega: null, chi: null };
    S.regen = null;
    refresh();
  }

  function handleStageHover(idx, line, cx, cy) {
    const tip = $('cube-tip');
    const W = HJ.words(S.t, S.n);
    if (idx !== null) {
      const w = W[idx], tp = HJ.typeOf(w, S.t);
      const lam = tp.reduce((s, m) => s + (m ? Math.pow(2, m) - 1 : 0), 0);
      const lvl = (S.info.omega && S.info.omega.length === S.t) ? `<br>⟨ω, type⟩ = ${HJ.weightF(S.info.omega, tp)}` : '';
      tip.innerHTML = `<b>word ${w.join('')}</b> · color ${S.col[idx]}<br>type (${tp.join(',')}) · σ = ${HJ.sigma(w)}<br>λ(x) = ${lam} lines through x${lvl}`;
    } else if (line) {
      const pts = line.points.map(i => W[i].join('')).join(', ');
      const inv = line.family === 'comb' ? `<br>corner k=${line.invariant.k}, v=(${line.invariant.v.join(',')})` : '';
      tip.innerHTML = `<b>${FAMNAME[line.family]} line</b> ${line.label}<br>{${pts}}<br>active {${line.active.map(i => i + 1).join(',')}} · ${line.nIntervals} interval${line.nIntervals > 1 ? 's' : ''}${inv}`;
    }
    if ((idx !== null || line) && Number.isFinite(cx) && Number.isFinite(cy)) {
      const rect = $('cube-stage').getBoundingClientRect();
      tip.hidden = false;
      tip.style.left = Math.min(cx - rect.left + 14, rect.width - 275) + 'px';
      tip.style.top = Math.max(10, cy - rect.top - 12) + 'px';
    } else {
      tip.hidden = true;
    }

    const hlKeys = (line && line.family === 'comb') ? cornerCellsOf(line) : null;
    const hovKey = idx !== null ? HJ.cellKey(HJ.typeOf(W[idx], S.t)) : null;
    drawSimplex(hlKeys, hovKey);
    drawStrip(lineLevels(line), idx);
  }

  function cornerCellsOf(line) {
    const k = line.invariant.k, v = line.invariant.v, keys = new Set();
    for (let a = 0; a < S.t; a++) { const c = v.slice(); c[a] += k; keys.add(HJ.cellKey(c)); }
    return keys;
  }

  function lineLevels(line) {
    if (!line || line.family !== 'comb' || !S.info.omega || S.info.omega.length !== S.t || !S.info.chi) return null;
    const b = HJ.weightF(S.info.omega, line.invariant.v);
    const monoSet = new Set(HJ.monoLines(S.col, currentLines(S.family)).map(l => l.key));
    return {
      b, k: line.invariant.k,
      levels: S.info.omega.map(o => b + line.invariant.k * o),
      mono: monoSet.has(line.key), label: line.label
    };
  }

  function computeStats() {
    const out = {};
    for (const fam of ['comb', 'unit', 'geom', 'cyc']) {
      const all = familyLines(fam);
      let cur = all;
      if (S.restrict === 'K') cur = all.filter(l => l.active.length <= S.K);
      if (S.restrict === 'q') cur = all.filter(l => l.nIntervals <= S.q);
      out[fam] = {
        total: all.length, formula: HJ.lineCountFormula(S.t, S.n, fam),
        cur: cur.length, mono: HJ.monoLines(S.col, cur).length,
        rainbow: HJ.rainbowLines(S.col, cur).length
      };
    }
    return out;
  }

  function refresh(resetCam) {
    $('gridLabel').textContent = `[${S.t}]${SUP(S.n)} → ${S.r}c · ${S.col.length} pts`;
    const active = currentLines(S.family);
    const monos = HJ.monoLines(S.col, active);
    const monoKeySet = new Set(monos.map(l => l.key));

    renderer3d.setState({
      t: S.t, n: S.n, col: S.col, lines: active, monoKeySet,
      display: S.display, omega: S.info.omega, resetCam: !!resetCam
    });

    const stats = computeStats();
    // Fam table
    const rows = ['<tr><th>family</th><th>lines</th><th>mono</th><th>rainb</th><th></th></tr>'];
    for (const fam of ['comb', 'unit', 'geom', 'cyc']) {
      const s = stats[fam];
      rows.push(`<tr data-f="${fam}" class="${fam === S.family ? 'on' : ''}"><td>${FAMNAME[fam]}</td><td>${s.cur}${s.cur !== s.total ? '/' + s.total : ''}</td><td>${s.mono}</td><td>${s.rainbow}</td><td><span class="dot ${s.mono === 0 ? 'ok' : 'no'}"></span></td></tr>`);
    }
    $('famTable').innerHTML = rows.join('');
    $('famTable').querySelectorAll('tr[data-f]').forEach(tr => {
      tr.onclick = () => setFamily(tr.dataset.f);
    });
    const okAll = ['comb', 'unit', 'geom', 'cyc'].every(f => stats[f].total === stats[f].formula);
    $('formulaOK').textContent = okAll ? '✓ formula exact' : '⚠ mismatch';

    // Verdict
    const stF = stats[S.family];
    const stab = HJ.stabilizerClass(S.col, S.t, S.n);
    $('verdict').innerHTML = (stF.mono === 0
      ? `<span class="ok">✔ LINE-FREE</span> — ${FAMNAME[S.family]}, ${stF.cur} lines${restrictText()} checked`
      : `<span class="no">✘ ${stF.mono} MONOCHROMATIC ${FAMNAME[S.family].toUpperCase()} LINE${stF.mono > 1 ? 'S' : ''}</span>${restrictText()}`) +
      `<div class="field-note" style="margin-top:4px">${S.info.desc} · stabilizer ${stab} · rainbow: ${stF.rainbow}</div>`;
    $('lineTally').textContent = `${FAMNAME[S.family]}: ${stF.cur} lines${restrictText()}`;

    // Mono list
    $('monoCount').textContent = monos.length ? `${monos.length}` : 'none ✓';
    const box = $('monoList');
    box.innerHTML = '';
    const W = HJ.words(S.t, S.n);
    monos.slice(0, 35).forEach(l => {
      const d = document.createElement('div');
      d.className = 'li';
      d.innerHTML = `<span class="sw" style="background:${PALETTE[S.col[l.points[0]]]}"></span><span>${l.label} · {${l.points.map(i => W[i].join('')).join(', ')}}</span>`;
      d.onmouseenter = () => { renderer3d.setExternalHover(null, l); handleStageHover(null, l, NaN, NaN); };
      d.onmouseleave = () => { renderer3d.setExternalHover(null, null); handleStageHover(null, null, NaN, NaN); };
      box.appendChild(d);
    });
    if (!monos.length) {
      box.innerHTML = `<div class="li" style="color:var(--good)">No monochromatic ${FAMNAME[S.family]} line${restrictText()}</div>`;
    }
    $('rainbowNote').innerHTML = `Rainbow lines (all ${S.t} colors distinct): <b>${stF.rainbow}</b>${S.r < S.t ? ' (needs r ≥ t)' : ''}`;

    // Paint chips + counts
    const chipBox = $('chips'); chipBox.innerHTML = '';
    S.paint = Math.min(S.paint, S.r - 1);
    for (let i = 0; i < S.r; i++) {
      const b = document.createElement('button');
      b.className = 'chip' + (i === S.paint ? ' on' : '');
      b.style.background = PALETTE[i];
      b.onclick = () => { S.paint = i; refresh(); };
      chipBox.appendChild(b);
    }
    const counts = new Array(S.r).fill(0);
    S.col.forEach(c => { if (c < S.r) counts[c]++; });
    $('colourCounts').innerHTML = counts.map((k, i) =>
      `<span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${PALETTE[i]};margin-right:4px"></span>${k}</span>`).join('') +
      `<span>· ${S.col.length} points</span>`;

    drawSimplex();
    drawStrip();
    updateRado();
    if (window.HJX) window.HJX.onRefresh.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  }

  function fit2d(cv, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || cv.parentElement.clientWidth || 320;
    cv.style.height = cssH + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(cssH * dpr);
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, w, h: cssH };
  }

  function drawSimplex(hlKeys, hoverKey) {
    const cv = $('simplex'); if (!cv) return;
    const cssH = S.t === 2 ? 115 : S.t === 3 ? 210 : 190;
    const { g, w, h } = fit2d(cv, cssH);
    g.clearRect(0, 0, w, h);
    cellHits = [];
    const descent = HJ.descentOf(S.col, S.t, S.n);
    const mixed = new Map();
    if (!descent) {
      HJ.words(S.t, S.n).forEach((wd, i) => {
        const k = HJ.cellKey(HJ.typeOf(wd, S.t));
        if (!mixed.has(k)) mixed.set(k, new Set());
        mixed.get(k).add(S.col[i]);
      });
    }
    const cellFill = key => {
      if (descent) return PALETTE[descent.get(key)];
      const set = mixed.get(key);
      return set && set.size === 1 ? PALETTE[[...set][0]] : null;
    };
    const drawCell = (x, y, rad, cell) => {
      const key = HJ.cellKey(cell);
      const fill = cellFill(key);
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2);
      if (fill) { g.fillStyle = fill; g.fill(); }
      else {
        g.fillStyle = '#242d36'; g.fill();
        g.strokeStyle = '#5a6675'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x - rad * 0.5, y + rad * 0.5); g.lineTo(x + rad * 0.5, y - rad * 0.5); g.stroke();
      }
      if ((hlKeys && hlKeys.has(key)) || hoverKey === key || simplexHoverKey === key) {
        g.strokeStyle = '#ffffff'; g.lineWidth = 2.2;
        g.beginPath(); g.arc(x, y, rad + 3, 0, Math.PI * 2); g.stroke();
      }
      cellHits.push({ x, y, r: rad + 4, key, cell });
    };

    const pad = 22;
    if (S.t === 2) {
      const cells = HJ.simplex(2, S.n), y0 = 42, dx = (w - 2 * pad) / Math.max(1, S.n);
      const pos = i => pad + dx * i;
      for (let i = 0; i <= S.n; i++) for (let j = i + 1; j <= S.n; j++) {
        const ci = cellFill(HJ.cellKey([S.n - i, i])), cj = cellFill(HJ.cellKey([S.n - j, j]));
        const same = ci && ci === cj;
        g.strokeStyle = same ? ci : 'rgba(139,161,184,0.28)'; g.lineWidth = same ? 2.2 : 1;
        g.beginPath(); g.moveTo(pos(i), y0); g.quadraticCurveTo((pos(i) + pos(j)) / 2, y0 + 14 + (j - i) * 14, pos(j), y0); g.stroke();
      }
      cells.sort((a, b) => a[1] - b[1]).forEach(c => drawCell(pos(c[1]), y0, 9, c));
    } else if (S.t === 3) {
      const A = { x: pad + 10, y: h - 24 }, B = { x: w - pad - 10, y: h - 24 }, C = { x: w / 2, y: 22 };
      const rad = Math.min(11, (B.x - A.x) / (2.7 * (S.n + 1)));
      const m = Math.max(1, S.n);
      for (const c of HJ.simplex(3, S.n)) {
        drawCell((c[0] * A.x + c[1] * B.x + c[2] * C.x) / m, (c[0] * A.y + c[1] * B.y + c[2] * C.y) / m, rad, c);
      }
      g.fillStyle = '#788699'; g.font = 'italic 11px Georgia, serif';
      g.fillText('a₁', A.x - 10, A.y + 15); g.fillText('a₂', B.x - 2, B.y + 15); g.fillText('a₃', C.x + 12, C.y + 2);
    } else {
      const slices = S.n + 1, sw = (w - 2 * pad) / slices;
      for (let m4 = 0; m4 <= S.n; m4++) {
        const x0 = pad + m4 * sw, size = S.n - m4;
        const A = { x: x0 + 6, y: h - 36 }, B = { x: x0 + sw - 12, y: h - 36 }, C = { x: x0 + sw / 2 - 3, y: 24 };
        const rad = Math.min(8.5, sw / (2.8 * (size + 1)));
        const mm = Math.max(1, size);
        for (const c3 of HJ.simplex(3, size)) {
          const cell = [c3[0], c3[1], c3[2], m4];
          drawCell(size === 0 ? (A.x + B.x + C.x) / 3 : (c3[0] * A.x + c3[1] * B.x + c3[2] * C.x) / mm,
            size === 0 ? (A.y + B.y + C.y) / 3 : (c3[0] * A.y + c3[1] * B.y + c3[2] * C.y) / mm, rad, cell);
        }
        g.fillStyle = '#788699'; g.font = '10px ui-monospace, monospace';
        g.fillText('a₄=' + m4, x0 + sw / 2 - 14, h - 14);
      }
    }

    const K = S.restrict === 'K' ? S.K : null;
    $('simplexLabel').textContent = `T(${S.t})_${S.n} · ${HJ.simplex(S.t, S.n).length} cells`;
    if (!descent) {
      $('cornerInfo').innerHTML = 'Not symmetric — mixed cells shown hatched (simplex reduction applies to symmetric descents).';
    } else {
      const mono = HJ.monoCorners(descent, S.t, S.n, K).length;
      const tot = HJ.cornerTuples(S.t, S.n, K).length;
      $('cornerInfo').innerHTML = `Corners C<sub>k,v</sub>: <b>${tot}</b> · mono: <b>${mono}</b> ${mono === 0 ? '<span class="ok">✓ line-free</span>' : '<span class="no">✘ mono lines exist</span>'}`;
    }
  }

  function drawStrip(hl, hoverIdxLocal) {
    const show = (S.info.kind === 'ow' || S.info.kind === 'sum') && S.info.omega && S.info.omega.length === S.t && S.info.chi;
    $('stripPane').hidden = !show;
    if (!show) return;
    const cv = $('strip'), { g, w, h } = fit2d(cv, 72);
    g.clearRect(0, 0, w, h);
    const omega = S.info.omega, chi = S.info.chi;
    const realized = HJ.realizedLevels(S.t, S.n, omega);
    const lo = realized[0], hi = realized[realized.length - 1], pad = 16, span = Math.max(1, hi - lo), y0 = 32;
    const X = v => pad + (v - lo) / span * (w - 2 * pad);
    g.strokeStyle = 'rgba(148,178,212,0.3)';
    g.beginPath(); g.moveTo(pad - 6, y0); g.lineTo(w - pad + 6, y0); g.stroke();
    realized.forEach(v => {
      g.beginPath(); g.arc(X(v), y0, 4.2, 0, Math.PI * 2);
      g.fillStyle = PALETTE[((chi(v) % S.r) + S.r) % S.r]; g.fill();
    });
    if (hl) {
      g.strokeStyle = hl.mono ? '#f26d6d' : '#ffffff'; g.lineWidth = 1.8;
      const xs = hl.levels.map(X);
      g.beginPath(); g.moveTo(Math.min(...xs), y0 + 12); g.lineTo(Math.max(...xs), y0 + 12); g.stroke();
      hl.levels.forEach(v => { g.beginPath(); g.arc(X(v), y0, 7.5, 0, Math.PI * 2); g.stroke(); });
      $('stripInfo').innerHTML = `Line ${hl.label}: b=<b>${hl.b}</b>, k=<b>${hl.k}</b> → {${hl.levels.slice().sort((a, b) => a - b).join(', ')}} ${hl.mono ? '<span class="no">mono</span>' : '<span class="ok">dichromatic ✓</span>'}`;
    } else {
      $('stripInfo').innerHTML = 'Hover a combinatorial line to inspect its homothet b + k·S<sub>ω</sub>.';
    }
    g.fillStyle = '#788699'; g.font = '10px ui-monospace, monospace';
    g.fillText(String(lo), pad - 4, y0 + 26); g.fillText(String(hi), w - pad - 14, y0 + 26);
    $('stripLabel').textContent = `ω=(${omega.join(',')}) · ${realized.length} levels`;
  }

  function updateRado() {
    const live = (S.info.kind === 'ow' || S.info.kind === 'sum') && S.info.omega && S.info.omega.length === S.t && S.info.chi;
    const vals = live ? S.info.omega : [0, 1, 3];
    const { raw, S0 } = HJPURE.normaliseS(vals);
    const D = S0.length ? S0[S0.length - 1] : 0;
    const degen = raw.length < vals.length;
    $('radoS').innerHTML = (live ? `Weight ω = (${vals.join(', ')})` : 'Example ω = (0, 1, 3) (apply a one-weight preset to make live)') +
      ` → normalized S₀ = {${S0.join(', ')}}, diameter D = <b>${D}</b>${degen ? ' · <b>degenerate</b>' : ''}`;
    if (S0.length < 3) {
      $('radoEq').innerHTML = 'A 2-point pattern has no Rado system (just pairs {b, b+kD}).';
    } else {
      const eqs = HJPURE.radoEquations(S0);
      $('radoEq').innerHTML = `Rado system E<sub>s</sub> (coeff sum 0 ⇒ partition regular): <code>${eqs.map(e => e.text).join('  ·  ')}</code>`;
    }
    const row = HJPURE.KNOWN_G[S.r + '|' + S0.join(',')];
    $('radoBound').innerHTML = row
      ? `Gallai Theorem: G<sub>${S.r}</sub>(S₀) = <b>${row.G}</b> ⇒ HJ(${S0.length},${S.r}) ≥ <b>${row.bound}</b> — ${row.note}`
      : `Gallai row G<sub>${S.r}</sub>({${S0.join(',')}}) not tabulated in small-parameter census.`;

    const cv = $('radoStrip');
    if (!live || degen || S0.length !== S.t) {
      $('radoCounts').innerHTML = 'Apply a one-weight coloring to compare forward homothets (grid lines) vs reflected Rado copies.';
      const { g, w } = fit2d(cv, 44);
      g.clearRect(0, 0, w, 44);
      g.fillStyle = '#788699'; g.font = '11px ui-monospace, monospace';
      g.fillText('— load a one-weight coloring (e.g. ω=(0,5,7) or ω=(0,2,3,5)) to scan homothets live —', 12, 26);
      return;
    }
    const chi = x => ((S.info.chi(x) % S.r) + S.r) % S.r;
    const fwd = HJPURE.homothetScan(HJ, S.t, S.n, vals, chi, false);
    const rfl = HJPURE.homothetScan(HJ, S.t, S.n, vals, chi, true);
    const gridMono = HJ.monoLines(S.col, HJ.lines(S.t, S.n, 'comb')).length;
    $('radoCounts').innerHTML =
      `Forward b + k·S: <b>${fwd.count}</b> mono (grid: <b>${gridMono}</b> ${(fwd.count > 0) === (gridMono > 0) ? '<span class="ok">✓ agree</span>' : '<span class="no">✗</span>'}) · ` +
      `Reflected b + k·(−S): <b>${rfl.count}</b> mono (Rado-only, not grid lines${fwd.count === 0 && rfl.count > 0 ? ' <b>— reflected-only gap</b>' : ''})`;

    const realized = HJ.realizedLevels(S.t, S.n, vals);
    const lo = realized[0], hi = realized[realized.length - 1];
    const { g, w } = fit2d(cv, 72);
    g.clearRect(0, 0, w, 72);
    const pad = 16, span = Math.max(1, hi - lo), y0 = 34;
    const X = v => pad + (v - lo) / span * (w - 2 * pad);
    g.strokeStyle = 'rgba(148,178,212,0.3)';
    g.beginPath(); g.moveTo(pad - 6, y0); g.lineTo(w - pad + 6, y0); g.stroke();
    realized.forEach(v => {
      g.beginPath(); g.arc(X(v), y0, 4, 0, Math.PI * 2);
      g.fillStyle = PALETTE[chi(v)]; g.fill();
    });
    const mark = (item, color, dy) => {
      if (!item) return;
      g.strokeStyle = color; g.lineWidth = 1.8;
      const xs = item.levels.map(X);
      g.beginPath(); g.moveTo(Math.min(...xs), y0 + dy); g.lineTo(Math.max(...xs), y0 + dy); g.stroke();
      item.levels.forEach(v => { g.beginPath(); g.arc(X(v), y0, 7, 0, Math.PI * 2); g.stroke(); });
    };
    mark(fwd.first, '#f26d6d', 13);
    mark(rfl.first, '#f0a52b', -13);
    g.fillStyle = '#788699'; g.font = '10px ui-monospace, monospace';
    g.fillText(String(lo), pad - 4, y0 + 28); g.fillText(String(hi), w - pad - 14, y0 + 28);
  }

  function setFamily(f) {
    S.family = f;
    rootEl.querySelectorAll('#seg-family button').forEach(b => b.classList.toggle('on', b.dataset.v === f));
    refresh();
  }
  function bindSeg(id, fn) {
    rootEl.querySelectorAll('#' + id + ' button').forEach(b => {
      b.onclick = () => {
        rootEl.querySelectorAll('#' + id + ' button').forEach(x => x.classList.toggle('on', x === b));
        fn(b.dataset.v || b.dataset.m);
      };
    });
  }
  function syncSliders() {
    $('sl-t').value = S.t; $('v-t').textContent = S.t;
    $('sl-n').value = S.n; $('v-n').textContent = S.n;
    $('sl-r').value = S.r; $('v-r').textContent = S.r;
    $('sl-Kq').max = S.n;
    S.K = Math.min(S.K, S.n); S.q = Math.min(S.q, S.n);
    $('v-Kq').textContent = S.restrict === 'q' ? S.q : S.K;
    $('sl-Kq').value = S.restrict === 'q' ? S.q : S.K;
  }
  function populatePresets() {
    const sel = $('sel-preset'); sel.innerHTML = '';
    PRESETS.filter(p => p.t === undefined || p.t === S.t).forEach(p => {
      const o = document.createElement('option'); o.value = p.id; o.textContent = p.label; sel.appendChild(o);
    });
    updatePresetNote();
  }
  function updatePresetNote() {
    const p = PRESETS.find(x => x.id === $('sel-preset').value);
    $('preset-note').textContent = p ? p.note : '';
  }
  function loadPreset(id) {
    const p = PRESETS.find(x => x.id === id); if (!p) return;
    if (p.t) S.t = p.t;
    if (p.n) S.n = p.n;
    if (p.r && S.r < p.r) S.r = p.r;
    const built = p.make();
    const made = built.mk(S.t, S.n, S.r);
    if (!made) return;
    if (p.family) S.family = p.family;
    if (built.restrict) {
      S.restrict = built.restrict.mode;
      S.K = Math.min(built.restrict.val, S.n);
      rootEl.querySelectorAll('#seg-restrict button').forEach(b => b.classList.toggle('on', b.dataset.v === S.restrict));
      $('row-Kq').hidden = S.restrict === 'all';
    }
    rootEl.querySelectorAll('#seg-family button').forEach(b => b.classList.toggle('on', b.dataset.v === S.family));
    syncSliders(); populatePresets();
    $('sel-preset').value = id; updatePresetNote();
    S.col = made.col; S.info = made.info; S.regen = built.mk;
    lineCache.clear();
    refresh(true);
    log(`Loaded preset: <b>${p.label}</b>`);
  }

  function regenerate() {
    const need = Math.pow(S.t, S.n);
    const made = S.regen ? S.regen(S.t, S.n, S.r) : null;
    if (made) { S.col = made.col; S.info = made.info; return; }
    if (S.col.length === need) { S.col = S.col.map(c => c % S.r); return; }
    S.col = HJ.randomColouring(S.t, S.n, S.r);
    S.info = { kind: 'random', desc: 'random', omega: null, chi: null };
    S.regen = (t, n, r) => ({ col: HJ.randomColouring(t, n, r), info: { kind: 'random', desc: 'random', omega: null, chi: null } });
  }

  function bindControls() {
    bindSeg('seg-family', setFamily);
    bindSeg('seg-restrict', v => {
      S.restrict = v;
      $('row-Kq').hidden = v === 'all';
      $('nm-Kq').textContent = v === 'q' ? 'q' : 'K';
      syncSliders(); refresh();
    });
    bindSeg('seg-display', v => { S.display = v; refresh(); });
    bindSeg('seg-paintmode', v => { S.paintMode = v; });
    bindSeg('seg-morph', m => { renderer3d.setMorphMode(m); });

    $('cam-iso').onclick = () => renderer3d.setCameraPreset('iso');
    $('cam-xy').onclick = () => renderer3d.setCameraPreset('xy');
    $('cam-orbit').onclick = () => {
      renderer3d.setAutoOrbit(!renderer3d.autoOrbit);
      $('cam-orbit').classList.toggle('btn-primary', renderer3d.autoOrbit);
    };
    $('btn-trace').onclick = () => {
      renderer3d.setTrace(!renderer3d.traceActive);
      $('btn-trace').textContent = renderer3d.traceActive ? '⏹ Stop Trace' : '▶ Trace Line';
    };

    $('sl-Kq').oninput = e => { if (S.restrict === 'q') S.q = +e.target.value; else S.K = +e.target.value; $('v-Kq').textContent = e.target.value; refresh(); };
    $('sl-t').oninput = e => { S.t = +e.target.value; syncSliders(); populatePresets(); regenerate(); lineCache.clear(); refresh(true); };
    $('sl-n').oninput = e => { S.n = +e.target.value; syncSliders(); regenerate(); lineCache.clear(); refresh(true); };
    $('sl-r').oninput = e => { S.r = +e.target.value; syncSliders(); regenerate(); S.col = S.col.map(c => c % S.r); refresh(); };

    $('b-random').onclick = () => {
      const mk = (t, n, r) => ({ col: HJ.randomColouring(t, n, r), info: { kind: 'random', desc: 'random', omega: null, chi: null } });
      const m = mk(S.t, S.n, S.r); S.col = m.col; S.info = m.info; S.regen = mk; refresh();
    };
    $('b-randsym').onclick = () => {
      const mk = (t, n, r) => ({ col: HJ.randomSymmetric(t, n, r), info: { kind: 'sym', desc: 'random symmetric', omega: null, chi: null } });
      const m = mk(S.t, S.n, S.r); S.col = m.col; S.info = m.info; S.regen = mk; refresh();
    };
    $('b-clear').onclick = () => {
      S.col = new Array(Math.pow(S.t, S.n)).fill(0);
      S.info = { kind: 'manual', desc: 'constant (color 0)', omega: null, chi: null }; S.regen = null; refresh();
    };
    $('sel-preset').onchange = updatePresetNote;
    $('b-preset').onclick = () => loadPreset($('sel-preset').value);

    const parseInts = s => { const v = s.split(/[,\s]+/).filter(Boolean).map(Number); return v.every(Number.isInteger) && v.length ? v : null; };
    $('sel-chi').onchange = () => { $('in-pattern').hidden = $('sel-chi').value !== 'periodic'; };
    $('b-ow').onclick = () => {
      const omega = parseInts($('in-omega').value);
      if (!omega || omega.length !== S.t) { log(`<b>ω</b> needs ${S.t} integers`); return; }
      const mode = $('sel-chi').value;
      let chi, desc;
      if (mode === 'periodic') {
        const pat = parseInts($('in-pattern').value); if (!pat) return;
        const p = pat.map(x => ((x % S.r) + S.r) % S.r);
        chi = HJ.periodic(p); desc = `pattern mod ${p.length}`;
      } else if (mode === 'modr') {
        chi = x => ((x % S.r) + S.r) % S.r; desc = 'x mod r';
      } else {
        const mp = new Map();
        HJ.realizedLevels(S.t, S.n, omega).forEach(l => mp.set(l, Math.floor(Math.random() * S.r)));
        chi = x => mp.get(x) || 0; desc = 'random on levels';
      }
      S.info = { kind: 'ow', desc: `ω=(${omega.join(',')}), ${desc}`, omega, chi };
      S.col = HJ.oneWeight(S.t, S.n, omega, chi);
      S.regen = (t, n, r) => t === omega.length ? { col: HJ.oneWeight(t, n, omega, x => ((chi(x) % r) + r) % r), info: S.info } : null;
      refresh();
      log(`Applied one-weight ω=(${omega.join(',')})`);
    };

    // Simplex canvas hover + click-to-paint orbit
    const scv = $('simplex');
    scv.addEventListener('mousemove', e => {
      const rect = scv.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      let best = null;
      for (const c of cellHits) if (Math.hypot(x - c.x, y - c.y) <= c.r) { best = c; break; }
      const key = best ? best.key : null;
      if (key === simplexHoverKey) return;
      simplexHoverKey = key;
      if (best) {
        const idxs = [];
        HJ.words(S.t, S.n).forEach((w, i) => { if (HJ.cellKey(HJ.typeOf(w, S.t)) === key) idxs.push(i); });
        renderer3d.setBoost(idxs);
        $('cellInfo').innerHTML = `Cell (${best.cell.join(',')}) · orbit of <b>${idxs.length}</b> words — click to paint orbit`;
      } else {
        renderer3d.setBoost([]);
        $('cellInfo').innerHTML = 'Click a simplex cell to paint its full Sₙ-orbit.';
      }
      drawSimplex();
    });
    scv.addEventListener('click', () => {
      if (!simplexHoverKey) return;
      const paint = Math.min(S.paint, S.r - 1);
      HJ.words(S.t, S.n).forEach((w, i) => { if (HJ.cellKey(HJ.typeOf(w, S.t)) === simplexHoverKey) S.col[i] = paint; });
      S.info = { kind: 'manual', desc: 'simplex orbit paint', omega: null, chi: null };
      S.regen = null;
      refresh();
    });
    scv.addEventListener('mouseleave', () => { simplexHoverKey = null; renderer3d.setBoost([]); drawSimplex(); });

    // Exact Tools
    const famArgs = () => [S.family, S.restrict === 'K' ? S.K : null, S.restrict === 'q' ? S.q : null];
    $('b-find').onclick = () => {
      const [fam, K, q] = famArgs();
      const res = HJ.findLineFree(S.t, S.n, S.r, fam, K, q, 3500);
      if (res.colouring) {
        S.col = res.colouring; S.info = { kind: 'search', desc: `backtracking witness (${FAMNAME[fam]})`, omega: null, chi: null }; S.regen = null;
        refresh(); log(`<b>Found</b> line-free ${S.r}-coloring of [${S.t}]${SUP(S.n)} (${FAMNAME[fam]}${restrictText()})`);
      } else if (res.searched) {
        log(`<b>UNSAT (exact):</b> No line-free ${S.r}-coloring exists ⇒ HJ<sub>${fam}</sub>(${S.t},${S.r}) ≤ ${S.n}`);
      } else log('Search hit 3.5s budget.');
    };
    $('b-diag').onclick = () => {
      const res = HJ.findDiagonalOnly(S.t, S.n, S.r, 3500);
      if (res.colouring) {
        S.family = 'comb'; S.col = res.colouring; S.info = { kind: 'search', desc: 'diagonal-only witness', omega: null, chi: null }; S.regen = null;
        refresh(); log('<b>Found diagonal-only witness:</b> unique monochromatic line is ∗…∗');
      } else log(res.searched ? 'No diagonal-only coloring exists here.' : 'Budget reached.');
    };
    $('b-countsym').onclick = () => {
      const K = S.restrict === 'K' ? S.K : null;
      if (S.restrict === 'q') log('Note: symmetric colorings are interval-blind (arXiv:2607.02226); counting unrestricted.');
      const res = HJ.countLineFreeSymmetric(S.t, S.n, S.r, K, 4500);
      log(`Symmetric line-free on T(${S.t})_${S.n}: <b>${res.exhausted ? '=' : '≥'} ${res.count}</b>${S.t === 3 && S.n === 3 && S.r === 2 && !K ? ' (arXiv:2606.22155 census ✓)' : ''}`);
    };
    $('b-countall').onclick = () => {
      const [fam, K, q] = famArgs();
      const res = HJ.countLineFree(S.t, S.n, S.r, fam, K, q, 5500);
      log(`All line-free on [${S.t}]${SUP(S.n)} (${FAMNAME[fam]}): <b>${res.exhausted ? '=' : '≥'} ${res.count}</b>${S.t === 3 && S.n === 3 && S.r === 2 && fam === 'comb' && !K && !q ? ' (arXiv:2606.22155 census ✓)' : ''}`);
    };
    $('b-minmono').onclick = () => {
      const [fam, K, q] = famArgs();
      const states = Math.pow(S.r, Math.pow(S.t, S.n));
      if (states > 2097152) { log(`Too many states (${S.r}^${Math.pow(S.t, S.n)}). Try t=3, n=2, r=2 cyclic (min = 2).`); return; }
      const m = HJ.minMonochromatic(S.t, S.n, S.r, fam, K, q);
      log(`Min # mono ${FAMNAME[fam]} lines over all ${states} colorings: <b>${m}</b>${S.t === 3 && S.n === 2 && S.r === 2 && fam === 'cyc' ? ' (exhaustive ✓)' : ''}`);
    };
    $('b-export').onclick = () => {
      const data = { t: S.t, n: S.n, r: S.r, colours: S.col, family: S.family, meta: { desc: S.info.desc, page: 'hales-jewett-explorer-v2' } };
      const txt = JSON.stringify(data);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      a.download = `hj-t${S.t}n${S.n}r${S.r}.json`;
      a.click();
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      log('Exported JSON (compatible with <code>python/check_line_free.py</code>).');
    };
    $('b-import').onclick = () => $('dlg-import').showModal();
    $('b-import-cancel').onclick = () => $('dlg-import').close();
    $('b-import-load').onclick = () => {
      try {
        const d = JSON.parse($('import-text').value);
        const cols = d.colours || d.colors;
        const t = +d.t, n = +d.n, r = +d.r;
        if (!(t >= 2 && t <= 4 && n >= 1 && n <= 3 && r >= 1 && r <= 6)) throw new Error('need t∈[2,4], n∈[1,3], r∈[1,6]');
        if (!Array.isArray(cols) || cols.length !== Math.pow(t, n)) throw new Error('wrong colours length');
        S.t = t; S.n = n; S.r = r; S.col = cols.map(c => ((c % r) + r) % r);
        S.info = { kind: 'import', desc: 'imported JSON', omega: null, chi: null }; S.regen = null;
        syncSliders(); populatePresets(); lineCache.clear();
        $('dlg-import').close(); refresh(true);
        log('Imported colouring JSON.');
      } catch (err) { log(`Import failed: ${err.message}`); }
    };
  }

  // Expose HJX bridge for Studio 5 (Forcing Graphs)
  window.HJX = {
    onRefresh: [],
    palette: PALETTE,
    getState: () => S,
    boostWords: idxs => { if (renderer3d) renderer3d.setBoost(idxs || []); },
    clearBoost: () => { if (renderer3d) renderer3d.setBoost([]); }
  };

  return { render, loadPreset, getState: () => S };
})();
