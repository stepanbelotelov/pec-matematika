#!/usr/bin/env python3
"""Проверка всех ответов темы 16 «Komplexní čísla»: лекции и ДЗ, ČVUT и VŠE. Запуск: python3 check_16.py (нужен sympy).
Все вычисления точные (sympy, I — мнимая единица)."""
from sympy import (exp, I, symbols, sqrt, Rational as R, simplify, expand, conjugate, Abs, re, im, solve, Poly,
                   cbrt, nsimplify, solveset, S, Eq, Interval, root)

x, y, a, b = symbols('x y a b', real=True)
z = symbols('z')
ok = bad = 0

def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1; print("FAIL", name, info)

def val(name, got, want):
    d = simplify(expand(got - want)); chk(name, d == 0, f"got {simplify(expand(got))} want {want}")

def roots(name, poly, want):
    got = set(simplify(r) for r in solve(poly, z)); want = set(simplify(w) for w in want)
    chk(name, got == want, f"got {got} want {want}")

# ===================== LEKCE 16 ČVUT =====================
# Na úvod: Bombelli x^3 = 15x + 4
val("L NU (2+i)^3", (2 + I)**3, 2 + 11*I); val("L NU (2-i)^3", (2 - I)**3, 2 - 11*I)
val("L NU sqrt(-121)", sqrt(-121), 11*I); val("L NU 4 je kořen", 4**3 - 15*4 - 4, 0)
# Opakování 15
from sympy import sin, cos, tan, pi
xx = symbols('xx', real=True)
chk("L O b", solveset(cos(2*xx) - 1, xx, Interval.Ropen(0, 2*pi)) == solveset(Eq(xx*(xx - pi), 0), xx))
chk("L O c", len(solveset(tan(xx) - 3, xx, Interval.open(0, 2*pi))) == 2)
# Vzorce K1–K10 (obecně)
a1, b1, a2, b2 = symbols('a1 b1 a2 b2', real=True)
z1, z2 = a1 + b1*I, a2 + b2*I
val("K2 součin", z1*z2, (a1*a2 - b1*b2) + (a1*b2 + b1*a2)*I)
chk("K3 mocniny i", [I**n for n in range(8)] == [1, I, -1, -I, 1, I, -1, -I])
val("K4 z·z̄", z1*conjugate(z1), a1**2 + b1**2)
val("K5 dělení", z1/z2 - z1*conjugate(z2)/(a2**2 + b2**2), 0)
val("K6 sdružení součinu", conjugate(z1*z2), conjugate(z1)*conjugate(z2))
val("K8 |z1 z2|^2", Abs(z1*z2)**2, Abs(z1)**2*Abs(z2)**2)
p, q, c = symbols('p q c', real=True)
# K9: kořeny ax^2+bx+c s D<0;  K10: Vieta
A, B, C = 1, 4, 13
roots("L P5", z**2 + 4*z + 13, [-2 + 3*I, -2 - 3*I])
val("L P5 Vieta součet", (-2 + 3*I) + (-2 - 3*I), -4); val("L P5 Vieta součin", (-2 + 3*I)*(-2 - 3*I), 13)
# Příklady a Teď ty
val("L P1a", (3 + 2*I) + (1 - 4*I), 4 - 2*I); val("L P1b", (2 - 3*I)*(1 + 2*I), 8 + I); val("L P1c", (1 + I)**2, 2*I)
val("L TT1a", (4 - I) - (2 + 3*I), 2 - 4*I); val("L TT1b", (1 + 2*I)*(3 - I), 5 + 5*I)
val("L TT1c", (2 - I)**2, 3 - 4*I); val("L TT1d", I*(3 + 4*I), -4 + 3*I)
val("L P2a", I**27, -I); val("L P2b", I + I**2 + I**3 + I**4, 0)
val("L TT2a", I**50, -1); val("L TT2b", I**101, I); val("L TT2c", I**7 + I**8, 1 - I)
val("L P3", (3 + 4*I)/(1 + 2*I), (11 - 2*I)/5)
val("L TT3a", 1/I, -I); val("L TT3b", (2 + I)/(1 - I), (1 + 3*I)/2); val("L TT3c", 5/(3 - 4*I), (3 + 4*I)/5)
val("L P4a", Abs(3 - 4*I), 5); val("L P4b", Abs((1 + I)*(2 - I)), sqrt(10))
val("L TT4a", Abs(5 + 12*I), 13); val("L TT4b", Abs((3 + 4*I)/(1 - I)), 5/sqrt(2))
roots("L TT5a", z**2 + 9, [3*I, -3*I]); roots("L TT5b", z**2 - 2*z + 2, [1 + I, 1 - I])
val("L TT5c", expand((z - (2 - I))*(z - (2 + I))), z**2 - 4*z + 5)
s = solve([x - y - 3, x + y - 1], [x, y]); chk("L P6a", s == {x: 2, y: -1}); val("L P6a dosazení", (2 - I)*(1 + I), 3 + I)
s = solve([3*a - 6, -b + 1], [a, b]); chk("L P6b", s == {a: 2, b: 1}); val("L P6b dosazení", (2 + I) + 2*conjugate(2 + I), 6 - I)
val("L TT6a", 2*(3 + 2*I) - conjugate(3 + 2*I), 3 + 6*I)
roots("L TT6b", z**2 + 4, [2*I, -2*I]); roots("L TT6c", z**2 - 2*I, [1 + I, -1 - I])
# Pauza: impedance R = 3, X = 4 → |Z| = 5
val("L pauza", Abs(3 + 4*I), 5)
# Najdi chybu
val("L NCh Petr", (2 + 3*I)**2, -5 + 12*I); val("L NCh Jana", 1/(1 + I), (1 - I)/2)
val("L NCh Marek", Abs(3 + 4*I), 5); val("L NCh Lukáš", (2*I)*(3*I), -6)
# Úlohy 1–16
val("L U1 A", (2 - I) + (3 + 4*I), 5 + 3*I)
val("L U2 C", (1 + 3*I)*(2 - I), 5 + 5*I)
val("L U3 B", (1 - I)**2, -2*I)
val("L U4 D", I**2025, I)
val("L U5 E", sum(I**k for k in range(1, 9)), 0)
val("L U6 C", conjugate(-3 + 2*I), -3 - 2*I)
val("L U7 B", (2 + I)*(2 - I), 5)
val("L U8 A", (1 + 2*I)/(1 - I), (-1 + 3*I)/2)
val("L U9 E", 1/(2*I), -I/2)
val("L U10 C", Abs(-5 + 12*I), 13)
val("L U11 B", Abs((2 + I)**2), 5)
roots("L U12 B", z**2 + 2*z + 5, [-1 + 2*I, -1 - 2*I])
val("L U13 C", conjugate(3 - 2*I), 3 + 2*I)
val("L U14 D", (3 + 2*I)*(3 - 2*I), 13); roots("L U14 kořeny", z**2 - 6*z + 13, [3 + 2*I, 3 - 2*I])
val("L U15 A", ((6 + 4*I)/2), 3 + 2*I); val("L U15 z+z̄", (3 + 2*I) + conjugate(3 + 2*I), 6)
roots("L U16 D", z**2 - (-8 + 6*I), [1 + 3*I, -1 - 3*I])
# Úlohy 17–20 (reálné)
val("L U17 FEL (b)", (1 + I)/(1 + 2*I), R(3, 5) - R(1, 5)*I)
val("L U18 FJFI v1/12 (c)", (1 - 2*I)**2 - (1 + 2*I)**2, -8*I)
val("L U19 MÚVS (d)", re(expand((2 - I)**5)), -38)
roots("L U20 FS CZ-1/10", z**2 - 2*z + 10, [1 - 3*I, 1 + 3*I])

# Výhled ČVUT: e^{iπ}+1=0, w_n = (1+iπ/n)^n (tabulka, obrázek, klíč)
import cmath, math
chk("L EU e^{iπ}+1=0", simplify(exp(I*pi) + 1) == 0)
chk("L EU e^{2πi}=1, e^{iπ/2}=i", simplify(exp(2*pi*I)) == 1 and simplify(exp(I*pi/2)) == I)
def wn(n): return (1 + 1j*math.pi/n)**n
tab = {1: (1, 3.14), 2: (-1.47, 3.14), 4: (-2.32, 1.20), 10: (-1.59, 0.16)}
for n, (r_, i_) in tab.items():
    w = wn(n); chk(f"L EU w_{n}", round(w.real, 2) == r_ and round(w.imag, 2) == i_, f"{w}")
w = wn(100); chk("L EU w_100", round(w.real, 3) == -1.051 and round(w.imag, 3) == 0.001, f"{w}")
w = wn(1000); chk("L EU w_1000", round(w.real, 3) == -1.005 and round(w.imag, 5) == 0.00001, f"{w}")
val("L EU klíč 1) w_2", expand((1 + I*pi/2)**2), 1 - pi**2/4 + I*pi)
val("L EU klíč 2) |w_2|", Abs((1 + I*pi/2)**2), 1 + pi**2/4)
chk("L EU |w_n| = (1+π²/n²)^(n/2) → 1", all(abs(abs(wn(n)) - (1 + math.pi**2/n**2)**(n/2)) < 1e-9 for n in (1, 4, 40))
      and abs(abs(wn(10**6)) - 1) < 1e-5)
chk("L EU n·arctg(π/n) → π", abs(10**6*math.atan(math.pi/10**6) - math.pi) < 1e-9 and abs(cmath.phase(wn(10**6)) - math.pi) < 1e-5)
# souřadnice bodů v obrázku (n = 4, 10, 40)
import re as _re
tex = open(__file__.replace("check_16.py", "Lekce_16_Komplexni_cisla_CVUT.tex"), encoding="utf-8").read()
for n, col in ((4, "pecamber"), (10, "pecblue"), (40, "pecteal")):
    line = [l for l in tex.split("\n") if l.startswith(f"\\draw[{col},") and "(1.000,0.000)" in l][0]
    pts = [complex(float(u), float(v)) for u, v in _re.findall(r"\((-?[\d.]+),(-?[\d.]+)\)", line)]
    want = [(1 + 1j*math.pi/n)**k for k in range(n + 1)]
    chk(f"L EU obrázek n={n}", len(pts) == n + 1 and all(abs(p_ - q_) < 8e-4 for p_, q_ in zip(pts, want)))

# ===================== LEKCE 16 VŠE =====================
roots("LV NU Cardano", z**2 - 10*z + 40, [5 + sqrt(15)*I, 5 - sqrt(15)*I])
val("LV U1 A", (3 + I) - (1 - 2*I), 2 + 3*I)
val("LV U2 C", (2 + I)*(3 - I), 7 + I)
val("LV U3 D", I**10, -1)
val("LV U4 E (2i)", (1 + I)**2, 2*I)
val("LV U5 B", conjugate(4 - 3*I), 4 + 3*I)
val("LV U6 A", (3 - 4*I)*(3 + 4*I), 25)
val("LV U7 C", 2/(1 + I), 1 - I)
val("LV U8 D", Abs(6 - 8*I), 10)
roots("LV U9 B", z**2 + 16, [4*I, -4*I])
roots("LV U10 E (2±i)", z**2 - 4*z + 5, [2 + I, 2 - I])
x1 = 4*I/(1 - I); val("LV U11 ČZU (d)", conjugate(x1), -2 - 2*I)
val("LV U12 FSI z5-11 (e)", Abs(3 - 4*I), 5)

# LEKCE 16 — doplňkové kontroly (opakování, objevné úlohy, VŠE příklady a Teď ty)
chk("L O a", solveset(2*sin(xx) - 1, xx, Interval.Ropen(0, 2*pi)) == solveset(Eq((xx - pi/6)*(xx - 5*pi/6), 0), xx))
chk("L O d", (0**2 - 4*1*4 == -16) and ((-2)**2 - 4*5 == -16))
val("L OA", (2 - 3*I)*(1 + 2*I), 8 + I); val("L OB1", (3 + 4*I)*(3 - 4*I), 25); val("L OB2", (2 - 5*I)*(2 + 5*I), 29)
roots("L OC", (z + 2)**2 + 9, [-2 + 3*I, -2 - 3*I])
val("L Bombelli součet", (2 + I) + (2 - I), 4)
val("L U16 (1+3i)^2", (1 + 3*I)**2, -8 + 6*I)
val("LV NU součet", (5 + sqrt(15)*I) + (5 - sqrt(15)*I), 10)
chk("LV O a", solveset(cos(xx), xx, Interval.Ropen(0, 2*pi)) == solveset(Eq((xx - pi/2)*(xx - 3*pi/2), 0), xx))
chk("LV O b", len(solveset(sin(xx) - R(3, 10), xx, Interval.open(0, 2*pi))) == 2)
val("LV O d", expand((2 - 3*x)**2), 4 - 12*x + 9*x**2)
val("LV OA", (3 - 2*I)*(1 + I), 5 + I); val("LV OA2", (2 + 3*I) + (4 - 5*I), 6 - 2*I)
val("LV P1c", (1 + 2*I)**2, -3 + 4*I)
val("LV TT1a", (5 + 2*I) - (1 - 3*I), 4 + 5*I); val("LV TT1b", (2 + I)*(1 - 3*I), 5 - 5*I); val("LV TT1c", (3 + I)**2, 8 + 6*I)
val("LV P2a", I**23, -I); val("LV P2b", I**100, 1); val("LV TT2a", I**30, -1); val("LV TT2b", I**13, I)
val("LV P3", (2 + 3*I)/(1 - I), (-1 + 5*I)/2)
val("LV TT3a", 1/I, -I); val("LV TT3b", (3 + I)/(1 + I), 2 - I); val("LV TT3c", 10/(1 - 3*I), 1 + 3*I)
val("LV P4a", Abs(-3 + 4*I), 5); val("LV P4b", Abs(2 + I), sqrt(5)); val("LV TT4a", Abs(8 - 6*I), 10); val("LV TT4b", Abs(1 - I), sqrt(2))
roots("LV P5", z**2 - 6*z + 10, [3 + I, 3 - I]); roots("LV TT5a", z**2 + 25, [5*I, -5*I]); roots("LV TT5b", z**2 + 2*z + 2, [-1 + I, -1 - I])
chk("LV pauza", 230 / 5 == 46)

# ===================== DÚ 16 ČVUT =====================
val("DC A1 A", (4 - 3*I) + (-1 + 5*I), 3 + 2*I)
val("DC A2 C", (2 + 5*I) - (3 - I), -1 + 6*I)
val("DC A3 D", (3 - 2*I)*(1 + 4*I), 11 + 10*I)
val("DC A4 B", I*(2 - I), 1 + 2*I)
val("DC A5 C", (2 + I)**2, 3 + 4*I)
val("DC A6 D", I**43, -I)
val("DC A7 A", I**4 + I**5 + I**6, I)
val("DC A8 C", (5 - 2*I)*conjugate(5 - 2*I), 29)
val("DC A9 A", (4 + 2*I)/(1 + I), 3 - I)
val("DC A10 B", I/(1 - I), (-1 + I)/2)
val("DC A11 C", Abs(sqrt(3) + I), 2)
val("DC A12 E", Abs((1 + I)/(1 - I)), 1)
roots("DC A13 B", z**2 - 6*z + 10, [3 + I, 3 - I])
val("DC A14 E", (-1 + 4*I) + (-1 - 4*I), -2)
chk("DC A15 B", solveset(cos(xx) - R(1, 2), xx, Interval(-4*pi, 4*pi)) ==
    S(set().union(*[{pi/3 + 2*k*pi, -pi/3 + 2*k*pi} for k in range(-3, 4)])).intersect(Interval(-4*pi, 4*pi)))
roots("DC A14 kořeny", z**2 + 2*z + 17, [-1 + 4*I, -1 - 4*I])
chk("DC A16 D", len(solveset(sin(2*xx), xx, Interval.Ropen(0, 2*pi))) == 4)
val("DC B1 A", 5/(2 - I), 2 + I); val("DC B1 x+y", 2 + 1, 3)
val("DC B2 B", (2 + 2*I) + 3*conjugate(2 + 2*I), 8 - 4*I)
roots("DC B3 C", z**2 - (3 + 4*I), [2 + I, -2 - I])
val("DC B4 D", re(expand((1 + I)**8)), 16)
s = solve(Eq((a - 1)**2 + b**2, a**2 + (b + 1)**2), b); chk("DC B5 C", s == [-a], f"{s}")
roots("DC B6 D", z**4 - 1, [1, -1, I, -I])
val("DC C1", (2 + I) + (2 - I), 4); val("DC C1 (2+i)^3", (2 + I)**3, 2 + 11*I)
val("DC C1 rozklad", expand((x - 4)*(x**2 + 4*x + 1)), x**3 - 15*x - 4)
val("DC D6 čitatel", expand((11 - 7*I)*(1 + 2*I)), 25 + 15*I)
val("DC C4", (3 + 4*I) + (1 - I), 4 + 3*I); val("DC C4 |Z|", Abs(4 + 3*I), 5)
val("DC D1 FJFI v2/12 (a)", (3 + 2*I)**2, 5 + 12*I)
val("DC D2 FEKT v1/15 (e)", (3 + 2*I)*(1 - 4*I), 11 - 10*I)
val("DC D3 FSI z1-11 (c)", (1 - I)/(1 + I), -I)
val("DC D4 FSI z7-11 (c)", I**2014, -1)
chk("DC D5 FSI z3-04 (d)", 5**2 - 4*3*20 < 0)
val("DC D6 FS CZ-3/9", (11 - 7*I)/(1 - 2*I), 5 + 3*I)
roots("DC D7 FS CZ-5/10", z**2 + 6*z + 10, [-3 - I, -3 + I])

# ===================== DÚ 16 VŠE =====================
val("DV A1 A", (5 - 2*I) + (-3 + 6*I), 2 + 4*I)
val("DV A2 B", (1 - I)*(1 + 2*I), 3 + I)
val("DV A3 C", I**7, -I)
val("DV A4 D", conjugate(-2 - 5*I), -2 + 5*I)
val("DV A5 E (17)", (4 + I)*(4 - I), 17)
val("DV A6 A", re(expand((2 - 3*I)**2)), -5)
val("DV A7 B", 1/I, -I)
val("DV A8 C", (3 + I)/(1 - I), 1 + 2*I)
val("DV A9 D", Abs(8 + 6*I), 10)
val("DV A10 E (2)", Abs(2*I), 2)
roots("DV A11 B", z**2 + 25, [5*I, -5*I])
roots("DV A12 A", z**2 + 2*z + 2, [-1 + I, -1 - I])
val("DV A13 B", conjugate(4 + I), 4 - I)
val("DV A14 C", (1 + 3*I)*(1 - 3*I), 10); roots("DV A14 kořeny", z**2 - 2*z + 10, [1 + 3*I, 1 - 3*I])
chk("DV A15 C", len(solveset(cos(xx) + R(1, 5), xx, Interval.open(0, 2*pi))) == 2)
chk("DV A16 D", solveset(sin(xx) + 1, xx, Interval.Ropen(0, 2*pi)) == solveset(Eq(xx, 3*pi/2), xx))
val("DV B1 B", 4/(1 - I), 2 + 2*I)
val("DV B2 C", (-1 + 2*I) - 2*conjugate(-1 + 2*I), 1 + 6*I)
val("DV B3 D", sum(I**k for k in range(1, 11)), -1 + I)
val("DV B4 C", Abs((3 + 4*I)*(1 - I)), 5*sqrt(2))
val("DV B5 B", expand((z - (1 + 2*I))*(z - (1 - 2*I))), z**2 - 2*z + 5)
chk("DV B6 A", solveset(p**2 - 36 < 0, p, S.Reals) == Interval.open(-6, 6))
val("DV C1", (5 + sqrt(15)*I) + (5 - sqrt(15)*I), 10); val("DV C1 součin", (5 + sqrt(15)*I)*(5 - sqrt(15)*I), 40)
val("DV C3", I**1000 + I**1001, 1 + I); val("DV C3b", I**2026, -1)
roots("DV C1b", z**2 - 6*z + 13, [3 + 2*I, 3 - 2*I]); roots("DV C4", z**2 - 4*z + 5, [2 + I, 2 - I])
val("DV B4 součin", expand((3 + 4*I)*(1 - I)), 7 + I); val("DV D5 (1+i)^6", expand((1 + I)**6), -8*I)
val("DV A6 celé", expand((2 - 3*I)**2), -5 - 12*I)
val("DV D1 FSI z9-11 (a)", I + I**3 + I**5 + I**7 + I**9, I)
val("DV D2 FSI z8-11 (c)", conjugate(3 - 4*I), 3 + 4*I)
val("DV D3 b", (1 + I)**4, -4)
val("DV D4 b", re(expand((2 + I)/(2 - I))), R(3, 5))
val("DV D5 c", Abs((1 + I)**6), 8)
roots("DV D6 c", z**2 - 4*z + 13, [2 + 3*I, 2 - 3*I])
val("DV D7 a", (1 - I)**2 + 2*conjugate(1 - I), 2)
roots("DV D8 c", z**2 + 9, [3*I, -3*I])

print(f"{ok} из {ok + bad} проверок прошли")
