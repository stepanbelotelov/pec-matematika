#!/usr/bin/env python3
"""Проверка всех ответов темы 15 «Goniometrické rovnice a nerovnice»: лекции и ДЗ, ČVUT и VŠE.
Запуск: python3 check_15.py  (нужен sympy).

Как проверяется:
  * общее решение «x = α + 2kπ …» — сравнивается с множеством всех корней уравнения на окне ⟨−4π; 4π⟩
    (sympy.solveset на ограниченном промежутке находит все корни);
  * «сколько решений / какие решения на промежутке» — solveset на этом промежутке;
  * неравенства — сравнение с заявленным промежутком в 2000 точках + точная проверка концов."""
import math
from sympy import (atan, expand, symbols, sin, cos, tan, cot, pi, sqrt, Rational as R, S, Interval, FiniteSet, Union,
                   solveset, Eq, simplify, nsimplify, Abs)

x = symbols('x', real=True)
ok = bad = 0

def chk(name, cond, info=""):
    global ok, bad
    if cond:
        ok += 1
    else:
        bad += 1; print("FAIL", name, info)

W = Interval(-4*pi, 4*pi)

def fam(families, lo=-4*pi, hi=4*pi):
    """точки семейств [(α, период)] на ⟨lo; hi⟩"""
    pts = set()
    for a0, p in families:
        k = math.floor(float((lo - a0) / p)) - 1
        while True:
            v = simplify(a0 + k*p)
            if float(v) > float(hi) + 1e-12: break
            if float(v) >= float(lo) - 1e-12: pts.add(v)
            k += 1
    return FiniteSet(*pts)

def general(name, eq, families):
    got = solveset(eq, x, W); want = fam(families)
    chk(name, got == want, f"\n   got  {sorted(got, key=float)[:8]}\n   want {sorted(want, key=float)[:8]}")

def on(name, eq, dom, want):
    got = solveset(eq, x, dom); chk(name, got == FiniteSet(*want), f"got {got} want {want}")
    nr = numroots(eq, dom); chk(name + " (численно)", len(nr) == len(want) and all(abs(u - float(v)) < 1e-6 for u, v in zip(nr, sorted(want, key=float))), f"num {nr}")

def count(name, eq, dom, n):
    got = solveset(eq, x, dom); chk(name, got.is_FiniteSet and len(got) == n, f"got {got}")
    nr = numroots(eq, dom); chk(name + " (численно)", len(nr) == n, f"num {nr}")

def total(name, eq, dom, s):
    got = solveset(eq, x, dom); chk(name, got.is_FiniteSet and simplify(sum(got) - s) == 0, f"got {got}")
    nr = numroots(eq, dom); chk(name + " (численно)", abs(sum(nr) - float(s)) < 1e-6, f"num {nr}")

def ineq(name, f, rel, dom, want, n=2000):
    """f rel 0 на dom ровно на множестве want"""
    a, b = float(dom.start), float(dom.end); wrong = []
    test = {"<": lambda v: v < 0, "<=": lambda v: v <= 0, ">": lambda v: v > 0, ">=": lambda v: v >= 0}[rel]
    for i in range(n + 1):
        v = a + (b - a) * i / n
        if dom.contains(v) != True: continue
        try:
            fv = float(f.subs(x, v))
        except (TypeError, ZeroDivisionError):
            continue
        if not math.isfinite(fv) or abs(fv) < 1e-9: continue
        if test(fv) != (want.contains(v) == True): wrong.append(round(v, 3))
    for e in want.boundary:
        if dom.contains(e) == True:
            fe = f.subs(x, e)
            try:
                fv = float(fe)
            except TypeError:
                continue
            if abs(fv) < 1e-12 and (want.contains(e) == True) != (rel in ("<=", ">=")): wrong.append(float(e))
    chk(name, not wrong, f"wrong at {wrong[:6]}")


from sympy import lambdify
import mpmath

def numroots(eq, dom, n=40000):
    """численно: все корни eq на dom (сетка + минимумы |f| + уточнение), без sympy.solveset"""
    f = lambdify(x, eq, modules=["mpmath"])
    a, b = float(dom.start), float(dom.end)
    lo_ok = (lambda r: r > a + 1e-9) if dom.left_open else (lambda r: r >= a - 1e-12)
    hi_ok = (lambda r: r < b - 1e-9) if dom.right_open else (lambda r: r <= b + 1e-12)
    inside = lambda r: lo_ok(r) and hi_ok(r)
    xs = [a + (b - a) * i / n for i in range(n + 1)]
    def F(v):
        try:
            r = complex(f(v))
            return abs(r.real) if abs(r.imag) < 1e-12 else None
        except (ZeroDivisionError, ValueError, OverflowError, TypeError):
            return None
    vals = [F(v) for v in xs]
    roots = []
    for i in range(1, n):
        v0, v1, v2 = vals[i - 1], vals[i], vals[i + 1]
        if None in (v0, v1, v2): continue
        if v1 <= v0 and v1 <= v2 and v1 < 1e-3:
            r = mpmath.findroot(lambda t: f(t), xs[i], tol=1e-25) if v1 > 0 else mpmath.mpf(xs[i])
            try:
                r = float(r.real) if hasattr(r, "real") else float(r)
            except Exception:
                r = xs[i]
            if abs(float(abs(complex(f(r))))) < 1e-9 and inside(r) and not any(abs(r - q) < 1e-6 for q in roots):
                roots.append(r)
    # konce intervalu
    for e in (a, b):
        if inside(e):
            fe = F(e)
            if fe is not None and fe < 1e-12 and not any(abs(e - q) < 1e-6 for q in roots): roots.append(e)
    return sorted(roots)

I = Interval; Io = Interval.open; Iro = Interval.Ropen; Ilo = Interval.Lopen
Z2 = Iro(0, 2*pi)

# ===================== LEKCE 15 ČVUT =====================
# Na úvod: den dlouhý přesně 12 h: 12,2 + 4,1 sin(2π(t−80)/365) = 12
th = math.asin(-0.2 / 4.1)
chk("L NU", round(80 + 365*th/(2*math.pi)) == 77 and round(80 + 365*(math.pi - th)/(2*math.pi)) == 265)
# Opakování 14
chk("L O", [sin(7*pi/6), cos(-2*pi/3), tan(5*pi/4)] == [-R(1, 2), -R(1, 2), 1] and simplify(2*R(1, 3)**2 - 1 + R(7, 9)) == 0)
# Řešené příklady
general("L P1a", sin(x) + sqrt(3)/2, [(-pi/3, 2*pi), (4*pi/3, 2*pi)])
general("L P1b", 2*cos(x) + sqrt(2), [(3*pi/4, 2*pi), (-3*pi/4, 2*pi)])
general("L P1c", tan(x) + 1, [(-pi/4, pi)])
chk("L P1d", solveset(sin(x) - R(3, 2), x, W) == S.EmptySet)
general("L P2a", sin(2*x) - R(1, 2), [(pi/12, pi), (5*pi/12, pi)])
general("L P2b", cos(x - pi/3), [(5*pi/6, pi)])
count("L P3 (4cos^2 x = 3)", 4*cos(x)**2 - 3, I(0, 2*pi), 4)
general("L P4", 2*sin(x)**2 - 3*sin(x) + 1, [(pi/2, 2*pi), (pi/6, 2*pi), (5*pi/6, 2*pi)])
general("L P5a", sin(2*x) - sin(x), [(0, pi), (pi/3, 2*pi), (-pi/3, 2*pi)])
general("L P5b", cos(2*x) + cos(x), [(pi/3, 2*pi), (-pi/3, 2*pi), (pi, 2*pi)])
general("L P5c", 2*cos(x)**2 + 3*sin(x) - 3, [(pi/2, 2*pi), (pi/6, 2*pi), (5*pi/6, 2*pi)])
general("L P6", sin(x) - sqrt(3)*cos(x), [(pi/3, pi)])
ineq("L P7a", sin(x) - R(1, 2), ">", Z2, Io(pi/6, 5*pi/6))
ineq("L P7b", cos(x) + R(1, 2), "<=", Z2, I(2*pi/3, 4*pi/3))
ineq("L P7c", tan(x) - 1, ">=", Io(-pi/2, pi/2), Iro(pi/4, pi/2))
# Teď ty
general("L TT1a", sin(x) - R(1, 2), [(pi/6, 2*pi), (5*pi/6, 2*pi)])
general("L TT1b", cos(x) - R(1, 2), [(pi/3, 2*pi), (-pi/3, 2*pi)])
general("L TT1c", sqrt(3)*tan(x) - 1, [(pi/6, pi)])
general("L TT1d", cos(x) + 1, [(pi, 2*pi)])
chk("L TT1e", solveset(2*sin(x) - 3, x, W) == S.EmptySet)
general("L TT2a", cos(2*x) + R(1, 2), [(pi/3, pi), (-pi/3, pi)])
general("L TT2b", tan(x/2) - 1, [(pi/2, 2*pi)])
general("L TT2c", sin(x + pi/6) - 1, [(pi/3, 2*pi)])
general("L TT3a", 2*cos(x)**2 - cos(x) - 1, [(0, 2*pi), (2*pi/3, 2*pi), (-2*pi/3, 2*pi)])
general("L TT3b", sin(2*x) - cos(x), [(pi/2, pi), (pi/6, 2*pi), (5*pi/6, 2*pi)])
general("L TT3c", sin(x) + cos(x), [(-pi/4, pi)])
general("L TT3d", cos(2*x) - 3*sin(x) + 1, [(pi/6, 2*pi), (5*pi/6, 2*pi)])
ineq("L TT4a", sin(x), "<", Iro(0, 2*pi), Io(pi, 2*pi))
ineq("L TT4b", cos(x) - sqrt(2)/2, ">", Io(-pi, pi), Io(-pi/4, pi/4))
ineq("L TT4c", 2*sin(x) + 1, ">=", Iro(-pi/2, 3*pi/2), I(-pi/6, 7*pi/6))
# Pauza: ručičky na sobě — 22× za den
chk("L pauza", math.floor(24*60 / (360 / 5.5)) == 22 or round(24*60 / (360 / 5.5)) == 22)
# Najdi chybu
general("L NCh Marek", sin(2*x) - R(1, 2), [(pi/12, pi), (5*pi/12, pi)])
# Úlohy 1–16
on("L U1 A", cos(x) + R(1, 2), Z2, [2*pi/3, 4*pi/3])
general("L U2 C", sin(x) + 1, [(3*pi/2, 2*pi)])
general("L U3 A", tan(x) + sqrt(3), [(-pi/3, pi)])
count("L U4 D", sin(x) - R(7, 10), Iro(0, 4*pi), 4)
chk("L U5 C", solveset(2*sin(x) - 3, x, W) == S.EmptySet)
on("L U6 B", cos(2*x) - 1, Z2, [0, pi])
general("L U7 E", sin(x - pi/4), [(pi/4, pi)])
count("L U8 D", (2*cos(x) - 1)*(cos(x) + 1), Z2, 3); chk("L U8 rozklad", simplify(expand((2*cos(x) - 1)*(cos(x) + 1)) - (2*cos(x)**2 + cos(x) - 1)) == 0)   # sympy v nerozloženém tvaru ztrácí x = π
total("L U9 B", sin(2*x) - cos(x), I(0, pi), 3*pi/2)
general("L U10 C", sin(x) + sqrt(3)*cos(x), [(2*pi/3, pi)])
general("L U11 B", sin(x)**2 - cos(x)**2, [(pi/4, pi/2)])
ineq("L U12 A", sin(x) - sqrt(2)/2, ">=", Z2, I(pi/4, 3*pi/4))
ineq("L U13 E", cos(x), "<", Z2, Io(pi/2, 3*pi/2))
ineq("L U14 A", tan(x) - 1, ">", Io(-pi/2, pi/2), Io(pi/4, pi/2))
count("L U15 D", cos(2*x) + 3*cos(x) + 2, Z2, 3)
count("L U16 B", sin(x) + cos(x) - 1, Z2, 2)
# Úlohy 17–20 (reálné)
count("L U17 FEL (d: tři)", sin(x) - cos(x) + 1, I(0, 2*pi), 3)
on("L U18 FEKT (b)", 4*sin(x)**2 - 1, I(0, 2*pi), [pi/6, 5*pi/6, 7*pi/6, 11*pi/6])
general("L U19 FJFI (b)", sin(x) - cos(2*x), [(pi/6, 2*pi), (5*pi/6, 2*pi), (3*pi/2, 2*pi)])
on("L U20 FS CZ-1", sin(2*x) - 2*cos(x), I(0, 2*pi), [pi/2, 3*pi/2])

# ===================== LEKCE 15 VŠE =====================
T = lambda m: 50 + 20*sin(pi*(m - 4)/6)
chk("LV NU (květen, září)", [m for m in range(1, 13) if T(m) == 60] == [5, 9])
on("LV P1", cos(x) - R(1, 2), Z2, [pi/3, 5*pi/3])
count("LV P2", sin(x) - R(1, 3), Io(0, 3*pi), 4)
on("LV P3", 2*sin(x)**2 - sin(x), Z2, [0, pi, pi/6, 5*pi/6])
ineq("LV P4", cos(x) - R(1, 2), "<", Z2, Io(pi/3, 5*pi/3))
on("LV U1 B", cos(x) - R(1, 2), Z2, [pi/3, 5*pi/3])
count("LV U2 C", sin(x) + R(2, 5), Io(0, 2*pi), 2)
count("LV U3 D", cos(x) - R(1, 3), Io(0, 3*pi), 3)
chk("LV U4 A", solveset(sin(x) - 2, x, W) == S.EmptySet)
total("LV U5 E (3π/2)", tan(x) - 1, Io(0, 2*pi), 3*pi/2)
count("LV U6 C", 2*sin(x)**2 - sin(x), Z2, 4)
count("LV U7 B", cos(x)**2 - R(1, 4), I(0, pi), 2)
ineq("LV U8 A", sin(x), ">=", Z2, I(0, pi))
ineq("LV U9 C", cos(x) - R(1, 2), ">", Z2, Union(Iro(0, pi/3), Io(5*pi/3, 2*pi)))
chk("LV U10 D", [m for m in range(1, 13) if T(m) == 40] == [3, 11])
total("LV U11 FMV (b)", sin(x/2) + cos(x) - 1, Io(0, 2*pi), 2*pi)
general("LV U12 ČZU (c)", (1 - cos(x))*(2 - sin(x)), [(0, 2*pi)])


# LEKCE 15 VŠE — Teď ty a příklady
general("LV P1b", sin(x) + sqrt(2)/2, [(-pi/4, 2*pi), (5*pi/4, 2*pi)])
general("LV P1c", tan(x) - sqrt(3), [(pi/3, pi)])
on("LV TT1a", sin(x) - R(1, 2), Z2, [pi/6, 5*pi/6])
general("LV TT1b", cos(x) + 1, [(pi, 2*pi)])
on("LV TT1c", tan(x) + 1, Io(0, pi), [3*pi/4])
count("LV TT2a", cos(x) - R(2, 5), Io(0, 2*pi), 2)
count("LV TT2b", sin(x) + R(9, 10), Io(0, pi), 0)
chk("LV TT2c", [r for r in (atan(5), atan(5)+pi, atan(5)+2*pi) if 0 < r.evalf() < 2*pi.evalf()] == [atan(5), atan(5)+pi])
count("LV TT3a", cos(x)**2 - cos(x), Z2, 3)
on("LV TT3b", (2*sin(x) - 1)*(sin(x) + 1), Z2, [pi/6, 5*pi/6, 3*pi/2])
total("LV P4", 2*cos(x)**2 - 3*cos(x) + 1, Z2, 2*pi)
ineq("LV P5b", sin(x), ">=", Z2, I(0, pi))
ineq("LV TT4b", cos(x) - sqrt(2)/2, ">=", Z2, Union(I(0, pi/4), Iro(7*pi/4, 2*pi)))
count("LV NCh Marek", sin(x), Io(0, 2*pi), 1)

# ===================== DÚ 15 ČVUT =====================
on("DC A1 B", sin(x) - sqrt(3)/2, Z2, [pi/3, 2*pi/3])
general("DC A2 C", cos(x) + sqrt(2)/2, [(3*pi/4, 2*pi), (-3*pi/4, 2*pi)])
general("DC A3 D", tan(x) - sqrt(3)/3, [(pi/6, pi)])
general("DC A4 E", cos(x), [(pi/2, pi)])
count("DC A5 A", sin(3*x), I(0, pi), 4)
general("DC A6 B", cos(2*x) - sqrt(3)/2, [(pi/12, pi), (-pi/12, pi)])
general("DC A7 C", tan(x - pi/4) - 1, [(pi/2, pi)])
count("DC A8 D", 2*cos(x)**2 - 3*cos(x) + 1, Z2, 3)
total("DC A9 B", sin(x)**2 - sin(x), Z2, 3*pi/2)
count("DC A10 E", cos(2*x) - cos(x), Z2, 3)
on("DC A11 C", sin(x) - cos(x), Z2, [pi/4, 5*pi/4])
ineq("DC A12 B", sin(x) - R(1, 2), "<", Z2, Union(Iro(0, pi/6), Io(5*pi/6, 2*pi)))
ineq("DC A13 A", cos(x), ">=", Z2, Union(I(0, pi/2), Iro(3*pi/2, 2*pi)))
ineq("DC A14 D", tan(x) - sqrt(3), "<=", Io(-pi/2, pi/2), Ilo(-pi/2, pi/3))
from sympy.calculus.util import function_range
chk("DC A15 A", function_range(4 - 3*sin(2*x), x, I(0, 2*pi)) == I(1, 7))
chk("DC A16 C", cos(5*pi/3) == R(1, 2))
general("DC B1 B", sin(x) + cos(x) - sqrt(2), [(pi/4, 2*pi)])
general("DC B2 A", sin(x)**4 - cos(x)**4 - R(1, 2), [(pi/3, pi), (-pi/3, pi)])
count("DC B3 C", Abs(sin(x)) - R(1, 2), Z2, 4)
general("DC B4 D", tan(x) + cot(x) - 2, [(pi/4, pi)])
ineq("DC B5 B", 2*cos(x)**2 - cos(x) - 1, "<", Z2, Union(Io(0, 2*pi/3), Io(4*pi/3, 2*pi)))
a = symbols('a', real=True)
chk("DC B6 C", solveset(Abs(a**2 - 3) <= 1, a, S.Reals) == Union(I(-2, -sqrt(2)), I(sqrt(2), 2)))
chk("DC C1 (pravý úhel 44×)", round(24*60 / (180 / 5.5)) == 44)
chk("DC C4 (umocnění přidá kořeny)", solveset(sin(x)**2 - cos(x)**2, x, Z2) != solveset(sin(x) - cos(x), x, Z2))
on("DC D1 FSI z5-19 (b)", sin(2*x) - sin(x), I(0, pi/2), [0, pi/3])
chk("DC D2 FSI z2-08 (e)", float(pi/2) > 1)
count("DC D3 VŠCHT (a: 0)", 1 - cos(x)**2 - sin(x), Io(pi, 2*pi), 0)
general("DC D4 FJFI v1/8 (a)", sin(x)**2 + sin(2*x)**2 - 1, [(pi/2, pi), (pi/6, pi), (5*pi/6, pi)])
on("DC D5 FEKT v2/11 (b)", 2*cos(x)**2 - 1, I(0, 2*pi), [pi/4, 3*pi/4, 5*pi/4, 7*pi/4])
on("DC D6 FS CZ-3/7", sin(x)**2 - sin(2*x)/2, I(0, pi), [0, pi/4, pi])
on("DC D7 FS CZ-6/7", cos(x)**2 - cos(2*x), I(0, 2*pi), [0, pi, 2*pi])

# ===================== DÚ 15 VŠE =====================
on("DV A1 B", sin(x) - R(1, 2), Z2, [pi/6, 5*pi/6])
on("DV A2 A", cos(x) + 1, Z2, [pi])
on("DV A3 C", tan(x) + 1, Io(0, pi), [3*pi/4])
count("DV A4 D", cos(x) - R(9, 10), Io(0, 2*pi), 2)
count("DV A5 E (3)", sin(x), I(0, 2*pi), 3)
count("DV A6 A", sin(x) + R(1, 3), Io(-pi, pi), 2)
total("DV A7 B", sin(x) + R(1, 2), Z2, 3*pi)
chk("DV A8 A", solveset(cos(x) - R(6, 5), x, W) == S.EmptySet)
count("DV A9 C", 2*cos(x)**2 - cos(x), Z2, 4)
count("DV A10 E (2)", sin(x)**2 - 1, Z2, 2)
ineq("DV A11 C", sin(x), ">", Z2, Io(0, pi))
ineq("DV A12 D", cos(x), "<=", Z2, I(pi/2, 3*pi/2))
chk("DV A13 B", sum(1 for m in range(1, 13) if T(m) >= 50) == 7)
count("DV A14 C", sin(x) - 1, Io(0, 3*pi), 2)
chk("DV A15 D", sin(7*pi/6) == -R(1, 2))
chk("DV A16 A", function_range(2 - cos(x), x, I(0, 2*pi)) == I(1, 3))
count("DV B1 B", sin(x)*cos(x), Z2, 4)
count("DV B2 C", 2*sin(x)**2 + 3*cos(x) - 3, Io(0, 2*pi), 2)
total("DV B3 B", sin(x) - cos(x), Io(0, 2*pi), 3*pi/2)
ineq("DV B4 A", cos(x) + R(1, 2), ">", Z2, Union(Iro(0, 2*pi/3), Io(4*pi/3, 2*pi)))
chk("DV B5 D", sum(1 for m in range(1, 13) if 60 < T(m) < 70) == 2)
count("DV B6 E (3)", Abs(cos(x)) - 1, I(0, 2*pi), 3)
Tt = lambda m: 9 + 10*sin(pi*(m - 4)/6)
chk("DV C1", [m for m in range(1, 13) if Tt(m) == 14] == [5, 9])
chk("DV C2 (opačně 22×)", 24*60 / (360 / 5.5) == 22)
chk("DV B5 (červen, srpen)", [m for m in range(1, 13) if 60 < T(m) < 70] == [6, 8])
general("DV D1 ČZU 2017/08 (e)", tan(x) + 1, [(3*pi/4, pi)])      # 3^(1+tg x) = 1 ⇔ tg x = −1
count("DV D2 VŠCHT (a: 0)", 1 - cos(x)**2 - sin(x), Io(pi, 2*pi), 0)
count("DV D3 c", sin(x) - R(1, 4), Io(0, 3*pi), 4)
total("DV D4 b", cos(x) + sqrt(3)/2, Z2, 2*pi)
count("DV D5 b", 2*sin(x)**2 - sin(x) - 1, Io(0, pi), 1)
ineq("DV D6 a", sin(x) + sqrt(2)/2, "<=", Z2, I(5*pi/4, 7*pi/4))
count("DV D7 b", tan(x) - 2, Io(-pi/2, 3*pi/2), 2)
total("DV D8 c", cos(2*x), Io(0, 2*pi), 4*pi)

print(f"{ok} из {ok + bad} проверок прошли")
