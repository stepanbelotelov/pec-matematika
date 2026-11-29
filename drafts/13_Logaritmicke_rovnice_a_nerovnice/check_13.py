#!/usr/bin/env python3
"""Проверка всех ответов лекции 13 (обе линии) в sympy.

Каждая задача: уравнение или неравенство + ожидаемый ответ. Решение ищется с учётом
области определения (все аргументы логарифмов > 0, основание > 0 и != 1, знаменатели != 0),
то есть так, как должен решать студент. Запуск: python3 drafts/lekce-13/check_13.py
"""
from sympy import (symbols, log, Eq, S, Interval, Union, FiniteSet, solveset, Rational, sqrt,
                   Lt, Le, Gt, Ge, simplify, nsimplify, oo, Intersection)

x = symbols("x", real=True)
L = lambda a, f: log(f, a)          # log_a f
lg = lambda f: log(f, 10)           # log = log10
ln = log

def dom(*conds):
    """Пересечение условий вида (выражение, '>0' | '!=0' | '!=1')."""
    D = S.Reals
    for e, kind in conds:
        if kind == ">0":
            D = D.intersect(solveset(Gt(e, 0), x, S.Reals))
        elif kind == "!=0":
            D = D - solveset(Eq(e, 0), x, S.Reals)
        elif kind == "!=1":
            D = D - solveset(Eq(e, 1), x, S.Reals)
    return D

def sol(rel, D):
    return solveset(rel, x, D)

checks = []
def chk(name, rel, D, expected):
    got = sol(rel, D)
    ok = simplify(got.symmetric_difference(expected)) == S.EmptySet if hasattr(got, "symmetric_difference") else got == expected
    checks.append((name, ok, got, expected))

P = lambda *a: dom(*[(e, ">0") for e in a])

# ---------- ČVUT · Opakování lekce 12 (значения проверяем числом)
assert L(2, 32) == 5 and simplify(L(3, Rational(1, 9))) == -2 and simplify(L(6, 4) + L(6, 9)) == 2

# ---------- Řešený příklad 1 / Teď ty 1
chk("RP1a log2(x+1)=3",           Eq(L(2, x + 1), 3), P(x + 1), FiniteSet(7))
chk("RP1b log(x^2-3x)=1",         Eq(lg(x**2 - 3*x), 1), P(x**2 - 3*x), FiniteSet(5, -2))
chk("RP1c log3(2x-1)=log3(x+4)",  Eq(2*x - 1, x + 4), P(2*x - 1, x + 4), FiniteSet(5))
chk("TT1a log5(3x-1)=2",          Eq(L(5, 3*x - 1), 2), P(3*x - 1), FiniteSet(Rational(26, 3)))
chk("TT1b ln(x+2)=0",             Eq(ln(x + 2), 0), P(x + 2), FiniteSet(-1))
chk("TT1c log2(x^2-7)=log2(6x)",  Eq(x**2 - 7, 6*x), P(x**2 - 7, 6*x), FiniteSet(7))
chk("TT1d log(x^2+9)=1",          Eq(lg(x**2 + 9), 1), P(x**2 + 9), FiniteSet(1, -1))

# ---------- Řešený příklad 2 / Teď ty 2 (условия — из исходного уравнения!)
chk("RP2a log2x+log2(x-2)=3",     Eq(x*(x - 2), 8), P(x, x - 2), FiniteSet(4))
chk("RP2b log3(x+6)-log3(x-2)=2", Eq(x + 6, 9*(x - 2)), P(x + 6, x - 2), FiniteSet(3))
chk("RP2c 2logx=log(5x-6)",       Eq(x**2, 5*x - 6), P(x, 5*x - 6), FiniteSet(2, 3))
chk("TT2a logx+log(x-3)=1",       Eq(x*(x - 3), 10), P(x, x - 3), FiniteSet(5))
chk("TT2b log2(x+1)-log2(x-1)=1", Eq(x + 1, 2*(x - 1)), P(x + 1, x - 1), FiniteSet(3))
chk("TT2c log5x+log5(x+4)=1",     Eq(x*(x + 4), 5), P(x, x + 4), FiniteSet(1))
chk("TT2d 2log3x=log3(x+6)",      Eq(x**2, x + 6), P(x, x + 6), FiniteSet(3))

# ---------- Řešený příklad 3 / Teď ty 3 (частное логарифмов: g > 0, g != 1)
Q = lambda f, g: dom((f, ">0"), (g, ">0"), (g, "!=1"))
chk("RP3 log2(x+10)/log2(x-2)=2", Eq(x + 10, (x - 2)**2), Q(x + 10, x - 2), FiniteSet(6))
chk("TT3a log5(x+3)/log5(x-3)=2", Eq(x + 3, (x - 3)**2), Q(x + 3, x - 3), FiniteSet(6))
chk("TT3b log(2x+3)/logx=2",      Eq(2*x + 3, x**2), Q(2*x + 3, x), FiniteSet(3))
chk("TT3c log3(x^2-5)/log3(x+1)=1", Eq(x**2 - 5, x + 1), Q(x**2 - 5, x + 1), FiniteSet(3))

# ---------- Řešený příklad 4, 5 / Teď ty 4 (замена t = log x; логарифмирование)
t = symbols("t", real=True)
def via_t(eq_t, base, expected):
    ts = solveset(eq_t, t, S.Reals)
    xs = FiniteSet(*[base**v for v in ts])
    return xs == expected, xs
for name, eq_t, base, exp in [
    ("RP4a log2^2x-3log2x+2=0", Eq(t**2 - 3*t + 2, 0), 2, FiniteSet(2, 4)),
    ("RP4b log^2x-logx^2-3=0",  Eq(t**2 - 2*t - 3, 0), 10, FiniteSet(1000, Rational(1, 10))),
    ("RP5  x^logx=100x",        Eq(t**2, 2 + t), 10, FiniteSet(100, Rational(1, 10))),
    ("TT4a log^2x-3logx+2=0",   Eq(t**2 - 3*t + 2, 0), 10, FiniteSet(10, 100)),
    ("TT4b log3^2x-log3x^2=3",  Eq(t**2 - 2*t - 3, 0), 3, FiniteSet(27, Rational(1, 3))),
    ("TT4c x^log2x=16",         Eq(t**2, 4), 2, FiniteSet(4, Rational(1, 4))),
    ("TT4d log2x+logx2=5/2",    Eq(t + 1/t, Rational(5, 2)), 2, FiniteSet(4, sqrt(2))),
]:
    ok, xs = via_t(eq_t, base, exp); checks.append((name, ok, xs, exp))

# ---------- Řešený příklad 6, 7 / Teď ty 5, 6 (неравенства)
chk("RP6a log2(x-1)<3",           Lt(x - 1, 8), P(x - 1), Interval.open(1, 9))
chk("RP6b log1/3(2x+1)>=-1",      Le(2*x + 1, 3), P(2*x + 1), Interval.Lopen(-Rational(1, 2), 1))
chk("RP6c log(x+1)+log(x-1)<log8", Lt((x + 1)*(x - 1), 8), P(x + 1, x - 1), Interval.open(1, 3))
chk("TT5a log3(x+2)>2",           Gt(x + 2, 9), P(x + 2), Interval.open(7, oo))
chk("TT5b log1/2(x-3)>-2",        Lt(x - 3, 4), P(x - 3), Interval.open(3, 7))
chk("TT5c ln(x^2-3)<=0",          Le(x**2 - 3, 1), P(x**2 - 3), Union(Interval.Ropen(-2, -sqrt(3)), Interval.Lopen(sqrt(3), 2)))
chk("TT5d log2x+log2(x-6)<=4",    Le(x*(x - 6), 16), P(x, x - 6), Interval.Lopen(6, 8))
def ineq_t(rel_t, base, expected, name):
    ts = solveset(rel_t, t, S.Reals)
    # t-интервал → x-интервал при основании > 1 (монотонно)
    def conv(I):
        if isinstance(I, Union):
            return Union(*[conv(a) for a in I.args])
        lo = S.Zero if I.start == -oo else base**I.start
        hi = oo if I.end == oo else base**I.end
        return Interval(lo, hi, I.left_open or I.start == -oo, I.right_open)
    xs = conv(ts); checks.append((name, xs == expected, xs, expected))
ineq_t(Le(t**2 - t - 6, 0), 3, Interval(Rational(1, 9), 27), "RP7 log3^2x-log3x-6<=0")
ineq_t(Gt(t**2 - t - 2, 0), 2, Union(Interval.open(0, Rational(1, 2)), Interval.open(4, oo)), "TT6a log2^2x-log2x-2>0")
ineq_t(Le(t**2 + t - 2, 0), 10, Interval(Rational(1, 100), 10), "TT6b log^2x+logx<=2")

# ---------- Objevná úloha A: log2(x^2)=2 vs 2log2x=2
chk("OA log2(x^2)=2",             Eq(x**2, 4), dom((x**2, ">0")), FiniteSet(2, -2))
chk("OA 2log2x=2",                Eq(x**2, 4), P(x), FiniteSet(2))

# ---------- Úlohy 1–16 (ČVUT, тест A–E)
chk("U1 log2(x-3)=4",             Eq(x - 3, 16), P(x - 3), FiniteSet(19))
chk("U2 log(x^2-21)=2",           Eq(x**2 - 21, 100), P(x**2 - 21), FiniteSet(11, -11))
chk("U3 log3x+log3(x-8)=2",       Eq(x*(x - 8), 9), P(x, x - 8), FiniteSet(9))
chk("U4 log2(x+7)-log2x=3",       Eq(x + 7, 8*x), P(x + 7, x), FiniteSet(1))
chk("U5 2logx=log(2x+3)",         Eq(x**2, 2*x + 3), P(x, 2*x + 3), FiniteSet(3))
chk("U6 log2(log3x)=1",           Eq(L(3, x), 2), P(x), FiniteSet(9))
ok, xs = via_t(Eq(t**2 - 5*t + 6, 0), 2, FiniteSet(4, 8)); checks.append(("U7 log2^2x-5log2x+6=0 (součin 32)", ok and 4*8 == 32, xs, FiniteSet(4, 8)))
chk("U8 log3(x+1)/log3(x-1)=2",   Eq(x + 1, (x - 1)**2), Q(x + 1, x - 1), FiniteSet(3))
ok, xs = via_t(Eq(t**2, 3 + 2*t), 10, FiniteSet(1000, Rational(1, 10))); checks.append(("U9 x^logx=1000x^2 (2 řešení)", ok, xs, None))
chk("U10 log1/2(x-2)>-3",         Lt(x - 2, 8), P(x - 2), Interval.open(2, 10))
chk("U11 log2(x-1)<=2",           Le(x - 1, 4), P(x - 1), Interval.Lopen(1, 5))
chk("U12 log(x-2)+log(x+1)=1",    Eq((x - 2)*(x + 1), 10), P(x - 2, x + 1), FiniteSet(4))
chk("U13 log2(x^2-4x)=5 (součet 4)", Eq(x**2 - 4*x, 32), P(x**2 - 4*x), FiniteSet(8, -4))
ineq_t(Lt(t**2 - t - 2, 0), 3, Interval.open(Rational(1, 3), 9), "U14 log3^2x-log3x-2<0")
chk("U15 2logx-log(x-1)=log4",    Eq(x**2, 4*(x - 1)), P(x, x - 1), FiniteSet(2))
chk("U16 logx(6-x)=2",            Eq(6 - x, x**2), dom((6 - x, ">0"), (x, ">0"), (x, "!=1")), FiniteSet(2))

# ---------- Úlohy 17–20: реальные задачи (ключ банка)
chk("U17 FS2026 CZ-3 log4x-log4(2-x)=1", Eq(x, 4*(2 - x)), P(x, 2 - x), FiniteSet(Rational(8, 5)))
chk("U18 FIT2020/12 log3(5x+4)/log3(x-4)=2 (jedno řešení)", Eq(5*x + 4, (x - 4)**2), Q(5*x + 4, x - 4), FiniteSet(12))
chk("U19 FIT2023/8 log1/2(x^2)-log1/2(x-1)<0", Gt(x**2, x - 1), P(x**2, x - 1), Interval.open(1, oo))
ineq_t(Lt(t**2 - t - 2, 0), 2, Interval.open(Rational(1, 2), 4), "U20 MÚVS2025/8 log2^2x-log2x-2<0")

# ---------- Najdi chybu
chk("NCh Petr log2x+log2(x-3)=2", Eq(x*(x - 3), 4), P(x, x - 3), FiniteSet(4))
chk("NCh Jana log1/2(x-1)>1",     Lt(x - 1, Rational(1, 2)), P(x - 1), Interval.open(1, Rational(3, 2)))
chk("NCh Lukáš 2logx=log9",       Eq(x**2, 9), P(x), FiniteSet(3))

# ---------- VŠE: свои задачи (там, где отличаются от ČVUT)
chk("V Opak e) 1,05^n=2", Eq(S(1), 1), S.Reals, S.Reals)  # число лет проверяем ниже численно
import math
assert math.ceil(math.log(2) / math.log(1.05)) == 15
assert round(math.log(2) / math.log(1.04), 2) == 17.67 and round(math.log(2) / math.log(1.24), 2) == 3.22
chk("V RP1b log(x+3)+log(x)=1",   Eq(x*(x + 3), 10), P(x + 3, x), FiniteSet(2))
chk("V TT1b log4(x+2)-log4(x-1)=1", Eq(x + 2, 4*(x - 1)), P(x + 2, x - 1), FiniteSet(2))
chk("V TT1c log2(x^2-x)=1",       Eq(x**2 - x, 2), P(x**2 - x), FiniteSet(2, -1))
ineq_t(Ge(t**2 - 2*t - 3, 0), 10, Union(Interval.Lopen(0, Rational(1, 10)), Interval(1000, oo)), "V RP3 log^2x-2logx-3>=0")
chk("V U11 VŠE B/4 log3(x+2)-log3(x+1)=1", Eq(x + 2, 3*(x + 1)), P(x + 2, x + 1), FiniteSet(-Rational(1, 2)))
ineq_t(Ge(t**2 + t - 2, 0), 3, Union(Interval.Lopen(0, Rational(1, 9)), Interval(3, oo)), "V U12 FMV/7 log3^2x+log3x-2>=0")
chk("V U5 log(x+1)=log(3x-5)",    Eq(x + 1, 3*x - 5), P(x + 1, 3*x - 5), FiniteSet(3))
chk("V U6 log2(x+3)>3",           Gt(x + 3, 8), P(x + 3), Interval.open(5, oo))
chk("V U7 log1/3(x-1)>=-2",       Le(x - 1, 9), P(x - 1), Interval.Lopen(1, 10))

# ---------- pH и радиоуглерод (числа из текста)
assert round(5730 * math.log10(0.53) / math.log10(0.5)) in range(5200, 5300)
assert round(10**0.1, 2) == 1.26

bad = [c for c in checks if not c[1]]
for name, ok, got, exp in checks:
    print(("OK  " if ok else "ERR ") + name + ("" if ok else f"   получено {got}, ожидалось {exp}"))
print(f"\n{len(checks) - len(bad)} из {len(checks)} проверок прошли")
raise SystemExit(1 if bad else 0)
