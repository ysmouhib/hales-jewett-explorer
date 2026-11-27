/* =====================================================================
   Studio 6 — Records Matrix, Open Problems & Verification Vault
   • Searchable & filterable Nov 2026 Master Table A (HJ(t,r) & κ_ow)
   • Related Ramsey Tables (vdW tabu records, Schur, Ramsey, Variants)
   • 13 Central Open Problems & Conjectures
   • Python / Lean 4.35.0 / BibTeX Citation Vault + Utterances Comments
   ===================================================================== */
'use strict';

window.StudioRecords = (() => {
  let rootEl = null;
  let filterTag = 'all';
  let searchQ = '';

  function $(id) { return rootEl ? rootEl.querySelector('#' + id) : null; }

  const BIBTEX = `@misc{Mouhib2026Bounds,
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
}`;

  function render(root) {
    rootEl = root;
    root.innerHTML = `
      <div class="studio-header">
        <div>
          <span class="eyebrow">Master Reference · November 2026 Corpus</span>
          <h1>Master Bounds Matrix, Open Problems &amp; Verification Vault</h1>
          <p>Every verified lower bound, upper bound, bracket ceiling, and related Ramsey threshold from the 2026 ETH Zürich monograph &amp; Lean 4.35.0 proof library — click any row to jump straight to its live interactive studio.</p>
        </div>
        <div class="btnrow">
          <button class="btn btn-sm btn-primary" id="rv-copy-bib">📋 Copy BibTeX</button>
          <a class="btn btn-sm" href="https://github.com/ysmouhib/hj-vdw-reproducibility" target="_blank" rel="noopener">GitHub Certificates &amp; Lean 4 ↗</a>
        </div>
      </div>

      <!-- Master Table A -->
      <div class="pane" style="margin-bottom:18px">
        <div class="pane-head">
          <span class="pane-title">Master Table A — State-of-the-Art HJ(t, r) &amp; κ<sub>ow</sub>(t, r) (Nov 2026)</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <div class="seg" id="rv-filter" style="width:310px">
              <button data-f="all" class="on">All (${HJ_DATA.master_hj.length})</button>
              <button data-f="breakthrough">2026 ★</button>
              <button data-f="exact">Exact</button>
              <button data-f="record">Records</button>
            </div>
            <input type="search" id="rv-search" placeholder="Filter by t, r, method, zipper…" style="width:210px">
          </div>
        </div>
        <div class="pane-body" style="padding:0">
          <div class="data-table-wrap" style="border:0;border-radius:0">
            <table class="master" id="rv-master-tbl"></table>
          </div>
        </div>
      </div>

      <!-- Related Ramsey Tables & Line-Family Variants -->
      <div class="twocol" style="margin-bottom:18px">
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Van der Waerden, Schur &amp; Graph Ramsey Records</span></div>
          <div class="pane-body" style="padding:0">
            <table class="master">
              <tr><th>Family</th><th>Certified Records (2026)</th></tr>
              <tr><td class="mono-cell">Exact W(t;r)</td><td>W(3;2)=9, W(4;2)=35, W(5;2)=178, W(6;2)=1,132, W(3;3)=27, W(3;4)=76, W(4;3)=293</td></tr>
              <tr><td class="mono-cell">New Tabu W(3;r) ★</td><td><b>W(3;8) &gt; 522</b> (vs 515), <b>W(3;11) &gt; 1,193</b> (vs 1,187), <b>W(3;17) &gt; 3,620</b> (vs 3,561)</td></tr>
              <tr><td class="mono-cell">Quadratic Poly vdW</td><td>W(x²;4)=58, W(x²+x;4)=97, W(2x²+x;4)=49, W(3x²+x;4)=33 (KGRW 2026)</td></tr>
              <tr><td class="mono-cell">Schur s(r) &amp; R_r(3)</td><td>s(1..5) = 1, 4, 13, 44, 160 · R₃(3)=17 (𝔽₁₆), 51 ≤ R₄(3) ≤ 62 · 43 ≤ R(5,5) ≤ 46</td></tr>
              <tr><td class="mono-cell">PHJ(q,d;r) ★</td><td>PHJ(1,2;2)=<b>3</b>, PHJ(2,2;2)≥<b>14</b>, PHJ(2,2;3)≥<b>42</b>, PHJ(2,2;4)≥<b>98</b>, PHJ(2,3;3)≥<b>74</b></td></tr>
            </table>
          </div>
        </div>

        <div class="pane">
          <div class="pane-head"><span class="pane-title">Line-Family Separation &amp; [3]³ Census (Tables A.5 &amp; 6.1)</span></div>
          <div class="pane-body" style="padding:0">
            <table class="master">
              <tr><th>Invariant</th><th>Exact Result &amp; Structural Law</th></tr>
              <tr><td class="mono-cell">Line Families at (3,2)</td><td>HJ<sub>cyc</sub>(3,2)=<b>2</b> &lt; HJ<sub>unit</sub>=HJ<sub>geom</sub>=<b>3</b> &lt; HJ(3,2)=<b>4</b> &lt; HJ<sup>(1)</sup>(3,2)=<b>5</b></td></tr>
              <tr><td class="mono-cell">Interval Ceiling λ(3,r)</td><td>λ(3,r) = <b>r − 1</b> (odd r) and <b>r − 2</b> (even r); symmetric colorings are interval-blind!</td></tr>
              <tr><td class="mono-cell">Anti-HJ Rainbow Dual</td><td>Symmetry is exponentially lossy vs ah(t,n) &gt; (t−1)ⁿ; SAT certifies <b>ah(3,4) ∈ [25, 27]</b></td></tr>
              <tr><td class="mono-cell">[3]³ Line-Free Census</td><td><b>1,644</b> total = <b>36</b> S₃ (16 sum + 20 ow) + <b>504</b> C₂ + <b>24</b> C₃ + <b>1,080</b> asym; <b>6,456</b> diag-only</td></tr>
              <tr><td class="mono-cell">Proof Complexity (4,2)</td><td>I<sub>(0,2,3,5),14</sub>: treewidth ≥ 32, 𝔽₂-Nullstellensatz degree ≥ 6, MaxSAT min violations = <b>3</b></td></tr>
            </table>
          </div>
        </div>
      </div>

      <!-- 13 Open Problems -->
      <div class="pane" style="margin-bottom:18px">
        <div class="pane-head">
          <span class="pane-title">Thirteen Central Open Problems &amp; Conjectures</span>
          <span class="badge badge-violet">Research Roadmap</span>
        </div>
        <div class="pane-body">
          <div class="op-grid" id="rv-ops"></div>
        </div>
      </div>

      <!-- Reproducibility Vault (Python + Lean 4 + Comments) -->
      <div class="twocol">
        <div class="pane">
          <div class="pane-head"><span class="pane-title">Standalone Python &amp; Lean 4.35.0 Verification</span></div>
          <div class="pane-body">
            <p class="field-note" style="margin-top:0;font-size:.78rem;color:var(--ink-2)">Every theorem on this site is mirrored in dependency-free Python (<code>python/hj.py</code>) and formally machine-checked in <b>Lean 4.35.0</b> (<code>HJBounds</code>: 7 modules, 0 <code>sorry</code>, 0 custom axioms).</p>
            <pre><code># Run full Python verification battery (including 2026 theorems)
python3 python/test_hj.py

# Check any colouring JSON exported from Cube Lab
python3 python/check_line_free.py my_colouring.json
python3 python/check_line_free.py --demo

# Reproduce the exact [3]^3 census (1644 / 36 / 504 / 24 / 1080 / 6456)
python3 python/census_333.py

# Run JS unit tests (all 16 zippers, 5 BigInt frames, PHJ, simplices)
node js/test-core.js &amp;&amp; node js/test-extras.js</code></pre>
          </div>
        </div>

        <div class="pane">
          <div class="pane-head"><span class="pane-title">Research Discussion &amp; Comments (GitHub Issues)</span></div>
          <div class="pane-body">
            <p class="field-note" style="margin-top:0;font-size:.78rem;color:var(--ink-2)">Found an improved certificate, new prime, or question on an open problem? Post directly to the repository discussion thread via Utterances (requires GitHub login):</p>
            <div id="rv-comments" style="min-height:110px"></div>
            <button class="btn btn-sm" id="rv-load-comments" style="margin-top:8px">Load GitHub Comments Thread</button>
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
      $('rv-copy-bib').textContent = '✓ BibTeX Copied!';
      setTimeout(() => { $('rv-copy-bib').textContent = '📋 Copy BibTeX'; }, 1800);
    };
    $('rv-load-comments').onclick = () => {
      const box = $('rv-comments');
      box.innerHTML = '';
      const s = document.createElement('script');
      s.src = 'https://utteranc.es/client.js';
      s.setAttribute('repo', 'ysmouhib/hales-jewett-explorer');
      s.setAttribute('issue-term', 'pathname');
      s.setAttribute('theme', document.documentElement.getAttribute('data-theme') === 'light' ? 'github-light' : 'github-dark');
      s.setAttribute('crossorigin', 'anonymous');
      s.async = true;
      box.appendChild(s);
      $('rv-load-comments').hidden = true;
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
