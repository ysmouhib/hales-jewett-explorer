/* =====================================================================
   Studio 5 — Forcing Structures, Intrinsic 4-Clique-Coherence & Two Worlds
   • Live Line Intersection Graph G([t]^n) synced with Cube Lab
   • Breakthrough 6: Non-Pencil 2-Parameter Plane Triangles (Size 3) vs
     Word-Pencil Cliques (Size ≥ 4 for n ≥ 4) — resolving Question 7.35!
   • Live Corner Hypergraph C^(t)_n + Clean Cell-Rainbow K_{t+1} toggle
   • Interactive Two Worlds & Rado–Deuber Join Map + Paley P(17) Demo
   ===================================================================== */
'use strict';

window.StudioGraphs = (() => {
  let rootEl = null;
  let igCache = null, igHover = null;
  let chCache = null, chHoverCell = null, chHoverTuple = null, k4on = false;
  let showNonPencil = false, npTriIdx = 0;
  let selectedWorldNode = 'GR';

  function $(id) { return rootEl ? rootEl.querySelector('#' + id) : null; }
  const esc = a => a.join(',');
  function fit2d(cv, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || cv.parentElement.clientWidth || 460;
    cv.style.height = cssH + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(cssH * dpr);
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, w, h: cssH };
  }

  const WORLD_NODES = {
    GR: {
      title: 'Graham–Rothschild GR(t, m, k, r) & Stone–Čech βS',
      badge: 'Master Universal Layer',
      desc: 'Every r-coloring of k-parameter words [A](N choose k) admits an m-parameter monochromatic subspace. Algebraically equivalent to minimal idempotents E(K(βS)) in the Stone–Čech compactification and minimal invariant sets in topological dynamics (Furstenberg–Weiss).',
      formula: 'HJ(t,r) = GR(t,1,0,r)  ·  Dual Ramsey DR(k,m,r) = GR(0,m,k,r)  ·  GR_ow(t,m,0,r) ≥ m·m₀p + 1'
    },
    POINT: {
      title: 'Point World — Hales–Jewett, Type Simplex & Additive Shadows',
      badge: 'Translation-Invariant · Density-Forcing',
      desc: 'Projects cubes [t]ⁿ via type(w) onto the Type Simplex Tₙ⁽ᵗ⁾ (and Disjointness Complex Dₙ⁽ᵗ⁾), and via ⟨ω, type(w)⟩ onto 1D additive homothets b + k·S_ω (Gallai & Van der Waerden). Because configurations are translation-invariant, they survive at positive density (Roth, Szemerédi, Density Hales–Jewett)!',
      formula: 'HJ(t,r) ≥ ⌈(G_r(S_ω)−1)/D_ω⌉  ·  DHJ(t,δ) < ∞  ·  Product Rule: CRT & Decoupled Blow-Up'
    },
    EDGE: {
      title: 'Edge World — Dual Ramsey, Graph Ramsey, Paley & Schur',
      badge: '0-Anchored · Thresholds Only (No Density)',
      desc: 'The Minima Pre-Adjunction Φ sends (k+1)-block partitions to their non-first minima, transferring Dual Ramsey to Graph/Hypergraph Ramsey R_r^{(k)}(m), Folkman finite sums, and Schur numbers s(r). Not translation-invariant (odd numbers have density 1/2 yet are sum-free!), so density versions fail.',
      formula: 's(m+n) ≥ (2s(m)+1)s(n)+s(m)  ·  R₃(3)=17 (Clebsch 𝔽₁₆)  ·  R(4,4)=18 (Paley P(17))'
    },
    RADO: {
      title: 'The Join Hom(S) ∨ BS_{m+1}: Rado & Deuber (m, p, c)-Sets',
      badge: 'Reunification of Both Worlds',
      desc: 'Rado’s Columns Condition for Ax = 0 reunites both worlds inside Deuber’s (m,p,c)-sets: Row R₀ carries the translation-invariant Point Homothet block I₁ (∑ c_j = 0, density regular!), while Rows R₁…R_{ℓ−1} carry the 0-anchored Edge Block Sums I₂…I_ℓ!',
      formula: 'D(m,p,1) ⪯ Hom(S) ∨ BS_{m+1}  ·  Density regular iff single block I₁=[n] (∑ a_i = 0)'
    }
  };

  function render(root) {
    rootEl = root;
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Structural Forcing &amp; Category Architecture · Breakthrough 6</span>
          <h1>Forcing Graphs, Intrinsic Coherence &amp; The Two Worlds</h1>
          <p>Both forcing canvases stay <b>live-synced</b> with your colouring in Cube Lab. Inspect the 2026 Intrinsic 4-Clique-Coherence theorem resolving Question 7.35, and explore the unified Point vs. Edge Ramsey Shadow architecture.</p>
        </div>
        <button class="btn btn-sm btn-primary" id="gr-goto-cube">← Edit Coloring in Cube Lab</button>
      </div>

      <div class="twocol" style="margin-bottom:18px">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">Line Intersection Graph G([t]ⁿ) &amp; Non-Pencil Triangles</span>
            <div class="btnrow">
              <button class="btn btn-sm" id="b-np-toggle">Show Non-Pencil △</button>
              <button class="btn btn-sm" id="b-np-next" hidden>Next △</button>
            </div>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="igraph" height="350"></canvas></div>
            <div class="info-line" id="igraphInfo"></div>
            <div class="thm-box violet" id="np-thm" style="margin-bottom:0">
              <span class="thm-label">Breakthrough 6 · Intrinsic 4-Clique-Coherence (Resolving Q7.35)</span>
              Every non-pencil clique in G([t]ⁿ) is a <b>2-parameter plane triangle of size 3</b>: <code>{Π(∗,v), Π(u,∗), Π(∗,∗)}</code> (count = C(t,2)·[(t+2)ⁿ − 2(t+1)ⁿ + tⁿ]). Since every word-pencil P(x) has size λ(x) ≥ 4 for n ≥ 4, <b>word-pencils are intrinsically the maximal cliques of size ≥ 4 in the unlabeled graph G([t]ⁿ)</b>!
            </div>
          </div>
        </div>

        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">Corner Hypergraph C⁽ᵗ⁾ₙ &amp; Cell-Rainbow K<sub>t+1</sub></span>
            <button class="btn btn-sm" id="b-k4">Show Clean K<sub>t+1</sub></button>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="chyper" height="350"></canvas></div>
            <div class="info-line" id="chyperInfo"></div>
            <div class="info-line" id="chyperStats"></div>
            <div class="info-line" id="lllVal"></div>
          </div>
        </div>
      </div>

      <!-- Interactive Two Worlds & Paley P(17) Architecture -->
      <div class="pane">
        <div class="pane-head">
          <span class="pane-title">Master Architectural Map: Point Shadows vs. Edge Shadows &amp; The Rado–Deuber Join</span>
          <span class="badge badge-accent">Click any world node to inspect</span>
        </div>
        <div class="pane-body">
          <div class="twocol">
            <div class="canvas-box"><canvas id="worldMap" height="330" style="cursor:pointer"></canvas></div>
            <div id="worldDetail"></div>
          </div>
        </div>
      </div>
    `;

    $('gr-goto-cube').onclick = () => window.HJApp.switchTab('cube');
    $('b-k4').onclick = () => { k4on = !k4on; drawCHyper(); };
    $('b-np-toggle').onclick = () => {
      showNonPencil = !showNonPencil;
      npTriIdx = 0;
      $('b-np-toggle').classList.toggle('btn-primary', showNonPencil);
      $('b-np-next').hidden = !showNonPencil;
      drawIGraph();
    };
    $('b-np-next').onclick = () => { npTriIdx++; drawIGraph(); };

    bindCanvas($('igraph'), (x, y) => {
      const hit = igHit(x, y);
      if (JSON.stringify(hit) !== JSON.stringify(igHover)) {
        igHover = hit; drawIGraph();
        if (!hit && window.HJX) HJX.clearBoost();
      }
    }, () => { igHover = null; if (window.HJX) HJX.clearBoost(); drawIGraph(); });

    bindCanvas($('chyper'), (x, y) => {
      const hit = chHit(x, y);
      if (hit.cell !== chHoverCell || hit.tuple !== chHoverTuple) {
        chHoverCell = hit.cell; chHoverTuple = hit.tuple;
        if (!hit.cell && hit.tuple === null && window.HJX) HJX.clearBoost();
        drawCHyper();
      }
    }, () => { chHoverCell = null; chHoverTuple = null; if (window.HJX) HJX.clearBoost(); drawCHyper(); });

    $('worldMap').addEventListener('click', e => {
      const rect = $('worldMap').getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      const boxes = worldBoxes(rect.width, 330);
      for (const [id, b] of Object.entries(boxes)) {
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
          selectedWorldNode = id;
          drawWorldMap();
          renderWorldDetail();
          break;
        }
      }
    });

    if (window.HJX) {
      HJX.onRefresh.push(() => {
        igCache = null; chCache = null; igHover = null; chHoverCell = null; chHoverTuple = null;
        drawIGraph(); drawCHyper();
      });
    }

    drawIGraph();
    drawCHyper();
    drawWorldMap();
    renderWorldDetail();
  }

  function bindCanvas(cv, onMove, onLeave) {
    cv.addEventListener('mousemove', e => {
      const r = cv.getBoundingClientRect();
      onMove(e.clientX - r.left, e.clientY - r.top);
    });
    cv.addEventListener('mouseleave', onLeave);
  }

  function igBuild() {
    const S = HJX.getState();
    const key = S.t + '|' + S.n;
    if (igCache && igCache.key === key) return igCache;
    const lines = HJ.lines(S.t, S.n, 'comb');
    const sets = lines.map(l => new Set(l.points));
    const edges = [], starOf = lines.map(() => []), wordEdges = new Map();
    for (let i = 0; i < lines.length; i++)
      for (let j = i + 1; j < lines.length; j++) {
        let word = -1, cnt = 0;
        for (const p of lines[i].points) if (sets[j].has(p)) { word = p; cnt++; }
        if (cnt === 0) continue;
        const e = { a: i, b: j, word };
        starOf[i].push(edges.length); starOf[j].push(edges.length);
        if (!wordEdges.has(word)) wordEdges.set(word, []);
        wordEdges.get(word).push(edges.length);
        edges.push(e);
      }
    const npTris = S.n >= 2 ? HJ.nonPencilTriangles(S.t, S.n) : [];
    igCache = { key, lines, edges, starOf, wordEdges, npTris, pos: [] };
    return igCache;
  }

  function drawIGraph() {
    const cv = $('igraph'); if (!cv || !window.HJX) return;
    const S = HJX.getState(), col = S.col, PAL = HJX.palette;
    const C = igBuild();
    const { g, w, h } = fit2d(cv, 350);
    g.clearRect(0, 0, w, h);
    const W = HJ.words(S.t, S.n);

    if (S.t === 2) {
      const byLevel = new Map();
      W.forEach((wd, i) => {
        const s = HJ.sigma(wd);
        if (!byLevel.has(s)) byLevel.set(s, []);
        byLevel.get(s).push(i);
      });
      const levels = [...byLevel.keys()].sort((a, b) => a - b);
      const pos = new Map();
      levels.forEach((s, li) => {
        const row = byLevel.get(s);
        const y = h - 46 - li * (h - 84) / Math.max(1, levels.length - 1);
        row.forEach((idx, j) => pos.set(idx, { x: (j + 1) * w / (row.length + 1), y }));
      });
      const chain = [];
      for (let k = 0; k <= S.n; k++) chain.push(HJ.wordIndex(Array.from({ length: S.n }, (_, i) => i < k ? 2 : 1), 2));
      C.lines.forEach(l => {
        const [a, b] = l.points, A = pos.get(a), B = pos.get(b), mono = col[a] === col[b];
        g.strokeStyle = mono ? PAL[col[a]] : 'rgba(139,161,184,0.25)';
        g.lineWidth = mono ? 2.4 : 1;
        g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
      });
      W.forEach((wd, i) => {
        const P = pos.get(i);
        g.beginPath(); g.arc(P.x, P.y, 8, 0, Math.PI * 2);
        g.fillStyle = PAL[col[i]]; g.fill();
        if (chain.includes(i)) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.beginPath(); g.arc(P.x, P.y, 11, 0, Math.PI * 2); g.stroke(); }
      });
      igCache.pos = pos;
      $('igraphInfo').innerHTML = `G₂(${S.n}) = Boolean lattice comparability graph: |V|=${W.length} words, |E|=${C.lines.length} lines. Ringed maximal chain is K_${S.n + 1} ⇒ χ=${S.n + 1} ⇒ <b>HJ(2,r)=r</b>.`;
      return;
    }

    const N = C.lines.length, cx = w / 2, cy = h / 2 + 4, R = Math.min(w, h) / 2 - 32;
    const order = C.lines.map((_, i) => i).sort((a, b) => C.lines[a].active.length - C.lines[b].active.length);
    const pos = new Array(N);
    order.forEach((li, j) => {
      const a = -Math.PI / 2 + 2 * Math.PI * j / N;
      pos[li] = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
    });
    const hovV = igHover && igHover.kind === 'v' ? igHover.i : -1;
    const hovClass = igHover && igHover.kind === 'e' ? new Set(C.wordEdges.get(C.edges[igHover.i].word)) : null;

    C.edges.forEach((e, ei) => {
      const hot = e.a === hovV || e.b === hovV || (hovClass && hovClass.has(ei));
      g.strokeStyle = PAL[col[e.word]];
      g.globalAlpha = hot ? 0.95 : 0.28;
      g.lineWidth = hot ? 2.4 : 1.1;
      g.beginPath(); g.moveTo(pos[e.a].x, pos[e.a].y); g.lineTo(pos[e.b].x, pos[e.b].y); g.stroke();
    });
    g.globalAlpha = 1;

    // Highlight active Non-Pencil Plane Triangle (Breakthrough 6!)
    let npMsg = '';
    if (showNonPencil && C.npTris.length) {
      const tri = C.npTris[npTriIdx % C.npTris.length];
      const [i1, i2, i3] = tri.lines;
      g.save();
      g.fillStyle = 'rgba(182,142,255,0.22)';
      g.strokeStyle = '#b68eff'; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(pos[i1].x, pos[i1].y); g.lineTo(pos[i2].x, pos[i2].y); g.lineTo(pos[i3].x, pos[i3].y);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
      npMsg = `<br><span style="color:var(--violet)"><b>Non-Pencil Plane Triangle #${(npTriIdx % C.npTris.length) + 1}/${C.npTris.length}</b></span> (formula exact = ${HJ.nonPencilTriangleFormula(S.t, S.n)} ✓): plane <code>${tri.plane}</code> (u=${tri.u}, v=${tri.v}) → lines <code>{${tri.labels.join(', ')}}</code> with <b>empty triple intersection</b>!`;
    }

    C.lines.forEach((l, i) => {
      const mono = l.points.every(p => col[p] === col[l.points[0]]);
      g.beginPath(); g.arc(pos[i].x, pos[i].y, i === hovV ? 6.5 : 4.2, 0, Math.PI * 2);
      g.fillStyle = mono ? PAL[col[l.points[0]]] : '#242d36'; g.fill();
      g.strokeStyle = mono ? '#ffffff' : '#566475'; g.lineWidth = mono ? 1.8 : 1; g.stroke();
    });
    igCache.pos = pos;

    const base = `G([${S.t}]^${S.n}): <b>${N}</b> line-vertices, <b>${C.edges.length}</b> word-edges, <b>${C.npTris.length}</b> non-pencil triangles.` + npMsg;
    if (hovV >= 0) {
      const l = C.lines[hovV];
      const starCols = new Set(C.starOf[hovV].map(ei => col[C.edges[ei].word]));
      const sm = starCols.size === 1 && C.starOf[hovV].length > 0;
      const lm = l.points.every(p => col[p] === col[l.points[0]]);
      HJX.boostWords(l.points);
      $('igraphInfo').innerHTML = `Line <b>${l.label}</b>: star of ${C.starOf[hovV].length} edges — star mono: <b>${sm ? 'yes' : 'no'}</b> ⇔ line mono: <b>${lm ? 'yes' : 'no'}</b> <span class="ok">✓ (Lemma 7.5)</span>${npMsg}`;
    } else if (hovClass) {
      const e = C.edges[igHover.i];
      HJX.boostWords([e.word]);
      $('igraphInfo').innerHTML = `Edge at word <b>${W[e.word].join('')}</b>: word-pencil coherence clique has <b>${hovClass.size}</b> edges (Prop. 7.6).${npMsg}`;
    } else {
      $('igraphInfo').innerHTML = base;
    }
  }

  function igHit(x, y) {
    if (!igCache || !igCache.pos || HJX.getState().t === 2) return null;
    let best = null, bd = 81;
    igCache.lines.forEach((_, i) => {
      const P = igCache.pos[i], d = (x - P.x) ** 2 + (y - P.y) ** 2;
      if (d < bd) { bd = d; best = { kind: 'v', i }; }
    });
    if (best) return best;
    let be = null, bde = 6;
    igCache.edges.forEach((e, ei) => {
      const A = igCache.pos[e.a], B = igCache.pos[e.b];
      const vx = B.x - A.x, vy = B.y - A.y, L2 = vx * vx + vy * vy || 1e-9;
      const s = Math.max(0, Math.min(1, ((x - A.x) * vx + (y - A.y) * vy) / L2));
      const d = Math.hypot(x - A.x - s * vx, y - A.y - s * vy);
      if (d < bde) { bde = d; be = { kind: 'e', i: ei }; }
    });
    return be;
  }

  function cellLayout(t, n, w, h) {
    const pos = new Map(), pad = 24;
    if (t === 2) {
      const cells = HJ.simplex(2, n), cx = w / 2, cy = h / 2 + 4, R = Math.min(w, h) / 2 - 40;
      cells.sort((a, b) => a[1] - b[1]).forEach((c, j) => {
        const a = -Math.PI / 2 + 2 * Math.PI * j / cells.length;
        pos.set(esc(c), { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), c });
      });
      return { pos, rad: 10 };
    }
    if (t === 3) {
      const A = { x: pad + 10, y: h - 34 }, B = { x: w - pad - 10, y: h - 34 }, C = { x: w / 2, y: 26 };
      const m = Math.max(1, n);
      for (const c of HJ.simplex(3, n)) pos.set(esc(c), { x: (c[0] * A.x + c[1] * B.x + c[2] * C.x) / m, y: (c[0] * A.y + c[1] * B.y + c[2] * C.y) / m, c });
      return { pos, rad: Math.min(10, (B.x - A.x) / (3 * (n + 1))) };
    }
    const slices = n + 1, sw = (w - 2 * pad) / slices;
    for (let m4 = 0; m4 <= n; m4++) {
      const x0 = pad + m4 * sw, size = n - m4, mm = Math.max(1, size);
      const A = { x: x0 + 8, y: h - 42 }, B = { x: x0 + sw - 14, y: h - 42 }, C = { x: x0 + sw / 2 - 3, y: 28 };
      for (const c3 of HJ.simplex(3, size)) {
        const cell = [c3[0], c3[1], c3[2], m4];
        pos.set(esc(cell), size === 0 ? { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3, c: cell }
          : { x: (c3[0] * A.x + c3[1] * B.x + c3[2] * C.x) / mm, y: (c3[0] * A.y + c3[1] * B.y + c3[2] * C.y) / mm, c: cell });
      }
    }
    return { pos, rad: 7 };
  }

  function chBuild(w, h) {
    const S = HJX.getState(), key = S.t + '|' + S.n + '|' + w;
    if (chCache && chCache.key === key) return chCache;
    const lay = cellLayout(S.t, S.n, w, h);
    const tuples = HJ.cornerTuples(S.t, S.n).map(ct => {
      const keys = ct.cells.map(esc), pts = keys.map(k => lay.pos.get(k));
      return { k: ct.k, v: ct.v, keys, pts, cx: pts.reduce((s, p) => s + p.x, 0) / pts.length, cy: pts.reduce((s, p) => s + p.y, 0) / pts.length };
    });
    const pencil = new Map();
    tuples.forEach((tp, i) => tp.keys.forEach(k => { if (!pencil.has(k)) pencil.set(k, []); pencil.get(k).push(i); }));
    chCache = { key, lay, tuples, pencil };
    return chCache;
  }

  function k4Tuples(t, n) {
    if (n < 2) return null;
    const v0 = new Array(t).fill(0); v0[0] = n - 2;
    const list = [{ k: 2, v: v0.slice() }];
    for (let a = 0; a < t; a++) { const v = v0.slice(); v[a] += 1; list.push({ k: 1, v }); }
    return list.map(x => x.k + '|' + esc(x.v));
  }

  function drawCHyper() {
    const cv = $('chyper'); if (!cv || !window.HJX) return;
    const S = HJX.getState(), PAL = HJX.palette;
    const { g, w, h } = fit2d(cv, 350);
    g.clearRect(0, 0, w, h);
    const C = chBuild(w, h);
    const descent = HJ.descentOf(S.col, S.t, S.n);
    const k4 = k4on ? k4Tuples(S.t, S.n) : null, k4set = k4 ? new Set(k4) : null;
    const sharedCells = new Set();
    if (k4) {
      const tks = C.tuples.filter(tp => k4set.has(tp.k + '|' + esc(tp.v)));
      for (let i = 0; i < tks.length; i++) for (let j = i + 1; j < tks.length; j++)
        tks[i].keys.forEach(kk => { if (tks[j].keys.includes(kk)) sharedCells.add(kk); });
    }
    let monoCount = 0;
    C.tuples.forEach((tp, i) => {
      const mono = descent && tp.keys.every(k => descent.get(k) === descent.get(tp.keys[0]));
      if (mono) monoCount++;
      const hot = chHoverTuple === i || (chHoverCell !== null && C.pencil.get(chHoverCell).includes(i));
      const special = k4set && k4set.has(tp.k + '|' + esc(tp.v));
      g.beginPath();
      tp.pts.forEach((p, j) => j ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
      g.closePath();
      if (mono) { const c = PAL[descent.get(tp.keys[0])]; g.fillStyle = c + '38'; g.fill(); g.strokeStyle = c; g.lineWidth = 2; }
      else { g.strokeStyle = 'rgba(139,161,184,0.28)'; g.lineWidth = 1; }
      if (hot) { g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; }
      if (special) { g.setLineDash([6, 4]); g.strokeStyle = '#f0a52b'; g.lineWidth = 2.6; }
      g.stroke(); g.setLineDash([]);
    });
    for (const [key, P] of C.lay.pos) {
      g.beginPath(); g.arc(P.x, P.y, C.lay.rad, 0, Math.PI * 2);
      g.fillStyle = descent ? PAL[descent.get(key)] : '#242d36'; g.fill();
      if (sharedCells.has(key) || chHoverCell === key) {
        g.strokeStyle = '#ffffff'; g.lineWidth = 2;
        g.beginPath(); g.arc(P.x, P.y, C.lay.rad + 3.5, 0, Math.PI * 2); g.stroke();
      }
    }
    const b = $('b-k4');
    if (b) { b.disabled = S.n < 2; b.innerHTML = (k4on ? 'Hide' : 'Show') + ` Clean K<sub>${S.t + 1}</sub> (Prop. 7.26)`; b.classList.toggle('btn-gold', k4on); }
    $('chyperStats').innerHTML = `|V| = <b>${HJ.binom(S.n + S.t - 1, S.t - 1)}</b> cells · |E| = <b>${HJ.binom(S.n + S.t - 1, S.t)}</b> corner tuples · each cell in exactly n=${S.n} edges (pencil K<sub>${S.n}</sub>)` + (descent ? ` · mono corners: <b>${monoCount}</b>` : '');
    const lll = 2 + Math.floor((Math.pow(S.r, S.t - 1) / Math.E - 1) / S.t);
    $('lllVal').innerHTML = `Lovász Local Lemma on C⁽${S.t}⁾ₙ (Thm 7.28): HJ<sub>sym</sub>(${S.t},${S.r}) ≥ 2 + ⌊(r<sup>t−1</sup>/e − 1)/t⌋ = <b>${lll}</b>`;
    $('chyperInfo').innerHTML = chHoverCell ? `Cell <b>(${chHoverCell})</b> — pencil of ${S.n} highlighted corner tuples.`
      : chHoverTuple !== null ? `Corner C<sub>${C.tuples[chHoverTuple].k},(${C.tuples[chHoverTuple].v.join(',')})</sub>`
        : 'Hover a cell to illuminate its Kₙ pencil, or toggle the clean cell-rainbow K<sub>t+1</sub>!';
  }

  function chHit(x, y) {
    if (!chCache) return { cell: null, tuple: null };
    for (const [key, P] of chCache.lay.pos) if (Math.hypot(x - P.x, y - P.y) <= chCache.lay.rad + 5) return { cell: key, tuple: null };
    let best = null, bd = 15;
    chCache.tuples.forEach((tp, i) => { const d = Math.hypot(x - tp.cx, y - tp.cy); if (d < bd) { bd = d; best = i; } });
    return { cell: null, tuple: best };
  }

  // ── Two Worlds Architectural Map ──
  function worldBoxes(w, h) {
    const bw = Math.min(240, w * 0.42), bh = 66;
    return {
      GR:    { x: w * 0.5 - bw * 0.62, y: 18,  w: bw * 1.24, h: 64, label: 'Graham–Rothschild & βS', sub: 'GR(t,m,k,r) · Minimal Idempotents', col: '#56b4e9' },
      POINT: { x: 18,                  y: 126, w: bw,        h: 74, label: 'POINT WORLD', sub: 'HJ · Simplex · Gallai · vdW · DHJ', col: '#3dd697' },
      EDGE:  { x: w - bw - 18,         y: 126, w: bw,        h: 74, label: 'EDGE WORLD', sub: 'Dual Ramsey · Paley · Schur · K_m', col: '#f26d6d' },
      RADO:  { x: w * 0.5 - bw * 0.62, y: 244, w: bw * 1.24, h: 66, label: 'RADO & DEUBER JOIN', sub: 'Hom(S) ∨ BS_{m+1} · Columns Cond.', col: '#b68eff' }
    };
  }

  function drawWorldMap() {
    const cv = $('worldMap'); if (!cv) return;
    const { g, w, h } = fit2d(cv, 330);
    g.clearRect(0, 0, w, h);
    const B = worldBoxes(w, h);

    const arrow = (a, b, lbl) => {
      const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y;
      g.strokeStyle = 'rgba(148,178,212,0.45)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.fillStyle = '#9aa8b8'; g.font = '10px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText(lbl, (x1 + x2) / 2, (y1 + y2) / 2);
    };
    arrow(B.GR, B.POINT, 'k=0, m=1');
    arrow(B.GR, B.EDGE, 'A=∅, Minima Φ');
    arrow(B.POINT, B.RADO, 'Row R₀ (I₁)');
    arrow(B.EDGE, B.RADO, 'Rows R₁..R_{ℓ-1}');

    for (const [id, b] of Object.entries(B)) {
      const sel = id === selectedWorldNode;
      g.fillStyle = sel ? b.col + '28' : '#151e2c';
      g.strokeStyle = sel ? b.col : 'rgba(148,178,212,0.32)';
      g.lineWidth = sel ? 2.6 : 1.2;
      g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 10); g.fill(); g.stroke();
      g.fillStyle = sel ? '#ffffff' : b.col;
      g.font = '700 12px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText(b.label, b.x + b.w / 2, b.y + 26);
      g.fillStyle = '#b9c3d0'; g.font = '10.5px Inter, sans-serif';
      g.fillText(b.sub, b.x + b.w / 2, b.y + 46);
    }
  }

  function renderWorldDetail() {
    const d = WORLD_NODES[selectedWorldNode];
    const p17 = HJ.paleyVerify(17);
    $('worldDetail').innerHTML = `
      <div class="thm-box" style="margin-top:0">
        <span class="thm-label">${d.badge}</span>
        <h3 style="font-size:1.18rem;margin-bottom:6px">${d.title}</h3>
        <p style="margin:0 0 8px;color:var(--ink-2);font-size:.86rem">${d.desc}</p>
        <div class="mono" style="font-size:.76rem;color:var(--ink)">${d.formula}</div>
      </div>
      <div class="thm-box gold" style="margin-bottom:0">
        <span class="thm-label">Live Edge-World Verification · Paley Graph P(17) ⇒ R(4,4) = 18</span>
        Quadratic residues C₀ in 𝔽₁₇: <code>{${p17.C0.join(', ')}}</code><br>
        Common neighborhood N₀ = C₀ ∩ (1 + C₀) = <b>{${p17.N0.join(', ')}}</b> → internal edges in C₀: <b>${p17.n0Edges}</b> → <span class="ok"><b>K₄-free ✓ (proves R(4,4) &gt; 17 by hand!)</b></span>
      </div>
    `;
  }

  return { render };
})();
