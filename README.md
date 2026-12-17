# The Hales–Jewett Explorer v2.18

**An interactive research companion and initiation studio for the Hales–Jewett Theorem, Ramsey Theory, and explicit bounds** — companion to research by **Younes Mouhib** (Independent Researcher · `ysmouhib@gmail.com`): published preprints [arXiv:2606.22155](https://arxiv.org/abs/2606.22155) (v2; superseding v1 with L. Halbeisen and [arXiv:2607.02226](https://arxiv.org/abs/2607.02226)), [arXiv:2611.22205](https://arxiv.org/abs/2611.22205), and [arXiv:2612.00469](https://arxiv.org/abs/2612.00469) (*Upper bounds and bracket ceilings for Hales–Jewett numbers*), together with ongoing Lean 4.35.0 formalizations and post-v1 `v2.7–v2.18` tightenings ([`HJBounds` v2.18.0](https://github.com/ysmouhib/hj-vdw-reproducibility)).

Live site: [ysmouhib.github.io/hales-jewett-explorer](https://ysmouhib.github.io/hales-jewett-explorer/)

[![CI](https://github.com/ysmouhib/hales-jewett-explorer/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ysmouhib/hales-jewett-explorer/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-ysmouhib.github.io-1f6feb)](https://ysmouhib.github.io/hales-jewett-explorer/)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24861932-007ec6.svg)](https://doi.org/10.5281/zenodo.24861932)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

<p align="center">
  <a href="https://ysmouhib.github.io/hales-jewett-explorer/">
    <img src="hj-preview.png" width="960" alt="The Hales–Jewett Explorer v2.18 — 3D Cube Lab, High-Dimensional Simplex Atlas, and Proof Visualizations">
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
   - **B1: $\mathrm{HJ}(4,2) \le 67$, $\kappa_{\mathrm{all}}(4,2) \le 34$, & $\mathrm{HJ}_{\mathrm{sym}}(4,2) \le 36$** — Full descent from Lavrov ($10^{11}$) through pure Lean 4 zero-float Fejér/SOS ($\mathrm{HJ}(4,2) \le 10{,}688$ and $\mathrm{HJ}_{\mathrm{sym}}(4,2) \le 1{,}266$), Multinomial SOS $Q_0/Q_1$ ($6{,}931$), $\mathrm{HJ}_{\mathrm{sym}}^{[20]}(4,2) \le 483$ / $448$ / $196$ / $192$ (`1S` & `2S` Wave-7 BW-20 DP; archived `194`), archived ($150, 136, 134, 91, 90, 77, 48, 37$, plus Wave-7 `K=64..62 -> 68`, `K=60 -> 69`, Wave-6 `K=66 -> 87`, `K=60 -> 99`) down to 2-Anchor Square-Parity Chain $\beta^*(2k+2)\ge k/(11k+4) \to 1/11$ (`ChainParityTheorem.lean`) + Odd-Parity Completion ($\mathrm{HJ}(4,2) \le 67$, `57,008` embeddings / `45,202` orbits, 135-bit mass conservation, exact $\mathbb{Q}$ margin `+2.389e-4`, with exact $\Phi^*([4]^4) = 1/15$ [`bal_min = 1`]), 3D $S_4$-Block Odd-Parity Cholesky ($\mathrm{HJ}_{\mathrm{sym}}(4,2) \le 36$, brackets $K=35\to 36, 30\to 37, 25\to 44, 22\to 58$), $\kappa_{\mathrm{sym}}(4,2) \le 18$ ($\mathrm{HJ}_{\mathrm{sym}}^{[19]} \le 15{,}123$, $\mathrm{HJ}_{\mathrm{sym}}^{[21]} \le 405$, $\beta^*_{\mathrm{sym}}(T_{10}^{(4)}) \ge 297/1475 > 1/5$ via Exact 1D SOS + `T6_k19` 19-orbit C99 2WL BDRUP + `8,516`-cube `T10` UNSAT; standalone Lean baseline $\kappa_{\mathrm{sym}}(4,2) \le 19$), and 100%-exact `int/Fraction` + Lean $\kappa_{\mathrm{all}}(4,2) \le 34$ [`exact + Lean kernel`, tightening `45`].
   - **B2: Subgroup $m$-Fold Cyclic Zippers ($p$-adic palette $f$ & Condition G)** — Live $\mathbb{F}_p \times \mathbb{Z}_m$ wheel animator + Central-Symmetry Mirror Folding across all **23** verified certificates ($\mathrm{HJ}(4,5) \ge 1{,}556$, $\mathrm{HJ}(4,6) \ge 3{,}838$, $\mathrm{HJ}(4,8) \ge 14{,}373$, $\mathrm{HJ}(4,9) \ge 22{,}468$).
   - **B3: Decoupled Simplex Polychromatic Blow-Up** — Visual proof of $\pi_q : T_n^{(t)} \to T_{\lfloor n/q\rfloor}^{(t)}$ + unified **160-cell** cascade ($3\le t\le 22, 2\le r\le 9$, **387** blocks, `106/160` upgraded with `72/160` CRT $\kappa_{\mathrm{ow}}$) combining **142** power-residue blocks ($h = 3\dots 9$), **110** Kneser co-arc blocks, **2** round-robin palettes ($\mathrm{HJ}(6,7)\ge 8{,}872{,}920$, $\kappa_{\mathrm{ow}}:$ —), prime-power shells & CRT axial wedges (`ZetaAndPrimePowerShells.lean`), and **33** cyclotomic/2-orbit Rabung bases (up to $\mathrm{HJ}(22,2)\ge 173{,}205{,}660{,}248$, $\mathrm{HJ}(10,6)\ge 1{,}005{,}722{,}972{,}750$, $\mathrm{HJ}(18,9)\ge 1.9815\times 10^{28}$, $\mathrm{HJ}(20,9)\ge 5.0937\times 10^{31}$, $\mathrm{HJ}(21,9)\ge 3.1740\times 10^{34}$, and $\mathrm{HJ}(22,9)\ge 6.2874\times 10^{35}$).
   - **B4: Frame-Disjointness & Harmonic-Gap Upper Bounds for $\mathrm{HJ}(3,r)$** — Interactive $(n_2, n_3)$ heatmap showing all 46 minimizers attaining $\mathrm{HJ}(3,3) \le \mathrm{HJ}^{[554]}(3,3) \le 571$ (including $(446,85,40)$ & harmonic-gap $(441,85,45)$ in Lean) + sharp asymptotic $\mathrm{HJ}(3,r) \le (1+r^{-2})\Pi_r < r^{2^r}$ + exact `BigInt` verifier for $r=2\dots 6$ (Push-8 `r=5` $\le 3{,}240{,}153{,}710{,}238{,}132{,}174$, `r=6` $\le 2.5786\times 10^{43}$) alongside $\kappa_{\mathrm{all}}(3,4)\le 21{,}667{,}260$ and $M=12$ $\kappa_{\mathrm{all}}(3,5)\le 3.2400887\times 10^{18}$.
   - **B5: Weil Greedy & Sharp Fourier-$L^1$ Optimality** — Sharpened binomial Weil primes ($t=8\dots 20$ from `verify_all.py`), sharp $\operatorname{SNR}(P) \le ((M-2)2^{M-1}+1)^{-1}$ ceiling, and Green's corner-free lower bound $\log_2 \mathrm{HJ}(3,r) \ge (0.3011 - o(1))(\log_2 r)^2$ alongside quasipolynomial symmetric upper bounds (JLLOS 2025).
   - **B6: $S_4 \times \mathbb{Z}_2$ Equivariant SAT Atlas & 64-Cube RUP Run** — Repository-backed $S_4 \times \mathbb{Z}_2$ subgroup table on $T_{13,14,15}^{(4)}$ + animated 64-cube sweep ($C_4$-flip: $T_{13}^{(4)}$ SAT in Lean Tier 1, $T_{14}^{(4)}$ UNSAT via 64-cube `25.01M`-line 2WL RUP proof, non-monotone and empty when $4 \mid n$; $V_4$-flip: $T_{13}^{(4)}$ UNSAT via 16-cube `4.75M`-line 2WL RUP proof, empty when $2 \mid n$), `[4]^{14}` `50/50` direct-product & `689`-cube `Wreath_C4_0001` UNSATs, `T_{13}^{(4)}` `23` canonical orbits (`min bal = 103/455`), `530/530` `T_{14}^{(4)}` one-weight `3 \le D \le 20` (`385/385` `D=14..20` `C++17` LRAT-campaign ledger), `8,516`-cube `T_{10}^{(4)} ALL-T2-AMO` UNSAT, plus the **43-record** alphabet/torus extinction BDRUP suite (`769,012` RUP steps).
   - **B7: Polynomial Hales–Jewett & Diagonal Shadow** — Interactive Diagonal Shadow ($\gamma^2 \cap \Delta = \gamma$), live cyclic $H_d$ subgroup verifier ($\mathrm{PHJ}(2,2;3)\ge 42$, $\mathrm{PHJ}(2,2;4)\ge 98$, $\mathrm{PHJ}(2,3;3)\ge 74$), and interval/exact PHJ bounds ($\mathrm{PHJ}(1,2;2)=3$, $\mathrm{PHJ}(2,2;2)\ge 14$).

5. **Forcing Graphs & Two Worlds (`#graphs`)** — Live synced with Cube Lab:
   - Line intersection graph $G([t]^n)$ with **Intrinsic 4-Clique-Coherence** non-pencil 2-parameter plane triangle inspector.
   - Corner hypergraph $\mathcal{C}_n^{(t)}$ with clean cell-rainbow $K_{t+1}$ toggle and live LLL bound.
   - Interactive **Two Worlds (Point vs. Edge Shadows) & Rado–Deuber Join** architectural map + live Paley $P(17)$ verifier proving $R(4,4)=18$.

6. **Records & Vault (`#records`)** — Filterable Master Bounds Table (including off-diagonal Farkas $\mathrm{HJ}_{\mathrm{off}}(8,2)\le 8$ [`T_8^(8)` `+4,440` excess + `T_7^(8)` rev DRUP], Prime-Staircase $\kappa_{\mathrm{sum,off}}(k,2)=p(k)-1$ [`k\le 1,360` + `31,468`], $\mathrm{HJ}_{\mathrm{off}}(4,2)=4$, $\mathrm{HJ}_{\mathrm{off}}(5,2)\le 5$, $\mathrm{HJ}_{\mathrm{off}}(6,2)=6$, $\mathrm{HJ}_{\mathrm{off}}(4,2,2)\le 7$, $\mathrm{HJ}_{\mathrm{off}}(10,2)\ge 8 > 7=G(10,2)$, $\mathrm{HJ}_{\mathrm{sym,off}}(4,3)=8$, $\mathrm{HJ}_{\mathrm{off}}(7,3) \ge 15$, $\kappa_{\mathrm{all,off}}(3,2^s) = 2\dots 9$, $\mathrm{HJ}_{1\text{-comp,off}}(3,3,2)=9$ [$B_8$+$B_9$], & König refutation $\mathrm{HJ}_{\mathrm{sym,off}}(3,2^6) = 12 < 13$, $\tau_{\max}(4,2) \in [13,16]$, $\tau_{\max}(3,3) \in [13,40]$, Wave-4 NOF $\mathrm{HJ}_{\mathrm{sym}}^\pm(3,4)\ge 38$, $\tau_{\max}(3,4)\ge 37$, $\mathrm{HJ}_{\mathrm{sym}}^\pm(4,3)\ge 164$, $\tau_{\max}(4,3)\ge 163$, $\tau_{\max}(3,5) \ge 41$, $\mathrm{HJ}_{\mathrm{sym}}(3,3) \le 229$ [`Exact + CaDiCaL 7-Venn SAT`; standalone BDRUP baseline $\le 332$, `K225 <= 366`], $\mathrm{HJ}_{\mathrm{sym}}^\pm(3,3) \le 144$ [`K84/72/68`], $\kappa_{\mathrm{sym}}^\pm(3,3) \le 58$, $\mathrm{HJ}_{\mathrm{sym}}^{[14]}(3,3) \ge 24$, $\mathrm{HJ}_{\mathrm{sym}}^{[17]}(3,3) \ge 23$, $\kappa_{\mathrm{sym}}(4,2) \le 18$ [`HJ_sym^[19] <= 15,123`, `HJ_sym^[21] <= 405`; Lean baseline $\le 19$], $\kappa_{\mathrm{all}}(4,2) \le 34$ [`100% Exact int/Fraction + ChainParityTheorem.lean`; Lean baseline $\le 45$], $\kappa_{\mathrm{all}}(3,3) = \kappa_{\mathrm{sym}}(3,3) \le 132$ [`Exact + CaDiCaL 7-Venn SAT` Push-8 `7` gadgets + 1D SOS, `HJ_sym^[133..135] <= 1,757,357 / 30,065 / 15,446`; standalone BDRUP baseline $\le 135$ with $T_{10}\,s_6\ge 3$ BDRUP `990,167` steps + `HJ_sym^[136] <= 494,286`, `HJ_sym^[137] <= 32,813`], $\kappa_{\mathrm{all}}(3,4) \le 21{,}667{,}260$, $\kappa_{\mathrm{all}}(3,5) \le 3{,}240{,}088{,}744{,}615{,}021{,}819$, $\mathrm{HJ}(3,r) \le (1+r^{-2})\Pi_r < r^{2^r}$, and strict-potential 2-copy construction $W_{148} \subseteq \mathbb{Z}_4^4$ [`|W_148| = 148`, density `37/64 > 9/16`]), Related Ramsey tables, Open Problems & Structural Conjectures, BibTeX export, dedicated [`datasets.html`](datasets.html) Full Dataset & Certificates directory, Python/Lean 4 (30 Tier-1 modules, 621 source theorems [456 public, 165 helper; 1,440 `.thmInfo` decls], 79 Tier-2 decls, 264 indexed files / 770.42 MB) reproducibility commands, and GitHub Issues link.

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
