/* =====================================================================
   Studio 6 — Bounds Table, Open Problems & Verification Vault
   • Searchable & filterable Master Bounds Table (HJ(t,r) & κ_ow)
   • Related Ramsey Tables (vdW, Schur, Ramsey, Variants)
   • Open Problems & Conjectures
   • Python / Lean 4.35.0 / BibTeX Citation Vault + GitHub Issues Link
   ===================================================================== */
'use strict';

window.StudioRecords = (() => {
  let rootEl = null;
  let filterTag = 'all';
  let searchQ = '';

  function $(id) { return rootEl ? rootEl.querySelector('#' + id) : null; }

  const BIBTEX = `@misc{Mouhib2026UpperBounds,
  author       = {Younes Mouhib},
  title        = {Upper bounds and bracket ceilings for {H}ales--{J}ewett numbers: $\\mathrm{HJ}(4,2)\\le 134$, $\\mathrm{HJ}_{\\mathrm{sym}}(4,2)\\le 48$, and $\\mathrm{HJ}(3,r)<r^{2^r}$},
  year         = {2026},
  eprint       = {2612.00469},
  archivePrefix= {arXiv},
  primaryClass = {math.CO}
}
@misc{Mouhib2026Bounds,
  author       = {Younes Mouhib},
  title        = {More Lower Bounds for Hales--Jewett and Van der Waerden Numbers},
  year         = {2026},
  eprint       = {2611.22205},
  archivePrefix= {arXiv},
  primaryClass = {math.CO}
}
@misc{MouhibHalbeisen2026,
  author       = {Younes Mouhib and Lorenz Halbeisen},
  title        = {Lower Bounds for the Hales--Jewett Numbers via Symmetric and One-Weight Colorings},
  year         = {2026},
  eprint       = {2606.22155},
  archivePrefix= {arXiv},
  primaryClass = {math.CO}
}
@software{Mouhib2026HJExplorer,
  author       = {Younes Mouhib},
  title        = {The Hales-Jewett Explorer: Interactive Polymath-Style Studio \& Certification Platform},
  year         = {2026},
  doi          = {10.5281/zenodo.24861932},
  url          = {https://doi.org/10.5281/zenodo.24861932}
}`;

  function render(root) {
    rootEl = root;
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Bounds Catalog &amp; Verification Index</span>
          <h1>Master Bounds Matrix, Open Problems &amp; Verification Vault</h1>
          <p>Lower bounds, upper bounds, bracket ceilings, and related Ramsey thresholds with primary literature citations, reproducible certificates, and Lean 4 modules — click any row to jump to its studio.</p>
        </div>
        <div class="btnrow">
          <a class="btn btn-sm btn-primary" href="datasets.html">Full dataset &amp; certificates</a>
          <button class="btn btn-sm" id="rv-copy-bib">📋 Copy BibTeX</button>
          <a class="btn btn-sm" href="https://github.com/ysmouhib/hj-vdw-reproducibility" target="_blank" rel="noopener">GitHub Certificates &amp; Lean 4 ↗</a>
        </div>
      </div>

      <!-- Master Bounds Table -->
      <div class="pane" style="margin-bottom:18px">
        <div class="pane-head">
          <span class="pane-title">Master Bounds Table — HJ(t, r) &amp; κ<sub>ow</sub>(t, r)</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:100%">
            <div class="seg" id="rv-filter" style="width:min(360px, 100%);flex-wrap:wrap">
              <button data-f="all" class="on">All (${HJ_DATA.master_hj.length})</button>
              <button data-f="breakthrough">Own results (2026)</button>
              <button data-f="exact">Exact</button>
              <button data-f="record">Records</button>
            </div>
            <input type="search" id="rv-search" placeholder="Filter by t, r, method, zipper…" style="width:min(210px, 100%)">
          </div>
        </div>
        <div class="pane-body" style="padding:0">
          <p class="field-note" style="margin:0;padding:10px 14px;border-bottom:1px solid var(--border);font-size:.78rem;color:var(--ink-2)"><b>Notation:</b> <code>κ<sub>ow</sub>(t, r)</code> (<code>κ<sub>ow</sub><sup>fix</sup></code>) denotes the <em>fixed-weight</em> one-weight bracket ceiling (a single dimension-independent weight vector ω ∈ ℤ<sup>t</sup> and palette χ avoiding all 1 ≤ |γ| ≤ K lines across every dimension n ≥ 1, so <code>κ<sub>ow</sub> ≤ κ<sub>sym</sub> ≤ κ<sub>all</sub></code>; allowing ω to grow with n recovers fixed-dimension <code>HJ<sub>ow</sub> = HJ<sub>sym</sub></code>). Off-diagonal contiguous-line numbers are written <code>HJ<sub>off</sub>(t<sub>1</sub>, …, t<sub>r</sub>)</code> on <code>[max t<sub>i</sub>]<sup>n</sup></code> (r colours, colour i avoiding contiguous t<sub>i</sub>-lines). Van der Waerden numbers are written <code>W(t; r)</code> (length t, r colours; written <code>W(r, k)</code> in <code>arXiv:2611.22205</code>).</p>
          <div class="data-table-wrap" style="border:0;border-radius:0">
            <table class="master" id="rv-master-tbl"></table>
          </div>
        </div>
      </div>

      <!-- Related Ramsey Tables & Line-Family Variants -->
      <div class="twocol" style="margin-bottom:18px">
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Van der Waerden, Schur &amp; Graph Ramsey Bounds</span></div>
          <div class="pane-body" style="padding:0">
            <table class="master">
              <tr><th>Family</th><th>Bounds &amp; Citations</th></tr>
              <tr><td class="mono-cell">Exact W(t;r)</td><td>W(3;2)=9 (Chvátal 1970), W(4;2)=35 (Chvátal 1970), W(5;2)=178 (Stevens–Shantaram 1978), W(6;2)=1,132 (Kouril–Paul 2008), W(3;3)=27 (Chvátal 1970), W(3;4)=76 (Beeler–O'Neil 1979), W(4;3)=293 (Kouril 2012)</td></tr>
              <tr><td class="mono-cell">New Tabu W(3;r)</td><td><b>W(3;8) &gt; 522</b> (vs &gt;515, Komkov <a href="https://arxiv.org/abs/1701.05603" target="_blank" rel="noopener">arXiv:1701.05603</a>), <b>W(3;11) &gt; 1,193</b> (vs &gt;1,187, Komkov), <b>W(3;17) &gt; 3,620</b> (vs &gt;3,561, Blankenship–Cummings–Taranchuk 2018) <span class="field-note">(note: W(t;r) = length t, r colours; written W(r,k) in arXiv:2611.22205)</span></td></tr>
              <tr><td class="mono-cell">Quadratic Poly vdW</td><td>W(x²;4)=58, W(x²+x;4)=97, W(2x²+x;4)=49 (Canakci et al. <a href="https://arxiv.org/abs/2312.01159" target="_blank" rel="noopener">arXiv:2312.01159</a>); W(3x²+x;4)=33 (KGRW <a href="https://arxiv.org/abs/2611.14913" target="_blank" rel="noopener">arXiv:2611.14913</a>)</td></tr>
              <tr><td class="mono-cell">Schur s(r) &amp; R_r(3)</td><td>s(1..5) = 1, 4, 13, 44, 160 (Heule <a href="https://arxiv.org/abs/1711.08076" target="_blank" rel="noopener">arXiv:1711.08076</a>) · R₃(3)=17 (𝔽₁₆), 51 ≤ R₄(3) ≤ 62 (Radziszowski DS1) · 43 ≤ R(5,5) ≤ 46 (Angeltveit–McKay <a href="https://arxiv.org/abs/2409.15709" target="_blank" rel="noopener">arXiv:2409.15709</a>)</td></tr>
              <tr><td class="mono-cell">PHJ(q,d;r)</td><td>PHJ(1,2;2)=<b>3</b>, PHJ(2,2;2)≥<b>14</b>, PHJ(2,2;3)≥<b>42</b>, PHJ(2,2;4)≥<b>98</b>, PHJ(2,3;3)≥<b>74</b> (<code>certificates/phj/phj_certificates.json</code>)</td></tr>
            </table>
          </div>
        </div>

        <div class="pane">
          <div class="pane-head"><span class="pane-title">Line-Family Separation &amp; [3]³ Census (arXiv:2606.22155 / arXiv:2607.02226)</span></div>
          <div class="pane-body" style="padding:0">
            <table class="master">
              <tr><th>Invariant</th><th>Result &amp; Source</th></tr>
              <tr><td class="mono-cell">Line Families at (3,2)</td><td>HJ<sub>cyc</sub>(3,2)=<b>2</b> &lt; HJ<sub>unit</sub>=HJ<sub>geom</sub>=<b>3</b> &lt; HJ(3,2)=<b>4</b> &lt; HJ<sup>(1)</sup>(3,2)=<b>5</b></td></tr>
              <tr><td class="mono-cell">Interval Ceiling λ(3,r)</td><td>λ(3,r) = <b>r − 1</b> (odd r) and <b>r − 2</b> (even r); symmetric colorings are interval-blind</td></tr>
              <tr><td class="mono-cell">Anti-HJ Rainbow Dual</td><td>Symmetry is exponentially lossy vs ah(t,n) &gt; (t−1)ⁿ; SAT certifies <b>ah(3,4) ∈ [25, 27]</b></td></tr>
              <tr><td class="mono-cell">[3]³ Line-Free Census</td><td><b>1,644</b> total = <b>36</b> S₃ (16 sum + 20 ow) + <b>504</b> C₂ + <b>24</b> C₃ + <b>1,080</b> asym; <b>6,456</b> diag-only</td></tr>
              <tr><td class="mono-cell">Proof Complexity (4,2)</td><td>I<sub>(0,2,3,5),14</sub>: treewidth ≥ 32, 𝔽₂-Nullstellensatz degree ≥ 6, MaxSAT min violations = <b>3</b></td></tr>
            </table>
          </div>
        </div>
      </div>

      <!-- Open Problems -->
      <div class="pane" style="margin-bottom:18px">
        <div class="pane-head">
          <span class="pane-title">Open Problems &amp; Structural Conjectures (${HJ_DATA.open_problems.length} Problems)</span>
          <span class="badge badge-violet">Research Roadmap</span>
        </div>
        <div class="pane-body">
          <div class="op-grid" id="rv-ops"></div>
        </div>
      </div>

      <!-- Reproducibility Vault (Python + Lean 4 + GitHub Issues) -->
      <div class="twocol">
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Standalone Python &amp; Lean 4.35.0 Verification</span></div>
          <div class="pane-body">
            <p class="field-note" style="margin-top:0;font-size:.78rem;color:var(--ink-2)">Dependency-free Python mirrors core combinatorics (<code>python/hj.py</code>). See the <a href="datasets.html"><b>Full dataset and certificates</b></a> directory for all four archives and Zenodo DOIs. In <a href="https://github.com/ysmouhib/hj-vdw-reproducibility" target="_blank" rel="noopener">hj-vdw-reproducibility (v2.18.0)</a> (companion to <a href="https://arxiv.org/abs/2612.00469" target="_blank" rel="noopener">arXiv:2612.00469</a> &amp; <a href="https://arxiv.org/abs/2611.22205" target="_blank" rel="noopener">2611.22205</a>), <b>Lean 4.35.0</b> (<code>HJBounds</code>) separates formal scope into two tiers (full scope boundary in <a href="https://github.com/ysmouhib/hj-vdw-reproducibility/blob/main/lean/README.md#scope-boundary" target="_blank" rel="noopener"><code>lean/README.md</code></a> and <a href="https://github.com/ysmouhib/hj-vdw-reproducibility/blob/main/docs/BLUEPRINT.md" target="_blank" rel="noopener"><code>docs/BLUEPRINT.md</code></a>): <b>Tier 1</b> (30 pure-kernel modules, 621 source theorems [456 public, 165 helper], 1,440 kernel <code>.thmInfo</code> decls [376 <code>[]</code>, 1,064 standard], 0 <code>sorry</code>, 0 <code>native_decide</code>, audited dynamically via <code>Lean.collectAxioms</code>: <code>Basic</code>, <code>LavrovParity</code>, <code>SOSQuartic</code>, <code>SpectralBridge</code>, <code>SimplexReweight</code>, <code>SymmetricT2Parity</code> [Lean baseline <code>κ_sym(4,2) ≤ 19</code> &amp; <code>HJ_sym(4,2) ≤ 1,266</code>], <code>ExactFejerKappaAll</code> [Lean <code>κ_all(4,2) ≤ 45</code> &amp; <code>HJ(4,2) ≤ 10,688</code>], <code>HarmonicGapFrame</code> [recurrence arithmetic for <code>HJ(3,3) ≤ HJ^[554](3,3) ≤ 571</code> &amp; <code>κ_all(3,3..5)</code>], <code>EquivariantAlgebra</code>, <code>Witnesses</code>, <code>HJ3rRecursion</code>, <code>RadixAndBlowUp</code>, <code>NOFCommunication</code>, <code>PottsAndNormalizer</code>, <code>OffDiagonalHJ</code> [<code>HJ_off(10,2) ≥ 8 &gt; G(10,2)</code> &amp; <code>HJ_off(3,3,2,2) ≥ 12</code>], <code>CollapseAndBracketTheory</code>, <code>HypergraphRamseyAndSlicePotts</code> [unconditional <code>κ_all(3,r) = κ_sym(3,r)</code> &amp; Lean baseline <code>κ_sym(3,3) ≤ 137</code>], <code>BoundaryAndDichotomyTheorems</code>, <code>KummerAndParityTheorems</code>, <code>BreakthroughsFormal</code>, <code>ChainParityTheorem</code>, <code>ZetaAndPrimePowerShells</code>, <code>HJ42ExactAttack</code>, <code>Round10Breakthroughs</code>, and the 6 asymptotic modules <code>AsymptoticDHJFocusing</code>, <code>AsymptoticSubspaceFocusing</code>, <code>AsymptoticHalfSpaceCylinder</code>, <code>AsymptoticTorusLift</code>, <code>AsymptoticExplicitRankin</code>, <code>AsymptoticSharpnessAndModular</code>) and <b>Tier 2</b> (<code>AlgebraicCertificates</code>, 79 <code>native_decide</code> decls checking 23 zippers &amp; 55 PR blocks). Outside Lean, standalone exact arbitrary-precision Python <code>int/Fraction</code> auditors, 2WL DRUP/BDRUP checkers, SAT solver runs, and LRAT ledgers verify <code>HJ(4,2) ≤ 67</code> (2-anchor chain <code>1/11</code> + odd-parity completion across 57,008 embeddings / 45,202 orbits, 135-bit mass conservation, +2.389×10⁻⁴ exact <code>Q</code> margin, zero SAT/DRAT; Wave-7 <code>HJ^[64..62] ≤ 68</code> &amp; <code>HJ^[60] ≤ 69</code>; archived Wave-6 <code>HJ^[66] ≤ 87</code> &amp; <code>HJ^[60] ≤ 99</code>, <code>77</code> 4-star, <code>90</code> 683-Bool/1020-Rank1/367-SDP, exact <code>Φ*([4]⁴) = 1/15</code> [<code>bal_min=1</code>] &amp; <code>Φ*_S5([4]⁵) = 1/5</code>, plus <code>91, 134, 136, 150</code>), <code>κ_all(4,2) ≤ 34</code> (exact <code>int/Fraction</code> Non-Uniform Riesz–Fejér + Chain SOS built on <code>ChainParityTheorem.lean</code>, zero float/SAT/Cholesky; Lean baseline <code>≤ 45</code>), <code>κ_sym(4,2) ≤ 18</code> (<code>HJ_sym^[19] ≤ 15,123</code>, <code>HJ_sym^[21] ≤ 405</code>, <code>β*_sym(T₁₀⁽⁴⁾) ≥ 297/1475 &gt; 1/5</code> via Exact 1D SOS + 19-orbit C99 2WL BDRUP <code>T₆_k19</code> + <code>8,516</code>-cube <code>T₁₀</code> UNSAT; Lean baseline <code>≤ 19</code>), <code>HJ_sym(4,2) ≤ 36</code> (10-block JM + 433 odd-parity orbits, 84-bit +2.220×10⁻⁵; brackets <code>K=35→36</code> [+3.448×10⁻⁶], <code>30→37</code> [+1.019×10⁻⁴], <code>25→44</code> [+6.669×10⁻⁶], <code>22→58</code> [+1.851×10⁻⁵], Wave-7 BW-20 DP <code>20→192</code> [<code>1S</code> +6.030×10⁻⁶ &amp; <code>2S</code> +6.005×10⁻⁶; archived <code>194</code> &amp; Thms V/IVb/IV <code>196 / 448 / 483</code>]), <code>530/530</code> <code>T₁₄⁽⁴⁾</code> <code>3 ≤ D ≤ 20</code> (<code>385/385</code> <code>D=14..20</code> <code>C++17</code> LRAT-campaign ledger, 16.84B steps), <code>50/50</code> <code>[4]¹⁴</code> DP &amp; <code>689</code>-cube <code>Wreath_C4_0001</code> UNSATs, <code>T₁₃</code> 23 orbits (<code>min bal = 103/455</code>), <code>HJ_sym(3,3) ≤ 229</code> (<code>Exact + CaDiCaL 7-Venn SAT</code>, nested 2D dual-barrier <code>HJ_sym^[241] ≤ 241</code>, <code>HJ_sym^[229] ≤ 229</code>; standalone BDRUP baseline <code>≤ 332</code> Direct Slice SDP +6.170×10⁻⁵ &amp; <code>K225 ≤ 366</code> +3.041×10⁻⁴; <code>376</code> archived) &amp; <code>HJ_sym^±(3,3) ≤ 144</code> (Direct Zero-TV SDP, +1.783×10⁻⁵; <code>K84 ≤ 162</code>, <code>K72 ≤ 201</code>, <code>K68 ≤ 281</code>; archived <code>150</code>), <code>κ_all(3,3) = κ_sym(3,3) ≤ 132</code> (<code>Exact + CaDiCaL 7-Venn SAT</code> Push-8 <code>7</code> gadgets + 1D SOS, <code>HJ_sym^[133..135] ≤ 1,757,357; 30,065; 15,446</code>; standalone BDRUP baseline <code>≤ 135</code> via <code>T₁₀ s₆ p≥3</code> 57-proof BDRUP <code>990,167</code> RUP steps + Pruned-10 SOS giving <code>HJ_sym^[136] ≤ 494,286</code> &amp; <code>HJ_sym^[137] ≤ 32,813</code> alongside Lean-verified <code>HJ_sym^[138..300] ≤ 48,978..652</code>), <code>κ_sym^±(3,3) ≤ 58</code>, <code>τ_max(3,3) ≤ 40</code> (BDRUP <code>6.40M</code> steps), <code>HJ_sym^[14](3,3) ≥ 24</code>, <code>κ_all(3,4) ≤ 21,667,260</code>, <code>HJ(3,5) ≤ 3,240,153,710,238,132,174</code> &amp; <code>κ_all(3,5) ≤ 3,240,088,744,615,021,819</code>, <code>HJ(3,r) ≤ (1 + r⁻²)Π_r &lt; r^(2^r)</code>, strict-potential 2-copy construction <code>W_148 ⊆ ℤ₄⁴</code> (<code>|W_148| = 148</code>, density <code>148/256 = 37/64 &gt; 9/16</code>, corner-free product level sets), Wave-4 NOF (<code>HJ_sym^±(3,4) ≥ 38</code>, <code>τ_max(3,4) ≥ 37</code>, <code>HJ_sym^±(4,3) ≥ 164</code>, <code>τ_max(4,3) ≥ 163</code>, <code>40.43M</code> corners), the <code>43</code>-record extinction BDRUP suite (<code>769,012</code> RUP steps + subtori <code>Z₄=32, Z₅=100</code>), <code>160</code>-cell algebraic cascade (<code>3≤t≤22, 2≤r≤9</code>: <code>387</code> blocks incl. prime-power shells &amp; CRT wedges upgrading <code>106/160</code> cells with <code>72/160</code> CRT <code>κ_ow</code> across <code>23</code> zippers, <code>33</code> cyclotomic/2-orbit Rabung, <code>142</code> PR + <code>110</code> Kneser co-arc + <code>2</code> RRPal blocks, up to <code>HJ(22,2)≥173,205,660,248</code>, <code>HJ(18,9)≥1.9815×10²⁸</code>, &amp; <code>HJ(22,9)≥6.2874×10³⁵</code>), off-diagonal Farkas <code>HJ_off(8,2) ≤ 8</code>, Prime-Staircase <code>κ_{sum,off}(k,2) = p(k)-1</code> (<code>k ≤ 1,360</code> + <code>31,468</code>), <code>HJ_off(4,2)=4..HJ_off(6,2)=6</code>, <code>κ_{all,off}(3, 2^s) = 2..9</code>, <code>B₈</code>+<code>B₉</code> UNSAT &amp; König refutation <code>HJ_{sym,off}(3, 2^6) = 12 &lt; 13</code>, <code>T₁₄⁽⁴⁾</code> C₄-flip (64 cubes, 25.01M lines), and <code>HJ_off(7,3) ≥ 15</code> across 264 indexed files (770.42 MB).</p>
            <pre><code># Run full Python verification battery
python3 python/test_hj.py

# Check any colouring JSON exported from Cube Lab
python3 python/check_line_free.py my_colouring.json
python3 python/check_line_free.py --demo

# Reproduce the exact [3]^3 census (1644 / 36 / 504 / 24 / 1080 / 6456)
python3 python/census_333.py

# Run JS unit tests (zippers, BigInt frames, PHJ, simplices, negative checks)
node js/test-core.js
node js/test-extras.js</code></pre>
          </div>
        </div>

        <div class="pane">
          <div class="pane-head"><span class="pane-title">Discussion &amp; Reporting (GitHub Issues)</span></div>
          <div class="pane-body">
            <p class="field-note" style="margin-top:0;font-size:.78rem;color:var(--ink-2)">Found an improved certificate, new witness, or question on an open problem? Open an issue or inspect existing threads on GitHub:</p>
            <div class="btnrow" style="margin-top:10px">
              <a class="btn btn-sm btn-primary" href="https://github.com/ysmouhib/hales-jewett-explorer/issues" target="_blank" rel="noopener">Open Explorer GitHub Issues ↗</a>
              <a class="btn btn-sm" href="https://github.com/ysmouhib/hj-vdw-reproducibility/issues" target="_blank" rel="noopener">Certificate Vault Issues ↗</a>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('#rv-filter button').forEach(b => {
      b.onclick = () => {
        filterTag = b.dataset.f;
        root.querySelectorAll('#rv-filter button').forEach(x => x.classList.toggle('on', x === b));
        renderMasterTable();
      };
    });
    $('rv-search').oninput = e => { searchQ = e.target.value.trim().toLowerCase(); renderMasterTable(); };
    $('rv-copy-bib').onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText(BIBTEX).catch(() => {});
      $('rv-copy-bib').textContent = '✓ BibTeX Copied';
      setTimeout(() => { $('rv-copy-bib').textContent = '📋 Copy BibTeX'; }, 1800);
    };

    renderMasterTable();
    renderOpenProblems();
  }

  function renderMasterTable() {
    const rows = HJ_DATA.master_hj.filter(r => {
      if (filterTag !== 'all' && r.tag !== filterTag) return false;
      if (!searchQ) return true;
      return `${r.t} ${r.r} ${r.lb} ${r.ub} ${r.method}`.toLowerCase().includes(searchQ);
    });
    const tbl = $('rv-master-tbl');
    tbl.innerHTML = `
      <tr>
        <th>(t, r)</th>
        <th>HJ<sub>sum</sub> (vdW)</th>
        <th>κ<sub>ow</sub> ≥</th>
        <th>Best HJ ≥</th>
        <th>Best HJ ≤</th>
        <th>Method / Certificate</th>
        <th>Inspect</th>
      </tr>
      ${rows.map(r => `
        <tr class="${r.tag === 'breakthrough' ? 'row-breakthrough' : ''}">
          <td class="mono-cell"><b>(${r.t}, ${r.r})</b></td>
          <td class="mono-cell">${r.hj_sum}</td>
          <td class="mono-cell">${r.kappa}</td>
          <td class="mono-cell"><b>${r.lb}</b></td>
          <td class="mono-cell"><b>${r.ub}</b></td>
          <td>${r.method}</td>
          <td><button class="btn btn-sm" data-open="${r.studio}">Open →</button></td>
        </tr>
      `).join('')}
    `;
    tbl.querySelectorAll('[data-open]').forEach(b => {
      b.onclick = () => window.HJApp.switchTab(b.dataset.open);
    });
  }

  function renderOpenProblems() {
    $('rv-ops').innerHTML = HJ_DATA.open_problems.map(op => `
      <div class="op-card">
        <div class="op-card-head">
          <span class="badge badge-accent">${op.id}</span>
          <span class="badge ${op.status.includes('Frontier') || op.status.includes('New') ? 'badge-gold' : op.status.includes('Solved') ? 'badge-good' : 'badge-violet'}">${op.status}</span>
        </div>
        <h3>${op.title}</h3>
        <p>${op.statement}</p>
      </div>
    `).join('');
  }

  return { render };
})();
