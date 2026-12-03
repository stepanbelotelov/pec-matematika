#!/usr/bin/env python3
"""Проверка всех ответов ДЗ 14 (ČVUT и VŠE). Запуск: python3 check_du14.py  (нужен sympy).
Значения — точно (sympy), множества значений — function_range, число решений — solveset на промежутке."""
import math
from sympy import (symbols, sin, cos, tan, cot, pi, sqrt, Rational as R, simplify, Interval, S, Eq,
                   solveset, periodicity, expand_trig, log, nsimplify)
from sympy.calculus.util import function_range

x, y, a = symbols('x y a', real=True)
ok = bad = 0

def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1; print("FAIL", name, info)

def val(name, got, want):
    d = simplify(got - want)
    chk(name, d == 0 or abs(float(d.evalf(40))) < 1e-25, f"got {simplify(got)} want {want}")

def rng(name, f, want, a0=0, b0=24*pi):
    got = function_range(f, x, Interval(a0, b0)); chk(name, got == want, f"got {got} want {want}")

def per(name, f, want):
    got = periodicity(f, x); chk(name, got is not None and simplify(got - want) == 0, f"got {got} want {want}")

def count(name, eq, dom, want):
    got = solveset(eq, x, dom); n = len(got) if got.is_FiniteSet else None; chk(name, n == want, f"got {got}")

deg = lambda d: d * pi / 180

# ===================== ČVUT =====================
val("C A1", deg(300), 5*pi/3)
val("C A2", sin(4*pi/3), -sqrt(3)/2)
val("C A3", cos(-3*pi/4), -sqrt(2)/2)
val("C A4", tan(11*pi/6), -sqrt(3)/3)
val("C A5", sin(23*pi/6), -R(1, 2))
rng("C A6", 2 - 5*sin(x), Interval(-3, 7))
per("C A7", cos(4*x - 1), pi/2)
per("C A8", 3*tan(x/2), 2*pi)
chk("C A9", solveset(1 + sin(x), x, Interval.Ropen(0, 2*pi)) == solveset(Eq(x, 3*pi/2), x))    # x ≠ 3π/2 + 2kπ
val("C A10", -sqrt(1 - R(25, 169)), -R(12, 13))                                                 # IV kvadrant: sin < 0
val("C A11", -1/sqrt(1 + 4), -sqrt(5)/5)                                                         # II kvadrant: cos < 0
val("C A12", cos(pi + x) + sin(pi/2 - x), 0)
val("C A13", sin(x)*cot(x), cos(x))
val("C A14", cos(5*pi/12), (sqrt(6) - sqrt(2))/4)
chk("C A15", solveset(log(x - 2, R(1, 2)) >= -1, x, Interval.open(2, S.Infinity)) == Interval.Lopen(2, 4))
chk("C A16", solveset(Eq((x + 1)*(x - 1), 8), x, Interval.open(1, S.Infinity)) == solveset(Eq(x, 3), x))
val("C B1", (R(1, 2)**2 - 1), sin(2*a).subs(a, 0) - R(3, 4))                                    # (sin+cos)^2 = 1 + sin2x -> sin2x = -3/4
val("C B2", 2*R(1, 3)**2 - 1, -R(7, 9))
rng("C B3", sin(x) + cos(x), Interval(-sqrt(2), sqrt(2)))
val("C B3 tvar", sqrt(2)*expand_trig(sin(x + pi/4)), sin(x) + cos(x))
rng("C B4", cos(x)**2 - sin(x)**2 + 2, Interval(1, 3))
val("C B5 tvar", sin(x)**2, (1 - cos(2*x))/2); per("C B5 cos2x", cos(2*x), pi)
val("C B5 π je perioda", sin(x + pi)**2, sin(x)**2)
chk("C B5 menší perioda není", solveset(sin(x)**2, x, Interval.Ropen(0, pi)) == solveset(Eq(x, 0), x))   # nuly jen v kπ
val("C B6", (2 + 3)/(1 - 2*3), -1); val("C B6 vzorec", expand_trig(tan(x + y)) - (tan(x) + tan(y))/(1 - tan(x)*tan(y)), 0)
# C1: den delší než 14 h: 12,2 + 4,1 sin(2π(t-80)/365) > 14 pro t ∈ (106; 236)
t1 = 80 + 365 * math.asin(1.8 / 4.1) / (2 * math.pi); t2 = 80 + 365 * (math.pi - math.asin(1.8 / 4.1)) / (2 * math.pi)
chk("C C1", round(t1) == 106 and round(t2) == 236, f"{t1} {t2}")
val("C C2 tg2x", expand_trig(tan(2*x)) - 2*tan(x)/(1 - tan(x)**2), 0)
val("C C3a", sin(pi/12)*cos(pi/12), R(1, 4)); val("C C3b", cos(pi/12)**2 - sin(pi/12)**2, sqrt(3)/2)
chk("C C4", abs(float(pi/180) - 0.01745) < 1e-5 and abs(math.sin(math.pi/180) - 0.017452) < 1e-6)
chk("C C5", solveset(Eq(sin(x), R(1, 2)), x, Interval.Ropen(0, 2*pi)) == solveset(Eq((x - pi/6)*(x - 5*pi/6), 0), x))
# D (reálné)
val("C D1 FEL", -tan(5*pi/4), -1); val("C D1 sin cos", sin(5*pi/4)*cos(5*pi/4), R(1, 2))
chk("C D1 jediné α", solveset(Eq(sin(2*x), 1), x, Interval.open(pi, 2*pi)) == solveset(Eq(x, 5*pi/4), x))
val("C D2 FEKT", sin(pi - x), sin(x))
per("C D3 FSI", cot(2*x), pi/2)
count("C D4 FAST", Eq(3*tan(x), 2), Interval.open(0, pi), 1)
val("C D5 FAST", cos(x)*sin(2*x)/(1 + cos(2*x)), sin(x))
val("C D6 FSI", 1 - cos(2*x), 2*sin(x)**2)
val("C D7 FSI", 1 - 2*R(1, 2)**2, R(1, 2))

# ===================== VŠE =====================
val("V A1", deg(120), 2*pi/3)
val("V A2", sin(5*pi/6), R(1, 2))
val("V A3", cos(4*pi/3), -R(1, 2))
val("V A4", tan(3*pi/4), -1)
val("V A5 (1/2, v nabídce není)", sin(17*pi/6), R(1, 2))
val("V A6", cos(-pi/3), R(1, 2))
rng("V A7", 3 + 2*cos(x), Interval(1, 5))
per("V A8", sin(3*x), 2*pi/3)
per("V A9", cos(x/3), 6*pi)
val("V A10", -sqrt(1 - R(144, 169)), -R(5, 13))
val("V A11", -sqrt(1 - R(36, 100)), -R(8, 10))
count("V A12 (2, v nabídce není)", Eq(sin(x), R(3, 10)), Interval(0, 2*pi), 2)
for name, f, even in [("sin", sin(x), False), ("tg", tan(x), False), ("xcos", x*cos(x), False), ("cos+x2", cos(x) + x**2, True), ("sin+cos", sin(x) + cos(x), False)]:
    chk(f"V A13 {name}", (simplify(f.subs(x, -x) - f) == 0) == even)
T = 40 + 15*sin(pi*(y - 4)/6); chk("V A14", max(T.subs(y, m) for m in range(1, 13)) == 55 and T.subs(y, 7) == 55)
chk("V A15", solveset(Eq(x - 1, 9), x) == solveset(Eq(x, 10), x))
chk("V A16", math.ceil(float(log(R(3, 2)) / log(R(103, 100)))) == 14 and math.ceil(0.1761 / 0.0128) == 14)
val("V B1", (R(1, 4) - 1) / 2, -R(3, 8))
val("V B2", -R(3, 4) * R(4, 5), -R(3, 5))          # cos = -4/5 (III), sin = tg·cos
rng("V B3", 5 - 3*sin(2*x), Interval(2, 8))
val("V B4", sin(pi - x) + cos(pi + x) + sin(-x) + cos(-x), 0)
T = 50 + 20*sin(pi*(y - 4)/6); chk("V B5", sum(1 for m in range(1, 13) if T.subs(y, m) >= 60) == 5)
chk("V B6", solveset(sin(x) - 1, x, Interval.Ropen(0, 2*pi)) == solveset(Eq(x, pi/2), x))
T = 9 + 10*sin(pi*(y - 4)/6)
chk("V C1", [T.subs(y, 1), T.subs(y, 7), T.subs(y, 10)] == [-1, 19, 9] and round(float(T.subs(y, 6)), 1) == 17.7)
val("V C4a", sin(2*pi/3)**2 + cos(2*pi/3)**2, 1); val("V C4b", sin(7*pi/6)**2 + cos(7*pi/6)**2, 1)
val("V D1 ČZU vzor 17", ((3 + 1) / (1 - 3)), -2); val("V D1 x=π/4", (3*sin(pi/4) + cos(pi/4))/(cos(pi/4) - 3*sin(pi/4)), -2)
chk("V D2 ČZU 2017/15", solveset(1 + cos(x), x, Interval.Ropen(0, 2*pi)) == solveset(Eq(x, pi), x))
val("V D3 VŠCHT", 2*1**2 - 1, 1)
val("V D4", sin(13*pi/6) - cos(-2*pi/3), 1)
count("V D5", Eq(cos(x), -R(1, 3)), Interval.open(0, 2*pi), 2)
rng("V D6", 4 + 3*cos(2*x), Interval(1, 7)); per("V D6 p", 4 + 3*cos(2*x), pi)
val("V D7", (-R(6, 10)) / (-R(8, 10)), R(3, 4))
val("V D8 (1+cos x, v nabídce není)", sin(x)**2 / (1 - cos(x)), 1 + cos(x))

print(f"{ok} из {ok + bad} проверок прошли")
