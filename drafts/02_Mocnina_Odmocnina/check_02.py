#!/usr/bin/env python3
"""Проверка всех ответов темы 2 «Mocnina. Odmocnina»: лекции и ДЗ, ČVUT и VŠE.
Запуск: python3 check_02.py (нужен sympy). Числа — точно (sympy); выражения с буквами
сравниваются точно (radsimp/simplify) и дополнительно в нескольких точках.
Для тестовых задач проверяется, что верен ровно один вариант."""
import os
import re
from sympy import (symbols, Rational as R, sqrt, root, simplify, radsimp, nsimplify, expand, factor,
                   Abs, S, Integer, Interval, oo, N, Set)

a, b, x, y = symbols('a b x y', positive=True)
X = symbols('X', real=True)           # pro výrazy s absolutní hodnotou
ok = bad = 0
PTS = [R(2), R(3, 7), R(11, 5), R(9)]


def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1
        print("FAIL", name, info)


def eq(u, v):
    u, v = S(u), S(v)
    if isinstance(u, Set) or isinstance(v, Set):
        return u == v
    d = u - v
    if d == 0 or simplify(radsimp(d)) == 0:
        return True
    fs = sorted(d.free_symbols, key=str)
    if not fs:
        return abs(N(d, 50)) < 1e-40
    # číselně v několika bodech (všechny proměnné kladné)
    for p in PTS:
        for q in PTS:
            sub = {s: (p if k % 2 == 0 else q) for k, s in enumerate(fs)}
            if abs(N(d.subs(sub), 50)) > 1e-30:
                return False
    return True


def val(name, got, want):
    chk(name, eq(got, want), f"got {got} want {want}")


def test(name, right, options, key):
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if o is not None and eq(o, right)]
    chk(name, hits == [key], f"hits {hits} want {key} (right = {right})")


def test_pred(name, options, key):
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if o]
    chk(name, hits == [key], f"hits {hits} want {key}")


# ===================== VZORCE E1–E10 (na číslech a symbolech) =====================
for m in range(-3, 5):
    for n in range(-3, 5):
        chk(f"E2 {m},{n}", eq(a ** m * a ** n, a ** (m + n)) and eq((a ** m) ** n, a ** (m * n)) and eq((a * b) ** n, a ** n * b ** n))
chk("E3", S(5) ** 0 == 1 and S(2) ** -3 == R(1, 8) and (R(2, 3)) ** -2 == R(9, 4))
chk("E4", (-2) ** 4 == 16 and -2 ** 4 == -16 and (-2) ** 3 == -8)
chk("E5", expand((a + b) ** 2 - a ** 2 - 2 * a * b - b ** 2) == 0 and expand((a - b) * (a + b) - a ** 2 + b ** 2) == 0
    and expand((a + b) ** 3 - (a ** 3 + 3 * a ** 2 * b + 3 * a * b ** 2 + b ** 3)) == 0
    and expand((a - b) * (a ** 2 + a * b + b ** 2) - (a ** 3 - b ** 3)) == 0 and expand((a + b) * (a ** 2 - a * b + b ** 2) - (a ** 3 + b ** 3)) == 0)
chk("E7", all(sqrt(S(k) ** 2) == abs(k) for k in range(-6, 7)))
chk("E8", eq(root(a * b, 3), root(a, 3) * root(b, 3)) and eq(root(root(a, 2), 3), root(a, 6)) and eq(root(a ** 6, 4), sqrt(a ** 3))
    and sqrt(9 + 16) != sqrt(9) + sqrt(16))
chk("E9", eq(a ** R(2, 3), root(a ** 2, 3)) and S(27) ** R(2, 3) == 9)
chk("E10", eq(1 / sqrt(a), sqrt(a) / a) and eq(1 / (sqrt(a) + sqrt(b)), (sqrt(a) - sqrt(b)) / (a - b)))

# ===================== LEKCE ČVUT =====================
chk("Úvod", 2 ** 42 * R(1, 10000) / 1000 > 384000 and 2 ** 42 * R(1, 10000) / 1000 < 500000 and 2 ** 10 == 1024)
chk("Úvod tabulka", [round(float(2 ** k * 0.1)) for k in (10, 20)] == [102, 104858] and abs(2 ** 30 * 1e-4 / 1000 - 107) < 1)
chk("Opakování", 2 ** 4 == 16 and Interval.Ropen(-2, 3).intersect(Interval.Lopen(0, 5)) == Interval.open(0, 3) and 7 + 5 - 2 == 10)
chk("Objevná A", 2 ** 3 * 2 ** 4 == 2 ** 7 and (2 ** 3) ** 4 == 2 ** 12 and 2 ** 7 // 2 ** 3 == 2 ** 4)
chk("Př1", 2 ** 5 * 2 ** 3 == 256 and (3 ** 2) ** 3 == 729 and 3 ** (2 ** 3) == 3 ** 8 and 3 ** 8 != 729
    and eq((2 * a ** 3 * b) ** 4, 16 * a ** 12 * b ** 4) and eq(x ** 7 * y ** 2 / (x ** 3 * y ** 2), x ** 4) and 2 ** 3 * 3 ** 2 != 6 ** 5)
chk("Teď ty 1", eq((x ** 2 * y) ** 3 * x ** 4 / (x ** 5 * y ** 2), x ** 5 * y) and (-1) ** 2027 + (-1) ** 2026 == 0
    and -3 ** 2 + (-2) ** 3 == -17 and 2 ** 100 % 10 == 6)
chk("Př2", expand((2 * x - 3) ** 2) == 4 * x ** 2 - 12 * x + 9 and 101 * 99 == 9999 and 49 ** 2 == 2401
    and expand((x - 2) * (x ** 2 + 2 * x + 4)) == x ** 3 - 8 and expand((x + 1) ** 3) == x ** 3 + 3 * x ** 2 + 3 * x + 1)
chk("Teď ty 2", expand((3 * a + 2 * b) ** 2) == 9 * a ** 2 + 12 * a * b + 4 * b ** 2 and 1002 * 998 == 999996 and 51 ** 2 - 49 ** 2 == 200
    and expand((3 * x + 1) * (9 * x ** 2 - 3 * x + 1)) == 27 * x ** 3 + 1)
chk("Objevná B", [S(2) ** k for k in (0, -1, -2)] == [1, R(1, 2), R(1, 4)])
chk("Př3", S(2) ** -3 == R(1, 8) and R(2, 3) ** -2 == R(9, 4) and 1 + R(1, 10) + R(1, 100) == R(111, 100)
    and eq((a ** -2 * b) ** -3 * a ** -4, a ** 2 / b ** 3) and R(42, 10 ** 6) == R(42, 10) * R(1, 10 ** 5) and 3 * 10 ** 8 * 2 * R(1, 1000) == 6 * 10 ** 5
    and S(-2) ** -2 == R(1, 4))
chk("Teď ty 3", S(5) ** -2 * 25 == 1 and R(1, 2) ** -3 + S(3) ** -1 * 9 == 11 and eq((x ** -1 * y ** 2) ** -2 * x ** -2 * y ** 5, y)
    and R(25, 10000) * 4 * 10 ** 5 / (2 * R(1, 1000)) == 5 * 10 ** 5)
# Praxe I
test("U1", (S(2) ** 3) ** 2 * S(2) ** -4 / S(2) ** 0, [4, R(1, 4), 16, 2, 32], "A")
test("U2", -3 ** 2 + (-3) ** 2 - (-3) ** 3, [-27, 27, 9, 45, 0], "B")
test("U3", (a ** -2 * b ** 3) ** -2 * a ** -3 * b ** 5, [a * b, b / a, a / b, a ** 7 / b, a * b ** 11], "C")
test("U4", R(36, 100000) * 5 * 10 ** 7 / (R(12, 10) * R(1, 100)),
     [R(15, 10) * 10 ** 5, R(15, 10) * R(1, 10 ** 6), 15 * 10 ** 6, R(15, 10) * 10 ** 6, 6 * 10 ** 5], "D")
test("U5", expand((x - 3) ** 2 - (x + 3) ** 2), [0, 18, -6 * x, 12 * x, -12 * x], "E")
test("U6", 2 ** 10 + 2 ** 10, [2 ** 20, 4 ** 10, 2 ** 11, 4 ** 20, 2 ** 100], "C")
chk("Pauza", 256 ** 3 == 2 ** 24 and round(10 ** 12 / 2 ** 30) == 931)
chk("Objevná C", 7 < sqrt(50) < 8 and sqrt(50) == 5 * sqrt(2) and sqrt(S(-3) ** 2) == 3 and sqrt(25) == 5)
chk("Př4", sqrt(72) == 6 * sqrt(2) and eq(root(54, 3), 3 * root(2, 3)) and sqrt((1 - sqrt(2)) ** 2) == sqrt(2) - 1
    and sqrt(2) * sqrt(8) == 4 and eq(root(a ** 3, 6), sqrt(a)))
chk("Teď ty 4", sqrt(75) - sqrt(12) == 3 * sqrt(3) and simplify(sqrt((2 - sqrt(5)) ** 2) - (sqrt(5) - 2)) == 0
    and eq(root(16, 3) + root(54, 3), 5 * root(2, 3)) and all(eq(root(81 * S(t) ** 8, 4), 3 * S(t) ** 2) for t in (-3, -1, 2)))
chk("Objevná D", eq((a ** R(1, 2)) ** 2, a) and eq(root(a ** 2, 3), a ** R(2, 3)))
chk("Př5", S(27) ** R(2, 3) == 9 and S(16) ** R(-3, 4) == R(1, 8) and eq(sqrt(a) * root(a, 3), a ** R(5, 6)) and eq(sqrt(a * root(a, 3)), a ** R(2, 3)))
chk("Teď ty 5", S(32) ** R(3, 5) == 8 and R(1, 9) ** R(-1, 2) == 3 and eq(root(a ** 2, 3) * sqrt(a) / a, a ** R(1, 6)) and eq(root(a * sqrt(a), 4), a ** R(3, 8)))
chk("Př6", eq(10 / sqrt(5), 2 * sqrt(5)) and eq(1 / (sqrt(3) - 1), (sqrt(3) + 1) / 2) and eq(1 / root(2, 3), root(4, 3) / 2))
chk("Teď ty 6", eq(12 / sqrt(6), 2 * sqrt(6)) and eq(4 / (sqrt(7) + sqrt(3)), sqrt(7) - sqrt(3)) and eq((sqrt(2) + 1) / (sqrt(2) - 1), 3 + 2 * sqrt(2)))
chk("Najdi chybu", -2 ** 4 == -16 and expand((x + 3) ** 2) == x ** 2 + 6 * x + 9 and sqrt(S(-3) ** 2) == 3 and sqrt(9 + 16) == 5)
# Praxe II
test("U7", sqrt(50) + sqrt(18) - sqrt(8), [6 * sqrt(2), sqrt(60), 10, 4 * sqrt(2), 8 * sqrt(2)], "A")
xx = S(-5)
test("U8", sqrt(xx ** 2) - xx, [0, -10, 25, 10, 5], "D")
test("U9", root(a ** 2, 3) * sqrt(a) / a ** R(1, 6), [a ** R(2, 3), a, sqrt(a), a ** R(4, 3), a ** R(1, 6)], "B")
test("U10", S(8) ** R(2, 3) + S(16) ** R(-1, 2), [4, -4, R(9, 2), R(65, 16), R(17, 4)], "E")
test("U11", 6 / sqrt(3), [3 * sqrt(2), sqrt(3) / 2, 2 * sqrt(3), 6 * sqrt(3), 18], "C")
test("U12", 2 / (sqrt(5) - sqrt(3)), [sqrt(5) - sqrt(3), sqrt(5) + sqrt(3), 2 * (sqrt(5) + sqrt(3)), (sqrt(5) + sqrt(3)) / 2, 1 / (sqrt(5) + sqrt(3))], "B")
test("U13", root(R(8, 1000), 3) + root(R(16, 10000), 4), [R(4, 10), R(4, 100), R(2, 10), R(6, 10), 4], "A")
nums = [S(2) ** 30, S(3) ** 20, S(5) ** 12, S(10) ** 9]
test_pred("U14", [n_ == max(nums) for n_ in nums] + [len(set(nums)) == 1], "B")
test("U15", sqrt(4 - 2 * sqrt(3)), [sqrt(3) + 1, 1 - sqrt(3), 2 - sqrt(3), sqrt(3) - 1, sqrt(2)], "D")
test("U16", 4 * 5 ** 2, [25, 20, 10, 50, 100], "E")      # 4^{x+1} = 4·(2^x)^2
# Reálné 17–20
z17 = 6 * x ** 3 * b ** 3 / (25 * y ** 4) * 15 * y / b ** 2
o17 = [2 * x ** 3 * b ** 5 / (75 * y ** 5), 18 * b * x ** 3 / (5 * y ** 3), 2 * x ** 3 * b ** 5 / (75 * y ** 2),
       5 * b * x ** 3 / (18 * y ** 3), 18 * b * x ** 3 / (5 * y ** 3)]
chk("U17 FEL tvar: správný tvar mají jen b) a e)", [k for k, o in zip("abcde", o17) if eq(o, z17)] == ["b", "e"])
# podmínky: výraz je definován právě pro y≠0 ∧ b≠0 (x libovolné) → jen b) má správný tvar i podmínky (e má jen y≠0)
cond_ok = {"a": False, "b": True, "c": False, "d": False, "e": False}
test_pred("U17 FEL (tvar i podmínky)", [cond_ok[k] for k in "abcde"], "b")
test("U18 FEKT", root(x ** 3 * sqrt(x), 7), [x ** R(1, 2), x ** R(-1, 2), x ** R(4, 7), x ** R(-4, 7), x ** R(-7, 4)], "a")
test("U19 FSI", 1 / (sqrt(3) + sqrt(2)) + 1 / (sqrt(3) - sqrt(2)), [3 * sqrt(2), 2 * sqrt(3), 2 * sqrt(3) / 5, 2 / (2 * sqrt(3)), 2 / sqrt(3)], "b")
# U20 FIT: √(x : 1/x) = |x| pro x ≠ 0 (i záporné)
w = [sqrt(S(t) / (1 / S(t))) for t in (-3, -1, 2, 5)]
opts20 = [lambda t: abs(t), None, lambda t: t, None, lambda t: 1]
test_pred("U20 FIT", [f is not None and all(sqrt(S(t) / (1 / S(t))) == f(S(t)) for t in (-3, -1, 2, 5)) for f in opts20], "a")
# Výhled
x2 = R(3, 2); x3 = (x2 + 2 / x2) / 2; x4 = (x3 + 2 / x3) / 2
chk("Výhled", x3 == R(17, 12) and x4 == R(577, 408) and abs(N(x4 - sqrt(2))) < 3e-6)

# ===================== LEKCE VŠE =====================
_d = os.path.dirname(os.path.abspath(__file__))


def ulohy(fn, pref=""):
    t = open(os.path.join(_d, fn), encoding="utf-8").read()
    return {pref + m.group(1): m.group(2).split("\n", 1)[1].strip()
            for m in re.finditer(r"\\begin\{uloha\}\{Úloha " + pref + r"(\d+)(.*?)\\end\{uloha\}", t, re.S)}


UC, UV = ulohy("Lekce_02_Mocnina_Odmocnina_CVUT.tex"), ulohy("Lekce_02_Mocnina_Odmocnina_VSE.tex")
for v_, c_ in [(1, 1), (2, 2), (3, 3), (4, 4), (5, 6), (6, 7), (7, 8), (8, 10), (9, 11), (10, 14)]:
    chk(f"LV úloha {v_} = ČVUT {c_}", UV[str(v_)] == UC[str(c_)])
# U11 VŠE B: (x^-1 + y^-1)/(x^-2 - y^-2) = xy/(y-x), definováno pro x,y≠0, y≠±x
xr, yr = symbols('xr yr', real=True)
lhs = (1 / xr + 1 / yr) / (1 / xr ** 2 - 1 / yr ** 2)
chk("LV U11 tvar", simplify(lhs - xr * yr / (yr - xr)) == 0)
def dom_lhs(p, q): return p != 0 and q != 0 and p * p != q * q
cands = {"a": (lambda p, q: p * q / (p - q), lambda p, q: p != 0 and q != 0 and q != p),
         "b": (lambda p, q: p * q / (q + p), lambda p, q: p != 0 and q != 0 and q != p and q != -p),
         "c": (lambda p, q: p * q / (q - p), lambda p, q: p != 0 and q != 0 and q != p),
         "d": (lambda p, q: p * q / (q - p), lambda p, q: p != 0 and q != 0 and q != p and q != -p)}
grid = [S(k) for k in (-3, -2, -1, 0, 1, 2, 3)]
good = {}
for k, (f, cnd) in cands.items():
    g = True
    for p in grid:
        for q in grid:
            if cnd(p, q) != dom_lhs(p, q):
                g = False
            elif dom_lhs(p, q) and simplify(lhs.subs({xr: p, yr: q}) - f(p, q)) != 0:
                g = False
    good[k] = g
test_pred("LV U11 VŠE B", [good["a"], good["b"], good["c"], good["d"], not any(good.values())], "d")
test("LV U12 ČZU PEF", sqrt(x * root(sqrt(x), 3)), [x ** R(7, 6), x ** R(5, 6), x ** R(7, 12), x ** R(3, 2), None], "c")

# ===================== DÚ (část A a C společné) =====================
dc, dv = ulohy("DU_02_Mocnina_Odmocnina_CVUT.tex", "A"), ulohy("DU_02_Mocnina_Odmocnina_VSE.tex", "A")
chk("DÚ A stejné", dc == dv and len(dc) == 16)
test("A1", (S(3) ** 4) ** 2 * S(3) ** -5 / S(3) ** 2, [R(1, 3), 3, 9, 27, S(3) ** 11], "B")
test("A2", (-2) ** 3 - (-2) ** 2 - 2 ** 2, [0, -8, -16, 16, -4], "C")
test("A3", R(2, 5) ** -2, [-R(4, 25), R(4, 25), -R(25, 4), R(5, 2), R(25, 4)], "E")
test("A4", x ** -3 * y ** 2 / (x ** -5 * y ** -1), [x ** 2 * y ** 3, x ** -8 * y, x ** 8 * y ** 3, x ** 2 * y, x ** -2 * y ** -3], "A")
test("A5", R(3, 10000) * 2 * 10 ** 5 / (6 * R(1, 10000)), [R(1, 10 ** 5), 10 ** 4, 6 * 10 ** 5, 10 ** 5, 10 ** 6], "D")
test("A6", expand((2 * a - b) ** 2 - (2 * a + b) ** 2), [0, -2 * b ** 2, -8 * a * b, 8 * a * b, -4 * a * b], "C")
test("A7", 99 ** 2, [9801, 9899, 9081, 9999, 9810], "A")
test("A8", x ** 3 - 27, [(x - 3) ** 3, (x - 3) * (x ** 2 + 3 * x + 9), (x - 3) * (x ** 2 - 3 * x + 9), (x + 3) * (x ** 2 - 3 * x + 9), (x - 3) * (x + 3) ** 2], "B")
test("A9", sqrt(48) - sqrt(27) + sqrt(12), [sqrt(33), 9 * sqrt(3), 3, sqrt(3), 3 * sqrt(3)], "E")
o10 = [lambda t: 1, lambda t: -1, lambda t: t, lambda t: abs(t), lambda t: 0]
test_pred("A10", [all(sqrt(S(t) ** 2) / S(t) == f(S(t)) for t in (-4, -1, R(-1, 2))) for f in o10], "B")
test("A11", S(27) ** R(-2, 3), [-9, -18, R(1, 18), R(1, 9), 9], "D")
test("A12", root(a * sqrt(a), 3), [a ** R(1, 2), a ** R(1, 6), a ** R(5, 6), a ** R(3, 2), a ** R(2, 3)], "A")
test("A13", 15 / sqrt(5), [5 * sqrt(3), sqrt(5) / 3, 3 * sqrt(5), 15 * sqrt(5), 3], "C")
test("A14", 1 / (sqrt(7) - 2), [sqrt(7) + 2, (sqrt(7) - 2) / 3, (sqrt(7) + 2) / 5, (sqrt(7) + 2) / 3, sqrt(7) - 2], "D")
test("A15", 2 ** len([k for k in range(1, 20) if k <= 5]), [31, 64, 25, 10, 32], "E")
test("A16", Interval.Lopen(-1, 4) - Interval.Ropen(2, 5),
     [Interval.open(-1, 2), Interval.Lopen(-1, 2), Interval.Ropen(4, 5), Interval.open(-1, 5), Interval.Lopen(2, 4)], "A")
# B
bc, bv = ulohy("DU_02_Mocnina_Odmocnina_CVUT.tex", "B"), ulohy("DU_02_Mocnina_Odmocnina_VSE.tex", "B")
chk("DÚ VŠE B = ČVUT B1,B3,B5,B6", [bv["B1"], bv["B2"], bv["B3"], bv["B4"]] == [bc["B1"], bc["B3"], bc["B5"], bc["B6"]])
n = symbols('n', positive=True, integer=True)
test("B1", (2 ** (n + 2) - 2 ** n) / (3 * 2 ** (n - 1)), [1, 2 ** n, 2, 4, 2 ** (n + 1)], "C")
s3, c5, s30 = sqrt(3), root(5, 3), root(30, 6)
test_pred("B2", [s3 < c5 < s30, s30 < s3 < c5, c5 < s30 < s3, c5 < s3 < s30, s3 < s30 < c5], "D")
test("B3", (sqrt(3) - 1) ** 2 + (sqrt(3) + 1) ** 2, [4, 6, 4 + 2 * sqrt(3), 2, 8], "E")
test("B4", 1 / (1 + sqrt(2) + sqrt(3)), [(2 + sqrt(2) - sqrt(6)) / 4, (2 + sqrt(2) + sqrt(6)) / 4, (1 + sqrt(2) - sqrt(3)) / 2,
                                          sqrt(3) - sqrt(2) - 1, (sqrt(6) - sqrt(2)) / 4], "A")
o5 = [lambda t: 2 * t - 1, lambda t: 1, lambda t: -1, lambda t: 1 - 2 * t, lambda t: t]
test_pred("B5", [all(sqrt(S(t) ** 2 - 2 * S(t) + 1) + S(t) == f(S(t)) for t in (-3, 0, R(1, 2))) for f in o5], "B")
from sympy import log
xl = log(3, 2)
test("B6", S(8) ** (xl / 3) * S(4) ** (-xl), [3, R(1, 9), 9, R(1, 3), -3], "D")
# C
chk("C1", pow(7, 100, 100) == 1 and pow(7, 2027, 100) == 43 and 7 ** 4 == 2401)
chk("C2", 2 ** 700 > 5 ** 300 and 2 ** 7 == 128 and 3 ** 40 > 4 ** 30 and 3 ** 40 == 81 ** 10 and 4 ** 30 == 64 ** 10)
chk("C3", abs(2 ** (-9 / 4) - 0.2102) < 1e-3 and abs(2 ** (-7 / 4) - 0.2973) < 1e-3 and 2 ** 4 == 16)
chk("C4", eq(sqrt(2 + sqrt(3)), (sqrt(6) + sqrt(2)) / 2) and eq(sqrt(7 - 4 * sqrt(3)), 2 - sqrt(3)))
# D ČVUT
test("D1 FBMI 1", root(a ** 2, 3) * sqrt(a ** 3), [a, a ** R(13, 6), a ** R(7, 6), a ** R(4, 3), None], "b")
test("D2 FBMI 7", sqrt(a ** 3 * b ** 2) ** 3, [a * b ** R(1, 3), a ** 6 * b ** 4, a ** R(1, 2) * b ** R(3, 2), a ** R(9, 2) * b ** 3, None], "d")
test("D3 FEKT 2022", a ** R(1, 3) * b ** -4, [root(b, 4) / a ** 3, root(a, 3) / root(b, 4), -b ** 4 / a ** 3, -root(a, 3) * root(b, 4), root(a, 3) / b ** 4], "e")
test("D4 FSI z5", (5 * sqrt(2) + 4 * sqrt(3)) / (5 * sqrt(2) - 4 * sqrt(3)),
     [98 - 40 * sqrt(6), 49 - 20 * sqrt(6), 49 + 20 * sqrt(6), 49 * sqrt(2) - 20 * sqrt(3), 49 * sqrt(2) + 20 * sqrt(6)], "c")
yy, xx_ = S(2), S(-1)
test("D5 FAST v1/7", (yy + xx_) ** xx_ - (-yy / xx_ + 1), [-2, 0, 2, 4, None], "a")
test("D6 FSI z10", (S(5) ** -1 + S(3) ** -1) / (S(15) ** -1 + S(-7) ** -1), [-7, R(7, 15), -R(7, 15), R(-15, 2), -R(7, 3)], "a")
# D VŠE
dc_, dv_ = ulohy("DU_02_Mocnina_Odmocnina_CVUT.tex", "D"), ulohy("DU_02_Mocnina_Odmocnina_VSE.tex", "D")
chk("VŠE D4 = ČVUT D6", dv_["D4"] == dc_["D6"])
p, r = symbols('p r', positive=True)
e1 = sqrt(p - sqrt(2 * p * r - r ** 2)) * sqrt(p + sqrt(2 * p * r - r ** 2))
okD1 = all(eq(e1.subs({p: P, r: Q}), P - Q) and not eq(e1.subs({p: P, r: Q}), Q - P) for P, Q in [(5, 2), (7, 3), (R(9, 2), 4)])
test_pred("DV D1 ČZU 2017", [False, okD1, False, False, False], "b")
chk("DV D1 jiné možnosti", all(not eq(e1.subs({p: 5, r: 2}), v) for v in (5 * (1 - 2), 5 + 2, 2 - 5)))
aa, bb = S(-2), S(-1)
test("DV D2 FAST v2/7", (bb - aa) ** bb - (-aa / bb - 1), [-2, 0, 2, 4, None], "d")
test("DV D3 FBMI 3", a ** -2 * sqrt(a ** 3), [1 / sqrt(a), sqrt(a ** 5), a ** R(-3, 2), 1 / root(a, 5), None], "a")
# D5: (a^-2 - b^-2)/(a^-1 - b^-1) = (a+b)/(ab), definováno pro a,b≠0, a≠b
ar, br = symbols('ar br', real=True)
lhs5 = (1 / ar ** 2 - 1 / br ** 2) / (1 / ar - 1 / br)
chk("DV D5 tvar", simplify(lhs5 - (ar + br) / (ar * br)) == 0)
def dom5(P, Q): return P != 0 and Q != 0 and P != Q
c5s = {"a": (lambda P, Q: (P + Q) / (P * Q), lambda P, Q: P != 0 and Q != 0 and P != Q),
       "b": (lambda P, Q: (P + Q) / (P * Q), lambda P, Q: P != 0 and Q != 0),
       "c": (lambda P, Q: (P - Q) / (P * Q), lambda P, Q: P != 0 and Q != 0 and P != Q),
       "d": (lambda P, Q: P * Q / (P + Q), lambda P, Q: P != 0 and Q != 0 and P != Q and P != -Q)}
good5 = {}
for k, (f, cnd) in c5s.items():
    g = True
    for P in grid:
        for Q in grid:
            if cnd(P, Q) != dom5(P, Q):
                g = False
            elif dom5(P, Q) and simplify(lhs5.subs({ar: P, br: Q}) - f(P, Q)) != 0:
                g = False
    good5[k] = g
test_pred("DV D5", [good5["a"], good5["b"], good5["c"], good5["d"], not any(good5.values())], "a")
v6 = sqrt(2) ** -4 * S(8) ** R(2, 3) / S(4) ** R(-1, 2)
test_pred("DV D6", [0 <= v6 < 1, 1 <= v6 < 2, 2 <= v6 < 3, 3 <= v6 < 4, not (0 <= v6 < 4)], "c")
chk("DV D6 = 2", v6 == 2)

print(f"OK {ok}, FAIL {bad}")
raise SystemExit(1 if bad else 0)
