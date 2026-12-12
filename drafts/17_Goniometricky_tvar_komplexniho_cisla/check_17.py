#!/usr/bin/env python3
"""Проверка всех ответов темы 17 «Goniometrický tvar komplexního čísla. Moivreova věta»: лекции и ДЗ, ČVUT и VŠE.
Запуск: python3 check_17.py (нужен sympy). Все вычисления точные (sympy, I — мнимая единица).
Для тестовых задач проверяется и то, что верен ровно один вариант."""
from sympy import (I, symbols, sqrt, simplify, expand, conjugate, Abs, re, im, solve, pi, cos, sin, arg,
                   Rational as R, exp, atan, nsimplify, expand_complex, Mod, N, E, Poly, trigsimp, expand_trig)

z = symbols('z')
ok = bad = 0


def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1
        print("FAIL", name, info)


def eq(u, v):
    return simplify(expand_complex(expand(u - v))) == 0


def val(name, got, want):
    chk(name, eq(got, want), f"got {simplify(expand_complex(got))} want {want}")


def cis(r, f):
    """r(cos f + i sin f) — в показательной записи, чтобы sympy сразу упрощал степени"""
    return r * exp(I * f)


def cist(r, f):
    """то же в тригонометрической записи — для проверки самих формул K12–K14"""
    return r * (cos(f) + I * sin(f))


def argument(w):
    """argument v ⟨0; 2π)"""
    f = arg(simplify(w))
    if f.has(arg, atan):
        f = arg(simplify(expand_complex(w)))
    return simplify(Mod(simplify(f), 2 * pi))


def gon(name, w, r, f):
    """w = r(cos f + i sin f), r > 0, f ∈ ⟨0;2π)"""
    chk(name + " |z|", eq(Abs(w), r), f"|z|={simplify(Abs(w))} want {r}")
    chk(name + " arg", simplify(argument(w) - f) == 0, f"arg={argument(w)} want {f}")


def roots(name, poly, want):
    """want — все корни: каждый подходит, они попарно различны и их столько, какова степень"""
    deg = Poly(poly, z).degree()
    sat = all(eq(poly.subs(z, w), 0) for w in want)
    dist = all(not eq(want[i], want[j]) for i in range(len(want)) for j in range(i))
    chk(name, sat and dist and len(want) == deg, f"sat={sat} dist={dist} n={len(want)} deg={deg}")


def test(name, right, options, key):
    """ровно один вариант равен right, и это вариант key ('A'..'E' / 'a'..'e')"""
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[k] for k, o in enumerate(options) if o is not None and eq(o, right)]
    chk(name, hits == [key], f"hits {hits} want {key} (right = {simplify(expand_complex(right))})")


def test_pred(name, options, key):
    """options — список логических значений (верно/неверно)"""
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[k] for k, o in enumerate(options) if o]
    chk(name, hits == [key], f"hits {hits} want {key}")


def nreal(poly):
    return len(set(t for t in solve(poly, z) if im(expand_complex(t)) == 0))


def nroots(poly):
    return len(set(simplify(expand_complex(t)) for t in solve(poly, z)))


# ===================== VZORCE K11–K15 (obecně) =====================
r1, r2, al, be, f = symbols('r1 r2 alpha beta phi', positive=True)
val("K12 součin", expand_trig(cist(r1, al) * cist(r2, be)), expand_trig(cist(r1 * r2, al + be)))
val("K13 podíl", expand_trig(cist(r1, al) / cist(r2, be)) - expand_trig(cist(r1 / r2, al - be)), 0)
val("K13 sdružené", conjugate(cist(r1, f)), cist(r1, -f))
for n in range(-4, 8):
    val(f"K14 n={n}", expand_trig(cist(r1, f) ** n), expand_trig(cist(r1 ** n, n * f)))
val("K14 n=2 → V20", re(expand(cist(1, f) ** 2)), cos(f) ** 2 - sin(f) ** 2)
val("K14 n=2 → V19", im(expand(cist(1, f) ** 2)), 2 * sin(f) * cos(f))
for n, w in [(3, -8), (4, 16), (5, -32), (6, 64), (3, 27 * I), (2, 2 * I)]:
    rho, psi = Abs(w), argument(w)
    zk = [cis(rho ** R(1, n), (psi + 2 * k * pi) / n) for k in range(n)]
    roots(f"K15 z^{n}={w}", z ** n - w, zk)

# ===================== LEKCE 17 ČVUT =====================
# Na úvod + obrázek spirály
val("L NU", (1 + I) ** 20, -1024)
pts = [(1, 0), (1, 1), (0, 2), (-2, 2), (-4, 0), (-4, -4)]
for n, (a, b) in enumerate(pts):
    val(f"L NU bod {n}", (1 + I) ** n, a + b * I)
test("L NU volba", (1 + I) ** 20, [1024, -1024, 1024 * I, 20 + 20 * I, None], "B")
val("L NU (2i)^10", (2 * I) ** 10, -1024)
# Opakování 16
val("L O a", (1 + I) ** 2, 2 * I); val("L O b", Abs(-1 + sqrt(3) * I), 2); val("L O c", 1 / I, -I)
val("L O d cos", cos(2 * pi / 3), -R(1, 2)); val("L O d sin", sin(2 * pi / 3), sqrt(3) / 2)
# Objevná A, Příklad 1
gon("L A/P1a", 1 + I, sqrt(2), pi / 4); gon("L A/P1b", -sqrt(3) + I, 2, 5 * pi / 6); gon("L A/P1c", -2 * I, 2, 3 * pi / 2)
chk("L P1 proč: tg stejný pro dva úhly", eq(sin(5 * pi / 6) / cos(5 * pi / 6), sin(11 * pi / 6) / cos(11 * pi / 6)))
# Obrázek K11: z = 3+2i, z/|z| na jednotkové kružnici
val("L obr K11", (3 + 2 * I) / sqrt(13), R(3) / sqrt(13) + 2 * I / sqrt(13))
chk("L obr K11 souřadnice", abs(N(3 / sqrt(13)) - 0.832) < 5e-4 and abs(N(2 / sqrt(13)) - 0.555) < 5e-4)
# Teď ty 1
gon("L TT1a", 3, 3, 0); gon("L TT1b", -1 - I, sqrt(2), 5 * pi / 4)
gon("L TT1c", 1 - sqrt(3) * I, 2, 5 * pi / 3); gon("L TT1d", 5 * I, 5, pi / 2)
# Příklad 2, Teď ty 2
val("L P2a", cis(4, 2 * pi / 3), -2 + 2 * sqrt(3) * I); val("L P2b", cis(1, pi), -1)
val("L P2 proč", 2 * (cos(pi / 3) - I * sin(pi / 3)), cis(2, 5 * pi / 3))
val("L TT2a", cis(2, pi / 6), sqrt(3) + I); val("L TT2b", cis(6, 3 * pi / 2), -6 * I)
val("L TT2c", cis(sqrt(2), 3 * pi / 4), -1 + I)
# Pozor
gon("L Pozor -3", -3, 3, pi); gon("L Pozor -1-i", -1 - I, sqrt(2), 5 * pi / 4)
# Objevná B
P = expand((1 + I) * (sqrt(3) + I))
val("L B součin", P, (sqrt(3) - 1) + (sqrt(3) + 1) * I)
val("L B |.|", Abs(P), 2 * sqrt(2)); gon("L B", P, 2 * sqrt(2), 5 * pi / 12)
# Příklad 3, obrázek, Teď ty 3
z1, z2 = cis(4, 5 * pi / 6), cis(2, pi / 3)
val("L P3 součin", z1 * z2, cis(8, 7 * pi / 6)); val("L P3 součin alg", z1 * z2, -4 * sqrt(3) - 4 * I)
val("L P3 podíl", z1 / z2, 2 * I)
val("L P3 z1", z1, -2 * sqrt(3) + 2 * I); val("L P3 z2", z2, 1 + sqrt(3) * I)
val("L P3b", I * (3 + I), -1 + 3 * I)
val("L obr iz", I * (2 + I), -1 + 2 * I); val("L obr (1+i)z", (1 + I) * (2 + I), 1 + 3 * I)
val("L TT3a", cis(3, pi / 5) * cis(2, 3 * pi / 10), 6 * I)
val("L TT3b", cis(6, 3 * pi / 4) / cis(3, pi / 4), 2 * I)
val("L TT3c 180", cis(1, pi) * (2 + I), -2 - I); val("L TT3c -90", cis(1, -pi / 2) * (2 + I), 1 - 2 * I)
# Úlohy 1–6
test("L U1", -1 + I, [cis(sqrt(2), pi / 4), cis(2, 3 * pi / 4), cis(sqrt(2), 3 * pi / 4),
                      cis(sqrt(2), 5 * pi / 4), cis(sqrt(2), 7 * pi / 4)], "C")
A2 = argument(sqrt(3) - I)
test_pred("L U2", [simplify(A2 - t) == 0 for t in [pi / 6, 5 * pi / 3, 5 * pi / 6, 7 * pi / 6, 11 * pi / 6]], "E")
test("L U3", cis(3, 3 * pi / 2), [3 * I, -3, -3 * I, 3, 3 - 3 * I], "C")
test_pred("L U4", [False, False, simplify(argument(-5) - 3 * pi / 2) == 0,
                   eq(Abs(-5), 5) and simplify(argument(-5) - pi) == 0, False], "D")
chk("L U4 A ne", simplify(argument(-5)) != 0)
test("L U5", cis(2, pi / 8) * cis(3, 3 * pi / 8), [6 * I, 5 * I, -6, 6, 6 + 6 * I], "A")
test("L U6", cis(8, 5 * pi / 6) / cis(2, pi / 3), [4, -4 * I, 6 * I, 4 * I, 16 * I], "D")
# Pauza
u30 = cis(1, pi / 6)
val("L pauza u30", u30, sqrt(3) / 2 + I / 2); val("L pauza 1", 2 * u30, sqrt(3) + I)
val("L pauza 2", u30 ** 12, 1); chk("L pauza 2 nejmenší", all(not eq(u30 ** k, 1) for k in range(1, 12)))
val("L pauza 3", I * (1 + I), -1 + I)
# Objevná C
val("L C u^2", u30 ** 2, cis(1, pi / 3)); val("L C u^3", u30 ** 3, I)
val("L C u^6", u30 ** 6, -1); val("L C u^12", u30 ** 12, 1)
# Příklad 4, Teď ty 4
val("L P4a", (1 + I) ** 20, -1024); val("L P4a cis", cis(1024, 5 * pi), -1024)
gon("L P4b gon", 1 - sqrt(3) * I, 2, 5 * pi / 3); val("L P4b", (1 - sqrt(3) * I) ** 6, 64)
val("L P4b proč n=3", (1 - sqrt(3) * I) ** 3, -8)
val("L P4c", (sqrt(3) + I) ** 5, -16 * sqrt(3) + 16 * I)
val("L TT4a", cis(1, pi / 12) ** 6, I); val("L TT4b", (-1 + I) ** 8, 16)
val("L TT4c", (1 + sqrt(3) * I) ** 7, 64 + 64 * sqrt(3) * I); val("L TT4c cis", cis(128, 7 * pi / 3), 64 + 64 * sqrt(3) * I)
val("L TT4d", (1 + I) ** -4, -R(1, 4))
# Objevná D
roots("L D z^4=1", z ** 4 - 1, [1, -1, I, -I])
roots("L D z^3=1", z ** 3 - 1, [1, -R(1, 2) + sqrt(3) / 2 * I, -R(1, 2) - sqrt(3) / 2 * I])
# Příklad 5, obrázek
roots("L P5", z ** 3 + 8, [1 + sqrt(3) * I, -2, 1 - sqrt(3) * I])
for k, w in enumerate([1 + sqrt(3) * I, -2, 1 - sqrt(3) * I]):
    val(f"L P5 k={k}", cis(2, (pi + 2 * k * pi) / 3), w)
val("L P5 k=3 = k=0", cis(2, (pi + 6 * pi) / 3), 1 + sqrt(3) * I); val("L P5 k=-1 = k=2", cis(2, -pi / 3), 1 - sqrt(3) * I)
val("L P5 rozklad", expand((z + 2) * (z ** 2 - 2 * z + 4)), z ** 3 + 8)
roots("L P5 kvadratická", z ** 2 - 2 * z + 4, [1 + sqrt(3) * I, 1 - sqrt(3) * I])
# Příklad 6
roots("L P6", z ** 2 - 2 * I, [1 + I, -1 - I])
val("L P6 z0", cis(sqrt(2), pi / 4), 1 + I); val("L P6 z1", cis(sqrt(2), 5 * pi / 4), -1 - I)
# Teď ty 5
roots("L TT5a", z ** 4 - 16, [2, -2, 2 * I, -2 * I])
roots("L TT5b", z ** 3 - I, [sqrt(3) / 2 + I / 2, -sqrt(3) / 2 + I / 2, -I])
chk("L TT5c počet", nroots(z ** 6 - 1) == 6); chk("L TT5c reálné", nreal(z ** 6 - 1) == 2)
roots("L TT5c všech 6", z ** 6 - 1, [cis(1, k * pi / 3) for k in range(6)])
roots("L TT5d", z ** 4 + 4, [1 + I, 1 - I, -1 + I, -1 - I])
# Najdi chybu
gon("L NCh Petr", -1 - I, sqrt(2), 5 * pi / 4)
val("L NCh Jana", cis(2, pi / 5) ** 5, -32)
gon("L NCh Marek", 3 * (cos(pi / 4) - I * sin(pi / 4)), 3, 7 * pi / 4)
roots("L NCh Lukáš", z ** 3 - 8, [2, -1 + sqrt(3) * I, -1 - sqrt(3) * I])
# Úlohy 7–16
test("L U7", cis(1, pi / 9) ** 9, [1, I, -1, -I, 9], "C")
test("L U8", (1 + I) ** 10, [32, -32 * I, 1024 * I, 32 * I, 10 + 10 * I], "D")
test("L U9", (sqrt(3) - I) ** 6, [64, -64, 64 * I, -64 * I, 729], "B")
test("L U10", im(expand_complex((R(1, 2) + sqrt(3) / 2 * I) ** 4)),
     [sqrt(3) / 2, R(1, 2), -R(1, 2), 0, -sqrt(3) / 2], "E")
test("L U11", Abs((1 + I) ** 6 / (sqrt(3) + I) ** 3), [8, 1, R(1, 8), sqrt(2), 2], "B")
test("L U12", nreal(z ** 6 + 1), [0, 1, 2, 3, 6], "A")
test_pred("L U13", [all(eq(t ** 2, -2 * I) for t in c) for c in
                    [[1 + I, -1 - I], [sqrt(2) * I, -sqrt(2) * I], [1 - I, -1 + I], [2 - 2 * I, -2 + 2 * I]]]
          + [nroots(z ** 2 + 2 * I) == 0], "C")
test_pred("L U14", [eq(c ** 3, 27 * I) for c in [3 * I, 3, 9 * I, -3 * I, -9 * I]], "D")
val("L U14 past", (3 * I) ** 3, -27 * I)
test_pred("L U15", [simplify(argument(conjugate(cis(1, 2 * pi / 5))) - t) == 0
                    for t in [2 * pi / 5, 3 * pi / 5, 7 * pi / 5, 8 * pi / 5, 12 * pi / 5]], "D")
hexv = [cis(2, k * pi / 3) for k in range(6)]
test_pred("L U16", [all(eq(v ** 6, 2) for v in hexv), all(eq(v ** 6, 64) for v in hexv),
                    all(eq(v ** 6, 12) for v in hexv), all(eq(v ** 3, 8) for v in hexv),
                    all(eq(v ** 6, -64) for v in hexv)], "B")
# Úlohy 17–20 (reálné)
test("L U17 FSI z2", cos(pi) + I * sin(pi), [1, I, -1, -I, 0], "c")
test("L U18 FSI z4", nroots(z ** 4 + 1), [4, 3, 2, 1, 0], "a")
test_pred("L U19 FAST 130", [eq(Abs((sqrt(3) + I) / (1 + I * sqrt(3))), t) for t in [1, 5]] + [False, False], "a")
test("L U20 FSI z6", (1 + I) / (1 - I), [1, I, -I, 0, -1], "b")
val("L U19 klíč", (sqrt(3) + I) / (1 + sqrt(3) * I), cis(1, -pi / 6))
val("L U20 klíč", cis(sqrt(2), pi / 4) / cis(sqrt(2), 7 * pi / 4), I)
# Výhled (Euler)
w2 = (1 + I * pi / 2) ** 2
val("L V w2", w2, 1 - pi ** 2 / 4 + I * pi); val("L V |w2|", Abs(w2), 1 + pi ** 2 / 4)
chk("L V w2 num", abs(N(re(w2)) + 1.47) < 0.01 and abs(N(im(w2)) - 3.14) < 0.01 and abs(N(Abs(w2)) - 3.47) < 0.01)
for n, (a, b) in {1: (1, 3.14), 2: (-1.47, 3.14), 4: (-2.32, 1.20), 10: (-1.59, 0.16)}.items():
    w = complex(N((1 + I * pi / n) ** n))
    chk(f"L V tabulka n={n}", abs(w.real - a) < 0.006 and abs(w.imag - b) < 0.006, f"{w}")
w = complex(N((1 + I * pi / 100) ** 100, 30)); chk("L V n=100", abs(w.real + 1.051) < 6e-4 and abs(w.imag - 0.001) < 6e-4, f"{w}")
w = complex(N((1 + I * pi / 1000) ** 1000, 30)); chk("L V n=1000", abs(w.real + 1.005) < 6e-4 and abs(w.imag - 0.00001) < 6e-6, f"{w}")
val("L V e^{2πi}", exp(2 * pi * I), 1); val("L V e^{iπ/2}", exp(I * pi / 2), I)
val("L V 1+i", sqrt(2) * exp(I * pi / 4), 1 + I)

# ===================== LEKCE 17 VŠE =====================
val("V NU", (1 + I) ** 8, 16); val("V NU (2i)^4", (2 * I) ** 4, 16)
test("V NU volba", (1 + I) ** 8, [16, -16, 16 * I, 8 + 8 * I, None], "A")
val("V O a", (1 + I) ** 2, 2 * I); val("V O b", Abs(1 + sqrt(3) * I), 2); val("V O c", I ** 3, -I)
val("V O d", cos(pi / 3) + I * sin(pi / 3), R(1, 2) + sqrt(3) / 2 * I)
gon("V A1", 1 + I, sqrt(2), pi / 4); gon("V A2", 2 * I, 2, pi / 2); gon("V A3", -3, 3, pi)
gon("V P1a", 1 + I, sqrt(2), pi / 4); gon("V P1b", -1 + sqrt(3) * I, 2, 2 * pi / 3); gon("V P1c", -5, 5, pi)
gon("V TT1a", 4 * I, 4, pi / 2); gon("V TT1b", 1 - I, sqrt(2), 7 * pi / 4); gon("V TT1c", sqrt(3) + I, 2, pi / 6)
val("V P2", cis(2, 5 * pi / 6), -sqrt(3) + I); val("V P2 proč", -2 * cis(1, pi / 6), -sqrt(3) - I)
gon("V P2 proč gon", -2 * cis(1, pi / 6), 2, 7 * pi / 6)
val("V TT2a", cis(4, pi / 3), 2 + 2 * sqrt(3) * I); val("V TT2b", cis(3, 3 * pi / 2), -3 * I)
val("V B", (1 + I) * I, -1 + I); gon("V B gon", (1 + I) * I, sqrt(2), 3 * pi / 4)
val("V P3a", cis(2, pi / 6) * cis(3, pi / 3), 6 * I); val("V P3b", cis(6, pi) / cis(2, pi / 2), 3 * I)
val("V P3b kontrola", -6 / (2 * I), 3 * I); val("V P3 proč", I * (2 + I), -1 + 2 * I)
val("V TT3a", cis(4, pi / 8) * cis(2, 3 * pi / 8), 8 * I); val("V TT3b", cis(6, 4 * pi / 3) / cis(3, pi / 3), -2)
val("V pauza 1", 2 * cis(1, pi / 6), sqrt(3) + I); val("V pauza 2", cis(1, pi / 6) ** 12, 1)
val("V P4a", (1 + I) ** 8, 16); val("V P4b", (sqrt(3) + I) ** 6, -64)
chk("V P4 proč", not eq((sqrt(3) + I) ** 6, sqrt(3) ** 6 + I ** 6))
val("V TT4a", (1 - I) ** 4, -4); val("V TT4a cis", cis(4, 7 * pi), -4); val("V TT4b", cis(1, pi / 5) ** 10, 1)
roots("V P5", z ** 4 - 16, [2, 2 * I, -2, -2 * I]); val("V P5 proč", (2 * I) ** 4, 16)
chk("V TT5a počet", nroots(z ** 3 + 8) == 3); chk("V TT5a reálné", nreal(z ** 3 + 8) == 1)
roots("V TT5a", z ** 3 + 8, [-2, 1 + sqrt(3) * I, 1 - sqrt(3) * I]); roots("V TT5b", z ** 4 - 1, [1, -1, I, -I])
gon("V NCh Petr", -1 - I, sqrt(2), 5 * pi / 4); val("V NCh Jana", cis(2, pi / 4) ** 4, -16)
roots("V NCh Lukáš", z ** 3 - 8, [2, -1 + sqrt(3) * I, -1 - sqrt(3) * I])
test("V U1", 2 * I, [cis(2, 0), cis(2, pi / 2), cis(2, pi), cis(2, 3 * pi / 2), None], "B")
test_pred("V U2", [simplify(argument(1 + sqrt(3) * I) - t) == 0 for t in [pi / 6, 2 * pi / 3, pi / 3, 5 * pi / 3]] + [False], "C")
test("V U3", cis(4, pi), [-4, 4, -4 * I, 4 * I, None], "A")
w4 = cis(2, pi / 4)
test_pred("V U4", [eq(w4, t) for t in [2 + 2 * I, 1 + I, sqrt(2) - sqrt(2) * I, 1 + sqrt(2) * I]]
          + [not any(eq(w4, t) for t in [2 + 2 * I, 1 + I, sqrt(2) - sqrt(2) * I, 1 + sqrt(2) * I])], "E")
val("V U4 hodnota", w4, sqrt(2) + sqrt(2) * I)
test("V U5", cis(3, pi / 5) * cis(2, 4 * pi / 5), [5, -5, 6, -6, None], "D")
test("V U6", cis(8, pi / 2) / cis(2, pi / 6), [4 * I, 2 * sqrt(3) + 2 * I, 2 + 2 * sqrt(3) * I, 6, None], "C")
test("V U7", cis(1, pi / 4) ** 4, [-1, 1, I, 4 * I, None], "A")
u8 = (1 + I) ** 6; o8 = [8 * I, 8, -8, 6 + 6 * I]
test_pred("V U8", [eq(u8, t) for t in o8] + [not any(eq(u8, t) for t in o8)], "E"); val("V U8 hodnota", u8, -8 * I)
test("V U9", Abs((1 + I) ** 10), [10, 1024, 10 * sqrt(2), 32, None], "D")
test_pred("V U10", [False, True, False, False, False], "B"); roots("V U10", z ** 4 - 1, [1, -1, I, -I])
test("V U11 FSI z2", cos(pi) + I * sin(pi), [1, I, -1, -I, 0], "c")
test("V U12 FSI z4", nroots(z ** 4 + 1), [4, 3, 2, 1, 0], "a")
# ===================== DÚ ČVUT =====================
test("DC A1", 2 + 2 * I, [cis(2, pi / 4), cis(2 * sqrt(2), pi / 4), cis(2 * sqrt(2), 3 * pi / 4), cis(4, pi / 4),
                          cis(2 * sqrt(2), pi / 2)], "B")
gon("DC A1 gon", 2 + 2 * I, 2 * sqrt(2), pi / 4)
test_pred("DC A2", [simplify(argument(-3) - t) == 0 for t in [0, pi / 2, pi, 3 * pi / 2]] + [False], "C")
test("DC A3", -4 * I, [cis(4, pi / 2), cis(4, pi), cis(2, 3 * pi / 2), cis(4, 3 * pi / 2), cis(4, 7 * pi / 4)], "D")
test_pred("DC A4", [simplify(argument(-sqrt(3) - I) - t) == 0 for t in [pi / 6, 5 * pi / 6, 7 * pi / 6, 11 * pi / 6, 4 * pi / 3]], "C")
test("DC A5", cis(2, 3 * pi / 4), [sqrt(2) + sqrt(2) * I, -sqrt(2) + sqrt(2) * I, -1 + I, sqrt(2) - sqrt(2) * I, -2 + 2 * I], "B")
test("DC A6", cis(6, 4 * pi / 3), [-3 - 3 * sqrt(3) * I, 3 - 3 * sqrt(3) * I, -3 * sqrt(3) - 3 * I, -3 + 3 * sqrt(3) * I, -6 * I], "A")
test("DC A7", cis(2, pi / 12) * cis(5, pi / 4), [cis(7, pi / 3), 10 * I, 5 * sqrt(3) + 5 * I, 5 + 5 * sqrt(3) * I, 10], "D")
test("DC A8", cis(12, 7 * pi / 4) / cis(4, pi / 4), [3 * I, -3 * I, -8 * I, 3, -3], "B")
test("DC A9", cis(1, pi / 10) ** 5, [1, -1, -I, 5 * I, I], "E")
test("DC A10", (1 - I) ** 6, [-8 * I, 8, 8 * I, 6 - 6 * I, -8], "C"); val("DC A10 kontrola", (-2 * I) ** 3, 8 * I)
gon("DC A10 gon", 1 - I, sqrt(2), 7 * pi / 4)
test("DC A11", (-1 + sqrt(3) * I) ** 3, [8, -8, 8 * I, -8 * I, -1 + 3 * sqrt(3) * I], "A")
test("DC A12", Abs((1 + I) ** 4 * (sqrt(3) - I) ** 2), [8, 32, 4, 16, 64], "D")
test("DC A13", nroots(z ** 5 + 32), [1, 2, 3, 4, 5], "E")
cands = [[-1], [-1, R(1, 2) + sqrt(3) / 2 * I, R(1, 2) - sqrt(3) / 2 * I], [1, -1, I, -I],
         [1, -R(1, 2) + sqrt(3) / 2 * I, -R(1, 2) - sqrt(3) / 2 * I], [-1, I, -I]]
test_pred("DC A14", [len(c) == 3 and all(eq(t ** 3, -1) for t in c) for c in cands], "B")
roots("DC A14", z ** 3 + 1, cands[1])
test("DC A15", (2 + I) / (2 - I), [1, (5 + 4 * I) / 3, (3 + 4 * I) / 5, (3 - 4 * I) / 5, I], "C")
roots("DC A16", z ** 2 + 4 * z + 8, [-2 + 2 * I, -2 - 2 * I])
test_pred("DC A16 volba", [all(eq((p + s * q) ** 2 + 4 * (p + s * q) + 8, 0) for s in (1, -1))
                           for p, q in [(2, 2 * I), (-2, 4 * I), (-4, 2 * I), (-2, sqrt(2) * I), (-2, 2 * I)]], "E")
# B
v = (1 + I) ** 2026
test("DC B1", re(v), [0, 2 ** 1013, -2 ** 1013, 1, 2 ** 2026], "A"); val("DC B1 hodnota", v, 2 ** 1013 * I)
n_neg = next(n for n in range(1, 50) if eq(im((sqrt(3) + I) ** n), 0) and N(re(expand((sqrt(3) + I) ** n))) < 0)
test("DC B2", n_neg, [3, 6, 12, 2, 4], "B"); val("DC B2 hodnota", (sqrt(3) + I) ** 6, -64); val("DC B2 n=12", (sqrt(3) + I) ** 12, 4096)
test("DC B3", (1 + I) ** 9 / (1 - I) ** 7, [I, -2, 2 * I, -2 * I, 2], "E")
test("DC B4", sum(cis(2, k * pi / 3) for k in range(6)), [2, 12, 0, 6, 64], "C")
roots("DC B4 kořeny", z ** 6 - 64, [cis(2, k * pi / 3) for k in range(6)])
sq = [cis(2, pi / 8 + k * pi / 2) for k in range(4)]
roots("DC B5 kořeny", z ** 4 - 16 * I, sq)
area = simplify(Abs(expand_complex(sq[0] - sq[1])) ** 2)
test("DC B5", area, [4, 16, 2, 8, 4 * sqrt(2)], "D")
ff = symbols('ff', real=True)
zz = cos(ff) + I * sin(ff)
test_pred("DC B6", [eq(simplify(expand_complex(zz + 1 / zz)), t) for t in [2 * cos(ff), 2 * I * sin(ff), 0, 1, 2]], "A")
# C
c3 = expand(zz ** 3)
chk("DC C1 cos3", simplify(expand_trig(cos(3 * ff)) - (4 * cos(ff) ** 3 - 3 * cos(ff))) == 0)
chk("DC C1 re", simplify(expand_trig(cos(3 * ff)) - re(c3)) == 0)
chk("DC C1 im", simplify(expand_trig(sin(3 * ff)) - im(c3)) == 0)
chk("DC C1 sin3", simplify(expand_trig(sin(3 * ff)) - (3 * sin(ff) - 4 * sin(ff) ** 3)) == 0)
val("DC C1 π/3 cos", 4 * R(1, 8) - R(3, 2), -1); val("DC C1 π/3 sin", 3 * sqrt(3) / 2 - 4 * 3 * sqrt(3) / 8, 0)
for n in range(2, 9):  # součet = (u^n − 1)/(u − 1), u^n = 1, u ≠ 1; navíc numericky
    u = cis(1, 2 * pi / n)
    chk(f"DC C2 n={n}", eq(u ** n, 1) and not eq(u, 1)
        and abs(complex(N(sum(u ** k for k in range(n)), 50))) < 1e-40)
val("DC C3", exp(I * (I * pi / 2)), exp(-pi / 2))
chk("DC C3 num", abs(N(exp(pi / 2)) - 4.81) < 0.005 and abs(N(exp(-pi / 2)) - 0.208) < 0.0005)
nb = (1 + I) * cis(1, pi / 3)
val("DC C4", nb, (1 - sqrt(3)) / 2 + (1 + sqrt(3)) / 2 * I); val("DC C4 w", (1 + I) ** 6, -8 * I)
roots("DC C4 vrcholy", z ** 6 + 8 * I, [(1 + I) * cis(1, k * pi / 3) for k in range(6)])
# D
test("DC D1 FSI z3", (1 + I) / I, [1 - I, 1 + I, -1 + I, -1 - I, 1], "a")
test_pred("DC D2 FAST 129", [eq(Abs((1 - I) * (1 + I) / (1 - I * sqrt(3))), t) for t in [5, 3]] + [False]
          + [eq(Abs((1 - I) * (1 + I) / (1 - I * sqrt(3))), 1)], "d")
test_pred("DC D3 FAST 128", [eq(Abs((1 - 2 * I) / (1 + I) * (-I)), t) for t in [1, 0, 5, sqrt(10) / 2]], "d")
test("DC D4 FSI 2017 z2", I ** 2017, [1, I, -1, -I, 0], "b")
test("DC D5 FAST 127", 1 + I ** 4 + I ** 5 + I ** 9, [2 * I, I, 3, 2 + 2 * I], "d")

# ===================== DÚ VŠE =====================
test("DV A1", 3 * I, [cis(3, 0), cis(3, pi), cis(3, pi / 2), cis(3, 3 * pi / 2), None], "C")
test("DV A2", -2, [cis(2, 0), cis(2, pi), cis(2, pi / 2), cis(2, 3 * pi / 2), None], "B")
test_pred("DV A3", [eq(Abs(1 + I), r) and simplify(argument(1 + I) - f) == 0
                    for r, f in [(sqrt(2), pi / 4), (2, pi / 4), (sqrt(2), 3 * pi / 4), (1, pi / 4)]] + [False], "A")
test_pred("DV A4", [simplify(argument(-1 + I) - t) == 0 for t in [5 * pi / 4, 7 * pi / 4, pi / 4, 3 * pi / 4]] + [False], "D")
a5 = [simplify(argument(sqrt(3) - I) - t) == 0 for t in [pi / 6, 5 * pi / 6, 7 * pi / 6, 5 * pi / 3]]
test_pred("DV A5", a5 + [not any(a5)], "E"); gon("DV A5 gon", sqrt(3) - I, 2, 11 * pi / 6)
test("DV A6", cis(3, pi / 2), [3, 3 * I, -3 * I, 3 + 3 * I, None], "B")
test("DV A7", cis(2, pi / 3), [sqrt(3) + I, 2 + 2 * sqrt(3) * I, 1 + sqrt(3) * I, 1 - sqrt(3) * I, None], "C")
test("DV A8", cis(sqrt(2), 5 * pi / 4), [1 + I, -1 + I, 1 - I, -1 - I, None], "D")
test("DV A9", cis(2, pi / 4) * cis(4, pi / 4), [6 * I, 8, 8 * I, 8 + 8 * I, None], "C")
test("DV A10", cis(10, 5 * pi / 6) / cis(5, pi / 3), [2 * I, 5 * I, 2, -2 * I, None], "A")
test("DV A11", cis(1, pi / 6) ** 6, [1, -1, I, 6 * I, None], "B")
a12 = (1 - I) ** 8; o12 = [-16, 16 * I, 8, 256]
test_pred("DV A12", [eq(a12, t) for t in o12] + [not any(eq(a12, t) for t in o12)], "E"); val("DV A12 hodnota", a12, 16)
val("DV A12 cis", cis(16, 14 * pi), 16)
test("DV A13", (sqrt(3) + I) ** 3, [8, 8 * I, -8 * I, 3 * sqrt(3) + I, None], "B")
test("DV A14", nroots(z ** 3 - 8), [1, 2, 3, 8, None], "C")
test("DV A15", (3 + I) * (3 - I), [10, 8, 9, 8 - 6 * I, None], "A")
roots("DV A16", z ** 2 + 2 * z + 5, [-1 + 2 * I, -1 - 2 * I])
test_pred("DV A16 volba", [all(eq((p + s * q) ** 2 + 2 * (p + s * q) + 5, 0) for s in (1, -1))
                           for p, q in [(1, 2 * I), (-1, 2 * I), (-2, I), (-1, 4 * I)]] + [False], "B")
test("DV B1", (1 + I) ** 12, [64, 64 * I, -64, -64 * I, None], "C")
n_pos = next(n for n in range(1, 50) if eq(im((1 + I) ** n), 0) and N(re(expand((1 + I) ** n))) > 0)
test("DV B2", n_pos, [4, 8, 2, 16, None], "B"); val("DV B2 n=4", (1 + I) ** 4, -4)
p3 = I * (3 + I)
test_pred("DV B3", [eq(p3, a + b * I) for a, b in [(1, -3), (-3, 1), (3, -1), (-1, 3)]] + [False], "D")
test("DV B4", nreal(z ** 6 - 1), [2, 1, 0, 6, None], "A")
sqv = [(2 + I) * I ** k for k in range(4)]
val("DV C1 v2", sqv[1], -1 + 2 * I); val("DV C1 v3", sqv[2], -2 - I); val("DV C1 v4", sqv[3], 1 - 2 * I)
c2 = expand(zz ** 2)
chk("DV C2 cos2", simplify(re(c2) - (cos(ff) ** 2 - sin(ff) ** 2)) == 0 and simplify(expand_trig(cos(2 * ff)) - re(c2)) == 0)
chk("DV C2 sin2", simplify(im(c2) - 2 * sin(ff) * cos(ff)) == 0 and simplify(expand_trig(sin(2 * ff)) - im(c2)) == 0)
val("DV C2 π/6", R(3, 4) - R(1, 4), cos(pi / 3)); val("DV C2 π/6 sin", 2 * R(1, 2) * sqrt(3) / 2, sin(pi / 3))
for n in range(1, 17):
    w = expand((1 + I) ** n)
    chk(f"DV C3 n={n} reálné", (im(w) == 0) == (n % 4 == 0))
    chk(f"DV C3 n={n} ryze imag.", (re(w) == 0) == (n % 4 == 2))
test("DV D1 FSI z6", (1 + I) / (1 - I), [1, I, -I, 0, -1], "b")
test_pred("DV D2 FAST 130", [eq(Abs((sqrt(3) + I) / (1 + I * sqrt(3))), t) for t in [1, 5]] + [False, False], "a")
test("DV D3", -sqrt(3) + I, [cis(2, pi / 6), cis(2, 2 * pi / 3), cis(2, 5 * pi / 6), cis(4, 5 * pi / 6), None], "c")
test("DV D4", cis(2, pi / 12) ** 6, [12 * I, 64, 32 * I, 64 * I, None], "d")
test("DV D5", Abs((sqrt(3) + I) ** 5), [10, 32, 16, 2 ** 10, None], "b")
test("DV D6", nreal(z ** 4 + 16), [0, 1, 2, 4, None], "a")
roots("DV D6 kořeny", z ** 4 + 16, [s1 * sqrt(2) + s2 * sqrt(2) * I for s1 in (1, -1) for s2 in (1, -1)])


print(f"OK {ok}, FAIL {bad}")
raise SystemExit(1 if bad else 0)
