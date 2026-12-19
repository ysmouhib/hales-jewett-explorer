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
@misc{Mouhib2026SymOneWeight,
  author       = {Younes Mouhib},
  title        = {Lower Bounds for the Hales--Jewett Numbers via Symmetric and One-Weight Colorings},
  year         = {2026},
  eprint       = {2606.22155},
  archivePrefix= {arXiv},
  primaryClass = {math.CO},
  note         = {v2, sole author; v1 coauthored with Lorenz Halbeisen}
}
@software{Mouhib2026HJExplorer,
  author       = {Younes Mouhib},
  title        = {The Hales--Jewett Explorer: Interactive Polymath-Style Studio \\& Certification Platform},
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
              <tr><td class="mono-cell">Schur s(r) &amp; R_r(3)</td><td>s(1..5) = 1, 4, 13, 44, 160 (Heule <a href="https://arxiv.org/abs/1711.08076" target="_blank" rel="noopener">arXiv:1711.08076</a>) · R₃(3)=17 (𝔽₁₆), 51 ≤ R₄(3) ≤ 61 (Tatarević <a href="https://arxiv.org/abs/2610.36648" target="_blank" rel="noopener">arXiv:2610.36648</a>; DS1 ≤ 62) · 43 ≤ R(5,5) ≤ 46 (Angeltveit–McKay <a href="https://arxiv.org/abs/2409.15709" target="_blank" rel="noopener">arXiv:2409.15709</a>)</td></tr>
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
          <div class="pane-head"><span class="pane-title">Standalone Python, Lean 4.35.0 &amp; Verification Tiers</span></div>
          <div class="pane-body">
            <p class="field-note" style="margin-top:0;font-size:.80rem;color:var(--ink-2)">Dependency-free Python mirrors core combinatorics (<code>python/hj.py</code>). Full archives live in <a href="https://github.com/ysmouhib/hj-vdw-reproducibility" target="_blank" rel="noopener">hj-vdw-reproducibility (v3.0.0)</a> and the <a href="datasets.html"><b>Full dataset and certificates</b></a> directory across five transparent trust tiers:</p>
            <ul style="margin:0 0 12px 0;padding-left:18px;font-size:.79rem;line-height:1.58;color:var(--ink-2)">
              <li><b>Tier 1 — Pure Lean 4.35.0 Kernel (38 modules, 986 theorems / 2,413 <code>.thmInfo</code> decls, 0 <code>sorry</code>, 0 <code>native_decide</code>):</b> Zero-SAT <code>F₂</code>-cohomology <code>κ_sym(4,2) ≤ 17</code> (<code>HJ_sym^[18..20] ≤ 2,033/1,190/284</code>), 3-layer forcing grammar &amp; matching kernels, <code>CHJ_sym(3,3) &gt; 7</code>, two-sided &amp; cyclic-arc blow-up transfers, finite hypergraph Ramsey (<code>κ_all(3,r) = κ_sym(3,r)</code>), <code>HJ^[r^(t-1)-1](t,r) = ∞</code>, unconditional <code>HJ(4,2) ≤ 10,688</code>, <code>κ_all(4,2) ≤ 45</code>, <code>HJ_sym(4,2) ≤ 1,266</code>, <code>κ_sym(3,3) ≤ 137</code>, off-diagonal lifts, 6 asymptotic modules, and structural bridges (full boundary in <a href="https://github.com/ysmouhib/hj-vdw-reproducibility/blob/main/lean/README.md#scope-boundary" target="_blank" rel="noopener"><code>lean/README.md</code></a> &amp; <a href="https://github.com/ysmouhib/hj-vdw-reproducibility/blob/main/docs/BLUEPRINT.md" target="_blank" rel="noopener"><code>docs/BLUEPRINT.md</code></a>).</li>
              <li><b>Tier 2 — Lean 4 <code>native_decide</code> (<code>AlgebraicCertificates</code>):</b> 79 finite algebraic checks (23 cyclic zippers, negative control, and 55 power-residue blocks), independently re-checked in Python and C.</li>
              <li><b>Tier 3 — Exact Arithmetic + Archived 2WL DRUP/BDRUP Replay:</b> Zero-float <code>int</code>/<code>Fraction</code> audits (<code>HJ(4,2) ≤ 67</code>, <code>κ_all(4,2) ≤ 33</code> [<code>HJ^[34] ≤ 4,452</code>], <code>CHJ_sym(3,3) = 8</code>, <code>HJ_sym(4,2) ≤ 36</code>, <code>HJ_sym^[20] ≤ 192</code>, <code>HJ(3,3) ≤ 571</code>, <code>HJ(3,r) &lt; r^(2^r)</code>, strict-potential <code>W_148 ⊆ ℤ₄⁴</code>, 160-cell cascade up to <code>HJ(22,9) ≥ 6.29×10³⁵</code>) and archived <code>.bdrup.xz</code>/<code>.drup.gz</code> UNSAT replays (<code>HJ_sym^±(3,3) ≤ 144</code>, <code>κ_sym^±(3,3) ≤ 58</code>, <code>τ_max(3,3) ≤ 40</code>, off-diagonal DRUPs incl. <code>HJ_{sym,off}(4,3) = 8</code>, extinction BDRUPs; note <code>HJ_sym(3,3) ≤ 332</code> / <code>κ ≤ 135</code> has <code>2/5</code> pruned v28 sub-gadgets archived in git (plus <code>T10_s7_ge4</code> &amp; <code>T10_s6_p_ge3</code> BDRUPs) and <code>3</code> large sub-gadgets stored as SHA-256 digest metadata).</li>
              <li><b>Tier 4 &amp; Tier 5 — Solver-Trusted SAT Splits &amp; Offline Proof Ledgers:</b> Exact duals paired with unarchived <code>CaDiCaL</code> case splits (<code>HJ_sym(3,3) ≤ 229</code>, <code>κ_all(3,3) ≤ 132</code>, hybrid <code>HJ_sym^[18](4,2) ≤ 1,626</code>) and multi-GB offline RUP/LRAT campaign digest logs (<code>530/530</code> <code>T₁₄⁽⁴⁾</code> <code>D ≤ 20</code>, <code>T₁₄ C₄-flip</code>).</li>
            </ul>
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
