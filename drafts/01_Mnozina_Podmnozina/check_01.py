#!/usr/bin/env python3
"""Проверка всех ответов темы 1 «Množina. Podmnožina»: лекции и ДЗ, ČVUT и VŠE.
Запуск: python3 check_01.py (нужен sympy). Множества — точно (set, sympy Interval/Union),
словесные задачи — перебором областей диаграммы Венна. Для тестовых задач проверяется,
что верен ровно один вариант."""
import os
import re
from itertools import combinations, product
from sympy import Interval, Union, FiniteSet, S, oo, Integer, sqrt, pi, Rational as R

ok = bad = 0


def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1
        print("FAIL", name, info)


def test(name, right, options, key):
    """ровно один вариант равен right, и это вариант key"""
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if o is not None and o == right]
    chk(name, hits == [key], f"hits {hits} want {key} (right = {right})")


def test_pred(name, options, key):
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if o]
    chk(name, hits == [key], f"hits {hits} want {key}")


def subsets(A):
    A = list(A)
    return [frozenset(c) for r in range(len(A) + 1) for c in combinations(A, r)]


def Z(a, b):
    """целые числа из множества (sympy) в окне [a, b]"""
    return lambda M: {k for k in range(a, b + 1) if M.contains(Integer(k)) == True}


def I(a, b, lo, ro):
    """интервал: lo/ro — True, если конец открыт («(» / «)»)"""
    return Interval(a, b, left_open=lo, right_open=ro)


Rl = S.Reals


def venn3(total, a, b, c, ab, ac, bc, abc, none=None):
    """области диаграммы трёх множеств по данным; возвращает dict или None, если область < 0"""
    r = {"abc": abc, "ab": ab - abc, "ac": ac - abc, "bc": bc - abc}
    r["a"] = a - r["ab"] - r["ac"] - abc
    r["b"] = b - r["ab"] - r["bc"] - abc
    r["c"] = c - r["ac"] - r["bc"] - abc
    union = sum(r.values())
    r["none"] = total - union if total is not None else none
    return r


N = lambda a, b: set(range(a, b + 1))

# ============ ВЗОРЦЫ M3, M5, M7, M8 (проверка на всех подмножествах малого U) ============
for n in range(0, 7):
    A = set(range(n))
    ss = subsets(A)
    chk(f"M3 n={n}", len(ss) == 2 ** n and len([s for s in ss if s]) == 2 ** n - 1
        and len([s for s in ss if s != A]) == 2 ** n - 1 and (n == 0 or len([s for s in ss if s and s != A]) == 2 ** n - 2))
U5 = set(range(5))
allsub = subsets(U5)
m5 = m7 = True
for A, B in product(allsub, repeat=2):
    A, B = set(A), set(B)
    m5 &= (U5 - (A | B)) == (U5 - A) & (U5 - B) and (U5 - (A & B)) == (U5 - A) | (U5 - B) and A - B == A & (U5 - B)
    m7 &= len(A | B) == len(A) + len(B) - len(A & B)
chk("M5 de Morgan", m5)
chk("M7", m7)
U4 = set(range(4))
m8 = all(len(A | B | C) == len(A) + len(B) + len(C) - len(A & B) - len(A & C) - len(B & C) + len(A & B & C)
         for A, B, C in product([set(s) for s in subsets(U4)], repeat=3))
chk("M8", m8)

# ===================== LEKCE ČVUT =====================
# Na úvod
r = 30 - (20 + 15 - 8)
test("Úvod", r, [0, 3, -5, 13], "B")
chk("Úvod oblasti", (20 - 8, 8, 15 - 8, r) == (12, 8, 7, 3) and 12 + 8 + 7 + 3 == 30)
# Rozcvička: 0∉N, 0,333…=1/3, √2 ∉ Q, celá: −3, √9
chk("Rozcvička", R(1, 3) == R(333, 999) and not sqrt(2).is_rational and [x for x in [-3, R(3, 2), sqrt(9), pi] if x.is_integer] == [-3, 3])
# Objevná A
chk("Objevná A", N(1, 4) == {x for x in range(1, 5)} and [x for x in range(10, 100) if x % 25 == 0] == [25, 50, 75] and len(subsets({"a", "b"})) == 4)
# Příklad 1
chk("Př1", N(1, 4) == {x for x in range(1, 100) if x <= 4} and {x for x in range(-10, 10) if -2 <= x < 3} == {-2, -1, 0, 1, 2}
    and {1, 2, 2, 3} == {3, 2, 1} and len({frozenset()}) == 1)
# Teď ty 1
t1 = [{x for x in range(1, 50) if x * x < 20}, {x for x in range(-10, 10) if -3 < x <= 1}, {x for x in range(1, 13) if 12 % x == 0},
      {x for x in range(-10, 10) if x * x - 5 * x + 6 == 0}]
chk("Teď ty 1", t1 == [{1, 2, 3, 4}, {-2, -1, 0, 1}, {1, 2, 3, 4, 6, 12}, {2, 3}] and [len(s) for s in t1] == [4, 4, 6, 2])
# Příklad 2, Teď ty 2
chk("Př2", len(subsets("abc")) == 8 and len([s for s in subsets("abc") if s and len(s) < 3]) == 6)
A12 = {1, 2}
chk("Teď ty 2", len(subsets(range(5))) == 32 and 2 ** 6 - 2 == 62 and len([d for d in range(1, 13) if 12 % d == 0]) == 6
    and [2 in A12, frozenset({2}) in A12, {2} <= A12, frozenset() in A12, set() <= A12] == [True, False, True, False, True]
    and [n for n in range(20) if 2 ** n == 64] == [6])
# Objevná B, Příklad 3
U = N(1, 10); A = {2, 4, 6, 8, 10}; B = {3, 6, 9}
chk("Př3", A | B == {2, 3, 4, 6, 8, 9, 10} and A & B == {6} and A - B == {2, 4, 8, 10} and B - A == {3, 9} and U - A == {1, 3, 5, 7, 9}
    and U - (A | B) == {1, 5, 7} == (U - A) & (U - B))
# Teď ty 3
U = N(1, 12); A = {d for d in U if 12 % d == 0}; B = {x for x in U if x % 2}
chk("Teď ty 3", A | B == {1, 2, 3, 4, 5, 6, 7, 9, 11, 12} and A & B == {1, 3} and A - B == {2, 4, 6, 12} and U - B == {2, 4, 6, 8, 10, 12}
    and len(U - (A & B)) == 10)
# Praxe I
test("U1", {x for x in range(-10, 10) if -2 < x <= 3},
     [{-2, -1, 0, 1, 2, 3}, {-1, 0, 1, 2}, {0, 1, 2, 3}, {-2, -1, 0, 1, 2}, {-1, 0, 1, 2, 3}], "E")
test("U2", len(subsets("abcd")), [8, 15, 16, 14, 4], "C")
test("U3", 2 ** 5 - 2, [32, 31, 30, 25, 10], "C")
chk("U3 přímo", len([s for s in subsets(range(5)) if s and len(s) < 5]) == 30)
A = {1, 2, 3}
test_pred("U4", [frozenset({1}) in A, False, frozenset() in A, {1, 3} <= A, {1, 4} <= A], "D")   # B: 1 ⊆ A nemá smysl (1 není množina)
U = N(1, 8); A = N(1, 4); B = N(3, 6)
test("U5", U - (A | B), [{7, 8}, {1, 2, 5, 6}, {3, 4}, {5, 6, 7, 8}, set()], "A")
test("U6", N(1, 5) - {4, 5, 6}, [{6}, {1, 2, 3}, {1, 2, 3, 6}, {4, 5}, N(1, 6)], "B")
# Mat. pauza
chk("Pauza", (500 + 800 - 200, 500 - 200) == (1100, 300))
# Objevná C
chk("Objevná C", sqrt(16) == 4 and R(5, 4) == R(125, 100) and not pi.is_rational)
# Příklad 4
A = I(-2, 3, True, False); B = I(1, 5, False, True)
chk("Př4", A.union(B) == I(-2, 5, True, True) and A.intersect(B) == I(1, 3, False, False)
    and A - B == I(-2, 1, True, True) and B - A == I(3, 5, True, True))
# Příklad 5
chk("Př5", Rl - FiniteSet(2) == Union(I(-oo, 2, True, True), I(2, oo, True, True))
    and Rl - I(0, 4, False, True) == Union(I(-oo, 0, True, True), I(4, oo, False, True))
    and Z(-10, 10)(I(R(-3, 2), 2, False, False)) == {-1, 0, 1, 2}
    and I(-oo, 1, True, False).intersect(I(1, oo, False, True)) == FiniteSet(1))
# Teď ty 4, 5
A = I(-3, 2, False, True); B = I(0, 4, True, False)
chk("Teď ty 4", A.union(B) == I(-3, 4, False, False) and A.intersect(B) == I(0, 2, True, True) and A - B == I(-3, 0, False, False)
    and B - A == I(2, 4, False, False) and Rl - A == Union(I(-oo, -3, True, True), I(2, oo, False, True)))
chk("Teď ty 5", Z(-10, 10)(I(R(-5, 2), 3, True, False)) == N(-2, 3) and len(N(-2, 3)) == 6
    and I(-oo, 1, True, False).intersect(I(1, oo, True, True)) == S.EmptySet)
# Praxe II
A = I(-1, 4, False, True); B = I(2, 6, True, False)
test("U7", A.intersect(B), [I(2, 4, True, True), I(2, 4, False, False), I(2, 4, True, False), I(-1, 6, False, False), I(-1, 2, False, False)], "A")
test("U8", A.union(B), [I(-1, 6, True, True), I(-1, 6, False, True), I(-1, 6, False, False), I(2, 4, True, True),
                        Union(I(-1, 2, False, False), I(4, 6, True, False))], "C")
test("U9", A - B, [I(-1, 2, False, True), I(-1, 2, False, False), I(-1, 2, True, False), I(4, 6, True, False), I(4, 6, False, False)], "B")
test("U10", Rl - I(1, 3, False, True),
     [Union(I(-oo, 1, True, False), I(3, oo, True, True)), I(1, 3, True, False), Union(I(-oo, 1, True, True), I(3, oo, True, True)),
      Union(I(-oo, 1, True, True), I(3, oo, False, True)), Union(I(-oo, 1, True, False), I(3, oo, False, True))], "D")
test("U11", len(Z(-10, 10)(Union(I(-3, R(5, 2), True, False), I(4, 6, False, True)))), [9, 6, 7, 8, 5], "C")
test("U12", 20 + 18 - (35 - 6), [9, 3, 6, 12, 29], "A")
test("U13", (32 - 12) + (27 - 12), [47, 35, 59, 3, 20], "B")
test("U14", 50 - (23 + 25 + 20 - 10 - 8 - 9 + 4), [0, 9, 1, 4, 5], "E")
v = venn3(50, 23, 25, 20, 10, 8, 9, 4)
chk("U14 oblasti ≥ 0", min(v.values()) >= 0 and v["none"] == 5)
U = set(range(6)); allp = [set(s) for s in subsets(U)]
opts15 = [lambda A, B: (U - A) | (U - B), lambda A, B: A & B, lambda A, B: A - B, lambda A, B: (U - A) & (U - B), lambda A, B: U - (A & B)]
test_pred("U15", [all(f(A, B) == U - (A | B) for A in allp for B in allp) for f in opts15], "D")
test("U16", len([x for x in range(1, 101) if x % 2 == 0 or x % 3 == 0]), [83, 66, 67, 50, 17], "C")
chk("U16 M7", 50 + 33 - 16 == 67)
# Reálné úlohy 17–20
A = N(1, 1000); B = {x for x in A if x % 6 == 0}; C = {x for x in A if x % 8 == 0}; D = {x for x in A if 237 <= x <= 356}
test("U17 FEL", len((B & C) | D), [160, 125, 159, 154, 156], "e")
chk("U17 rozpis", len(B & C) == 41 and len(D) == 120 and len(B & C & D) == 5)


def fit3(total_none, a, b, c, ab, ac, bc, abc):
    return venn3(None, a, b, c, ab, ac, bc, abc, total_none)


v = fit3(2, 22, 19, 19, 12, 14, 10, 6)
tot = sum(x for k, x in v.items() if k != "none") + 2
test_pred("U18 FIT 2015/1", [min(v.values()) < 0, v["a"] == 0, (22 + 19 - 12) < (19 + 19 - 10), tot == 32, False], "d")
# U19 FIT 2026: M, F, A; MF = 10, |M∪F| = 24, |A| = 22, MFA = 8, jen M = 3, MA = 15, nic 2 → doplníme hrubou silou
sols = []
for m, f in product(range(31), repeat=2):          # |M|, |F|
    mf, mfa, ma = 10, 8, 15
    if m + f - mf != 24:
        continue
    for fa in range(mfa, 31):
        r = {"mfa": mfa, "mf": mf - mfa, "ma": ma - mfa, "fa": fa - mfa}
        r["m"] = m - r["mf"] - r["ma"] - mfa
        r["f"] = f - r["mf"] - r["fa"] - mfa
        r["a"] = 22 - r["ma"] - r["fa"] - mfa
        if min(r.values()) < 0 or r["m"] != 3 or sum(r.values()) != 28:
            continue
        sols.append(r)
chk("U19 jediné řešení", len(sols) == 1, str(sols))
r = sols[0]
AF = 30 - 2 - r["m"]; MF = 24
test_pred("U19 FIT 2026", [False, AF > MF, r["a"] > 10, r["f"] == 0, False], "b")
chk("U19 oblasti", (r["m"], r["mf"], r["ma"], r["mfa"], r["fa"], r["f"], r["a"]) == (3, 2, 7, 8, 3, 1, 4))
A = I(2, oo, True, True); B = I(1, 4, False, True)
right20 = (A.union(B), A.intersect(B), A - B)
o20 = [(I(1, oo, False, True), I(2, 4, True, True), I(4, oo, False, True)),
       (I(2, 4, True, False), I(1, oo, False, True), I(4, oo, True, True)),
       (I(1, oo, True, True), I(2, 4, True, False), I(4, oo, True, True)),
       (I(-1, oo, True, True), I(-2, 4, True, False), I(4, oo, True, True))]
test("U20 FAST v1/2", right20, o20, "a")
# Výhled
zz = [0] + [s * k for k in range(1, 50) for s in (1, -1)]          # 0, 1, −1, 2, −2, …
chk("Výhled Z", zz[:7] == [0, 1, -1, 2, -2, 3, -3] and len(set(zz)) == len(zz) and set(zz) == set(range(-49, 50)))
chk("Výhled hotel", [n + 2 for n in range(1, 6)] == [3, 4, 5, 6, 7] and {2 * n for n in range(1, 50)}.isdisjoint({2 * n - 1 for n in range(1, 50)}))
# Najdi chybu
chk("Najdi chybu", {x for x in range(1, 10) if x < 4} == {1, 2, 3} and 2 ** 3 - 1 == 7
    and I(1, 5, True, False).intersect(I(5, 8, False, True)) == FiniteSet(5))
# Teď ty 6, 7, příklad 6, 7
chk("Př6", 25 + 18 - (40 - 7) == 10 and (25 - 10, 18 - 10) == (15, 8) and 40 - 10 == 30)
v = venn3(100, 45, 40, 50, 15, 20, 18, 8)
chk("Př7", v["none"] == 10 and (v["ab"], v["ac"], v["bc"], v["a"], v["b"], v["c"]) == (7, 12, 10, 18, 15, 20))
chk("Teď ty 6", 30 - (17 + 12 - 5) == 6 and (17 - 5) + (12 - 5) == 19 and 30 + 25 - (50 - 10) == 15)
v = venn3(60, 35, 28, 20, 12, 9, 7, 4)
chk("Teď ty 7", v["none"] == 1 and v["a"] == 18)

# ===================== LEKCE VŠE =====================
_d = os.path.dirname(os.path.abspath(__file__))


def ulohy(fn, pref=""):
    t = open(os.path.join(_d, fn), encoding="utf-8").read()
    return {pref + m.group(1): m.group(2).split("\n", 1)[1].strip()
            for m in re.finditer(r"\\begin\{uloha\}\{Úloha " + pref + r"(\d+)(.*?)\\end\{uloha\}", t, re.S)}


UC, UV = ulohy("Lekce_01_Mnozina_Podmnozina_CVUT.tex"), ulohy("Lekce_01_Mnozina_Podmnozina_VSE.tex")
for v_, c_ in [(1, 1), (2, 2), (3, 4), (4, 5), (5, 6), (6, 7), (7, 10), (8, 12), (9, 13), (10, 14)]:
    chk(f"LV úloha {v_} = ČVUT {c_}", UV[str(v_)] == UC[str(c_)])
# U11 VŠE A
oba = 130 + 150 - 250
vsichni = 240 + oba
zadny = vsichni - 250
inside = lambda x, a, b: a <= x <= b
test_pred("LV U11 VŠE A", [inside(zadny, 0, 9), inside(zadny, 10, 20), inside(zadny, 21, 30), inside(zadny, 31, 40),
                           not any(inside(zadny, a, b) for a, b in [(0, 9), (10, 20), (21, 30), (31, 40)])], "b")
chk("LV U11 = 20", zadny == 20)
# U12 VŠE FMV: 32 lidí, |T∪K| = 24, nejvýše jednu 25 → oba 7; |T| = |K| + 7
sol = [(t, k) for t in range(33) for k in range(33) if t == k + 7 and t + k - 7 == 24]
chk("LV U12 řešení", sol == [(19, 12)])
t_, k_ = sol[0]
test("LV U12 FMV", 32 - k_ + 1, [13, 21, 24, 19, None], "b")
# Teď ty 4 (VŠE)
chk("LV Teď ty 4", len(Z(-10, 10)(I(R(-5, 2), 3, True, False))) == 6)

# ===================== DÚ (ČVUT i VŠE: část A a C společné) =====================
dc, dv = ulohy("DU_01_Mnozina_Podmnozina_CVUT.tex", "A"), ulohy("DU_01_Mnozina_Podmnozina_VSE.tex", "A")
chk("DÚ A stejné", dc == dv and len(dc) == 16)
test("A1", {x for x in range(1, 50) if x * x <= 30}, [{0, 1, 2, 3, 4, 5}, N(1, 4), N(1, 30), N(-5, 5), N(1, 5)], "E")
test("A2", len({x for x in range(-20, 20) if -4 <= x < 3}), [6, 8, 7, 5, 9], "C")
test("A3", len(subsets({x for x in range(1, 20) if x < 7})), [128, 32, 63, 64, 7], "D")
test("A4", [n for n in range(20) if 2 ** n - 1 == 31][0], [5, 31, 6, 4, 16], "A")
A = {1, frozenset({2}), 3}
test_pred("A5 (neplatí)", [not (1 in A), not (2 in A), not (frozenset({2}) in A), not ({1, 3} <= A), not (set() <= A)], "B")
U = N(1, 10); A = {x for x in U if x % 2 == 0}; B = {x for x in U if x > 6}
test("A6", A & (U - B), [{8, 10}, {1, 3, 5}, {2, 4, 6, 8, 10}, {7, 9}, {2, 4, 6}], "E")
test("A7", ({1, 2, 3, 4} | {3, 4, 5}) & {4, 5, 6}, [{4}, {3, 4, 5}, N(1, 6), {4, 5}, {5}], "D")
U = set(range(6)); allp = [set(s) for s in subsets(U)]
o8 = [lambda A, B: (U - A) & (U - B), lambda A, B: (U - A) | (U - B), lambda A, B: A | B, lambda A, B: A - B, lambda A, B: B - A]
test_pred("A8", [all(f(A, B) == U - (A & B) for A in allp for B in allp) for f in o8], "B")
test("A9", I(-2, 3, False, True).intersect(I(1, 5, True, False)),
     [I(1, 3, True, True), I(1, 3, False, False), I(-2, 5, False, False), I(1, 3, True, False), I(-2, 1, False, True)], "A")
test("A10", I(-oo, 2, True, True).union(I(2, oo, False, True)), [Rl - FiniteSet(2), S.EmptySet, FiniteSet(2), Rl, I(2, oo, True, True)], "D")
test("A11", Rl - I(-1, 4, True, False),
     [Union(I(-oo, -1, True, True), I(4, oo, True, True)), Union(I(-oo, -1, True, False), I(4, oo, False, True)),
      Union(I(-oo, -1, True, False), I(4, oo, True, True)), I(-1, 4, False, True), Union(I(-oo, -1, True, True), I(4, oo, False, True))], "C")
test("A12", len({k for k in range(1, 20) if I(-3, 5, True, False).contains(k)}), [9, 6, 8, 4, 5], "E")
test("A13", 32 - (20 + 15 - 9), [6, 3, 15, 26, 0], "A")
oba = 25 + 22 - 40
test("A14", 40 - oba, [7, 33, 47, 18, 15], "B")
test("A15", len([x for x in range(1, 101) if x % 7 == 0]), [15, 13, 7, 16, 14], "E")
test("A16", min(x for x in range(1, 100) if x % 6 == 0 and x % 8 == 0), [48, 2, 14, 24, 12], "D")
# B (ČVUT B1–B6; VŠE B1–B4 = ČVUT B1, B2, B3, B6)
bc, bv = ulohy("DU_01_Mnozina_Podmnozina_CVUT.tex", "B"), ulohy("DU_01_Mnozina_Podmnozina_VSE.tex", "B")
chk("DÚ VŠE B = ČVUT B1,B2,B3,B6", [bv["B1"], bv["B2"], bv["B3"], bv["B4"]] == [bc["B1"], bc["B2"], bc["B3"], bc["B6"]])
test("B1", len([s for s in subsets(N(1, 5)) if 1 in s and 2 not in s]), [16, 4, 8, 7, 32], "C")
test("B2", len([x for x in range(1, 1001) if x % 3 and x % 5]), [467, 600, 400, 533, 534], "D")
xs = [x for x in range(0, 41) if 100 - 8 == 60 + 50 + 40 - 25 - 20 - 15 + x]
test("B3", xs[0] if len(xs) == 1 else None, [8, 2, 0, 10, 5], "B")
chk("B3 oblasti ≥ 0", min(venn3(100, 60, 50, 40, 25, 20, 15, 2).values()) >= 0)
test("B4", I(-oo, 3, True, False).intersect(I(-1, oo, True, True)) - FiniteSet(0),
     [I(-1, 3, True, False), Union(I(-1, 0, False, True), I(0, 3, True, False)), Union(I(-1, 0, True, False), I(0, 3, False, False)),
      Union(I(-1, 0, True, True), I(0, 3, True, True)), Union(I(-1, 0, True, True), I(0, 3, True, False))], "E")
# B5: všechny dvojice (|A∩B| od 0 do 9)
vals = {12 + 9 - k for k in range(0, 10)}
test("B5", (min(vals), max(vals)), [(12, 21), (9, 21), (3, 21), (12, 12), (9, 12)], "A")
jen1, jen2 = 15 - 7, 12 - 7
test_pred("B6", [jen1 + jen2 + 7 + 4 == 31, jen2 == 5, jen1 == 7, min(jen1, jen2) < 0, False], "B")
# C
chk("C2", 2 ** 8 - 1 == 255 and len([s for s in subsets(range(8)) if 0 in s and 1 not in s]) == 64)
chk("C3", [2 ** k for k in (2, 3, 4)] == [4, 8, 16] and 4 * 4 - 4 + 2 == 14)
chk("C4", len([x for x in range(10, 100) if "7" in str(x)]) == 18 and 8 * 9 == 72)
# D ČVUT
v = fit3(2, 25, 21, 19, 15, 15, 10, 8)
tot = sum(x for k, x in v.items() if k != "none") + 2
test_pred("D1 FIT 2015/2", [min(v.values()) < 0, v["a"] == 0, 25 + 21 - 15 > 21 + 19 - 10, tot == 32, False], "c")
chk("D1 celkem 35", tot == 35 and (v["a"], v["b"], v["c"]) == (3, 4, 2))
v = fit3(2, 22, 20, 24, 14, 17, 12, 9)
tot = sum(x for k, x in v.items() if k != "none") + 2
test_pred("D2 FIT 2015/3", [min(v.values()) < 0, v["a"] == 0, 22 + 20 - 14 > 20 + 24 - 12, tot == 32, False], "b")
chk("D2 celkem 34", tot == 34)
A = {1, 2, 3, 4}; B = {1, 3, 5, 7}
test("D3 FAST v2/1", (A | B, A & B, A - B),
     [({1, 2, 3, 4, 5, 7}, {1, 3}, {2, 4}), ({1, 3, 5}, N(1, 7), {5, 7}), ({1, 2, 4, 5, 7}, set(), {1, 3}), ({1, 4, 7, 8}, {1, 5, 7}, set())], "a")
A = I(1, oo, True, True); B = I(0, 3, False, True)
test("D4 FAST v2/2", (A.union(B), A.intersect(B), A - B),
     [(I(0, oo, False, True), I(1, 3, True, True), I(3, oo, False, True)), (I(1, 3, True, False), I(0, oo, False, True), I(3, oo, True, True)),
      (I(0, oo, True, True), I(1, 3, True, False), I(3, oo, True, True)), (I(-2, oo, True, True), I(-3, 3, True, False), I(3, oo, True, True))], "a")
cnt = len({x for x in range(-50, 51) if abs(x) > 0} & {x for x in range(-50, 51) if abs(x) <= 6})
test("D5 ČZU (ČVUT) / D1 (VŠE)", cnt if cnt in (10, 6, 8, 4) else "e", [10, 6, 8, 4, "e"], "e")
chk("D5 = 12", cnt == 12)
# D VŠE
dc, dv = ulohy("DU_01_Mnozina_Podmnozina_CVUT.tex", "D"), ulohy("DU_01_Mnozina_Podmnozina_VSE.tex", "D")
chk("VŠE D1 = ČVUT D5", dv["D1"] == dc["D5"])
A = {1, 2, 3, 4}; B = {2, 4, 6, 8}
test("DV D2 FAST v1/1", (A | B, A & B, A - B),
     [({1, 2, 3, 4, 6, 8}, {2, 4}, {1, 3}), ({2, 4, 6}, N(1, 8), {1, 3, 5, 7}), ({1, 4, 6, 7, 8}, set(), {1, 3, 5}), ({1, 4, 7, 8}, {1, 3, 5}, set())], "a")
chk("DV D3 = lekce ČVUT U20", dv["D3"] == UC["20"])
# D4 VŠE B: 3 závody, 1∩2 = 2∩3 = ∅ → hrubou silou přes oblasti
sols = []
for a, b, c, ac in product(range(121), repeat=4):
    if a + b + c + ac == 108 and ac == 40:
        n1, n2, n3 = a + ac, b, c + ac
        if n2 == n1 - 20 and n2 == n3 - 8:
            sols.append(n3)
chk("DV D4 jediné", sols == [48], str(sols))
x = sols[0]
test_pred("DV D4 VŠE B", [20 < x <= 30, 30 < x <= 40, 40 < x <= 50, 50 < x <= 60, not 20 < x <= 60], "c")
oba = 200 - 160; nic = 200 - (120 + 90 - oba)
test_pred("DV D5", [0 < nic <= 20, 20 < nic <= 30, 30 < nic <= 40, 40 < nic <= 50, not 0 < nic <= 50], "b")
chk("DV D5 = 30", nic == 30 and 120 >= oba and 90 >= oba)
oba = 25 + 18 - (40 - 8); bez = 40 - oba
test("DV D6", bez + 1 if bez + 1 in (30, 11, 29, 33) else "e", [30, 11, 29, 33, "e"], "a")
chk("DV D6 rozpis", oba == 11 and bez == 29)

print(f"OK {ok}, FAIL {bad}")
raise SystemExit(1 if bad else 0)
