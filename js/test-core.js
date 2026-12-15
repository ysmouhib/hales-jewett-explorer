'use strict';
const HJ = require('./hj-core.js');
let ok = 0;
function check(name, cond) {
  console.log(`[${cond ? 'PASS' : 'FAIL'}] ${name}`);
  if (!cond) process.exit(1); ok++;
}
const setOf = ls => new Set(ls.map(l => l.key));
const subset = (a, b) => [...a].every(x => b.has(x));

// 1. counts vs formulas + containments
for (const t of [2, 3, 4]) for (const n of [1, 2, 3]) {
  for (const fam of ['comb', 'unit', 'geom', 'cyc'])
    check(`count ${fam} t=${t} n=${n}`,
      HJ.lines(t, n, fam).length === HJ.lineCountFormula(t, n, fam));
  const comb = setOf(HJ.lines(t, n, 'comb')), unit = setOf(HJ.lines(t, n, 'unit')),
        geom = setOf(HJ.lines(t, n, 'geom')), cyc = setOf(HJ.lines(t, n, 'cyc'));
  check(`containments t=${t} n=${n}`,
    subset(comb, unit) && subset(unit, cyc) && subset(geom, cyc) && subset(comb, geom));
  if (t === 2) check(`t=2 family coincidence n=${n}`,
    unit.size === geom.size && geom.size === cyc.size && subset(unit, cyc) && subset(geom, cyc));
}

// bracket / interval sanity on [3]^3
const l33 = HJ.lines(3, 3, 'comb');
check('L^[1]([3]^3) = 27', l33.filter(l => l.active.length <= 1).length === 27);
check('interval: only active {0,2} is 2-fold',
  l33.filter(l => l.nIntervals > 1).every(l => l.active.join(',') === '0,2'));

// 2. certificates
const mono = (col, t, n, fam, K, q) => HJ.monoLines(col, HJ.lines(t, n, fam || 'comb', K, q)).length;
const halb = HJ.sumType(3, 3, s => Math.floor((s % 4) / 2));
check('symmetric 2-coloring ⌊(σ mod 4)/2⌋ line-free on [3]^3', mono(halb, 3, 3) === 0);
check('⌊(σ mod 4)/2⌋ witness is symmetric', HJ.isSymmetric(halb, 3, 3));
for (const r of [2, 3, 4])
  check(`modular sum σ mod ${r} on [2]^${r - 1}`,
    mono(HJ.sumType(2, r - 1, s => s % r), 2, r - 1) === 0);
const psi13 = HJ.periodic([1,0,0,1,0,1,0,0,1,2,2,2,2]);
check('arXiv:2606.22155 (0,5,7)/ψ13 line-free on [3]^3',
  mono(HJ.oneWeight(3, 3, [0,5,7], psi13), 3, 3) === 0);
const chi0 = x => [4,5,7,9,11,12].includes(((x % 13) + 13) % 13) ? 1 : 0;
check('arXiv:2606.22155 (0,2,3,5)/χ0 line-free on [4]^3',
  mono(HJ.oneWeight(4, 3, [0,2,3,5], chi0), 4, 3) === 0);
const rec26 = HJ.periodic([1,0,1,0,0,1,1,1,1,0,0,1,0,0,0,1,0,0,1,1,1,1,0,0,1,0]);
check('arXiv:2606.22155 record palette (mod 26) line-free on [4]^3',
  mono(HJ.oneWeight(4, 3, [0,2,3,5], rec26), 4, 3) === 0);
check('12-periodic sum palette line-free on [3]^3',
  mono(HJ.sumType(3, 3, HJ.periodic([2,0,1,2,1,1,0,1,2,0,0,2])), 3, 3) === 0);
for (const t of [3, 4]) {
  const col = HJ.words(t, 2).map(w => ((w[0] % t) + (w[1] % t)) % t <= 1 ? 1 : 0);
  check(`(i+j) mod ${t} ∈ {0,1} unit-line-free on Z_${t}^2`, mono(col, t, 2, 'unit') === 0);
}
const par43 = HJ.sumType(4, 3, s => s % 2);
check('parity σ mod 2 avoids L^[1] on [4]^3', mono(par43, 4, 3, 'comb', 1) === 0);
check('… but not L^[2]', mono(par43, 4, 3, 'comb', 2) > 0);
// T21^(3) monotonicity slice
const tail = { 18: '1001', 19: '120', 20: '20', 21: '0' };
const d = new Map();
for (const cell of HJ.simplex(3, 3)) d.set(HJ.cellKey(cell), +tail[18 + cell[0]][cell[1]]);
check('T21^(3) monotonicity slice line-free on [3]^3', mono(HJ.liftDescent(d, 3, 3), 3, 3) === 0);

// 3. Simplex reduction equivalence on random symmetric colourings
let lemmaOK = true;
for (let trial = 0; trial < 200; trial++) {
  const t = 2 + (trial % 3), n = 1 + ((trial * 7) % 3), r = 2 + (trial % 2);
  const col = HJ.randomSymmetric(t, n, r);
  const desc = HJ.descentOf(col, t, n);
  const g = new Set(HJ.monoLines(col, HJ.lines(t, n, 'comb'))
                      .map(l => l.invariant.k + '|' + l.invariant.v.join(',')));
  const s = new Set(HJ.monoCorners(desc, t, n).map(ct => ct.k + '|' + ct.v.join(',')));
  if (g.size !== s.size || ![...g].every(x => s.has(x))) { lemmaOK = false; break; }
}
check('simplex reduction: mono line invariants = mono corners (200 trials)', lemmaOK);
for (const t of [2, 3, 4]) for (const n of [1, 2, 3])
  check(`#corner tuples = C(n+t−1, t) at t=${t}, n=${n}`,
    HJ.cornerTuples(t, n).length === HJ.binom(n + t - 1, t));

// 4. census (arXiv:2606.22155)
let r1 = HJ.countLineFree(3, 3, 2, 'comb');
check(`census: ${r1.count} line-free 2-colourings of [3]^3 = 1644`,
  r1.exhausted && r1.count === 1644);
let r2 = HJ.countLineFreeSymmetric(3, 3, 2);
check(`census: ${r2.count} symmetric = 36`, r2.exhausted && r2.count === 36);
const tally = {};
HJ.countLineFree(3, 3, 2, 'comb', null, null, null, null, c => {
  const k = HJ.stabilizerClass(c, 3, 3).split(' ')[0];
  tally[k] = (tally[k] || 0) + 1;
});
check(`census stabilizers ${JSON.stringify(tally)}`,
  tally['S₃'] === 36 && tally['C₂'] === 504 && tally['C₃'] === 24 && tally['1'] === 1080);
const diag = new Set([0, 1, 2].map(a => HJ.wordIndex([a + 1, a + 1, a + 1], 3)));
let r3 = HJ.countLineFree(3, 3, 2, 'comb', null, null, null, null, null, diag);
check(`census: ${r3.count} diagonal-only = 6456`, r3.exhausted && r3.count === 6456);

// 5. cyclic numbers at (3,2)
check('Z_3^2 has 12 cyclic lines', HJ.lines(3, 2, 'cyc').length === 12);
let free22 = HJ.findLineFree(3, 2, 2, 'cyc');
check('HJ_cyc(3,2)=2: no cyclic-line-free 2-colouring of Z_3^2',
  free22.colouring === null && free22.searched);
check('min mono cyclic lines on Z_3^2 = 2 (exhaustive)',
  HJ.minMonochromatic(3, 2, 2, 'cyc') === 2);
check('Z_3^1 cyclic-line-free 2-colourable',
  HJ.findLineFree(3, 1, 2, 'cyc').colouring !== null);

// 6. finders
const f = HJ.findLineFree(3, 3, 2, 'comb');
check('finder produces a line-free colouring of [3]^3',
  f.colouring && mono(f.colouring, 3, 3) === 0);
const dOnly = HJ.findDiagonalOnly(3, 3, 2);
check('diagonal-only finder works',
  dOnly.colouring &&
  HJ.monoLines(dOnly.colouring, HJ.lines(3, 3, 'comb')).length === 1 &&
  HJ.monoLines(dOnly.colouring, HJ.lines(3, 3, 'comb'))[0].active.length === 3);

// 7. levels
check('realized levels of (0,1,29) on T_3 injective (radix)',
  HJ.realizedLevels(3, 3, [0, 1, 29]).length === HJ.simplex(3, 3).length);

// 8. 2026 Certificate & Bounds extensions
const HJ_DATA = require('./data-2026.js');

// 8a. Subgroup m-fold cyclic zippers (verify all 23 certificates)
let allZipOk = HJ_DATA.zippers.length === 23;
for (const z of HJ_DATA.zippers) {
  const res = HJ.verifyZipper(z.p, z.g, z.r, z.m, z.S, z.epsilon);
  if (!res.ok || res.hjBound !== z.HJ_lower_bound) { allZipOk = false; break; }
}
check(`Bounds 2026: all ${HJ_DATA.zippers.length} m-fold cyclic zipper certs verified`, allZipOk);

// 8b. Polychromatic blocks, Decoupled Blow-Up & 160-Cell Cascade (142 PR blocks + 160 cells)
let allBlocksOk = HJ_DATA.polychromatic_blocks.length === 142;
for (const b of HJ_DATA.polychromatic_blocks) {
  if (!HJ.verifyPolychromaticBlock(b.q, b.g, b.h, b.S).ok) allBlocksOk = false;
}
check(`Bounds 2026: all ${HJ_DATA.polychromatic_blocks.length} power-residue polychromatic blocks verified`, allBlocksOk);
const bu86 = HJ.decoupledBlowupBound(109, 3, 6, 16012002, 16008000);
check('Bounds 2026: HJ(8,6) ≥ 1,745,308,218 blow-up formula',
  bu86.hjBound === 1745308218 && bu86.kappaBound === 1744872108);
const bu125 = HJ.decoupledBlowupBound(31, 5, 5, 13705803448, 13705666378);
check('Bounds 2026: HJ(12,5) ≥ 424,879,906,888 blow-up formula',
  bu125.hjBound === 424879906888 && bu125.kappaBound === 424875657748);
const bu229 = 121n * 5196204577021228000061291143990232n;
check('Bounds 2026: BigInt SWP_Pig_p11_h9_k2 gives HJ(22,9) ≥ 628,740,753,819,568,588,007,416,228,422,818,072',
  bu229 === 628740753819568588007416228422818072n);
let allBlowupsExact = HJ_DATA.blowups.length >= 116;
for (const bu of HJ_DATA.blowups) {
  const sReq = bu.r - Math.ceil(bu.r / bu.h);
  const hjBig = BigInt(bu.HJ_str.replace(/,/g, ''));
  const baseBig = BigInt(bu.base_HJ_str.replace(/,/g, ''));
  if (sReq < bu.s_base_colours || BigInt(bu.q) * baseBig !== hjBig) { allBlowupsExact = false; break; }
  if (bu.kappa_ow_str != null && bu.base_kappa_ow_str != null) {
    const kapBig = BigInt(bu.kappa_ow_str.replace(/,/g, ''));
    const baseKapBig = BigInt(bu.base_kappa_ow_str.replace(/,/g, ''));
    const wantKap = BigInt(bu.q) * (baseKapBig + 1n) - 1n;
    if (kapBig !== wantKap) { allBlowupsExact = false; break; }
  }
}
check(`Bounds 2026: all ${HJ_DATA.blowups.length} decoupled blow-up factorizations exact in BigInt`, allBlowupsExact);
const chainMap = new Map();
for (const c of HJ_DATA.blowup_chain) chainMap.set(`${c.t},${c.r}`, c);
let chainOk = HJ_DATA.blowup_chain.length === 160 &&
  chainMap.get('6,7').HJ_str === '8872920' && chainMap.get('6,7').kappa_ow_str === null &&
  chainMap.get('10,2').HJ_str === '41750' &&
  chainMap.get('18,9').HJ_str === '19815030943468272929043691410' &&
  chainMap.get('22,9').HJ_str === '628740753819568588007416228422818072';
for (const c of HJ_DATA.blowup_chain) {
  if (c.step && c.step.type === 'block') {
    const baseHJ = c.step.s === 1 ? 1n : BigInt(chainMap.get(`${c.t},${c.step.s}`).HJ_str);
    if (BigInt(c.step.q) * baseHJ !== BigInt(c.HJ_str)) { chainOk = false; break; }
  }
}
check(`Bounds 2026: unified ${HJ_DATA.blowup_chain.length}-cell (3≤t≤22, 2≤r≤9) blow-up cascade exact in BigInt`, chainOk);

// 8c. Exact BigInt Frame-Disjointness upper bounds for r = 2..6
let allFramesOk = true;
for (const fr of HJ_DATA.frames) {
  const res = HJ.frameRecursionBigInt(fr.blocks);
  if (!res.ok || res.total !== fr.upper_bound) allFramesOk = false;
}
check('Bounds 2026: all 5 BigInt Frame upper bounds (r=2..6, HJ(3,3)≤571..HJ(3,6)≤2.58e43) verified', allFramesOk);

// 8d. Polynomial HJ cyclic certificates
let allPhjOk = true;
for (const c of HJ_DATA.phj.cyclic) {
  const res = HJ.verifyPHJCyclic(c.P, c.d, c.r, c.S, c.f, c.empty);
  if (!res.ok) allPhjOk = false;
}
check(`Bounds 2026: all ${HJ_DATA.phj.cyclic.length} cyclic PHJ certs verified`, allPhjOk);

// 8e. Intrinsic 4-clique-coherence: non-pencil plane triangles in G([t]^n)
for (const [t, n] of [[2, 2], [2, 3], [3, 2], [3, 3], [4, 2]]) {
  const tris = HJ.nonPencilTriangles(t, n);
  check(`Bounds 2026: non-pencil triangles in G([${t}]^${n}) = ${tris.length}`,
    tris.length === HJ.nonPencilTriangleFormula(t, n));
}

// 8f. High-dimension Simplex certificates (T21, T53, T85, T13 C4-flip)
const t21 = HJ_DATA.simplices.find(s => s.id === 'T21_33');
const v21 = HJ.verifySimplexT3(t21.rows, t21.n);
check(`2026 Simplex T21^(3): ${v21.corners} corners verified, 0 mono`, v21.ok && v21.corners === 1771);

const t53 = HJ_DATA.simplices.find(s => s.id === 'T53_34');
const v53 = HJ.verifySimplexT3(t53.rows, t53.n);
check(`2026 Simplex T53^(3): ${v53.corners} corners verified, 0 mono`, v53.ok && v53.corners === 26235);

const t13 = HJ_DATA.simplices.find(s => s.id === 'T13_42_C4');
const v13 = HJ.verifySimplexT4(t13.bits, t13.n, true);
check(`2026 Simplex T13^(4) C4-flip: ${v13.corners} corners + C4-flip verified`, v13.ok && v13.corners === 1820);

// 8g. Paley P(17) verification (Edge World demo)
const p17 = HJ.paleyVerify(17);
check('Edge World Paley P(17): N_0={2,9,16} independent → R(4,4)=18', p17.k4Free && p17.N0.join(',') === '2,9,16');

// ── 9. Cycle 3 Negative, Frame Minimizer & Lean Parity Checks ────────────
// 9a. Corrupted witnesses must fail
const t21AllZero = t21.rows.map(row => '0'.repeat(row.length));
const v21Neg = HJ.verifySimplexT3(t21AllZero, 21);
check('Negative verifySimplexT3 rejects all-zero T21', !v21Neg.ok && v21Neg.bad > 0);

const vT4Zero = HJ.verifySimplexT4('0'.repeat(560), 13, false);
check('Negative verifySimplexT4 rejects all-zero T13^(4)', !vT4Zero.ok && vT4Zero.bad > 0);

const t13Flip0 = (t13.bits[0] === '0' ? '1' : '0') + t13.bits.slice(1);
const v13Flip0 = HJ.verifySimplexT4(t13Flip0, 13, true);
check('Negative verifySimplexT4 rejects single-bit flip on T13 C4-flip', !v13Flip0.ok && (v13Flip0.c4FlipBad > 0 || v13Flip0.bad > 0));

const z0 = HJ_DATA.zippers[0];
const z0Bad = HJ.verifyZipper(z0.p, z0.g, z0.r, z0.m, [0, 0, 0, 0], z0.epsilon);
check('Negative verifyZipper rejects degenerate S=[0,0,0,0]', !z0Bad.ok && z0Bad.bad > 0);
const zNoG = HJ.verifyZipper(13, 2, 4, 4, [0, 1, 2, 3], [0, 1, 3, 1]);
check('Negative verifyZipper rejects (Z)+gcd=1 tuple failing Condition (G) at q=2', !zNoG.ok && zNoG.bad === 0 && zNoG.condGOk === false);

const pbBad = HJ.verifyPolychromaticBlock(13, 2, 3, [0]);
check('Negative verifyPolychromaticBlock rejects S=[0]', !pbBad.ok && pbBad.bad > 0);

const phj0 = HJ_DATA.phj.cyclic[0];
const phjBad = HJ.verifyPHJCyclic(phj0.P, phj0.d, phj0.r, phj0.S, '0'.repeat(phj0.P), phj0.empty);
check('Negative verifyPHJCyclic rejects all-zero f', !phjBad.ok && phjBad.bad > 0);

// 9b. Single-cell mutation on T21 cross-checked against brute-force corner recount
const t21Mut = t21.rows.slice();
const mutOrig = t21Mut[5][3];
t21Mut[5] = t21Mut[5].slice(0, 3) + (mutOrig === '0' ? '1' : '0') + t21Mut[5].slice(4);
const v21Mut = HJ.verifySimplexT3(t21Mut, 21);
let bruteBad21 = 0;
for (let k = 1; k <= 21; k++) {
  for (let a = 0; a <= 21 - k; a++) {
    for (let b = 0; b <= 21 - k - a; b++) {
      const x0 = t21Mut[a + k][b], x1 = t21Mut[a][b + k], x2 = t21Mut[a][b];
      if (x0 === x1 && x1 === x2) bruteBad21++;
    }
  }
}
check(`Single-mutation T21 cross-check: verifySimplexT3 (${v21Mut.bad}) === brute (${bruteBad21})`, v21Mut.bad === bruteBad21 && !v21Mut.ok && bruteBad21 > 0);

// 9c. Exhaustive frameR3Compute minimizers
let minFrTotal = Infinity;
const minFrPairs = [];
for (let n2 = 45; n2 <= 150; n2++) {
  for (let n3 = 20; n3 <= 80; n3++) {
    const res = HJ.frameR3Compute(n2, n3);
    if (!res.valid) continue;
    if (res.total < minFrTotal) { minFrTotal = res.total; minFrPairs.length = 0; minFrPairs.push(`${n2},${n3}`); }
    else if (res.total === minFrTotal) minFrPairs.push(`${n2},${n3}`);
  }
}
check('Frame recursion minimum over [45..150]x[20..80] is 571 across 46 pairs incl. (85,40)',
  minFrTotal === 571 && minFrPairs.length === 46 && minFrPairs.includes('85,40'));

// 9d. SOS Quartic Q0 parity against Lean HJBounds/SOSQuartic.lean exact integers
const q0D = 28717796530177908398437500000000000;
const q0LeanInts = [
  5742906785659060207031250000000000,
  -12756182150348138671875000000000000,
  9291681368943603515625000000000000,
  -2452420361328125000000000000000000,
  212294006347656250000000000000000
];
const q0Computed = HJ.buildSOSQuartic(-1671 / 2500, 279 / 250, 233 / 50);
const q0Keys = ['c0', 'c1', 'c2', 'c3', 'c4'];
const sosParityOk = q0Keys.every((k, idx) => {
  const target = q0LeanInts[idx] / q0D;
  return Math.abs(q0Computed[k] - target) / Math.abs(target) < 1e-12;
});
check('SOS Quartic Q0 c0..c4 match SOSQuartic.lean exact rationals (<1e-12 rel)', sosParityOk);

// 9e. Lean Witnesses.lean parity for T13 C4-flip (t13C4Bits)
const leanT13Hex = 0xe6e9ac170c530d736c32339b61dd614ceb0eab01afa2ec1bac06aecb86ac1a6c86ead61878dd8355b0cddac30dd8f1ab06bb619ab5861bb7602b1ab87ab611b95c61bb76361an;
let leanT13BitsStr = '';
for (let a = 0; a <= 13; a++) {
  const m = 13 - a;
  for (let b = 0; b <= m; b++) {
    for (let c = 0; c <= m - b; c++) {
      const idx = (560 - (14 - a) * (15 - a) * (16 - a) / 6) + b * (2 * (m + 1) - b + 1) / 2 + c;
      leanT13BitsStr += ((leanT13Hex >> BigInt(idx)) & 1n).toString();
    }
  }
}
check('Lean Witnesses.lean t13C4Bits equals T13_42_C4.bits bit-for-bit', leanT13BitsStr === t13.bits);

// 9f. Lean Witnesses.lean checkOW42 (0,1,5,6) positive + negative flip check
const leanOwBits = 0x53c89e54f2a7953c89e4n;
const ow42Ok = bitsVal => {
  for (let k = 1; k <= 13; k++) {
    const maxB = 6 * (13 - k);
    for (let b = 0; b <= maxB; b++) {
      const c0 = (bitsVal >> BigInt(b)) & 1n;
      const c1 = (bitsVal >> BigInt(b + k)) & 1n;
      const c2 = (bitsVal >> BigInt(b + 5 * k)) & 1n;
      const c3 = (bitsVal >> BigInt(b + 6 * k)) & 1n;
      if (c0 === c1 && c1 === c2 && c2 === c3) return false;
    }
  }
  return true;
};
let owFlipBit = -1;
for (let bit = 0; bit < 79; bit++) {
  if (!ow42Ok(leanOwBits ^ (1n << BigInt(bit)))) { owFlipBit = bit; break; }
}
check(`Lean Witnesses.lean ow42Bits (0,1,5,6) verified + bit-${owFlipBit} flip fails check`, ow42Ok(leanOwBits) && owFlipBit >= 0);

// 9g. Browser Studio IIFE Evaluation & HJ_DATA UI Schema Integrity
{
  const fs = require('fs');
  const path = require('path');
  const vm = require('vm');
  const jsDir = __dirname;
  const stubEl = () => ({
    style: {},
    dataset: {},
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    addEventListener() {},
    setAttribute() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getContext: () => null
  });
  const win = {
    HJ,
    HJ_DATA,
    HJExtras: null,
    location: { search: '', hash: '' },
    history: { replaceState() {} },
    document: {
      documentElement: stubEl(),
      activeElement: { tagName: 'BODY' },
      addEventListener() {},
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => []
    },
    addEventListener() {},
    dispatchEvent() {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    devicePixelRatio: 1,
    URLSearchParams
  };
  win.window = win;
  win.document = win.document;
  const ctx = vm.createContext(Object.assign(Object.create(globalThis), win));
  const uiFiles = [
    'extras.js',
    'renderer-3d.js',
    'studio-learn.js',
    'studio-cube.js',
    'studio-simplex.js',
    'studio-proofs.js',
    'studio-graphs.js',
    'studio-records.js',
    'app.js'
  ];
  let allLoaded = true;
  for (const fname of uiFiles) {
    try {
      const code = fs.readFileSync(path.join(jsDir, fname), 'utf8');
      vm.runInContext(code, ctx, { filename: fname });
    } catch (err) {
      console.error(`[FAIL] Loading ${fname}: ${err.stack || err.message}`);
      allLoaded = false;
    }
  }
  const expectedGlobals = ['StudioLearn', 'StudioCube', 'StudioSimplex', 'StudioProofs', 'StudioGraphs', 'StudioRecords', 'HJApp'];
  const globalsPresent = expectedGlobals.every(g => ctx.window[g] && typeof ctx.window[g] === 'object');
  check('All 9 browser UI scripts parse & register window.* studios without error', allLoaded && globalsPresent);
  const wf = HJ_DATA.hj42_upper && HJ_DATA.hj42_upper.audit && HJ_DATA.hj42_upper.audit.waterfall;
  check('HJ_DATA v2.18.0 waterfall includes 67, 36, and Wave-7 192 milestones',
    HJ_DATA.version === '2.18.0' && Array.isArray(wf) &&
    wf.some(s => s.n === 67) && wf.some(s => s.n === 36) && wf.some(s => s.n === 192));
}

console.log(`\nAll ${ok} checks passed.`);
