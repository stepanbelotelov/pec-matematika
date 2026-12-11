#!/usr/bin/env python3
"""Проверка заготовки «e^{iπ}+1=0» для лекции 17 (Euler_vyhled_CVUT.tex). Запуск: python3 check_euler.py (нужен sympy)."""
import os
from sympy import exp, I, pi, simplify, expand, Abs
ok = bad = 0
def chk(name, cond, info=""):
    global ok, bad
    if cond: ok += 1
    else: bad += 1; print("FAIL", name, info)
def val(name, got, want):
    chk(name, simplify(expand(got - want)) == 0, f"got {simplify(expand(got))} want {want}")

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
tex = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Euler_vyhled_CVUT.tex"), encoding="utf-8").read()
for n, col in ((4, "pecamber"), (10, "pecblue"), (40, "pecteal")):
    line = [l for l in tex.split("\n") if l.startswith(f"\\draw[{col},") and "(1.000,0.000)" in l][0]
    pts = [complex(float(u), float(v)) for u, v in _re.findall(r"\((-?[\d.]+),(-?[\d.]+)\)", line)]
    want = [(1 + 1j*math.pi/n)**k for k in range(n + 1)]
    chk(f"L EU obrázek n={n}", len(pts) == n + 1 and all(abs(p_ - q_) < 8e-4 for p_, q_ in zip(pts, want)))

print(f"{ok} из {ok + bad} проверок прошли")
