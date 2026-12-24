/* PEC · визуальный тренажёр «Гауссова плоскость» (окно #gauss-<тема>).
 * Кнопка «Плоскость» — в карточке текущей темы и в карточке станции на пути курса (темы — в TOPICS ниже).
 * Файл НЕ генерируется gen.py — правится вручную. Его подключает assets/extras.js.
 *
 * Два режима:
 *   bod  — «Найди число»: дано z, z̄, −z, z ± w или 2z — поставить точку на сетке;
 *   mocn — «Часы степеней i»: чему равно iⁿ (одна из точек 1, i, −1, −i) или где окажется iⁿ·z (поворот на n·90°).
 * Все числа — с целыми частями, сетка от −6 до 6.
 * Ответы и выбранный режим пишутся в localStorage "pec-gauss-<линия>".
 */
(function () {
  "use strict";
  var LINE = /\/cvut\//.test(location.pathname) ? "ČVUT" : /\/vse\//.test(location.pathname) ? "VŠE" : "";
  if (!LINE) return;
  function g(name) { try { return (0, eval)(name); } catch (e) { return undefined; } } // const/let страницы не видны через window
  var openSheet = g("openSheet"), go = g("go"), DATA = g("DATA");
  if (typeof openSheet !== "function" || typeof go !== "function" || !DATA) return;
  // какая тема — какие режимы (первый открывается сразу)
  var TOPICS = { 16: ["bod", "mocn"], 17: ["mocn", "bod"] };
  if (!DATA.some(function (t) { return TOPICS[t.n] && t.lekce; })) return;
  var topic = 16, mode = "bod";

  var KEY = "pec-gauss-" + LINE, HASH = "gauss-", NS = "http://www.w3.org/2000/svg", R = 6;
  var $ = function (id) { return document.getElementById(id); };
  var mk = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var sv = function (tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; };
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var reduced = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /* ---------- хранение ---------- */
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!s || typeof s !== "object") s = {}; s.modes = s.modes || {}; s.log = Array.isArray(s.log) ? s.log : []; return s; }
  function save(s) { s.log = s.log.slice(-300); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var st = load();

  /* ---------- запись комплексного числа ---------- */
  // a + bi → TeX и текст (−, без «1i», без «+ 0i»)
  function cx(a, b, tex) {
    var m = tex ? "-" : "−", i = "i";
    if (b === 0) return a < 0 ? m + (-a) : String(a);
    var bi = (Math.abs(b) === 1 ? "" : Math.abs(b)) + i;
    if (a === 0) return (b < 0 ? m : "") + bi;
    return (a < 0 ? m + (-a) : String(a)) + (b < 0 ? " " + m + " " : " + ") + bi;
  }
  var cT = function (a, b) { return cx(a, b, true); }, cS = function (a, b) { return cx(a, b, false); };
  var par = function (a, b, tex) { var s = cx(a, b, tex); return (a !== 0 && b !== 0) || s.charAt(0) === (tex ? "-" : "−") ? (tex ? "\\left(" + s + "\\right)" : "(" + s + ")") : s; };
  var pw = function (n) { return "i^{" + n + "}"; };
  var SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  var pwS = function (n) { return "i" + String(n).split("").map(function (d) { return SUP[d]; }).join(""); };
  var I4 = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // i⁰…i³
  var rot = function (a, b, r) { for (var k = 0; k < ((r % 4) + 4) % 4; k++) { var t = a; a = -b; b = t; } return [a, b]; };

  /* ---------- формулы: KaTeX страницы, без сети — текстом ---------- */
  var typeset = g("typeset");
  function math(tex, txt) { var span = mk("span", "m", txt); span.dataset.tex = tex; return span; }
  function ts(root) { if (typeof typeset === "function") try { typeset(root); } catch (e) {} }

  /* ---------- оформление ---------- */
  var css = mk("style");
  css.textContent =
    ".gx{display:grid;gap:16px}" +
    ".gx-tabs{display:flex;gap:6px;flex-wrap:wrap}" +
    ".gx-tabs .chip[aria-pressed='true']{background:var(--accent);border-color:var(--accent);color:var(--paper)}" +
    ".line-vse .gx-tabs .chip[aria-pressed='true']{background:var(--btn);border-color:var(--btn);color:var(--btn-fg)}" +
    ".gx-q{font-size:18px;line-height:1.45;margin:0;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}" +
    ".gx-stage{display:grid;justify-items:center}" +
    ".gx-svg{width:min(100%,380px);height:auto;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;border-radius:12px;outline:none;background:var(--paper)}" +
    ".line-cvut .gx-svg{border-radius:0}" +
    ".gx-svg:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:4px}" +
    ".gx-svg.ro{cursor:default}" +
    ".gx-svg *{vector-effect:non-scaling-stroke}" +
    ".gx-svg .gr{stroke:var(--line);stroke-width:1}" +
    ".gx-svg .ax{stroke:var(--muted);stroke-width:1.4}" +
    ".gx-svg .tl{fill:var(--muted);text-anchor:middle;dominant-baseline:middle;font-family:var(--f-body,system-ui)}" +
    ".gx-svg .axl{fill:var(--muted);font-weight:600;font-family:var(--f-body,system-ui)}" +
    ".gx-svg .uc{fill:none;stroke:var(--muted);stroke-width:1.2;stroke-dasharray:4 4}" +
    ".gx-svg .mk{fill:var(--accent);stroke:var(--paper,#fff);stroke-width:2}" +
    ".gx-svg .vec{stroke:var(--accent);stroke-width:2.4;stroke-linecap:round}.gx-svg .vech{fill:var(--accent)}" +
    ".gx-svg .ok{fill:var(--ok);stroke:var(--paper,#fff);stroke-width:2}.gx-svg .bad{fill:var(--bad);stroke:var(--paper,#fff);stroke-width:2}" +
    ".gx-svg .okv{stroke:var(--ok);stroke-width:2.6;stroke-linecap:round}.gx-svg .okh{fill:var(--ok)}" +
    ".gx-svg .gv{stroke:var(--gold,#C99A00);stroke-width:2.4;stroke-linecap:round}.gx-svg .gh{fill:var(--gold,#C99A00)}" +
    ".gx-svg .prj{stroke:var(--muted);stroke-width:1.4;stroke-dasharray:5 4}" +
    ".gx-svg .pg{stroke:var(--accent);stroke-width:1.6;stroke-dasharray:6 5;opacity:.85}" +
    ".gx-svg .mir{stroke:var(--gold,#C99A00);stroke-width:1.6;stroke-dasharray:6 5}" +
    ".gx-svg .arc{fill:none;stroke:var(--gold,#C99A00);stroke-width:3;stroke-linecap:round}" +
    ".gx-svg .cur{fill:none;stroke:var(--fg);stroke-width:1.4;stroke-dasharray:3 3}" +
    ".gx-svg .pl{font-weight:700;font-family:var(--f-body,system-ui);paint-order:stroke;stroke:var(--paper,#fff);stroke-width:4px;stroke-linejoin:round}" +
    ".gx-svg .pl.okt{fill:var(--ok)}.gx-svg .pl.badt{fill:var(--bad)}.gx-svg .pl.act{fill:var(--accent)}.gx-svg .pl.mut{fill:var(--muted);font-weight:600}" +
    ".gx-svg .p4{fill:var(--paper);stroke:var(--fg);stroke-width:1.6;cursor:pointer}.gx-svg.ro .p4{cursor:default}" +
    ".gx-opts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}" +
    ".gx-opt{min-height:52px;display:grid;place-items:center;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--fg);font:600 18px/1 var(--f-body,inherit);cursor:pointer}" +
    ".line-cvut .gx-opt{border-radius:0}" +
    ".gx-opt:hover:not(:disabled){border-color:var(--accent)}" +
    ".gx-opt:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:2px}" +
    ".gx-opt.good{border-color:var(--ok);background:var(--ok-bg);box-shadow:inset 0 0 0 1px var(--ok)}.gx-opt.wrong{border-color:var(--bad);background:var(--bad-bg)}" +
    ".gx-opt:disabled{cursor:default}" +
    ".gx-res{display:grid;gap:8px;padding:14px 16px;border-radius:12px;border:1px solid var(--line);background:var(--paper)}" +
    ".line-cvut .gx-res{border-radius:0}" +
    ".gx-res.good{border-color:var(--ok);background:var(--ok-bg)}.gx-res.wrong{border-color:var(--bad);background:var(--bad-bg)}" +
    ".gx-res b.v{font-size:16px}.gx-res.good b.v{color:var(--ok)}.gx-res.wrong b.v{color:var(--bad)}" +
    ".gx-res p{margin:0;line-height:1.6}" +
    ".gx-act{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
    ".gx-now{font-size:15px;color:var(--muted);min-height:24px}.gx-now b{color:var(--fg)}" +
    ".gx-stat{margin:0;font-size:13px;color:var(--muted)}.gx-stat b{color:var(--fg)}" +
    ".gx-help{font-size:14px;color:var(--muted);margin:0;line-height:1.5}" +
    ".gx-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--muted)}.gx-leg i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}" +
    ".gx-ico{width:18px;height:18px;margin-right:8px;flex:none;vertical-align:-3px}.gx-ico .ax{stroke:currentColor;stroke-width:1.2;opacity:.5}.gx-ico .v{stroke:currentColor;stroke-width:1.8;stroke-linecap:round}.gx-ico .p{fill:currentColor}" +
    "@media (prefers-reduced-motion:no-preference){.gx-svg .live{transition:transform .12s}}";
  document.head.appendChild(css);

  /* ---------- плоскость ---------- */
  // r — до какого числа сетка; точка (a, b) рисуется в (a, −b)
  function plane(r, opt) {
    opt = opt || {};
    var V = r + (r > 2 ? .9 : .7), fs = (V * .085).toFixed(3);
    var svg = sv("svg", { viewBox: [-V, -V, 2 * V, 2 * V].join(" "), "class": "gx-svg" });
    svg.dataset.v = V;
    var step = r > 2 ? 1 : 1;
    for (var k = -r; k <= r; k += step) {
      if (k === 0) continue;
      svg.append(sv("line", { x1: k, y1: -r - .4, x2: k, y2: r + .4, "class": "gr" }), sv("line", { x1: -r - .4, y1: k, x2: r + .4, y2: k, "class": "gr" }));
    }
    svg.append(sv("line", { x1: -V + .1, y1: 0, x2: V - .1, y2: 0, "class": "ax" }), sv("line", { x1: 0, y1: -V + .1, x2: 0, y2: V - .1, "class": "ax" }));
    var xl = sv("text", { x: V - .15, y: -V * .04, "class": "axl", "text-anchor": "end", "font-size": fs }); xl.textContent = "Re"; svg.append(xl);
    var yl = sv("text", { x: V * .035, y: -V + V * .1, "class": "axl", "font-size": fs }); yl.textContent = "Im"; svg.append(yl);
    // подписи делений: на сетке ±6 — чётные, на маленькой — 1 и −1
    var marks = r > 2 ? [-6, -4, -2, 2, 4, 6].filter(function (x) { return Math.abs(x) <= r; }) : [];
    marks.forEach(function (x) {
      var t = sv("text", { x: x, y: V * .07, "class": "tl", "font-size": (fs * .85).toFixed(3) }); t.textContent = x < 0 ? "−" + (-x) : String(x); svg.append(t);
      var u = sv("text", { x: -V * .055, y: -x, "class": "tl", "font-size": (fs * .85).toFixed(3) }); u.textContent = (x < 0 ? "−" + (-x) : String(x)) + "i"; svg.append(u);
    });
    if (opt.unit) svg.append(sv("circle", { cx: 0, cy: 0, r: 1, "class": "uc" }));
    var layer = sv("g", {}); svg.append(layer);
    return { svg: svg, layer: layer, V: V, fs: +fs };
  }
  // экран → ближайший узел сетки
  function nodeAt(svg, e, r) {
    var m = svg.getScreenCTM(); if (!m) return null;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(m.inverse());
    var a = Math.max(-r, Math.min(r, Math.round(p.x))), b = Math.max(-r, Math.min(r, Math.round(-p.y)));
    return [a, b];
  }
  function dot(L, a, b, cls, size) { var c = sv("circle", { cx: a, cy: -b, r: size || .22, "class": cls || "mk" }); L.append(c); return c; }
  // подпись точки: по умолчанию — снаружи, в сторону от нуля (не на векторе); dy > 0 — под точкой
  function label(P, a, b, text, cls, dx, dy) {
    var left = a < 0 || (a === 0 && dx != null && dx < 0), below = dy != null ? dy > 0 : b < 0;
    var t = sv("text", { x: a + (left ? -.34 : .34), y: -b + (below ? .62 : -.34), "class": "pl " + (cls || "act"), "font-size": (P.fs * 1.05).toFixed(3), "text-anchor": left ? "end" : "start" });
    t.textContent = text; P.layer.append(t); return t;
  }
  // отрезок со стрелкой на конце
  function arrow(P, x1, y1, x2, y2, cls) {
    var L = P.layer, dx = x2 - x1, dy = -(y2 - y1), len = Math.hypot(dx, dy);
    var g0 = sv("g", {}); L.append(g0);
    if (len < 1e-6) return g0;
    var ux = dx / len, uy = dy / len, s = P.V * .055, bx = x2 - ux * s, by = -y2 - uy * s;
    g0.append(sv("line", { x1: x1, y1: -y1, x2: bx, y2: by, "class": cls }));
    g0.append(sv("path", { d: "M" + x2 + " " + (-y2) + " L" + (bx + uy * s * .55) + " " + (by - ux * s * .55) + " L" + (bx - uy * s * .55) + " " + (by + ux * s * .55) + " Z", "class": cls === "okv" ? "okh" : cls === "gv" ? "gh" : "vech" }));
    return g0;
  }
  function seg(P, x1, y1, x2, y2, cls) { var l = sv("line", { x1: x1, y1: -y1, x2: x2, y2: -y2, "class": cls }); P.layer.append(l); return l; }
  // дуга поворота: от угла a0 на q четвертей оборота (против часовой), радиус растёт — видны обороты
  function spiral(P, r0, a0, q, grow, animate) {
    var th = q * Math.PI / 2, n = Math.max(24, Math.ceil(Math.abs(th) / (Math.PI / 40))), pts = [];
    for (var i = 0; i <= n; i++) { var t = th * i / n, r = r0 + grow * t / (2 * Math.PI); pts.push([r * Math.cos(a0 + t), -r * Math.sin(a0 + t)]); }
    var path = sv("path", { d: "M" + pts.map(function (p) { return p[0].toFixed(4) + " " + p[1].toFixed(4); }).join(" L"), "class": "arc" });
    P.layer.append(path);
    var a = pts[pts.length - 1], b = pts[pts.length - 2], dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    var s = P.V * .05, head = sv("path", { d: "M" + a[0] + " " + a[1] + " L" + (a[0] - s * dx + s * .6 * dy) + " " + (a[1] - s * dy - s * .6 * dx) + " L" + (a[0] - s * dx - s * .6 * dy) + " " + (a[1] - s * dy + s * .6 * dx) + " Z", "class": "gh" });
    P.layer.append(head);
    if (animate && path.getTotalLength && !reduced()) {
      // штрих считается в пикселях экрана (vector-effect: non-scaling-stroke), а длина пути — в единицах рисунка
      var sc = (P.layer.ownerSVGElement && P.layer.ownerSVGElement.getBoundingClientRect().width || 380) / (2 * P.V);
      var len = Math.ceil(path.getTotalLength() * sc) + 2, dur = Math.min(1.8, .5 + Math.abs(q) * .12);
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len; head.style.opacity = 0;
      path.getBoundingClientRect();
      path.style.transition = "stroke-dashoffset " + dur.toFixed(2) + "s ease-in-out"; path.style.strokeDashoffset = 0;
      setTimeout(function () { head.style.transition = "opacity .2s"; head.style.opacity = 1; path.style.strokeDasharray = ""; path.style.strokeDashoffset = ""; }, dur * 1000 + 60);
    }
  }

  /* ---------- задачи ---------- */
  function nz() { var a, b; do { a = ri(-5, 5); b = ri(-5, 5); } while (a === 0 && b === 0); return [a, b]; }
  function genBod() {
    var kind = rnd(["z", "z", "conj", "neg", "sum", "diff", "dbl"]), z = nz(), w, ans;
    if (kind === "conj") { while (z[1] === 0) z = nz(); ans = [z[0], -z[1]]; }
    else if (kind === "neg") ans = [-z[0], -z[1]];
    else if (kind === "dbl") { z = [ri(-2, 2), ri(-2, 2)]; if (!z[0] && !z[1]) z = [1, -2]; ans = [2 * z[0], 2 * z[1]]; }
    else if (kind === "sum" || kind === "diff") {
      var sg = kind === "sum" ? 1 : -1;
      do { z = nz(); w = nz(); ans = [z[0] + sg * w[0], z[1] + sg * w[1]]; } while (Math.abs(ans[0]) > 5 || Math.abs(ans[1]) > 5 || (!ans[0] && !ans[1]) || (w[0] === z[0] && w[1] === z[1]));
    } else ans = z.slice();
    return { mode: "bod", kind: kind, z: z, w: w, ans: ans };
  }
  function genMocn() {
    if (Math.random() < .5) { var n = ri(5, 120); return { mode: "mocn", kind: "pow", n: n, ans: I4[n % 4] }; }
    var z = nz(), m = Math.random() < .5 ? ri(1, 3) : ri(5, 40);
    return { mode: "mocn", kind: "rot", n: m, z: z, ans: rot(z[0], z[1], m) };
  }
  var GEN = { bod: genBod, mocn: genMocn };
  var MODES = [["bod", "Найди число"], ["mocn", "Часы степеней i"]];
  var HELP = {
    bod: "Нажмите на узел сетки или перетащите точку, потом «Проверить». С клавиатуры: стрелки двигают точку, Enter — проверить. Число a + bi — это точка: a по оси Re, b по оси Im.",
    pow: "Каждое умножение на i — поворот на четверть оборота против часовой стрелки: 1 → i → −1 → −i → 1. Можно нажать и на точку на рисунке.",
    rot: "Умножить на i — повернуть точку на 90° против часовой стрелки вокруг нуля. С клавиатуры: стрелки двигают точку, Enter — проверить."
  };
  function qText(t) {
    var z = t.z, w = t.w;
    switch (t.kind) {
      case "z": return [math("z = " + cT(z[0], z[1]), "z = " + cS(z[0], z[1]))];
      case "conj": return [math("\\overline{" + cT(z[0], z[1]) + "}", "сопряжённое к " + cS(z[0], z[1]))];
      case "neg": return [math("-" + par(z[0], z[1], true), "−" + par(z[0], z[1]))];
      case "dbl": return [math("2" + par(z[0], z[1], true), "2" + par(z[0], z[1]))];
      case "sum": return [math(par(z[0], z[1], true) + " + " + par(w[0], w[1], true), par(z[0], z[1]) + " + " + par(w[0], w[1]))];
      case "diff": return [math(par(z[0], z[1], true) + " - " + par(w[0], w[1], true), par(z[0], z[1]) + " − " + par(w[0], w[1]))];
    }
  }

  function record(t, ok) {
    st = load(); st.log.push({ t: Date.now(), m: t.mode, k: t.kind, ok: !!ok }); save(st);
    sess.n++; if (ok) { sess.ok++; sess.row++; sess.best = Math.max(sess.best, sess.row); } else sess.row = 0;
  }
  var sess = { n: 0, ok: 0, row: 0, best: 0 };

  /* ---------- окно ---------- */
  var body = null, task = null;
  function show(n) {
    topic = n; var t = DATA.find(function (x) { return x.n === n; });
    openSheet("Тема " + n + (t ? " · " + t.name : ""), "Тренажёр: гауссова плоскость");
    body = $("sbody"); st = load();
    mode = TOPICS[n].indexOf(st.modes[n]) >= 0 ? st.modes[n] : TOPICS[n][0];
    task = GEN[mode]();
    draw();
  }
  function draw() {
    body.replaceChildren();
    var root = mk("div", "gx");
    var tabs = mk("div", "gx-tabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Режим");
    MODES.filter(function (m) { return TOPICS[topic].indexOf(m[0]) >= 0; }).sort(function (a, b) { return TOPICS[topic].indexOf(a[0]) - TOPICS[topic].indexOf(b[0]); }).forEach(function (m) {
      var b = mk("button", "chip", m[1]); b.type = "button"; b.setAttribute("aria-pressed", String(mode === m[0]));
      b.addEventListener("click", function () { if (mode === m[0]) return; mode = m[0]; st = load(); st.modes[topic] = mode; save(st); task = GEN[mode](); draw(); });
      tabs.append(b);
    });
    root.append(tabs);
    var stat = mk("p", "gx-stat");
    stat.innerHTML = (sess.n ? "Сейчас: верно <b>" + sess.ok + "</b> из " + sess.n : "Задачи бесконечные — решайте, сколько хочется") + (sess.row > 1 ? " · подряд <b>" + sess.row + "</b>" : "") + (sess.best > 2 ? " · рекорд <b>" + sess.best + "</b>" : "");
    root.append(stat);
    if (task.kind === "pow") drawPow(root); else drawPlace(root);
    body.append(root); ts(root);
  }
  function result(ok, parts) {
    var r = mk("div", "gx-res " + (ok ? "good" : "wrong")); r.setAttribute("tabindex", "-1");
    r.append(mk("b", "v", ok ? "Верно" : "Неверно"));
    var p = mk("p"); parts.forEach(function (x) { if (x) p.append(typeof x === "string" ? document.createTextNode(x) : x); }); r.append(p);
    return r;
  }
  function nextBtn() {
    var b = mk("button", "btn", "Следующая задача"); b.type = "button";
    b.addEventListener("click", function () { task = GEN[mode](); draw(); var s = body.querySelector(".gx-svg:not(.ro), .gx-opt"); if (s) s.focus(); });
    return b;
  }

  // --- поставить точку: «Найди число» и iⁿ·z ---
  function drawPlace(root) {
    var q = mk("p", "gx-q");
    if (task.kind === "rot") q.append(document.createTextNode("Где окажется"), math(pw(task.n) + "\\cdot" + par(task.z[0], task.z[1], true), pwS(task.n) + "·" + par(task.z[0], task.z[1])), document.createTextNode("?"));
    else q.append(document.createTextNode("Поставьте точку"), qText(task)[0]);
    root.append(q);
    var P = plane(R), svg = P.svg, L = P.layer;
    svg.setAttribute("tabindex", "0"); svg.setAttribute("role", "application");
    svg.setAttribute("aria-label", "Гауссова плоскость: стрелки двигают точку, Enter — проверить");
    var stage = mk("div", "gx-stage"); stage.append(svg); root.append(stage);
    // в задаче на поворот исходная точка z видна сразу
    var base = sv("g", {}); L.before(base);
    if (task.kind === "rot") { var B = { layer: base, V: P.V, fs: P.fs }; dot(base, task.z[0], task.z[1], "mk", .2); label(B, task.z[0], task.z[1], "z", "act"); }
    var now = mk("div", "gx-now"); now.setAttribute("aria-live", "polite"); root.append(now);
    var cur = task.cur || null;
    function place(p) {
      if (task.done) return;
      cur = task.cur = p; L.replaceChildren();
      L.append(sv("line", { x1: 0, y1: 0, x2: p[0], y2: -p[1], "class": "prj", style: "stroke-dasharray:none;opacity:.6" }));
      dot(L, p[0], p[1], "mk live", .24);
      now.innerHTML = ""; now.append(document.createTextNode("Ваша точка: "), mk("b", null, cS(p[0], p[1])));
      check.disabled = false;
    }
    var drag = false;
    svg.addEventListener("pointerdown", function (e) { if (task.done) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} place(nodeAt(svg, e, R)); });
    svg.addEventListener("pointermove", function (e) { if (!drag || task.done) return; var p = nodeAt(svg, e, R); if (p && (!cur || p[0] !== cur[0] || p[1] !== cur[1])) place(p); });
    svg.addEventListener("pointerup", function () { drag = false; });
    svg.addEventListener("keydown", function (e) {
      if (task.done) return;
      var c = cur || [0, 0], d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (d) { e.preventDefault(); place([Math.max(-R, Math.min(R, c[0] + d[0])), Math.max(-R, Math.min(R, c[1] + d[1]))]); }
      else if (e.key === "Enter" && cur) { e.preventDefault(); check.click(); }
    });
    var act = mk("div", "gx-act"), check = mk("button", "btn", "Проверить"); check.type = "button"; check.disabled = !cur;
    act.append(check); root.append(act);
    root.append(mk("p", "gx-help", task.kind === "rot" ? HELP.rot : HELP.bod));
    if (cur) place(cur);
    check.addEventListener("click", function () {
      if (!cur || task.done) return;
      var A = task.ans, ok = cur[0] === A[0] && cur[1] === A[1]; task.done = true; record(task, ok);
      svg.classList.add("ro"); svg.removeAttribute("tabindex"); L.replaceChildren(); base.replaceChildren();
      var expl = task.kind === "rot" ? explainRot(P) : explainBod(P);
      if (!ok) { dot(L, cur[0], cur[1], "bad", .2); label(P, cur[0], cur[1], cS(cur[0], cur[1]), "badt", null, .9); expl.push(" Вы поставили точку ", math(cT(cur[0], cur[1]), cS(cur[0], cur[1])), "."); }
      dot(L, A[0], A[1], "ok", .26);
      var r = result(ok, expl), act2 = mk("div", "gx-act"); act2.append(nextBtn()); r.append(act2);
      now.remove(); act.replaceWith(r); ts(r); act2.firstChild.focus({ preventScroll: true });
    });
  }
  // разбор «Найди число»: рисунок + текст
  function explainBod(P) {
    var t = task, z = t.z, w = t.w, A = t.ans, e = [];
    var ansM = math(cT(A[0], A[1]), cS(A[0], A[1]));
    function proj(a, b) { if (a) seg(P, a, b, a, 0, "prj"); if (b) seg(P, a, b, 0, b, "prj"); }
    switch (t.kind) {
      case "z":
        proj(A[0], A[1]); arrow(P, 0, 0, A[0], A[1], "okv"); label(P, A[0], A[1], cS(A[0], A[1]), "okt");
        e.push("Число ", ansM, " — точка с координатами [" + cS(A[0], 0) + "; " + cS(A[1], 0) + "]: ", math("\\operatorname{Re} z = " + A[0], "Re z = " + A[0]), " — сдвиг по оси Re, ", math("\\operatorname{Im} z = " + A[1], "Im z = " + A[1]), " — по оси Im (без i).");
        break;
      case "conj":
        arrow(P, 0, 0, z[0], z[1], "vec"); dot(P.layer, z[0], z[1], "mk", .18); label(P, z[0], z[1], "z", "act");
        seg(P, z[0], z[1], A[0], A[1], "mir"); arrow(P, 0, 0, A[0], A[1], "okv"); label(P, A[0], A[1], "z̄ = " + cS(A[0], A[1]), "okt");
        e.push("Сопряжённое число — мнимая часть меняет знак: ", math("\\overline{a + bi} = a - bi", "a + bi → a − bi"), ". На плоскости это отражение относительно оси Re: ", ansM, ".");
        break;
      case "neg":
        arrow(P, 0, 0, z[0], z[1], "vec"); dot(P.layer, z[0], z[1], "mk", .18); label(P, z[0], z[1], "z", "act");
        seg(P, z[0], z[1], A[0], A[1], "mir"); arrow(P, 0, 0, A[0], A[1], "okv"); label(P, A[0], A[1], "−z = " + cS(A[0], A[1]), "okt");
        e.push("Минус меняет знак у обеих частей: ", math("-(a + bi) = -a - bi", "−(a + bi) = −a − bi"), ". На плоскости — отражение через ноль: ", ansM, ".");
        break;
      case "dbl":
        arrow(P, 0, 0, A[0], A[1], "okv"); arrow(P, 0, 0, z[0], z[1], "vec"); dot(P.layer, z[0], z[1], "mk", .18); label(P, z[0], z[1], "z", "act");
        label(P, A[0], A[1], "2z = " + cS(A[0], A[1]), "okt");
        e.push("Умножаем обе части на 2: ", math("2" + par(z[0], z[1], true) + " = " + ansM.dataset.tex, "2" + par(z[0], z[1]) + " = " + cS(A[0], A[1])), ". Вектор тот же по направлению, но вдвое длиннее.");
        break;
      case "sum": case "diff":
        var sg = t.kind === "sum" ? 1 : -1, ww = [sg * w[0], sg * w[1]];
        arrow(P, 0, 0, z[0], z[1], "vec"); dot(P.layer, z[0], z[1], "mk", .18); label(P, z[0], z[1], "z", "act");
        arrow(P, 0, 0, ww[0], ww[1], "vec"); dot(P.layer, ww[0], ww[1], "mk", .18); label(P, ww[0], ww[1], sg > 0 ? "w" : "−w", "act");
        if (sg < 0) { dot(P.layer, w[0], w[1], "mk", .14); label(P, w[0], w[1], "w", "mut"); seg(P, w[0], w[1], ww[0], ww[1], "mir"); }
        seg(P, z[0], z[1], A[0], A[1], "pg"); seg(P, ww[0], ww[1], A[0], A[1], "pg");
        arrow(P, 0, 0, A[0], A[1], "okv"); label(P, A[0], A[1], cS(A[0], A[1]), "okt");
        var op = sg > 0 ? " + " : " - ", opS = sg > 0 ? " + " : " − ";
        e.push(sg > 0 ? "Складываем отдельно действительные и мнимые части: " : "Вычитаем отдельно действительные и мнимые части: ",
          math("(" + z[0] + op + par(w[0], 0, true) + ") + (" + z[1] + op + par(w[1], 0, true) + ")i = " + ansM.dataset.tex, "(" + z[0] + opS + par(w[0], 0) + ") + (" + z[1] + opS + par(w[1], 0) + ")i = " + cS(A[0], A[1])),
          sg > 0 ? ". На плоскости это сложение векторов — диагональ параллелограмма на z и w." : ". Вычесть w — значит прибавить −w (отражение w через ноль): диагональ параллелограмма на z и −w.");
        break;
    }
    return e;
  }
  // разбор iⁿ·z: дуга поворота от z
  function explainRot(P) {
    var t = task, z = t.z, A = t.ans, r = t.n % 4, rad = Math.hypot(z[0], z[1]), a0 = Math.atan2(z[1], z[0]);
    if (rad) P.layer.append(sv("circle", { cx: 0, cy: 0, r: rad, "class": "uc" }));
    arrow(P, 0, 0, z[0], z[1], "vec"); dot(P.layer, z[0], z[1], "mk", .18); label(P, z[0], z[1], "z", "act");
    if (r) spiral(P, rad, a0, r, 0, true);
    arrow(P, 0, 0, A[0], A[1], "okv"); label(P, A[0], A[1], cS(A[0], A[1]), "okt");
    var ir = I4[r], e = [];
    if (t.n >= 2 && t.n < 4) e.push(math(pw(t.n) + " = " + cT(ir[0], ir[1]), pwS(t.n) + " = " + cS(ir[0], ir[1])), ". ");
    if (t.n >= 4) e.push(math(pw(t.n) + " = " + pw(r) + " = " + cT(ir[0], ir[1]), pwS(t.n) + " = i" + (SUP[r] || "") + " = " + cS(ir[0], ir[1])), ", потому что " + t.n + " = 4·" + Math.floor(t.n / 4) + " + " + r + " (каждые четыре множителя i дают 1). ");
    e.push("Умножить на i — повернуть на 90° против часовой стрелки: ", math("(a + bi)\\cdot i = -b + ai", "(a + bi)·i = −b + ai"), ". ");
    e.push(r === 0 ? "Поворотов не остаётся — точка на месте: " : "Поворачиваем z " + (r === 1 ? "на 90°" : r === 2 ? "на 180°" : "на 270°") + " и получаем ", math(cT(A[0], A[1]), cS(A[0], A[1])), ".");
    return e;
  }

  // --- iⁿ: выбрать одну из четырёх точек ---
  function drawPow(root) {
    var n = task.n, q = mk("p", "gx-q");
    q.append(document.createTextNode("Чему равно"), math(pw(n), pwS(n)), document.createTextNode("?"));
    root.append(q);
    var P = plane(1, { unit: true }), svg = P.svg, L = P.layer; svg.classList.add("ro");
    svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Единичная окружность на гауссовой плоскости с точками 1, i, −1, −i");
    var NAMES = ["1", "i", "−1", "−i"], pts = [];
    I4.forEach(function (p, k) {
      var c = sv("circle", { cx: p[0], cy: -p[1], r: .11, "class": "p4" }); c.dataset.k = k; svg.append(c); pts.push(c);
      var t = sv("text", { x: p[0] * 1.32 + (k === 1 || k === 3 ? .2 : 0), y: -p[1] * 1.3 + (k === 0 || k === 2 ? .24 : 0), "class": "pl act", "font-size": (P.fs * 1.2).toFixed(3), "text-anchor": "middle", "dominant-baseline": "middle" });
      t.textContent = NAMES[k]; svg.append(t);
      c.addEventListener("click", function () { var b = opts.children[k]; if (b) b.click(); });
    });
    svg.append(L); // слой разбора — поверх точек
    var stage = mk("div", "gx-stage"); stage.append(svg); root.append(stage);
    var opts = mk("div", "gx-opts"); opts.setAttribute("role", "group"); opts.setAttribute("aria-label", "Варианты ответа");
    var right = n % 4;
    NAMES.forEach(function (nm, k) {
      var b = mk("button", "gx-opt", nm); b.type = "button";
      b.addEventListener("click", function () {
        if (task.done) return; task.done = true;
        var ok = k === right; record(task, ok);
        opts.querySelectorAll("button").forEach(function (x, j) { x.disabled = true; if (j === right) x.classList.add("good"); else if (j === k) x.classList.add("wrong"); });
        // спираль из n четвертей: не больше двух полных оборотов на рисунке
        var m = Math.floor(n / 4), shown = Math.min(m, 2) * 4 + right;
        spiral(P, .3, 0, shown || 4, .14, true);
        pts[right].setAttribute("class", "ok"); pts[right].setAttribute("r", .13);
        if (!ok) { pts[k].setAttribute("class", "bad"); }
        var e = [math(pw(n) + " = " + pw(right) + " = " + ["1", "i", "-1", "-i"][right], pwS(n) + " = i" + SUP[right] + " = " + NAMES[right]), ". Степени i повторяются по четыре: ",
          math("i^1 = i,\\ i^2 = -1,\\ i^3 = -i,\\ i^4 = 1", "i¹ = i, i² = −1, i³ = −i, i⁴ = 1"), ". Делим " + n + " на 4: " + n + " = 4·" + m + " + " + right + " — " + m + " " + turns(m) + " и ещё " + right + " " + quarter(right) + "."];
        if (m > 2) e.push(" На рисунке — два оборота спирали вместо " + m + ": остальные ничего не меняют.");
        var r = result(ok, e), act2 = mk("div", "gx-act"); act2.append(nextBtn()); r.append(act2);
        opts.after(r); ts(r); act2.firstChild.focus({ preventScroll: true });
      });
      opts.append(b);
    });
    root.append(opts);
    root.append(mk("p", "gx-help", HELP.pow));
  }
  function turns(m) { var d = m % 10, h = m % 100; return d === 1 && h !== 11 ? "полный оборот" : d >= 2 && d <= 4 && (h < 12 || h > 14) ? "полных оборота" : "полных оборотов"; }
  function quarter(r) { return r === 1 ? "четверть оборота" : r === 0 ? "четвертей" : "четверти оборота"; }

  /* ---------- значок: оси, вектор и точка ---------- */
  function icon() {
    var s = sv("svg", { viewBox: "0 0 20 20", "class": "gx-ico", "aria-hidden": "true" });
    s.append(sv("line", { x1: 1, y1: 13, x2: 19, y2: 13, "class": "ax" }), sv("line", { x1: 6, y1: 1, x2: 6, y2: 19, "class": "ax" }));
    s.append(sv("line", { x1: 6, y1: 13, x2: 14.5, y2: 5.5, "class": "v" }), sv("circle", { cx: 15, cy: 5, r: 2.4, "class": "p" }));
    return s;
  }
  // кнопка «Плоскость» — в карточке текущей темы и в карточке станции на пути курса
  var linkBtn = g("linkBtn"), renderWeek0 = g("renderWeek"), renderList0 = g("renderList"), latest = g("latest");
  function withIcon(b) { b.prepend(icon()); return b; }
  if (typeof linkBtn === "function" && typeof renderWeek0 === "function") {
    window.renderWeek = function () {
      renderWeek0.apply(this, arguments);
      var w = $("week"), btns = w && w.querySelector(".btns");
      if (btns && latest && TOPICS[latest.n]) btns.append(withIcon(linkBtn("btn soft gx-btn", HASH + latest.n, "Плоскость")));
    };
    try { window.renderWeek(); } catch (e) {}
  }
  var pcPop0 = g("pcPop");
  if (typeof linkBtn === "function" && typeof pcPop0 === "function") {
    window.pcPop = function (n, s, t) {
      var p = pcPop0.apply(this, arguments), acts = p && p.querySelector(".pc-acts");
      if (acts && t && TOPICS[n]) acts.append(withIcon(linkBtn("chip gx-btn", HASH + n, "Плоскость")));
      return p;
    };
    if (typeof renderList0 === "function" && document.querySelector("#months .pc-pop")) { try { renderList0(); } catch (e) {} }
  }

  function fromHash() { var m = /^#gauss-(\d+)$/.exec(location.hash); return m && TOPICS[+m[1]] ? +m[1] : 0; }
  window.addEventListener("hashchange", function () { var n = fromHash(); if (n) show(n); else sess = { n: 0, ok: 0, row: 0, best: 0 }; });
  if (fromHash()) show(fromHash());
})();
