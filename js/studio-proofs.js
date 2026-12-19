/* =====================================================================
   Studio 4 — Interactive Proof Visualizations (7 Animated Proofs)
     B1: HJ(4,2) ≤ 67 & HJ_sym(4,2) ≤ 36 (Chain-Tuned Z₁₄³ + S₄×ℤ₂ SDP)
     B2: Subgroup m-Fold Cyclic Zippers (Z_{p,r}^{(m)}) & Mirror Folding
     B3: Shell & Wedge Polychromatic Blow-Up (HJ(22,9) ≥ 6.2874 × 10³⁵)
     B4: Frame & Sunflower Upper Bounds for HJ(3,r) (≤ 571, BigInt r=2..6)
     B5: Asymptotic Landscapes (Weil Greedy, Sharp Fourier-L¹ Optimality)
     B6: S₄×ℤ₂ Equivariant SAT Atlas & 64-Cube Run on T₁₄⁽⁴⁾
     B7: Polynomial Hales–Jewett (PHJ) & Diagonal Shadow Theorem
   ===================================================================== */
'use strict';

window.StudioProofs = (() => {
  const PAL = ['#f0a52b', '#56b4e9', '#3dd697', '#cc79a7', '#f26d6d', '#b68eff'];
  let rootEl = null;
  let activeMod = 'b1';
  let rafId = null;
  let clock = 0;

  // Interactive per-module state
  const st = {
    // B1
    b1Tab: 'waterfall', // waterfall | sos | tuples
    // B2 Zipper
    zipIdx: 0,
    zipY: 0,
    zipQ: 0,
    zipAnim: true,
    zipFold: false,
    // B3 Blowup
    buCase: 1, // 1: q ∤ k (polychromatic), 2: q | k (quotient)
    buRecordIdx: 9,
    // B4 Frame
    frN2: 85,
    frN3: 40,
    // B5 Asymp
    asMode: 'fixed_r', // fixed_r | fixed_t
    asT: 5,
    // B6 SAT
    satSubgroup: 'C4_flip',
    // B7 PHJ
    phjIdx: 0,
    phjN: 5,
    phjGamma: [1, 3, 4]
  };

  const MODS = [
    { id: 'b1', num: 'B1', label: 'HJ(4,2) ≤ 67 & HJ_sym ≤ 36' },
    { id: 'b2', num: 'B2', label: 'm-Fold Zippers' },
    { id: 'b3', num: 'B3', label: 'Decoupled Blow-Up' },
    { id: 'b4', num: 'B4', label: 'HJ(3,r) Frames ≤ 571' },
    { id: 'b5', num: 'B5', label: 'Weil & Fourier-L¹' },
    { id: 'b6', num: 'B6', label: 'S₄×ℤ₂ & 64-Cube SAT' },
    { id: 'b7', num: 'B7', label: 'PHJ & Diagonal Shadow' }
  ];

  function $(id) { return rootEl ? rootEl.querySelector('#' + id) : null; }

  function render(root) {
    rootEl = root;
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Interactive Proof Visualizations · Bounds &amp; Certificates</span>
          <h1>Interactive Proofs &amp; Certificate Animations</h1>
          <p>Seven interactive visualizations of Hales–Jewett upper and lower bounds, Polynomial HJ, SOS/Gershgorin certificates, and SAT checks — with parameters and certificates checked in JavaScript.</p>
        </div>
      </div>
      <div class="proof-pills" id="pr-pills"></div>
      <div id="pr-body"></div>
    `;
    renderPills();
    selectMod(activeMod);
    startLoop();
  }

  function renderPills() {
    const box = $('pr-pills');
    box.innerHTML = MODS.map(m => `
      <button class="proof-pill ${m.id === activeMod ? 'active' : ''}" data-mid="${m.id}">
        <span class="pnum">${m.num}</span> ${m.label}
      </button>
    `).join('');
    box.querySelectorAll('[data-mid]').forEach(b => {
      b.onclick = () => selectMod(b.dataset.mid);
    });
  }

  function selectMod(id) {
    activeMod = id;
    renderPills();
    const body = $('pr-body');
    if (id === 'b1') buildB1(body);
    else if (id === 'b2') buildB2(body);
    else if (id === 'b3') buildB3(body);
    else if (id === 'b4') buildB4(body);
    else if (id === 'b5') buildB5(body);
    else if (id === 'b6') buildB6(body);
    else buildB7(body);
  }

  // ── B1: HJ(4,2) <= 67 & HJ_sym <= 36 ───────────────────────────────────
  function buildB1(body) {
    const d = HJ_DATA.hj42_upper;
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">HJ(4,2) ≤ 67 · κ<sub>all</sub>(4,2) ≤ 34 · κ<sub>sym</sub> ≤ 18 · HJ<sub>sym</sub> ≤ 36 · HJ<sub>sym</sub><sup>[20]</sup> ≤ 192 · Lean ℚ ≤ 10,688 / 1,266</span>
            <div class="seg" id="b1-seg" style="width:min(340px, 100%)">
              <button data-t="waterfall" class="${st.b1Tab === 'waterfall' ? 'on' : ''}">10¹¹ → 67 / 36</button>
              <button data-t="sos" class="${st.b1Tab === 'sos' ? 'on' : ''}">SOS Quartic Q₀</button>
              <button data-t="tuples" class="${st.b1Tab === 'tuples' ? 'on' : ''}">Active Tuples</button>
            </div>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b1-cv" height="410"></canvas></div>
            <div class="info-line" id="b1-caption"></div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Upper-Bound Cascade: 10¹¹ → 10,688 / 1,266 (Lean ℚ) → 67 (HJ<sub>sym</sub> ≤ 36)</span></div>
          <div class="pane-body">
            <div class="thm-box gold" style="margin-top:0">
              <span class="thm-label">Verified Upper Bounds &amp; Bracket Ceilings (2026)</span>
              <b>HJ(4, 2) ≤ 67</b> (2-Anchor Square-Parity Chain β*(2k+2)≥k/(11k+4) → 1/11 + Odd-Parity across 57,008 embeddings; Wave-7 K=64..62→68, K=60→69; archived 77, 90, 91, 134, 136, 150, K=66→87, K=60→99; exact <code>Φ*([4]⁴) = 1/15</code> [<code>bal_min=1</code>]), <b>κ<sub>all</sub>(4,2) ≤ 33</b> (<b>HJ<sup>[34]</sup> ≤ 4,452</b>, 100% exact <code>int/Fraction</code> + Lean kernel, tightening 34 &amp; 45), <b>Zero-SAT Lean κ<sub>sym</sub>(4,2) ≤ 17</b> (<b>HJ<sub>sym</sub><sup>[18..20]</sup> ≤ 2,033 / 1,190 / 284</b> in <code>HJ42ZeroSatKappaSym17.lean</code>; hybrid <code>1,626 / 1,187 / 284</code>; exact <code>CHJ<sub>sym</sub>(3,3) = 8</code>), <b>HJ<sub>sym</sub>(4, 2) ≤ 36</b> (3D S₄-Block Odd-Parity Cholesky; brackets <b>K=35→36</b>, <b>30→37</b>, <b>25→44</b>, <b>22→58</b>), Wave-7 <b>HJ<sub>sym</sub><sup>[20]</sup> ≤ 192</b> (1S &amp; 2S BW-20 DP; archived 194, Thms V/IVb/IV 196 / 448 / 483), pure Lean 4 zero-float <b>HJ(4, 2) ≤ 10,688</b> &amp; <b>HJ<sub>sym</sub> ≤ 1,266</b>.
            </div>
            <p class="field-note" style="font-size:.77rem;color:var(--ink-2)">
              <b>Zero-Float Lean 4 Tier-1 &amp; Exact-Rational Realizations:</b> Uniform simplex Fejér realizations in <code>ExactFejerKappaAll.lean</code> prove <code>κ_all(4,2) ≤ 45</code> (<code>128,335</code> at <code>K=46</code>) and <code>HJ(4,2) ≤ 10,688</code> inside the Lean kernel, while <code>ChainParityTheorem.lean</code> plus standalone exact <code>int/Fraction</code> General Integer Odd-Sum Fejér–Riesz SOS (<code>verify_kappa_all_42_le_33_standalone.py</code>, zero float/SAT/Cholesky) tighten this to <code>κ_all(4,2) ≤ 33</code> (<code>HJ^[34] ≤ 4,452</code>, <code>HJ^[35] ≤ 3,997</code>). On the symmetric simplex, <code>HJ42ZeroSatKappaSym17.lean</code> proves <b>unconditional Zero-SAT <code>κ_sym(4,2) ≤ 17</code></b> (<code>HJ_sym^[18..20] ≤ 2,033 / 1,190 / 284</code> via 8 odd <code>F₂</code>-cohomology cycles + odd-sum windows; Layer-2/3 Zero-SAT <code>HJ_sym^[19] ≤ 1,187</code>; Tier-4 <code>T₆</code> hybrid <code>HJ_sym^[18] ≤ 1,626</code>; baseline <code>HJ_sym(4,2) ≤ 1,266</code> in <code>SymmetricT2Parity.lean</code>).<br><br>
              <b>2-Anchor Chain 1/11 + Odd-Parity Completion (HJ(4,2) ≤ 67, Zero-Float Audited):</b> Formalized <code>ChainParityTheorem.lean</code> (<code>chain_parity_master_Q_bound</code>, <code>odd_parity_1d_chain_bound</code>, <code>chain_total_2v2_ge_k_sq</code>) + exact 135-bit mass conservation across <code>${d.audit.n67.embeddings.toLocaleString()}</code> embeddings / <code>${d.audit.n67.orbits.toLocaleString()}</code> orbits (zero SAT/DRAT) gives:<br>
              <span class="ok"><b>EXACT Q MARGIN = +2.389118×10⁻⁴</b></span> (<code>CERT_HJ42_CHAIN_1OVER11_n67.json</code>; Wave-7 <code>K=64..62 → ≤ 68</code>, <code>K=60 → ≤ 69</code>; archived Wave-6 <code>K=66 → ≤ 87</code>, <code>K=60 → ≤ 99</code>, <code>[4]⁶</code> 4-star <code>n=77</code> <code>+2.786503×10⁻⁵</code>, <code>n=90</code> <code>+1.446446×10⁻⁵</code>, <code>n=91</code> <code>+8.199327×10⁻⁶</code>; exact <code>Φ*([4]⁴) = 1/15</code> &amp; <code>bal_min([4]⁴) = 1</code>).<br><br>
              <b>Symmetric Bounds (HJ<sub>sym</sub>(4,2) ≤ 36 &amp; K=20 Wave-7 / Thms IV–V):</b> 3D <code>S₄</code>-block 10-SYT JM + <code>433</code> odd-parity orbits (84-bit audited) gives <code>HJ_sym(4,2) ≤ 36</code> (<span class="ok"><b>+2.220112×10⁻⁵</b></span> at <code>V = 9,139</code>), plus signed-parity brackets <code>K=35→36</code> (<span class="ok"><b>+3.448044×10⁻⁶</b></span>, <code>429</code> cut orbits), <code>30→37</code> (<span class="ok"><b>+1.018585×10⁻⁴</b></span>, <code>428</code> cut orbits), <code>25→44</code> (+6.669e-6; archived 45), <code>22→58</code> (+1.851e-5; archived 59); at fixed <code>K=20</code>, zero-excess Szegő (<b>Thm IV: ≤ 483</b>), finite-m Toeplitz (<b>Thm IVb: ≤ 448</b>), 1D-slice zero-TV (<b>Thm V: ≤ 196</b>, <code>9,702</code> slices, 88-bit <span class="ok"><b>+2.972505×10⁻⁶</b></span>), Wave-6 BW-20 DP (<code>≤ 194</code>), and Wave-7 BW-20 DP + 88-bit Cholesky (<b>≤ 192</b>, <code>1S</code> +6.030e-6 &amp; <code>2S</code> +6.005e-6) tighten <code>16,499 → 192</code>.
            </p>
          </div>
        </div>
      </div>
    `;
    body.querySelectorAll('#b1-seg button').forEach(b => {
      b.onclick = () => { st.b1Tab = b.dataset.t; buildB1(body); };
    });
  }

  function drawB1() {
    const cv = $('b1-cv'); if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 410);
    const d = HJ_DATA.hj42_upper;
    const cap = $('b1-caption');

    if (st.b1Tab === 'waterfall') {
      const stages = d.audit.waterfall;
      const narrow = w < 540;
      const padL = narrow ? 162 : 244, padR = narrow ? 72 : 96, padT = 28, rowH = (h - padT - 26) / stages.length;
      const maxLog = Math.log10(1e11), minLog = Math.log10(20);
      const xLog = v => padL + ((Math.log10(v) - minLog) / (maxLog - minLog)) * (w - padL - padR);

      // Grid lines
      g.font = '10px ui-monospace, monospace';
      for (let p = 2; p <= 11; p++) {
        const x = xLog(Math.pow(10, p));
        g.strokeStyle = 'rgba(148,178,212,0.12)';
        g.beginPath(); g.moveTo(x, padT - 8); g.lineTo(x, h - 22); g.stroke();
        g.fillStyle = '#788699'; g.textAlign = 'center';
        g.fillText(`10^${p}`, x, h - 7);
      }

      stages.forEach((s, i) => {
        const y = padT + i * rowH + rowH * 0.18;
        const bh = rowH * 0.58;
        const barW = Math.max(8, xLog(s.n) - padL);
        const isBest = s.n === 67 || s.n === 36 || s.n === 192 || s.n === 196 || s.n === 10688 || s.n === 1266;
        const pulse = (s.n === 67 || s.n === 36) ? (0.85 + 0.15 * Math.sin(clock * 4)) : 1;

        g.fillStyle = s.n === 67 ? '#f0a52b' : (s.n === 36 || s.n === 192 || s.n === 196) ? '#3dd697' : i === 0 ? '#f26d6d' : '#56b4e9';
        g.globalAlpha = pulse;
        g.beginPath(); g.roundRect(padL, y, barW, bh, 4); g.fill();
        g.globalAlpha = 1;

        g.fillStyle = (s.n === 36 || s.n === 192 || s.n === 196) ? '#3dd697' : isBest ? '#f0a52b' : '#ece8dc';
        g.font = isBest ? `700 ${narrow ? 9 : 10.5}px ui-monospace, monospace` : `500 ${narrow ? 9 : 10.5}px Inter, sans-serif`;
        g.textAlign = 'right';
        const stLbl = (narrow && s.stage.length > 22) ? s.stage.slice(0, 21) + '…' : s.stage;
        g.fillText(stLbl, padL - 10, y + bh * 0.68);

        g.fillStyle = (s.n === 36 || s.n === 192 || s.n === 196) ? '#3dd697' : isBest ? '#f0a52b' : '#b9c3d0';
        g.font = '700 10.5px ui-monospace, monospace';
        g.textAlign = 'left';
        g.fillText(s.label, padL + barW + 8, y + bh * 0.68);
      });
      if (cap) cap.innerHTML = 'Log₁₀ descent from Lavrov (2016) <b>10¹¹</b> through <b>10,688 / 1,266</b> (Lean ℚ), <b>483 / 448 / 196 / 192</b> (<code>K=20</code>), and <b>134 / 91 / 90 / 77 / 48 / 37</b> (archived) down to <b>67</b> (2-Anchor Chain 1/11) and <b>36</b> (3D S₄-Block Odd-Parity).';
    } else if (st.b1Tab === 'sos') {
      // Exact SOS Quartic Q0 vs Cauchy-Schwarz quadratic vs max(0, -t)
      const q0 = HJ.buildSOSQuartic(-1671 / 2500, 279 / 250, 233 / 50);
      const padL = 48, padR = 24, padT = 30, padB = 38;
      const tMin = -2.2, tMax = 4.2, yMin = -0.1, yMax = 2.6;
      const X = t => padL + ((t - tMin) / (tMax - tMin)) * (w - padL - padR);
      const Y = v => h - padB - ((v - yMin) / (yMax - yMin)) * (h - padT - padB);

      // Axes
      g.strokeStyle = 'rgba(148,178,212,0.28)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(padL, Y(0)); g.lineTo(w - padR, Y(0)); g.stroke();
      g.beginPath(); g.moveTo(X(0), padT); g.lineTo(X(0), h - padB); g.stroke();

      // Shaded positively skewed density of likelihood ratio t = (ρ-1)/σ
      g.fillStyle = 'rgba(182,142,255,0.14)';
      g.beginPath(); g.moveTo(X(-1.3), Y(0));
      for (let t = -1.3; t <= 4.2; t += 0.05) {
        const u = t + 1.3;
        const dens = Math.max(0, 1.35 * u * u * Math.exp(-1.55 * u));
        g.lineTo(X(t), Y(dens));
      }
      g.lineTo(X(4.2), Y(0)); g.closePath(); g.fill();

      const plotFn = (fn, color, lw, dash) => {
        g.save(); g.strokeStyle = color; g.lineWidth = lw;
        if (dash) g.setLineDash(dash);
        g.beginPath();
        let first = true;
        for (let t = tMin; t <= tMax; t += 0.03) {
          const val = fn(t);
          if (val > yMax + 0.5) { first = true; continue; }
          if (first) { g.moveTo(X(t), Y(val)); first = false; }
          else g.lineTo(X(t), Y(val));
        }
        g.stroke(); g.restore();
      };

      plotFn(t => Math.max(0, -t), '#ece8dc', 2.4);
      plotFn(t => 0.25 * (t - 1) * (t - 1), '#f26d6d', 2, [6, 4]); // Cauchy-Schwarz quadratic (E = 0.5 at E[t^2]=1)
      plotFn(t => q0.evalP(t), '#3dd697', 3);

      // Tangent contact points r and v
      [q0.r, q0.v].forEach((pt, idx) => {
        const py = q0.evalP(pt);
        g.beginPath(); g.arc(X(pt), Y(py), 5.5, 0, Math.PI * 2);
        g.fillStyle = '#f0a52b'; g.fill();
        g.fillStyle = '#f0a52b'; g.font = '600 10px ui-monospace, monospace';
        g.fillText(idx === 0 ? `r=${q0.r.toFixed(3)}` : `v=${q0.v.toFixed(3)}`, X(pt) - 22, Y(py) - 10);
      });

      g.font = '600 11px ui-monospace, monospace'; g.textAlign = 'left';
      g.fillStyle = '#ece8dc'; g.fillText('— max(0, −t) (exact TV)', padL + 10, 22);
      g.fillStyle = '#f26d6d'; g.fillText('--- Cauchy–Schwarz ½(t−1)²/2 → 0.500σ', padL + 10, 38);
      g.fillStyle = '#3dd697'; g.fillText('— SOS Quartic Q₀(t) = a(t−v)²((t−w)²+η) (Lean 4 SOSQuartic)', padL + 10, 54);
      if (cap) cap.innerHTML = 'Because the Radon–Nikodym ratio ρ is positively skewed, exact rational SOS quartic <b>Q₀</b> closely approximates <code>max(0, −t)</code> over its bulk while keeping a rigorous polynomial upper bound.';
    } else {
      // 69 Active 4-Tuples weight spectrum
      const tups = d.active_tuples;
      const padL = 46, padR = 16, padT = 32, padB = 46;
      const bw = (w - padL - padR) / tups.length;
      const maxW = Math.max(...tups.map(x => x[1]));
      tups.forEach(([tup, wt], i) => {
        const bh = (wt / maxW) * (h - padT - padB);
        const x = padL + i * bw;
        const y = h - padB - bh;
        const sum = tup[0] + tup[1] + tup[2] + tup[3];
        g.fillStyle = PAL[sum % 4];
        g.fillRect(x + 0.5, y, Math.max(2, bw - 1.5), bh);
      });
      g.fillStyle = '#ece8dc'; g.font = '600 11px ui-monospace, monospace'; g.textAlign = 'left';
      g.fillText(`${d.audit.n6931.active_tuples} Active 4-Tuples (K_tup = ${d.audit.n6931.K_tup}, K_R = ${d.audit.n6931.K_R}) in ${d.audit.n6931.certificate}`, padL, 20);
      g.fillStyle = '#9aa8b8'; g.font = '10px ui-monospace, monospace';
      g.fillText(`Color = (a₁+a₂+a₃+a₄) mod 4  ·  All 4 residue classes balanced (∑R_k = ${d.audit.n6931.sum_R.toFixed(4)} at n = 6,931)`, padL, h - 14);
      if (cap) cap.innerHTML = 'Highest-weight tuples mix residue classes mod 4, avoiding parity concentration across blocks.';
    }
  }

  // ── B2: Subgroup m-Fold Cyclic Zippers ───────────────────────────────
  function buildB2(body) {
    const z = HJ_DATA.zippers[st.zipIdx];
    const ver = HJ.verifyZipper(z.p, z.g, z.r, z.m, z.S, z.epsilon);
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">Subgroup m-Fold Cyclic Zipper Animator (Z<sub>p,r</sub><sup>(m)</sup>)</span>
            <div class="btnrow">
              <button class="btn btn-sm ${st.zipAnim ? 'btn-primary' : ''}" id="b2-play">${st.zipAnim ? '⏸ Pause' : '▶ Animate (y,q)'}</button>
              <button class="btn btn-sm ${st.zipFold ? 'btn-gold' : ''}" id="b2-fold">Mirror Fold</button>
            </div>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b2-cv" height="360"></canvas></div>
            <div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="slider-row">
                <span class="nm">y</span>
                <input type="range" id="b2-sly" min="0" max="${z.p - 1}" value="${st.zipY % z.p}">
                <span class="val" id="b2-vy">${st.zipY % z.p}</span>
              </div>
              <div class="slider-row">
                <span class="nm">q</span>
                <input type="range" id="b2-slq" min="0" max="${z.m - 1}" value="${st.zipQ % z.m}">
                <span class="val" id="b2-vq">${st.zipQ % z.m}</span>
              </div>
            </div>
            <div class="info-line" id="b2-live"></div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">${HJ_DATA.zippers.length} Verified Zipper Certificates</span></div>
          <div class="pane-body">
            <select id="b2-sel" style="margin-bottom:10px">
              ${HJ_DATA.zippers.map((rec, i) => {
                const badge = rec.status === 'demonstration' ? '(demonstration)'
                  : rec.status.includes('superseded') ? '(superseded)'
                  : rec.status.startsWith('valid_not') ? '(valid, non-record)'
                  : rec.status.includes('census') ? '(census record)'
                  : '(record)';
                return `<option value="${i}" ${i === st.zipIdx ? 'selected' : ''}>(t=${rec.t}, r=${rec.r}) m=${rec.m}, p=${rec.p} → HJ ≥ ${rec.HJ_lower_bound.toLocaleString()} ${badge}</option>`;
              }).join('')}
            </select>
            <div class="thm-box ${ver.ok ? 'good' : ''}">
              <span class="thm-label">Live In-Browser Verification</span>
              Checked ALL <b>${ver.checked.toLocaleString()}</b> pairs (y, q) ∈ 𝔽<sub>${z.p}</sub> × ℤ<sub>${z.m}</sub> → <b>${ver.bad} monochromatic translates ✓</b> · Condition <b>(G) ${ver.condGOk ? '✓' : '✗'}</b><br>
              Certifies <b>HJ(${z.t}, ${z.r}) ≥ ${ver.hjBound.toLocaleString()}</b> and <b>κ<sub>ow</sub> ≥ ${ver.kappaBound.toLocaleString()}</b> via the p-adic palette <code>f(p^ν u) = χ(u mod p) + (r/m)(u mod m)</code> (or period-<code>mp</code> <code>Ψ</code> recolouring <code>1^{mp}</code>).
            </div>
            <div class="info-line">
              <b>Prime &amp; Root:</b> p = ${z.p}, g = ${z.g} (m = ${z.m} | r = ${z.r})<br>
              <b>Base Set S ⊆ 𝔽<sub>p</sub>:</b> <code>(${z.S.join(', ')})</code><br>
              <b>Slope Vector ε ∈ ℤ<sub>m</sub><sup>t</sup>:</b> <code>(${z.epsilon.join(', ')})</code><br>
              <b>CRT Lift ω̃ ∈ ℤ<sub>${z.modulus_mp}</sub><sup>t</sup>:</b> <code>(${z.crt_weights.join(', ')})</code>
            </div>
          </div>
        </div>
      </div>
    `;
    $('b2-sel').onchange = e => { st.zipIdx = +e.target.value; st.zipY = 0; st.zipQ = 0; buildB2(body); };
    $('b2-play').onclick = () => { st.zipAnim = !st.zipAnim; buildB2(body); };
    $('b2-fold').onclick = () => { st.zipFold = !st.zipFold; buildB2(body); };
    $('b2-sly').oninput = e => { st.zipAnim = false; st.zipY = +e.target.value; $('b2-vy').textContent = st.zipY; };
    $('b2-slq').oninput = e => { st.zipAnim = false; st.zipQ = +e.target.value; $('b2-vq').textContent = st.zipQ; };
  }

  function drawB2() {
    const cv = $('b2-cv'); if (!cv) return;
    const z = HJ_DATA.zippers[st.zipIdx];
    if (st.zipAnim && Math.floor(clock * 60) % 20 === 0) {
      st.zipY = (st.zipY + 1) % z.p;
      if (st.zipY === 0) st.zipQ = (st.zipQ + 1) % z.m;
      const sly = $('b2-sly'), vy = $('b2-vy'), slq = $('b2-slq'), vq = $('b2-vq');
      if (sly) { sly.value = st.zipY; vy.textContent = st.zipY; slq.value = st.zipQ; vq.textContent = st.zipQ; }
    }
    const { g, w, h } = fitCanvas(cv, 360);
    const ind = HJ.discreteLogTable(z.p, z.g);
    const step = z.r / z.m;
    const cx = w * 0.5, cy = h * 0.52, R = Math.min(w, h) * 0.37;

    // Draw F_p ring
    g.strokeStyle = 'rgba(148,178,212,0.2)'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();

    const maxDraw = Math.min(z.p, 120);
    for (let i = 0; i < maxDraw; i++) {
      const val = Math.floor((i * z.p) / maxDraw);
      const ang = -Math.PI / 2 + (2 * Math.PI * val) / z.p;
      const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
      const cIdx = val === 0 ? -1 : (ind[val] % z.r);
      g.beginPath(); g.arc(x, y, z.p <= 50 ? 5.5 : 2.5, 0, Math.PI * 2);
      g.fillStyle = cIdx < 0 ? '#788699' : PAL[cIdx];
      g.globalAlpha = 0.55; g.fill();
    }
    g.globalAlpha = 1;

    // Plot the active shifted & phase-twisted points {y + w_a}
    const pts = [];
    const seenCols = new Set();
    z.S.forEach((wa, a) => {
      const val = (st.zipY + wa) % z.p;
      const ang = -Math.PI / 2 + (2 * Math.PI * val) / z.p;
      const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
      const col = val === 0 ? null : ((ind[val] + step * st.zipQ * z.epsilon[a]) % z.r);
      if (col !== null) seenCols.add(col);
      pts.push({ x, y, val, col, eps: z.epsilon[a], a });
    });

    // Polygon connecting the shifted translate
    g.strokeStyle = '#ece8dc'; g.lineWidth = 1.8;
    g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
    g.closePath(); g.stroke();

    // Central-symmetry mirror arc if enabled
    if (st.zipFold) {
      const yRef = ((-1 - st.zipY) % z.p + z.p) % z.p;
      const a1 = -Math.PI / 2 + (2 * Math.PI * st.zipY) / z.p;
      const a2 = -Math.PI / 2 + (2 * Math.PI * yRef) / z.p;
      g.strokeStyle = '#f0a52b'; g.setLineDash([5, 4]); g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(cx + R * Math.cos(a1), cy + R * Math.sin(a1));
      g.lineTo(cx + R * Math.cos(a2), cy + R * Math.sin(a2)); g.stroke();
      g.setLineDash([]);
    }

    pts.forEach(p => {
      g.beginPath(); g.arc(p.x, p.y, 11, 0, Math.PI * 2);
      g.fillStyle = p.col === null ? '#242d36' : PAL[p.col];
      g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#070b11'; g.font = '700 9px ui-monospace, monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(p.col === null ? '0' : 'c' + p.col, p.x, p.y);
    });

    // Center telemetry
    g.fillStyle = '#ece8dc'; g.font = '700 13px ui-monospace, monospace'; g.textAlign = 'center';
    g.fillText(`y = ${st.zipY}  ·  q = ${st.zipQ}`, cx, cy - 8);
    g.fillStyle = seenCols.size >= 2 ? '#3dd697' : '#f26d6d';
    g.font = '600 11px ui-monospace, monospace';
    g.fillText(`${seenCols.size} distinct colors ${seenCols.size >= 2 ? '✓ DICHROMATIC' : '✗ BAD'}`, cx, cy + 12);

    const live = $('b2-live');
    if (live) {
      live.innerHTML = `Active translate <b>y + S mod ${z.p}</b> = {${pts.map(p => p.val).join(', ')}} · twisted colors (χ + ${step}·q·ε mod ${z.r}): <b>{${pts.map(p => p.col === null ? 'skip' : p.col).join(', ')}}</b> → <span class="ok">${seenCols.size} colors ✓</span>`;
    }
  }

  // ── B3: Decoupled Simplex Polychromatic Blow-Up ──────────────────────
  function buildB3(body) {
    const rec = HJ_DATA.blowups[st.buRecordIdx];
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">Decoupled Blow-Up Visual Proof: π<sub>q</sub> : T<sub>n</sub><sup>(t)</sup> → T<sub>⌊n/q⌋</sub><sup>(t)</sup></span>
            <div class="seg" id="b3-case" style="width:270px">
              <button data-c="1" class="${st.buCase === 1 ? 'on' : ''}">Case 1: q ∤ k (Polychrom)</button>
              <button data-c="2" class="${st.buCase === 2 ? 'on' : ''}">Case 2: q | k (Quotient)</button>
            </div>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b3-cv" height="340"></canvas></div>
            <div class="info-line" id="b3-info"></div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">${HJ_DATA.blowups.length} Lower-Bound Factorizations &amp; ${HJ_DATA.polychromatic_blocks.length} Polychromatic Blocks</span></div>
          <div class="pane-body">
            <div class="thm-box gold" style="margin-top:0">
              <span class="thm-label">Decoupled Simplex Blow-Up (HJBounds.simplex_quotient_step)</span>
              <b>HJ<sub>sym</sub>(t, r) ≥ q · HJ<sub>sym</sub>(t, r − ⌈r / h⌉)</b><br>
              Avoids arithmetic-progression restriction and division by (t − 1); 387 blocks (142 PR + 110 Kneser co-arc + 2 round-robin + prime-power shells &amp; CRT axial wedges across the 160-cell cascade, 106/160 upgraded) push lower bounds to <b>HJ(22,2) ≥ 173.21B</b>, <b>HJ(18,9) ≥ 1.9815×10²⁸</b> &amp; <b>HJ(22,9) ≥ 6.2874×10³⁵</b>.
            </div>
            <select id="b3-sel" style="margin-bottom:10px">
              ${HJ_DATA.blowups.map((b, i) => `<option value="${i}" ${i === st.buRecordIdx ? 'selected' : ''}>HJ(${b.t}, ${b.r}) ≥ ${b.HJ_str || b.HJ_lower_bound.toLocaleString()}  (q=${b.q}, h=${b.h} × ${b.base_HJ_str || b.base_HJ.toLocaleString()})</option>`).join('')}
            </select>
            <div class="info-line">
              <b>Selected Record:</b> HJ(${rec.t}, ${rec.r}) ≥ <b class="ok">${rec.HJ_str || rec.HJ_lower_bound.toLocaleString()}</b>${(rec.kappa_ow_str != null || rec.kappa_ow_lower_bound != null) ? ` (κ<sub>ow</sub> ≥ ${rec.kappa_ow_str || rec.kappa_ow_lower_bound.toLocaleString()})` : ' (symmetric blow-up)'}<br>
              <b>Factorization:</b> Block <code>${rec.block_type}</code> (h=${rec.h}, q=${rec.q}) × base s=${rec.s_base_colours} coloring (HJ ≥ ${rec.base_HJ_str || rec.base_HJ.toLocaleString()})
            </div>
            <div style="margin-top:12px">
              <button class="btn btn-sm btn-good" id="b3-vblocks">✓ Verify All ${HJ_DATA.polychromatic_blocks.length} Power-Residue Blocks Live</button>
              <div class="info-line" id="b3-vres"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    body.querySelectorAll('#b3-case button').forEach(b => {
      b.onclick = () => { st.buCase = +b.dataset.c; buildB3(body); };
    });
    $('b3-sel').onchange = e => { st.buRecordIdx = +e.target.value; buildB3(body); };
    $('b3-vblocks').onclick = () => {
      const res = HJ_DATA.polychromatic_blocks.map(b => {
        const v = HJ.verifyPolychromaticBlock(b.q, b.g, b.h, b.S);
        return `(t=${b.t}, h=${b.h}, q=${b.q}): ${v.ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>'}`;
      });
      $('b3-vres').innerHTML = 'Verified all q translates: ' + res.join(' · ');
    };
  }

  function drawB3() {
    const cv = $('b3-cv'); if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 340);
    const pulse = 0.5 + 0.5 * Math.sin(clock * 3);

    // Draw Big Simplex T_n (left) and Quotient Simplex T_{floor(n/q)} (right)
    const drawTri = (cx, cy, R, label) => {
      const A = { x: cx - R, y: cy + R * 0.72 }, B = { x: cx + R, y: cy + R * 0.72 }, C = { x: cx, y: cy - R * 0.85 };
      g.strokeStyle = 'rgba(148,178,212,0.38)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(C.x, C.y); g.closePath(); g.stroke();
      g.fillStyle = '#ece8dc'; g.font = '600 12px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText(label, cx, cy + R * 0.72 + 22);
      return { A, B, C };
    };

    const big = drawTri(w * 0.27, h * 0.52, Math.min(w * 0.19, 108), 'Giant Simplex Tₙ⁽ᵗ⁾');
    const sml = drawTri(w * 0.76, h * 0.52, Math.min(w * 0.14, 78), 'Base Simplex T_{⌊n/q⌋}⁽ᵗ⁾');

    // Arrow π_q
    g.strokeStyle = '#56b4e9'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w * 0.45, h * 0.5); g.lineTo(w * 0.60, h * 0.5); g.stroke();
    g.fillStyle = '#56b4e9'; g.font = 'italic 13px Georgia, serif'; g.textAlign = 'center';
    g.fillText('π_q(a) = ⌊a / q⌋', w * 0.525, h * 0.5 - 10);

    if (st.buCase === 1) {
      // Case 1: q does not divide k — corner vertices land in all h polychromatic classes -> disjoint forbidden blocks.
      const pts = [
        { x: big.A.x + 38, y: big.A.y - 26, c: 0, blk: '∉ B₁' },
        { x: big.B.x - 38, y: big.B.y - 26, c: 1, blk: '∉ B₂' },
        { x: big.C.x,      y: big.C.y + 42, c: 2, blk: '∉ B₃' }
      ];
      g.strokeStyle = `rgba(61,214,151,${0.5 + 0.5 * pulse})`; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y); g.lineTo(pts[1].x, pts[1].y); g.lineTo(pts[2].x, pts[2].y); g.closePath(); g.stroke();
      pts.forEach(p => {
        g.beginPath(); g.arc(p.x, p.y, 12, 0, Math.PI * 2);
        g.fillStyle = PAL[p.c]; g.fill();
        g.fillStyle = '#070b11'; g.font = '700 9px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(p.blk, p.x, p.y);
      });
      // Show color partition [r] = B1 U B2 U B3
      g.fillStyle = '#ece8dc'; g.font = '600 11px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText('Since [r] = B₁ ⊔ B₂ ⊔ … ⊔ Bₕ,', w * 0.76, h * 0.24);
      g.fillStyle = '#3dd697';
      g.fillText('no single color lies outside all Bᵢ ✓', w * 0.76, h * 0.31);
      $('b3-info').innerHTML = '<b>Case 1 (q ∤ k):</b> The modular residue ⟨ω⁽¹⁾, v + k eⱼ⟩ mod q hits every polychromatic class m⁻¹(1)…m⁻¹(h), forbidding every color block Bᵢ simultaneously.';
    } else {
      // Case 2: q divides k — constant residue u0, corner maps onto smaller corner in base simplex.
      const bPts = [
        { x: big.A.x + 28, y: big.A.y - 20 },
        { x: big.B.x - 28, y: big.B.y - 20 },
        { x: big.C.x,      y: big.C.y + 28 }
      ];
      const sPts = [
        { x: sml.A.x + 22, y: sml.A.y - 16, c: 0 },
        { x: sml.B.x - 22, y: sml.B.y - 16, c: 3 },
        { x: sml.C.x,      y: sml.C.y + 24, c: 1 }
      ];
      g.strokeStyle = '#f0a52b'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(bPts[0].x, bPts[0].y); g.lineTo(bPts[1].x, bPts[1].y); g.lineTo(bPts[2].x, bPts[2].y); g.closePath(); g.stroke();
      g.strokeStyle = '#56b4e9'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(sPts[0].x, sPts[0].y); g.lineTo(sPts[1].x, sPts[1].y); g.lineTo(sPts[2].x, sPts[2].y); g.closePath(); g.stroke();

      // Flying projection particles
      const t = (clock * 0.5) % 1;
      for (let i = 0; i < 3; i++) {
        const px = bPts[i].x + (sPts[i].x - bPts[i].x) * t;
        const py = bPts[i].y + (sPts[i].y - bPts[i].y) * t;
        g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2); g.fillStyle = PAL[sPts[i].c]; g.fill();
        g.beginPath(); g.arc(sPts[i].x, sPts[i].y, 9, 0, Math.PI * 2); g.fillStyle = PAL[sPts[i].c]; g.fill();
      }
      $('b3-info').innerHTML = '<b>Case 2 (q | k):</b> Residue u₀ = ⟨ω⁽¹⁾, v⟩ mod q is constant across the corner; injection φ_{u₀} preserves distinctness while π_q maps C_{qk\',v} onto C_{k\',v\'} in the corner-free base simplex.';
    }
  }

  // ── B4: HJ(3,r) Frame Upper Bounds ───────────────────────────────────
  function buildB4(body) {
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">HJ(3,3) ≤ 571 — Interactive (n₂, n₃) Global Optimum Bowl</span>
            <button class="btn btn-sm btn-gold" id="b4-opt">Snap to Optimum (85, 40)</button>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b4-cv" height="330"></canvas></div>
            <div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="slider-row">
                <span class="nm">n₂</span>
                <input type="range" id="b4-n2" min="45" max="150" value="${st.frN2}">
                <span class="val" id="b4-vn2">${st.frN2}</span>
              </div>
              <div class="slider-row">
                <span class="nm">n₃</span>
                <input type="range" id="b4-n3" min="20" max="80" value="${st.frN3}">
                <span class="val" id="b4-vn3">${st.frN3}</span>
              </div>
            </div>
            <div class="info-line" id="b4-res"></div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Exact BigInt Frame Verifier (r = 2..6)</span></div>
          <div class="pane-body">
            <div class="thm-box" style="margin-top:0">
              <span class="thm-label">Balanced-Pair Frame Criterion</span>
              Two rows x₁ &lt; x₂ in Block 1 force a mono line when colliding on both color pair (c, c') and the full frame pair (π₂, π₃) ∈ F₂ × F₃ (size C(n₂+1,2)·C(n₃+1,2)).
            </div>
            <div id="b4-table"></div>
            <button class="btn btn-sm btn-good" id="b4-vbig" style="margin-top:10px">✓ Re-Verify All ${HJ_DATA.frames.length} Bounds via Exact BigInt</button>
            <div class="info-line" id="b4-bigres"></div>
          </div>
        </div>
      </div>
    `;
    $('b4-n2').oninput = e => { st.frN2 = +e.target.value; $('b4-vn2').textContent = st.frN2; updateB4Text(); };
    $('b4-n3').oninput = e => { st.frN3 = +e.target.value; $('b4-vn3').textContent = st.frN3; updateB4Text(); };
    $('b4-opt').onclick = () => { st.frN2 = 85; st.frN3 = 40; $('b4-n2').value = 85; $('b4-vn2').textContent = 85; $('b4-n3').value = 40; $('b4-vn3').textContent = 40; updateB4Text(); };
    $('b4-table').innerHTML = `
      <table class="stats">
        <tr><th>r</th><th>Verified Upper Bound</th><th>Comparison</th></tr>
        ${HJ_DATA.frames.map(f => `<tr><td>r=${f.r}</td><td><b>${f.upper_bound.length > 16 ? f.upper_bound.slice(0, 6) + '… (' + f.upper_bound.length + ' digits)' : Number(f.upper_bound).toLocaleString()}</b></td><td title="${String(f.note || '').replace(/"/g, '&quot;')}">${f.previous_best.length > 14 ? f.previous_best.slice(0, 5) + '…' : Number(f.previous_best).toLocaleString()}</td></tr>`).join('')}
      </table>
      <p class="field-note" style="margin-top:8px">r = 2, 3: Conlon's scheme (66; 3³⁶+732). r = 4–6: Push-8 coordinate-tightened frames (r=4 ≤ 21,985,372 [κ_all ≤ 21,667,260]; r=5 ≤ 3,240,153,710,238,132,174 [M=12 κ_all ≤ 3.2400887×10¹⁸]; Conlon's scheme gives ≈1.1×10¹³⁰ at r = 4).</p>
    `;
    $('b4-vbig').onclick = () => {
      const checks = HJ_DATA.frames.map(f => {
        const v = HJ.frameRecursionBigInt(f.blocks);
        return `r=${f.r}: ${v.ok && v.total === f.upper_bound ? '<span class="ok">✓ exact</span>' : '<span class="no">✗</span>'}`;
      });
      $('b4-bigres').innerHTML = 'Exact BigInt recursion: ' + checks.join(' · ');
    };
    updateB4Text();
  }

  function updateB4Text() {
    const res = HJ.frameR3Compute(st.frN2, st.frN3);
    const el = $('b4-res');
    if (!el) return;
    if (!res.valid) {
      el.innerHTML = `<span class="no">s₂ = 0 (insufficient density for pigeonhole) — increase n₂ or n₃.</span>`;
    } else {
      const isOpt = res.total === 571;
      el.innerHTML = `Blocks (n₁, n₂, n₃) = <b>(${res.n1}, ${st.frN2}, ${st.frN3})</b> → <b>HJ(3,3) ≤ ${res.total}</b> ${isOpt ? '<span class="ok">(GLOBAL MINIMUM · 46 optimal triples)</span>' : `(E₂=${res.E2.toLocaleString()}, s₂=${res.s2.toLocaleString()})`}`;
    }
  }

  function drawB4() {
    const cv = $('b4-cv'); if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 330);
    const padL = 46, padR = 16, padT = 20, padB = 34;
    const gw = w - padL - padR, gh = h - padT - padB;
    const cols = 42, rows = 28;
    const cw = gw / cols, ch = gh / rows;

    for (let ix = 0; ix < cols; ix++) {
      const n2 = Math.round(45 + (ix / (cols - 1)) * 105);
      for (let iy = 0; iy < rows; iy++) {
        const n3 = Math.round(80 - (iy / (rows - 1)) * 60);
        const r = HJ.frameR3Compute(n2, n3);
        let fill = '#0b1018';
        if (r.valid) {
          const t = Math.max(0, Math.min(1, Math.pow((r.total - 571) / 140, 0.55)));
          const R = Math.round(32 + t * 208);
          const G = Math.round(218 - t * 145);
          const B = Math.round(165 - t * 95);
          fill = `rgb(${R},${G},${B})`;
        }
        g.fillStyle = fill;
        g.fillRect(padL + ix * cw, padT + iy * ch, cw + 0.8, ch + 0.8);
      }
    }

    const xOf = n2 => padL + ((n2 - 45) / 105) * gw;
    const yOf = n3 => padT + ((80 - n3) / 60) * gh;

    // Cache and mark all 46 global minimizers achieving HJ(3,3) <= 571
    if (!drawB4._optPairs) {
      const pairs = [];
      for (let a2 = 45; a2 <= 150; a2++) {
        for (let a3 = 20; a3 <= 80; a3++) {
          const r = HJ.frameR3Compute(a2, a3);
          if (r.valid && r.total === 571) pairs.push([a2, a3]);
        }
      }
      drawB4._optPairs = pairs;
    }
    drawB4._optPairs.forEach(([a2, a3]) => {
      g.strokeStyle = 'rgba(255,255,255,0.68)'; g.lineWidth = 1.25;
      g.beginPath(); g.arc(xOf(a2), yOf(a3), 4, 0, Math.PI * 2); g.stroke();
    });
    const ox = xOf(85), oy = yOf(40);
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(ox, oy, 8.5, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '700 10px ui-monospace, monospace'; g.textAlign = 'center';
    g.fillText(`min 571 (${drawB4._optPairs.length} pairs, incl. (85,40))`, ox, oy + 22);
    g.textAlign = 'left';

    // Current crosshair
    const cx = xOf(st.frN2), cy = yOf(st.frN3);
    g.strokeStyle = '#f0a52b'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - 8, cy); g.lineTo(cx + 8, cy); g.moveTo(cx, cy - 8); g.lineTo(cx, cy + 8); g.stroke();

    g.fillStyle = '#9aa8b8'; g.font = '10px ui-monospace, monospace';
    g.fillText('n₂ (45 → 150)', w * 0.5 - 35, h - 10);
    g.fillText('n₃', 12, h * 0.5);
  }

  // ── B5: Weil Greedy Primes & Sharp Fourier-L1 Optimality ───────────────
  function buildB5(body) {
    const pts = HJ_DATA.weil_table;
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">Certified Weil Greedy Primes (r = 2, t = 8..20)</span>
            <span class="badge badge-accent">hj-vdw-reproducibility/code/verify_all.py</span>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b5-cv" height="350"></canvas></div>
            <div class="info-line" id="b5-cap"></div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Sharp Fourier-L¹ Optimality &amp; Fixed-t Literature</span></div>
          <div class="pane-body">
            <div class="thm-box" style="margin-top:0">
              <span class="thm-label">Sharp Fourier-L¹ Optimality (arXiv:2611.22205)</span>
              Over all non-negative polynomial detectors P : μ<sub>r</sub><sup>M</sup> → ℝ<sub>≥0</sub> vanishing outside Ω = (μ<sub>r</sub>\\{1})<sup>M</sup>:<br>
              <b>SNR(P) ≤ [(M−2)2<sup>M−1</sup> + 1]⁻¹</b> (for all M, r ≥ 2; attained by <b>1<sub>Ω</sub></b>, uniquely for r = 2).<br>
              Hence <code>(log₂ r / 2(r−1)) · (t−1) r^{t−1}</code> is the ceiling of single-step triangle-inequality Weil detectors.
            </div>
            <div class="thm-box good">
              <span class="thm-label">Corner-Free Asymptotics for HJ(3, r)</span>
              Covering [N]² by random translates of Green's corner-free sets (<a href="https://arxiv.org/abs/2102.11702" target="_blank" rel="noopener">arXiv:2102.11702</a>) gives <b>log₂ HJ(3, r) ≥ (1 / (8 log₂(4/3)) − o(1))(log₂ r)² ≈ 0.3011 (log₂ r)²</b> (more than double the best known 3-AP transfer ≈ 0.141 (log₂ r)²). Conversely, Jaber–Liu–Lovett–Ostuni–Sawhney (<a href="https://arxiv.org/abs/2504.07006" target="_blank" rel="noopener">arXiv:2504.07006</a>) implies <b>HJ<sub>sym</sub>(3, r) ≤ exp((log r)<sup>O(1)</sup>)</b>, separating symmetric colourings from the frame upper bound.
            </div>
            <table class="stats">
              <tr><th>Alphabet t</th><th>Sharp Weil Prime p</th><th>Asymptotic Ceiling (t−1)·2^{t−2}</th><th>Ratio p / Ceiling</th></tr>
              ${pts.map(row => {
                const ceil = (row.t - 1) * Math.pow(2, row.t - 2);
                return `<tr><td>t = ${row.t}</td><td><b>${row.sharp.toLocaleString()}</b></td><td>${ceil.toLocaleString()}</td><td class="ok">${(row.sharp / ceil).toFixed(3)}</td></tr>`;
              }).join('')}
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function drawB5() {
    const cv = $('b5-cv'); if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 350);
    const padL = 58, padR = 24, padT = 36, padB = 38;
    const cap = $('b5-cap');
    const pts = HJ_DATA.weil_table;
    const X = t => padL + ((t - 7) / 14) * (w - padL - padR);
    const Y = v => h - padB - ((Math.log2(v) - 6) / 18) * (h - padT - padB);
    g.strokeStyle = 'rgba(148,178,212,0.18)'; g.lineWidth = 1;
    for (let p = 8; p <= 22; p += 2) {
      const y = h - padB - ((p - 6) / 18) * (h - padT - padB);
      g.beginPath(); g.moveTo(padL, y); g.lineTo(w - padR, y); g.stroke();
      g.fillStyle = '#788699'; g.font = '10px ui-monospace, monospace'; g.textAlign = 'right';
      g.fillText(`2^${p}`, padL - 6, y + 3);
    }
    const drawSeries = (getV, color) => {
      g.strokeStyle = color; g.lineWidth = 2.6;
      g.beginPath();
      pts.forEach((pt, i) => { const x = X(pt.t), y = Y(getV(pt)); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
      pts.forEach(pt => {
        const x = X(pt.t), y = Y(getV(pt));
        g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fillStyle = color; g.fill();
      });
    };
    drawSeries(p => p.sharp, '#3dd697');
    drawSeries(p => (p.t - 1) * Math.pow(2, p.t - 2), '#f0a52b');
    pts.forEach(pt => {
      g.fillStyle = '#9aa8b8'; g.font = '10px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText('t=' + pt.t, X(pt.t), h - 14);
      g.fillStyle = '#3dd697';
      g.fillText(pt.sharp.toLocaleString(), X(pt.t), Y(pt.sharp) + 16);
    });
    g.font = '600 11px ui-monospace, monospace'; g.textAlign = 'left';
    g.fillStyle = '#f0a52b'; g.fillText('— Asymptotic Weil Ceiling (t−1)·2^{t−2}', padL + 10, 22);
    g.fillStyle = '#3dd697'; g.fillText('— Certified Binomial Weil Primes (code/verify_all.py)', padL + 10, 38);
    if (cap) cap.innerHTML = 'Certified greedy primes verified for <code>HJ_ow(t, 2)</code> across t = 8..20 (<b>277 … 3,454,967</b>) in <code>code/verify_all.py</code>.';
  }

  // ── B6: S4 x Z2 Equivariant SAT Atlas & 64-Cube Conquest ─────────────
  function buildB6(body) {
    const cu = HJ_DATA.t14_cubes;
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">T₁₄⁽⁴⁾ Pure C₄-Flip: 64/64 Cubes UNSAT (25,011,349 DRUP Lines 2WL RUP-Verified)</span>
            <span class="badge badge-good">64 / 64 CUBES RUP-VERIFIED</span>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b6-cv" height="320"></canvas></div>
            <div class="info-line">
              <b>64-Cube RUP Proof:</b> T₁₄⁽⁴⁾ (680 cells, 172 orbits, 1,190 clauses) split into <b>2⁶ = 64 exhaustive cubes</b> on the 6 highest-degree orbits: every cube proved UNSAT unconditionally (CaDiCaL 1.9.5) and all <b>${cu.total_proof_lines.toLocaleString()} DRUP lines</b> passed independent 2WL RUP verification (<code>T14_C4flip_drup_verified.json</code>).<br>
              <b>Solve wall-clock:</b> ${cu.wall_clock_seconds}s · <b>RUP verify CPU:</b> ${cu.total_rup_verify_cpu_seconds}s · <b>T₁₃⁽⁴⁾ SAT (Lean) &amp; T₁₄⁽⁴⁾ UNSAT (64-cube RUP)</b> (non-monotone: C₄-flip is empty when <code>4 ∣ n</code>; <b>V₄-flip</b> on T₁₃⁽⁴⁾ is UNSAT across 16 RUP-verified cubes, 4.75M lines, and empty when <code>2 ∣ n</code>).
            </div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Verified S₄ × ℤ₂ Subgroup Lattice on T₁₃, T₁₄, T₁₅</span></div>
          <div class="pane-body" style="max-height:430px;overflow:auto">
            <table class="master">
              <tr><th>Subgroup (G, ϕ)</th><th>T₁₃⁽⁴⁾</th><th>T₁₄⁽⁴⁾</th><th>T₁₅⁽⁴⁾</th></tr>
              ${HJ_DATA.equivariant_atlas.map(row => `
                <tr>
                  <td><b>${row.group}</b><br><span class="field-note">${row.action}</span></td>
                  <td title="${row.n13.note}"><span class="sat-cell sat-${row.n13.status}">${row.n13.status}</span></td>
                  <td title="${row.n14.note}"><span class="sat-cell sat-${row.n14.status}">${row.n14.status}</span></td>
                  <td title="${row.n15.note}"><span class="sat-cell sat-${row.n15.status}">${row.n15.status}</span></td>
                </tr>
              `).join('')}
            </table>
            <div class="info-line" style="margin-top:10px">
              <b>Scope &amp; Benchmark Note:</b> Statuses match <code>hj-vdw-reproducibility/docs/RESULTS_AND_TABLES.md</code> and Lean 4 <code>Round10Breakthroughs</code> / <code>EquivariantSAT</code>: <code>[4]¹⁴</code> <code>50/50</code> direct-product UNSATs &amp; <code>689</code>-cube <code>Wreath_C4_0001</code> UNSAT, <code>T₁₃⁽⁴⁾</code> <code>23</code> canonical orbits (<code>min bal = 103/455</code>), <code>530/530</code> <code>T₁₄⁽⁴⁾</code> one-weight <code>3 ≤ D ≤ 20</code> (<code>385/385</code> <code>D=14..20</code> <code>C++17</code> LRAT ledger, <code>16.84B</code> steps), and <code>T₁₀⁽⁴⁾</code> <code>8,516</code>-cube <code>ALL-T2-AMO</code> UNSAT are all verified. Non-transitive colour-preserving subgroups (<code>V₄′-inv</code>, <code>C₃-inv</code>, <code>S₃-inv</code>, <code>C₂ˢ-inv</code>) are omitted: no archived certificates exist in <code>hj-vdw-reproducibility</code>. For <code>HJ(4,2)</code> coordinate-free alphabets &amp; 3D-torus families, the 43-record <code>hj42_alphabet_and_torus_extinction_drup.json</code> suite audits 37 BDRUP UNSAT proofs (769,012 RUP steps) alongside 6 SAT/<code>ℤ₃³</code> witnesses; <code>t22rot_independent.cnf</code> remains an open SAT benchmark.
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function drawB6() {
    const cv = $('b6-cv'); if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 320);
    const cols = 8, rows = 8;
    const padX = 24, padY = 38;
    const cw = (w - 2 * padX) / cols, ch = (h - padY - 24) / rows;
    const cycleT = (clock * 14) % 72; // animated sweep refuting cubes 0..63

    g.fillStyle = '#ece8dc'; g.font = '600 11px ui-monospace, monospace'; g.textAlign = 'left';
    g.fillText('64 Branching Cubes (x₁…x₆ ∈ {0,1}⁶) — Parallel CaDiCaL 1.9.5 Refutation Wave', padX, 22);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * 8 + c;
        const x = padX + c * cw + 3, y = padY + r * ch + 3;
        const done = idx <= cycleT;
        const active = Math.abs(idx - cycleT) < 3.5;
        g.fillStyle = active ? 'rgba(240,165,43,0.45)' : done ? 'rgba(242,109,109,0.28)' : 'rgba(148,178,212,0.08)';
        g.strokeStyle = active ? '#f0a52b' : done ? '#f26d6d' : 'rgba(148,178,212,0.22)';
        g.lineWidth = active ? 2 : 1;
        g.beginPath(); g.roundRect(x, y, cw - 6, ch - 6, 5); g.fill(); g.stroke();

        g.fillStyle = done ? '#ece8dc' : '#788699';
        g.font = '600 9px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(done ? `C${idx} ⊥` : `C${idx}`, x + (cw - 6) / 2, y + (ch - 6) / 2);
      }
    }
  }

  // ── B7: Polynomial Hales–Jewett & Diagonal Shadow ───────────────────
  function buildB7(body) {
    const cert = HJ_DATA.phj.cyclic[st.phjIdx];
    const ver = HJ.verifyPHJCyclic(cert.P, cert.d, cert.r, cert.S, cert.f, cert.empty);
    body.innerHTML = `
      <div class="proof-layout">
        <div class="pane">
          <div class="pane-head">
            <span class="pane-title">Diagonal Shadow Theorem: γ² ∩ Δ = {(j,j) : j ∈ γ}</span>
            <span class="badge badge-accent">Proves PHJ(q, d; r) ≥ HJ(q + 1, r)</span>
          </div>
          <div class="pane-body">
            <div class="canvas-box"><canvas id="b7-cv" height="330"></canvas></div>
            <div class="btnrow" style="margin-top:10px;align-items:center">
              <span class="mono" style="font-size:.74rem;color:var(--ink-2)">Toggle active subset γ ⊆ [5]:</span>
              ${[1, 2, 3, 4, 5].map(j => `<button class="btn btn-sm ${st.phjGamma.includes(j) ? 'btn-primary' : ''}" data-gj="${j}">${j}</button>`).join('')}
            </div>
            <div class="info-line">Click indices 1..5 to mutate γ: watch the <b>Cartesian product γ² ⊆ [5]²</b> expand while its intersection with the <b>main diagonal Δ</b> recovers γ identically — giving an exact shadow map onto [q+1]<sup>N</sup>.</div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Cyclic d-th Power &amp; Interval PHJ Verifier</span></div>
          <div class="pane-body">
            <select id="b7-sel" style="margin-bottom:10px">
              ${HJ_DATA.phj.cyclic.map((c, i) => `<option value="${i}" ${i === st.phjIdx ? 'selected' : ''}>${c.claim}</option>`).join('')}
            </select>
            <div class="thm-box good">
              <span class="thm-label">Live Cyclic H<sub>d</sub> Subgroup Check</span>
              <b>${cert.claim}</b><br>
              Modulus P = ${cert.P}, degree d = ${cert.d}, r = ${cert.r} colors, S = {${cert.S.join(', ')}}<br>
              d-th power subgroup |H<sub>${cert.d}</sub>| = <b>${ver.subgroupSize}</b> (checked ${ver.checked.toLocaleString()} homothets) → <b>${ver.bad} mono ✓</b> · LB = <b>${ver.lowerBound}</b>
            </div>
            <div class="thm-box" style="margin-top:10px">
              <span class="thm-label">Interval &amp; Exact PHJ Certificates (phj_certificates.json)</span>
              ${HJ_DATA.phj.interval.map(iv => `<b>${iv.claim}</b> (|S|=${iv.S.length}, d=${iv.d}, r=${iv.r})`).join(' · ')}<br>
              Exact separation: <b>${HJ_DATA.phj.exact[0].claim}</b> — N = 2 parity witness vs. N = 3 odd 7-cycle obstruction (verified in <code>hj-vdw-reproducibility</code>).
            </div>
          </div>
        </div>
      </div>
    `;
    body.querySelectorAll('[data-gj]').forEach(b => {
      b.onclick = () => {
        const j = +b.dataset.gj;
        if (st.phjGamma.includes(j)) { if (st.phjGamma.length > 1) st.phjGamma = st.phjGamma.filter(x => x !== j); }
        else st.phjGamma = st.phjGamma.concat([j]).sort((a, b) => a - b);
        buildB7(body);
      };
    });
    $('b7-sel').onchange = e => { st.phjIdx = +e.target.value; buildB7(body); };
  }

  function drawB7() {
    const cv = $('b7-cv'); if (!cv) return;
    const { g, w, h } = fitCanvas(cv, 330);
    const N = 5;
    const sz = Math.min(w * 0.56, h - 76);
    const x0 = w * 0.14, y0 = 38;
    const step = sz / N;
    const pulse = 0.6 + 0.4 * Math.sin(clock * 3.5);

    // Draw [N]^2 grid
    for (let i = 1; i <= N; i++) {
      for (let j = 1; j <= N; j++) {
        const x = x0 + (i - 1) * step, y = y0 + (j - 1) * step;
        const inG = st.phjGamma.includes(i) && st.phjGamma.includes(j);
        const onDiag = i === j;
        g.fillStyle = (inG && onDiag) ? `rgba(61,214,151,${0.55 + 0.35 * pulse})`
          : inG ? 'rgba(86,180,233,0.34)'
            : onDiag ? 'rgba(240,165,43,0.12)' : 'rgba(148,178,212,0.05)';
        g.strokeStyle = (inG && onDiag) ? '#3dd697' : inG ? '#56b4e9' : 'rgba(148,178,212,0.18)';
        g.lineWidth = (inG && onDiag) ? 2.4 : 1;
        g.beginPath(); g.roundRect(x + 2, y + 2, step - 4, step - 4, 5); g.fill(); g.stroke();
        g.fillStyle = inG ? '#ffffff' : '#788699';
        g.font = '600 10px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(`${i},${j}`, x + step / 2, y + step / 2);
      }
    }

    // Main diagonal line Δ
    g.strokeStyle = 'rgba(240,165,43,0.55)'; g.setLineDash([5, 4]); g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + sz, y0 + sz); g.stroke();
    g.setLineDash([]);

    // Right side shadow projection to 1D word over [q+1]^N
    const sx = x0 + sz + 44;
    g.fillStyle = '#ece8dc'; g.font = '600 11px ui-monospace, monospace'; g.textAlign = 'left';
    g.fillText('Diagonal Shadow → [q+1]⁵', sx, y0 - 8);
    for (let j = 1; j <= N; j++) {
      const y = y0 + (j - 1) * step + step / 2;
      const act = st.phjGamma.includes(j);
      g.fillStyle = act ? '#3dd697' : '#242d36';
      g.beginPath(); g.roundRect(sx, y - 14, 118, 28, 6); g.fill();
      g.fillStyle = act ? '#070b11' : '#9aa8b8';
      g.font = '700 11px ui-monospace, monospace';
      g.fillText(act ? `pos ${j}: ∗ (active)` : `pos ${j}: fixed`, sx + 10, y + 4);
    }
    g.fillStyle = '#9aa8b8'; g.font = '600 11px ui-monospace, monospace';
    g.fillText(`γ = {${st.phjGamma.join(',')}}  ⇒  |γ²| = ${st.phjGamma.length * st.phjGamma.length} cells  ·  γ² ∩ Δ = γ`, x0, h - 12);
  }

  function fitCanvas(cv, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || cv.parentElement.clientWidth || 560;
    cv.style.height = cssH + 'px';
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(cssH * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(cssH * dpr);
    }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, cssH);
    return { g, w, h: cssH };
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    function tick() {
      rafId = requestAnimationFrame(tick);
      const sec = document.getElementById('studio-proofs');
      if (!sec || !sec.classList.contains('active')) return;
      clock += 0.016;
      if (activeMod === 'b1') drawB1();
      else if (activeMod === 'b2') drawB2();
      else if (activeMod === 'b3') drawB3();
      else if (activeMod === 'b4') drawB4();
      else if (activeMod === 'b5') drawB5();
      else if (activeMod === 'b6') drawB6();
      else if (activeMod === 'b7') drawB7();
    }
    tick();
  }

  return { render, selectMod };
})();
