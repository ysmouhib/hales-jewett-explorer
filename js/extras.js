/* =====================================================================
   Extras — Pure Rado & Gallai homothety math (Node-testable HJPURE, arXiv:2606.22155)
   ---------------------------------------------------------------------
   UI panels now live cleanly in js/studio-cube.js and js/studio-graphs.js;
   this module stays pure and passes js/test-extras.js directly.
   ===================================================================== */
'use strict';
const HJPURE = (() => {
  const gcd2 = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = a % b; a = b; b = t; }
    return a;
  };

  // sorted distinct values, translated to min 0 and divided by the gcd
  // (homothet avoidance depends on S only up to ±c·S + d)
  function normaliseS(vals) {
    const raw = [...new Set(vals)].sort((a, b) => a - b);
    if (raw.length < 2) return { raw, S0: raw.map(x => x - (raw[0] || 0)), g: 1 };
    let g = 0;
    raw.forEach(s => { g = gcd2(g, s - raw[0]); });
    return { raw, S0: raw.map(s => (s - raw[0]) / g), g };
  }

  // Basis of the lattice Λ_s of affine dependencies of s,
  // one 3-term relation per consecutive triple; each equation has
  // coefficient sum 0 (Rado's column condition) and ⟨c, s⟩ = 0.
  function radoEquations(S0) {
    const V = ['X\u2081', 'X\u2082', 'X\u2083', 'X\u2084', 'X\u2085', 'X\u2086'];
    const term = (co, i) => (co === 1 ? '' : co + '\u00b7') + (V[i] || ('X_' + (i + 1)));
    const eqs = [];
    for (let i = 0; i + 2 < S0.length; i++) {
      let c = [S0[i + 1] - S0[i + 2], S0[i + 2] - S0[i], S0[i] - S0[i + 1]];
      let g = 0; c.forEach(x => { g = gcd2(g, x); });
      c = c.map(x => x / g);
      if (c[0] < 0) c = c.map(x => -x);
      const L = [], R = [];
      c.forEach((co, j) => {
        if (co > 0) L.push(term(co, i + j));
        else if (co < 0) R.push(term(-co, i + j));
      });
      eqs.push({
        coef: c,
        vars: [i, i + 1, i + 2],
        text: (L.join(' + ') || '0') + ' = ' + (R.join(' + ') || '0')
      });
    }
    return eqs;
  }

  // Exact homothet scan: forward b + k·S_ω vs reflected b + k·(−S_ω)
  function homothetScan(HJref, t, n, omega, chi, reflected) {
    const mn = Math.min(...omega), mx = Math.max(...omega);
    const pat = reflected ? omega.map(o => mn + mx - o) : omega;
    const realised = new Set(HJref.realizedLevels(t, n, omega));
    let count = 0, first = null;
    for (let k = 1; k <= n; k++) {
      const bases = new Set();
      HJref.simplex(t, n - k).forEach(v => bases.add(HJref.weightF(omega, v)));
      for (const b of bases) {
        const levels = pat.map(p => b + k * p);
        if (reflected && !levels.every(l => realised.has(l))) continue;
        const c0 = chi(levels[0]);
        if (levels.every(l => chi(l) === c0)) {
          count++;
          if (!first) first = { k, b, levels: levels.slice() };
        }
      }
    }
    return { count, first };
  }

  // Gallai-number rows certified in Mouhib (2026), keyed r|S0
  const KNOWN_G = {
    '2|0,1': { G: '3', bound: '2', note: 'G_r({0,1}) = r+1 — tight (HJ(2,r)=r)' },
    '3|0,1': { G: '4', bound: '3', note: 'G_r({0,1}) = r+1 — tight' },
    '4|0,1': { G: '5', bound: '4', note: 'G_r({0,1}) = r+1 — tight' },
    '5|0,1': { G: '6', bound: '5', note: 'G_r({0,1}) = r+1 — tight' },
    '6|0,1': { G: '7', bound: '6', note: 'G_r({0,1}) = r+1 — tight' },
    '2|0,1,2': { G: '9', bound: '4', note: '= W(3;2); tight at (3,2)' },
    '3|0,1,2': { G: '27', bound: '13', note: '= W(3;3): the van der Waerden shadow' },
    '4|0,1,2': { G: '76', bound: '38', note: '= W(3;4): van der Waerden shadow' },
    '3|0,1,3': { G: '42', bound: '14', note: 'exact (Mouhib 2026); R₃(z+2x=3y) = 29' },
    '3|0,1,4': { G: '57', bound: '14', note: 'exact (Mouhib 2026); R₃(z+3x=4y) = 54' },
    '3|0,1,5': { G: '70', bound: '14', note: 'exact (Mouhib 2026); R₃(z+4x=5y) = 55' },
    '3|0,2,5': { G: '77', bound: '16', note: 'exact (76-cell witness + Kissat & CryptoMiniSat UNSAT, arXiv:2606.22155)' },
    '4|0,1,3': { G: '≥ 94', bound: '≥ 31', note: 'while R₄(z+2x=3y) ≥ 59 (58-cell witness, refuting 44)' },
    '2|0,1,2,3': { G: '35', bound: '12', note: '= W(4;2)' },
    '3|0,1,2,3': { G: '293', bound: '98', note: '= W(4;3)' },
    '2|0,2,3,5': { G: '67', bound: '14', note: 'AGL(1,13)-orbit champion for HJ(4,2) ≥ 14' },
    '2|0,1,5,6': { G: '80', bound: '14', note: 'second AGL(1,13)-orbit champion for HJ(4,2) ≥ 14' },
    '2|0,1,6,7': { G: '79', bound: '12', note: 'exact (Mouhib–Halbeisen 2026, arXiv:2606.22155)' },
    '2|0,3,4,7': { G: '79', bound: '12', note: 'exact (Mouhib–Halbeisen 2026, arXiv:2606.22155)' }
  };

  return { normaliseS, radoEquations, homothetScan, KNOWN_G };
})();
if (typeof window !== 'undefined') window.HJPURE = HJPURE;
if (typeof module !== 'undefined') module.exports = HJPURE;
