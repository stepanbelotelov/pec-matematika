#!/usr/bin/env python3
"""Проверка всех ответов ДЗ 13 (ČVUT и VŠE). Запуск: python3 check_du13.py  (нужен sympy).

Уравнения проверяются в ИСХОДНОЙ форме, без преобразований (поэтому «лишние корни» не проходят):
  * каждый заявленный корень лежит в области определения и даёт точный 0 (sympy.simplify);
  * других корней нет: по всей области определения пройдена плотная сетка (шаг 0,01 на [-60; 60]
    и логарифмическая шкала до 10^7), смена знака или ноль вдали от заявленных корней — ошибка.
Неравенства: на той же сетке неравенство истинно ровно в точках заявленного множества,
концы множества проверены точно."""
import math
from sympy import (symbols, log, sqrt, Rational as R, S, Interval, Union, FiniteSet, Abs, simplify,
                   ceiling, lambdify, Complement, Eq, solveset)

x, y = symbols('x y', real=True)
ok = bad = 0
pos = Interval.open(0, S.Infinity)
I = Interval.open

def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1; print("FAIL", name, info)

def L(b, a):
    return log(a) / log(b)

GRID = sorted({k / 100.0 for k in range(-6000, 6001)} | {s * 10 ** (e / 100.0) for e in range(-600, 701) for s in (1, -1)})

def _num(expr):
    g = lambdify(x, expr, modules=["math"])
    def h(v):
        try:
            r = g(v)
            return float(r) if isinstance(r, (int, float)) and math.isfinite(r) else None
        except (ValueError, ZeroDivisionError, OverflowError, TypeError):
            return None
    return h

def roots_ok(name, expr, dom, claimed):
    """expr = 0 на dom имеет ровно корни claimed"""
    exact = all(dom.contains(c) == True and simplify(expr.subs(x, c)) == 0 for c in claimed)
    f = _num(expr); cl = [float(c) for c in claimed]; found = []; prev = None
    for v in GRID:
        if dom.contains(v) != True:
            prev = None; continue
        fv = f(v)
        if fv is None:
            prev = None; continue
        if fv == 0 or (prev is not None and prev * fv < 0):
            found.append(v)
        prev = fv
    near = lambda a, b: abs(a - b) <= max(0.02, 0.03 * abs(b))   # логарифмическая сетка — шаг ~2,3 %
    stray = [v for v in found if not any(near(v, c) for c in cl)]
    missed = [c for c in cl if not any(near(v, c) for v in found)]
    chk(name, exact and not stray and not missed, f"exact={exact} stray={stray[:4]} missed={missed}")

def ineq_ok(name, lhs, rel, dom, claimed):
    """lhs rel 0 на dom выполняется ровно на множестве claimed; rel in <, <=, >, >="""
    f = _num(lhs)
    test = {"<": lambda a: a < 0, "<=": lambda a: a <= 0, ">": lambda a: a > 0, ">=": lambda a: a >= 0}[rel]
    wrong = []
    for v in GRID:
        if dom.contains(v) != True:
            continue
        a = f(v)
        if a is None or abs(a) < 1e-9:
            continue
        if test(a) != (claimed.contains(v) == True):
            wrong.append(v)
    for e in claimed.boundary:                     # концы — точно
        if e.is_finite and dom.contains(e) == True:
            val = simplify(lhs.subs(x, e))
            if (claimed.contains(e) == True) != test(float(val) if abs(float(val)) > 1e-12 else 0.0):
                wrong.append(float(e))
    chk(name, not wrong, f"wrong at {wrong[:6]}")

def val_ok(name, got, want):
    d = simplify(got - want)
    chk(name, d == 0 or abs(float(d.evalf(50))) < 1e-30, f"got {got} want {want}")

# ===================== ČVUT =====================
roots_ok("C A1", L(3, 2*x - 1) - 2, I(R(1, 2), S.Infinity), [5])
roots_ok("C A2", L(2, x**2 - x) - 1, Union(I(-S.Infinity, 0), I(1, S.Infinity)), [-1, 2])
roots_ok("C A3", L(10, x) + L(10, x + 21) - 2, pos, [4])
roots_ok("C A4", L(3, x + 10) - L(3, x - 2) - 2, I(2, S.Infinity), [R(7, 2)])
roots_ok("C A5", 2*L(5, x) - L(5, x + 12), pos, [4])
roots_ok("C A6", L(2, 3*x + 1) - L(2, x + 7), I(-R(1, 3), S.Infinity), [3])
roots_ok("C A7 (2 řešení)", L(10, x**2) - 2, Union(I(-S.Infinity, 0), pos), [-10, 10])
roots_ok("C A8", L(3, x + 6) - 2*L(3, x), Complement(pos, FiniteSet(1)), [3])
roots_ok("C A9", L(3, x)**2 - 3*L(3, x) + 2, pos, [3, 9]); val_ok("C A9 součet", 3 + 9, 12)
roots_ok("C A10", L(10, x)**2 - L(10, x**2) - 8, pos, [10**4, R(1, 100)]); val_ok("C A10 součin", 10**4 * R(1, 100), 100)
roots_ok("C A11", L(10, x)**2 - 4, pos, [100, R(1, 100)])        # log(x^{log x}) = log 10000
for r in (100, R(1, 100)): val_ok("C A11 dosazení", r**L(10, r), 10000)
ineq_ok("C A12", L(2, x + 1) - 3, "<", I(-1, S.Infinity), I(-1, 7))
ineq_ok("C A13", L(R(1, 3), x - 1) + 2, ">=", I(1, S.Infinity), Interval.Lopen(1, 10))
ineq_ok("C A14", L(2, x)**2 - 3*L(2, x) + 2, "<=", pos, Interval(2, 4))
val_ok("C A15", L(4, 8), R(3, 2))
chk("C A16", solveset(x**2 - 9 > 0, x, S.Reals) == Union(I(-S.Infinity, -3), I(3, S.Infinity)))
roots_ok("C B1", log(2*x + 3) - 2*log(x), Complement(pos, FiniteSet(1)), [3])
r = log(5) / (log(5) - log(2)); val_ok("C B2", 2**r, 5**(r - 1)); val_ok("C B2 tvar", r, L(R(5, 2), 5))
ineq_ok("C B3", L(3, Abs(x + 1)) - 1, "<=", Complement(S.Reals, FiniteSet(-1)), Union(Interval.Ropen(-4, -1), Interval.Lopen(-1, 2)))
roots_ok("C B4", L(10, (x + 15)*x) - 2, pos, [5]); val_ok("C B4 x+y", 20 + 5, 25)   # y = x, x_puv = y + 15
ineq_ok("C B5", L(2, x) + 1/L(2, x) - R(5, 2), "<=", Complement(pos, FiniteSet(1)), Union(I(0, 1), Interval(sqrt(2), 4)))
roots_ok("C B6", L(3, 3**x - 6) - (x - 1), I(L(3, 6), S.Infinity), [2])
chk("C C1", round(5730 * 0.0362 / 0.301) == 689 and round(float(5730 * log(R(92, 100)) / log(R(1, 2)))) == 689)
chk("C C2", round(1971 + 2 * (10 - 3.362) / 0.301) == 2015)
roots_ok("C C3", L(2, x) + L(4, x) + L(16, x) - 7, pos, [16])
roots_ok("C C4", log(4) - 2*log(x), Complement(pos, FiniteSet(1)), [2])
roots_ok("C D1 FIT 2022/7 (A)", L(3, 6*x - 2) - 2*L(3, x - 3), Complement(I(3, S.Infinity), FiniteSet(4)), [11])
roots_ok("C D2 FIT 2027/7 (C)", L(3, 9*x)**2 / L(3, 81*x**2) - R(3, 2), Complement(pos, FiniteSet(R(1, 9))), [3])
ineq_ok("C D3 FIT 2017/14 (D)", L(R(1, 3), x + 1) - L(R(1, 3), x - 1) - L(R(1, 3), x), ">=", I(1, S.Infinity), Interval(1 + sqrt(2), S.Infinity))
roots_ok("C D4 FJFI v1/5 (d)", L(2, 4*x - 4) - L(2, 3 - x) - 2, I(1, 3), [2])
roots_ok("C D5 FJFI v2/5 (a)", L(10, 2*x + 9) - 2*L(10, x) + L(10, x - 4) - 2 + L(10, 50), I(4, S.Infinity), [36])
roots_ok("C D6 FS CZ-1", L(5, 15 + x**2) - 2*L(5, 5 - x), Complement(I(-S.Infinity, 5), FiniteSet(4)), [1])
roots_ok("C D7 FS CZ-6", L(4, 2 + 4*x**2) - 2*L(4, 1 - 2*x), I(-S.Infinity, R(1, 2)), [-R(1, 4)])

# ===================== VŠE =====================
roots_ok("V A1", L(2, x + 3) - 4, I(-3, S.Infinity), [13])
roots_ok("V A2", L(3, x**2 - 8), Union(I(-S.Infinity, -sqrt(8)), I(sqrt(8), S.Infinity)), [-3, 3])
roots_ok("V A3", L(2, x) + L(2, x - 2) - 3, I(2, S.Infinity), [4])
roots_ok("V A4", L(10, x + 9) - L(10, x) - 1, pos, [1])
roots_ok("V A5", 2*L(3, x) - L(3, 5*x - 6), I(R(6, 5), S.Infinity), [2, 3])
roots_ok("V A6", L(5, 2*x - 1) - L(5, x + 2), I(R(1, 2), S.Infinity), [3])
ineq_ok("V A7", L(2, x - 1) - 3, ">=", I(1, S.Infinity), Interval(9, S.Infinity))
ineq_ok("V A8", L(R(1, 2), x + 1) + 2, ">", I(-1, S.Infinity), I(-1, 3))
roots_ok("V A9", L(10, x)**2 - 5*L(10, x) + 6, pos, [100, 1000]); val_ok("V A9 součin", 100 * 1000, 10**5)
ineq_ok("V A10", L(2, x)**2 - L(2, x) - 6, "<", pos, I(R(1, 4), 8))
chk("V A11", math.ceil(float(log(R(14, 10)) / log(R(104, 100)))) == 9 and round(0.146 / 0.0170, 1) == 8.6)
chk("V A12", math.ceil(float(log(R(3, 2)) / log(R(102, 100)))) == 21)
roots_ok("V A13 (2 řešení)", L(10, x)**2 - 2, pos, [10**sqrt(2), 10**(-sqrt(2))])
roots_ok("V A14", L(10, x - 3) + L(10, x + 3) - L(10, 16), I(3, S.Infinity), [5])
val_ok("V A15", L(2, 32) - L(3, 9), 3)
chk("V A16", solveset(6 - 2*x > 0, x, S.Reals) == I(-S.Infinity, 3))
roots_ok("V B1", log(x + 6) - 2*log(x), Complement(pos, FiniteSet(1)), [3])
r = log(2) / (log(3) - log(2)); val_ok("V B2", 3**r, 2**(r + 1)); val_ok("V B2 tvar", r, L(R(3, 2), 2))
roots_ok("V B3", L(10, 10*x*x) - 3, pos, [10]); val_ok("V B3 x+y", 100 + 10, 110)              # y = x, x_puv = 10y
ineq_ok("V B4", L(R(1, 3), x**2 - 8) + 2, ">=", Union(I(-S.Infinity, -sqrt(8)), I(sqrt(8), S.Infinity)),
        Union(Interval.Ropen(-sqrt(17), -2*sqrt(2)), Interval.Lopen(2*sqrt(2), sqrt(17))))
chk("V B5", math.ceil(float(log(R(1, 2)) / log(R(85, 100)))) == 5)
ineq_ok("V B6", L(2, x - 1) + L(2, x + 1) - 3, "<=", I(1, S.Infinity), Interval.Lopen(1, 3))
chk("V C1", round(float(100 * log(2)), 1) == 69.3)
chk("V C2", round(100 * (2 ** (1 / 48) - 1), 2) == 1.45)
val_ok("V C3", L(2, 16), 4)
roots_ok("V D1 ČZU vzor 15 (a)", L(3, 27*x) + L(3, x**2) - 15, pos, [81])
chk("V D2 ČZU vzor 06 (b)", solveset(x**2 - 2*x - 3, x, pos) == FiniteSet(3))
chk("V D3 ČZU 2017/03 (b)", solveset(6*x**2 - 11*x**2 + 10, x, pos) == FiniteSet(sqrt(2)))
ineq_ok("V D4 ČZU 2017/07 (d)", (3 + 2*L(10, x))/3 - 5, "<=", pos, Interval.Lopen(0, 10**6))
roots_ok("V D5 (c)", L(2, x + 3) + L(2, x - 3) - 4, I(3, S.Infinity), [5])
ineq_ok("V D6 (b)", L(2, x)**2 - 4, "<=", pos, Interval(R(1, 4), 4))
chk("V D7 (c)", math.ceil(float(log(R(3, 2)) / log(R(105, 100)))) == 9 and round(0.1761 / 0.0212, 2) == 8.31)
roots_ok("V D8 (e)", L(10, x)**2 - L(10, x**3) + 2, pos, [10, 100]); val_ok("V D8 součet", 10 + 100, 110)

print(f"{ok} из {ok + bad} проверок прошли")
