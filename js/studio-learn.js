/* =====================================================================
   Studio 1 — Interactive Initiation Path (For Beginners & Students)
   6 Guided Animated Chapters:
     01. Why Complete Disorder Is Impossible (Frustration & R(3,3)=6)
     02. Multidimensional Tic-Tac-Toe: Combinatorial vs Geometric Lines
     03. Play: Hales–Jewett Puzzle (3-Level Interactive Puzzle)
     04. The Shadow Principle (HJ ⇒ Van der Waerden Animation)
     05. Permutation Symmetry & The Simplex Reduction (Cube → T_n^(t) Morph)
     06. From 1963 to Current Bounds (Animated Scale Timeline)
   ===================================================================== */
'use strict';

window.StudioLearn = (() => {
  const PAL = ['#f0a52b', '#56b4e9', '#3dd697', '#cc79a7', '#f26d6d', '#b68eff'];
  let activeCh = 0;
  let rafId = null;
  let clock = 0;

  const CHAPTERS = [
    {
      num: '01',
      title: 'Why Complete Disorder Is Impossible',
      meta: 'Frustration & R(3,3) = 6',
      eyebrow: 'Chapter 1 · Foundations of Ramsey Theory',
      heading: 'Why Complete Disorder Is Impossible',
      prose: `
        <p>Imagine inviting guests to a party, or placing spins on a crystal lattice. Between every pair of vertices, we paint the connecting edge either <b>Gold</b> or <b>Cyan</b> — trying as hard as we can to avoid any monochromatic triangle (<b>K₃</b>).</p>
        <p>With <b>5 vertices (K₅)</b>, you can succeed: color the outer pentagon Gold and the inner pentagram Cyan. Neither color contains a triangle — so <b>R(3,3) &gt; 5</b>.</p>
        <p>Now add just <b>one more vertex (K₆)</b>. It becomes <i>mathematically impossible</i> to avoid a monochromatic triangle: pick any vertex <i>v₁</i> (5 edges in 2 colors), so by the <b>Pigeonhole Principle</b> at least 3 edges share a color (say Gold, to <i>v₂, v₃, v₄</i>). Now look at the triangle between <i>v₂, v₃, v₄</i>: if any edge is Gold it closes a Gold triangle with <i>v₁</i>; if none is Gold, all three are Cyan and form a Cyan triangle.</p>
        <div class="thm-box">
          <span class="thm-label">Theorem (Ramsey, 1930 · Six-Particle Theorem)</span>
          <b>R(3,3) = 6.</b> Complete disorder is impossible: in any sufficiently large system, structured monochromatic patterns are unavoidable.
        </div>
        <p><b>Try it right:</b> Click edges to flip their colors on K₅ or K₆, then press <b>Animate Pigeonhole Proof</b> on K₆.</p>
      `
    },
    {
      num: '02',
      title: 'Multidimensional Tic-Tac-Toe',
      meta: 'Combinatorial vs Geometric Lines',
      eyebrow: 'Chapter 2 · The Hales–Jewett Hypercube [t]ⁿ',
      heading: 'What Is a Combinatorial Line?',
      prose: `
        <p>In 1963, Alfred Hales and Robert Jewett distilled Ramsey theory down to pure coordinates: an <b>n-dimensional tic-tac-toe board [t]ⁿ</b> of side length <i>t</i>, whose cells are words <code>w₁w₂…wₙ</code> over the alphabet <code>{1, 2, …, t}</code>.</p>
        <p>To build a <b>combinatorial line</b>, write a <i>root word</i> using letters from <code>{1,…,t}</code> plus at least one wildcard symbol <code>∗</code> — for example, <code>2∗</code> or <code>∗∗</code>. Then replace <b>every <code>∗</code> simultaneously</b> by <code>1</code>, then <code>2</code>, …, up to <code>t</code>:</p>
        <div class="thm-box">
          <span class="thm-label">Root → Combinatorial Line</span>
          Root <code>∗∗</code> on [3]² generates <code>{11, 22, 33}</code> (the ascending main diagonal).<br>
          Root <code>2∗</code> generates <code>{21, 22, 23}</code> (a vertical column).<br>
          <b>Crucial distinction:</b> the anti-diagonal <code>{13, 22, 31}</code> is a <i>geometric</i> tic-tac-toe line, NOT a combinatorial line, because one coordinate goes up while the other goes down.
        </div>
        <p>Because each root has <i>t + 1</i> choices per coordinate (excluding no-wildcard words), there are exactly <b>(t + 1)ⁿ − tⁿ</b> combinatorial lines — e.g. <b>37</b> in [3]³ vs <b>49</b> geometric lines.</p>
        <p><b>Try it right:</b> Click the root-word buttons to toggle any coordinate between <code>1, 2, 3, ∗</code> and watch the animated wildcard sweep through the board.</p>
      `
    },
    {
      num: '03',
      title: 'Play: Hales–Jewett Puzzle',
      meta: 'Interactive 3-Level Puzzle',
      eyebrow: 'Chapter 3 · Hands-On Intuition',
      heading: 'Can You Beat the Hales–Jewett Threshold?',
      prose: `
        <p>The <b>Hales–Jewett number HJ(t, r)</b> is the smallest dimension <i>n</i> where <i>every</i> r-coloring of [t]ⁿ is forced to contain a monochromatic combinatorial line.</p>
        <p>Because <b>HJ(3, 2) = 4</b> (proved by Hindman–Tressler in 2014), you <i>can</i> 2-color the 3×3 square [3]² and even the 3×3×3 cube [3]³ without a single monochromatic combinatorial line — there are exactly <b>1,644</b> line-free 2-colorings of [3]³ (<code>census_333.py</code>).</p>
        <p>By contrast, if we switch to <b>cyclic lines</b> on ℤ₃² (allowing wrap-around directions), the threshold drops to <b>HJ<sub>cyc</sub>(3, 2) = 2</b> — making Level 3 provably unsolvable (every 2-coloring leaves at least 2 monochromatic lines).</p>
        <div class="thm-box good">
          <span class="thm-label">Interactive Challenge</span>
          Click tiles on the right to toggle Gold / Cyan. Clear all glowing red conflicts to solve Levels 1 &amp; 2, then inspect the unavoidable lines in Level 3.
        </div>
      `
    },
    {
      num: '04',
      title: 'The Shadow Principle',
      meta: 'HJ ⇒ Van der Waerden',
      eyebrow: 'Chapter 4 · Projections & Pullbacks',
      heading: 'How Cubes Cast Arithmetic Shadows',
      prose: `
        <p>Why is the Hales–Jewett Theorem called the <b>master theorem</b> of arithmetic Ramsey theory? Because it implies <b>Van der Waerden’s Theorem</b> (1927) in two lines.</p>
        <p>Assign every word <code>w = (w₁,…,wₙ)</code> in [t]ⁿ its <b>letter sum</b> <code>σ(w) = w₁ + … + wₙ</code>. Watch what happens to any combinatorial line with <i>k</i> wildcards and fixed-part sum <i>b</i>:</p>
        <div class="thm-box">
          <span class="thm-label">The Shadow Lemma (Forward &amp; Backward Duality)</span>
          Under <code>σ</code>, the line <code>{τ(1), τ(2), …, τ(t)}</code> projects onto the <b>t-term arithmetic progression</b> <code>{b + k, b + 2k, …, b + tk}</code> of step <i>k</i>.<br>
          • <b>Going Forward:</b> Any coloring of integers pulls back to [t]ⁿ; HJ forces a mono line ⇒ Van der Waerden forces a mono t-AP.<br>
          • <b>Going Backward (Lower Bounds):</b> Any AP-free coloring of <code>{1,…,N}</code> lifts to a line-free coloring of [t]ⁿ, giving <b>HJ(t, r) ≥ ⌈(W(t; r) − 1)/(t − 1)⌉</b>.
        </div>
        <p><b>Try it right:</b> Drag the <b>Shadow Projection</b> slider (or press Animate) to watch the 2D cube flatten onto the 1D number line while combinatorial lines turn into equally spaced arithmetic progressions.</p>
      `
    },
    {
      num: '05',
      title: 'Permutation Symmetry & The Simplex Reduction',
      meta: '10 Billion Words → 253 Cells',
      eyebrow: 'Chapter 5 · Symmetry Compression',
      heading: 'Symmetry Compresses Exponential Space to a Triangle',
      prose: `
        <p>Suppose you want to prove <b>HJ(3, 3) ≥ 22</b> by exhibiting a line-free 3-coloring of [3]²¹. That cube has <b>3²¹ = 10,460,353,203</b> points — too large to search word-by-word directly.</p>
        <p>The symmetry reduction restricts to <b>coordinate-symmetric (permutation-invariant) colorings</b> that depend only on <i>how many</i> 1s, 2s, and 3s appear in a word, never their order. This <b>type map</b> sends every word <code>w</code> to a point <code>(a₁, a₂, a₃)</code> with <code>a₁ + a₂ + a₃ = n</code> — a discrete triangle called the <b>Type Simplex Tₙ⁽ᵗ⁾</b>.</p>
        <div class="thm-box gold">
          <span class="thm-label">Simplex Reduction (arXiv:2606.22155 · HJBounds.simplex_lift)</span>
          On Tₙ⁽³⁾, every combinatorial line reduces to an <b>upward equilateral corner triangle</b> <code>{(a₁+k, a₂, a₃), (a₁, a₂+k, a₃), (a₁, a₂, a₃+k)}</code>.<br>
          Instead of <b>10.46 billion</b> words, T₂₁⁽³⁾ has just <b>C(23, 2) = 253 cells</b> — a <b>41-million-fold compression</b> tractable for SAT solvers and local search.
        </div>
        <p><b>Try it right:</b> Animate the morph from [3]³ into T₃⁽³⁾, then slide dimension <i>n</i> up to 21 to inspect the compression ratio.</p>
      `
    },
    {
      num: '06',
      title: 'From 1963 to Current Bounds',
      meta: 'Explicit Bounds Summary',
      eyebrow: 'Chapter 6 · Transition to Research Studios',
      heading: 'Where the Field Stands Today',
      prose: `
        <p>For sixty years, explicit Hales–Jewett upper bounds remained huge: Hales–Jewett’s original proof grew like the <b>Ackermann function (F₅)</b>, Shelah (1988) brought it down to <b>primitive recursive towers (F₄)</b>, Lavrov (2016) proved <b>HJ(4,2) ≤ 10¹¹</b>, and Conlon (2022) proved <b>HJ(3,3) ≤ 3³⁶ + 732 ≈ 1.50 × 10¹⁷</b>.</p>
        <p>Recent algebraic, spectral, SAT, and Lean 4 formal-verification work by Y. Mouhib (published in <code>arXiv:2606.22155</code>, <code>2607.02226</code>, <code>2611.22205</code>, and <code>2612.00469</code>, with ongoing v2.7–v2.18 tightenings) strengthens both sides:</p>
        <div class="thm-box violet">
          <span class="thm-label">Current Bounds Summary</span>
          • <b>22 ≤ HJ(3, 3) ≤ HJ<sup>[554]</sup>(3, 3) ≤ 571</b> (Part 5C <b>K=465..554 → 92,988..571</b> in Lean; <b>HJ<sub>sym</sub><sup>±</sup>(3,3) ≤ 144</b> [K84/72/68 → 162/201/281], <b>HJ<sub>sym</sub>(3,3) ≤ 229</b> [Exact + CaDiCaL 7-Venn SAT; standalone BDRUP baseline ≤ 332, K225 ≤ 366], <b>κ<sub>all</sub>(3,3) = κ<sub>sym</sub>(3,3) ≤ 132</b> [Exact + CaDiCaL 7-Venn SAT; BDRUP ≤ 135], finite curves <b>HJ<sub>sym</sub><sup>[133..135]</sup> ≤ 1,757,357..15,446</b> &amp; <b>HJ<sub>sym</sub><sup>[136..300]</sup> ≤ 494,286..652</b>, two-sided <b>κ<sub>sym</sub><sup>±</sup>(3,3) ≤ 58</b>, <b>τ<sub>max</sub>(3,3) ∈ [13, 40]</b>, <b>HJ<sub>sym</sub><sup>[14]</sup>(3,3) ≥ 24</b>, and <b>HJ<sub>sym</sub><sup>[17]</sup>(3,3) ≥ 23</b>)<br>
          • <b>14 ≤ HJ(4, 2) ≤ 67</b> (2-Anchor Chain 1/11 + Odd-Parity across 57,008 embeddings; Wave-7 K=64..62→68, K=60→69; archived 77, 90, K=66→87, K=60→99; <b>κ<sub>all</sub>(4,2) ≤ 34</b> [100% exact int/Fraction + Lean]; <b>κ<sub>sym</sub>(4,2) ≤ 18</b> [<b>HJ<sub>sym</sub><sup>[19]</sup> ≤ 15,123</b>, <b>HJ<sub>sym</sub><sup>[21]</sup> ≤ 405</b> via 1D SOS + 19-orbit 2WL BDRUP + 8,516-cube UNSAT; Lean baseline ≤ 19]; exact Φ*([4]⁴) = 1/15 [bal<sub>min</sub>=1] &amp; Φ*<sub>S₅</sub>([4]⁵) = 1/5) and <b>HJ<sub>sym</sub>(4, 2) ≤ 36</b> (3D S₄-Block Odd-Parity, plus Wave-7 <b>HJ<sub>sym</sub><sup>[20]</sup> ≤ 192</b> [1S &amp; 2S BW-20 DP; archived 194, 196, 448, 483], brackets <b>K=35→36, 30→37, 25→44, 22→58</b>, <b>530/530</b> T₁₄ D ≤ 20 LRAT ledger, <b>τ<sub>max</sub>(4,2) ∈ [13,16]</b>, and pure Lean 4 zero-float <b>≤ 10,688</b> &amp; <b>HJ<sub>sym</sub> ≤ 1,266</b>, down from Lavrov’s 10¹¹)<br>
          • <b>HJ(10, 6) ≥ 1,005,722,972,750</b>, <b>HJ(18, 9) ≥ 1.9815 × 10²⁸</b> &amp; <b>HJ(22, 9) ≥ 6.2874 × 10³⁵</b> (via 387 blocks incl. prime-power shells &amp; CRT axial wedges upgrading 106/160 cells across 142 PR + 110 Kneser + 2 RRPal blocks, 33 cyclotomic/2-orbit Rabung bases up to HJ(22,2) ≥ 173,205,660,248, and 23 m-fold cyclic zippers), plus Wave-4 NOF <b>HJ<sub>sym</sub><sup>±</sup>(3,4) ≥ 38</b> &amp; <b>HJ<sub>sym</sub><sup>±</sup>(4,3) ≥ 164</b> (<b>τ<sub>max</sub> ≥ 163</b>), 2-copy strict-potential <b>W<sub>148</sub> ⊆ ℤ<sub>4</sub><sup>4</sup></b> (|W<sub>148</sub>| = 148, density 37/64 &gt; 9/16), and <b>HJ(3, r) &lt; r<sup>2<sup>r</sup></sup></b>
        </div>
        <p>You now have the core intuition; select any card on the right to jump straight into the interactive studios and re-verify the bounds directly.</p>
      `
    }
  ];

  // Chapter-specific interactive state
  const st = {
    // Ch 1: K_5 / K_6
    ch1N: 5,
    ch1Edges: [],
    ch1ProofStep: -1,
    // Ch 2: Root word builder
    ch2Dim: 2,
    ch2Root: ['*', '2', '1'],
    ch2ShowAnti: false,
    // Ch 3: Puzzles
    ch3Level: 1,
    ch3Cols: { 1: null, 2: null, 3: null },
    // Ch 4: Shadow projection
    ch4Proj: 0,
    ch4Anim: true,
    ch4Dir: 1,
    ch4LineIdx: 0,
    // Ch 5: Simplex morph
    ch5Morph: 0,
    ch5Anim: true,
    ch5Dir: 1,
    ch5DimN: 21
  };

  function initCh1Edges(N) {
    st.ch1N = N;
    st.ch1ProofStep = -1;
    st.ch1Edges = [];
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        // Default on K5: classic C5 + pentagram (0 mono triangles)
        const diff = Math.min(j - i, N - (j - i));
        const col = (N === 5) ? (diff === 1 ? 0 : 1) : ((i + j) % 2);
        st.ch1Edges.push({ a: i, b: j, col });
      }
    }
  }
  initCh1Edges(5);

  function initPuzzle(lvl) {
    if (lvl === 1) st.ch3Cols[1] = [0, 1, 0, 1, 0, 1, 0, 0, 1];
    if (lvl === 2) st.ch3Cols[2] = HJ.randomColouring(3, 3, 2, (() => { let s = 42; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })());
    if (lvl === 3) st.ch3Cols[3] = [0, 1, 0, 1, 0, 1, 1, 0, 0];
  }
  initPuzzle(1); initPuzzle(2); initPuzzle(3);

  function render(root) {
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Interactive Initiation · Zero Prerequisites</span>
          <h1>Initiation to Hales–Jewett &amp; Ramsey Theory</h1>
          <p>Six hands-on animated chapters introducing Ramsey theory from five-vertex edge colorings to current lower and upper bounds.</p>
        </div>
        <div class="btnrow">
          <button class="btn btn-primary" id="learn-goto-cube">Open 3D Cube Lab →</button>
          <button class="btn btn-gold" id="learn-goto-proofs">Open Proofs Studio →</button>
        </div>
      </div>
      <div class="learn-layout">
        <div class="chapter-rail" id="learn-rail"></div>
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title" id="learn-ch-eyebrow"></span>
            <div class="btnrow">
              <button class="btn btn-sm" id="learn-prev">← Prev</button>
              <button class="btn btn-sm btn-primary" id="learn-next">Next Chapter →</button>
            </div>
          </div>
          <div class="pane-body">
            <div class="learn-stage">
              <div class="learn-prose" id="learn-prose"></div>
              <div id="learn-widget"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#learn-goto-cube').onclick = () => window.HJApp.switchTab('cube');
    root.querySelector('#learn-goto-proofs').onclick = () => window.HJApp.switchTab('proofs');
    root.querySelector('#learn-prev').onclick = () => selectChapter(Math.max(0, activeCh - 1), root);
    root.querySelector('#learn-next').onclick = () => {
      if (activeCh < CHAPTERS.length - 1) selectChapter(activeCh + 1, root);
      else window.HJApp.switchTab('cube');
    };

    renderRail(root);
    selectChapter(activeCh, root);
    startLoop(root);
  }

  function renderRail(root) {
    const rail = root.querySelector('#learn-rail');
    rail.innerHTML = CHAPTERS.map((ch, idx) => `
      <button class="chapter-btn ${idx === activeCh ? 'active' : ''}" data-ch="${idx}">
        <span class="ch-num">${ch.num}</span>
        <span>
          <span class="ch-title">${ch.title}</span>
          <span class="ch-meta">${ch.meta}</span>
        </span>
      </button>
    `).join('');
    rail.querySelectorAll('.chapter-btn').forEach(btn => {
      btn.onclick = () => selectChapter(+btn.dataset.ch, root);
    });
  }

  function selectChapter(idx, root) {
    activeCh = idx;
    const ch = CHAPTERS[idx];
    renderRail(root);
    root.querySelector('#learn-ch-eyebrow').textContent = ch.eyebrow;
    root.querySelector('#learn-prev').disabled = idx === 0;
    root.querySelector('#learn-next').textContent =
      idx === CHAPTERS.length - 1 ? 'Launch 3D Cube Lab →' : 'Next Chapter →';
    root.querySelector('#learn-prose').innerHTML = `<h2>${ch.heading}</h2>${ch.prose}`;
    buildWidget(idx, root.querySelector('#learn-widget'));
  }

  function buildWidget(idx, box) {
    if (idx === 0) buildCh1(box);
    else if (idx === 1) buildCh2(box);
    else if (idx === 2) buildCh3(box);
    else if (idx === 3) buildCh4(box);
    else if (idx === 4) buildCh5(box);
    else buildCh6(box);
  }

  // ── Ch 1: Interactive K5 / K6 Ramsey Frustration Canvas ──
  function buildCh1(box) {
    box.innerHTML = `
      <div class="canvas-box">
        <canvas id="ch1-cv" height="340"></canvas>
      </div>
      <div class="btnrow" style="margin-top:10px;justify-content:space-between;align-items:center">
        <div class="seg" style="width:190px">
          <button id="ch1-k5" class="${st.ch1N === 5 ? 'on' : ''}">K₅ (5 vertices)</button>
          <button id="ch1-k6" class="${st.ch1N === 6 ? 'on' : ''}">K₆ (6 vertices)</button>
        </div>
        <div class="btnrow">
          <button class="btn btn-sm btn-primary" id="ch1-proof">▶ Animate Pigeonhole Proof</button>
          <button class="btn btn-sm" id="ch1-rand">Shuffle</button>
        </div>
      </div>
      <div class="info-line" id="ch1-info"></div>
    `;
    box.querySelector('#ch1-k5').onclick = () => { initCh1Edges(5); buildCh1(box); };
    box.querySelector('#ch1-k6').onclick = () => { initCh1Edges(6); buildCh1(box); };
    box.querySelector('#ch1-rand').onclick = () => {
      st.ch1ProofStep = -1;
      st.ch1Edges.forEach(e => { e.col = Math.random() < 0.5 ? 0 : 1; });
    };
    box.querySelector('#ch1-proof').onclick = () => {
      if (st.ch1N !== 6) initCh1Edges(6);
      // Set deterministic clear K6 coloring so pigeonhole trap is crystal clear
      st.ch1ProofStep = 0;
      buildCh1(box);
      st.ch1ProofStep = 1;
    };

    const cv = box.querySelector('#ch1-cv');
    cv.addEventListener('click', e => {
      const rect = cv.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      const pts = ch1Verts(rect.width, 340, st.ch1N);
      let best = null, bd = 12;
      for (const ed of st.ch1Edges) {
        const A = pts[ed.a], B = pts[ed.b];
        const vx = B.x - A.x, vy = B.y - A.y, L2 = vx * vx + vy * vy || 1;
        const s = Math.max(0, Math.min(1, ((px - A.x) * vx + (py - A.y) * vy) / L2));
        const d = Math.hypot(px - (A.x + s * vx), py - (A.y + s * vy));
        if (d < bd) { bd = d; best = ed; }
      }
      if (best) { best.col = 1 - best.col; st.ch1ProofStep = -1; }
    });
  }

  function ch1Verts(w, h, N) {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.37;
    return Array.from({ length: N }, (_, i) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / N;
      return { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) };
    });
  }

  function drawCh1(root) {
    const cv = root.querySelector('#ch1-cv');
    if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 340);
    const N = st.ch1N;
    const pts = ch1Verts(w, h, N);
    const adj = Array.from({ length: N }, () => new Array(N).fill(-1));
    st.ch1Edges.forEach(e => { adj[e.a][e.b] = adj[e.b][e.a] = e.col; });

    // Find monochromatic triangles
    const monos = [];
    for (let i = 0; i < N; i++)
      for (let j = i + 1; j < N; j++)
        for (let k = j + 1; k < N; k++)
          if (adj[i][j] === adj[j][k] && adj[j][k] === adj[i][k])
            monos.push([i, j, k, adj[i][j]]);

    const pulse = 0.55 + 0.45 * Math.sin(clock * 4);

    // Highlight first mono triangle fill
    if (monos.length) {
      const [a, b, c, col] = monos[0];
      g.fillStyle = col === 0 ? `rgba(240,165,43,${0.12 + 0.1 * pulse})` : `rgba(86,180,233,${0.12 + 0.1 * pulse})`;
      g.beginPath();
      g.moveTo(pts[a].x, pts[a].y); g.lineTo(pts[b].x, pts[b].y); g.lineTo(pts[c].x, pts[c].y);
      g.closePath(); g.fill();
    }

    // Pigeonhole proof overlay on K6
    let trapEdges = new Set();
    let proofMsg = '';
    if (st.ch1ProofStep >= 1 && N === 6) {
      const byCol = [[], []];
      for (let j = 1; j < 6; j++) byCol[adj[0][j]].push(j);
      const majCol = byCol[0].length >= 3 ? 0 : 1;
      const trio = byCol[majCol].slice(0, 3);
      const phase = Math.floor((clock * 0.55) % 3);
      if (phase >= 0) {
        trio.forEach(v => trapEdges.add(`0-${v}`));
        proofMsg = `Step 1/3: Vertex v₁ has ≥ 3 ${majCol === 0 ? 'Gold' : 'Cyan'} edges to {v${trio.map(x => x + 1).join(', v')}}.`;
      }
      if (phase >= 1) {
        trapEdges.add(`${trio[0]}-${trio[1]}`);
        trapEdges.add(`${trio[1]}-${trio[2]}`);
        trapEdges.add(`${trio[0]}-${trio[2]}`);
        proofMsg = `Step 2/3: Inspect the inner triangle on {v${trio.map(x => x + 1).join(', v')}} — every edge is constrained.`;
      }
      if (phase >= 2) {
        proofMsg = `Step 3/3: Either an inner edge matches v₁'s color (closing a mono K₃ with v₁), OR all 3 inner edges have the other color (forming a mono K₃).`;
      }
    }

    // Draw edges
    for (const e of st.ch1Edges) {
      const A = pts[e.a], B = pts[e.b];
      const inMono = monos.length && monos[0].slice(0, 3).includes(e.a) && monos[0].slice(0, 3).includes(e.b);
      const inTrap = trapEdges.has(`${e.a}-${e.b}`);
      g.save();
      g.strokeStyle = PAL[e.col];
      g.lineWidth = (inMono || inTrap) ? 4.2 : 2.1;
      g.globalAlpha = (inMono || inTrap) ? 1 : (st.ch1ProofStep >= 1 ? 0.22 : 0.78);
      if (inMono) { g.shadowColor = PAL[e.col]; g.shadowBlur = 12 * pulse; }
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
      g.restore();
    }

    // Draw vertices
    pts.forEach((p, i) => {
      g.beginPath(); g.arc(p.x, p.y, 15, 0, Math.PI * 2);
      g.fillStyle = (st.ch1ProofStep >= 1 && i === 0) ? '#3dd697' : '#151e2c';
      g.fill();
      g.strokeStyle = '#ece8dc'; g.lineWidth = 2; g.stroke();
      g.fillStyle = (st.ch1ProofStep >= 1 && i === 0) ? '#070b11' : '#ece8dc';
      g.font = '700 11px ui-monospace, monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('v' + (i + 1), p.x, p.y);
    });

    const info = root.querySelector('#ch1-info');
    if (info) {
      info.innerHTML = proofMsg
        ? `<span class="ok"><b>Pigeonhole Proof:</b></span> ${proofMsg}`
        : (monos.length === 0
          ? `<span class="ok"><b>✔ 0 monochromatic triangles.</b></span> K₅ avoids a mono K₃ (C₅ + pentagram witness).`
          : `<span class="no"><b>✘ ${monos.length} monochromatic K₃ triangle${monos.length > 1 ? 's' : ''}</b></span> (e.g. {v${monos[0][0] + 1}, v${monos[0][1] + 1}, v${monos[0][2] + 1}}). Click any edge to flip.`);
    }
  }

  // ── Ch 2: Root Word & Wildcard Animator ──
  function buildCh2(box) {
    const syms = ['1', '2', '3', '*'];
    box.innerHTML = `
      <div class="canvas-box">
        <canvas id="ch2-cv" height="330"></canvas>
      </div>
      <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:6px">
          <span class="mono" style="font-size:.76rem;color:var(--ink-2)">Root τ =</span>
          ${[0, 1].map(i => `<button class="btn btn-primary" data-slot="${i}" style="min-width:38px;font-size:.95rem">${st.ch2Root[i] === '*' ? '∗' : st.ch2Root[i]}</button>`).join('')}
        </div>
        <label class="checkline">
          <input type="checkbox" id="ch2-anti" ${st.ch2ShowAnti ? 'checked' : ''}>
          Compare forbidden anti-diagonal {13, 22, 31}
        </label>
      </div>
      <div class="info-line" id="ch2-info"></div>
    `;
    box.querySelectorAll('[data-slot]').forEach(btn => {
      btn.onclick = () => {
        const i = +btn.dataset.slot;
        const cur = syms.indexOf(st.ch2Root[i]);
        st.ch2Root[i] = syms[(cur + 1) % syms.length];
        // Ensure at least one wildcard
        if (st.ch2Root[0] !== '*' && st.ch2Root[1] !== '*') st.ch2Root[1 - i] = '*';
        buildCh2(box);
      };
    });
    box.querySelector('#ch2-anti').onchange = e => { st.ch2ShowAnti = e.target.checked; };
  }

  function drawCh2(root) {
    const cv = root.querySelector('#ch2-cv');
    if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 330);
    const pad = 54, sz = Math.min(w - 2 * pad, h - 2 * pad);
    const x0 = (w - sz) / 2, y0 = (h - sz) / 2;
    const cellXY = (c1, c2) => ({
      x: x0 + ((c1 - 1) / 2) * sz,
      y: y0 + ((3 - c2) / 2) * sz
    });

    // Subtle grid lines
    g.strokeStyle = 'rgba(148,178,212,0.18)';
    g.lineWidth = 1;
    for (let k = 1; k <= 3; k++) {
      const p1 = cellXY(k, 1), p2 = cellXY(k, 3);
      g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke();
      const q1 = cellXY(1, k), q2 = cellXY(3, k);
      g.beginPath(); g.moveTo(q1.x, q1.y); g.lineTo(q2.x, q2.y); g.stroke();
    }

    // Forbidden anti-diagonal if checked
    if (st.ch2ShowAnti) {
      const a1 = cellXY(1, 3), a3 = cellXY(3, 1);
      g.save();
      g.strokeStyle = '#f26d6d';
      g.lineWidth = 3;
      g.setLineDash([7, 5]);
      g.beginPath(); g.moveTo(a1.x, a1.y); g.lineTo(a3.x, a3.y); g.stroke();
      g.setLineDash([]);
      g.fillStyle = '#f26d6d';
      g.font = '600 11px ui-monospace, monospace';
      g.fillText('Geometric only (∗ ascending, ∗̄ descending) ✗', x0, y0 - 18);
      g.restore();
    }

    // Active combinatorial line from root
    const r0 = st.ch2Root[0], r1 = st.ch2Root[1];
    const linePts = [1, 2, 3].map(a => ({
      w: `${r0 === '*' ? a : r0}${r1 === '*' ? a : r1}`,
      ...cellXY(r0 === '*' ? a : +r0, r1 === '*' ? a : +r1)
    }));

    g.save();
    g.strokeStyle = '#56b4e9';
    g.lineWidth = 5;
    g.shadowColor = '#56b4e9'; g.shadowBlur = 14;
    g.beginPath();
    g.moveTo(linePts[0].x, linePts[0].y);
    g.lineTo(linePts[2].x, linePts[2].y);
    g.stroke();
    g.restore();

    // Animated tracer particle sweeping a = 1 -> 2 -> 3
    const phase = (clock * 0.45) % 1;
    const tx = linePts[0].x + (linePts[2].x - linePts[0].x) * phase;
    const ty = linePts[0].y + (linePts[2].y - linePts[0].y) * phase;
    const activeVal = Math.min(3, Math.floor(phase * 3) + 1);

    // Draw all 9 lattice points
    for (let c1 = 1; c1 <= 3; c1++) {
      for (let c2 = 1; c2 <= 3; c2++) {
        const P = cellXY(c1, c2);
        const wd = `${c1}${c2}`;
        const onLine = linePts.some(p => p.w === wd);
        const isCurrent = linePts[activeVal - 1].w === wd;
        g.beginPath(); g.arc(P.x, P.y, isCurrent ? 20 : 16, 0, Math.PI * 2);
        g.fillStyle = isCurrent ? '#f0a52b' : onLine ? '#1c3a56' : '#151e2c';
        g.fill();
        g.strokeStyle = isCurrent ? '#ffffff' : onLine ? '#56b4e9' : 'rgba(148,178,212,0.35)';
        g.lineWidth = isCurrent ? 2.6 : 1.6;
        g.stroke();
        g.fillStyle = isCurrent ? '#070b11' : '#ece8dc';
        g.font = '700 12px ui-monospace, monospace';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(wd, P.x, P.y);
      }
    }

    // Glowing runner
    g.beginPath(); g.arc(tx, ty, 6, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill();

    const info = root.querySelector('#ch2-info');
    if (info) {
      const rootDisp = `${r0 === '*' ? '∗' : r0}${r1 === '*' ? '∗' : r1}`;
      info.innerHTML = `Root <b>${rootDisp}</b> → line <b>{${linePts.map(p => p.w).join(', ')}}</b> · currently substituting <code>∗ = ${activeVal}</code> → word <b>${linePts[activeVal - 1].w}</b>.`;
    }
  }

  // ── Ch 3: Play Hales–Jewett Puzzle ──
  function buildCh3(box) {
    const lvl = st.ch3Level;
    const cfg = lvl === 1
      ? { t: 3, n: 2, fam: 'comb', title: 'Level 1: 2-color [3]² (avoid 7 comb lines)' }
      : lvl === 2
        ? { t: 3, n: 3, fam: 'comb', title: 'Level 2: 2-color [3]³ (avoid 37 comb lines)' }
        : { t: 3, n: 2, fam: 'cyc', title: 'Level 3: 2-color ℤ₃² (avoid 12 cyclic lines — UNSAT)' };

    const col = st.ch3Cols[lvl];
    const ls = HJ.lines(cfg.t, cfg.n, cfg.fam);
    const monos = HJ.monoLines(col, ls);
    const badPts = new Set();
    monos.forEach(l => l.points.forEach(p => badPts.add(p)));

    let boardsHtml = '';
    const nSlices = cfg.n === 3 ? 3 : 1;
    for (let z = 0; z < nSlices; z++) {
      let cells = '';
      for (let y = 3; y >= 1; y--) {
        for (let x = 1; x <= 3; x++) {
          const w = cfg.n === 3 ? [x, y, z + 1] : [x, y];
          const idx = HJ.wordIndex(w, 3);
          const c = col[idx];
          const isBad = badPts.has(idx);
          cells += `<button class="p-cell ${isBad ? 'bad-flash' : ''}" data-pidx="${idx}" style="background:${PAL[c]}">${w.join('')}</button>`;
        }
      }
      boardsHtml += `
        <div class="p-board">
          <div class="p-board-lbl">${cfg.n === 3 ? `Slice x₃ = ${z + 1}` : (cfg.fam === 'cyc' ? 'ℤ₃² Torus Grid' : '[3]² Grid')}</div>
          <div class="p-grid" style="grid-template-columns:repeat(3,40px)">${cells}</div>
        </div>
      `;
    }

    box.innerHTML = `
      <div class="seg" style="margin-bottom:10px">
        <button data-lvl="1" class="${lvl === 1 ? 'on' : ''}">Lvl 1 · [3]²</button>
        <button data-lvl="2" class="${lvl === 2 ? 'on' : ''}">Lvl 2 · [3]³</button>
        <button data-lvl="3" class="${lvl === 3 ? 'on' : ''}">Lvl 3 · ℤ₃² Cyclic</button>
      </div>
      <div class="canvas-box">
        <div class="puzzle-boards">${boardsHtml}</div>
      </div>
      <div class="btnrow" style="margin-top:10px;justify-content:space-between;align-items:center">
        <div class="info-line" style="margin:0">
          ${monos.length === 0
            ? `<span class="ok"><b>✔ SOLVED: 0 monochromatic lines.</b></span> Valid line-free coloring.`
            : `<span class="no"><b>✘ ${monos.length} monochromatic line${monos.length > 1 ? 's' : ''}</b></span> (${monos.slice(0, 3).map(l => l.label).join(', ')}${monos.length > 3 ? '…' : ''})`}
        </div>
        <div class="btnrow">
          ${lvl !== 3 ? `<button class="btn btn-sm btn-good" id="ch3-hint">💡 Apply Sum-Parity Solution</button>` : `<span class="badge badge-bad">Proven Min = 2 (HJ_cyc(3,2)=2)</span>`}
          <button class="btn btn-sm" id="ch3-reset">Shuffle</button>
        </div>
      </div>
    `;

    box.querySelectorAll('[data-lvl]').forEach(b => {
      b.onclick = () => { st.ch3Level = +b.dataset.lvl; buildCh3(box); };
    });
    box.querySelectorAll('[data-pidx]').forEach(b => {
      b.onclick = () => {
        const idx = +b.dataset.pidx;
        col[idx] = 1 - col[idx];
        buildCh3(box);
      };
    });
    const hint = box.querySelector('#ch3-hint');
    if (hint) {
      hint.onclick = () => {
        st.ch3Cols[lvl] = HJ.sumType(3, cfg.n, s => Math.floor((s % 4) / 2));
        buildCh3(box);
      };
    }
    box.querySelector('#ch3-reset').onclick = () => {
      st.ch3Cols[lvl] = HJ.randomColouring(3, cfg.n, 2);
      buildCh3(box);
    };
  }

  // ── Ch 4: Shadow Principle Animation ──
  function buildCh4(box) {
    box.innerHTML = `
      <div class="canvas-box">
        <canvas id="ch4-cv" height="330"></canvas>
      </div>
      <div style="margin-top:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
        <button class="btn btn-sm btn-primary" id="ch4-play">${st.ch4Anim ? '⏸ Pause' : '▶ Animate'}</button>
        <div style="flex:1;min-width:160px" class="slider-row">
          <span class="nm" style="font-size:.76rem;font-family:var(--mono)">Proj</span>
          <input type="range" id="ch4-sl" min="0" max="100" value="${Math.round(st.ch4Proj * 100)}">
          <span class="val" id="ch4-val">${Math.round(st.ch4Proj * 100)}%</span>
        </div>
        <button class="btn btn-sm" id="ch4-cycle">Switch Highlighted Line</button>
      </div>
      <div class="info-line" id="ch4-info"></div>
    `;
    box.querySelector('#ch4-play').onclick = () => { st.ch4Anim = !st.ch4Anim; buildCh4(box); };
    box.querySelector('#ch4-sl').oninput = e => {
      st.ch4Anim = false;
      st.ch4Proj = (+e.target.value) / 100;
      box.querySelector('#ch4-val').textContent = e.target.value + '%';
    };
    box.querySelector('#ch4-cycle').onclick = () => { st.ch4LineIdx = (st.ch4LineIdx + 1) % 7; };
  }

  function drawCh4(root) {
    const cv = root.querySelector('#ch4-cv');
    if (!cv) return;
    if (st.ch4Anim) {
      st.ch4Proj += 0.008 * st.ch4Dir;
      if (st.ch4Proj >= 1) { st.ch4Proj = 1; st.ch4Dir = -1; }
      if (st.ch4Proj <= 0) { st.ch4Proj = 0; st.ch4Dir = 1; }
      const sl = root.querySelector('#ch4-sl');
      const vl = root.querySelector('#ch4-val');
      if (sl && vl) { sl.value = Math.round(st.ch4Proj * 100); vl.textContent = Math.round(st.ch4Proj * 100) + '%'; }
    }
    const { g, w, h } = fitCanvas(cv, 330);
    const p = smoothstep(st.ch4Proj);
    const W = HJ.words(3, 2);
    const ls = HJ.lines(3, 2, 'comb');
    const hl = ls[st.ch4LineIdx % ls.length];
    const pal = s => Math.floor((s % 4) / 2); // AP-free on {2..6}

    // Number line at bottom
    const stripY = h - 52, padX = 48;
    const xOfSum = s => padX + ((s - 2) / 4) * (w - 2 * padX);
    g.strokeStyle = 'rgba(148,178,212,0.35)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(padX - 18, stripY); g.lineTo(w - padX + 18, stripY); g.stroke();
    for (let s = 2; s <= 6; s++) {
      const sx = xOfSum(s);
      g.beginPath(); g.arc(sx, stripY, 6, 0, Math.PI * 2);
      g.fillStyle = PAL[pal(s)]; g.fill();
      g.fillStyle = '#9aa8b8'; g.font = '600 11px ui-monospace, monospace';
      g.textAlign = 'center';
      g.fillText(`σ=${s}`, sx, stripY + 22);
    }

    // Interpolate word positions from 2D grid to 1D sum strip
    const pts = W.map(wd => {
      const gx = w * 0.5 + (wd[0] - 2) * 76;
      const gy = 122 - (wd[1] - 2) * 58;
      const sx = xOfSum(wd[0] + wd[1]);
      const sy = stripY - 12 - (wd[0] - 2) * 6;
      return {
        x: gx + (sx - gx) * p,
        y: gy + (sy - gy) * p,
        w: wd,
        s: wd[0] + wd[1]
      };
    });

    // Draw highlighted combinatorial line -> 3-AP
    const hp = hl.points.map(i => pts[i]);
    g.save();
    g.strokeStyle = '#56b4e9'; g.lineWidth = 4;
    g.shadowColor = '#56b4e9'; g.shadowBlur = 12;
    g.beginPath(); g.moveTo(hp[0].x, hp[0].y); g.lineTo(hp[1].x, hp[1].y); g.lineTo(hp[2].x, hp[2].y); g.stroke();
    g.restore();

    pts.forEach((pt, i) => {
      const onHl = hl.points.includes(i);
      g.beginPath(); g.arc(pt.x, pt.y, onHl ? 15 : 12, 0, Math.PI * 2);
      g.fillStyle = PAL[pal(pt.s)]; g.fill();
      g.strokeStyle = onHl ? '#ffffff' : 'rgba(255,255,255,0.35)';
      g.lineWidth = onHl ? 2.4 : 1.2; g.stroke();
      g.fillStyle = '#070b11'; g.font = '700 10px ui-monospace, monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(pt.w.join(''), pt.x, pt.y);
    });

    const sums = hl.points.map(i => W[i][0] + W[i][1]);
    const info = root.querySelector('#ch4-info');
    if (info) {
      info.innerHTML = `Line <b>${hl.label}</b> (active k=${hl.active.length}) projects via σ to the <b>3-AP {${sums.join(', ')}}</b> (step d=${sums[1] - sums[0]}). Since {2..6} is colored 3-AP-free, the lifted cube coloring is automatically line-free.`;
    }
  }

  // ── Ch 5: Permutation Symmetry & Simplex Reduction ──
  function buildCh5(box) {
    box.innerHTML = `
      <div class="canvas-box">
        <canvas id="ch5-cv" height="310"></canvas>
      </div>
      <div style="margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <button class="btn btn-sm btn-primary" id="ch5-play">${st.ch5Anim ? '⏸ Pause Morph' : '▶ Animate Morph'}</button>
        <div style="flex:1;min-width:150px" class="slider-row">
          <span class="nm" style="font-size:.76rem;font-family:var(--mono)">Dim n</span>
          <input type="range" id="ch5-dim" min="3" max="21" value="${st.ch5DimN}">
          <span class="val" id="ch5-dimv">${st.ch5DimN}</span>
        </div>
      </div>
      <div class="info-line" id="ch5-info"></div>
    `;
    box.querySelector('#ch5-play').onclick = () => { st.ch5Anim = !st.ch5Anim; buildCh5(box); };
    box.querySelector('#ch5-dim').oninput = e => {
      st.ch5DimN = +e.target.value;
      box.querySelector('#ch5-dimv').textContent = st.ch5DimN;
      updateCh5Stats(box);
    };
    updateCh5Stats(box);
  }

  function updateCh5Stats(scope) {
    const n = st.ch5DimN;
    const cubeSize = Math.pow(3, n);
    const simpSize = HJ.binom(n + 2, 2);
    const ratio = Math.round(cubeSize / simpSize);
    const info = scope.querySelector('#ch5-info');
    if (info) {
      info.innerHTML = `At <b>n = ${n}</b> on [3]ⁿ: <b>${cubeSize.toLocaleString()}</b> cube words reduce to <b>${simpSize.toLocaleString()}</b> cells of T<sub>${n}</sub>⁽³⁾ (<b class="ok">${ratio.toLocaleString()}× compression</b>).`;
    }
  }

  function drawCh5(root) {
    const cv = root.querySelector('#ch5-cv');
    if (!cv) return;
    if (st.ch5Anim) {
      st.ch5Morph += 0.0085 * st.ch5Dir;
      if (st.ch5Morph >= 1) { st.ch5Morph = 1; st.ch5Dir = -1; }
      if (st.ch5Morph <= 0) { st.ch5Morph = 0; st.ch5Dir = 1; }
    }
    const { g, w, h } = fitCanvas(cv, 310);
    const m = smoothstep(st.ch5Morph);
    const W = HJ.words(3, 3);
    const col = HJ.sumType(3, 3, s => Math.floor((s % 4) / 2));

    // Triangle vertices for T_3^(3)
    const A = { x: w * 0.22, y: h - 42 };
    const B = { x: w * 0.78, y: h - 42 };
    const C = { x: w * 0.50, y: 36 };

    // Faint triangle backdrop fading in with m
    if (m > 0.05) {
      g.save();
      g.globalAlpha = m * 0.35;
      g.strokeStyle = '#56b4e9'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(C.x, C.y); g.closePath(); g.stroke();
      g.restore();
    }

    const ang = clock * 0.55;
    const pts = W.map((wd, i) => {
      // 3D rotated cube position
      const x0 = wd[0] - 2, y0 = wd[1] - 2, z0 = wd[2] - 2;
      const rx = x0 * Math.cos(ang) - z0 * Math.sin(ang);
      const rz = x0 * Math.sin(ang) + z0 * Math.cos(ang);
      const cx = w * 0.5 + rx * 52;
      const cy = h * 0.52 - y0 * 48 + rz * 16;
      // Simplex barycentric position
      const tp = HJ.typeOf(wd, 3);
      const sx = (tp[0] * A.x + tp[1] * B.x + tp[2] * C.x) / 3;
      const sy = (tp[0] * A.y + tp[1] * B.y + tp[2] * C.y) / 3;
      return { x: cx + (sx - cx) * m, y: cy + (sy - cy) * m, col: col[i], tp };
    });

    // Highlight corner triangle C_{1,(1,1,0)} = {(2,1,0),(1,2,0),(1,1,1)}
    const cornerLine = HJ.combinatorialLines(3, 3).find(l => l.label === '12∗');
    if (cornerLine) {
      const cp = cornerLine.points.map(i => pts[i]);
      g.save();
      g.strokeStyle = '#3dd697'; g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(cp[0].x, cp[0].y); g.lineTo(cp[1].x, cp[1].y); g.lineTo(cp[2].x, cp[2].y);
      if (m > 0.35) g.closePath();
      g.stroke();
      g.restore();
    }

    pts.forEach(pt => {
      g.beginPath(); g.arc(pt.x, pt.y, 7.5 + m * 3, 0, Math.PI * 2);
      g.fillStyle = PAL[pt.col]; g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.1; g.stroke();
    });

    g.fillStyle = '#9aa8b8'; g.font = '600 11px ui-monospace, monospace';
    g.textAlign = 'left';
    g.fillText(m < 0.5 ? '[3]³ Hypercube (27 words)' : 'Type Simplex T₃⁽³⁾ (10 boson cells + upward corner)', 14, 20);
  }

  // ── Ch 6: 2026 Frontier Launchpad ──
  function buildCh6(box) {
    const cards = [
      { badge: 'Simplex Atlas', title: 'Inspect T₂₁⁽³⁾, T₅₃⁽³⁾, T₈₅⁽³⁾ & T₁₃⁽⁴⁾ Live', desc: 'Verify up to 877,975 corner triples right in your browser and mutate cells to inspect forcing corners.', tab: 'simplex', col: 'badge-good' },
      { badge: 'Animated Proofs', title: 'HJ(4,2) ≤ 67 · HJ_sym ≤ 36 & Proof Animations', desc: 'Explore the spectral/SOS descent over Lavrov (10¹¹), 23 m-Fold Zippers, 387 Shell/Wedge/Polychromatic/Kneser Blocks, Frame Bounds & C₄-flip SAT.', tab: 'proofs', col: 'badge-gold' },
      { badge: 'Forcing & Graphs', title: 'Intrinsic 4-Clique-Coherence & Two Worlds Map', desc: 'See why non-pencil cliques are 2-parameter plane triangles and how Point & Edge Ramsey worlds reunite in Rado.', tab: 'graphs', col: 'badge-violet' },
      { badge: 'Records Vault', title: 'Master Bounds Matrix & Open Problems', desc: 'Filter bounds up to HJ(22,9) ≥ 6.29 × 10³⁵, inspect certificates, and run Python/Lean 4 checks.', tab: 'records', col: 'badge-accent' }
    ];
    box.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px">
        ${cards.map(c => `
          <div class="cert-card" data-jump="${c.tab}" style="padding:13px 15px">
            <div class="cert-card-top">
              <span class="cert-card-title">${c.title}</span>
              <span class="badge ${c.col}">${c.badge} →</span>
            </div>
            <div class="cert-card-sub">${c.desc}</div>
          </div>
        `).join('')}
      </div>
    `;
    box.querySelectorAll('[data-jump]').forEach(el => {
      el.onclick = () => window.HJApp.switchTab(el.dataset.jump);
    });
  }

  function smoothstep(x) { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); }

  function fitCanvas(cv, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || cv.parentElement.clientWidth || 500;
    cv.style.height = cssH + 'px';
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(cssH * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(cssH * dpr);
    }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, cssH);
    return { g, w, h: cssH };
  }

  function startLoop(root) {
    if (rafId) cancelAnimationFrame(rafId);
    function tick() {
      rafId = requestAnimationFrame(tick);
      const sec = document.getElementById('studio-learn');
      if (!sec || !sec.classList.contains('active')) return;
      clock += 0.016;
      if (activeCh === 0) drawCh1(root);
      else if (activeCh === 1) drawCh2(root);
      else if (activeCh === 3) drawCh4(root);
      else if (activeCh === 4) drawCh5(root);
    }
    tick();
  }

  return { render };
})();
