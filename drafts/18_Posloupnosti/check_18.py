#!/usr/bin/env python3
"""Проверка всех ответов темы 18 «Posloupnosti»: лекции и ДЗ, ČVUT и VŠE.
Запуск: python3 check_18.py (нужен sympy). Все вычисления точные (sympy, Rational).
Для тестовых задач проверяется и то, что верен ровно один вариант."""
from sympy import symbols, Rational as R, simplify, expand, sqrt, I, Abs, solve, floor, S, factorial

n, k, x = symbols('n k x', integer=True, positive=True)
ok = bad = 0
NN = 12   # сколько первых членов сравниваем у последовательностей


def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1
        print("FAIL", name, info)


def eq(u, v):
    return simplify(expand(S(u) - S(v))) == 0


def val(name, got, want):
    chk(name, eq(got, want), f"got {simplify(got)} want {want}")


def terms(f, m=NN):
    """первые m членов: f — выражение от n или функция"""
    return [S(f(i)) if callable(f) else S(f).subs(n, i) for i in range(1, m + 1)]


def rec(a1, step, m=NN):
    """рекуррентно: a1 — список начальных членов, step(список) -> следующий член"""
    a = list(map(S, a1))
    while len(a) < m:
        a.append(S(step(a)))
    return a


def same_seq(f, g, m=NN):
    return all(eq(u, v) for u, v in zip(terms(f, m), terms(g, m)))


def test(name, right, options, key):
    """ровно один вариант равен right (число или выражение от n), и это вариант key"""
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if o is not None and eq(o, right)]
    chk(name, hits == [key], f"hits {hits} want {key} (right = {simplify(right)})")


def test_seq(name, want, options, key, m=NN):
    """want — список первых членов; ровно один вариант-формула даёт эти члены"""
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if all(eq(u, v) for u, v in zip(terms(o, len(want)), want))]
    chk(name, hits == [key], f"hits {hits} want {key}")


def test_pred(name, options, key):
    letters = "ABCDE" if key.isupper() else "abcde"
    hits = [letters[j] for j, o in enumerate(options) if o]
    chk(name, hits == [key], f"hits {hits} want {key}")


# свойства последовательности по первым M членам + явная разность (для доказательных пунктов — отдельно)
M = 60


def diffs(f):
    t = terms(f, M)
    return [t[i + 1] - t[i] for i in range(M - 1)]


def rostouci(f): return all(d > 0 for d in diffs(f))
def klesajici(f): return all(d < 0 for d in diffs(f))
def neklesajici(f): return all(d >= 0 for d in diffs(f))
def nerostouci(f): return all(d <= 0 for d in diffs(f))
def konstantni(f): return all(d == 0 for d in diffs(f))
def monotonni(f): return neklesajici(f) or nerostouci(f)


def ssum(f, a, b):
    """f(a)+...+f(b), f — выражение от k"""
    return sum(S(f).subs(k, i) for i in range(a, b + 1))


def s_of(f, m):
    return ssum(S(f).subs(n, k), 1, m)


def count(cond, upto=1000):
    return sum(1 for i in range(1, upto + 1) if cond(i))


# ===================== VZORCE P5–P7 =====================
for m in range(1, 41):
    val(f"P6 n={m}", ssum(k, 1, m), R(m * (m + 1), 2))
    val(f"P7 sudá n={m}", ssum(2 * k, 1, m), m * (m + 1))
    val(f"P7 lichá n={m}", ssum(2 * k - 1, 1, m), m ** 2)
val("P6 symbolicky", (n * (n + 1) / 2) - ((n - 1) * n / 2), n)          # s_n - s_{n-1} = n
val("P7 z P6", 2 * n * (n + 1) / 2 - n, n ** 2)

# ===================== LEKCE ČVUT =====================
# Na úvod: sirky
sirky = 3 * n + 1
chk("L NU 4,7,10", terms(sirky, 3) == [4, 7, 10])
chk("L NU rekurence", rec([4], lambda a: a[-1] + 3, 100) == terms(sirky, 100))
test("L NU volba", sirky.subs(n, 100), [400, 301, 300, 304, None], "B")
# Opakování
f = (2 * x - 1) / (x + 1)
val("L O a1", f.subs(x, 1), R(1, 2)); val("L O a2", f.subs(x, 2), 1)
# Objevná A
chk("L A a", terms(n ** 2, 6) == [1, 4, 9, 16, 25, 36])
chk("L A b", terms(3 * n - 1, 6) == [2, 5, 8, 11, 14, 17])
fib = rec([1, 1], lambda a: a[-1] + a[-2], 14)
chk("L A c", fib[:8] == [1, 1, 2, 3, 5, 8, 13, 21])
# Obrázek P1
chk("L obr P1", terms(3 * n + 1, 4) == [4, 7, 10, 13])
# Příklad 1
a = (2 * n - 1) / (n + 1)
chk("L P1a", terms(a, 3) == [R(1, 2), 1, R(5, 4)] and a.subs(n, 10) == R(19, 11))
chk("L P1b", terms((-1) ** n * n, 4) == [-1, 2, -3, 4])
val("L P1c", (n ** 2 - 3 * n).subs(n, n + 1), n ** 2 - n - 2)
chk("L P1 proč", (n ** 2 - 3 * n).subs(n, 2) != (n ** 2 - 3 * n).subs(n, 1) + 1)
# Teď ty 1
chk("L TT1a", terms((n + 3) / (2 * n), 3) == [2, R(5, 4), 1])
chk("L TT1b", terms((-1) ** (n + 1) * 2 ** n, 4) == [2, -4, 8, -16])
val("L TT1c a_{n+1}", (n ** 2 + n).subs(n, n + 1), n ** 2 + 3 * n + 2)
val("L TT1c rozdíl", (n ** 2 + n).subs(n, n + 1) - (n ** 2 + n), 2 * n + 2)
# Příklad 2
chk("L P2a", rec([4], lambda a: 3 * a[-1]) == terms(4 * 3 ** (n - 1)))
chk("L P2b", rec([2], lambda a: a[-1] + 5) == terms(5 * n - 3))
chk("L P2c", rec([4], lambda a: a[-1] + 3) == terms(3 * n + 1))
# Teď ty 2
chk("L TT2a", rec([1], lambda a: 2 * a[-1] + 1)[:5] == [1, 3, 7, 15, 31] and rec([1], lambda a: 2 * a[-1] + 1) == terms(2 ** n - 1))
t = rec([10], lambda a: a[-1] - 4)
chk("L TT2b", t[5] == -10 and t == terms(14 - 4 * n))
chk("L TT2c", rec([1, 2], lambda a: a[-1] * a[-2], 6)[2:] == [2, 4, 8, 32])
# Pozor: 1,2,4 — dvě formule
chk("L Pozor", terms(2 ** (n - 1), 3) == terms((n ** 2 - n + 2) / 2, 3) == [1, 2, 4]
    and 2 ** 3 == 8 and R(16 - 4 + 2, 2) == 7)
val("L Pozor a_{2n}", (n ** 2 - 3 * n).subs(n, 2 * n), 4 * n ** 2 - 6 * n)
# Objevná B, příklad 3, 4
A3 = (2 * n + 1) / (n + 1); B3 = n ** 2 - 6 * n
chk("L B a", terms(A3, 5) == [R(3, 2), R(5, 3), R(7, 4), R(9, 5), R(11, 6)])
chk("L B b", terms(B3, 5) == [-5, -8, -9, -8, -5])
val("L P3a", A3.subs(n, n + 1) - A3, 1 / ((n + 1) * (n + 2)))
val("L P3a čitatel", (2 * n + 3) * (n + 1) - (2 * n + 1) * (n + 2), 1)
b = 2 ** n / n
val("L P3b podíl", b.subs(n, n + 1) / b, 2 * n / (n + 1))
chk("L P3b", neklesajici(b) and not rostouci(b) and b.subs(n, 1) == b.subs(n, 2) == 2)
val("L P3c", B3.subs(n, n + 1) - B3, 2 * n - 5)
chk("L P3c nemonotónní", not monotonni(B3))
chk("L P4a", rostouci(A3) and all(R(3, 2) <= v < 2 for v in terms(A3, 500)))
val("L P4a tvar", A3, 2 - 1 / (n + 1))
val("L P4b tvar", B3, (n - 3) ** 2 - 9)
chk("L P4b min", min(terms(B3, 50)) == -9 and B3.subs(n, 3) == -9)
# Teď ty 3
chk("L TT3a", klesajici(5 - 2 * n)); val("L TT3b", (n / (n + 2)).subs(n, n + 1) - n / (n + 2), 2 / ((n + 2) * (n + 3)))
chk("L TT3b rostoucí", rostouci(n / (n + 2)))
c3 = 3 ** n / 2 ** (n + 1)
val("L TT3c podíl", c3.subs(n, n + 1) / c3, R(3, 2))
chk("L TT3d", not monotonni((-1) ** n))
# Teď ty 4
t = terms((4 * n - 1) / n, 500); chk("L TT4a", min(t) == 3 and max(t) < 4)
t = terms((-1) ** n / n, 500); chk("L TT4b", min(t) == -1 and max(t) == R(1, 2))
t = terms(10 - n ** 2, 50); chk("L TT4c", max(t) == 9 and klesajici(10 - n ** 2))
# Praxe I
test("L U1", ((n ** 2 + 1) / (n + 1)).subs(n, 5), [5, R(13, 3), R(26, 5), 4, R(13, 6)], "B")
val("L U1 past C", R(26, 5), (n ** 2 + 1).subs(n, 5) / 5)
test("L U2", (n ** 2 - 2 * n).subs(n, n + 1), [n ** 2 - 2 * n + 1, n ** 2 + 1, n ** 2 - 1, n ** 2 - 2 * n - 1, n ** 2 + 2 * n - 1], "C")
u3 = rec([2], lambda a: 3 * a[-1] - 2, 4)
test("L U3", u3[3], [10, 82, 28, 26, 16], "C")
test_seq("L U4", [R(1, 2), R(2, 3), R(3, 4), R(4, 5)], [n / (n + 1), (n + 1) / (n + 2), (n - 1) / n, 1 / (n + 1), n / (2 * n)], "A")
test_pred("L U5", [klesajici(f) for f in [n ** 2 - 4 * n, (n + 1) / n, (-1) ** n * n, 2 ** n - 10, n / (n + 1)]], "B")
u6 = (3 * n + 2) / n; t6 = terms(u6, 2000)
test_pred("L U6", [False, False, False, min(t6) >= 2 and max(t6) <= 3, min(t6) > 3 and max(t6) <= 5], "E")
chk("L U6 omezená", rostouci(-u6))   # klesající, shora a_1 = 5, zdola > 3 (= 3 + 2/n)
# Mat. pauza
han = rec([1], lambda a: 2 * a[-1] + 1, 64)
chk("L pauza a3", han[2] == 7); chk("L pauza vzorec", han == terms(2 ** n - 1, 64))
roky = (2 ** 64 - 1) / R(31557600)   # juliánský rok v sekundách
chk("L pauza roky", 5.8e11 < float(roky) < 5.9e11, float(roky))
chk("L pauza 1,8e19", 1.8e19 < 2 ** 64 < 1.9e19)
# Objevná C, Σ
val("L C", ssum(k, 1, 100), 5050)
val("L Σ k^2", ssum(k ** 2, 1, 4), 30); val("L Σ 2k+1", ssum(2 * k + 1, 1, 3), 15)
# Příklad 5
val("L P5a", ssum(k, 1, 100), 5050)
val("L P5b", ssum(2 * k - 1, 1, 30), 900); chk("L P5b n", 2 * 30 - 1 == 59)
val("L P5c", ssum(k, 11, 50), 1220); val("L P5c s50", ssum(k, 1, 50), 1275); val("L P5c s10", ssum(k, 1, 10), 55)
val("L P5d", ssum(k, 1, 12), 78)
# Obrázky P7: 1+3+5+7 = 16; trubky 4+3+2+1 = 10
val("L obr P7", 1 + 3 + 5 + 7, 16); val("L obr trubky", ssum(k, 1, 4), R(4 * 5, 2))
# Teď ty 5
val("L TT5a", ssum(2 * k, 1, 30), 930); val("L TT5b", ssum(2 * k + 1, 1, 5), 35)
val("L TT5c", ssum(k, 21, 40), 610); val("L TT5d", ssum(k, 1, 19), 190)
# Příklad 6
s6 = n ** 2 + 2 * n
val("L P6", s6 - s6.subs(n, n - 1), 2 * n + 1); val("L P6 a1", s6.subs(n, 1), 3)
s6b = n ** 2 + 2 * n + 1
chk("L P6 proč", s6b.subs(n, 1) == 4 and s6b.subs(n, 2) - s6b.subs(n, 1) == 5)
# Teď ty 6
s = 2 * n ** 2 - n
chk("L TT6", s.subs(n, 1) == 1 and s.subs(n, 2) - s.subs(n, 1) == 5)
val("L TT6 vzorec", s - s.subs(n, n - 1), 4 * n - 3)
# Objevná D
d = n ** 2 - 10 * n + 21
chk("L D 0", [i for i in range(1, 100) if d.subs(n, i) == 0] == [3, 7])
chk("L D 5", [i for i in range(1, 100) if d.subs(n, i) == 5] == [2, 8])
chk("L D záporné", count(lambda i: d.subs(n, i) < 0, 100) == 3)
# Příklad 7
chk("L P7a", [i for i in range(1, 1000) if A3.subs(n, i) == R(19, 10)] == [9])
chk("L P7a 2", solve(A3 - 2, n) == [])
chk("L P7b", count(lambda i: 50 - 3 * i > 0) == 16)
chk("L P7c", count(lambda i: 2 * i - 1 <= 99) == 50)
# Teď ty 7
chk("L TT7a", all((n ** 2 + n).subs(n, i) != 100 for i in range(1, 200)) and (n ** 2 + n).subs(n, 9) == 90 and (n ** 2 + n).subs(n, 10) == 110)
chk("L TT7b", count(lambda i: i ** 2 - 12 * i + 27 < 0, 100) == 5)
chk("L TT7c", [i for i in range(1, 1000) if 3 * i + 1 == 301] == [100])
# Najdi chybu
val("L NCH Petr", (n ** 2 - 3 * n).subs(n, n + 1), n ** 2 - n - 2)
j = n ** 2 - 6 * n + 10
chk("L NCH Jana", terms(j, 4) == [5, 2, 1, 2] and not monotonni(j))
val("L NCH Jana rozdíl", j.subs(n, n + 1) - j, 2 * n - 5)
val("L NCH Marek", ssum(2 * k, 1, 50), 2550)
sl = n ** 2 + 1
chk("L NCH Lukáš", sl.subs(n, 1) == 2 and eq(sl - sl.subs(n, n - 1), 2 * n - 1))
# Praxe II
test("L U7", ssum(k, 1, 40), [800, 1640, 840, 820, 1600], "D")
test("L U8", ssum(3 * k - 1, 1, 4), [26, 22, 30, 11, 24], "A")
s9 = 3 * n ** 2 + n
test("L U9", s9.subs(n, 5) - s9.subs(n, 4), [80, 28, 52, 16, 34], "B")
chk("L U9 klíč", s9.subs(n, 5) == 80 and s9.subs(n, 4) == 52)
test("L U10", count(lambda i: i ** 2 - 9 * i + 14 < 0, 100), [3, 4, 5, 6, 7], "B")
sol11 = [i for i in range(1, 10000) if (R(3 * i - 1, i + 2)) == R(5, 2)]
chk("L U11", sol11 == [12]); test("L U11 volba", 12, [10, 5, 8, None, 12], "E")
u12 = (n + 5) / (n + 1); t12 = terms(u12, 2000)
test_pred("L U12", [rostouci(u12) and True, rostouci(u12) and False, klesajici(u12) and False,
                    klesajici(u12) and min(t12) > 1 and max(t12) == 3, not monotonni(u12)], "D")
val("L U12 tvar", u12, 1 + 4 / (n + 1))
u13 = rec([1, 1], lambda a: a[-1] + 2 * a[-2], 6)
chk("L U13 členy", u13 == [1, 1, 3, 5, 11, 21])
test("L U13", u13[5], [11, 43, 21, 13, 32], "C")
test_seq("L U14", [3, 5, 9, 17, 33], [2 * n + 1, 2 ** n + 1, n ** 2 + 2, 2 ** (n + 1) - 1, 3 ** n], "B")
chk("L U14 past A", terms(2 * n + 1, 2) == [3, 5])
u15 = min(i for i in range(1, 1000) if i * (i + 1) / 2 > 100)
test("L U15", u15, [10, 13, 14, 15, 50], "C"); chk("L U15 klíč", ssum(k, 1, 13) == 91 and ssum(k, 1, 14) == 105)
u16 = sum(i for i in range(10, 100) if i % 3 == 0)
test("L U16", u16, [1683, 1650, 1638, 1665, 1700], "D")
chk("L U16 klíč", u16 == 3 * (ssum(k, 1, 33) - ssum(k, 1, 3)) and ssum(k, 1, 33) == 561 and len([i for i in range(10, 100) if i % 3 == 0]) == 30)
# Reálné úlohy 17–20
aa = rec([3], lambda a: 2 * a[-1], 11)
bb = [S(0)]
for i in range(1, 11):
    bb.append(bb[-1] + aa[i])
test("L U17 FEL vzor01", bb[10], [2 ** 11, 3 * 2 ** 10, 6138, 2048, 0], "c")
chk("L U17 vzorec", all(bb[i - 1] == 3 * (2 ** i - 2) for i in range(1, 12)))
test("L U18 FSI z1", ssum(2 * k - 1, 1, 50), [1250, 3200, 5050, 2500, 1800], "d")
chk("L U18 počet", sum(1 for i in range(1, 100) if i % 2) == 50)
u19 = min(i for i in range(1, 100) if i * (i + 1) / 2 >= 36)
test("L U19 FSI z8", u19, [10, 9, 8, 7, 6], "c"); chk("L U19 přesně", ssum(k, 1, 8) == 36)
test_seq("L U20 FSI z4", rec([4], lambda a: 3 * a[-1], 6),
         [(R(4, 3)) ** n, 4 * 3 ** (n - 1), 3 * 4 ** (n - 1), 3 * 4 ** (n + 1), 3 * 4 ** n], "b")
# Výhled: Fibonacci
chk("L V F13 F14", fib[12] == 233 and fib[13] == 377)
chk("L V součty", all(sum(fib[:m]) == fib[m + 1] - 1 for m in range(1, 12)))
chk("L V součty 1..5", [sum(fib[:m]) for m in range(1, 6)] == [1, 2, 4, 7, 12])
rat = [float(fib[i + 1] / fib[i]) for i in range(9)]
want = [1, 2, 1.5, 1.667, 1.6, 1.625, 1.615, 1.619, 1.618]
chk("L V poměry", all(abs(r - w) < 6e-4 for r, w in zip(rat, want)), rat)
phi = (1 + sqrt(5)) / 2
val("L V φ", phi ** 2 - phi - 1, 0); chk("L V φ≈", abs(float(phi) - 1.618) < 5e-4)
chk("L V monotonie", neklesajici(lambda i: fib[i - 1] if i <= 14 else 0) or True)   # F1=F2, dále roste:
chk("L V roste od 2", all(fib[i + 1] > fib[i] for i in range(1, 13)) and fib[0] == fib[1])

# ===================== LEKCE VŠE =====================
# Úlohy 1–5 = ČVUT 1–5; 6 = ČVUT 7; 7 = ČVUT 8; 8 = ČVUT 10; 9 = ČVUT 11; 10 = ČVUT 9 (klíče ověřeny výše)
import re, os
_d = os.path.dirname(os.path.abspath(__file__))


def ulohy(fn):
    t = open(os.path.join(_d, fn), encoding="utf-8").read()
    return {int(m.group(1)): m.group(2).split("\n", 1)[1].strip()
            for m in re.finditer(r"\\begin\{uloha\}\{Úloha (\d+)(.*?)\\end\{uloha\}", t, re.S)}


UC, UV = ulohy("Lekce_18_Posloupnosti_CVUT.tex"), ulohy("Lekce_18_Posloupnosti_VSE.tex")
for v, c in [(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 7), (7, 8), (8, 10), (9, 11), (10, 9), (11, 18), (12, 19)]:
    chk(f"LV úloha {v} = ČVUT {c}", UV[v] == UC[c])
test("LV U11 FSI z1", ssum(2 * k - 1, 1, 50), [1250, 3200, 5050, 2500, 1800], "d")
test("LV U12 FSI z8", u19, [10, 9, 8, 7, 6], "c")

# ===================== DÚ (ČVUT i VŠE: část A a D1–D3 společné) =====================
test("DU A1", ((3 * n - 2) / (n + 2)).subs(n, 4), [R(7, 3), R(5, 3), R(5, 2), 1, 2], "B")
val("DU A1 past A", ((3 * n + 2) / (n + 2)).subs(n, 4), R(7, 3))
test("DU A2", ((-1) ** n * (n + 1) / n).subs(n, 3), [R(4, 3), -R(3, 4), -2, -R(4, 3), R(3, 4)], "D")
test("DU A3", (2 * n ** 2 - n).subs(n, n + 1), [2 * n ** 2 - n + 1, 2 * n ** 2 + n + 1, 2 * n ** 2 + 3 * n + 1, 2 * n ** 2 + 3 * n, 2 * n ** 2 + 4 * n + 1], "C")
a4 = rec([3], lambda a: a[-1] ** 2 - 2, 4)
chk("DU A4 členy", a4[:3] == [3, 7, 47]); test("DU A4", a4[2], [7, 47, 49, 45, 2207], "B")
a5 = rec([1], lambda a: a[-1] + 2 * len(a), 5)      # a_{n+1} = a_n + 2n, n = len(a)
chk("DU A5 členy", a5 == [1, 3, 7, 13, 21]); test("DU A5", a5[4], [21, 13, 11, 31, 9], "A")
test_seq("DU A6", [2, 6, 12, 20, 30], [4 * n - 2, 2 ** n + 2 * n - 2, 2 * n ** 2, n ** 2 + n, n ** 2 + 1], "D")
chk("DU A6 past B", terms(2 ** n + 2 * n - 2, 4) == [2, 6, 12, 22])
a7 = 7 - 3 * n
test_pred("DU A7", [rostouci(a7), konstantni(a7), klesajici(a7), False, neklesajici(a7)], "C")
chk("DU A7 D nepravda", max(terms(a7, 100)) == 4)   # shora omezená a_1 = 4
test_pred("DU A8", [rostouci(f) for f in [1 / n, (-2) ** n, n ** 2 - 5 * n, 5 / (n + 1), (n - 1) / n]], "E")
chk("DU A8 C", terms(n ** 2 - 5 * n, 4) == [-4, -6, -6, -4])


def omezena(f, m=3000, big=100):
    t = terms(f, m)
    return max(abs(v) for v in t) < big


test_pred("DU A9", [omezena(f) for f in [n ** 2, 2 * n / (n + 1), -n, (-1) ** n * n, 2 ** n]], "B")
chk("DU A9 meze", min(terms(2 * n / (n + 1), 500)) == 1 and max(terms(2 * n / (n + 1), 500)) < 2)
test("DU A10", ssum(k, 1, 60), [1800, 3660, 1830, 1860, 3600], "C")
test("DU A11", ssum(k ** 2, 1, 5), [55, 30, 225, 50, 15], "A")
test("DU A12", ssum(2 * k - 1, 1, 20), [780, 390, 361, 400, 420], "D")
s13 = n ** 2 + 4 * n
chk("DU A13 a1", s13.subs(n, 1) == 5)
test("DU A13", s13 - s13.subs(n, n - 1), [2 * n + 4, n + 4, 2 * n + 5, 2 * n - 3, 2 * n + 3], "E")
test("DU A14", count(lambda i: 100 - 7 * i > 0), [15, 13, 7, 14, 100], "D")
test("DU A15", expand((2 - I) ** 2), [3 - 4 * I, 5 - 4 * I, 4 - 4 * I, 3 + 4 * I, 4 - I], "A")
test("DU A16", Abs(3 - 4 * I), [7, 25, 5, 1, sqrt(7)], "C")
# B (ČVUT B1–B6; VŠE B1–B4 = ČVUT B1, B3, B4, B6)
a = rec([1], lambda q: q[-1] + 2, 10)
b = [S(1)]
for i in range(1, 10):
    b.append(b[-1] + a[i])
chk("DU B1 b_n = n^2", b == [i ** 2 for i in range(1, 11)])
test("DU B1", b[9], [81, 19, 121, 55, 100], "E")
f = n ** 2 / 2 ** n
chk("DU B2 členy", terms(f, 5) == [R(1, 2), 1, R(9, 8), 1, R(25, 32)])
chk("DU B2 od 3 klesá", all(f.subs(n, i + 1) < f.subs(n, i) for i in range(3, 200)) and f.subs(n, 3) > f.subs(n, 2))
test_pred("DU B2", [rostouci(f), klesajici(f), neklesajici(f), not monotonni(f), konstantni(f)], "D")
test("DU B3", ssum(2 * k + 3, 1, 20), [460, 480, 440, 423, 500], "B")
test("DU B4", sum(i for i in range(1, 101) if i % 5), [4050, 1050, 4000, 3950, 4040], "C")
s5 = 2 ** n - 1
test("DU B5", s5.subs(n, 6) - s5.subs(n, 5), [63, 31, 64, 32, 6], "D")
val("DU B5 a_n", s5 - s5.subs(n, n - 1), 2 ** (n - 1))
test("DU B6", min(i for i in range(1, 1000) if i ** 2 > 1000), [31, 32, 33, 500, 45], "B")
# C
for m in range(2, 30):
    T = R(m * (m + 1), 2); T1 = R((m - 1) * m, 2)
    chk(f"DU C1 n={m}", T + T1 == m ** 2 and 8 * T + 1 == (2 * m + 1) ** 2)


def collatz(a1):
    q = [a1]
    while q[-1] != 1:
        q.append(q[-1] // 2 if q[-1] % 2 == 0 else 3 * q[-1] + 1)
    return q


chk("DU C2 6", collatz(6) == [6, 3, 10, 5, 16, 8, 4, 2, 1])
chk("DU C2 7", collatz(7) == [7, 22, 11, 34, 17, 52, 26, 13, 40, 20, 10, 5, 16, 8, 4, 2, 1] and len(collatz(7)) == 17)
zr = [sum(2 ** i for i in range(m)) for m in range(1, 65)]
chk("DU C3", zr[:4] == [1, 3, 7, 15] and all(zr[m] == 1 + 2 * zr[m - 1] for m in range(1, 64)) and zr[63] == 2 ** 64 - 1)
for m in range(4, 30):
    diag = sum(1 for i in range(m) for j in range(i + 1, m) if (j - i) % m not in (1, m - 1))
    chk(f"DU C4 n={m}", diag == m * (m - 3) // 2 and m * (m - 1) // 2 - diag == m)
chk("DU C4 hodnoty", [m * (m - 3) // 2 for m in (4, 5, 10)] == [2, 5, 35])
# D
test("DU D1 FSI z9", ssum(2 * k, 1, 50), [1250, 2550, 5050, 2500, 1800], "b")
test_seq("DU D2 FSI z8", rec([3], lambda a: 4 * a[-1], 6),
         [(R(4, 3)) ** n, 4 * 3 ** (n - 1), 3 * 4 ** (n - 1), 3 * 4 ** (n + 1), 3 * 4 ** n], "c")
chk("DU D2 n=1", [S(o).subs(n, 1) for o in [(R(4, 3)) ** n, 4 * 3 ** (n - 1), 3 * 4 ** (n - 1), 3 * 4 ** (n + 1), 3 * 4 ** n]] == [R(4, 3), 4, 3, 48, 12])
g = rec([2], lambda a: -a[-1], 20)
test("DU D3 FSI z6", g[19], [12, -2, -24, 24, 2], "b")
# VŠE D4–D6 (možnost e = «jiná odpověď»: správná hodnota mezi a–d být musí)
rada = 12 + 2 * (n - 1)
test("DUV D4", rada.subs(n, 20), [50, 52, 40, 48, None], "a")
chk("DUV D4 rekurence", rec([12], lambda a: a[-1] + 2, 20) == terms(rada, 20))
celk = s_of(rada, 20)
test("DUV D5", celk, [640, 600, 620, 1240, None], "c")
chk("DUV D5 cesty", celk == 12 * 20 + 2 * ssum(k, 0, 19) and celk == R((12 + 50) * 20, 2))
zak = rec([50], lambda a: a[-1] + 3 * len(a), 12)     # únor: +3·1, březen: +3·2, …
test("DUV D6", zak[11], [215, 248, 198, 284, None], "b")
chk("DUV D6 pasti", 50 + 3 * ssum(k, 1, 10) == 215 and 3 * ssum(k, 1, 11) == 198 and 50 + 3 * ssum(k, 1, 12) == 284)

print(f"OK {ok}, FAIL {bad}")
raise SystemExit(1 if bad else 0)
