#!/usr/bin/env python3
"""Подстановка ответов в ИСХОДНЫЕ уравнения лекции 13 (до любых преобразований)."""
from math import log, sqrt, isclose
L = lambda a, v: log(v) / log(a)
lg = lambda v: log(v, 10)
cases = [  # (название, f(x) = левая - правая часть, корни)
 ("RP1b", lambda x: lg(x*x - 3*x) - 1, [5, -2]),
 ("TT1c", lambda x: L(2, x*x - 7) - L(2, 6*x), [7]),
 ("TT1d", lambda x: lg(x*x + 9) - 1, [1, -1]),
 ("RP2a", lambda x: L(2, x) + L(2, x - 2) - 3, [4]),
 ("RP2b", lambda x: L(3, x + 6) - L(3, x - 2) - 2, [3]),
 ("RP2c", lambda x: 2*lg(x) - lg(5*x - 6), [2, 3]),
 ("TT2a", lambda x: lg(x) + lg(x - 3) - 1, [5]),
 ("TT2b", lambda x: L(2, x + 1) - L(2, x - 1) - 1, [3]),
 ("TT2c", lambda x: L(5, x) + L(5, x + 4) - 1, [1]),
 ("TT2d", lambda x: 2*L(3, x) - L(3, x + 6), [3]),
 ("RP3",  lambda x: L(2, x + 10)/L(2, x - 2) - 2, [6]),
 ("TT3a", lambda x: L(5, x + 3)/L(5, x - 3) - 2, [6]),
 ("TT3b", lambda x: lg(2*x + 3)/lg(x) - 2, [3]),
 ("TT3c", lambda x: L(3, x*x - 5)/L(3, x + 1) - 1, [3]),
 ("RP4a", lambda x: L(2, x)**2 - 3*L(2, x) + 2, [2, 4]),
 ("RP4b", lambda x: lg(x)**2 - lg(x*x) - 3, [1000, 0.1]),
 ("RP5",  lambda x: x**lg(x) - 100*x, [100, 0.1]),
 ("TT4b", lambda x: L(3, x)**2 - L(3, x*x) - 3, [27, 1/3]),
 ("TT4c", lambda x: x**L(2, x) - 16, [4, 0.25]),
 ("TT4d", lambda x: L(2, x) + L(x, 2) - 2.5, [4, sqrt(2)]),
 ("U3",   lambda x: L(3, x) + L(3, x - 8) - 2, [9]),
 ("U4",   lambda x: L(2, x + 7) - L(2, x) - 3, [1]),
 ("U5",   lambda x: 2*lg(x) - lg(2*x + 3), [3]),
 ("U6",   lambda x: L(2, L(3, x)) - 1, [9]),
 ("U8",   lambda x: L(3, x + 1)/L(3, x - 1) - 2, [3]),
 ("U9",   lambda x: x**lg(x) / (1000*x*x) - 1, [1000, 0.1]),  # отношение: при x = 1000 обе части ~1e9
 ("U12",  lambda x: lg(x - 2) + lg(x + 1) - 1, [4]),
 ("U13",  lambda x: L(2, x*x - 4*x) - 5, [8, -4]),
 ("U15",  lambda x: 2*lg(x) - lg(x - 1) - lg(4), [2]),
 ("U16",  lambda x: L(x, 6 - x) - 2, [2]),
 ("U17",  lambda x: L(4, x) - L(4, 2 - x) - 1, [1.6]),
 ("U18",  lambda x: L(3, 5*x + 4)/L(3, x - 4) - 2, [12]),
 ("V RP1b", lambda x: lg(x + 3) + lg(x) - 1, [2]),
 ("V TT1b", lambda x: L(4, x + 2) - L(4, x - 1) - 1, [2]),
 ("V TT1c", lambda x: L(2, x*x - x) - 1, [2, -1]),
 ("V U11",  lambda x: L(3, x + 2) - L(3, x + 1) - 1, [-0.5]),
]
bad = 0
for name, f, roots in cases:
    for r in roots:
        v = f(r)
        if not isclose(v, 0, abs_tol=1e-9):
            bad += 1; print("ERR", name, r, v)
print(f"{sum(len(c[2]) for c in cases) - bad} корней из {sum(len(c[2]) for c in cases)} удовлетворяют исходным уравнениям")
