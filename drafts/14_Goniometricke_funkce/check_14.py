#!/usr/bin/env python3
"""Проверка всех ответов лекции 14 «Goniometrické funkce» (ČVUT и VŠE).
Запуск: python3 check_14.py   (нужен sympy)"""
from sympy import (pi, sin, cos, tan, cot, sqrt, Rational as R, simplify, nsimplify, S, Interval,
                   symbols, periodicity, log, Union, solveset, Eq, trigsimp, expand_trig, N)
from sympy.calculus.util import function_range, continuous_domain

x, t = symbols('x t', real=True)
ok = bad = 0

def chk(name, got, want):
    global ok, bad
    if isinstance(want, (float, set, list, bool)) or isinstance(got, (set, list, bool)) or hasattr(want, 'is_Interval'):
        good = (set(got) == set(want)) if isinstance(want, set) else got == want
    else:
        try:
            good = simplify(got - want) == 0
        except TypeError:
            good = got == want
    if good:
        ok += 1
    else:
        bad += 1
        print("FAIL", name, "got", got, "want", want)

def chk_set(name, got, want):
    global ok, bad
    if got == want:
        ok += 1
    else:
        bad += 1; print("FAIL", name, got, want)

def rng(f, a=None, b=None, v=x):
    """множество значений f на <a;b> (или на нескольких периодах, если интервал не задан)"""
    dom = Interval(a, b) if a is not None else Interval(0, 2*pi*12)
    return function_range(f, v, dom)

deg = lambda d: d*pi/180

# ---------------- ČVUT ----------------
# Opakování 13
chk("O a", solveset(Eq(log(x-2, 3), 2), x, Interval.open(2, S.Infinity)), {11})
chk_set("O b", solveset(Eq(x*(x+2), 8), x, Interval.open(0, S.Infinity)), {2})
chk_set("O c", solveset((1/R(2))**(-1) >= x+1, x, Interval.open(-1, S.Infinity)), Interval.Lopen(-1, 1))
chk_set("O d", {10**r for r in solveset(t**2 - t, t)}, {1, 10})

# Objevná A + 1 rad
for d, r in [(90, pi/2), (60, pi/3), (45, pi/4), (30, pi/6), (360, 2*pi), (270, 3*pi/2)]:
    chk(f"OA {d}", deg(d), r)
chk("1 rad", round(float(180/pi), 1), 57.3)

# Řešený příklad 1
chk("RP1 150", deg(150), 5*pi/6); chk("RP1 3pi/4", 3*pi/4*180/pi, 135)
chk("RP1 -pi/3", -pi/3*180/pi, -60); chk("RP1 7pi/6", 7*pi/6*180/pi, 210)
chk("RP1 sin5pi/6", sin(5*pi/6), R(1, 2)); chk("RP1 cos3pi/4", cos(3*pi/4), -sqrt(2)/2)
chk("RP1 tg-pi/3", tan(-pi/3), -sqrt(3)); chk("RP1 cos7pi/6", cos(7*pi/6), -sqrt(3)/2)
# Teď ty 1
chk("TT1 120", deg(120), 2*pi/3); chk("TT1 225", deg(225), 5*pi/4); chk("TT1 5pi/3", 5*pi/3*180/pi, 300)
chk("TT1 b1", sin(2*pi/3), sqrt(3)/2); chk("TT1 b2", cos(5*pi/4), -sqrt(2)/2); chk("TT1 b3", tan(3*pi/4), -1)
chk("TT1 b4", cot(pi/6), sqrt(3)); chk("TT1 b5", sin(3*pi/2), -1); chk("TT1 b6", cos(-pi/3), R(1, 2))
# Řešený příklad 2
chk("RP2 a", sin(19*pi/6), -R(1, 2)); chk("RP2 b", cos(-8*pi/3), -R(1, 2)); chk("RP2 c", tan(13*pi/4), 1)
chk("RP2 d", sin(19*pi/6) - cos(-8*pi/3), 0)
# Teď ty 2
chk("TT2 a", sin(25*pi/6), R(1, 2)); chk("TT2 b", cos(13*pi/3), R(1, 2))
chk("TT2 c", tan(-7*pi/4), 1); chk("TT2 d", cot(11*pi/6), -sqrt(3))

# Řešený příklad 3 (obor hodnot a perioda)
chk_set("RP3 a H", rng(3*sin(2*x) - 1), Interval(-4, 2)); chk("RP3 a p", periodicity(3*sin(2*x) - 1, x), pi)
chk_set("RP3 b H", rng(1 - 2*cos(x/2)), Interval(-1, 3)); chk("RP3 b p", periodicity(1 - 2*cos(x/2), x), 4*pi)
chk("RP3 c p", periodicity(tan(3*x), x), pi/3)
chk("RP3 c D", solveset(cos(3*x), x, Interval(0, pi)), {pi/6, pi/2, 5*pi/6})   # x = π/6 + kπ/3
# Teď ty 3
chk_set("TT3 a H", rng(4*cos(3*x) + 1), Interval(-3, 5)); chk("TT3 a p", periodicity(4*cos(3*x) + 1, x), 2*pi/3)
chk_set("TT3 b H", rng(-sin(x - pi/4) + 2), Interval(1, 3)); chk("TT3 b p", periodicity(-sin(x - pi/4) + 2, x), 2*pi)
chk("TT3 c p", periodicity(cot(x/2), x), 2*pi)
chk("TT3 c D", solveset(sin(x/2), x, Interval(-4*pi, 4*pi)), {-4*pi, -2*pi, 0, 2*pi, 4*pi})
chk("TT3 d p (|sin x|)", N(abs(sin(1.234 + pi))) - N(abs(sin(1.234))), 0)
# Řešený příklad 4 a Teď ty 4 — definiční obory (nulové body / znaménka na jednom období)
chk("RP4 a", solveset(cos(x), x, Interval.Ropen(0, 2*pi)), {pi/2, 3*pi/2})
chk_set("RP4 b", solveset(sin(x) >= 0, x, Interval.Ropen(0, 2*pi)), Interval(0, pi))
chk("RP4 c", solveset(sin(x)*cos(x), x, Interval.Ropen(0, 2*pi)), {0, pi/2, pi, 3*pi/2})
chk("TT4 a", solveset(1 - cos(x), x, Interval.Ropen(0, 2*pi)), {0})
chk("TT4 b", solveset(cos(x), x, Interval.Ropen(-pi, pi)), {-pi/2, pi/2})   # cos > 0 mezi nulovými body
chk("TT4 b znak", [cos(v) > 0 for v in (-pi + R(1, 10), 0, pi - R(1, 10))], [False, True, False])
chk("TT4 c", solveset(sin(x), x, Interval.Ropen(0, 2*pi)), {0, pi})

# Řešený příklad 5, Teď ty 5 (z jedné hodnoty a kvadrantu)
def from_sin(s, a, b):
    c = [c for c in (sqrt(1 - s**2), -sqrt(1 - s**2)) if (cos((a + b)/2) > 0) == (c > 0)][0]
    return c, s/c, c/s
c, tg, ctg = from_sin(-R(4, 5), pi, 3*pi/2); chk("RP5 cos", c, -R(3, 5)); chk("RP5 tg", tg, R(4, 3)); chk("RP5 cotg", ctg, R(3, 4))
# Teď ty 5a: cos = -4/5 ve 2. kvadrantu
s = sqrt(1 - R(16, 25)); chk("TT5a sin", s, R(3, 5)); chk("TT5a tg", s/(-R(4, 5)), -R(3, 4)); chk("TT5a cotg", -R(4, 5)/s, -R(4, 3))
# Teď ty 5b: tg = -5/12 ve 4. kvadrantu: cos > 0, sin < 0
c = 1/sqrt(1 + R(25, 144)); chk("TT5b cos", c, R(12, 13)); chk("TT5b sin", -R(5, 12)*c, -R(5, 13)); chk("TT5b cotg", 1/(-R(5, 12)), -R(12, 5))
# Řešený příklad 6, Teď ty 6 (identity)
chk("RP6 a", expand_trig((sin(x) - cos(x))**2 - (1 - sin(2*x))), 0)
chk("RP6 b", sin(pi - x) + cos(pi/2 + x), 0)
chk("RP6 c", simplify((1 + cos(2*x))/sin(2*x) - cot(x)), 0)
chk("TT6 a", expand_trig((sin(x) + cos(x))**2 - (1 + sin(2*x))), 0)
chk("TT6 b", simplify(cos(x)**4 - sin(x)**4 - cos(2*x)), 0)
chk("TT6 c", simplify(sin(2*x)/(1 - cos(2*x)) - cot(x)), 0)
chk("TT6 d", cos(pi - x) + cos(-x), 0)
# Najdi chybu
chk("NCh Petr", -sqrt(1 - R(9, 25)), -R(4, 5)); chk("NCh Jana", periodicity(sin(3*x), x), 2*pi/3)
chk_set("NCh Marek", rng(2*sin(x) + 1), Interval(-1, 3)); chk("NCh Lukáš", sin(pi/3), sqrt(3)/2)
# Matematická pauza (ladička)
chk("MP 1", round(1000/440, 2), 2.27); chk("MP 2", round(1000/880, 2), 1.14)
chk("MP 3", periodicity(sin(2*pi*440*t) + sin(2*pi*660*t), t), R(1, 220))
# Na úvod: délka dne v Praze L(t) = 12,2 + 4,1 sin(2π(t-80)/365)
L = 12.2 + 4.1*sin(2*pi*(t - 80)/365)
chk("NU max", round(float(L.subs(t, 80 + 365/4)), 1), 16.3); chk("NU min", round(float(L.subs(t, 80 + 3*365/4)), 1), 8.1)
chk("NU max den", round(80 + 365/4), 171); chk("NU 12h", round(float(L.subs(t, 80)), 1), 12.2)
# Z historie: cos x = sin(π/2 − x)
chk("H 1", cos(pi/6) - sin(pi/2 - pi/6), 0)

# Úlohy 1–16 (klíč)
chk("U1 D", cos(5*pi/6), -sqrt(3)/2)
chk("U2 A", deg(210), 7*pi/6)
chk("U3 B", sin(17*pi/6), R(1, 2))
chk("U4 B", tan(-2*pi/3), sqrt(3))
chk_set("U5 A", rng(3 - 2*cos(x)), Interval(1, 5))
chk("U6 D", periodicity(sin(x/3), x), 6*pi)
for name, f, even in [("sin", sin(x), False), ("tg", tan(x), False), ("xcos", x*cos(x), False),
                      ("cos2x", cos(2*x), True), ("sin+cos", sin(x) + cos(x), False)]:
    chk(f"U7 {name}", simplify(f.subs(x, -x) - f) == 0, even)
chk("U8 B", -sqrt(1 - R(36, 100)), -R(4, 5))
chk("U9 B", -1/sqrt(1 + 4), -sqrt(5)/5)
chk("U10 B", solveset(sin(2*x), x, Interval.Ropen(0, 2*pi)), {0, pi/2, pi, 3*pi/2})
chk("U11 A", simplify((1 - cos(x)**2)/(sin(x)*cos(x)) - tan(x)), 0)
chk("U12 A", sin(pi - x) - cos(pi/2 - x), 0)
chk("U13 A", 1 - 2*R(1, 3)**2, R(7, 9))
chk("U14 C", len(solveset(Eq(sin(x), R(1, 2)), x, Interval(0, 2*pi))), 2)
chk_set("U15 C", rng(2*sin(x) + 1, pi/6, pi), Interval(1, 3))
chk("U16 C", periodicity(sin(2*x) + cos(3*x), x), 2*pi)
# Úlohy 17–20 (reálné)
chk_set("U17 B", rng(2*sin(3*x - pi/2) - 4), Interval(-6, -2))
chk("U18 D (cotg nabývá všech hodnot)", solveset(Eq(2 - 3*cot(x - 1), 100), x, Interval.open(1, 1 + pi)) != S.EmptySet, True)
A = rng(2*sin(x - pi), 0, pi); chk_set("U19 A", A, Interval(-2, 0))
B = Union(Interval(-S.Infinity, 0), Interval(2, S.Infinity)); chk_set("U19 C", A.intersect(B), Interval(-2, 0))
chk("U20 E", solveset(sin(x), x, Interval.Ropen(0, 2*pi)), {0, pi})   # = nulové body sin = D(cotg)

# ---------------- VŠE ----------------
chk("V O a", 10**3, 1000)                                   # log x = 3
chk_set("V O b", solveset(Eq(x*(x - 3), 10), x, Interval.open(3, S.Infinity)), {5})
chk("V O c", round(float(log(2)/log(R(103, 100))), 1), 23.4)   # 3 % → 24 let
chk_set("V O d", solveset(Eq(t**2 - 3*t + 2, 0), t), {1, 2})
# Na úvod VŠE: sezónní tržby T(m) = 50 + 20 sin(π(m-4)/6), m = měsíc
T = 50 + 20*sin(pi*(t - 4)/6)
chk("VNU max", T.subs(t, 7), 70); chk("VNU min", T.subs(t, 1), 30); chk("VNU per", periodicity(T, t), 12)
chk("VNU duben", T.subs(t, 4), 50)
chk("VNU >60", solveset(T > 60, t, Interval(1, 12)), Interval.open(5, 9))
# VŠE příklady
chk("V RP1", [sin(pi/6), cos(pi/3), tan(pi/4), sin(3*pi/4), cos(pi)], [R(1, 2), R(1, 2), 1, sqrt(2)/2, -1])
chk("V TT1", [sin(pi/3), cos(5*pi/6), tan(2*pi/3), sin(-pi/2), cos(2*pi)], [sqrt(3)/2, -sqrt(3)/2, -sqrt(3), -1, 1])
chk("V RP2", [sin(13*pi/6), cos(-2*pi/3), tan(5*pi/4)], [R(1, 2), -R(1, 2), 1])
chk("V TT2", [sin(9*pi/4), cos(7*pi/3), tan(-pi/4)], [sqrt(2)/2, R(1, 2), -1])
chk_set("V RP3 H", rng(2 + 3*sin(x)), Interval(-1, 5)); chk("V RP3 p", periodicity(5*cos(2*x), x), pi)
chk_set("V TT3 a", rng(1 - cos(x)), Interval(0, 2)); chk("V TT3 b", periodicity(sin(4*x), x), pi/2)
chk_set("V TT3 c", rng(10 + 2*sin(pi*t/6), 0, 24, t), Interval(8, 12)); chk("V TT3 c p", periodicity(10 + 2*sin(pi*t/6), t), 12)
c, tg, ctg = from_sin(R(3, 5), pi/2, pi); chk("V RP4 cos", c, -R(4, 5)); chk("V RP4 tg", tg, -R(3, 4))
c = sqrt(1 - R(25, 169)); chk("V TT4 sin->cos", c, R(12, 13)); chk("V TT4 tg", R(5, 13)/c, R(5, 12))
chk("V TT4 b", -sqrt(1 - R(1, 4)), -sqrt(3)/2)
# VŠE úlohy 1–12
chk("VU1 C", sin(2*pi/3), sqrt(3)/2)
chk("VU2 B", deg(135), 3*pi/4)
chk("VU3 A", cos(7*pi/3), R(1, 2))
chk_set("VU4 D", rng(4 - sin(x)), Interval(3, 5))
chk("VU5 C", periodicity(cos(x/2), x), 4*pi)
chk("VU6 B", -sqrt(1 - R(64, 100)), -R(3, 5))
chk("VU7 A", simplify(sin(x)**2 + cos(x)**2 + tan(x)*cot(x)), 2)
chk("VU8 D", sin(pi/6) + cos(2*pi/3), 0)
chk("VU9 C", len(solveset(Eq(cos(x), R(1, 3)), x, Interval(0, 2*pi))), 2)
chk_set("VU10 B", rng(30 + 10*cos(pi*t/6), 0, 24, t), Interval(20, 40))
chk("VU11 c (vse-b-03)", [simplify(f.subs(x, -x) + f) == 0 for f in (x**3, tan(x), sin(x), 1/x)], [True]*4)
chk("VU12 b (vse-b-06)", sum(solveset(Eq(cos(x), R(1, 2)), x, Interval(-pi/2, 3*pi/2))), 0)

print(f"{ok} из {ok + bad} проверок прошли (до цепочки выводов)")

# ---------------- Řetěz důkazů (verze s odvozováním vzorců) ----------------
y = symbols("y", real=True)
from sympy import expand
ok0 = ok
# D, V2–V5
chk("V2", simplify(sin(x)**2 + cos(x)**2), 1)
chk("V4", simplify(tan(x)*cot(x)), 1)
chk("V5", simplify(1 + tan(x)**2 - 1/cos(x)**2), 0)
chk("TT1c 1+cotg^2", simplify(1 + cot(x)**2 - 1/sin(x)**2), 0)
chk("TT1b cos (V5)", sqrt(1/(1 + R(25, 144))), R(12, 13))
# V6–V11
chk("V6", [simplify(sin(x + 2*pi) - sin(x)), simplify(cos(x + 2*pi) - cos(x))], [0, 0])
chk("V7", [sin(-x) + sin(x), cos(-x) - cos(x), tan(-x) + tan(x)], [0, 0, 0])
chk("V8", [simplify(sin(x + pi) + sin(x)), simplify(cos(x + pi) + cos(x)), simplify(tan(x + pi) - tan(x))], [0, 0, 0])
chk("V9", [simplify(sin(pi/2 - x) - cos(x)), simplify(cos(pi/2 - x) - sin(x))], [0, 0])
chk("V10", [simplify(sin(pi - x) - sin(x)), simplify(cos(pi - x) + cos(x))], [0, 0])
chk("V11", [simplify(sin(pi/2 + x) - cos(x)), simplify(cos(pi/2 + x) + sin(x))], [0, 0])
chk("TT2c", [simplify(tan(pi - x) + tan(x)), simplify(cot(pi/2 - x) - tan(x))], [0, 0])
# V12: tětiva mezi P_{π/6} a P_{-π/6} má délku 1 = 2 sin(π/6); π/4 na přímce y = x
chk("V12 tetiva", 2*sin(pi/6), 1)
chk("V12 rovnostranný", sqrt((cos(pi/6) - cos(-pi/6))**2 + (sin(pi/6) - sin(-pi/6))**2), 1)
chk("V12 pi/4", sqrt(R(1, 2)), sqrt(2)/2)
chk("V12 cos pi/6", sqrt(1 - R(1, 4)), sqrt(3)/2)
# V14: nejmenší perioda (sin(π/2+q) = 1 ⇒ q = 2kπ)
chk("V14", solveset(Eq(sin(pi/2 + x), 1), x, Interval.Ropen(0, 2*pi)), {0})
# V15 (vzdálenost dvěma způsoby) a důsledky
d1 = expand((cos(x) - cos(y))**2 + (sin(x) - sin(y))**2)
chk("V15 souřadnice", simplify(d1 - (2 - 2*(cos(x)*cos(y) + sin(x)*sin(y)))), 0)
chk("V15 otočení", simplify((cos(x - y) - 1)**2 + sin(x - y)**2 - (2 - 2*cos(x - y))), 0)
chk("V15", simplify(expand_trig(cos(x - y)) - (cos(x)*cos(y) + sin(x)*sin(y))), 0)
chk("V16", simplify(expand_trig(cos(x + y)) - (cos(x)*cos(y) - sin(x)*sin(y))), 0)
chk("V17", simplify(expand_trig(sin(x + y)) - (sin(x)*cos(y) + cos(x)*sin(y))), 0)
chk("V18", simplify(expand_trig(sin(x - y)) - (sin(x)*cos(y) - cos(x)*sin(y))), 0)
chk("V19", simplify(sin(2*x) - 2*sin(x)*cos(x)), 0)
chk("V20", [simplify(cos(2*x) - (cos(x)**2 - sin(x)**2)), simplify(cos(2*x) - (1 - 2*sin(x)**2)), simplify(cos(2*x) - (2*cos(x)**2 - 1))], [0, 0, 0])
chk("Kontrola V18 -> V10", sin(pi)*cos(x) - cos(pi)*sin(x), sin(x))
# Objevná D
chk("OD", [sin(pi/6 + pi/3), round(float(sin(pi/6) + sin(pi/3)), 2), cos(0)], [1, 1.37, 1])
# Řešený příklad 6, Teď ty 6
chk("RP6 cos pi/12", cos(pi/12), (sqrt(2) + sqrt(6))/4)
chk("RP6 sin 5pi/12", sin(5*pi/12), (sqrt(6) + sqrt(2))/4)
chk("TT6a", sin(pi/12), (sqrt(6) - sqrt(2))/4)
chk("TT6b", cos(7*pi/12), (sqrt(2) - sqrt(6))/4)
chk("TT6c", [simplify(cos(x)**2 - (1 + cos(2*x))/2), simplify(sin(x)**2 - (1 - cos(2*x))/2)], [0, 0])
chk("TT6d", simplify(expand_trig(sin(3*x)) - (3*sin(x) - 4*sin(x)**3)), 0)
chk("TT4d |sin| perioda pi", simplify(abs(sin(x + pi)) - abs(sin(x))), 0)
chk("TT7b", simplify(cos(x)**4 - sin(x)**4 - cos(2*x)), 0)
chk("U19 V8", simplify(2*sin(x - pi) + 2*sin(x)), 0)
print(f"řetěz důkazů: {ok - ok0} kontrol")
print(f"{ok} из {ok + bad} проверок прошли (всего)")

# VŠE — řetěz důkazů
ok1 = ok
chk("VŠE TT1c", simplify(expand((sin(x) + cos(x))**2 + (sin(x) - cos(x))**2)), 2)
chk("VŠE TT3 tg(-x)", tan(-x) + tan(x), 0)
chk("VŠE V8 pi/3 (výška půlí základnu)", cos(pi/3), R(1, 2))
chk("VŠE V10", simplify(sin(3*(x + 2*pi/3)) - sin(3*x)), 0)
print(f"VŠE řetěz: {ok - ok1} kontrol; celkem {ok} из {ok + bad}")
