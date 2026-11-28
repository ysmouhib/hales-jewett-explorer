#!/usr/bin/env python3
"""
examples.py — verify everything the web page claims, from the definitions:

  * the closed-form line counts for all t ∈ {2,3,4}, n ∈ {1,2,3},
    against direct enumeration, and the containments comb ⊆ unit ⊆ cyc,
    comb ⊆ geom ⊆ cyc;
  * every preset certificate (modular sum, symmetric [3]^3 witness,
    12-periodic, (0,5,7) mod 13, (0,2,3,5) mod 13/26, unit-line-free,
    parity L^[1], T21^(3) slice);
  * HJ_cyc(3,2) = 2 and the minimum of 2 monochromatic cyclic lines on Z_3^2;
  * the simplex reduction equivalence on random symmetric colourings.
"""
import random

import hj

FAILED = []


def check(name, cond):
    print(f'[{"PASS" if cond else "FAIL"}] {name}')
    if not cond:
        FAILED.append(name)


def main():
    # counts and containments -------------------------------------------
    for t in (2, 3, 4):
        for n in (1, 2, 3):
            for fam in ('comb', 'unit', 'geom', 'cyc'):
                check(f'line-count formula, {fam} on [{t}]^{n}',
                      len(hj.lines(t, n, fam)) == hj.line_count_formula(t, n, fam))
            comb = {l.key for l in hj.lines(t, n, 'comb')}
            unit = {l.key for l in hj.lines(t, n, 'unit')}
            geom = {l.key for l in hj.lines(t, n, 'geom')}
            cyc = {l.key for l in hj.lines(t, n, 'cyc')}
            check(f'family containments on [{t}]^{n}',
                  comb <= unit <= cyc and comb <= geom <= cyc)

    # certificates --------------------------------------------------------
    check('symmetric 2-coloring ⌊(σ mod 4)/2⌋ line-free on [3]^3',
          hj.is_line_free(hj.preset_halbeisen_33(), 3, 3))
    for r in (2, 3, 4):
        check(f'σ mod {r} line-free on [2]^{r - 1}',
              hj.is_line_free(hj.preset_sum_mod_r(2, r - 1, r), 2, r - 1))
    check('arXiv:2606.22155: ω=(0,5,7), ψ mod 13 line-free on [3]^3',
          hj.is_line_free(hj.preset_ow_057(3), 3, 3))
    check('arXiv:2606.22155: ω=(0,2,3,5), χ₀ mod 13 line-free on [4]^3',
          hj.is_line_free(hj.preset_ow_0235_mod13(3), 4, 3))
    check('arXiv:2606.22155: record palette mod 26 line-free on [4]^3',
          hj.is_line_free(hj.preset_record_42(3), 4, 3))
    check('12-periodic sum palette line-free on [3]^3',
          hj.is_line_free(hj.preset_sum_1233(3), 3, 3))
    for t in (3, 4):
        check(f'unit-line-free colouring of Z_{t}^2',
              hj.is_line_free(hj.preset_unitfree_n2(t), t, 2, family='unit'))
    check('T21^(3) monotonicity slice line-free on [3]^3',
          hj.is_line_free(hj.preset_record_33_slice(), 3, 3))
    check('parity σ mod 2 avoids L^[1] on [4]^3',
          hj.is_line_free(hj.preset_parity(4, 3), 4, 3, K=1))

    # cyclic numbers at (3,2) ---------------------------------------------
    cyc22 = hj.lines(3, 2, 'cyc')
    mins, free = 99, False
    for m in range(2 ** 9):
        col = [(m >> i) & 1 for i in range(9)]
        k = len(hj.monochromatic_lines(col, cyc22))
        mins, free = min(mins, k), free or k == 0
    check('HJ_cyc(3,2) = 2 (no line-free 2-colouring of Z_3^2)', not free)
    check('min # mono cyclic lines on Z_3^2 is 2', mins == 2)

    # simplex reduction ----------------------------------------------------
    rng = random.Random(11)
    ok = True
    for _ in range(150):
        t, n, r = rng.choice((2, 3, 4)), rng.choice((1, 2, 3)), rng.choice((2, 3))
        d = {c: rng.randrange(r) for c in hj.simplex(t, n)}
        col = hj.lift(d, t, n)
        ok &= (bool(hj.monochromatic_lines(col, hj.lines(t, n)))
               == bool(hj.monochromatic_corners(d, t, n)))
    check('simplex reduction: line-free ⇔ corner-free (150 random symmetric colourings)', ok)

    print()
    print('ALL CHECKS PASSED ✓' if not FAILED else f'{len(FAILED)} FAILED ✗')
    return 0 if not FAILED else 1


if __name__ == '__main__':
    raise SystemExit(main())
