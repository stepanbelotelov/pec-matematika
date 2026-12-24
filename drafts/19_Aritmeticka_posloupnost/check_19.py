#!/usr/bin/env python3
"""Проверка темы 19 «Aritmetická posloupnost»: лекции и ДЗ, ČVUT и VŠE. Запуск: python3 check_19.py (нужен sympy).
Варианты и ключи читаются прямо из .tex; правильный ответ считается отдельно (перебором членов, без формул лекции).
Для каждой тестовой задачи верен должен быть ровно один вариант, и это буква из ключа.
Условия реальных задач сверяются с банком (bank/tasks.json, bank/vse/tasks.json из ветки main)."""
import json, os, re, subprocess
from fractions import Fraction as F
from itertools import count
from sympy import symbols, solve, Rational as R, sqrt, log, simplify, isprime, Abs

os.chdir(os.path.dirname(os.path.abspath(__file__)))
ok = bad = 0


def chk(name, cond, info=""):
    global ok, bad
    if cond: ok += 1
    else:
        bad += 1; print("FAIL", name, info)


def ap(a, d, m): return [F(a) + F(d) * i for i in range(m)]
def s(a, d, m): return sum(ap(a, d, m))


def two(eqs):
    """a1, d из условий-функций: каждая берёт список членов (линейные условия) -> решаем систему"""
    a, d = symbols('a d'); t = [None] + [a + d * i for i in range(40)]
    r = solve([e(t) for e in eqs], [a, d], dict=True); assert len(r) == 1
    return F(int(r[0][a].p), int(r[0][a].q)), F(int(r[0][d].p), int(r[0][d].q))


def S(t, m): return sum(t[1:m + 1])


def num(o):
    """число из варианта: «$-31$», «$\\frac{4}{5}$», «$a_{11}=8$», «$37\\,200$», «$565$ kusů», «$60^\\circ$», «$3/2$», «je $17$»"""
    m = re.search(r"\$([^$]*)\$", o)
    if not m: return None
    x = m.group(1).replace("{,}", ".").replace(r"\,", "").replace(r"^\circ", "").replace("dfrac", "frac")
    x = x.split("=")[-1].strip()
    q = re.fullmatch(r"(-?)\\frac(?:\{(\d+)\}|(\d))\s*(?:\{(\d+)\}|(\d))", x)
    if q: return F(int(q[2] or q[3]), int(q[4] or q[5])) * (-1 if q[1] else 1)
    try: return F(x)
    except ValueError: return None


def braces(t, i, k):
    out = []
    for _ in range(k):
        while t[i] != "{": i += 1
        j, dep = i, 0
        while True:
            dep += (t[j] == "{") - (t[j] == "}"); j += 1
            if dep == 0: break
        out.append(t[i + 1:j - 1]); i = j
    return out


def tasks(tex):
    r = {}
    for m in re.finditer(r"\\begin\{uloha\}\{Úloha ([A-D]?\d+)(.*?)\\end\{uloha\}", tex, re.S):
        b = m.group(2); q = re.search(r"\\opts[TL]?\{", b)
        if q: o = braces(b, q.end() - 1, 5); body = b[:q.start()]; let = "ABCDE"
        elif "tvrzeni" in b:
            z = re.search(r"\\begin\{tvrzeni\}\[a\](.*?)\\end\{tvrzeni\}", b, re.S)
            o = [x.strip() for x in z.group(1).split(r"\item")[1:]]; body = b[:z.start()]; let = "abcde"
        else: o, body, let = None, b, ""
        head, _, body = body.partition("}\n")
        r[m.group(1)] = dict(o=o, let=let, body=body.replace(r'\begin{multicols}{3}', '').strip(), head=head.strip())
    return r


def keys(tex):
    k = {m[1]: m[2] for m in re.finditer(r"\\textbf\{([ABD]\d+)~--- ([A-Ea-e])\)?\}", tex)}
    i = tex.find("KLÍČ K ÚLOHÁM")
    if i > 0: k.update({m[1]: m[2] for m in re.finditer(r"(?:^|& )(\d+) ([A-Ea-e]) &", tex[i:], re.M)})
    return k


def one(name, t, key, right):
    """right: число или функция вариант -> bool"""
    f = right if callable(right) else (lambda o: num(o) is not None and num(o) == right)
    hits = [t["let"][j] for j, o in enumerate(t["o"]) if f(o)]
    chk(name, hits == [key], f"hits {hits} key {key} {t['o']}")
    chk(name + " варианты разные", len(set(t["o"])) == len(t["o"]))


a35 = two([lambda t: t[2] + t[6] - 20, lambda t: t[3] + t[8] - 29])
x = symbols('x')
fekt = two([lambda t: t[3] + t[5] - 14, lambda t: t[4] + t[6] - 24])
x6 = solve(2 * (2 * x + 1) - (x - 1) - (4 * x - 3), x)[0]
tri = [m for m in range(-60, 60) for e in range(1, 60) if 3 * m == 24 and (m - e) ** 2 + m * m + (m + e) ** 2 == 210 for m in [m + e]]
fel = ap(7, F(22 - 7, 5), 8)
aritm = {"n^2+1": lambda n: n * n + 1, "4-3n": lambda n: F(4 - 3 * n, 2), "2^n": lambda n: 2 ** n, "frac1n": lambda n: F(1, n), "(-1)^n": lambda n: 3 * (-1) ** n}


def is_ap(v): return len({b - a for a, b in zip(v, v[1:])}) == 1


def u3(o):
    f = next(f for k, f in aritm.items() if k in o); return is_ap([f(n) for n in range(1, 30)])


def fit(o):
    v = ap(3, F(24, 5), 6); assert v[-1] == 27 and 3 * 27 == 81 and 3 + 27 == 30
    T = [v[1] - v[0] == 4, v[1] + v[4] == 27, v[3] == F(87, 5), v[2] == 15]
    if "Žádná" in o: return not any(T)
    return T[["Diference", "Součet", "Čtvrtý", "Třetí"].index(o.split()[0])]


def u11(o):
    q = [2 * n * n + 3 * n for n in range(0, 40)]; v = [b - a for a, b in zip(q, q[1:])]
    return (not is_ap(v)) if "není" in o else num(o) == v[1] - v[0]


mx = max(range(1, 200), key=lambda n: s(50, -4, n))
vl = {  # собственные задачи лекций: ключ — номер в лекции ČVUT
    1: ap(7, -2, 20)[-1], 2: two([lambda t: t[5] - 9, lambda t: t[11] - 27])[0], 3: u3, 4: ap(4, F(36, 9), 10)[-2], 5: F(34, 2), 6: F(int(x6 + 2)),
    7: s(2, 3, 30), 8: F(sum(4 * k - 3 for k in range(1, 26))), 9: F(next(n for n in count(1) if s(6, 4, n) == 240)),
    10: F(sum(k for k in range(100, 301) if k % 8 == 0)), 11: u11, 12: F(mx), 13: ap(*a35, 10)[-1], 14: F(tri[0])}
chk("ú14 jediné řešení", len(tri) == 1)
real = {
    "vut-fsi-2014-z3-14": ap(15, F(27 - 15, 6), 7)[1], "fel-vzor01-8": sum(fel), "fjfi-v1-11": F(next(n for n in count(1) if s(0, 3, n) == 165)),
    "vut-fekt-2022-v1-10": ap(*fekt, 2)[1], "vut-fekt-2024-v2-12": F(6 - 1, 4), "fbmi-2021-35": s(F(1, 2), F(3, 2) / 3, 10), "fs-2026-cz1-08": None, "fit-2025-03": fit,
    "vse-vzor-01": sum(ap(-1, 3, 4)[1:3]), "czu-pef-vzor-04": ap(*two([lambda t: t[5] - t[1] - 12, lambda t: t[3] - 7]), 12)[-1],
    "vscht-03": two([lambda t: t[3] + t[4] - 16, lambda t: t[5] + t[6] - 24])[0],
    "vut-fsi-2014-z2-14": ap(3, F(1, 2), 11)[-1], "fbmi-2021-34": lambda o: num(o.split(";")[0]) == F("1.4") and num("$" + o.split("$")[-2] + "$") == F("6.9") if "Posl" not in o else not is_ap([F("2.5"), F("3.6"), F("4.7")]),
    "vut-fekt-2022-v2-10": ap(*two([lambda t: t[2] + t[6] - 22, lambda t: t[3] + t[7] - 30]), 4)[-1],
    "vut-fekt-2024-v1-12": ap(*two([lambda t: t[4] + t[6] - 20, lambda t: t[1] + t[3] - 2]), 5)[-1],
    "muvs-2025-05": sum(ap(-1, 1, 4)[1:3]), "fs-2026-cz4-08": None, "fs-2026-cz6-08": None, "tul-2021-03": None,
    "czu-pef-2017-01": F(next(n for n in count(1) if s(3, 2, n) >= 120))}
chk("FBMI 34", ap(F("1.4"), F("1.1"), 6)[1:4] == [F("2.5"), F("3.6"), F("4.7")] and ap(F("1.4"), F("1.1"), 6)[5] == F("6.9"))
chk("FS cz1", two([lambda t: t[3] - 8, lambda t: S(t, 7) - 77]) == (2, 3))
chk("FS cz4", two([lambda t: t[2] + 5, lambda t: S(t, 6) - 15]) == (-10, 5))
chk("FS cz6", two([lambda t: S(t, 5) - 20, lambda t: t[6] - t[4] - 5]) == (-1, F(5, 2)))
for a in range(0, 24): chk(f"TUL a={a}", s(a, 9 - F(2, 5) * a, 6) == 135 and (9 - F(2, 5) * a >= 0) == (a <= F(45, 2)))
chk("FEL 22", fel[5] == 22 and fel[7] == 28); chk("FEKT24v1 d", two([lambda t: t[4] + t[6] - 20, lambda t: t[1] + t[3] - 2]) == (-2, 3))

pv = {}
exec_ = {  # ДЗ, часть A
    "A1": ap(-3, 4, 12)[-1], "A2": F(-4), "A3": two([lambda t: t[4] - 2, lambda t: t[9] + 8])[0], "A4": F(ap(5, 6, 99).index(125) + 1), "A5": F(-12, 2),
    "A6": sum(ap(2, 3, 6)[1:5]), "A7": F(int(solve(2 * (3 * x + 1) - 2 * x - x - 8, x)[0])), "A8": s(4, 2, 25), "A9": F(sum(range(6, 67, 4))),
    "A10": two([lambda t: t[1] - 9, lambda t: S(t, 6) - 84])[0] + 5 * two([lambda t: t[1] - 9, lambda t: S(t, 6) - 84])[1], "A11": F((4 - 12) - (1 - 6)),
    "A12": F(next(n for n in count(1) if s(8, 3, n) == 215)), "A13": lambda o: ap(-47, 4, 60)[int(re.search(r"\d+", o)[0]) - 1] > 0 >= ap(-47, 4, 60)[int(re.search(r"\d+", o)[0]) - 2],
    "A14": s(4, F(3, 2), 9), "A15": lambda o: all((n + 1) ** 2 - 3 * (n + 1) - n * n + 3 * n == eval(re.sub(r"(\d)n", r"\1*n", o.strip("$"))) for n in range(1, 20)), "A16": None}
v = [2]
while len(v) < 5: v.append(2 * v[-1] - 1)
exec_["A16"] = F(v[4])
b = {"Dvě podmínky": s(*two([lambda t: t[2] + t[7] - 31, lambda t: t[3] + t[4] - 25]), 10),
     "Součet a součin": F(next(m - e for m in range(-50, 50) for e in range(0, 60) if 3 * m == 18 and (m - e) * m * (m + e) == 162)),
     "Společné členy": F(len(set(range(2, 201, 3)) & set(range(3, 200, 4)))), "Největší součet": max(s(37, -5, n) for n in range(1, 99)),
     "Úhly čtyřúhelníku": ap(*two([lambda t: t[1] - 60, lambda t: S(t, 4) - 360]), 4)[-1], "Tři součty": s(*two([lambda t: S(t, 5) - 20, lambda t: S(t, 10) - 90]), 15),
     "Dvě nabídky práce": F(next(n for n in count(1) if s(30000, 500, n) > 33000 * n))}
chk("B nabídky n=13 rovnost", s(30000, 500, 13) == 33000 * 13 and ap(30000, 500, 8)[7] > 33000 >= ap(30000, 500, 7)[6])
dv = {"D4": F(3 + 5 + 7), "D5": s(*two([lambda t: t[2] + t[6] - 18, lambda t: t[4] + t[5] - 20]), 12), "D6": s(400, 30, 12) / 12}
chk("DV hodnoty", dv["D4"] == 15 and dv["D5"] == 168 and dv["D6"] == 565)


def jina(right, opts):  # «jiná odpověď» верна, только если числа нет среди остальных
    return lambda o: (right not in [num(z) for z in opts]) if "jiná" in o else num(o) == right


# --- банк: дословность ---
def show(p): return json.loads(subprocess.run(["git", "show", "origin/main:" + p], capture_output=True, text=True, check=True).stdout)


bank = {t["id"]: t for t in show("bank/tasks.json") + show("bank/vse/tasks.json")}
norm = lambda z: re.sub(r"\s+|\\ |~", "", z.replace("dfrac", "frac").replace("{5}", "5").replace("{87}", "87"))
LE = {"CVUT": dict(zip(range(15, 23), ["vut-fsi-2014-z3-14", "fel-vzor01-8", "fjfi-v1-11", "vut-fekt-2022-v1-10", "vut-fekt-2024-v2-12", "fbmi-2021-35", "fs-2026-cz1-08", "fit-2025-03"])),
      "VSE": dict(zip(range(11, 14), ["vse-vzor-01", "czu-pef-vzor-04", "vscht-03"]))}
DU = {"CVUT": ["vut-fsi-2014-z2-14", "fbmi-2021-34", "vut-fekt-2022-v2-10", "vut-fekt-2024-v1-12", "muvs-2025-05", "fs-2026-cz4-08", "fs-2026-cz6-08", "tul-2021-03"], "VSE": ["czu-pef-2017-01", "muvs-2025-05", "vut-fsi-2014-z2-14"]}
VMAP = {1: 1, 2: 2, 4: 5, 5: 6, 6: 4, 7: 7, 8: 9, 9: 13}


def realtask(name, t, key, bid):
    B = bank[bid]
    chk(name + " условие дословно", norm(t["body"]) == norm(B["body"]), "\n " + norm(t["body"]) + "\n " + norm(B["body"]))
    if B.get("opts"):
        chk(name + " варианты дословно", [norm(o) for o in t["o"]] == [norm(o) for o in B["opts"]], (t["o"], B["opts"]))
        chk(name + " ключ банка", key.lower() == B["key"].lower(), (key, B["key"])); one(name, t, key, real[bid])
    else: chk(name + " без вариантов", t["o"] is None)
    n_ = re.search(r"\((?:úloha|příklad) (\d+)", t["head"]); chk(name + " номер в источнике", n_ and n_[1] == str(B["num"]), (t["head"], B["num"]))


for L in ("CVUT", "VSE"):
    tex = open(f"Lekce_19_Aritmeticka_posloupnost_{L}.tex", encoding="utf-8").read(); T = tasks(tex); K = keys(tex)
    chk(L + " počet úloh", len(T) == (22 if L == "CVUT" else 13), len(T))
    for n in map(int, T):
        nm = f"{L} ú{n}"
        if n in LE[L]: realtask(nm, T[str(n)], K.get(str(n)), LE[L][n])
        elif L == "CVUT": one(nm, T[str(n)], K[str(n)], vl[n])
        elif n == 3: one(nm, T["3"], K["3"], F(7 - 4 * 2, 5) - F(7 - 4, 5))
        elif n == 10: one(nm, T["10"], K["10"], s(2000, 200, 12))
        else: one(nm, T[str(n)], K[str(n)], vl[VMAP[n]])
    tex = open(f"DU_19_Aritmeticka_posloupnost_{L}.tex", encoding="utf-8").read(); T = tasks(tex); K = keys(tex)
    chk(L + " DU počet", len(T) == (30 if L == "CVUT" else 26), len(T))
    for n, t in T.items():
        nm = f"{L} DU {n}"
        if n[0] == "A": one(nm, t, K[n], exec_[n])
        elif n[0] == "B": one(nm, t, K[n], b[re.sub(r"^: ", "", t["head"])])
        elif int(n[1:]) <= len(DU[L]): realtask(nm, t, K.get(n), DU[L][int(n[1:]) - 1])
        else: one(nm, t, K[n], jina(dv[n], t["o"]))
    chk(L + " DU rozložení klíčů", max(sum(K[f"A{i}"] == c for i in range(1, 17)) for c in "ABCDE") <= 5)

# --- примеры, Teď ty, objevné, pauza, výhled ---
chk("úvod OH", 1896 + 33 * 4 == 2028 and 1896 + 32 * 4 == 2024)
chk("opak", [5 - 3, 5, sum(range(21)), 25 - 16, len(range(1, 40, 2))] == [2, 5, 210, 9, 20])
chk("A", ap(5, 4, 20)[-1] == 81 and ap(10, -3, 20)[-1] == -47 and ap(10, -3, 5)[-1] == -2)
q = ap(3, 4, 7); chk("B", q[0] + q[6] == q[1] + q[5] == q[2] + q[4] == 2 * q[3] == 30 and q[0] + q[4] == 22 and q[-1] == 27)
chk("C", sum(3 * n + 1 for n in range(1, 11)) == 175 and 3 * 10 + 1 == 31)
chk("př1", is_ap([4 * n - 7 for n in range(1, 9)]) and simplify(log(6) - log(2) - log(3)) == 0 and simplify(log(18) - log(6) - log(3)) == 0 and is_ap([F(5 - 2 * n, 3) for n in range(1, 9)]))
chk("př2", ap(5, 3, 20)[-1] == 62 and two([lambda t: t[3] - 4, lambda t: t[8] - 24]) == (-4, 4) and ap(7, 4, 24)[-1] == 99 and 200 not in ap(7, 4, 99))
chk("př3", ap(5, 4, 7) == [5, 9, 13, 17, 21, 25, 29])
chk("př4", two([lambda t: t[3] + t[5] - 20, lambda t: t[4] + t[8] - 32]) == (1, 3) and solve(2 * (2 * x + 1) - x - 5 * x + 2, x) == [2])
chk("př5", two([lambda t: t[3] + t[6] - 23, lambda t: t[5] - t[2] - 9]) == (1, 3) and 2 * 5 * 8 == 80 and 2 + 5 + 8 == 15)
chk("př6", ap(3, 4, 20)[-1] == 79 and s(3, 4, 20) == 820 and sum(i for i in range(100, 1000) if i % 7 == 0) == 70336 and len([i for i in range(100, 1000) if i % 7 == 0]) == 128 and s(5, 4, 10) == 230 and 9 + 4 * 2 * 230 == 43 ** 2)
chk("př7", two([lambda t: t[4] - 11, lambda t: S(t, 6) - 54]) == (-1, 4) and s(-1, 4, 6) == 54)
chk("př8", all(s(-2, 6, n) == 3 * n * n - 5 * n for n in range(1, 40)) and max(s(20, -3, n) for n in range(1, 60)) == 77 == s(20, -3, 7) and all(s(20, -3, n) == -F(3, 2) * n * n + F(43, 2) * n for n in range(1, 30)))
chk("př9", ap(500, 50, 12)[-1] == 1050 and s(500, 50, 12) == 9300 and s(500, 50, 20) < 20000 <= s(500, 50, 21))
chk("tt1", is_ap([3 - 5 * n for n in range(1, 9)]) and F(2, 3) - F(1, 2) == F(1, 6) and F(3, 4) - F(2, 3) == F(1, 12) and simplify(sqrt(8) - 2 * sqrt(2)) == 0 and simplify(sqrt(18) - 3 * sqrt(2)) == 0 and is_ap([F(4 * n + 1, 2) for n in range(1, 9)]) and F(9, 2) - F(5, 2) == 2)
chk("tt2", ap(12, -5, 15)[-1] == -58 and two([lambda t: t[3] + 1, lambda t: t[10] - 20]) == (-7, 3) and ap(10, 7, 49)[-1] == 346)
chk("tt3", ap(-6, 3, 6) == [-6, -3, 0, 3, 6, 9])
chk("tt4", solve(2 * (x + 5) - (2 * x - 1) - (3 * x - 4), x) == [5] and two([lambda t: t[2] + t[4] - 14, lambda t: t[5] + t[9] - 38]) == (1, 3))
chk("tt5", two([lambda t: t[2] + t[5] - 19, lambda t: t[7] - t[3] - 12]) == (2, 3) and 3 + 7 + 11 == 21 and 3 * 7 * 11 == 231 and two([lambda t: t[1] + t[4] + 1, lambda t: t[2] + t[6] - 8]) == (-5, 3))
chk("tt6", ap(-4, 3, 16)[-1] == 41 and s(-4, 3, 16) == 296 and sum(range(11, 100, 2)) == 2475 and len(range(11, 100, 2)) == 45 and sum(range(3, 99, 5)) == 1010 and len(range(3, 99, 5)) == 20)
chk("tt7", two([lambda t: t[5] - 13, lambda t: S(t, 8) - 92]) == (1, 3))
chk("tt8", all(s(3, 8, n) == 4 * n * n - n for n in range(1, 40)) and max(s(31, -4, n) for n in range(1, 60)) == 136 == s(31, -4, 8))
chk("tt9", ap(800, 150, 12)[-1] == 2450 and s(800, 150, 12) == 19500 and s(800, 150, 7) == 8750 and s(800, 150, 8) == 10600)
sq = [[4, 9, 2], [3, 5, 7], [8, 1, 6]]
for f, w in ((lambda k: k, 15), (lambda k: 3 * k - 1, 42)):
    g = [[f(k) for k in r] for r in sq]; lines = g + [list(c) for c in zip(*g)] + [[g[i][i] for i in range(3)], [g[i][2 - i] for i in range(3)]]
    chk("pauza %d" % w, all(sum(l) == w for l in lines))
chk("Dürer", sum(range(17)) // 4 == 34)
chk("chyby", ap(3, 4, 6)[-1] == 23 and ap(2, 5, 10)[-1] == 47 and len(range(4, 101, 3)) == 33 and sum(range(4, 101, 3)) == 1716 and [1 + 3, 4 - 1, 9 - 4] == [4, 3, 5])
for a, d, m in ((3, 2, 3), (5, 6, 5), (7, 30, 6)): chk(f"prvočísla {a}", all(isprime(int(z)) for z in ap(a, d, m)) and not isprime(int(ap(a, d, m + 1)[-1])))
chk("35, 187", 35 == 5 * 7 and 187 == 11 * 17)
chk("P9–P12", all(ap(a, d, 15)[r - 1] == ap(a, d, 15)[q - 1] + (r - q) * d and s(a, d, r) == F(r, 2) * (2 * a + (r - 1) * d) == F(d, 2) * r * r + (a - F(d, 2)) * r for a in range(-4, 5) for d in range(-4, 5) for r in range(1, 16) for q in range(1, 16)))
chk("P10", all(ap(a, d, 12)[p] + ap(a, d, 12)[r] == ap(a, d, 12)[p + 1] + ap(a, d, 12)[r - 1] for a in range(-3, 4) for d in range(-3, 4) for p in range(0, 11) for r in range(1, 12)))
chk("vložená součet", all(sum(ap(u, F(w - u, k + 1), k + 2)[1:-1]) == k * F(u + w, 2) for u in range(-5, 6) for w in range(-5, 9) for k in range(1, 8)))
# C
chk("C1", 15 ** 2 + 20 ** 2 == 25 ** 2 and 15 + 20 + 25 == 60)
for c in range(9, 24): chk(f"C2 {c}", sum(c + i + j for i in (-7, 0, 7) for j in (-1, 0, 1)) == 9 * c)
ways = lambda N: [(a, n) for n in range(2, N) for a in range(1, N) if n * (2 * a + n - 1) == 2 * N]
chk("C3", len(ways(15)) == 3 and ways(16) == [] and sum(range(505, 509)) == 2026 and len(ways(9)) == 2)
chk("C4", all(s(a, d, 14) == 0 for d in (-2, 1, 3) for a in [F(-13 * d, 2)] if s(a, d, 5) == s(a, d, 9)) and s(-13, 2, 5) == s(-13, 2, 9) and s(-13, 2, 14) == 0)
# ловушки в решениях ДЗ
chk("pasti", s(4, 2, 25) == 700 and F(25, 2) * (4 + 54) == 725 and F(25, 2) * (4 + 50) == 675 and F(15, 2) * 72 == 540 and F(17, 2) * 72 == 612 and 9 * F(4 + F(35, 2), 2) == F("96.75") and 13 * 13 + 12 * 430 == 73 ** 2)
print(f"OK {ok}, FAIL {bad}")
raise SystemExit(1 if bad else 0)
