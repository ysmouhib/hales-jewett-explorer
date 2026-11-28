/* =====================================================================
   HJ core — the mathematics of the Hales–Jewett Explorer (v2.1)
   ---------------------------------------------------------------------
   Mirrors python/hj.py; implements, from exact definitions:
   • words, the type map, weight functionals & radix equivalence
   • the four line families (comb, unit, geom, cyc) & L^[K], L^(q)
   • colouring classes sum ⊆ ow = sym ⊆ all & simplex corner tuples
   • exact backtracking counters & diagonal-only / min-mono finders
   • 2026 extensions:
       - Subgroup m-fold cyclic zippers (Z_{p,r}^{(m)}) & CRT lifting
       - Polychromatic blocks & Decoupled Simplex Blow-Up bounds
       - Exact BigInt Frame-Disjointness recursion for HJ(3,r)
       - Polynomial Hales–Jewett cyclic d-th power subgroup verifier
       - High-dimension T_n^(3) and T_n^(4) simplex corner verifiers
       - Intrinsic 4-clique-coherence: non-pencil 2-parameter plane
         triangles in G([t]^n) & exact count formula
       - Exact SOS quartic evaluator for HJ(4,2) ≤ 6,931
       - Paley graph P(q) & cyclotomic N_0 neighbourhood verifier
   ===================================================================== */
'use strict';
const HJ = (() => {

  // ---------- words and the type map --------------------------------
  function words(t, n) {
    const out = [], w = new Array(n).fill(1);
    const total = Math.pow(t, n);
    for (let ix = 0; ix < total; ix++) {
      out.push(w.slice());
      for (let i = 0; i < n; i++) {
        if (w[i] < t) { w[i]++; break; }
        w[i] = 1;
      }
    }
    return out;              // index order: coordinate 0 least significant
  }
  function wordIndex(w, t) {
    let ix = 0, p = 1;
    for (let i = 0; i < w.length; i++) { ix += (w[i] - 1) * p; p *= t; }
    return ix;
  }
  function typeOf(w, t) {
    const tp = new Array(t).fill(0);
    for (const a of w) tp[a - 1]++;
    return tp;
  }
  const sigma = w => w.reduce((s, a) => s + a, 0);
  function simplex(t, n) {           // T^(t)_n
    const cells = [];
    (function rec(prefix, rem, slots) {
      if (slots === 1) { cells.push(prefix.concat([rem])); return; }
      for (let v = 0; v <= rem; v++) rec(prefix.concat([v]), rem - v, slots - 1);
    })([], n, t);
    return cells;
  }
  const weightF = (omega, tp) => tp.reduce((s, a, j) => s + omega[j] * a, 0);
  const cellKey = c => c.join(',');
  const binom = (n, k) => {
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1);
    return Math.round(r);
  };

  // ---------- lines ---------------------------------------------------
  function nIntervals(active) {
    let runs = 0, prev = null;
    for (const i of active) { if (prev === null || i !== prev + 1) runs++; prev = i; }
    return runs;
  }
  function mkLine(points, active, family, label, invariant) {
    return { points, active, family, label, invariant: invariant || null,
             key: points.slice().sort((a, b) => a - b).join('-'),
             nIntervals: nIntervals(active) };
  }

  function combinatorialLines(t, n) {         // roots over [t] ∪ {∗}
    const lines = [], syms = t + 1;           // symbol t (0-based) = ∗
    const total = Math.pow(syms, n), root = new Array(n);
    for (let code = 0; code < total; code++) {
      let c = code, star = false;
      for (let i = 0; i < n; i++) {
        root[i] = c % syms; c = (c / syms) | 0;
        if (root[i] === t) star = true;
      }
      if (!star) continue;
      const active = [];
      for (let i = 0; i < n; i++) if (root[i] === t) active.push(i);
      const pts = [];
      for (let a = 1; a <= t; a++) {
        const w = root.map(s => s === t ? a : s + 1);
        pts.push(wordIndex(w, t));
      }
      const v = new Array(t).fill(0);
      for (const s of root) if (s !== t) v[s]++;
      const label = root.map(s => s === t ? '∗' : String(s + 1)).join('');
      lines.push(mkLine(pts, active, 'comb', label, { k: active.length, v }));
    }
    return lines;
  }

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); return b ? gcd(b, a % b) : a; };
  const units = t => { const u = []; for (let x = 1; x < t; x++) if (gcd(x, t) === 1) u.push(x); return u; };
  const toLetter = (res, t) => { const r = ((res % t) + t) % t; return r === 0 ? t : r; };

  function cosetLines(t, n, dirs, family) {
    const seen = new Map();
    const bases = words(t, n).map(w => w.map(a => a % t));
    for (const v of dirs) {
      for (const a of bases) {
        const pts = [];
        for (let k = 0; k < t; k++) {
          const w = new Array(n);
          for (let i = 0; i < n; i++) w[i] = toLetter(a[i] + k * v[i], t);
          pts.push(wordIndex(w, t));
        }
        const key = pts.slice().sort((x, y) => x - y).join('-');
        if (seen.has(key)) continue;
        const active = [];
        for (let i = 0; i < n; i++) if (v[i] % t !== 0) active.push(i);
        const base = a.map(x => toLetter(x, t)).join('');
        seen.set(key, mkLine(pts, active, family,
          'a=' + base + ', v=(' + v.join(',') + ')'));
      }
    }
    return Array.from(seen.values());
  }
  function vectorsOver(alphabet, n) {
    const out = [], total = Math.pow(alphabet.length, n), v = new Array(n);
    for (let code = 0; code < total; code++) {
      let c = code, nz = false;
      for (let i = 0; i < n; i++) {
        v[i] = alphabet[c % alphabet.length];
        c = (c / alphabet.length) | 0;
        if (v[i] !== 0) nz = true;
      }
      if (nz) out.push(v.slice());
    }
    return out;
  }
  const unitLines   = (t, n) => cosetLines(t, n, vectorsOver([0, 1], n), 'unit');
  const cyclicLines = (t, n) => cosetLines(t, n, vectorsOver([0].concat(units(t)), n), 'cyc');

  function geometricLines(t, n) {
    const seen = new Map(), syms = t + 2;
    const total = Math.pow(syms, n), root = new Array(n);
    for (let code = 0; code < total; code++) {
      let c = code, star = false;
      for (let i = 0; i < n; i++) {
        root[i] = c % syms; c = (c / syms) | 0;
        if (root[i] >= t) star = true;
      }
      if (!star) continue;
      const pts = [];
      for (let k = 1; k <= t; k++) {
        const w = root.map(s => s === t ? k : s === t + 1 ? t + 1 - k : s + 1);
        pts.push(wordIndex(w, t));
      }
      const key = pts.slice().sort((x, y) => x - y).join('-');
      if (seen.has(key)) continue;
      const active = [];
      for (let i = 0; i < n; i++) if (root[i] >= t) active.push(i);
      const label = root.map(s => s === t ? '∗' : s === t + 1 ? '∗\u0304' : String(s + 1)).join('');
      seen.set(key, mkLine(pts, active, 'geom', label));
    }
    return Array.from(seen.values());
  }

  const FAMILIES = { comb: combinatorialLines, unit: unitLines,
                     geom: geometricLines, cyc: cyclicLines };

  function lines(t, n, family, K, q) {
    let ls = FAMILIES[family](t, n);
    if (K != null) ls = ls.filter(l => l.active.length <= K);
    if (q != null) ls = ls.filter(l => l.nIntervals <= q);
    return ls;
  }
  function lineCountFormula(t, n, family) {
    const phi = units(t).length;
    if (family === 'comb') return Math.pow(t + 1, n) - Math.pow(t, n);
    if (family === 'unit') return (Math.pow(2, n) - 1) * Math.pow(t, n - 1);
    if (family === 'geom') return (Math.pow(t + 2, n) - Math.pow(t, n)) / 2;
    if (family === 'cyc')  return (Math.pow(phi + 1, n) - 1) / phi * Math.pow(t, n - 1);
  }

  // ---------- colourings ---------------------------------------------
  const randomColouring = (t, n, r, rnd) =>
    Array.from({ length: Math.pow(t, n) }, () => Math.floor((rnd || Math.random)() * r));
  function liftDescent(descent, t, n) {
    return words(t, n).map(w => descent.get(cellKey(typeOf(w, t))));
  }
  function randomSymmetric(t, n, r, rnd) {
    const d = new Map();
    for (const cell of simplex(t, n)) d.set(cellKey(cell), Math.floor((rnd || Math.random)() * r));
    return liftDescent(d, t, n);
  }
  const oneWeight = (t, n, omega, chi) =>
    words(t, n).map(w => chi(weightF(omega, typeOf(w, t))));
  const sumType = (t, n, chi) =>
    oneWeight(t, n, Array.from({ length: t }, (_, i) => i + 1), chi);
  const periodic = pattern => x => pattern[((x % pattern.length) + pattern.length) % pattern.length];

  function descentOf(col, t, n) {
    const d = new Map();
    const W = words(t, n);
    for (const w of W) {
      const k = cellKey(typeOf(w, t)), c = col[wordIndex(w, t)];
      if (d.has(k)) { if (d.get(k) !== c) return null; } else d.set(k, c);
    }
    return d;
  }
  const isSymmetric = (col, t, n) => descentOf(col, t, n) !== null;

  function permutations(n) {
    if (n === 1) return [[0]];
    const smaller = permutations(n - 1), out = [];
    for (const p of smaller) for (let i = 0; i <= p.length; i++)
      out.push(p.slice(0, i).concat([n - 1], p.slice(i)));
    return out;
  }
  function stabilizerClass(col, t, n) {
    const W = words(t, n);
    let m = 0;
    for (const perm of permutations(n)) {
      let fix = true;
      for (const w of W) {
        const pw = perm.map(i => w[i]);
        if (col[wordIndex(pw, t)] !== col[wordIndex(w, t)]) { fix = false; break; }
      }
      if (fix) m++;
    }
    if (n === 3) return { 6: 'S₃ — symmetric', 3: 'C₃ — cyclic',
                          2: 'C₂ — block-symmetric', 1: '1 — asymmetric' }[m];
    if (n === 2) return m === 2 ? 'S₂ — symmetric' : '1 — asymmetric';
    return 'S₁ — symmetric';
  }

  // ---------- checking -------------------------------------------------
  function monoLines(col, ls) {
    return ls.filter(l => l.points.every(p => col[p] === col[l.points[0]]));
  }
  function rainbowLines(col, ls) {
    return ls.filter(l => new Set(l.points.map(p => col[p])).size === l.points.length);
  }

  // ---------- simplex reduction ---------------------------------------
  function cornerTuples(t, n, K) {
    K = K == null ? n : Math.min(K, n);
    const out = [];
    for (let k = 1; k <= K; k++)
      for (const v of simplex(t, n - k)) {
        const cells = [];
        for (let a = 0; a < t; a++) { const c = v.slice(); c[a] += k; cells.push(c); }
        out.push({ k, v, cells });
      }
    return out;
  }
  function monoCorners(descent, t, n, K) {
    return cornerTuples(t, n, K).filter(ct => {
      const c0 = descent.get(cellKey(ct.cells[0]));
      return ct.cells.every(c => descent.get(cellKey(c)) === c0);
    });
  }

  // ---------- exact backtracking counters ------------------------------
  function countNAE(N, groups, opts) {
    const r = opts.r;
    const at = Array.from({ length: N }, () => []);
    groups.forEach((g, gi) => g.forEach(p => at[p].push(gi)));
    const colour = new Array(N).fill(-1);
    const remaining = groups.map(g => g.length);
    const seenCount = groups.map(() => new Array(r).fill(0));
    const seenDistinct = groups.map(() => 0);
    const forced = opts.forcedEqual || null;
    const forcedKey = forced ? Array.from(forced).sort((a, b) => a - b).join('-') : null;
    const isForcedGroup = groups.map(g =>
      forcedKey !== null && g.slice().sort((a, b) => a - b).join('-') === forcedKey);
    const order = Array.from({ length: N }, (_, i) => i)
      .sort((a, b) => at[b].length - at[a].length);
    let count = 0, nodes = 0, exhausted = true;
    const deadline = opts.deadline || Infinity;
    const maxSol = opts.maxSolutions || Infinity;

    function rec(i) {
      if (!exhausted || count >= maxSol) { exhausted = exhausted && count < maxSol ? exhausted : false; return; }
      if (i === N) { count++; if (opts.onSolution) opts.onSolution(colour.slice()); return; }
      const p = order[i];
      if ((++nodes & 1023) === 0 && Date.now() > deadline) { exhausted = false; return; }
      let choices = null;
      if (forced && forced.has(p)) {
        for (const x of forced) if (colour[x] >= 0) { choices = [colour[x]]; break; }
      }
      for (let c = 0; c < r; c++) {
        if (choices && choices[0] !== c) continue;
        let bad = false;
        for (const gi of at[p]) {
          if (isForcedGroup[gi]) continue;
          if (remaining[gi] === 1 && seenDistinct[gi] === 1 && seenCount[gi][c] > 0) { bad = true; break; }
        }
        if (bad) continue;
        colour[p] = c;
        for (const gi of at[p]) { remaining[gi]--; if (seenCount[gi][c]++ === 0) seenDistinct[gi]++; }
        rec(i + 1);
        colour[p] = -1;
        for (const gi of at[p]) { remaining[gi]++; if (--seenCount[gi][c] === 0) seenDistinct[gi]--; }
        if (!exhausted || count >= maxSol) return;
      }
    }
    rec(0);
    return { count, exhausted: exhausted && count < maxSol, nodes,
             capped: count >= maxSol };
  }

  function countLineFree(t, n, r, family, K, q, budgetMs, maxSolutions, onSolution, forcedEqual) {
    const ls = lines(t, n, family || 'comb', K, q).map(l => l.points);
    return countNAE(Math.pow(t, n), ls,
      { r, deadline: budgetMs ? Date.now() + budgetMs : Infinity,
        maxSolutions, onSolution, forcedEqual });
  }
  function countLineFreeSymmetric(t, n, r, K, budgetMs) {
    const cells = simplex(t, n), idx = new Map();
    cells.forEach((c, i) => idx.set(cellKey(c), i));
    const groups = cornerTuples(t, n, K).map(ct => ct.cells.map(c => idx.get(cellKey(c))));
    return countNAE(cells.length, groups,
      { r, deadline: budgetMs ? Date.now() + budgetMs : Infinity });
  }
  function findLineFree(t, n, r, family, K, q, budgetMs) {
    let sol = null;
    const res = countLineFree(t, n, r, family, K, q, budgetMs, 1, c => { sol = c; });
    return { colouring: sol, searched: res.exhausted || sol !== null };
  }
  function findDiagonalOnly(t, n, r, budgetMs) {
    const diag = new Set();
    for (let a = 1; a <= t; a++) diag.add(wordIndex(new Array(n).fill(a), t));
    let sol = null;
    const res = countLineFree(t, n, r, 'comb', null, null, budgetMs, 1,
      c => { sol = c; }, diag);
    return { colouring: sol, searched: res.exhausted || sol !== null };
  }

  function minMonochromatic(t, n, r, family, K, q, cap) {
    const N = Math.pow(t, n), total = Math.pow(r, N);
    if (total > (cap || 3e6)) return null;
    const ls = lines(t, n, family, K, q);
    let best = Infinity;
    const col = new Array(N).fill(0);
    for (let m = 0; m < total; m++) {
      let x = m;
      for (let i = 0; i < N; i++) { col[i] = x % r; x = (x / r) | 0; }
      let k = 0;
      for (const l of ls) {
        const c0 = col[l.points[0]];
        let mono = true;
        for (const p of l.points) if (col[p] !== c0) { mono = false; break; }
        if (mono && ++k >= best) break;
      }
      if (k < best) { best = k; if (best === 0) break; }
    }
    return best;
  }

  function realizedLevels(t, n, omega) {
    const s = new Set();
    for (const cell of simplex(t, n)) s.add(weightF(omega, cell));
    return Array.from(s).sort((a, b) => a - b);
  }

  // ====================================================================
  // 2026 RESEARCH EXTENSIONS
  // ====================================================================

  // 1. Finite field discrete log ind_g(z) mod (p-1) on F_p^*
  function discreteLogTable(p, g) {
    const ind = new Int32Array(p).fill(-1);
    let cur = 1;
    for (let e = 0; e < p - 1; e++) {
      ind[cur] = e;
      cur = (cur * g) % p;
    }
    return ind;
  }

  // 2. Subgroup m-Fold Cyclic Zipper Theorem verifier (Conditions Z_{p,r}^{(m)} and G)
  function verifyZipper(p, g, r, m, S, eps) {
    if (r % m !== 0 || (p - 1) % r !== 0) {
      return { ok: false, error: 'Require m | r and p ≡ 1 (mod r)' };
    }
    const ind = discreteLogTable(p, g);
    // verify primitive root
    for (let z = 1; z < p; z++) if (ind[z] < 0) return { ok: false, error: 'g not primitive root' };
    const step = r / m;
    const epsArr = eps || S.map(() => 0);
    if (S.length < 3 || epsArr.length !== S.length) {
      return { ok: false, error: 'Require |S| = |eps| >= 3' };
    }
    if (new Set(S.map(x => ((x % p) + p) % p)).size !== S.length) {
      return { ok: false, bad: m * p, error: 'S must have distinct elements mod p' };
    }
    // check s_1 = 0, eps_1 = 0, gcd = 1, and Condition (G) for m >= 2
    let gDiff = m;
    let condGOk = true;
    if (m >= 2) {
      if (S[0] !== 0 || epsArr[0] !== 0) return { ok: false, bad: 1, error: 'Require S[0] = 0 and eps[0] = 0' };
      for (let a = 1; a < S.length; a++) {
        const diff = (((epsArr[a] - epsArr[0]) % m) + m) % m;
        gDiff = gcd(gDiff, diff);
      }
      if (gDiff !== 1) return { ok: false, bad: 1, error: 'gcd(eps differences, m) != 1' };
      for (let q = 1; q < m; q++) {
        const resSet = new Set();
        for (let a = 1; a < S.length; a++) {
          resSet.add((((q * epsArr[a]) % m) + m) % m);
        }
        if (resSet.size < 2) { condGOk = false; break; }
      }
    }
    let bad = 0;
    const badPairs = [];
    for (let q = 0; q < m; q++) {
      for (let y = 0; y < p; y++) {
        let first = -1, dichromatic = false;
        for (let a = 0; a < S.length; a++) {
          const z = (y + S[a]) % p;
          if (z === 0) continue;
          const col = (ind[z] + step * q * epsArr[a]) % r;
          if (first < 0) first = col;
          else if (col !== first) { dichromatic = true; break; }
        }
        if (!dichromatic) {
          bad++;
          if (badPairs.length < 8) badPairs.push({ y, q });
        }
      }
    }
    // CRT lift: w_tilde = w + p * ((eps - w) mod m)  (for m >= 2)
    const crtWeights = m >= 2
      ? S.map((w, a) => w + p * ((((epsArr[a] - w) % m) + m) % m))
      : S.slice();
    return {
      ok: bad === 0 && condGOk,
      condGOk,
      checked: m * p,
      bad,
      badPairs,
      crtWeights,
      modulus: m * p,
      hjBound: m * p + 1,
      kappaBound: m * p - 1,
      ind
    };
  }

  function zipperPalette(p, g, r, m, S, eps) {
    const ind = discreteLogTable(p, g);
    const step = r / m;
    return x => {
      const xm = ((x % p) + p) % p;
      if (m === 1) {
        if (xm !== 0) return ind[xm] % r;
        const q2 = Math.floor(x / p);
        return ((q2 % 2) + 2) % 2;
      }
      const xmodm = ((x % m) + m) % m;
      if (xm !== 0) return (ind[xm] + step * xmodm) % r;
      const q = Math.floor(x / p);
      return (step * ((((q % m) + m) % m))) % r;
    };
  }

  // 3. Polychromatic block verifier & Decoupled Simplex Blow-Up formula
  function verifyPolychromaticBlock(q, g, h, S) {
    const ind = discreteLogTable(q, g);
    let bad = 0;
    for (let y = 0; y < q; y++) {
      let mask = 0;
      for (let a = 0; a < S.length; a++) {
        const z = (y + S[a]) % q;
        const cls = z === 0 ? 0 : (ind[z] % h);
        mask |= (1 << cls);
      }
      if (mask !== (1 << h) - 1) bad++;
    }
    return { ok: bad === 0, checked: q, bad, ind };
  }

  function decoupledBlowupBound(q, h, r, baseHJ, baseKappa) {
    const sBase = r - Math.ceil(r / h);
    return {
      sBase,
      hjBound: q * baseHJ,
      kappaBound: q * (baseKappa + 1) - 1
    };
  }

  // 4. Exact BigInt Frame-Disjointness recursion for HJ(3,r)
  function bpBig(T, P) {
    const q = T / P;
    const rem = T % P;
    const cHigh = ((q + 1n) * q) / 2n;
    const cLow = (q * (q - 1n)) / 2n;
    return rem * cHigh + (P - rem) * cLow;
  }

  function frameRecursionBigInt(blocksInput) {
    const blocks = blocksInput.map(x => BigInt(x));
    const r = blocks.length;
    if (r < 2) return { ok: false, error: 'Need r >= 2 blocks' };
    const rB = BigInt(r);
    const nr = blocks[r - 1];
    let E = ((nr + 1n) * nr / 2n) * rB * (rB - 1n);
    let s = bpBig(nr + 1n, rB);
    const stages = [{ k: 1, nBlock: nr.toString(), E: E.toString(), s: s.toString() }];
    for (let k = 1; k <= r - 2; k++) {
      const R = blocks[r - 1 - k] + 1n;
      const combR2 = (R * (R - 1n)) / 2n;
      const mult = BigInt(r - k - 1);
      const nextE = combR2 * E * mult;
      const nextS = bpBig(s * R, E);
      E = nextE;
      s = nextS;
      stages.push({ k: k + 1, nBlock: blocks[r - 1 - k].toString(), E: E.toString(), s: s.toString() });
    }
    const n1 = blocks[0];
    const lhs = (n1 + 1n) * s;
    const minN1 = s > 0n ? (E / s) : -1n;
    const total = blocks.reduce((acc, v) => acc + v, 0n);
    return {
      ok: s > 0n && lhs > E,
      r,
      total: total.toString(),
      n1: n1.toString(),
      minN1: minN1.toString(),
      lhs: lhs.toString(),
      E_final: E.toString(),
      s_final: s.toString(),
      stages
    };
  }

  function frameR3Compute(n2, n3) {
    const bp = (T, P) => {
      const q = Math.floor(T / P), rem = T % P;
      return rem * (q + 1) * q / 2 + (P - rem) * q * (q - 1) / 2;
    };
    const E1 = (n3 + 1) * n3 / 2 * 6;
    const s1 = bp(n3 + 1, 3);
    const R = n2 + 1;
    const E2 = R * (R - 1) / 2 * E1;
    const s2 = bp(s1 * R, E1);
    if (s2 <= 0) return { valid: false, E1, s1, E2, s2, n1: Infinity, total: Infinity };
    const n1 = Math.floor(E2 / s2);
    return { valid: true, E1, s1, E2, s2, n1, total: n1 + n2 + n3 };
  }

  // 5. Polynomial Hales–Jewett cyclic d-th power subgroup verifier
  function verifyPHJCyclic(P, d, r, S, fStr, emptyCol) {
    // Compute subgroup H_d = { m^d mod P : 1 <= m < P }
    const Hd = new Set();
    for (let m = 1; m < P; m++) {
      let pow = 1;
      for (let i = 0; i < d; i++) pow = (pow * m) % P;
      Hd.add(pow);
    }
    const f = Array.from(fStr, ch => Number(ch));
    let bad = 0;
    for (const h of Hd) {
      for (let b = 0; b < P; b++) {
        const c0 = f[(b + h * S[0]) % P];
        let mono = true;
        for (let i = 1; i < S.length; i++) {
          if (f[(b + h * S[i]) % P] !== c0) { mono = false; break; }
        }
        if (mono) bad++;
      }
    }
    // Check empty-set extension (N = P if emptyCol !== null and emptyCol != f[0])
    const emptyBonus = (emptyCol !== null && emptyCol !== undefined && emptyCol !== f[0]) ? 1 : 0;
    return {
      ok: bad === 0,
      subgroup: Array.from(Hd).sort((a, b) => a - b),
      subgroupSize: Hd.size,
      checked: Hd.size * P,
      bad,
      lowerBound: P + emptyBonus
    };
  }

  // 6. Fast high-dimension Simplex verifiers T_n^(3) and T_n^(4)
  function verifySimplexT3(rows, n) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let corners = 0, bad = 0, firstBad = null;
    for (let k = 1; k <= n; k++) {
      const limA = n - k;
      for (let a = 0; a <= limA; a++) {
        const rowAK = rows[a + k];
        const rowA = rows[a];
        const limB = limA - a;
        for (let b = 0; b <= limB; b++) {
          corners++;
          const c1 = rowAK.charCodeAt(b);
          if (c1 === rowA.charCodeAt(b + k) && c1 === rowA.charCodeAt(b)) {
            bad++;
            if (!firstBad) firstBad = { k, v: [a, b, n - k - a - b], color: c1 - 48 };
          }
        }
      }
    }
    const elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return { ok: bad === 0, corners, bad, firstBad, elapsedMs };
  }

  function t4IndexMap(n) {
    const idx = new Map();
    const cells = [];
    let p = 0;
    for (let a1 = 0; a1 <= n; a1++)
      for (let a2 = 0; a2 <= n - a1; a2++)
        for (let a3 = 0; a3 <= n - a1 - a2; a3++) {
          const a4 = n - a1 - a2 - a3;
          cells.push([a1, a2, a3, a4]);
          idx.set(((a1 * 32 + a2) * 32 + a3), p++);
        }
    return { idx, cells };
  }

  function verifySimplexT4(bits, n, checkC4Flip) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const { idx, cells } = t4IndexMap(n);
    const key = (a1, a2, a3) => (a1 * 32 + a2) * 32 + a3;
    let corners = 0, bad = 0, firstBad = null;
    for (let k = 1; k <= n; k++) {
      for (let a1 = 0; a1 <= n - k; a1++)
        for (let a2 = 0; a2 <= n - k - a1; a2++)
          for (let a3 = 0; a3 <= n - k - a1 - a2; a3++) {
            corners++;
            const c0 = bits.charCodeAt(idx.get(key(a1 + k, a2, a3)));
            if (bits.charCodeAt(idx.get(key(a1, a2 + k, a3))) === c0 &&
                bits.charCodeAt(idx.get(key(a1, a2, a3 + k))) === c0 &&
                bits.charCodeAt(idx.get(key(a1, a2, a3))) === c0) {
              bad++;
              if (!firstBad) firstBad = { k, v: [a1, a2, a3, n - k - a1 - a2 - a3], color: c0 - 48 };
            }
          }
    }
    let c4FlipBad = 0;
    if (checkC4Flip) {
      for (let i = 0; i < cells.length; i++) {
        const [a1, a2, a3, a4] = cells[i];
        const j = idx.get(key(a2, a3, a4));
        if (bits.charCodeAt(i) === bits.charCodeAt(j)) c4FlipBad++;
      }
    }
    const elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return { ok: bad === 0 && c4FlipBad === 0, corners, bad, c4FlipBad, firstBad, elapsedMs };
  }

  // 7. Intrinsic 4-Clique-Coherence: Non-Pencil Plane Triangles in G([t]^n)
  // Theorem: Every non-pencil clique has size 3: {Π(*,v), Π(u,*), Π(*,*)}
  // Total count: C(t,2) * ((t+2)^n - 2*(t+1)^n + t^n)
  function nonPencilTriangleFormula(t, n) {
    return binom(t, 2) * (Math.pow(t + 2, n) - 2 * Math.pow(t + 1, n) + Math.pow(t, n));
  }

  function nonPencilTriangles(t, n) {
    // Enumerate all 2-parameter roots over [t] ∪ {λ1, λ2} with both λ1, λ2 appearing
    // and min I1 < min I2 (ordered), then for each distinct pair u < v in [t], emit the 3 lines.
    // Wait: Π(*,v), Π(u,*), Π(*,*) depends on ordered (u, v) vs unordered {u,v}:
    // Notice swapping λ1 <-> λ2 swaps (u,v) <-> (v,u), so unordered {λ1,λ2} (i.e. ordered min I1 < min I2)
    // with ordered (u, v) u != v gives 2*C(t,2) * (# ordered 2-param planes) = C(t,2)*((t+2)^n - 2(t+1)^n + t^n).
    const combLs = combinatorialLines(t, n);
    const labelToIdx = new Map();
    combLs.forEach((l, i) => labelToIdx.set(l.label, i));
    const syms = t + 2; // 0..t-1 = letters 1..t, t = λ1, t+1 = λ2
    const total = Math.pow(syms, n);
    const root = new Array(n);
    const seen = new Set();
    const out = [];
    for (let code = 0; code < total; code++) {
      let c = code, has1 = false, has2 = false, first1 = -1, first2 = -1;
      for (let i = 0; i < n; i++) {
        root[i] = c % syms; c = (c / syms) | 0;
        if (root[i] === t) { has1 = true; if (first1 < 0) first1 = i; }
        if (root[i] === t + 1) { has2 = true; if (first2 < 0) first2 = i; }
      }
      if (!has1 || !has2 || first1 > first2) continue;
      for (let u = 0; u < t; u++) {
        for (let v = 0; v < t; v++) {
          if (u === v) continue;
          const l1 = root.map(s => s === t ? '∗' : s === t + 1 ? String(v + 1) : String(s + 1)).join('');
          const l2 = root.map(s => s === t ? String(u + 1) : s === t + 1 ? '∗' : String(s + 1)).join('');
          const l3 = root.map(s => s >= t ? '∗' : String(s + 1)).join('');
          const i1 = labelToIdx.get(l1), i2 = labelToIdx.get(l2), i3 = labelToIdx.get(l3);
          const tri = [i1, i2, i3].sort((a, b) => a - b);
          const key = tri.join('-');
          if (seen.has(key)) continue;
          seen.add(key);
          const planeLabel = root.map(s => s === t ? 'λ₁' : s === t + 1 ? 'λ₂' : String(s + 1)).join('');
          out.push({ lines: tri, labels: [l1, l2, l3], plane: planeLabel, u: u + 1, v: v + 1 });
        }
      }
    }
    return out;
  }

  // 8. Exact SOS Quartic Polynomial evaluator for HJ(4,2) <= 6,931
  // P(t) = a(t-v)^2((t-w)^2 + eta), P(t)+t = a(t-r)^2((t-s)^2 + delta)
  function buildSOSQuartic(r, v, w) {
    // From P(t) + t = a(t-r)^2((t-s)^2+delta) and P(t) = a(t-v)^2((t-w)^2+eta):
    // Matching coefficients of t^3, t^2, t^1, t^0 gives unique exact (s, a, eta, delta)
    // Wait: expanding difference (P(t)+t) - P(t) = t:
    // Let's solve the linear system in (c4, c3, c2, c1, c0) directly from tangent conditions:
    // P(v)=0, P'(v)=0, (P+t)(r)=0 => P(r)=-r, (P+t)'(r)=0 => P'(r)=-1,
    // and P(t) = a(t-v)^2((t-w)^2 + eta) has 3 unknowns (a, eta) from P(r)=-r, P'(r)=-1.
    const d = r - v;
    const u = r - w;
    // P(r) = a * d^2 * (u^2 + eta) = -r
    // P'(r) = a * (2*d*(u^2 + eta) + d^2 * 2*u) = -1
    // Substitute a*d^2*(u^2+eta) = -r into P'(r):
    // 2*(-r)/d + 2*a*d^2*u = -1  =>  2*a*d^2*u = 2*r/d - 1  => a = (2*r - d) / (2 * d^3 * u)
    const a = (2 * r - d) / (2 * d * d * d * u);
    const eta = (-r / (a * d * d)) - u * u;
    const evalP = t => a * (t - v) * (t - v) * ((t - w) * (t - w) + eta);
    // Compute polynomial coefficients P(t) = c0 + c1*t + c2*t^2 + c3*t^3 + c4*t^4
    const p2 = v * v, p1 = -2 * v;
    const q0 = w * w + eta, q1 = -2 * w;
    const c4 = a;
    const c3 = a * (q1 + p1);
    const c2 = a * (q0 + p1 * q1 + p2);
    const c1 = a * (p1 * q0 + p2 * q1);
    const c0 = a * (p2 * q0);
    return { r, v, w, a, eta, c0, c1, c2, c3, c4, evalP };
  }

  // 9. Paley graph P(q) & cyclotomic N_0 verifier (Edge World demo)
  function paleyVerify(q) {
    const qr = new Set();
    for (let x = 1; x < q; x++) qr.add((x * x) % q);
    const C0 = Array.from(qr).sort((a, b) => a - b);
    const N0 = C0.filter(x => qr.has((x - 1 + q) % q));
    let n0Edges = 0;
    for (let i = 0; i < N0.length; i++)
      for (let j = i + 1; j < N0.length; j++)
        if (qr.has((N0[j] - N0[i] + q) % q)) n0Edges++;
    return { q, C0, N0, n0Edges, k4Free: n0Edges === 0 };
  }

  return {
    words, wordIndex, typeOf, sigma, simplex, weightF, cellKey, binom, gcd,
    combinatorialLines, unitLines, geometricLines, cyclicLines,
    lines, lineCountFormula, units,
    randomColouring, liftDescent, randomSymmetric, oneWeight, sumType,
    periodic, descentOf, isSymmetric, stabilizerClass,
    monoLines, rainbowLines,
    cornerTuples, monoCorners,
    countLineFree, countLineFreeSymmetric, findLineFree,
    findDiagonalOnly, minMonochromatic, realizedLevels,
    // 2026 extensions
    discreteLogTable, verifyZipper, zipperPalette,
    verifyPolychromaticBlock, decoupledBlowupBound,
    frameRecursionBigInt, frameR3Compute,
    verifyPHJCyclic, verifySimplexT3, verifySimplexT4,
    nonPencilTriangles, nonPencilTriangleFormula,
    buildSOSQuartic, paleyVerify
  };
})();
if (typeof window !== 'undefined') window.HJ = HJ;
if (typeof module !== 'undefined') module.exports = HJ;
