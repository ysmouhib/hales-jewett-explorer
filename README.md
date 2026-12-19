# The Hales–Jewett Explorer v3.0

**An interactive research companion and initiation studio for the Hales–Jewett Theorem, Ramsey Theory, and explicit bounds** — companion to research by **Younes Mouhib** (Independent Researcher · `ysmouhib@gmail.com`): published preprints [arXiv:2606.22155](https://arxiv.org/abs/2606.22155) (v2; superseding v1 with L. Halbeisen and [arXiv:2607.02226](https://arxiv.org/abs/2607.02226)), [arXiv:2611.22205](https://arxiv.org/abs/2611.22205), and [arXiv:2612.00469](https://arxiv.org/abs/2612.00469) (*Upper bounds and bracket ceilings for Hales–Jewett numbers*), together with ongoing Lean 4.35.0 formalizations and post-v1 `v2.7–v3.0` tightenings ([`HJBounds` v3.0.0](https://github.com/ysmouhib/hj-vdw-reproducibility)).

Live site: [ysmouhib.github.io/hales-jewett-explorer](https://ysmouhib.github.io/hales-jewett-explorer/)

[![CI](https://github.com/ysmouhib/hales-jewett-explorer/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ysmouhib/hales-jewett-explorer/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-ysmouhib.github.io-1f6feb)](https://ysmouhib.github.io/hales-jewett-explorer/)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24861932-007ec6.svg)](https://doi.org/10.5281/zenodo.24861932)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

<p align="center">
  <a href="https://ysmouhib.github.io/hales-jewett-explorer/">
    <img src="hj-preview.png" width="960" alt="The Hales–Jewett Explorer v3.0 — 3D Cube Lab, High-Dimensional Simplex Atlas, and Proof Visualizations">
  </a>
</p>

---

## Six Interactive Studios (Dual Mode: **Initiation** & **Research**)

Switch cleanly between **Initiation Mode** (intuition-first guidance, playable puzzles, zero prerequisites) and **Research Mode** (direct access to certificates, Lean 4 / Gershgorin audits, and proof visualizations), in either **Dark** or **Light** themes:

1. **Initiation Path (`#learn`)** — Six interactive animated chapters for newcomers:
   - *Frustration & $R(3,3)=6$*: interactive $K_5$ vs $K_6$ edge-flipping canvas + animated Pigeonhole proof.
   - *Combinatorial vs. Geometric Lines*: interactive root-word wildcard builder (`∗` ascending vs forbidden anti-diagonal).
   - *Play: Hales–Jewett Puzzle*: 3-level playable puzzle ($[3]^2$, $[3]^3$, and unsolvable $\mathbb{Z}_3^2$ cyclic).
   - *The Shadow Principle*: animated projection from cubes $[t]^n$ to 1D arithmetic progressions (Van der Waerden).
   - *Permutation Symmetry & The Simplex Reduction*: animated morph from $[3]^3$ into $T_3^{(3)}$ + compression calculator ($3^{21} \to 253$ cells).
   - *1963–2026 Frontier Launchpad*.

2. **3D Cube Lab (`#cube`)** — Zero-dependency 60fps 3D hypercube studio:
   - Smooth **Cube $[t]^n \leftrightarrow$ Simplex $T_n^{(t)} \leftrightarrow$ 1D Weight Strip** particle morphing.
   - Animated wildcard line tracer ($\tau(1) \to \cdots \to \tau(t)$), camera presets, single/orbit/equivariant painting.
   - All 4 line families (`comb`, `unit`, `geom`, `cyc`), bracket $L^{[K]}$ and interval $L^{(q)}$ restrictions, exact line-count formula verification, Rado system $E_s$ forward vs. reflected homothet scanner, 13 presets (including Gen. Rabung $p=13$ and $m=3$ Zipper $p=37$), and exact in-browser backtracking counters (`1644`, `36`, `6456`, min-mono `2`).

3. **Simplex Atlas (`#simplex`)** — High-dimensional simplex certificate verifier:
   - Explore and **zero-trust re-verify directly in your browser** simplex witnesses:
     - $T_{21}^{(3)}$ ($r=3$, 253 cells, 1,771 corners $\implies \mathrm{HJ}(3,3) \ge 22$)
     - $T_{53}^{(3)}$ ($r=4$, 1,485 cells, 26,235 corners $\implies \mathrm{HJ}(3,4) \ge 54$)
     - $T_{85}^{(3)}$ ($r=5$, 3,741 cells, 105,995 corners $\implies \mathrm{HJ}(3,5) \ge 86$)
     - $T_{119}^{(3)}$ ($r=6$, 7,260 cells, 287,980 corners $\implies \mathrm{HJ}(3,6) \ge 120$; pigeonhole blow-up of $T_{53}^{(3)}$ gives $\mathrm{HJ}(3,6) \ge 162$)
     - $T_{173}^{(3)}$ ($r=7$, 15,225 cells, 877,975 corners $\implies \mathrm{HJ}(3,7) \ge 174$)
     - $T_{13}^{(4)}$ Pure $C_4$-flip & 26-periodic $\omega=(0,2,3,5)$ (560 cells, 1,820 corners $\implies \mathrm{HJ}(4,2) \ge 14$)
   - Animate $120^\circ$ rotational equivariance, sweep corner scales $k$, or **click any cell to mutate it** and highlight monochromatic corner triangles.

4. **Animated Proofs (`#proofs`)** — Seven interactive proof visualizations:
   - **B1 (`HJ(4, 2) ≤ 67`, `κ_all(4, 2) ≤ 33`, `HJ_sym(4, 2) ≤ 36`, Zero-SAT Lean `κ_sym(4, 2) ≤ 17`):** Visualizes the descent from Lavrov ($10^{11}$) and pure Lean 4 rational Fejér bounds (`HJ ≤ 10,688`, `HJ_sym ≤ 1,266`, `κ_all ≤ 45`, `κ_sym ≤ 19`) through 2-anchor chain parity + odd-parity completion (`HJ(4, 2) ≤ 67`), general odd-sum Fejér–Riesz + chain SOS (`κ_all(4, 2) ≤ 33`, `HJ^[34] ≤ 4,452`), 3D `S₄`-block odd-parity (`HJ_sym(4, 2) ≤ 36`), BW-20 DP (`HJ_sym^[20] ≤ 192`), and pure-kernel Zero-SAT `F₂`-cohomology (`κ_sym(4, 2) ≤ 17`, `HJ_sym^[18..20] ≤ 2,033/1,190/284`).
   - **B2 (`m`-Fold Cyclic Zippers):** Live $\mathbb{F}_p \times \mathbb{Z}_m$ wheel animator across all **23** Condition-(G) certificates (`HJ(4, 5) ≥ 1,556`, `HJ(4, 9) ≥ 22,468`).
   - **B3 (Decoupled Simplex Blow-Up):** Visual proof of $\pi_q : T_n^{(t)} \to T_{\lfloor n/q \rfloor}^{(t)}$ and the **160-cell** algebraic cascade (`3 ≤ t ≤ 22, 2 ≤ r ≤ 9`, **387** blocks: `142` PR, `110` Kneser co-arc, `2` round-robin palettes, prime-power shells & CRT wedges, `33` cyclotomic/2-orbit Rabung), reaching `HJ(22, 2) ≥ 1.732 × 10¹¹` and `HJ(22, 9) ≥ 6.2874 × 10³⁵`.
   - **B4 (`HJ(3, r)` Frame Disjointness & Harmonic Gaps):** Interactive `(n₂, n₃)` heatmap for `HJ(3, 3) ≤ HJ^[554](3, 3) ≤ 571`, `HJ(3, r) < r^(2^r)` (`r ≥ 4`), exact `BigInt` verifiers for `r = 2..6`, `κ_all(3, 4) ≤ 21,667,260`, and `κ_all(3, 5) ≤ 3.2400887 × 10¹⁸`.
   - **B5 (Weil Greedy & Fourier-$L^1$):** Sharpened Weil primes (`t = 8..20`), $\operatorname{SNR}(P) \le ((M-2)2^{M-1}+1)^{-1}$, and Green's corner-free lower bound alongside quasipolynomial symmetric upper bounds.
   - **B6 ($S_4 \times \mathbb{Z}_2$ Equivariant SAT Atlas):** Repository-backed equivariant table on `T₁₃..T₁₅^(4)` (`C₄`-flip SAT on `T₁₃` in Lean Tier 1, UNSAT on `T₁₄` via offline 64-cube RUP log), `T₁₄^(4)` `D ≤ 20` LRAT ledger, `T₁₀^(4) ALL-T2-AMO`, and the **43-record** extinction BDRUP suite (`769,012` RUP steps).
   - **B7 (Polynomial Hales–Jewett & Diagonal Shadow):** Interactive Diagonal Shadow ($\gamma^2 \cap \Delta = \gamma$), cyclic `H_d` subgroups (`PHJ(2,2;3) ≥ 42`, `PHJ(2,2;4) ≥ 98`, `PHJ(2,3;3) ≥ 74`), and exact small PHJ thresholds (`PHJ(1,2;2) = 3`).

5. **Forcing Graphs & Two Worlds (`#graphs`)** — Live synced with Cube Lab: line intersection graph $G([t]^n)$ (Intrinsic 4-Clique-Coherence), corner hypergraph $\mathcal{C}_n^{(t)}$, Two Worlds / Rado–Deuber Join map, and live Paley `P(17)` verifier for $R(4, 4) = 18$.

6. **Records & Vault (`#records`)** — Searchable Master Bounds Table (diagonal, symmetric, bracket, off-diagonal `HJ_off` / `HJ_{sym,off}`, `HJ_sym^±(3,3) ≤ 144`, `κ_sym^±(3,3) ≤ 58`, `τ_max(3,3) ≤ 40`, `W_{148} ⊆ ℤ₄⁴` with density `37/64 > 9/16`), Open Problems, BibTeX export, Python/Lean reproducibility commands, and dedicated [`datasets.html`](datasets.html) Full Dataset & Certificates directory (across all five trust tiers).

---

## Local Testing & Verification

Zero build step required — open `index.html` directly or serve via `python -m http.server`.

```bash
# Python verification battery (stdlib only, Python >= 3.9)
cd python && python3 test_hj.py && python3 examples.py

# JavaScript unit tests (core, bounds checks, and Rado extras)
node js/test-core.js
node js/test-extras.js
```
