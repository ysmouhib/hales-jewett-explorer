# The Hales–Jewett Explorer v2.0

**A dual-audience interactive research observatory and beginner initiation studio for the Hales–Jewett Theorem, Ramsey Theory, and the November 2026 breakthroughs** — companion to the research corpus of **Y. Mouhib** (ETH Zürich, 2026; [arXiv:2606.22155](https://arxiv.org/abs/2606.22155), [arXiv:2611.22205](https://arxiv.org/abs/2611.22205), and Lean 4.35.0 `HJBounds`).

Live site: **https://ysmouhib.github.io/hales-jewett-explorer/**

[![CI](https://github.com/ysmouhib/hales-jewett-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/ysmouhib/hales-jewett-explorer/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-ysmouhib.github.io-1f6feb)](https://ysmouhib.github.io/hales-jewett-explorer/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

<p align="center">
  <a href="https://ysmouhib.github.io/hales-jewett-explorer/">
    <img src="hj-preview.png" width="960" alt="The Hales–Jewett Explorer v2.0 — 3D Cube Lab, High-Dimensional Simplex Atlas, and Animated 2026 Breakthrough Proofs">
  </a>
</p>

---

## Six Interactive Studios (Dual Mode: **Initiation** & **Research**)

Switch seamlessly between **Initiation Mode** (intuition-first guidance, playable puzzles, zero prerequisites) and **Research Mode** (direct access to November 2026 certificates, Lean 4 / Gershgorin audits, and animated proof studios), in either **Observatory Dark** or **Monograph Light** themes:

1. **Initiation Path (`#learn`)** — Six interactive animated chapters for newcomers:
   - *Frustration & $R(3,3)=6$*: interactive $K_5$ vs $K_6$ edge-flipping canvas + animated Pigeonhole proof.
   - *Combinatorial vs. Geometric Lines*: interactive root-word wildcard builder (`∗` ascending vs forbidden anti-diagonal).
   - *Play "Beat Hales–Jewett!"*: 3-level playable puzzle ($[3]^2$, $[3]^3$, and unwinnable $\mathbb{Z}_3^2$ cyclic).
   - *The Shadow Principle*: animated projection from cubes $[t]^n$ to 1D arithmetic progressions (Van der Waerden).
   - *Boson Symmetry & The Simplex Collapse*: animated morph from $[3]^3$ into $T_3^{(3)}$ + compression calculator ($3^{21} \to 253$ cells).
   - *1963–2026 Frontier Launchpad*.

2. **3D Cube Lab (`#cube`)** — Zero-dependency 60fps 3D hypercube studio:
   - Smooth **Cube $[t]^n \leftrightarrow$ Simplex $T_n^{(t)} \leftrightarrow$ 1D Weight Strip** particle morphing.
   - Animated wildcard line tracer ($\tau(1) \to \cdots \to \tau(t)$), camera presets, single/orbit/equivariant painting.
   - All 4 line families (`comb`, `unit`, `geom`, `cyc`), bracket $L^{[K]}$ and interval $L^{(q)}$ restrictions, live §6.1 formula verification, Rado system $E_s$ forward vs. reflected homothet scanner, 13 presets (including 2026 Generalized Rabung $p=13$ and $m=3$ Zipper $p=37$), and exact in-browser backtracking counters (`1644`, `36`, `6456`, min-mono `2`).

3. **Simplex Atlas (`#simplex`)** — Live high-dimensional record observatory:
   - Explore and **zero-trust re-verify directly in your browser** the real 2026 record simplices:
     - $T_{21}^{(3)}$ ($r=3$, 253 cells, 1,771 corners $\implies \mathrm{HJ}(3,3) \ge 22$)
     - $T_{53}^{(3)}$ ($r=4$, 1,485 cells, 26,235 corners $\implies \mathrm{HJ}(3,4) \ge 54$)
     - $T_{85}^{(3)}$ ($r=5$, 3,741 cells, 105,995 corners $\implies \mathrm{HJ}(3,5) \ge 86$)
     - $T_{119}^{(3)}$ ($r=6$, 7,260 cells, 287,980 corners $\implies \mathrm{HJ}(3,6) \ge 120$)
     - $T_{173}^{(3)}$ ($r=7$, 15,225 cells, 877,975 corners $\implies \mathrm{HJ}(3,7) \ge 174$)
     - $T_{13}^{(4)}$ Pure $C_4$-flip & 26-periodic $\omega=(0,2,3,5)$ (560 cells, 1,820 corners $\implies \mathrm{HJ}(4,2) \ge 14$)
   - Animate $120^\circ$ rotational equivariance, sweep corner scales $k$, or **click any cell to mutate it** and watch monochromatic corner triangles flash crimson!

4. **Animated Proofs Theater (`#proofs`)** — Seven interactive animated visualizations of the 2026 breakthroughs:
   - **B1: $\mathrm{HJ}(4,2) \le 276$ & $6{,}931$** — $3.62 \times 10^8\times$ log-scale collapse over Lavrov ($10^{11}$) via Simplex-Reweighted Nonparametric RL+TVMD ($\le 276$), Chevalley-10 Pure JSON ($\le 340$), and Multinomial SOS Quartic $Q_0$ + Halo10b ($\le 6{,}931$).
   - **B2: Subgroup $m$-Fold Cyclic Zippers ($\mathrm{Z}_{p,r}^{(m)}$)** — Live $\mathbb{F}_p \times \mathbb{Z}_m$ wheel animator + Central-Symmetry Mirror Folding across all 16 verified certificates ($\mathrm{HJ}(4,5) \ge 1{,}556$, $\mathrm{HJ}(4,6) \ge 3{,}838$, $\mathrm{HJ}(5,6) \ge 39{,}015$).
   - **B3: Decoupled Simplex Polychromatic Blow-Up** — Visual proof of $\pi_q : T_n^{(t)} \to T_{\lfloor n/q\rfloor}^{(t)}$ + all 10 world records up to $\mathrm{HJ}(8,6) \ge 1{,}745{,}308{,}218$ + live verifier for all 4 power-residue polychromatic blocks.
   - **B4: Frame-Disjointness & Sunflower Upper Bounds for $\mathrm{HJ}(3,r)$** — Interactive $(n_2, n_3)$ heatmap converging onto $(446,85,40) \implies \mathrm{HJ}(3,3) \le 571$ + Part II Sunflower Diagonal Witnesses + exact `BigInt` verifier for $r=2\dots 6$ up to $2.58 \times 10^{43}$.
   - **B5: Weil Greedy, Sharp Fourier-$L^1$ Optimality & Corner-Free Covering** — Sharpened binomial Weil primes, sharp $\operatorname{SNR}(P) \le ((M-2)2^{M-1}+1)^{-1}$ ceiling, and fixed-$t$ Green + JLLOS quasipolynomial corners sandwich.
   - **B6: $S_4 \times \mathbb{Z}_2$ Equivariant SAT Atlas & 64-Cube Conquest** — Complete subgroup table on $T_{13,14,15}^{(4)}$ + animated 64-cube UNSAT wave certifying $\mathrm{HJ}_{C_4\text{-flip}}(4,2) = 14$ and $\mathrm{HJ}_{V_4\text{-flip}}(4,2) = 12$ (exact).
   - **B7: Polynomial Hales–Jewett & Graham–Rothschild** — Interactive Diagonal Shadow ($\gamma^2 \cap \Delta = \gamma$), live cyclic $H_d$ subgroup verifier ($\mathrm{PHJ}(2,2;3)\ge 42$, $\mathrm{PHJ}(2,2;4)\ge 98$, $\mathrm{PHJ}(2,3;3)\ge 74$), and linear-in-$m$ GR multiplier.

5. **Forcing Graphs & Two Worlds (`#graphs`)** — Live synced with Cube Lab:
   - Line intersection graph $G([t]^n)$ with **Intrinsic 4-Clique-Coherence** non-pencil 2-parameter plane triangle inspector (resolving Question 7.35).
   - Corner hypergraph $\mathcal{C}_n^{(t)}$ with clean cell-rainbow $K_{t+1}$ toggle and live LLL bound.
   - Interactive **Two Worlds (Point vs. Edge Shadows) & Rado–Deuber Join** architectural map + live Paley $P(17)$ verifier proving $R(4,4)=18$.

6. **Records & Vault (`#records`)** — Searchable Nov 2026 Master Bounds Matrix, Related Ramsey tables, 13 Central Open Problems, BibTeX export, Python/Lean 4 reproducibility commands, and GitHub Utterances comments.

---

## Local Testing & Verification

Zero build step required — open `index.html` directly or serve via `python -m http.server`.

```bash
# Python verification battery (stdlib only, Python >= 3.9)
cd python && python3 test_hj.py && python3 examples.py

# JavaScript unit tests (core + 2026 breakthroughs + Rado extras)
node js/test-core.js
node js/test-extras.js
```
