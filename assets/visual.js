/* PEC · визуальный тренажёр «Единичная окружность» (окно #kruh-<тема>).
 * Кнопка «Окружность» — в карточке текущей темы и в карточке станции на пути курса (темы — в TOPICS ниже).
 * Файл НЕ генерируется gen.py — правится вручную. Его подключает assets/extras.js.
 *
 * Три режима:
 *   bod  — «Найди точку»: дан угол, студент ставит точку на окружности;
 *   hod  — «Значения»: отмечена точка, нужно выбрать sin, cos или tg;
 *   rov  — «Уравнения»: дано sin x = c или cos x = c, нужно отметить все решения на [0; 2π).
 * Все углы кратны π/12 (15°): k — номер точки, угол = k·15°.
 * Ответы и выбранный режим пишутся в localStorage "pec-vis-<линия>" (журнал ответов — на будущее, для статистики).
 */
(function () {
  "use strict";
  var LINE = /\/cvut\//.test(location.pathname) ? "ČVUT" : /\/vse\//.test(location.pathname) ? "VŠE" : "";
  if (!LINE) return;
  function g(name) { try { return (0, eval)(name); } catch (e) { return undefined; } } // const/let страницы не видны через window
  var openSheet = g("openSheet"), go = g("go"), DATA = g("DATA");
  if (typeof openSheet !== "function" || typeof go !== "function" || !DATA) return;
  // тренажёр появляется вместе с темой 14 «Goniometrické funkce»
  // какая тема — какие режимы (первый открывается сразу)
  var TOPICS = { 14: ["bod", "hod"], 15: ["rov", "bod", "hod"] };
  if (!DATA.some(function (t) { return TOPICS[t.n] && t.lekce; })) return;
  var topic = 14, mode = "bod";

  var KEY = "pec-vis-" + LINE, HASH = "kruh-", NS = "http://www.w3.org/2000/svg";
  var $ = function (id) { return document.getElementById(id); };
  var mk = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var sv = function (tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; };
  var IS_CVUT = !!g("IS_CVUT");

  /* ---------- хранение ---------- */
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!s || typeof s !== "object") s = {}; s.modes = s.modes || {}; s.log = Array.isArray(s.log) ? s.log : []; s.hint = !!s.hint; return s; }
  function save(s) { s.log = s.log.slice(-300); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var st = load();

  /* ---------- углы и значения ---------- */
  var gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; };
  var mod24 = function (k) { return ((k % 24) + 24) % 24; };
  var STD = []; for (var i = 0; i < 24; i++) if (i % 2 === 0 || i % 3 === 0) STD.push(i); // 0°, 30°, 45°, 60°, 90°…
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  // угол k·π/12 в виде дроби: [числитель при π, знаменатель]
  function frac(k) { if (k === 0) return [0, 1]; var d = gcd(k, 12); return [k / d, 12 / d]; }
  function radTex(k) {
    var f = frac(k), n = f[0], d = f[1], s = n < 0 ? "-" : ""; n = Math.abs(n);
    if (n === 0) return "0";
    var top = (n === 1 ? "" : n) + "\\pi";
    return d === 1 ? s + top : s + "\\frac{" + top + "}{" + d + "}";
  }
  function radTxt(k) {
    var f = frac(k), n = f[0], d = f[1], s = n < 0 ? "−" : ""; n = Math.abs(n);
    if (n === 0) return "0";
    return s + (n === 1 ? "" : n) + "π" + (d === 1 ? "" : "/" + d);
  }
  // точные значения: индекс в VALS
  var VALS = [
    { v: -1, tex: "-1", txt: "−1" }, { v: -Math.sqrt(3) / 2, tex: "-\\frac{\\sqrt3}{2}", txt: "−√3/2" }, { v: -Math.SQRT2 / 2, tex: "-\\frac{\\sqrt2}{2}", txt: "−√2/2" },
    { v: -0.5, tex: "-\\frac12", txt: "−1/2" }, { v: 0, tex: "0", txt: "0" }, { v: 0.5, tex: "\\frac12", txt: "1/2" },
    { v: Math.SQRT2 / 2, tex: "\\frac{\\sqrt2}{2}", txt: "√2/2" }, { v: Math.sqrt(3) / 2, tex: "\\frac{\\sqrt3}{2}", txt: "√3/2" }, { v: 1, tex: "1", txt: "1" }
  ];
  var TVALS = [
    { v: -Math.sqrt(3), tex: "-\\sqrt3", txt: "−√3" }, { v: -1, tex: "-1", txt: "−1" }, { v: -Math.sqrt(3) / 3, tex: "-\\frac{\\sqrt3}{3}", txt: "−√3/3" }, { v: 0, tex: "0", txt: "0" },
    { v: Math.sqrt(3) / 3, tex: "\\frac{\\sqrt3}{3}", txt: "√3/3" }, { v: 1, tex: "1", txt: "1" }, { v: Math.sqrt(3), tex: "\\sqrt3", txt: "√3" }, { v: null, tex: "\\text{не определён}", txt: "не определён" }
  ];
  var ang = function (k) { return k * Math.PI / 12; };
  function value(fn, k) {
    var a = ang(k), c = Math.cos(a), s = Math.sin(a);
    if (fn === "sin") return s; if (fn === "cos") return c;
    return Math.abs(c) < 1e-9 ? null : s / c;
  }
  function pick(list, v) { if (v === null) return list.length - 1; var b = 0; list.forEach(function (x, i) { if (x.v !== null && Math.abs(x.v - v) < Math.abs(list[b].v - v)) b = i; }); return b; }

  /* ---------- формулы: KaTeX страницы, без сети — текстом ---------- */
  var typeset = g("typeset");
  function math(tex, txt) { var span = mk("span", "m", txt); span.dataset.tex = tex; return span; }
  function ts(root) { if (typeof typeset === "function") try { typeset(root); } catch (e) {} }

  /* ---------- оформление ---------- */
  var css = mk("style");
  css.textContent =
    ".kx{display:grid;gap:16px}" +
    ".kx-tabs{display:flex;gap:6px;flex-wrap:wrap}" +
    ".kx-tabs .chip[aria-pressed='true']{background:var(--accent);border-color:var(--accent);color:var(--paper)}" +
    ".line-vse .kx-tabs .chip[aria-pressed='true']{background:var(--btn);border-color:var(--btn);color:var(--btn-fg)}" +
    ".kx-q{font-size:18px;line-height:1.45;margin:0;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.kx-q .katex{font-size:1.15em}" +
    ".kx-stage{position:relative;display:grid;justify-items:center}" +
    ".kx-svg{width:min(100%,360px);height:auto;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;border-radius:12px;outline:none}" +
    ".line-cvut .kx-svg{border-radius:0}" +
    ".kx-svg:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:4px}" +
    ".kx-svg.ro{cursor:default}" +
    ".kx-svg .ax{stroke:var(--muted);stroke-width:.008;opacity:.7}" +
    ".kx-svg .ci{fill:none;stroke:var(--fg);stroke-width:.016}" +
    ".kx-svg .tk{fill:var(--muted);opacity:.45}" +
    ".kx-svg .tk.std{opacity:.8}" +
    ".kx-svg .lb{fill:var(--muted);font:500 .075px/1 var(--f-body,system-ui);text-anchor:middle;dominant-baseline:middle}" +
    ".kx-svg .axl{fill:var(--muted);font:600 .08px/1 var(--f-body,system-ui)}" +
    ".kx-svg .mk{fill:var(--accent);stroke:var(--paper,#fff);stroke-width:.014}" +
    ".kx-svg .rad{stroke:var(--accent);stroke-width:.014}" +
    ".kx-svg .ok{fill:var(--ok)}.kx-svg .bad{fill:var(--bad)}" +
    ".kx-svg .okl{stroke:var(--ok);stroke-width:.014}" +
    ".kx-svg .arc{fill:none;stroke:var(--gold,#C99A00);stroke-width:.022;stroke-linecap:round}" +
    ".kx-svg .arh{fill:var(--gold,#C99A00)}" +
    ".kx-svg .prj{stroke:var(--muted);stroke-width:.01;stroke-dasharray:.03 .025}" +
    ".kx-svg .seg{stroke-width:.034;stroke-linecap:round}" +
    ".kx-svg .seg.sin{stroke:var(--bad)}.kx-svg .seg.cos{stroke:var(--accent)}" +
    ".kx-svg .lvl{stroke:var(--gold,#C99A00);stroke-width:.014;stroke-dasharray:.05 .03}" +
    ".kx-svg .cur{fill:none;stroke:var(--fg);stroke-width:.012;stroke-dasharray:.02 .02}" +
    ".kx-svg .miss{fill:none;stroke:var(--ok);stroke-width:.02;stroke-dasharray:.025 .02}" +
    ".kx-svg .xx{stroke:var(--bad);stroke-width:.022;stroke-linecap:round}" +
    ".kx-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}" +
    ".kx-opt{min-height:52px;display:grid;place-items:center;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--fg);font:inherit;cursor:pointer}" +
    ".line-cvut .kx-opt{border-radius:0}" +
    ".kx-opt:hover:not(:disabled){border-color:var(--accent)}" +
    ".kx-opt:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:2px}" +
    ".kx-opt.good{border-color:var(--ok);background:var(--ok-bg);box-shadow:inset 0 0 0 1px var(--ok)}" +
    ".kx-opt.wrong{border-color:var(--bad);background:var(--bad-bg)}" +
    ".kx-opt:disabled{cursor:default}" +
    ".kx-res{display:grid;gap:8px;padding:14px 16px;border-radius:12px;border:1px solid var(--line);background:var(--paper)}" +
    ".line-cvut .kx-res{border-radius:0}" +
    ".kx-res.good{border-color:var(--ok);background:var(--ok-bg)}.kx-res.wrong{border-color:var(--bad);background:var(--bad-bg)}" +
    ".kx-res b.v{font-size:16px}.kx-res.good b.v{color:var(--ok)}.kx-res.wrong b.v{color:var(--bad)}" +
    ".kx-res p{margin:0;line-height:1.55}" +
    ".kx-act{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
    ".kx-stat{margin:0;font-size:13px;color:var(--muted)}.kx-stat b{color:var(--fg)}" +
    ".kx-help{font-size:14px;color:var(--muted);margin:0;line-height:1.5}" +
    ".kx-hint{display:inline-flex;gap:8px;align-items:center;font-size:14px;color:var(--muted);cursor:pointer;min-height:32px}" +
    ".kx-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--muted)}.kx-leg i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}" +
    "@media (prefers-reduced-motion:no-preference){.kx-svg .mk,.kx-svg .rad{transition:transform .12s}}" +
    // значок окружности (на кнопке «Окружность»)
    ".kx-mini{width:84px;height:84px}.kx-mini .ci{fill:none;stroke:currentColor;stroke-width:.05;opacity:.85}.kx-mini .ax{stroke:currentColor;stroke-width:.025;opacity:.4}" +
    ".kx-ico{width:18px;height:18px;margin-right:8px;flex:none;vertical-align:-3px}.kx-ico .ci{fill:none;stroke:currentColor;stroke-width:.12}.kx-ico .ax{stroke:currentColor;stroke-width:.06;opacity:.5}.kx-ico .mk{fill:currentColor}.kx-ico .rad{stroke:currentColor;stroke-width:.1}.kx-ico .arc{display:none}" +
    ".kx-mini .mk{fill:var(--accent)}.kx-mini .rad{stroke:var(--accent);stroke-width:.05}.kx-mini .arc{fill:none;stroke:var(--gold,#C99A00);stroke-width:.06;stroke-linecap:round}";
  document.head.appendChild(css);

  /* ---------- окружность ---------- */
  var VB = 1.42;
  var P = function (k, r) { var a = ang(k); r = r == null ? 1 : r; return [r * Math.cos(a), -r * Math.sin(a)]; };
  function circle(o) {
    var svg = sv("svg", { viewBox: [-VB, -VB, 2 * VB, 2 * VB].join(" "), "class": "kx-svg" });
    svg.append(sv("line", { x1: -1.3, y1: 0, x2: 1.3, y2: 0, "class": "ax" }), sv("line", { x1: 0, y1: -1.3, x2: 0, y2: 1.3, "class": "ax" }));
    var xl = sv("text", { x: 1.3, y: -.05, "class": "axl", "text-anchor": "end" }); xl.textContent = "cos"; svg.append(xl);
    var yl = sv("text", { x: .05, y: -1.26, "class": "axl" }); yl.textContent = "sin"; svg.append(yl);
    [[1, 0, "1", .07, .1], [-1, 0, "−1", -.1, .1], [0, -1, "1", -.08, -.06], [0, 1, "−1", -.1, .1]].forEach(function (p) {
      var t = sv("text", { x: p[0] + p[3], y: p[1] + p[4], "class": "axl", "font-size": ".07" }); t.textContent = p[2]; svg.append(t);
    });
    svg.append(sv("circle", { cx: 0, cy: 0, r: 1, "class": "ci" }));
    for (var k = 0; k < 24; k++) { var q = P(k); svg.append(sv("circle", { cx: q[0], cy: q[1], r: STD.indexOf(k) >= 0 ? .022 : .013, "class": "tk" + (STD.indexOf(k) >= 0 ? " std" : "") })); }
    if (o && o.hint) STD.forEach(function (k) {
      var q = P(k, 1.2), t = sv("text", { x: q[0], y: q[1], "class": "lb" }); t.textContent = radTxt(k); svg.append(t);
    });
    var layer = sv("g", {}); svg.append(layer);
    return { svg: svg, layer: layer };
  }
  // точка экрана → номер ближайшей точки окружности (шаг 15°)
  function kAt(svg, e) {
    var m = svg.getScreenCTM(); if (!m) return null;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(m.inverse());
    if (Math.hypot(p.x, p.y) < .25) return null;
    return mod24(Math.round(Math.atan2(-p.y, p.x) / (Math.PI / 12)));
  }
  function point(layer, k, cls, r) { var q = P(k); var c = sv("circle", { cx: q[0], cy: q[1], r: r || .055, "class": cls || "mk" }); layer.append(c); return c; }
  function radius(layer, k, cls) { var q = P(k); var l = sv("line", { x1: 0, y1: 0, x2: q[0], y2: q[1], "class": cls || "rad" }); layer.append(l); return l; }
  // дуга от 0 до угла k (можно отрицательный и больше оборота): спираль, чтобы были видны обороты
  function arc(layer, k, animate) {
    var th = ang(k), n = Math.max(24, Math.ceil(Math.abs(th) / (Math.PI / 48))), pts = [];
    for (var i = 0; i <= n; i++) { var t = th * i / n, r = .2 + .07 * Math.abs(t) / (2 * Math.PI); pts.push([r * Math.cos(t), -r * Math.sin(t)]); }
    var d = "M" + pts.map(function (p) { return p[0].toFixed(4) + " " + p[1].toFixed(4); }).join(" L");
    var path = sv("path", { d: d, "class": "arc" }); layer.append(path);
    // наконечник стрелки по направлению движения
    var a = pts[pts.length - 1], b = pts[pts.length - 2], dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    var s = .05, head = sv("path", { d: "M" + a[0] + " " + a[1] + " L" + (a[0] - s * dx + s * .6 * dy) + " " + (a[1] - s * dy - s * .6 * dx) + " L" + (a[0] - s * dx - s * .6 * dy) + " " + (a[1] - s * dy + s * .6 * dx) + " Z", "class": "arh" });
    layer.append(head);
    if (animate && path.getTotalLength && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = len; head.style.opacity = 0;
      path.getBoundingClientRect();
      path.style.transition = "stroke-dashoffset " + Math.min(1.6, .5 + Math.abs(th) / 8).toFixed(2) + "s ease-in-out"; path.style.strokeDashoffset = 0;
      setTimeout(function () { head.style.transition = "opacity .2s"; head.style.opacity = 1; }, Math.min(1600, 500 + Math.abs(th) / 8 * 1000));
    }
  }

  /* ---------- задачи ---------- */
  // «Найди точку»: обычный угол, отрицательный, больше оборота или в градусах
  function genBod() {
    var k = rnd(STD), r = Math.random(), shown = k, deg = false;
    if (r < .25) shown = k === 0 ? -12 : k - 24;                       // отрицательный
    else if (r < .4) shown = k + 24;                                    // больше полного оборота
    else if (r < .6 && LINE === "VŠE" || r < .5) deg = true;            // в градусах
    if (shown === 0 && !deg) shown = rnd([24, -24, 0]);
    return { mode: "bod", k: mod24(shown), shown: shown, deg: deg };
  }
  function genHod() {
      return { mode: "hod", k: rnd(STD), fn: rnd(["sin", "cos", "sin", "cos", "tg"]) };
  }
  function genRov() {
    var fn = rnd(["sin", "cos"]), vi = rnd([0, 1, 2, 3, 4, 5, 6, 7, 8]), c = VALS[vi].v, sol = [];
    for (var k = 0; k < 24; k++) if (Math.abs(value(fn, k) - c) < 1e-9) sol.push(k);
    return { mode: "rov", fn: fn, vi: vi, sol: sol };
  }
  var GEN = { bod: genBod, hod: genHod, rov: genRov };
  var MODES = [["bod", "Найди точку"], ["hod", "Значения"], ["rov", "Уравнения"]];
  var HELP = {
    bod: "Нажмите на окружность или перетащите точку, потом «Проверить». С клавиатуры: стрелки двигают точку, Enter — проверить.",
    hod: "Посмотрите, где точка: sin — её высота (ось y), cos — сдвиг вправо-влево (ось x), tg = sin / cos.",
    rov: "Отметьте на окружности все решения на промежутке [0; 2π): нажмите на точку, повторное нажатие снимает отметку. С клавиатуры: стрелки двигают рамку, пробел отмечает."
  };

  function record(task, ok) {
    st = load(); st.log.push({ t: Date.now(), m: task.mode, ok: !!ok }); save(st);
    sess.n++; if (ok) { sess.ok++; sess.row++; sess.best = Math.max(sess.best, sess.row); } else sess.row = 0;
  }
  var sess = { n: 0, ok: 0, row: 0, best: 0 };

  /* ---------- окно ---------- */
  var body = null, task = null;
  function show(n) {
    topic = n; var t = DATA.find(function (x) { return x.n === n; });
    openSheet("Тема " + n + " · " + (t ? t.name : ""), "Тренажёр: единичная окружность");
    body = $("sbody"); st = load();
    mode = TOPICS[n].indexOf(st.modes[n]) >= 0 ? st.modes[n] : TOPICS[n][0];
    task = GEN[mode]();
    draw();
  }
  function draw() {
    body.replaceChildren();
    var root = mk("div", "kx");
    // режимы
    var tabs = mk("div", "kx-tabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Режим");
    MODES.filter(function (m) { return TOPICS[topic].indexOf(m[0]) >= 0; }).forEach(function (m) {
      var b = mk("button", "chip", m[1]); b.type = "button"; b.setAttribute("aria-pressed", String(mode === m[0]));
      b.addEventListener("click", function () { if (mode === m[0]) return; mode = m[0]; st = load(); st.modes[topic] = mode; save(st); task = GEN[mode](); draw(); });
      tabs.append(b);
    });
    root.append(tabs);
    var stat = mk("p", "kx-stat");
    stat.innerHTML = (sess.n ? "Сейчас: верно <b>" + sess.ok + "</b> из " + sess.n : "Задачи бесконечные — решайте, сколько хочется") + (sess.row > 1 ? " · подряд <b>" + sess.row + "</b>" : "") + (sess.best > 2 ? " · рекорд <b>" + sess.best + "</b>" : "");
    root.append(stat);
    ({ bod: drawBod, hod: drawHod, rov: drawRov })[task.mode](root);
    body.append(root); ts(root);
  }
  function hintToggle(onChange) {
    var l = mk("label", "kx-hint"), c = mk("input"); c.type = "checkbox"; c.checked = st.hint;
    c.addEventListener("change", function () { st = load(); st.hint = c.checked; save(st); onChange(); });
    l.append(c, document.createTextNode("подписать углы")); return l;
  }
  function result(ok, parts) {
    var r = mk("div", "kx-res " + (ok ? "good" : "wrong")); r.setAttribute("tabindex", "-1");
    r.append(mk("b", "v", ok ? "Верно" : "Неверно"));
    var p = mk("p"); parts.forEach(function (x) { p.append(typeof x === "string" ? document.createTextNode(x) : x); }); r.append(p);
    return r;
  }
  function nextBtn() {
    var b = mk("button", "btn", "Следующая задача"); b.type = "button";
    b.addEventListener("click", function () { task = GEN[mode](); draw(); var s = body.querySelector(".kx-svg:not(.ro), .kx-opt"); if (s) s.focus(); });
    return b;
  }
  var angleMath = function (t) { return t.deg ? math(t.shown * 15 + "^\\circ", t.shown * 15 + "°") : math(radTex(t.shown), radTxt(t.shown)); };

  // --- 1. найди точку ---
  function drawBod(root) {
    var q = mk("p", "kx-q"); q.append(document.createTextNode("Где на окружности угол"), angleMath(task), document.createTextNode("?")); root.append(q);
    var stage = mk("div", "kx-stage"), C = circle({ hint: st.hint }), svg = C.svg, L = C.layer;
    svg.setAttribute("tabindex", "0"); svg.setAttribute("role", "slider"); svg.setAttribute("aria-label", "Точка на окружности");
    svg.setAttribute("aria-valuemin", "0"); svg.setAttribute("aria-valuemax", "345");
    stage.append(svg); root.append(stage);
    var cur = task.cur == null ? null : task.cur, rl = null, pt = null;
    function place(k) {
      if (task.done) return;
      cur = task.cur = k; L.replaceChildren(); rl = radius(L, k); pt = point(L, k);
      svg.setAttribute("aria-valuenow", String(k * 15)); svg.setAttribute("aria-valuetext", k * 15 + "°, " + radTxt(k));
      check.disabled = false;
    }
    var drag = false;
    svg.addEventListener("pointerdown", function (e) { if (task.done) return; var k = kAt(svg, e); if (k == null) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} place(k); });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; var k = kAt(svg, e); if (k != null && k !== cur) place(k); });
    svg.addEventListener("pointerup", function () { drag = false; });
    svg.addEventListener("keydown", function (e) {
      if (task.done) return;
      if (/^Arrow(Left|Up)$/.test(e.key)) { e.preventDefault(); place(mod24((cur == null ? 0 : cur) + 1)); }
      else if (/^Arrow(Right|Down)$/.test(e.key)) { e.preventDefault(); place(mod24((cur == null ? 0 : cur) - 1)); }
      else if (e.key === "Enter" && cur != null) { e.preventDefault(); check.click(); }
    });
    var act = mk("div", "kx-act"), check = mk("button", "btn", "Проверить"); check.type = "button"; check.disabled = cur == null;
    act.append(check, hintToggle(draw)); root.append(act);
    root.append(mk("p", "kx-help", HELP.bod));
    if (cur != null) place(cur);
    check.addEventListener("click", function () {
      if (cur == null || task.done) return;
      var ok = cur === task.k; task.done = true; record(task, ok);
      svg.classList.add("ro"); svg.removeAttribute("tabindex");
      L.replaceChildren(); arc(L, task.shown, true);
      if (!ok) { point(L, cur, "bad", .05); }
      radius(L, task.k, "okl"); point(L, task.k, "ok", .06);
      var expl = [], sh = task.shown, k = task.k;
      if (task.deg) expl.push(math(sh * 15 + "^\\circ = " + radTex(sh), sh * 15 + "° = " + radTxt(sh)), ". ");
      if (sh < 0) expl.push("Отрицательный угол откладываем от оси x по часовой стрелке. ");
      else if (sh > 0) expl.push("Угол откладываем от оси x против часовой стрелки. ");
      if (Math.abs(sh) >= 24 && sh !== k) {
        var turns = Math.trunc(sh / 24);
        expl.push(math(radTex(sh) + " = " + (turns > 0 ? radTex(24 * turns) + " + " + radTex(sh - 24 * turns) : radTex(sh - 24 * turns) + " - " + radTex(-24 * turns)), radTxt(sh)), " — " + (Math.abs(turns) === 1 ? "полный оборот" : Math.abs(turns) + " оборота") + " и ещё " + radTxt(sh - 24 * turns) + ". ");
      }
      if (sh < 0) expl.push("Это та же точка, что и ", math(radTex(k), radTxt(k)), ", потому что ", math(radTex(sh) + " + 2\\pi = " + radTex(sh + 24), radTxt(sh) + " + 2π = " + radTxt(sh + 24)), ". ");
      if (!ok) expl.push("Вы поставили точку на ", math(radTex(cur), radTxt(cur)), " (" + cur * 15 + "°).");
      var r = result(ok, expl); var act2 = mk("div", "kx-act"); act2.append(nextBtn()); r.append(act2);
      act.replaceWith(r); ts(r); act2.firstChild.focus();
    });
  }

  // --- 2. значения ---
  function drawHod(root) {
    var fn = task.fn, list = fn === "tg" ? TVALS : VALS, right = pick(list, value(fn, task.k));
    var q = mk("p", "kx-q"); q.append(document.createTextNode("Точка отмечена на окружности. Чему равен"), math("\\" + (fn === "tg" ? "operatorname{tg}" : fn) + "\\," + radTex(task.k), fn + " " + radTxt(task.k)), document.createTextNode("?"));
    root.append(q);
    var stage = mk("div", "kx-stage"), C = circle({ hint: false }), svg = C.svg, L = C.layer; svg.classList.add("ro");
    svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Единичная окружность, отмечена точка угла " + radTxt(task.k) + " (" + task.k * 15 + "°)");
    radius(L, task.k); point(L, task.k);
    var al = sv("text", { x: P(task.k, 1.2)[0], y: P(task.k, 1.2)[1], "class": "lb", "font-size": ".085" }); al.textContent = radTxt(task.k); L.append(al);
    stage.append(svg); root.append(stage);
    var opts = mk("div", "kx-opts"); opts.setAttribute("role", "group"); opts.setAttribute("aria-label", "Варианты ответа");
    list.forEach(function (v, i) {
      var b = mk("button", "kx-opt"); b.type = "button"; b.append(math(v.tex, v.txt)); b.setAttribute("aria-label", v.txt);
      b.addEventListener("click", function () {
        if (task.done) return; task.done = true;
        var ok = i === right; record(task, ok);
        opts.querySelectorAll("button").forEach(function (x, j) { x.disabled = true; if (j === right) x.classList.add("good"); else if (j === i) x.classList.add("wrong"); });
        // проекции: cos — по оси x, sin — по оси y
        var p = P(task.k);
        L.append(sv("line", { x1: p[0], y1: p[1], x2: p[0], y2: 0, "class": "prj" }), sv("line", { x1: p[0], y1: p[1], x2: 0, y2: p[1], "class": "prj" }));
        L.append(sv("line", { x1: 0, y1: 0, x2: p[0], y2: 0, "class": "seg cos" }), sv("line", { x1: 0, y1: 0, x2: 0, y2: p[1], "class": "seg sin" }));
        point(L, task.k);
        var s = VALS[pick(VALS, value("sin", task.k))], c = VALS[pick(VALS, value("cos", task.k))];
        var expl = ["Точка ", math(radTex(task.k), radTxt(task.k)), " имеет координаты ", math("\\left[" + c.tex + ";\\ " + s.tex + "\\right]", "[" + c.txt + "; " + s.txt + "]"), ": cos — координата x (отрезок на оси x), sin — координата y (отрезок на оси y). "];
        if (fn === "tg") expl.push(value("tg", task.k) === null ? "tg = sin / cos, а cos здесь 0 — на ноль делить нельзя, tg не определён." : "", value("tg", task.k) === null ? "" : math("\\operatorname{tg} = \\frac{\\sin}{\\cos} = " + list[right].tex, "tg = sin/cos = " + list[right].txt), value("tg", task.k) === null ? "" : ".");
        var r = result(ok, expl), leg = mk("div", "kx-leg");
        leg.innerHTML = '<span><i style="background:var(--accent)"></i>cos (x)</span><span><i style="background:var(--bad)"></i>sin (y)</span>';
        var act2 = mk("div", "kx-act"); act2.append(nextBtn()); r.append(leg, act2);
        opts.after(r); ts(r); act2.firstChild.focus();
      });
      opts.append(b);
    });
    root.append(opts);
    root.append(mk("p", "kx-help", HELP.hod));
  }

  // --- 3. уравнения ---
  function drawRov(root) {
    var fn = task.fn, c = VALS[task.vi];
    var q = mk("p", "kx-q"); q.append(document.createTextNode("Отметьте все решения уравнения"), math("\\" + fn + " x = " + c.tex, fn + " x = " + c.txt), document.createTextNode("на промежутке"), math("[0;\\,2\\pi)", "[0; 2π)"));
    root.append(q);
    var stage = mk("div", "kx-stage"), C = circle({ hint: st.hint }), svg = C.svg, L = C.layer;
    svg.setAttribute("tabindex", "0"); svg.setAttribute("role", "application"); svg.setAttribute("aria-label", "Окружность: стрелки двигают рамку, пробел отмечает точку");
    stage.append(svg); root.append(stage);
    var sel = task.sel = task.sel || {}, cursor = 0, kb = false;
    function paint() {
      L.replaceChildren();
      Object.keys(sel).forEach(function (k) { point(L, +k); });
      if (kb && !task.done) { var p = P(cursor); L.append(sv("circle", { cx: p[0], cy: p[1], r: .085, "class": "cur" })); }
      check.disabled = !Object.keys(sel).length;
      var n = Object.keys(sel).length; svg.setAttribute("aria-description", n ? "Отмечено: " + Object.keys(sel).map(function (k) { return radTxt(+k); }).join(", ") : "Ничего не отмечено");
    }
    function toggle(k) { if (task.done) return; if (sel[k]) delete sel[k]; else sel[k] = 1; paint(); }
    svg.addEventListener("pointerup", function (e) { var k = kAt(svg, e); if (k != null) { kb = false; toggle(k); } });
    svg.addEventListener("keydown", function (e) {
      if (task.done) return;
      if (/^Arrow(Left|Up)$/.test(e.key)) { e.preventDefault(); kb = true; cursor = mod24(cursor + 1); paint(); }
      else if (/^Arrow(Right|Down)$/.test(e.key)) { e.preventDefault(); kb = true; cursor = mod24(cursor - 1); paint(); }
      else if (e.key === " ") { e.preventDefault(); kb = true; toggle(cursor); }
      else if (e.key === "Enter" && !check.disabled) { e.preventDefault(); check.click(); }
    });
    var act = mk("div", "kx-act"), check = mk("button", "btn", "Проверить"); check.type = "button";
    act.append(check, hintToggle(draw)); root.append(act);
    root.append(mk("p", "kx-help", HELP.rov));
    paint();
    check.addEventListener("click", function () {
      if (task.done) return; task.done = true;
      var picked = Object.keys(sel).map(Number), ok = picked.length === task.sol.length && task.sol.every(function (k) { return sel[k]; });
      record(task, ok); svg.classList.add("ro"); svg.removeAttribute("tabindex");
      L.replaceChildren();
      // прямая y = c (для sin) или x = c (для cos)
      var v = c.v;
      if (fn === "sin") L.append(sv("line", { x1: -1.3, y1: -v, x2: 1.3, y2: -v, "class": "lvl" }));
      else L.append(sv("line", { x1: v, y1: -1.3, x2: v, y2: 1.3, "class": "lvl" }));
      task.sol.forEach(function (k) {
        radius(L, k, "okl");
        if (sel[k]) point(L, k, "ok", .06); else { var p = P(k); L.append(sv("circle", { cx: p[0], cy: p[1], r: .07, "class": "miss" })); point(L, k, "ok", .04); }
        var lp = P(k, 1.22), t = sv("text", { x: lp[0], y: lp[1], "class": "lb", "font-size": ".085", fill: "var(--ok)" }); t.textContent = radTxt(k); L.append(t);
      });
      picked.forEach(function (k) {
        if (task.sol.indexOf(k) >= 0) return; var p = P(k), d = .045;
        L.append(sv("line", { x1: p[0] - d, y1: p[1] - d, x2: p[0] + d, y2: p[1] + d, "class": "xx" }), sv("line", { x1: p[0] - d, y1: p[1] + d, x2: p[0] + d, y2: p[1] - d, "class": "xx" }));
      });
      var expl = [];
      expl.push(fn === "sin" ? "sin — это координата y точки: проводим прямую " : "cos — это координата x точки: проводим прямую ", math((fn === "sin" ? "y = " : "x = ") + c.tex, (fn === "sin" ? "y = " : "x = ") + c.txt),
        task.sol.length === 1 ? " — она касается окружности в одной точке. " : " — она пересекает окружность в двух точках. ");
      // x = a + 2kπ; при a = 0 — просто 2kπ (не «0 + 2kπ»)
      var per = function (k, tex, txt) { return k === 0 ? [tex, txt] : [radTex(k) + " + " + tex, radTxt(k) + " + " + txt]; };
      var gen = task.sol.map(function (k) { return per(k, "2k\\pi", "2kπ")[0]; }).join(",\\quad x = ");
      var genT = task.sol.map(function (k) { return per(k, "2k\\pi", "2kπ")[1]; }).join(", x = ");
      // sin x = 0 и cos x = 0: две точки напротив друг друга — короче записать через kπ
      if (task.sol.length === 2 && task.sol[1] - task.sol[0] === 12) { var h = per(task.sol[0], "k\\pi", "kπ"); gen = h[0]; genT = h[1]; }
      expl.push("Все решения: ", math("x = " + gen + ",\\ k \\in \\mathbb{Z}", "x = " + genT + ", k ∈ Z"), ".");
      if (!ok) {
        var miss = task.sol.filter(function (k) { return !sel[k]; }).length, extra = picked.filter(function (k) { return task.sol.indexOf(k) < 0; }).length;
        expl.push(" " + (miss ? "Пропущено: " + miss + " (обведены пунктиром). " : "") + (extra ? "Лишние: " + extra + " (крестики)." : ""));
      }
      var r = result(ok, expl), act2 = mk("div", "kx-act"); act2.append(nextBtn()); r.append(act2);
      act.replaceWith(r); ts(r); act2.firstChild.focus();
    });
  }

  /* ---------- значок окружности ---------- */
  function mini() {
    var s = sv("svg", { viewBox: "-1.25 -1.25 2.5 2.5", "class": "kx-mini", "aria-hidden": "true" });
    s.append(sv("line", { x1: -1.2, y1: 0, x2: 1.2, y2: 0, "class": "ax" }), sv("line", { x1: 0, y1: -1.2, x2: 0, y2: 1.2, "class": "ax" }), sv("circle", { cx: 0, cy: 0, r: 1, "class": "ci" }));
    var p = P(5); s.append(sv("path", { d: "M.35 0 A.35 .35 0 0 0 " + (.35 * Math.cos(ang(5))).toFixed(3) + " " + (-.35 * Math.sin(ang(5))).toFixed(3), "class": "arc" }));
    s.append(sv("line", { x1: 0, y1: 0, x2: p[0], y2: p[1], "class": "rad" }), sv("circle", { cx: p[0], cy: p[1], r: .11, "class": "mk" }));
    return s;
  }
  // кнопка «Окружность» — в карточке текущей темы и в карточке станции на пути курса
  var linkBtn = g("linkBtn"), renderWeek0 = g("renderWeek"), renderList0 = g("renderList"), latest = g("latest");
  function btnIcon(b) { var m = mini(); m.setAttribute("class", "kx-ico"); b.prepend(m); return b; }
  if (typeof linkBtn === "function" && typeof renderWeek0 === "function") {
    window.renderWeek = function () {
      renderWeek0.apply(this, arguments);
      var w = $("week"), btns = w && w.querySelector(".btns");
      if (btns && latest && TOPICS[latest.n]) btns.append(btnIcon(linkBtn("btn soft kx-btn", HASH + latest.n, "Окружность")));
    };
    try { window.renderWeek(); } catch (e) {}
  }
  var pcPop0 = g("pcPop");
  if (typeof linkBtn === "function" && typeof pcPop0 === "function") {
    // «Путь курса»: чип в карточке станции (pcPop вызывается из pcStation — перехватываем глобальную функцию)
    window.pcPop = function (n, st, t) {
      var p = pcPop0.apply(this, arguments), acts = p && p.querySelector(".pc-acts");
      if (acts && t && TOPICS[n]) acts.append(btnIcon(linkBtn("chip kx-btn", HASH + n, "Окружность")));
      return p;
    };
    if (typeof renderList0 === "function" && document.querySelector("#months .pc-pop")) { try { renderList0(); } catch (e) {} }
  } else if (typeof linkBtn === "function" && typeof renderList0 === "function") {
    // старая разметка: список тем по месяцам
    window.renderList = function () {
      renderList0.apply(this, arguments);
      document.querySelectorAll("#months .tl-row").forEach(function (row) {
        var n = parseInt((row.querySelector(".n") || {}).textContent, 10), seg = row.querySelector(".seg");
        if (TOPICS[n] && seg) seg.append(linkBtn("chip", HASH + n, "Окружность"));
      });
    };
    try { window.renderList(); } catch (e) {}
  }

  function fromHash() { var m = /^#kruh-(\d+)$/.exec(location.hash); return m && TOPICS[+m[1]] ? +m[1] : 0; }
  window.addEventListener("hashchange", function () { var n = fromHash(); if (n) show(n); else sess = { n: 0, ok: 0, row: 0, best: 0 }; });
  if (fromHash()) show(fromHash());
})();
