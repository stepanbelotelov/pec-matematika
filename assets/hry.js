/* PEC · тренажёры тем 1–18 (окно #hra-<тема>).
 * Кнопка «Тренажёр» — в карточке станции на пути курса и в карточке текущей темы (темы — в TOPICS ниже).
 * У тем 14–15 есть ещё visual.js («Окружность»), у 16–17 — gauss.js («Плоскость»): здесь то, чего там нет.
 * Файл НЕ генерируется gen.py — правится вручную. Его подключает assets/extras.js.
 *
 * Режимы (задачи генерируются случайно, бесконечно):
 *   venn — «Диаграммы Венна»: закрасить A ∩ B, (A ∪ B) ∖ C … (тема 1);
 *   int  — «Интервалы»: отметить на прямой A ∩ B, A ∪ B, A ∖ B (тема 1);
 *   mocn — «Степени»: упростить до одной степени (тема 2);
 *   sous — «Точка пересечения»: решение системы — точка на сетке (тема 3);
 *   viet — «Теорема Виета»: корни по уравнению и уравнение по корням (тема 3);
 *   par  — «Подбери параметр»: ползунок, график меняется на глазах (тема 4);
 *   abs  — «Модуль: точки»: отметить корни |x − a| = r … на прямой (тема 5);
 *   inq  — «Метод интервалов»: отметить решение неравенства на прямой (тема 6);
 *   abq  — «Модуль: неравенства» (тема 7);
 *   kor  — «Лишний корень»: какие кандидаты — настоящие корни (темы 8, 13);
 *   irq, exq, lnq — неравенства с корнем, показательные, логарифмические (темы 8, 11, 13);
 *   graf — «Узнай график»: формула ↔ график (темы 9, 10, 12);
 *   baze — «Одно основание» (тема 11); lval — «Значения логарифмов» (тема 12);
 *   hper, kvad — «Значения и период», «По четверти» (тема 14; там же graf для sin и cos);
 *   gneq, poc — неравенства с sin и cos на ⟨0; 2π⟩, «Сколько решений» (тема 15);
 *   kalk, kvr — «Вычисления», «Квадратные уравнения» в C (тема 16);
 *   gtv, moiv — «Модуль и угол», «Формула Муавра» (тема 17);
 *   clen, vzor, mono — «Вычисли член», «Узнай формулу», «Растёт или убывает» (тема 18).
 * Ответы и выбранный режим пишутся в localStorage "pec-hry-<линия>".
 * Для проверки генераторов: ?hrytest в адресе → window.__hry.
 */
(function () {
  "use strict";
  var LINE = /\/cvut\//.test(location.pathname) ? "ČVUT" : /\/vse\//.test(location.pathname) ? "VŠE" : "";
  if (!LINE) return;
  function g(name) { try { return (0, eval)(name); } catch (e) { return undefined; } } // const/let страницы не видны через window
  var openSheet = g("openSheet"), go = g("go"), DATA = g("DATA");
  if (typeof openSheet !== "function" || typeof go !== "function" || !DATA) return;
  // какая тема — какие режимы (первый открывается сразу)
  var TOPICS = { 1: ["venn", "int"], 2: ["mocn"], 3: ["sous", "viet"], 4: ["par"], 5: ["abs"], 6: ["inq"], 7: ["abq"], 8: ["kor", "irq"],
    9: ["graf"], 10: ["graf"], 11: ["baze", "exq"], 12: ["lval", "graf"], 13: ["lkor", "lnq"],
    14: ["graf", "hper", "kvad"], 15: ["gneq", "poc"], 16: ["kalk", "kvr"], 17: ["gtv", "moiv"], 18: ["clen", "vzor", "mono"] };
  var MODES = { venn: "Диаграммы Венна", int: "Интервалы", mocn: "Степени", sous: "Точка пересечения", viet: "Теорема Виета", par: "Подбери параметр",
    abs: "Модуль: точки", inq: "Метод интервалов", abq: "Модуль: неравенства", kor: "Лишний корень", irq: "Неравенства с корнем", graf: "Узнай график",
    baze: "Одно основание", exq: "Неравенства", lval: "Значения логарифмов", lkor: "Проверка ОДЗ", lnq: "Неравенства",
    hper: "Значения и период", kvad: "По четверти", gneq: "Неравенства", poc: "Сколько решений", kalk: "Вычисления", kvr: "Квадратные уравнения", gtv: "Модуль и угол", moiv: "Формула Муавра",
    clen: "Вычисли член", vzor: "Узнай формулу", mono: "Растёт или убывает" };
  if (!DATA.some(function (t) { return TOPICS[t.n] && t.lekce; })) return;
  var topic = 1, mode = "venn";

  var KEY = "pec-hry-" + LINE, HASH = "hra-", NS = "http://www.w3.org/2000/svg";
  var $ = function (id) { return document.getElementById(id); };
  var mk = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var sv = function (tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; };
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var uid = 0;

  /* ---------- хранение ---------- */
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!s || typeof s !== "object") s = {}; s.modes = s.modes || {}; s.log = Array.isArray(s.log) ? s.log : []; return s; }
  function save(s) { s.log = s.log.slice(-300); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var st = load();

  /* ---------- числа и запись ---------- */
  var nS = function (x) { return x < 0 ? "−" + (-x) : String(x); };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Q(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var d = gcd(p, q); return { p: p / d, q: q / d, v: p / q }; }
  function qT(r) { return r.q === 1 ? String(r.p) : (r.p < 0 ? "-" : "") + "\\frac{" + Math.abs(r.p) + "}{" + r.q + "}"; }
  function qS(r) { return r.q === 1 ? nS(r.p) : (r.p < 0 ? "−" : "") + Math.abs(r.p) + "/" + r.q; }
  function P(p, q) { var r = Q(p, q); return { v: r.v, s: qS(r), t: qT(r), p: r.p, q: r.q }; }
  // 3 + 4 − 6 из списка слагаемых
  function sumT(a, tex) { return a.map(function (x, i) { return i ? (x < 0 ? (tex ? " - " : " − ") + (-x) : " + " + x) : (tex ? String(x) : nS(x)); }).join(""); }
  // коэффициент при x: «», «-», «3»
  function coefT(k) { return k === 1 ? "" : k === -1 ? "-" : String(k); }
  // kx + q без «1x», «+ −3», «+ 0»
  function lin(k, q, tex, v) {
    v = v || "x"; var m = tex ? "-" : "−", s = "";
    if (k) s = (k < 0 ? m : "") + (Math.abs(k) === 1 ? "" : Math.abs(k)) + v;
    if (q) s += s ? (q < 0 ? " " + m + " " : " + ") + Math.abs(q) : (q < 0 ? m + (-q) : String(q));
    return s || "0";
  }
  var fac = function (a, tex) { return lin(1, -a, tex); }; // x − a
  var pfac = function (a, tex) { return a ? (tex ? "\\left(" + fac(a, true) + "\\right)" : "(" + fac(a) + ")") : "x"; };
  var REL = { "<": ["<", "<"], ">": [">", ">"], le: ["\\le", "≤"], ge: ["\\ge", "≥"] };
  var FLIP = { "<": ">", ">": "<", le: "ge", ge: "le" };
  var STRICT = function (r) { return r === "<" || r === ">"; };
  function cmp(v, r) { return r === "<" ? v < 0 : r === ">" ? v > 0 : r === "le" ? v <= 0 : v >= 0; }
  var sgn = function (v) { return v > 0 ? "+" : "−"; };

  /* ---------- формулы: KaTeX страницы, без сети — текстом ---------- */
  var typeset = g("typeset");
  function math(tex, txt) { var span = mk("span", "m", txt); span.dataset.tex = tex; return span; }
  function ts(root) { if (typeof typeset === "function") try { typeset(root); } catch (e) {} }
  function para(parts, cls) { var p = mk("p", cls || "hx-q"); parts.forEach(function (x) { if (x != null && x !== "") p.append(typeof x === "string" ? document.createTextNode(x) : x); }); return p; }

  /* ---------- оформление ---------- */
  var css = mk("style");
  css.textContent =
    ".hx{display:grid;gap:16px}" +
    ".hx-tabs{display:flex;gap:6px;flex-wrap:wrap}" +
    ".hx-tabs .chip[aria-pressed='true']{background:var(--accent);border-color:var(--accent);color:var(--paper)}" +
    ".line-vse .hx-tabs .chip[aria-pressed='true']{background:var(--btn);border-color:var(--btn);color:var(--btn-fg)}" +
    ".hx-q{font-size:18px;line-height:1.5;margin:0}" +
    ".hx-q .m{white-space:nowrap}" +
    ".hx-sub{font-size:15px;line-height:1.5;margin:0;color:var(--muted)}" +
    ".hx-stage{display:grid;justify-items:center;gap:6px}" +
    ".hx-cap{margin:6px 0 0;font-size:13px;color:var(--muted);font-weight:600}" +
    ".hx svg{user-select:none;-webkit-user-select:none}" +
    ".hx-nl{width:min(100%,420px);height:auto;overflow:visible}" +
    ".hx-nl .ax{stroke:var(--muted);stroke-width:1.4}.hx-nl .axh{fill:var(--muted)}" +
    ".hx-nl .hit{fill:transparent}.hx-nl .it{outline:none}.hx-nl.live .it{cursor:pointer}" +
    ".hx-nl .bar{stroke:transparent;stroke-width:8}" +
    ".hx-nl.live .it:hover .bar{stroke:var(--accent);stroke-opacity:.28}" +
    ".hx-nl .on .bar,.hx-nl.live .on:hover .bar{stroke:var(--accent);stroke-opacity:1}" +
    ".hx-nl .on.ok .bar{stroke:var(--ok)}.hx-nl .on.bad .bar{stroke:var(--bad)}" +
    ".hx-nl .bad:not(.on) .bar{stroke:var(--bad);stroke-dasharray:6 5;stroke-width:4}" +
    ".hx-nl .pt{fill:var(--paper);stroke:var(--muted);stroke-width:2}" +
    ".hx-nl .on .pt{fill:var(--accent);stroke:var(--accent)}.hx-nl .on.ok .pt{fill:var(--ok);stroke:var(--ok)}.hx-nl .on.bad .pt{fill:var(--bad);stroke:var(--bad)}" +
    ".hx-nl .bad:not(.on) .pt{stroke:var(--bad);stroke-width:2.6}" +
    ".hx-nl .it:focus-visible .hit{fill:var(--gold,#E0C15A);fill-opacity:.35}" +
    ".hx-nl .lb{fill:var(--fg);font:600 14px var(--f-body,system-ui);text-anchor:middle}" +
    ".hx-nl .sg{fill:var(--muted);font:700 17px var(--f-body,system-ui);text-anchor:middle}" +
    ".hx-nl .tk{stroke:var(--muted);stroke-width:1.2}.hx-nl .tl{fill:var(--muted);font:12px var(--f-body,system-ui);text-anchor:middle}" +
    ".hx-nl .cur{fill:none;stroke:var(--gold,#C99A00);stroke-width:2;stroke-dasharray:3 3}" +
    ".hx-nl .d{fill:var(--accent)}.hx-nl .d.ok{fill:var(--ok)}.hx-nl .d.bad{fill:var(--bad)}.hx-nl .d.miss{fill:var(--paper);stroke:var(--ok);stroke-width:2.4}" +
    ".hx-nl .br{fill:none;stroke:var(--gold,#C99A00);stroke-width:2}.hx-nl .brt{fill:var(--gold,#C99A00);font:700 13px var(--f-body,system-ui);text-anchor:middle}" +
    ".hx-nl .cn{fill:var(--fg)}" +
    ".hx-pts{cursor:pointer;touch-action:manipulation}.hx-pts:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:4px;border-radius:6px}" +
    ".hx-venn{width:min(100%,360px);height:auto;cursor:pointer;touch-action:manipulation}.hx-venn.ro{cursor:default}.hx-venn.sm{width:min(100%,240px)}" +
    ".hx-venn .u{fill:none;stroke:var(--muted);stroke-width:1.4}.hx-venn .cl{fill:none;stroke:var(--fg);stroke-width:1.8;pointer-events:none}" +
    ".hx-venn .fl{fill:transparent;pointer-events:none}.hx-venn .rg{outline:none}" +
    ".hx-venn .on .fl{fill:var(--accent);fill-opacity:.42}.hx-venn .on.ok .fl{fill:var(--ok);fill-opacity:.5}.hx-venn .on.bad .fl{fill:var(--bad);fill-opacity:.55}" +
    ".hx-venn .bad:not(.on) .fl{fill:var(--bad);fill-opacity:.14}" +
    ".hx-venn .rg:focus-visible .fl{fill:var(--gold,#E0C15A);fill-opacity:.55}" +
    ".hx-venn .vl{fill:var(--fg);font:700 16px var(--f-body,system-ui);text-anchor:middle;pointer-events:none}.hx-venn .vu{fill:var(--muted);font:600 14px var(--f-body,system-ui);pointer-events:none}" +
    ".hx-gr{width:min(100%,360px);height:auto;border-radius:12px;background:var(--paper);outline:none;touch-action:none}" +
    ".line-cvut .hx-gr{border-radius:0}" +
    ".hx-gr.pick{cursor:crosshair}.hx-gr:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:4px}" +
    ".hx-gr *{vector-effect:non-scaling-stroke}" +
    ".hx-gr .gr{stroke:var(--line);stroke-width:1}.hx-gr .ax{stroke:var(--muted);stroke-width:1.4}" +
    ".hx-gr .tl{fill:var(--muted);text-anchor:middle;dominant-baseline:middle;font-family:var(--f-body,system-ui)}" +
    ".hx-gr .axl{fill:var(--muted);font-weight:600;font-family:var(--f-body,system-ui)}" +
    ".hx-gr .cv{fill:none;stroke:var(--accent);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}" +
    ".hx-gr .cv2{fill:none;stroke:var(--gold,#C99A00);stroke-width:2.6;stroke-linecap:round}" +
    ".hx-gr .cv.ok{stroke:var(--ok)}.hx-gr .as{stroke:var(--muted);stroke-width:1.4;stroke-dasharray:5 4}" +
    ".hx-gr .kp{fill:var(--ok);stroke:var(--paper,#fff);stroke-width:2}.hx-gr .mk{fill:var(--accent);stroke:var(--paper,#fff);stroke-width:2}.hx-gr .bad{fill:var(--bad);stroke:var(--paper,#fff);stroke-width:2}" +
    ".hx-gr .zr{fill:var(--gold,#C99A00);stroke:var(--paper,#fff);stroke-width:2}" +
    ".hx-gr .st{stroke:var(--gold,#C99A00);stroke-width:2;stroke-dasharray:4 3;fill:none}" +
    ".hx-gr .pl{font-weight:700;font-family:var(--f-body,system-ui);paint-order:stroke;stroke:var(--paper,#fff);stroke-width:4px;stroke-linejoin:round;fill:var(--ok)}" +
    ".hx-gr .pl.badt{fill:var(--bad)}" +
    ".hx-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.hx-opts>:last-child:nth-child(odd){grid-column:1/-1}@media(max-width:379px){.hx-opts.w{grid-template-columns:minmax(0,1fr)}}" +
    ".hx-opt{min-height:56px;display:grid;place-items:center;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--fg);font:600 17px/1.3 var(--f-body,inherit);cursor:pointer}" +
    ".hx-opt.g{padding:4px;position:relative}.hx-opt.g svg{width:100%;height:auto;border-radius:6px}.hx-opt.g .lt{position:absolute;left:8px;top:6px;font-size:14px;color:var(--muted)}" +
    ".line-cvut .hx-opt,.line-cvut .hx-chip{border-radius:0}" +
    ".hx-opt:hover:not(:disabled),.hx-chip:hover:not(:disabled){border-color:var(--accent)}" +
    ".hx-opt:focus-visible,.hx-chip:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:2px}" +
    ".hx-opt.good,.hx-chip.good{border-color:var(--ok);background:var(--ok-bg);box-shadow:inset 0 0 0 1px var(--ok)}.hx-opt.wrong,.hx-chip.wrong{border-color:var(--bad);background:var(--bad-bg)}" +
    ".hx-opt:disabled,.hx-chip:disabled{cursor:default}" +
    ".hx-chips{display:flex;gap:8px;flex-wrap:wrap}" +
    ".hx-chip{min-height:48px;min-width:64px;padding:6px 14px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--fg);font:600 17px var(--f-body,inherit);cursor:pointer}" +
    ".hx-chip[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}" +
    ".hx-res{display:grid;gap:10px;padding:14px 16px;border-radius:12px;border:1px solid var(--line);background:var(--paper)}" +
    ".line-cvut .hx-res{border-radius:0}" +
    ".hx-res.good{border-color:var(--ok);background:var(--ok-bg)}.hx-res.wrong{border-color:var(--bad);background:var(--bad-bg)}" +
    ".hx-res b.v{font-size:16px;color:var(--fg)}" +
    ".hx-res p{margin:0;line-height:1.6}.hx-res ul{margin:0;padding-left:20px;line-height:1.7}" +
    ".hx-res .hx-fig{display:grid;justify-items:center;gap:2px;background:var(--paper);border-radius:10px;padding:8px}" +
    ".line-cvut .hx-res .hx-fig{border-radius:0}" +
    ".hx-act{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
    ".hx-now{font-size:15px;color:var(--muted);min-height:24px;margin:0}.hx-now b{color:var(--fg)}" +
    ".hx-stat{margin:0;font-size:13px;color:var(--muted)}.hx-stat b{color:var(--fg)}" +
    ".hx-help{font-size:14px;color:var(--muted);margin:0;line-height:1.5}" +
    ".hx-sl{display:grid;gap:6px;width:min(100%,360px)}.hx-sl label{font-size:16px;display:flex;gap:8px;align-items:baseline}.hx-sl output{font-weight:700;color:var(--fg);min-width:2.5em}" +
    ".hx-sl input{width:100%;accent-color:var(--accent);min-height:32px}" +
    ".hx-ico{width:18px;height:18px;margin-right:8px;flex:none;vertical-align:-3px}.hx-ico .l{stroke:currentColor;stroke-width:1.6;fill:none;stroke-linecap:round}.hx-ico .p{fill:currentColor}";
  document.head.appendChild(css);

  /* =====================================================================
   *  ЗАДАЧИ
   * ===================================================================== */

  /* --- тема 1: диаграммы Венна --- */
  var VENN2 = [
    ["A \\cap B", "A ∩ B", function (a, b) { return a && b; }],
    ["A \\cup B", "A ∪ B", function (a, b) { return a || b; }],
    ["A \\setminus B", "A ∖ B", function (a, b) { return a && !b; }],
    ["B \\setminus A", "B ∖ A", function (a, b) { return b && !a; }],
    ["A'", "A′", function (a) { return !a; }],
    ["(A \\cup B)'", "(A ∪ B)′", function (a, b) { return !(a || b); }],
    ["(A \\cap B)'", "(A ∩ B)′", function (a, b) { return !(a && b); }],
    ["A' \\cap B", "A′ ∩ B", function (a, b) { return !a && b; }],
    ["A \\cup B'", "A ∪ B′", function (a, b) { return a || !b; }],
    ["(A \\setminus B) \\cup (B \\setminus A)", "(A ∖ B) ∪ (B ∖ A)", function (a, b) { return a !== b; }]
  ];
  var VENN3 = [
    ["A \\cap B \\cap C", "A ∩ B ∩ C", function (a, b, c) { return a && b && c; }],
    ["(A \\cup B) \\cap C", "(A ∪ B) ∩ C", function (a, b, c) { return (a || b) && c; }],
    ["A \\cap (B \\cup C)", "A ∩ (B ∪ C)", function (a, b, c) { return a && (b || c); }],
    ["(A \\cap B) \\setminus C", "(A ∩ B) ∖ C", function (a, b, c) { return a && b && !c; }],
    ["A \\setminus (B \\cup C)", "A ∖ (B ∪ C)", function (a, b, c) { return a && !b && !c; }],
    ["(A \\cup B) \\setminus C", "(A ∪ B) ∖ C", function (a, b, c) { return (a || b) && !c; }],
    ["A \\cup (B \\cap C)", "A ∪ (B ∩ C)", function (a, b, c) { return a || (b && c); }],
    ["(A \\cap B) \\cup C", "(A ∩ B) ∪ C", function (a, b, c) { return (a && b) || c; }],
    ["C \\setminus (A \\cup B)", "C ∖ (A ∪ B)", function (a, b, c) { return c && !a && !b; }],
    ["(A \\cup C) \\cap B'", "(A ∪ C) ∩ B′", function (a, b, c) { return (a || c) && !b; }],
    ["(A \\cap C) \\cup (B \\cap C)", "(A ∩ C) ∪ (B ∩ C)", function (a, b, c) { return (a && c) || (b && c); }],
    ["(A \\cup B \\cup C)'", "(A ∪ B ∪ C)′", function (a, b, c) { return !(a || b || c); }]
  ];
  function vennKeys(k) { var out = []; for (var m = 0; m < (1 << k); m++) { var s = ""; for (var i = 0; i < k; i++) s += (m >> (k - 1 - i)) & 1; out.push(s); } return out; }
  function genVenn() {
    var k = Math.random() < .45 ? 2 : 3, e = rnd(k === 2 ? VENN2 : VENN3), ans = {};
    vennKeys(k).forEach(function (key) { ans[key] = !!e[2](key[0] === "1", key[1] === "1", key[2] === "1"); });
    return { mode: "venn", kind: "v" + k, k: k, tex: e[0], txt: e[1], ans: ans };
  }

  /* --- тема 1: интервалы --- */
  function ivT(I, tex) {
    var lo = I.l === -Infinity ? "(" + (tex ? "-\\infty" : "−∞") : (I.lc ? (tex ? "\\langle " : "⟨") : "(") + (tex ? I.l : nS(I.l));
    var hi = I.r === Infinity ? (tex ? "\\infty" : "∞") + ")" : (tex ? I.r : nS(I.r)) + (I.rc ? (tex ? "\\rangle" : "⟩") : ")");
    return lo + "; " + hi;
  }
  var inI = function (I, x) { return (x > I.l || (I.lc && x === I.l)) && (x < I.r || (I.rc && x === I.r)); };
  function genInt() {
    var p = shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).slice(0, 4).sort(function (a, b) { return a - b; });
    var lay = rnd(["over", "over", "nest", "inf", "apart"]), A, B;
    var br = function () { return Math.random() < .5; };
    if (lay === "over") { A = { l: p[0], r: p[2] }; B = { l: p[1], r: p[3] }; }
    else if (lay === "nest") { A = { l: p[0], r: p[3] }; B = { l: p[1], r: p[2] }; }
    else if (lay === "inf") { A = { l: -Infinity, r: p[2] }; B = { l: p[1], r: Infinity }; }
    else { A = { l: p[0], r: p[1] }; B = { l: p[1], r: p[3] }; }
    [A, B].forEach(function (I) { I.lc = I.l !== -Infinity && br(); I.rc = I.r !== Infinity && br(); });
    if (lay === "apart" && !A.rc && !B.lc) B.lc = true; // A и B касаются в p1 — хоть одна скобка закрыта
    if (Math.random() < .5) { var T = A; A = B; B = T; }
    var op = rnd(["cap", "cup", "minus", "minus"]);
    var F = { cap: function (x) { return inI(A, x) && inI(B, x); }, cup: function (x) { return inI(A, x) || inI(B, x); }, minus: function (x) { return inI(A, x) && !inI(B, x); } }[op];
    var vals = [A.l, A.r, B.l, B.r].filter(isFinite).sort(function (a, b) { return a - b; }).filter(function (v, i, a) { return !i || v !== a[i - 1]; });
    var pts = vals.map(function (v) { return P(v); }), ans = byPred(pts, F);
    if (!ans.some(Boolean)) return genInt();
    var OP = { cap: ["\\cap", "∩"], cup: ["\\cup", "∪"], minus: ["\\setminus", "∖"] }[op];
    var expl = op === "cap" ? ["Пересечение ∩ — только то, что есть и в A, и в B: там, где отмечены обе строки."]
      : op === "cup" ? ["Объединение ∪ — всё, что есть хотя бы в одном из множеств."]
      : ["Разность A ∖ B — то, что есть в A, но нет в B. Концы: точка входит, если она в A и не в B."];
    return { mode: "int", kind: op, pts: pts, ans: ans, pred: F,
      q: ["Даны ", math("A = " + ivT(A, true), "A = " + ivT(A)), " и ", math("B = " + ivT(B, true), "B = " + ivT(B)), ". Отметьте ", math("A " + OP[0] + " B", "A " + OP[1] + " B"), "."],
      ansT: "A " + OP[0] + " B = ", aux: [{ c: "A", ans: byPred(pts, function (x) { return inI(A, x); }) }, { c: "B", ans: byPred(pts, function (x) { return inI(B, x); }) }], expl: expl };
  }
  // ответ по предикату: середины промежутков и сами точки
  function byPred(pts, f) {
    var n = pts.length, a = [];
    for (var s = 0; s <= n; s++) {
      var x = s === 0 ? pts[0].v - 1 : s === n ? pts[n - 1].v + 1 : (pts[s - 1].v + pts[s].v) / 2;
      a.push(!!f(x)); if (s < n) a.push(!!f(pts[s].v));
    }
    return a;
  }
  function signsOf(pts, f) { var n = pts.length, out = []; for (var s = 0; s <= n; s++) { var x = s === 0 ? pts[0].v - 1 : s === n ? pts[n - 1].v + 1 : (pts[s - 1].v + pts[s].v) / 2; out.push(sgn(f(x))); } return out; }
  // множество в виде интервалов
  function ivl(pts, ans, tex) {
    var n = pts.length, L = 2 * n, parts = [], i = 0;
    if (ans.every(Boolean)) return tex ? "\\mathbb{R}" : "ℝ";
    var pt = function (k) { return tex ? pts[k].t : pts[k].s; };
    while (i <= L) {
      if (!ans[i]) { i++; continue; }
      var s = i; while (i + 1 <= L && ans[i + 1]) i++; var e = i; i++;
      if (s === e && s % 2) { parts.push(tex ? "\\{" + pt((s - 1) / 2) + "\\}" : "{" + pt((s - 1) / 2) + "}"); continue; }
      var lo = s % 2 ? (tex ? "\\langle " : "⟨") + pt((s - 1) / 2) : "(" + (s === 0 ? (tex ? "-\\infty" : "−∞") : pt(s / 2 - 1));
      var hi = e % 2 ? pt((e - 1) / 2) + (tex ? "\\rangle" : "⟩") : (e === L ? (tex ? "\\infty" : "∞") : pt(e / 2)) + ")";
      parts.push(lo + "; " + hi);
    }
    if (!parts.length) return tex ? "\\emptyset" : "∅";
    return parts.join(tex ? " \\cup " : " ∪ ");
  }

  /* --- тема 2: степени --- */
  var BASES = [[2, 4, 8], [3, 9, 27], [5, 25, 125]];
  function powT(b, e) { return b + "^{" + qT(e) + "}"; }
  function powS(b, e) { return b + "^" + (e.q === 1 ? (e.p < 0 ? "(" + qS(e) + ")" : qS(e)) : "(" + qS(e) + ")"); }
  function choiceOf(right, wrong, fmt) {
    var seen = {}, opts = [right]; seen[right.p + "/" + right.q] = 1;
    wrong.forEach(function (w) { if (opts.length < 4 && !seen[w.p + "/" + w.q]) { seen[w.p + "/" + w.q] = 1; opts.push(w); } });
    var d = 1; while (opts.length < 4) { var w = Q(right.p + d * right.q, right.q); if (!seen[w.p + "/" + w.q]) { seen[w.p + "/" + w.q] = 1; opts.push(w); } d = d > 0 ? -d : -d + 1; }
    shuffle(opts);
    return { opts: opts.map(fmt), right: opts.indexOf(right), raw: opts };
  }
  function genMocn() {
    var kind = rnd(["zakl", "zakl", "odm", "zap"]), B = rnd(BASES), b = B[0], tex, txt, e, wrong, expl, num;
    if (kind === "zakl") {
      var x = ri(-2, 4), y = ri(-2, 3), z = ri(1, 3); if (!y) y = 2;
      tex = "\\frac{" + b + "^{" + x + "}\\cdot " + B[1] + "^{" + y + "}}{" + B[2] + "^{" + z + "}}"; txt = "(" + b + "^" + x + " · " + B[1] + "^" + y + ") / " + B[2] + "^" + z;
      num = Math.pow(b, x) * Math.pow(B[1], y) / Math.pow(B[2], z);
      e = Q(x + 2 * y - 3 * z); wrong = [Q(x + y - z), Q(x + 2 * y + 3 * z), Q(x * 2 * y - 3 * z), Q(x + 2 * y - z)];
      expl = ["Всё переводим к основанию " + b + ": ", math(B[1] + " = " + b + "^2,\\ " + B[2] + " = " + b + "^3", B[1] + " = " + b + "², " + B[2] + " = " + b + "³"), ". Тогда ",
        math("\\frac{" + b + "^{" + x + "}\\cdot " + b + "^{" + (2 * y) + "}}{" + b + "^{" + (3 * z) + "}} = " + b + "^{" + sumT([x, 2 * y, -3 * z], true) + "} = " + powT(b, e), b + "^(" + sumT([x, 2 * y, -3 * z]) + ") = " + powS(b, e)),
        ". При умножении показатели складываются, при делении — вычитаются, при возведении в степень — умножаются."];
    } else if (kind === "odm") {
      var n = rnd([3, 4, 5]), k = ri(1, 5); if (k % n === 0) k++;
      var sg = rnd([1, -1]);
      tex = (sg > 0 ? "\\sqrt[" + n + "]{" + b + "^{" + k + "}}\\cdot\\sqrt{" + b + "}" : "\\frac{\\sqrt[" + n + "]{" + b + "^{" + k + "}}}{\\sqrt{" + b + "}}");
      txt = (sg > 0 ? n + "-я степень корня из " + b + "^" + k + " · √" + b : n + "-я степень корня из " + b + "^" + k + " / √" + b);
      num = Math.pow(Math.pow(b, k), 1 / n) * Math.pow(Math.sqrt(b), sg);
      e = Q(2 * k + sg * n, 2 * n); wrong = [Q(k * n + sg), Q(k + sg, n + 2), Q(2 * k - sg * n, 2 * n), Q(k, n)];
      expl = ["Корень — это дробный показатель: ", math("\\sqrt[" + n + "]{" + b + "^{" + k + "}} = " + b + "^{\\frac{" + k + "}{" + n + "}},\\ \\sqrt{" + b + "} = " + b + "^{\\frac12}", "…"), ". Значит, показатель ",
        math("\\frac{" + k + "}{" + n + "} " + (sg > 0 ? "+" : "-") + " \\frac12 = " + qT(e), k + "/" + n + (sg > 0 ? " + " : " − ") + "1/2 = " + qS(e)), "."];
    } else {
      var a = ri(1, 3), m = ri(-2, 4), j = ri(1, 2);
      tex = "\\left(\\frac{1}{" + b + "}\\right)^{-" + a + "}\\cdot\\frac{" + b + "^{" + m + "}}{\\left(" + b + "^2\\right)^{" + j + "}}"; txt = "(1/" + b + ")^(−" + a + ") · " + b + "^" + m + " / (" + b + "²)^" + j;
      num = Math.pow(1 / b, -a) * Math.pow(b, m) / Math.pow(b * b, j);
      e = Q(a + m - 2 * j); wrong = [Q(-a + m - 2 * j), Q(a + m - j - 2), Q(a + m + 2 * j), Q(a * m - 2 * j)];
      expl = [math("\\frac{1}{" + b + "} = " + b + "^{-1}", "1/" + b + " = " + b + "^(−1)"), ", поэтому ", math("\\left(" + b + "^{-1}\\right)^{-" + a + "} = " + b + "^{" + a + "}", "…"), "; ",
        math("\\left(" + b + "^2\\right)^{" + j + "} = " + b + "^{" + 2 * j + "}", "…"), ". Итого показатель ", math(sumT([a, m, -2 * j], true) + " = " + qT(e), sumT([a, m, -2 * j]) + " = " + qS(e)), "."];
    }
    var ch = choiceOf(e, wrong, function (r) { return [powT(b, r), powS(b, r)]; });
    return { mode: "mocn", kind: kind, q: ["Запишите в виде одной степени: ", math(tex, txt)], opts: ch.opts, right: ch.right, expl: expl, num: num, b: b, raw: ch.raw };
  }

  /* --- тема 3: система — точка пересечения --- */
  function eqT(a, b, c, tex) { var s = lin(a, 0, tex, "x"); s += b ? (b < 0 ? (tex ? " - " : " − ") : " + ") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "y" : ""; return s + " = " + (tex ? c : nS(c)); }
  function genSous() {
    var x0 = ri(-4, 4), y0 = ri(-4, 4), E = [];
    while (E.length < 2) {
      var a = rnd([-3, -2, -1, 1, 2, 3]), b = rnd([-2, -1, 1, 1, 2, 3]);
      if (E.length && E[0][0] * b === E[0][1] * a) continue;
      if (E.length && Math.abs(E[0][0]) === Math.abs(a) && Math.abs(E[0][1]) === Math.abs(b) && Math.random() < .7) continue;
      E.push([a, b, a * x0 + b * y0]);
    }
    return { mode: "sous", kind: "s", E: E, ans: [x0, y0] };
  }
  /* --- тема 3: Виета --- */
  function quadT(p, q, tex) { var s = "x^2"; if (!tex) s = "x²"; if (p) s += (p < 0 ? (tex ? " - " : " − ") : " + ") + (Math.abs(p) === 1 ? "" : Math.abs(p)) + "x"; if (q) s += (q < 0 ? (tex ? " - " : " − ") : " + ") + Math.abs(q); return s + " = 0"; }
  function genViet() {
    var r1, r2; do { r1 = ri(-6, 6); r2 = ri(-6, 6); } while (r1 === r2 || !r1 || !r2 || r1 === -r2);
    if (r1 > r2) { var t = r1; r1 = r2; r2 = t; }
    var s = r1 + r2, p = r1 * r2;
    if (Math.random() < .5) {
      var pairs = [[r1, r2], [-r2, -r1], [r1, -r2], [-r1, r2], [r1 - 1, r2 + 1]], seen = {}, opts = [];
      pairs.forEach(function (x) { var a = Math.min(x[0], x[1]), b = Math.max(x[0], x[1]), k = a + "," + b; if (!seen[k] && opts.length < 4 && a !== b) { seen[k] = 1; opts.push([a, b]); } });
      var right = opts[0]; shuffle(opts);
      return { mode: "viet", kind: "koreny", q: ["Найдите корни уравнения ", math(quadT(-s, p, true), quadT(-s, p, false)), "."],
        opts: opts.map(function (o) { return ["x_1 = " + o[0] + ",\\ x_2 = " + o[1], "x₁ = " + nS(o[0]) + ", x₂ = " + nS(o[1])]; }), right: opts.indexOf(right), raw: opts, eq: [-s, p],
        expl: ["По теореме Виета для ", math("x^2 + px + q = 0", "x² + px + q = 0"), ": ", math("x_1 + x_2 = -p,\\ x_1 x_2 = q", "x₁ + x₂ = −p, x₁·x₂ = q"), ". Здесь сумма корней ", math(String(s), nS(s)),
          ", произведение ", math(String(p), nS(p)), ": ", math(r1 + " + " + (r2 < 0 ? "(" + r2 + ")" : r2) + " = " + s + ",\\ " + (r1 < 0 ? "(" + r1 + ")" : r1) + "\\cdot" + (r2 < 0 ? "(" + r2 + ")" : r2) + " = " + p, "…"), ". Удобно сначала подобрать пару по произведению, потом проверить сумму."] };
    }
    var cand = [[-s, p], [s, p], [-s, -p], [s, -p]], rightE = cand[0]; shuffle(cand);
    return { mode: "viet", kind: "rovnice", q: ["Какое уравнение имеет корни ", math("x_1 = " + r1 + ",\\ x_2 = " + r2, "x₁ = " + nS(r1) + ", x₂ = " + nS(r2)), "?"],
      opts: cand.map(function (c) { return [quadT(c[0], c[1], true), quadT(c[0], c[1], false)]; }), right: cand.indexOf(rightE), raw: cand, r: [r1, r2],
      expl: ["Уравнение с корнями ", math("x_1, x_2", "x₁, x₂"), " — это ", math("(x - x_1)(x - x_2) = 0", "(x − x₁)(x − x₂) = 0"), ", то есть ", math("x^2 - (x_1 + x_2)x + x_1 x_2 = 0", "x² − (x₁ + x₂)x + x₁x₂ = 0"),
        ". Сумма " + nS(s) + " идёт в коэффициент при x с обратным знаком, произведение " + nS(p) + " — в свободный член: ", math(quadT(-s, p, true), quadT(-s, p, false)), "."] };
  }

  /* --- тема 4: параметр --- */
  function genPar() {
    var kind = rnd(["q1", "p1", "root", "none", "lin"]), t;
    if (kind === "q1") {
      var B = rnd([-4, -2, 2, 4]);
      t = { tex: "x^2 " + (B < 0 ? "- " + (-B) : "+ " + B) + "x + a = 0", want: "ровно один корень", f: function (a) { return function (x) { return x * x + B * x + a; }; },
        cond: function (a) { return B * B - 4 * a === 0; }, D: function (a) { return [B * B + " - 4a", B * B - 4 * a]; }, Dt: "D = " + B * B + " - 4a", sol: "a = " + B * B / 4 };
    } else if (kind === "p1") {
      var C = rnd([1, 4, 9]);
      t = { tex: "x^2 + ax + " + C + " = 0", want: "ровно один корень", f: function (a) { return function (x) { return x * x + a * x + C; }; },
        cond: function (a) { return a * a - 4 * C === 0; }, Dt: "D = a^2 - " + 4 * C, sol: "a = \\pm " + 2 * Math.sqrt(C), note: "Подходят оба значения: a = " + 2 * Math.sqrt(C) + " и a = −" + 2 * Math.sqrt(C) + "." };
    } else if (kind === "root") {
      var r, C2, a0; do { r = rnd([-3, -2, -1, 1, 2, 3]); C2 = ri(-6, 6); a0 = -(r * r + C2) / r; } while (a0 !== Math.round(a0) || Math.abs(a0) > 8 || !C2);
      t = { tex: "x^2 + ax " + (C2 < 0 ? "- " + (-C2) : "+ " + C2) + " = 0", want: "корень x = " + nS(r), wantT: "корень x = " + r, f: function (a) { return function (x) { return x * x + a * x + C2; }; },
        cond: function (a) { return r * r + a * r + C2 === 0; }, sol: "a = " + a0, sub: "x = " + r + ": " + r * r + (r < 0 ? " - " + (-r) : " + " + r) + "a " + (C2 < 0 ? "- " + (-C2) : "+ " + C2) + " = 0 \\Rightarrow a = " + a0, mark: r };
    } else if (kind === "none") {
      var B2 = rnd([-4, -2, 0, 2, 4]);
      t = { tex: "x^2 " + (B2 ? (B2 < 0 ? "- " + (-B2) : "+ " + B2) + "x " : "") + "+ a = 0", want: "нет корней", f: function (a) { return function (x) { return x * x + B2 * x + a; }; },
        cond: function (a) { return B2 * B2 - 4 * a < 0; }, Dt: "D = " + (B2 * B2 ? B2 * B2 + " - 4a" : "-4a"), sol: "a > " + B2 * B2 / 4, note: "Подходит любое a > " + B2 * B2 / 4 + " — график целиком над осью x." };
    } else {
      var m, n; do { m = ri(-3, 3); n = ri(-3, 3); } while (m === n);
      t = { lin: true, tex: "(a " + (m ? (m > 0 ? "- " + m : "+ " + (-m)) : "") + ")x = a " + (n ? (n > 0 ? "- " + n : "+ " + (-n)) : ""), want: "нет решений",
        f: function (a) { return function (x) { return (a - m) * x; }; }, g: function (a) { return function () { return a - n; }; },
        cond: function (a) { return a === m; }, sol: "a = " + m, m: m, n: n };
    }
    t.mode = "par"; t.kind = kind;
    var a; do { a = ri(-8, 8); } while (t.cond(a)); t.a = a;
    return t;
  }

  /* --- тема 5: модуль — точки на прямой --- */
  function absT(c, k, tex) { return "|" + lin(c, -k, tex) + "|"; } // |cx − k|
  function genAbs() {
    var kind = rnd(["r", "r", "2x", "ab", "lin", "lin", "neg"]), a, r, sols, q, expl, F;
    if (kind === "r") {
      do { a = ri(-4, 4); r = ri(1, 4); } while (Math.abs(a) + r > 6);
      sols = [a - r, a + r]; F = function (x) { return Math.abs(x - a) - r; }; q = math(absT(1, a, true) + " = " + r, absT(1, a) + " = " + r);
      expl = [math(absT(1, a, true), absT(1, a)), " — расстояние от x до точки " + nS(a) + ". Точки на расстоянии " + r + " от " + nS(a) + ": ", math("x = " + a + " \\pm " + r, "x = " + nS(a) + " ± " + r), ", то есть " + nS(a - r) + " и " + nS(a + r) + "."];
    } else if (kind === "2x") {
      var x1, x2; do { x1 = ri(-5, 5); x2 = ri(-5, 5); } while (x1 >= x2);
      var c = x1 + x2; r = x2 - x1; sols = [x1, x2]; F = function (x) { return Math.abs(2 * x - c) - r; };
      q = math("|2x " + (c ? (c > 0 ? "- " + c : "+ " + (-c)) : "") + "| = " + r, "|2x " + (c ? (c > 0 ? "− " + c : "+ " + (-c)) : "") + "| = " + r);
      expl = ["Под модулем либо " + r + ", либо −" + r + ": ", math("2x " + (c ? (c > 0 ? "- " + c : "+ " + (-c)) : "") + " = \\pm " + r, "2x … = ±" + r), " ⇒ ", math("x = \\frac{" + c + " \\pm " + r + "}{2}", "x = (" + c + " ± " + r + ")/2"), ", то есть " + nS(x1) + " и " + nS(x2) + "."];
    } else if (kind === "ab") {
      var b; do { a = ri(-5, 5); b = ri(-5, 5); } while (a >= b || (a + b) % 2);
      sols = [(a + b) / 2]; F = function (x) { return Math.abs(x - a) - Math.abs(x - b); }; q = math(absT(1, a, true) + " = " + absT(1, b, true), absT(1, a) + " = " + absT(1, b));
      expl = ["Точка x одинаково удалена от " + nS(a) + " и от " + nS(b) + " — это середина отрезка: ", math("x = \\frac{" + a + (b < 0 ? " - " + (-b) : " + " + b) + "}{2} = " + (a + b) / 2, "x = " + (a + b) / 2), ". Других решений нет."];
    } else if (kind === "lin") {
      var bb, x; do { a = ri(-5, 5); bb = ri(-5, 5); x = (a - bb) / 2; } while ((a - bb) % 2 || a === -bb || Math.abs(x) > 6);
      var okk = x + bb >= 0; sols = okk ? [x] : []; F = function (y) { return Math.abs(y - a) - (y + bb); };
      q = math(absT(1, a, true) + " = " + lin(1, bb, true), absT(1, a) + " = " + lin(1, bb));
      expl = ["Случай ", math("x " + (a ? "\\ge " + a : "\\ge 0"), "x ≥ " + nS(a)), ": ", math(fac(a, true) + " = " + lin(1, bb, true), "…"), " — x сокращается, получается неверное равенство, решений нет. Случай ", math("x < " + a, "x < " + nS(a)), ": ",
        math("-(" + fac(a, true) + ") = " + lin(1, bb, true) + " \\Rightarrow x = " + x, "…"), ". Проверка: правая часть ", math(lin(1, bb, true) + " = " + (x + bb), "…"), okk ? " ≥ 0 — подходит." : " < 0, а модуль отрицательным не бывает — корень лишний, решений нет."];
    } else {
      a = ri(-4, 4); r = ri(1, 4); var z = Math.random() < .4;
      sols = z ? [a] : []; F = function (x) { return Math.abs(x - a) - (z ? 0 : -r); }; q = math(absT(1, a, true) + " = " + (z ? 0 : -r), absT(1, a) + " = " + (z ? "0" : "−" + r));
      expl = z ? ["Модуль равен нулю, только когда под ним ноль: x = " + nS(a) + "."] : ["Модуль — расстояние, оно не бывает отрицательным. Решений нет."];
      kind = z ? "nula" : "neg";
    }
    return { mode: "abs", kind: kind, q: q, sols: sols, a: a, r: r, expl: expl, f: F };
  }

  /* --- тема 6: метод интервалов --- */
  function relT(r) { return REL[r][0]; } function relS(r) { return REL[r][1]; }
  function genInq() {
    var kind = rnd(["kv", "kv", "lom", "tri", "sq", "sous"]), R = rnd(["<", ">", "le", "ge"]), a, b, c, f, pts, lhsT, lhsS, expl;
    if (kind === "sous") return genSousIneq();
    do { a = ri(-5, 5); b = ri(-5, 5); c = ri(-5, 5); } while (a >= b || (kind === "tri" && (c <= b)));
    if (kind === "kv") {
      var sg = Math.random() < .25 ? -1 : 1, exp = Math.random() < .6;
      f = function (x) { return sg * (x - a) * (x - b); }; pts = [P(a), P(b)];
      var s = a + b, p = a * b;
      lhsT = exp ? (sg < 0 ? "-x^2" + (s ? (s > 0 ? " + " : " - ") + coefT(Math.abs(s)) + "x" : "") + (p ? (p < 0 ? " + " + (-p) : " - " + p) : "") : quadT(-s, p, true).replace(" = 0", "")) : (sg < 0 ? "-" : "") + pfac(a, true) + pfac(b, true);
      lhsS = exp ? lhsT.replace(/\\/g, "").replace(/\^2/g, "²").replace(/-/g, "−") : (sg < 0 ? "−" : "") + pfac(a) + pfac(b);
      expl = [exp ? "Нули: корни уравнения " : "Нули множителей: ", exp ? math(lhsT + " = 0", lhsS + " = 0") : "", exp ? " — x = " + nS(a) + " и x = " + nS(b) + ". " : "x = " + nS(a) + " и x = " + nS(b) + ". ",
        "Знаки на промежутках чередуются (каждый корень простой); справа знак " + (sg > 0 ? "«+»" : "«−» — из-за минуса перед x²") + "."];
    } else if (kind === "lom") {
      if (Math.random() < .5) { var T = a; a = b; b = T; }
      f = function (x) { return (x - a) / (x - b); }; pts = [P(Math.min(a, b)), P(Math.max(a, b))];
      lhsT = "\\frac{" + fac(a, true) + "}{" + fac(b, true) + "}"; lhsS = "(" + fac(a) + ") / (" + fac(b) + ")";
      expl = ["Нуль числителя x = " + nS(a) + ", нуль знаменателя x = " + nS(b) + ". Точка " + nS(b) + " всегда выколота: на ноль делить нельзя. Знаки дроби такие же, как у произведения ", math(pfac(a, true) + pfac(b, true), pfac(a) + pfac(b)), "."];
    } else if (kind === "tri") {
      f = function (x) { return (x - a) * (x - b) * (x - c); }; pts = [P(a), P(b), P(c)];
      lhsT = pfac(a, true) + pfac(b, true) + pfac(c, true); lhsS = pfac(a) + pfac(b) + pfac(c);
      expl = ["Нули: " + [a, b, c].map(nS).join(", ") + ". Справа от самого большого корня все скобки положительны — знак «+», дальше знаки чередуются."];
    } else {
      if (Math.random() < .5) { var T2 = a; a = b; b = T2; }
      f = function (x) { return (x - a) * (x - a) * (x - b); }; pts = [P(Math.min(a, b)), P(Math.max(a, b))];
      lhsT = pfac(a, true) + "^2" + pfac(b, true); lhsS = pfac(a) + "²" + pfac(b);
      expl = ["Нули: x = " + nS(a) + " (двукратный) и x = " + nS(b) + ". Квадрат ", math(pfac(a, true) + "^2", pfac(a) + "²"), " не меняет знак, поэтому при переходе через " + nS(a) + " знак не меняется. А сама точка " + nS(a) + " — решение, только если неравенство нестрогое."];
    }
    var pred = function (x) { var v = f(x); return isFinite(v) && cmp(v, R); };
    return { mode: "inq", kind: kind, pts: pts, ans: byPred(pts, pred), pred: pred, signs: signsOf(pts, f),
      q: ["Отметьте решение неравенства ", math(lhsT + " " + relT(R) + " 0", lhsS + " " + relS(R) + " 0"), "."], expl: expl.concat([" Нужны промежутки со знаком «" + (R === "<" || R === "le" ? "−" : "+") + "»" + (STRICT(R) ? ", концы не входят." : "; нули числителя входят (неравенство нестрогое).")]) };
  }
  function genSousIneq() {
    var mkI = function () {
      var b0 = ri(-4, 4), k = rnd([-3, -2, -1, 1, 2, 3]), q = ri(-5, 5), R = rnd(["<", ">", "le", "ge"]), rr = k * b0 + q;
      var R2 = k < 0 ? FLIP[R] : R; // x R2 b0
      return { b: b0, R: R2, tex: lin(k, q, true) + " " + relT(R) + " " + rr, txt: lin(k, q) + " " + relS(R) + " " + nS(rr), k: k, f: function (x) { return cmp(x - b0, R2); } };
    };
    var I1 = mkI(), I2; do { I2 = mkI(); } while (I2.b === I1.b);
    var pts = [P(Math.min(I1.b, I2.b)), P(Math.max(I1.b, I2.b))], F = function (x) { return I1.f(x) && I2.f(x); };
    var ans = byPred(pts, F); if (!ans.some(Boolean)) return genSousIneq();
    var one = function (I) { return math("x " + relT(I.R) + " " + I.b, "x " + relS(I.R) + " " + nS(I.b)); };
    return { mode: "inq", kind: "sous", pts: pts, ans: ans, pred: F,
      q: ["Отметьте решение системы ", math("\\begin{cases} " + I1.tex + " \\\\ " + I2.tex + " \\end{cases}", I1.txt + " и " + I2.txt), "."],
      aux: [{ c: "1-е: ", m: one(I1), ans: byPred(pts, I1.f) }, { c: "2-е: ", m: one(I2), ans: byPred(pts, I2.f) }],
      expl: ["Решаем каждое неравенство отдельно: ", one(I1), " и ", one(I2), (I1.k < 0 || I2.k < 0 ? " (при делении на отрицательное число знак неравенства переворачивается)" : ""), ". Решение системы — общая часть (пересечение)."] };
  }

  /* --- тема 7: неравенства с модулем --- */
  function genAbq() {
    var kind = rnd(["r", "r", "2x", "ab", "trap"]), R = rnd(["<", ">", "le", "ge"]), a, r, pts, pred, q, expl;
    if (kind === "r") {
      a = ri(-3, 3); r = ri(1, 3); pts = [P(a - r), P(a + r)]; pred = function (x) { return cmp(Math.abs(x - a) - r, R); };
      q = math(absT(1, a, true) + " " + relT(R) + " " + r, absT(1, a) + " " + relS(R) + " " + r);
      expl = [math(absT(1, a, true), absT(1, a)), " — расстояние от x до " + nS(a) + ". " + (R === "<" || R === "le" ? "Расстояние меньше " + r + " — точки между " + nS(a - r) + " и " + nS(a + r) + "." : "Расстояние больше " + r + " — точки левее " + nS(a - r) + " и правее " + nS(a + r) + ".")];
    } else if (kind === "2x") {
      var c = ri(-5, 5); r = ri(1, 5); pts = [P(c - r, 2), P(c + r, 2)]; pred = function (x) { return cmp(Math.abs(2 * x - c) - r, R); };
      var inner = "2x " + (c ? (c > 0 ? "- " + c : "+ " + (-c)) : "");
      q = math("|" + inner + "| " + relT(R) + " " + r, "|" + inner.replace("-", "−") + "| " + relS(R) + " " + r);
      expl = [(R === "<" || R === "le") ? math("-" + r + " " + relT(R) + " " + inner + " " + relT(R) + " " + r, "−" + r + " " + relS(R) + " 2x … " + relS(R) + " " + r) : math(inner + " " + relT(R) + " " + r + "\\ \\text{или}\\ " + inner + " " + relT(FLIP[R]) + " -" + r, "…"),
        ". Граничные точки ", math("x = \\frac{" + c + " \\pm " + r + "}{2}", "x = (" + c + " ± " + r + ")/2"), ": " + pts[0].s + " и " + pts[1].s + "."];
    } else if (kind === "ab") {
      var b; do { a = ri(-5, 5); b = ri(-5, 5); } while (a >= b);
      R = rnd(["<", "le"]); var sw = Math.random() < .5;
      pts = [P(a + b, 2)]; pred = sw ? function (x) { return cmp(Math.abs(x - b) - Math.abs(x - a), R); } : function (x) { return cmp(Math.abs(x - a) - Math.abs(x - b), R); };
      var L = sw ? b : a, Rr = sw ? a : b;
      q = math(absT(1, L, true) + " " + relT(R) + " " + absT(1, Rr, true), absT(1, L) + " " + relS(R) + " " + absT(1, Rr));
      expl = ["x ближе к " + nS(L) + ", чем к " + nS(Rr) + (R === "le" ? " (или на равном расстоянии)" : "") + ". Граница — середина отрезка: ", math("\\frac{" + a + (b < 0 ? " - " + (-b) : " + " + b) + "}{2} = " + pts[0].t, "(" + a + " + " + b + ")/2 = " + pts[0].s), "."];
    } else {
      a = ri(-4, 4); r = ri(1, 3); pts = [P(a)];
      var tr = rnd([["<", -r], ["le", 0], ["ge", 0], [">", 0], ["ge", -r]]); R = tr[0]; var rv = tr[1];
      pred = function (x) { return cmp(Math.abs(x - a) - rv, R); };
      q = math(absT(1, a, true) + " " + relT(R) + " " + rv, absT(1, a) + " " + relS(R) + " " + nS(rv));
      expl = [rv < 0 ? (R === "<" ? "Модуль не бывает отрицательным — решений нет." : "Модуль всегда ≥ 0, тем более ≥ " + nS(rv) + " — подходит любое x.")
        : R === "le" ? "Модуль не меньше нуля, значит ≤ 0 только при равенстве нулю: x = " + nS(a) + "." : R === "ge" ? "Модуль всегда ≥ 0 — подходит любое x." : "Модуль > 0 везде, кроме точки x = " + nS(a) + ", где он равен нулю."];
      kind = "trap";
    }
    return { mode: "abq", kind: kind, pts: pts, ans: byPred(pts, pred), pred: pred, q: ["Отметьте решение неравенства ", q, "."], expl: expl };
  }

  /* --- тема 8: лишний корень --- */
  function genKor() {
    var kind = rnd(["sq", "sq", "sq", "dva"]), q, step, cands, ok, chk, orig;
    if (kind === "sq") {
      var b, r1, r2, a, tries = 0;
      do { b = ri(-3, 3); r1 = ri(-5, 6); r2 = 1 - 2 * b - r1; a = b * b - r1 * r2; tries++; }
      while (r1 === r2 || Math.abs(a) > 12 || Math.abs(r2) > 9 || ((r1 + b >= 0) === (r2 + b >= 0) && tries < 40 && Math.random() < .8));
      cands = [Math.min(r1, r2), Math.max(r1, r2)]; ok = cands.map(function (x) { return x + b >= 0; }); orig = function (x) { return x + a >= 0 && Math.abs(Math.sqrt(x + a) - (x + b)) < 1e-9; };
      var L = "\\sqrt{" + lin(1, a, true) + "}", Lt = "√(" + lin(1, a) + ")";
      var alt = Math.random() < .35; // x − √(x + a) = −b
      q = alt ? math("x - " + L + " = " + (-b), "x − " + Lt + " = " + nS(-b)) : math(L + " = " + lin(1, b, true), Lt + " = " + lin(1, b));
      step = ["Возводим ", alt ? math(L + " = " + lin(1, b, true), Lt + " = " + lin(1, b)) : "", alt ? " " : "", "в квадрат: ", math(lin(1, a, true) + " = " + (b ? "\\left(" + lin(1, b, true) + "\\right)^2" : "x^2"), "…"), " ⇒ ", math(quadT(2 * b - 1, b * b - a, true), quadT(2 * b - 1, b * b - a, false)), ". Кандидаты: ", math("x = " + cands[0] + ",\\ x = " + cands[1], "x = " + nS(cands[0]) + ", x = " + nS(cands[1])), "."];
      chk = cands.map(function (x, i) { var lv = Math.sqrt(x + a); return [math("x = " + x + ":\\ \\sqrt{" + (x + a) + "} = " + lv + (ok[i] ? " = " : " \\ne ") + (x + b), "…"), ok[i] ? " — подходит." : " — не подходит: корень не может равняться отрицательному числу."]; });
    } else {
      var a2, b2, x0, valid = Math.random() < .5;
      do { a2 = ri(-6, 6); b2 = ri(-8, 8); x0 = a2 - b2; } while (!x0 || Math.abs(x0) > 8 || (x0 + a2 >= 0) !== valid);
      q = math("\\sqrt{" + lin(1, a2, true) + "} = \\sqrt{" + lin(2, b2, true) + "}", "√(" + lin(1, a2) + ") = √(" + lin(2, b2) + ")");
      cands = [x0]; ok = [valid]; orig = function (x) { return x + a2 >= 0 && 2 * x + b2 >= 0 && Math.abs(Math.sqrt(x + a2) - Math.sqrt(2 * x + b2)) < 1e-9; };
      step = ["Возводим в квадрат: ", math(lin(1, a2, true) + " = " + lin(2, b2, true), lin(1, a2) + " = " + lin(2, b2)), " ⇒ ", math("x = " + x0, "x = " + nS(x0)), ". Кандидат один."];
      chk = [[math("x = " + x0 + ":\\ " + lin(1, a2, true).replace("x", "(" + x0 + ")") + " = " + (x0 + a2), "…"), valid ? " ≥ 0 — оба подкоренных выражения неотрицательны, корень подходит." : " < 0 — под корнем отрицательное число, такого корня нет."]];
    }
    return { mode: "kor", kind: kind, q: ["Решите уравнение ", q, "."], step: step, cands: cands, ok: ok, chk: chk, orig: orig };
  }
  /* --- тема 13: проверка ОДЗ --- */
  function logT(b, arg, tex) { var bt = b === .5 ? (tex ? "\\frac12" : "1/2") : b === 1 / 3 ? (tex ? "\\frac13" : "1/3") : String(b); return tex ? "\\log_{" + bt + "}" + (arg === "x" ? " x" : "\\left(" + arg + "\\right)") : "log_" + bt + (arg === "x" ? " x" : "(" + arg + ")"); }
  function genLkor() {
    var kind = rnd(["sum", "sum", "eq"]), q, step, cands, ok, chk, t = 0, orig;
    if (kind === "sum") {
      var c, k, w, u, v, r1, r2, D;
      for (;;) {
        t++; c = rnd([2, 3]); k = c === 2 ? ri(1, 4) : ri(1, 2); w = Math.pow(c, k); u = ri(-6, 6); v = ri(-6, 6);
        if (u >= v) continue; D = (u - v) * (u - v) + 4 * w; var sD = Math.round(Math.sqrt(D)); if (sD * sD !== D || (sD + u + v) % 2) continue;
        r1 = (-(u + v) - sD) / 2; r2 = (-(u + v) + sD) / 2;
        var o1 = r1 + u > 0 && r1 + v > 0, o2 = r2 + u > 0 && r2 + v > 0;
        if (o1 === o2 && t < 60) continue; break;
      }
      cands = [r1, r2]; ok = cands.map(function (x) { return x + u > 0 && x + v > 0; }); orig = function (x) { var L = Math.log(x + u) / Math.log(c) + Math.log(x + v) / Math.log(c); return isFinite(L) && Math.abs(L - k) < 1e-9; };
      q = math(logT(c, lin(1, u, true), true) + " + " + logT(c, lin(1, v, true), true) + " = " + k, logT(c, lin(1, u)) + " + " + logT(c, lin(1, v)) + " = " + k);
      step = ["Сумма логарифмов — логарифм произведения, ", math(k + " = " + logT(c, String(w), true).replace("\\left(" + w + "\\right)", " " + w), k + " = log_" + c + " " + w), ": ", math(pfac(-u, true) + pfac(-v, true) + " = " + w, "(" + lin(1, u) + ")(" + lin(1, v) + ") = " + w), " ⇒ ",
        math(quadT(u + v, u * v - w, true), quadT(u + v, u * v - w)), ". Кандидаты: ", math("x = " + r1 + ",\\ x = " + r2, "x = " + nS(r1) + ", x = " + nS(r2)), "."];
      chk = cands.map(function (x, i) { return [math("x = " + x + ":\\ " + lin(1, u, true) + " = " + (x + u) + ",\\ " + lin(1, v, true) + " = " + (x + v), "…"), ok[i] ? " — оба аргумента положительны, подходит." : " — аргумент логарифма должен быть > 0, корень лишний."]; });
    } else {
      var s, p, qq, R1, R2;
      do { R1 = ri(-6, 6); R2 = ri(-6, 6); s = ri(-5, 5); } while (R1 >= R2 || (R1 + s > 0) === (R2 + s > 0) && Math.random() < .8);
      p = 1 - R1 - R2; qq = s + R1 * R2;
      var cb = rnd([2, 3, 10]), sq = "x^2" + (p ? (p < 0 ? " - " : " + ") + (Math.abs(p) === 1 ? "" : Math.abs(p)) + "x" : "") + (qq ? (qq < 0 ? " - " : " + ") + Math.abs(qq) : "");
      var lg = function (arg, tex) { return cb === 10 ? (tex ? "\\log\\left(" + arg + "\\right)" : "log(" + arg + ")") : logT(cb, arg, tex); };
      cands = [R1, R2]; ok = cands.map(function (x) { return x + s > 0; }); orig = function (x) { var g1 = x * x + p * x + qq, g2 = x + s; return g1 > 0 && g2 > 0 && Math.abs(Math.log(g1) - Math.log(g2)) < 1e-9; };
      q = math(lg(sq, true) + " = " + lg(lin(1, s, true), true), lg(sq.replace(/\^2/, "²").replace(/-/g, "−")) + " = " + lg(lin(1, s)));
      step = ["Логарифмы с одинаковым основанием равны — равны аргументы: ", math(sq + " = " + lin(1, s, true), "…"), " ⇒ ", math(quadT(p - 1, qq - s, true), quadT(p - 1, qq - s)), ". Кандидаты: ", math("x = " + R1 + ",\\ x = " + R2, "x = " + nS(R1) + ", x = " + nS(R2)), "."];
      chk = cands.map(function (x, i) { return [math("x = " + x + ":\\ " + lin(1, s, true) + " = " + (x + s), "…"), ok[i] ? " > 0 (и левый аргумент равен ему) — подходит." : " ≤ 0 — логарифм не определён, корень лишний."]; });
    }
    return { mode: "lkor", kind: kind, q: ["Решите уравнение ", q, "."], step: step, cands: cands, ok: ok, chk: chk, orig: orig };
  }

  /* --- тема 8: неравенства с корнем --- */
  function genIrq() {
    var a = ri(-4, 4), r = ri(1, 3), R = rnd(["<", ">", "le", "ge"]), neg = Math.random() < .25, pts, pred, expl, rr = neg ? -r : r;
    var rad = lin(1, -a, true), radS = lin(1, -a);
    pred = function (x) { return x >= a && cmp(Math.sqrt(x - a) - rr, R); };
    if (neg) { pts = [P(a)]; expl = ["Корень всегда ≥ 0. " + (R === ">" || R === "ge" ? "Он больше отрицательного числа при любом x из ОДЗ — ответ: вся область определения x ≥ " + nS(a) + "." : "Меньше отрицательного числа он быть не может — решений нет.")]; }
    else {
      pts = [P(a), P(a + r * r)];
      expl = ["ОДЗ: ", math(rad + " \\ge 0", radS + " ≥ 0"), ", то есть x ≥ " + nS(a) + ". Обе части неотрицательны — возводим в квадрат: ", math(rad + " " + relT(R) + " " + r * r, radS + " " + relS(R) + " " + r * r), ", то есть ", math("x " + relT(R) + " " + (a + r * r), "x " + relS(R) + " " + nS(a + r * r)), ". Ответ — пересечение с ОДЗ."];
    }
    return { mode: "irq", kind: neg ? "neg" : "sq", pts: pts, ans: byPred(pts, pred), pred: pred,
      q: ["Отметьте решение неравенства ", math("\\sqrt{" + rad + "} " + relT(R) + " " + rr, "√(" + radS + ") " + relS(R) + " " + nS(rr)), "."],
      aux: [{ c: "ОДЗ: ", m: math("x \\ge " + a, "x ≥ " + nS(a)), ans: byPred(pts, function (x) { return x >= a; }) }], expl: expl };
  }

  /* --- тема 11: показательные --- */
  var EB = [[2, "2", "2"], [3, "3", "3"], [.5, "\\left(\\frac{1}{2}\\right)", "(1/2)"], [1 / 3, "\\left(\\frac{1}{3}\\right)", "(1/3)"]];
  function bpow(b, k) { var bb = b < 1 ? Math.round(1 / b) : b; return k >= 0 === (b > 1) ? P(Math.pow(bb, Math.abs(k))) : P(1, Math.pow(bb, Math.abs(k))); }
  function genExq() {
    var B = rnd(EB), b = B[0], k = ri(-2, 3), m = ri(-3, 3), R = rnd(["<", ">", "le", "ge"]), c = bpow(b, k);
    var R2 = b > 1 ? R : FLIP[R], x0 = m + k, pts = [P(x0)];
    var pred = function (x) { return cmp((x - m) - k, R2); };
    var ex = lin(1, -m, true), exS = lin(1, -m);
    return { mode: "exq", kind: b > 1 ? "up" : "down", pts: pts, ans: byPred(pts, pred), pred: pred, raw: function (x) { return Math.pow(b, x - m) - c.v; }, R: R,
      q: ["Отметьте решение неравенства ", math(B[1] + "^{" + ex + "} " + relT(R) + " " + c.t, B[2] + "^(" + exS + ") " + relS(R) + " " + c.s), "."],
      expl: ["Правая часть — степень того же основания: ", math(c.t + " = " + B[1] + "^{" + k + "}", c.s + " = " + B[2] + "^" + k), ". ",
        b > 1 ? "Основание больше 1 — функция растёт, знак неравенства сохраняется: " : "Основание меньше 1 — функция убывает, знак неравенства переворачивается: ",
        math(ex + " " + relT(R2) + " " + k, exS + " " + relS(R2) + " " + nS(k)), ", то есть ", math("x " + relT(R2) + " " + x0, "x " + relS(R2) + " " + nS(x0)), "."] };
  }
  function genBaze() {
    var c = rnd([2, 3]), pw = c === 2 ? [[2, 1], [4, 2], [8, 3], [16, 4]] : [[3, 1], [9, 2], [27, 3]], A, Bp, u, v, x, tries = 0;
    do { A = rnd(pw); Bp = rnd(pw); u = ri(-3, 3); v = ri(-3, 3); x = (Bp[1] * v - A[1] * u) / (A[1] - Bp[1]); tries++; }
    while (A[1] === Bp[1] || x !== Math.round(x) || Math.abs(x) > 12 || (!u && !v));
    var frac = Math.random() < .3, lhsT = A[0] + "^{" + lin(1, u, true) + "}", rhsT = frac ? "\\frac{1}{" + Bp[0] + "^{" + lin(-1, -v, true) + "}}" : Bp[0] + "^{" + lin(1, v, true) + "}";
    var lhsS = A[0] + "^(" + lin(1, u) + ")", rhsS = frac ? "1/" + Bp[0] + "^(" + lin(-1, -v) + ")" : Bp[0] + "^(" + lin(1, v) + ")";
    var right = Q(x), wrong = [Q(v - u), Q(u - v), Q(-x), Q(A[1] * u - Bp[1] * v)];
    var ch = choiceOf(right, wrong, function (r) { return ["x = " + qT(r), "x = " + qS(r)]; });
    var fL = function (z) { return Math.pow(A[0], z + u); }, fR = frac ? function (z) { return 1 / Math.pow(Bp[0], -z - v); } : function (z) { return Math.pow(Bp[0], z + v); };
    return { mode: "baze", sides: [fL, fR], raw: ch.raw, kind: frac ? "frac" : "pow", q: ["Решите уравнение ", math(lhsT + " = " + rhsT, lhsS + " = " + rhsS), "."], opts: ch.opts, right: ch.right,
      expl: ["Переводим всё к основанию " + c + ": ", math(A[0] + " = " + c + "^{" + A[1] + "},\\ " + Bp[0] + " = " + c + "^{" + Bp[1] + "}", "…"), frac ? " (а 1/a^n = a^(−n))" : "", ". Получаем ",
        math(c + "^{" + A[1] + "(" + lin(1, u, true) + ")} = " + c + "^{" + Bp[1] + "(" + lin(1, v, true) + ")}", "…"), ", показатели равны: ", math(A[1] + "(" + lin(1, u, true) + ") = " + Bp[1] + "(" + lin(1, v, true) + ")", "…"), " ⇒ ", math("x = " + x, "x = " + nS(x)), "."] };
  }

  /* --- тема 12: значения логарифмов --- */
  function genLval() {
    var c = rnd([2, 3, 5]), u = rnd([1, 1, 2, -1]), v; do { v = ri(-3, c === 5 ? 3 : 5); } while (!v || (c === 2 && Math.abs(v) > 5));
    if (c === 5 && Math.abs(u) === 2) u = 1;
    var num = function (e) { var r = Math.pow(c, Math.abs(e)); return e >= 0 ? [String(r), String(r)] : ["\\frac{1}{" + r + "}", "1/" + r]; };
    var base = num(u), arg = num(v), sq = Math.random() < .2 && u === 1;
    var argT = sq ? "\\sqrt{" + c + "}" : arg[0], argS = sq ? "√" + c : arg[1], vv = sq ? Q(1, 2) : Q(v);
    var right = Q(vv.p, vv.q * u);
    var wrong = [Q(vv.q * u, vv.p), Q(-right.p, right.q), Q(vv.p * u, vv.q), Q(right.p + right.q, right.q)];
    var ch = choiceOf(right, wrong, function (r) { return [qT(r), qS(r)]; });
    var bt = u === -1 ? "\\frac{1}{" + c + "}" : base[0];
    var bv = Math.pow(c, u), av = sq ? Math.sqrt(c) : Math.pow(c, v);
    return { mode: "lval", num: Math.log(av) / Math.log(bv), raw: ch.raw, kind: u === 1 ? "simple" : "base", q: ["Вычислите ", math("\\log_{" + bt + "} " + argT, "log_" + (u === -1 ? "1/" + c : base[1]) + " " + argS), "."], opts: ch.opts, right: ch.right,
      expl: [math("\\log_a b = x", "log_a b = x"), " означает ", math("a^x = b", "a^x = b"), ". Обе части — степени " + c + ": ", math((u === 1 ? c : bt + " = " + c + "^{" + u + "}") + ",\\ " + argT + " = " + c + "^{" + qT(vv) + "}", "…"),
        ". Значит, ", math((u === 1 ? c : "\\left(" + c + "^{" + u + "}\\right)") + "^x = " + c + "^{" + qT(vv) + "}", "…"), u === 1 ? "" : ", то есть " + (u === -1 ? "−x" : u + "x") + " = " + qS(vv), " ⇒ ", math("x = " + qT(right), "x = " + qS(right)), "."] };
  }
  /* --- тема 13: логарифмические неравенства --- */
  function genLnq() {
    var B = rnd(EB), b = B[0], k = ri(-1, 2), m = ri(-3, 3), R = rnd(["<", ">", "le", "ge"]), c = bpow(b, k);
    var R2 = b > 1 ? R : FLIP[R], bound = P(m * c.q + c.p, c.q); // m + b^k
    var pts = [P(m), bound], pred = function (x) { return x > m && cmp((x - m) - c.v, R2); };
    var arg = lin(1, -m, true), argS = lin(1, -m), bt = b === .5 ? "\\frac12" : b === 1 / 3 ? "\\frac13" : String(b);
    return { mode: "lnq", kind: b > 1 ? "up" : "down", pts: pts, ans: byPred(pts, pred), pred: pred, raw: function (x) { return x > m ? Math.log(x - m) / Math.log(b) - k : NaN; }, R: R,
      q: ["Отметьте решение неравенства ", math(logT(b, arg, true) + " " + relT(R) + " " + k, logT(b, argS) + " " + relS(R) + " " + nS(k)), "."],
      aux: [{ c: "ОДЗ: ", m: math("x > " + m, "x > " + nS(m)), ans: byPred(pts, function (x) { return x > m; }) }],
      expl: ["ОДЗ: ", math(arg + " > 0", argS + " > 0"), ". Число " + nS(k) + " как логарифм: ", math(k + " = \\log_{" + bt + "} " + c.t, nS(k) + " = log " + c.s), ". ",
        b > 1 ? "Основание больше 1 — знак сохраняется: " : "Основание меньше 1 — знак переворачивается: ", math(arg + " " + relT(R2) + " " + c.t, argS + " " + relS(R2) + " " + c.s), ", то есть ",
        math("x " + relT(R2) + " " + bound.t, "x " + relS(R2) + " " + bound.s), ". Ответ — вместе с ОДЗ."] };
  }

  /* --- темы 9, 10, 12: узнай график --- */
  var bT = function (a) { return a === .5 ? "\\left(\\tfrac{1}{2}\\right)" : a === 1 / 3 ? "\\left(\\tfrac{1}{3}\\right)" : String(a); };
  var bS = function (a) { return a === .5 ? "(1/2)" : a === 1 / 3 ? "(1/3)" : String(a); };
  var addN = function (n, tex) { return n ? (n > 0 ? " + " + n : (tex ? " - " : " − ") + (-n)) : ""; };
  var FAM = {
    lin: { gen: function () { return [rnd([-3, -2, -1, 1, 2, 3, .5, -.5]), ri(-3, 3)]; },
      f: function (p) { return function (x) { return p[0] * x + p[1]; }; },
      tex: function (p, tex) { var k = p[0], a = Math.abs(k), s = (k < 0 ? (tex ? "-" : "−") : "") + (a === 1 ? "" : a === .5 ? (tex ? "\\frac{1}{2}" : "½") : a) + "x"; return "y = " + s + addN(p[1], tex); },
      alt: function (p) { return [[-p[0], p[1]], [p[0], -p[1]], [-p[0], -p[1]], [p[0], p[1] + 2], [1 / p[0], p[1]], [p[0], p[1] - 2]]; } },
    kv: { gen: function () { return [rnd([1, 1, -1]), ri(-3, 3), ri(-3, 3)]; },
      f: function (p) { return function (x) { return p[0] * (x - p[1]) * (x - p[1]) + p[2]; }; },
      tex: function (p, tex) { return "y = " + (p[0] < 0 ? (tex ? "-" : "−") : "") + (p[1] ? (tex ? "(" + fac(p[1], true) + ")^2" : "(" + fac(p[1]) + ")²") : (tex ? "x^2" : "x²")) + addN(p[2], tex); },
      alt: function (p) { return [[p[0], -p[1], p[2]], [-p[0], p[1], p[2]], [p[0], p[1], -p[2]], [p[0], -p[1], -p[2]], [p[0], p[2], p[1]], [-p[0], -p[1], p[2]]]; } },
    lom: { gen: function () { return [rnd([-2, -1, 1, 2]), ri(-3, 3), ri(-3, 3)]; },
      f: function (p) { return function (x) { return p[0] / (x - p[1]) + p[2]; }; },
      tex: function (p, tex) { var k = p[0]; return "y = " + (tex ? (k < 0 ? "-" : "") + "\\frac{" + Math.abs(k) + "}{" + fac(p[1], true) + "}" : (k < 0 ? "−" : "") + Math.abs(k) + "/" + (p[1] ? "(" + fac(p[1]) + ")" : "x")) + addN(p[2], tex); },
      alt: function (p) { return [[p[0], -p[1], p[2]], [-p[0], p[1], p[2]], [p[0], p[1], -p[2]], [p[0], -p[1], -p[2]], [p[0], p[2], p[1]]]; } },
    exp: { gen: function () { return [rnd([2, 3, .5, 1 / 3]), ri(-2, 2), ri(-3, 2)]; },
      f: function (p) { return function (x) { return Math.pow(p[0], x - p[1]) + p[2]; }; },
      tex: function (p, tex) { return "y = " + (tex ? bT(p[0]) + "^{" + fac(p[1], true) + "}" : bS(p[0]) + "^" + (p[1] ? "(" + fac(p[1]) + ")" : "x")) + addN(p[2], tex); },
      alt: function (p) { return [[1 / p[0], p[1], p[2]], [p[0], -p[1], p[2]], [p[0], p[1], -p[2]], [1 / p[0], -p[1], p[2]], [p[0], -p[1], -p[2]]]; } },
    log: { gen: function () { return [rnd([2, 3, .5, 1 / 3]), ri(-3, 2), ri(-2, 2)]; },
      f: function (p) { return function (x) { return x > p[1] ? Math.log(x - p[1]) / Math.log(p[0]) + p[2] : NaN; }; },
      tex: function (p, tex) { var bt = p[0] === .5 ? (tex ? "\\frac12" : "1/2") : p[0] === 1 / 3 ? (tex ? "\\frac13" : "1/3") : String(p[0]); return "y = " + (tex ? "\\log_{" + bt + "}" + (p[1] ? "(" + fac(p[1], true) + ")" : " x") : "log_" + bt + (p[1] ? "(" + fac(p[1]) + ")" : " x")) + addN(p[2], tex); },
      alt: function (p) { return [[1 / p[0], p[1], p[2]], [p[0], -p[1], p[2]], [p[0], p[1], -p[2]], [1 / p[0], -p[1], p[2]], [p[0], -p[1], -p[2]]]; } }
  };
  // y = A·sin(bx) + d или A·cos(bx) + d: p = [0 sin | 1 cos, A, b, d]; одна клетка по x — π/2
  var argT = function (b, tex) { return b === 1 ? (tex ? " x" : " x") : b === .5 ? (tex ? "\\frac{x}{2}" : "(x/2)") : (tex ? " " : " ") + b + "x"; };
  function gonT(p, tex) { var A = p[1], a = Math.abs(A); return (A < 0 ? (tex ? "-" : "−") : "") + (a === 1 ? "" : a) + (tex ? (p[0] ? "\\cos" : "\\sin") : (a === 1 ? "" : "·") + (p[0] ? "cos" : "sin")) + argT(p[2], tex) + addN(p[3], tex); }
  FAM.gon = { gen: function () { var p; do { p = [rnd([0, 1]), rnd([1, 1, 2, 2, 3, -1, -2]), rnd([1, 1, 2, .5]), ri(-2, 2)]; } while (p[1] === 1 && p[2] === 1 && !p[3]); return p; },
    f: function (p) { return function (x) { var z = p[2] * x * Math.PI / 2; return p[1] * (p[0] ? Math.cos(z) : Math.sin(z)) + p[3]; }; },
    tex: function (p, tex) { return "y = " + gonT(p, tex); },
    alt: function (p) { return [[1 - p[0], p[1], p[2], p[3]], [p[0], -p[1], p[2], p[3]], [p[0], p[1], p[2] === 1 ? 2 : 1, p[3]], [p[0], p[1], p[2] === .5 ? 2 : .5, p[3]], [p[0], p[1], p[2], -p[3]]]; } };
  var FAMS = { 9: ["lin", "kv", "kv", "lom"], 10: ["exp"], 12: ["log"], 14: ["gon"] };
  var fix = function (p) { return p.map(function (x) { return Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : Math.abs(x - 1 / 3) < 1e-9 ? 1 / 3 : x; }); };
  function genGraf(n) {
    var fam = rnd(FAMS[n] || FAMS[9]), F = FAM[fam], p = F.gen();
    if (fam === "lin" && Math.abs(p[0]) === .5 && Math.random() < .5) p[0] *= 4;
    var seen = {}, opts = [p]; seen[JSON.stringify(p)] = 1;
    shuffle(F.alt(p).map(fix)).forEach(function (a) { var k = JSON.stringify(a); if (!seen[k] && opts.length < 4 && (fam !== "lin" || [-4, -3, -2, -1, 1, 2, 3, 4, .5, -.5].indexOf(a[0]) >= 0)) { seen[k] = 1; opts.push(a); } });
    if (opts.length < 4) return genGraf(n);
    shuffle(opts);
    return { mode: "graf", kind: fam, dir: Math.random() < .5 ? "f2g" : "g2f", p: p, opts: opts, right: opts.indexOf(p) };
  }

  /* --- темы 14–18: общее --- */
  // варианты [tex, txt] без повторов; если четырёх не набралось — null, и генератор пробует ещё раз
  function pick(right, wrong) {
    var seen = {}, opts = [right]; seen[right[0]] = 1;
    wrong.forEach(function (w) { if (opts.length < 4 && !seen[w[0]]) { seen[w[0]] = 1; opts.push(w); } });
    if (opts.length < 4) return null;
    shuffle(opts); return { opts: opts, right: opts.indexOf(right) };
  }
  function again(f) { return function () { var t; do { t = f(); } while (!t); return t; }; }
  function put(t, ch) { if (!ch) return null; t.opts = ch.opts; t.right = ch.right; return t; }
  // k·π/12 → «5π/6»
  function piQ(k, tex) { var q = Q(k, 12); if (!q.p) return "0"; var a = Math.abs(q.p), n = (a === 1 ? "" : a) + (tex ? "\\pi" : "π"), m = q.p < 0 ? (tex ? "-" : "−") : ""; return q.q === 1 ? m + n : tex ? m + "\\frac{" + n + "}{" + q.q + "}" : m + n + "/" + q.q; }
  // a + bi без «1i» и «+ 0»
  function cx(a, b, tex) { var m = tex ? "-" : "−"; if (!b) return a < 0 ? m + (-a) : String(a); var ib = (Math.abs(b) === 1 ? "" : Math.abs(b)) + "i"; return a ? (a < 0 ? m + (-a) : a) + (b < 0 ? " " + m + " " : " + ") + ib : (b < 0 ? m : "") + ib; }
  var cxo = function (a, b) { return [cx(a, b, true), cx(a, b)]; };
  var par = function (s) { return "\\left(" + s + "\\right)"; };
  // сумма слагаемых [коэффициент, tex, txt]
  function terms(a, tex) { var s = ""; a.forEach(function (x) { if (!x[0]) return; var k = Math.abs(x[0]), u = (k === 1 && x[1] ? "" : k) + (tex ? x[1] : x[2]); s += s ? (x[0] < 0 ? (tex ? " - " : " − ") : " + ") + u : (x[0] < 0 ? (tex ? "-" : "−") : "") + u; }); return s || "0"; }

  /* --- тема 14: область значений и период --- */
  var genHper = again(function () {
    var p = [rnd([0, 1]), rnd([1, 2, 3, 4, 5, -1, -2, -3, -4]), rnd([1, 2, 2, 3, 4, .5, .5]), ri(-4, 4)], A = Math.abs(p[1]), d = p[3], b = p[2], T = 24 / b;
    if (A === 1 && b === 1 && !d) return null;
    var o = function (l, h, T) { return ["\\langle " + l + ";" + h + "\\rangle,\\ " + piQ(T, true), "⟨" + nS(l) + "; " + nS(h) + "⟩, " + piQ(T)]; }, T2 = b === 1 ? 12 : 24 * b;
    return put({ mode: "hper", kind: "hper", p: p, q: ["Область значений и наименьший период функции ", math("f(x) = " + gonT(p, true), "f(x) = " + gonT(p)), ":"],
      expl: [math(p[0] ? "\\cos" : "\\sin", p[0] ? "cos" : "sin"), " принимает значения от −1 до 1. После умножения на " + nS(p[1]) + " — от " + nS(-A) + " до " + A + (d ? ", после сдвига на " + nS(d) + " — от " + nS(d - A) + " до " + nS(d + A) : "") + ". Период: ",
        math("p = " + (b === 1 ? "" : "\\frac{2\\pi}{" + (b === .5 ? "\\frac12" : b) + "} = ") + piQ(T, true), "p = " + (b === 1 ? "" : "2π / " + (b === .5 ? "(1/2)" : b) + " = ") + piQ(T)), b === 1 ? " — коэффициент при x равен 1." : b > 1 ? " — чем больше число при x, тем короче период." : " — число при x меньше 1, период длиннее."] },
      pick(o(d - A, d + A, T), shuffle([o(d - A, d + A, T2), o(-A, A, d ? T : T2), o(d - A, d + A, T === 24 ? 48 : 24), o(d, d + A, T), o(-A, A, T2)])));
  });
  /* --- тема 14: по одной функции найти другую, знак — по четверти --- */
  var QUAD = [["\\left(0;\\frac\\pi2\\right)", "(0; π/2)", "I", 1, 1], ["\\left(\\frac\\pi2;\\pi\\right)", "(π/2; π)", "II", 1, -1], ["\\left(\\pi;\\frac{3\\pi}2\\right)", "(π; 3π/2)", "III", -1, -1], ["\\left(\\frac{3\\pi}2;2\\pi\\right)", "(3π/2; 2π)", "IV", -1, 1]];
  var genKvad = again(function () {
    var T = rnd([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]]), K = QUAD[rnd([0, 1, 1, 2, 2, 3, 3])], h = T[2], s = K[3] * T[0], c = K[4] * T[1];
    var gs = Math.random() < .5, ask = rnd(LINE === "ČVUT" ? ["dr", "tg", "s2"] : ["dr", "dr", "tg"]);
    var gN = gs ? ["\\sin", "sin"] : ["\\cos", "cos"], dN = gs ? ["\\cos", "cos"] : ["\\sin", "sin"], gv = Q(gs ? s : c, h), dv = Q(gs ? c : s, h);
    var aN = ask === "dr" ? [dN[0] + "\\alpha", dN[1] + " α"] : ask === "tg" ? ["\\tg\\alpha", "tg α"] : ["\\sin2\\alpha", "sin 2α"];
    var R = ask === "dr" ? dv : ask === "tg" ? Q(s, c) : Q(2 * s * c, h * h), neg = function (x) { return Q(-x.p, x.q); };
    var W = ask === "dr" ? [neg(R), Q(h - Math.abs(gv.p), h), Q(-(h - Math.abs(gv.p)), h), gv] : ask === "tg" ? [neg(R), Q(c, s), Q(-c, s), Q(s, h)] : [neg(R), Q(s * c, h * h), Q(-s * c, h * h), Q(2 * s, h)];
    var o = function (r) { return [qT(r), qS(r)]; }, sq = Math.abs(dv.p);
    var ex = ["Из ", math("\\sin^2\\alpha + \\cos^2\\alpha = 1", "sin²α + cos²α = 1"), ": ", math("|" + dN[0] + "\\alpha| = \\sqrt{1 - \\frac{" + gv.p * gv.p + "}{" + h * h + "}} = \\frac{" + sq + "}{" + h + "}", "|" + dN[1] + " α| = " + sq + "/" + h),
      ". Четверть " + K[2] + ": sin\u00a0" + (K[3] > 0 ? ">" : "<") + "\u00a00, cos\u00a0" + (K[4] > 0 ? ">" : "<") + "\u00a00, значит ", math(dN[0] + "\\alpha = " + qT(dv), dN[1] + " α = " + qS(dv)), ". "];
    if (ask === "tg") ex.push(math("\\tg\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha} = " + qT(R), "tg α = sin α / cos α = " + qS(R)), ".");
    if (ask === "s2") ex.push(math("\\sin2\\alpha = 2\\sin\\alpha\\cos\\alpha = " + qT(R), "sin 2α = 2 sin α cos α = " + qS(R)), ".");
    return put({ mode: "kvad", kind: ask, q: ["Известно, что ", math(gN[0] + "\\alpha = " + qT(gv), gN[1] + " α = " + qS(gv)), " и ", math("\\alpha\\in" + K[0], "α ∈ " + K[1]), ". Найдите ", math(aN[0], aN[1]), "."], expl: ex }, pick(o(R), W.map(o)));
  });

  /* --- тема 15: неравенства с sin и cos на отрезке ⟨0; 2π⟩ --- */
  var GV = [["\\frac12", "1/2", .5, 2, 4], ["\\frac{\\sqrt2}2", "√2/2", Math.SQRT1_2, 3, 3], ["\\frac{\\sqrt3}2", "√3/2", Math.sqrt(3) / 2, 4, 2]]; // tex, txt, число, arcsin и arccos в π/12
  function genGneq() {
    var co = Math.random() < .5, G = rnd(GV), neg = Math.random() < .5, R = rnd(["<", ">", "le", "ge"]), c = neg ? -G[2] : G[2], al = co ? G[4] : G[3];
    var a = co ? (neg ? 12 - al : al) : (neg ? 12 + al : al), b = co ? 24 - a : (neg ? 24 - al : 12 - al);
    var pts = [0, a, b, 24].map(function (k) { return { v: k * Math.PI / 12, s: piQ(k), t: piQ(k, true) }; });
    var d = function (x) { var y = (co ? Math.cos(x) : Math.sin(x)) - c; return Math.abs(y) < 1e-9 ? 0 : y; }, pred = function (x) { return x >= 0 && x <= 2 * Math.PI && cmp(d(x), R); };
    var F = co ? ["\\cos x", "cos x"] : ["\\sin x", "sin x"], cT = (neg ? "-" : "") + G[0], cS = (neg ? "−" : "") + G[1], mid = d((pts[1].v + pts[2].v) / 2) > 0;
    return { mode: "gneq", kind: co ? "cos" : "sin", dom: true, pts: pts, ans: byPred(pts, pred), pred: pred,
      q: ["Отметьте на отрезке ", math("\\langle0;2\\pi\\rangle", "⟨0; 2π⟩"), " решение неравенства ", math(F[0] + " " + relT(R) + " " + cT, F[1] + " " + relS(R) + " " + cS), "."],
      expl: ["Равенство ", math(F[0] + " = " + cT, F[1] + " = " + cS), " — при ", math("x = " + pts[1].t, "x = " + pts[1].s), " и ", math("x = " + pts[2].t, "x = " + pts[2].s), ". На окружности " + (co ? "cos — это координата x: " : "sin — это высота точки: ") + "между этими точками " + (co ? "cos" : "sin") + (mid ? " больше " : " меньше "), math(cT, cS), ", на остальных дугах — " + (mid ? "меньше" : "больше") + ". Знак " + (STRICT(R) ? "строгий — граничные точки не входят." : "нестрогий — граничные точки входят.")] };
  }
  /* --- тема 15: сколько решений (замена t = sin x) --- */
  var genPoc = again(function () {
    var V = [Q(1, 2), Q(-1, 2), Q(1), Q(-1), Q(0), Q(2), Q(-2), Q(3)], u = rnd(V), w = rnd(V); if (u.v === w.v) return null;
    var A = u.q * w.q, B = -(u.p * w.q + w.p * u.q), C = u.p * w.p, co = Math.random() < .5, mix = B && Math.random() < .35;
    var f = co ? ["\\cos x", "cos x"] : ["\\sin x", "sin x"], f2 = co ? ["\\cos^2x", "cos²x"] : ["\\sin^2x", "sin²x"], g2 = co ? ["\\sin^2x", "sin²x"] : ["\\cos^2x", "cos²x"];
    var L = mix ? [[A, g2[0], g2[1]], [-B, f[0], f[1]], [-A - C, "", ""]] : [[A, f2[0], f2[1]], [B, f[0], f[1]], [C, "", ""]];
    var cnt = function (r) { return Math.abs(r.v) > 1 ? 0 : Math.abs(r.v) === 1 ? 1 : 2; }, n = cnt(u) + cnt(w), word = ["нет решений", "одно решение", "два решения"];
    var o = function (k) { return [String(k), String(k)]; }, ex = [];
    if (mix) ex.push("Сначала ", math(g2[0] + " = 1 - " + f2[0], g2[1] + " = 1 − " + f2[1]), ". ");
    ex.push("Замена ", math("t = " + f[0], "t = " + f[1]), ": ", math(terms([[A, "t^2", "t²"], [B, "t", "t"], [C, "", ""]], true) + " = 0", terms([[A, "t^2", "t²"], [B, "t", "t"], [C, "", ""]]) + " = 0"), ", корни ", math("t_1 = " + qT(u) + ",\\ t_2 = " + qT(w), "t₁ = " + qS(u) + ", t₂ = " + qS(w)), ". ");
    [u, w].forEach(function (r) { ex.push(math(f[0] + " = " + qT(r), f[1] + " = " + qS(r)), " — " + word[cnt(r)] + (Math.abs(r.v) > 1 ? ", ведь |t| > 1" : "") + (r === u ? "; " : ". ")); });
    ex.push("Всего: " + n + ".");
    return put({ mode: "poc", kind: mix ? "mix" : "sub", q: ["Сколько решений имеет уравнение ", math(terms(L, true) + " = 0", terms(L) + " = 0"), " в промежутке ", math("\\langle0;2\\pi)", "⟨0; 2π)"), "?"], expl: ex },
      pick(o(n), shuffle([0, 1, 2, 3, 4].filter(function (k) { return k !== n; })).map(o)));
  });

  /* --- тема 16: вычисления --- */
  var nz = function (a) { var x; do { x = ri(-a, a); } while (!x); return x; };
  var genKalk = again(function () {
    var k = rnd(["mul", "mul", "sq", "div", "div", "abs", "sdr"]), a = nz(4), b = nz(4), c = nz(4), d = nz(4), Z = cxo(a, b), W = cxo(c, d), q, ex, R, wr;
    if (k === "mul") {
      R = [a * c - b * d, a * d + b * c]; wr = [[a * c + b * d, R[1]], [R[0], a * d - b * c], [a * c, b * d], [R[0], -R[1]]];
      q = ["Вычислите ", math("(" + Z[0] + ")(" + W[0] + ")", "(" + Z[1] + ")(" + W[1] + ")"), "."];
      ex = ["Раскрываем скобки как у многочленов и заменяем ", math("i^2 = -1", "i² = −1"), ": действительная часть ", math(sumT([a * c, -b * d], true) + " = " + R[0], sumT([a * c, -b * d]) + " = " + nS(R[0])), ", мнимая ", math(sumT([a * d, b * c], true) + " = " + R[1], sumT([a * d, b * c]) + " = " + nS(R[1])), "."];
    } else if (k === "sq") {
      R = [a * a - b * b, 2 * a * b]; wr = [[a * a + b * b, 2 * a * b], [a * a - b * b, 0], [a * a - b * b, a * b], [a * a - b * b, -2 * a * b]];
      q = ["Вычислите ", math("(" + Z[0] + ")^2", "(" + Z[1] + ")²"), "."];
      ex = [math("(a+bi)^2 = a^2 - b^2 + 2abi", "(a + bi)² = a² − b² + 2abi"), ": ", math(a * a + " - " + b * b + " + 2\\cdot" + (a < 0 ? "(" + a + ")" : a) + "\\cdot" + (b < 0 ? "(" + b + ")" : b) + "i", "a² − b² + 2abi"), " ", math("{} = " + cx(R[0], R[1], true), "= " + cx(R[0], R[1])), ". Минус — потому что ", math("i^2 = -1", "i² = −1"), "."];
    } else if (k === "div") { // делимое подбираем так, чтобы частное было целым
      c = nz(3); d = nz(3); W = cxo(c, d); var N = c * c + d * d, x = a * c - b * d, y = a * d + b * c, X = cxo(x, y); R = [a, b]; wr = [[a, -b], [-a, b], [b, a], [a * N, b * N]];
      q = ["Вычислите ", math("\\frac{" + X[0] + "}{" + W[0] + "}", "(" + X[1] + ") / (" + W[1] + ")"), "."];
      ex = ["Умножаем числитель и знаменатель на сопряжённое ", math(cx(c, -d, true), cx(c, -d)), ". В знаменателе ", math(c * c + " + " + d * d + " = " + N, c * c + " + " + d * d + " = " + N), ", в числителе ", math(cx(a * N, b * N, true), cx(a * N, b * N)), ". Делим на " + N + "."];
    } else if (k === "abs") {
      var A = rnd([[3, 4], [4, 3], [6, 8], [5, 12], [8, 15], [1, 2], [2, 3], [3, 1], [1, 4], [5, 2]]); a = A[0] * rnd([1, -1]); b = A[1] * rnd([1, -1]); Z = cxo(a, b);
      var S = a * a + b * b, rt = Math.round(Math.sqrt(S)), D = Math.abs(a * a - b * b), so = function (n) { var r = Math.round(Math.sqrt(n)); return r * r === n ? [String(r), String(r)] : ["\\sqrt{" + n + "}", "√" + n]; };
      return put({ mode: "kalk", kind: "abs", q: ["Найдите модуль: ", math("|" + Z[0] + "|", "|" + Z[1] + "|"), "."],
        expl: ["Модуль — расстояние от нуля: ", math("|z| = \\sqrt{a^2+b^2}", "|z| = √(a² + b²)"), " ", math("{} = \\sqrt{" + a * a + " + " + b * b + "} = " + so(S)[0], "= √(" + a * a + " + " + b * b + ") = " + so(S)[1]), ". Само i под корень не входит."] },
        pick(so(S), shuffle([so(D), [String(Math.abs(a) + Math.abs(b)), String(Math.abs(a) + Math.abs(b))], [String(S), String(S)], so(S + 1)])));
    } else {
      R = [c * a + b * d, a * d - b * c]; // z̄·w
      wr = [[a * c - b * d, a * d + b * c], [R[0], -R[1]], [a * c - b * d, a * d - b * c], [R[0], a * d + b * c]];
      q = ["Дано ", math("z = " + Z[0] + ",\\ w = " + W[0], "z = " + Z[1] + ", w = " + W[1]), ". Вычислите ", math("\\overline z\\cdot w", "z̄ · w"), "."];
      ex = ["Сопряжённое: меняем знак только у мнимой части, ", math("\\overline z = " + cx(a, -b, true), "z̄ = " + cx(a, -b)), ". Дальше обычное умножение: ", math("(" + cx(a, -b, true) + ")(" + W[0] + ")", "(" + cx(a, -b) + ")(" + W[1] + ")"), " ", math("{} = " + cx(R[0], R[1], true), "= " + cx(R[0], R[1])), "."];
    }
    return put({ mode: "kalk", kind: k, q: q, expl: ex }, pick(cxo(R[0], R[1]), wr.map(function (z) { return cxo(z[0], z[1]); })));
  });
  /* --- тема 16: квадратные уравнения с D < 0 --- */
  var genKvr = again(function () {
    var m = ri(-4, 4), n = ri(1, 5), a = Math.random() < .25 ? 2 : 1, p = -2 * m * a, q = (m * m + n * n) * a, D = p * p - 4 * a * q;
    var pm = function (r, k, im) { var u = (k === 1 && im ? "" : k) + (im ? "i" : ""); return [(r || "") + "\\pm " + u, (r ? nS(r) : "") + (r ? " ± " : "±") + u]; };
    var L = [[a, "x^2", "x²"], [p, "x", "x"], [q, "", ""]];
    return put({ mode: "kvr", kind: m ? "full" : "pure", q: ["Решите в ℂ уравнение ", math(terms(L, true) + " = 0", terms(L) + " = 0"), "."],
      expl: [math("D = " + D, "D = " + nS(D)), "\u00a0<\u00a00: действительных корней нет, но в\u00a0ℂ их два — сопряжённая пара. ", math("\\sqrt{-D} = " + 2 * n * a, "√(−D) = " + 2 * n * a), ", поэтому ",
        math("x_{1,2} = \\frac{" + (p ? -p : "") + "\\pm " + 2 * n * a + "i}{" + 2 * a + "} = " + pm(m, n, 1)[0], "x = " + pm(m, n, 1)[1]), ". Проверка по Виету: сумма корней ", math(2 * m, nS(2 * m)), ", произведение ", math(m * m + " + " + n * n + " = " + (m * m + n * n), m * m + " + " + n * n + " = " + (m * m + n * n)), "."] },
      pick(pm(m, n, 1), shuffle(m ? [pm(-m, n, 1), pm(m, 2 * n, 1), pm(m, n, 0), pm(2 * m, 2 * n, 1), pm(m, n * n, 1)] : [pm(0, n, 0), pm(0, n * n, 1), pm(0, 2 * n, 1), pm(n, 1, 1)])));
  });

  /* --- тема 17: модуль и угол --- */
  // k·15°: составляющие точки как [множитель, «√3» или «»]
  function comp(m, s3, tex, im) { var a = Math.abs(m), sg = m < 0 ? (tex ? "-" : "−") : "", u = s3 ? (a === 1 ? "" : a) + (tex ? "\\sqrt3" : "√3") : im && a === 1 ? "" : String(a); return sg + u + (im ? (s3 && tex ? "\\,i" : "i") : ""); }
  function polar(k, m) { // точка под углом k·15°, m — масштаб; {tex, txt, r}
    var q = k % 24, cs = Math.round(Math.cos(q * Math.PI / 12) * 1e6) / 1e6, sn = Math.round(Math.sin(q * Math.PI / 12) * 1e6) / 1e6, sg = function (v) { return v > 0 ? 1 : v < 0 ? -1 : 0; };
    var ty = q % 6 === 0 ? "ax" : q % 3 === 0 ? "d" : "t", A, B, r;
    if (ty === "ax") { A = [sg(cs) * m, 0]; B = [sg(sn) * m, 0]; r = [String(m), String(m), m]; }
    else if (ty === "d") { A = [sg(cs) * m, 0]; B = [sg(sn) * m, 0]; r = [(m === 1 ? "" : m) + "\\sqrt2", (m === 1 ? "" : m) + "√2", m * Math.SQRT2]; }
    else { var big = Math.abs(cs) > .6; A = [sg(cs) * m, big]; B = [sg(sn) * m, !big]; r = [String(2 * m), String(2 * m), 2 * m]; }
    var w = function (tex) { var a = A[0] ? comp(A[0], A[1], tex) : "", b = B[0] ? comp(B[0], B[1], tex, true) : ""; return a && b ? a + (B[0] < 0 ? " " + b.replace(/^[-−]/, function (c) { return c + " "; }) : " + " + b) : a || b; };
    return { t: w(true), s: w(false), r: r, k: q, A: A, B: B, quad: ty === "ax" ? "" : ["I", "II", "III", "IV"][Math.floor(q / 6)] };
  }
  var ANG = [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22];
  var genGtv = again(function () {
    var k = Math.random() < .15 ? rnd([6, 12, 18]) : rnd(ANG), z = polar(k, rnd([1, 1, 2, 3])), r = z.r, ax = k % 6 === 0;
    var o = function (r, k) { k = (k + 48) % 24; return ["|z| = " + r[0] + ",\\ \\varphi = " + piQ(k, true), "|z| = " + r[1] + ", φ = " + piQ(k)]; };
    var ref = k % 12 > 6 ? 12 - k % 12 : k % 12, bad = ax ? [k + 6, k + 12, k + 18] : [24 - k, 12 - k, 12 + k, 6 - k].concat([6 - ref]);
    var qd = { I: "φ = " + piQ(ref), II: "φ = π − " + piQ(ref), III: "φ = π + " + piQ(ref), IV: "φ = 2π − " + piQ(ref) }[z.quad];
    return put({ mode: "gtv", kind: ax ? "ax" : "q" + z.quad, z: z, q: ["Модуль и аргумент числа ", math("z = " + z.t, "z = " + z.s), ", если ", math("\\varphi\\in\\langle0;2\\pi)", "φ ∈ ⟨0; 2π)"), ":"],
      expl: ax ? ["Точка лежит на оси, на расстоянии " + r[1] + " от нуля. Угол от положительной полуоси Re против часовой стрелки: ", math("\\varphi = " + piQ(k, true), "φ = " + piQ(k)), "."]
        : ["Модуль ", math("|z| = \\sqrt{a^2+b^2} = " + r[0], "|z| = √(a² + b²) = " + r[1]), ". Угол с осью Re без учёта знаков — ", math(piQ(ref, true), piQ(ref)), ". Знаки частей: Re\u00a0" + (z.A[0] > 0 ? ">" : "<") + "\u00a00, Im\u00a0" + (z.B[0] > 0 ? ">" : "<") + "\u00a00" + " — четверть " + z.quad + ", поэтому " + qd + (z.quad === "I" ? "" : " = " + piQ(k)) + "."] },
      pick(o(r, k), shuffle(bad).map(function (b) { return o(r, b); })));
  });
  /* --- тема 17: формула Муавра --- */
  var genMoiv = again(function () {
    var k = rnd(ANG), diag = k % 3 === 0, n = diag ? ri(3, 10) : rnd([3, 3, 6, 6, 9]), z = polar(k, 1), R = diag ? Math.pow(2, n / 2) : Math.pow(2, n), kn = k * n % 24;
    var re = Math.round(R * Math.cos(kn * Math.PI / 12)), im = Math.round(R * Math.sin(kn * Math.PI / 12));
    var Rt = diag ? (n % 2 ? (n === 3 ? "" : Math.pow(2, (n - 1) / 2)) + "\\sqrt2" : String(R)) : String(R), Rs = Rt.replace("\\sqrt2", "√2"); if (n === 3 && diag) { Rt = "2\\sqrt2"; Rs = "2√2"; }
    return put({ mode: "moiv", kind: diag ? "diag" : "tri", n: n, z: z, q: ["Вычислите ", math(par(z.t) + "^{" + n + "}", "(" + z.s + ")^" + n), "."],
      expl: ["Модуль ", math(z.r[0], z.r[1]), ", угол ", math(piQ(k, true), piQ(k)), ". Муавр: модуль возводим в степень — ", math(z.r[0].length > 1 ? "\\left(" + z.r[0] + "\\right)^{" + n + "} = " + Rt : z.r[0] + "^{" + n + "} = " + Rt, "= " + Rs), ", угол умножаем на " + n + " — ", math(n + "\\cdot" + piQ(k, true) + " = " + piQ(k * n, true), n + " · " + piQ(k) + " = " + piQ(k * n)),
        k * n >= 24 ? [", без полных оборотов это ", math(piQ(kn, true), piQ(kn))] : "", ". Получаем ", math(cx(re, im, true), cx(re, im)), "."].reduce(function (a, x) { return a.concat(x); }, []) },
      pick(cxo(re, im), shuffle([cxo(-re, -im), cxo(-im, re), cxo(im, -re)])));
  });

  /* --- тема 18: члены последовательности --- */
  var sub = function (k) { return String(k).split("").map(function (c) { return "₀₁₂₃₄₅₆₇₈₉"[c]; }).join(""); };
  var num1 = function (x) { return [String(x), nS(x)]; };
  var genClen = again(function () {
    var kind = rnd(["vz", "vz", "rek", "rek", "sou", "ind"]), k, R, wr, q, ex;
    if (kind === "vz") {
      var v = rnd([0, 1, 2]); k = ri(4, 9);
      if (v === 0) { var b = ri(2, 6), c = ri(-3, 3); R = k * k - b * k + c; wr = [k * k + b * k + c, 2 * k - b * k + c, R + 2 * k + 1 - b, k * k - b + c]; q = [terms([[1, "n^2", "n²"], [-b, "n", "n"], [c, "", ""]], true), terms([[1, "n^2", "n²"], [-b, "n", "n"], [c, "", ""]])]; ex = k * k + " - " + b + "\\cdot" + k + addN(c, true) + " = " + R; }
      else if (v === 1) { var p = ri(2, 5), s = ri(-3, 3); R = (k % 2 ? -1 : 1) * (p * k + s); wr = [-R, (k % 2 ? 1 : -1) * (p * k - s), -k * (p * k + s), (k % 2 ? 1 : -1) * (p * (k + 1) + s)]; q = ["(-1)^n" + (s ? "(" + lin(p, s, true, "n") + ")" : "\\cdot" + p + "n"), "(−1)^n · " + (s ? "(" + lin(p, s, false, "n") + ")" : p + "n")]; ex = "(-1)^{" + k + "}\\cdot" + (p * k + s < 0 ? "(" + (p * k + s) + ")" : p * k + s) + " = " + R; }
      else { k = ri(3, 6); var h = ri(1, 5); R = Math.pow(2, k) - h * k; wr = [2 * k - h * k, Math.pow(2, k - 1) - h * k, k * k - h * k, Math.pow(2, k) - h]; q = ["2^n - " + (h === 1 ? "" : h) + "n", "2^n − " + (h === 1 ? "" : h) + "n"]; ex = "2^{" + k + "} - " + (h === 1 ? "" : h + "\\cdot") + k + " = " + R; }
      return put({ mode: "clen", kind: kind, q: ["Дана последовательность ", math("a_n = " + q[0], "a_n = " + q[1]), ". Найдите ", math("a_{" + k + "}", "a" + sub(k)), "."], expl: ["Подставляем n = " + k + " вместо каждого n: ", math("a_{" + k + "} = " + ex, "a" + sub(k) + " = " + nS(R)), "."] }, pick(num1(R), shuffle(wr).map(num1)));
    }
    if (kind === "rek") {
      var a1 = ri(-2, 5), m = rnd([2, 2, 3, -1, -2]), d = nz(4), L = [a1], i; k = ri(4, 5); for (i = 1; i < 7; i++) L.push(m * L[i - 1] + d);
      if (L[1] === L[0]) return null; R = L[k - 1]; wr = [L[k], L[k - 2], R - d, m * L[k - 2] - d, R + 1];
      q = terms([[m, "a_n", "a_n"], [d, "", ""]], true);
      return put({ mode: "clen", kind: kind, q: ["Дано ", math("a_1 = " + a1, "a₁ = " + nS(a1)), ", ", math("a_{n+1} = " + q, "a_(n+1) = " + terms([[m, "a_n", "a_n"], [d, "", ""]])), ". Найдите ", math("a_" + k, "a" + sub(k)), "."],
        expl: L.slice(0, k).reduce(function (a, x, j) { return a.concat(j ? ", " : "", math("a_" + (j + 1) + " = " + x, "a" + sub(j + 1) + " = " + nS(x))); }, ["Идём по шагам, каждый член — из предыдущего: "]).concat(".") }, pick(num1(R), shuffle(wr).map(num1)));
    }
    if (kind === "sou") {
      var e = rnd([1, 1, 2]), g1 = ri(-3, 5); k = ri(4, 9); var S = function (n) { return e * n * n + g1 * n; }; R = S(k) - S(k - 1); wr = [S(k), S(k - 1), S(k + 1) - S(k), S(k) + S(k - 1)];
      return put({ mode: "clen", kind: kind, q: ["Сумма первых n членов ", math("s_n = " + terms([[e, "n^2", "n²"], [g1, "n", "n"]], true), "s_n = " + terms([[e, "n^2", "n²"], [g1, "n", "n"]])), ". Найдите ", math("a_" + k, "a" + sub(k)), "."],
        expl: ["Член — это разность соседних сумм: ", math("a_" + k + " = s_" + k + " - s_" + (k - 1) + " = " + S(k) + " - " + (S(k - 1) < 0 ? "(" + S(k - 1) + ")" : S(k - 1)) + " = " + R, "a" + sub(k) + " = s" + sub(k) + " − s" + sub(k - 1) + " = " + nS(R)), "."] }, pick(num1(R), shuffle(wr).map(num1)));
    }
    var z = ri(1, 6), y; k = ri(4, 12); y = k * k - z * k; // n² − zn = y: корни k и z − k
    if (z - k > 0 || y <= 0) return null;
    return put({ mode: "clen", kind: kind, q: ["Какой по счёту член последовательности ", math("a_n = " + terms([[1, "n^2", "n²"], [-z, "n", "n"]], true), "a_n = " + terms([[1, "n^2", "n²"], [-z, "n", "n"]])), " равен " + y + "?"],
      expl: ["Решаем ", math("n^2 - " + (z === 1 ? "" : z) + "n = " + y, "n² − " + (z === 1 ? "" : z) + "n = " + y), ": корни ", math("n = " + k, "n = " + k), " и ", math("n = " + (z - k), "n = " + nS(z - k)), ". Номер — натуральное число, поэтому подходит только " + k + "."] }, pick([k + ".", k + "-й"], shuffle([k - 1, k + 1, k + z, k + 2, k - 2]).filter(function (x) { return x > 0; }).map(function (x) { return [x + ".", x + "-й"]; })));
  });
  /* --- тема 18: формула по первым членам --- */
  var F1 = { // семейства: [tex, txt, функция]
    lin: function (p, q) { return [lin(p, q, true, "n"), lin(p, q, false, "n"), function (n) { return p * n + q; }]; },
    geo: function (c, r, s) { var e = s ? ["n" + (s < 0 ? "-" : "+") + Math.abs(s), "(n" + (s < 0 ? "−" : "+") + Math.abs(s) + ")"] : ["n", "n"]; return [(c === 1 ? "" : c + "\\cdot") + r + "^{" + e[0] + "}", (c === 1 ? "" : c + "·") + r + "^" + e[1], function (n) { return c * Math.pow(r, n + s); }]; },
    sq: function (q, h) { return [(h ? "(n" + (h < 0 ? "-" : "+") + Math.abs(h) + ")^2" : "n^2") + addN(q, true), (h ? "(n" + (h < 0 ? "−" : "+") + Math.abs(h) + ")²" : "n²") + addN(q), function (n) { return (n + h) * (n + h) + q; }]; },
    alt: function (s, p, q) { var a = p === 1 && !q ? "n" : lin(p, q, true, "n"), b = q ? "(" + a + ")" : p === 1 ? "n" : "\\cdot" + a; return ["(-1)^{n" + (s ? "+1" : "") + "}" + b, "(−1)^" + (s ? "(n+1)" : "n") + " · " + (q ? "(" + lin(p, q, false, "n") + ")" : lin(p, q, false, "n")), function (n) { return ((n + s) % 2 ? -1 : 1) * (p * n + q); }]; },
    fr: function (a, b, c, d) { return ["\\frac{" + lin(a, b, true, "n") + "}{" + lin(c, d, true, "n") + "}", (b ? "(" + lin(a, b, false, "n") + ")" : lin(a, b, false, "n")) + "/" + (d ? "(" + lin(c, d, false, "n") + ")" : lin(c, d, false, "n")), function (n) { return (a * n + b) / (c * n + d); }, function (n) { return [a * n + b, c * n + d]; }]; }
  };
  var genVzor = again(function () {
    var k = rnd(["lin", "lin", "geo", "sq", "alt", "fr"]), f, W, why, N = [1, 2, 3, 4];
    if (k === "lin") { var p = rnd([2, 3, 4, 5, -2, -3]), q = ri(-4, 6); f = F1.lin(p, q); W = [F1.lin(p, q + p), F1.lin(p, q - p), F1.lin(q || 1, p), F1.lin(-p, q + 2 * p), F1.lin(p, -q)]; why = ["Соседние члены отличаются на " + nS(p) + " — это коэффициент при n. Свободный член находим по первому: ", math("a_1 = " + (q ? p + (q < 0 ? " - " : " + ") + Math.abs(q) + " = " : "") + (p + q), "a₁ = " + nS(p + q)), "."]; }
    else if (k === "geo") { var c = rnd([1, 1, 3, 5]), r = rnd([2, 2, 3]), s = rnd([0, -1, 1]); if (c === r) return null; f = F1.geo(c, r, s); W = [F1.geo(c, r, s === 0 ? -1 : 0), F1.geo(c, r, s + 1), F1.geo(c, r, s - 1), F1.lin(f[2](2) - f[2](1), 2 * f[2](1) - f[2](2)), F1.sq(f[2](1) - 1, 0)]; why = ["Каждый следующий член в " + r + " раза больше — это степень числа " + r + ". Показатель проверяем по первому члену: при n = 1 должно получиться " + f[2](1) + "."]; }
    else if (k === "sq") { var u = ri(-3, 5), h = rnd([0, 0, 1]); f = F1.sq(u, h); W = [F1.sq(-u, h), F1.sq(u, 1 - h), F1.lin(f[2](2) - f[2](1), 2 * f[2](1) - f[2](2)), F1.sq(u + 1, h), F1.geo(1, 2, 0)]; why = ["Разности соседних членов сами растут на 2: " + [1, 2, 3].map(function (n) { return f[2](n + 1) - f[2](n); }).join(", ") + ". Так ведёт себя ", math("n^2", "n²"), "; остаётся подобрать сдвиг по первому члену."]; }
    else if (k === "alt") { var s1 = rnd([0, 1]), p1 = rnd([1, 2, 3]), q1 = rnd([0, 0, 1, -1]); if (p1 + q1 <= 0) q1 = 0; f = F1.alt(s1, p1, q1); W = [F1.alt(1 - s1, p1, q1), F1.lin(p1, q1), F1.lin(-p1, -q1), F1.alt(s1, p1, q1 + 1), F1.alt(s1, p1 + 1, q1)]; why = ["Знаки чередуются — значит, есть множитель ", math("(-1)^n", "(−1)^n"), " или ", math("(-1)^{n+1}", "(−1)^(n+1)"), ". Первый член " + (f[2](1) < 0 ? "отрицательный, подходит " : "положительный, подходит "), math(s1 ? "(-1)^{n+1}" : "(-1)^n", s1 ? "(−1)^(n+1)" : "(−1)^n"), "."]; }
    else { var T = rnd([[1, 0, 1, 1], [1, 1, 1, 0], [2, 1, 1, 1], [2, -1, 1, 1], [1, 0, 2, 1], [1, 2, 1, 0], [1, 0, 1, 2], [1, 1, 2, 1]]); f = F1.fr.apply(null, T); W = [F1.fr(T[2], T[3], T[0], T[1]), F1.fr(T[0], T[1] + 1, T[2], T[3]), F1.fr(T[0], T[1], T[2], T[3] + 1), F1.fr(T[0], T[1], T[2] + 1, T[3])]; why = ["Смотрим отдельно на числители " + N.map(function (n) { return f[3](n)[0]; }).join(", ") + " и знаменатели " + N.map(function (n) { return f[3](n)[1]; }).join(", ") + "."]; }
    var key = function (g) { return [1, 2, 3, 4].map(function (n) { return g[2](n).toFixed(6); }).join(); }, me = key(f), T4 = N.map(function (n) { return f[3] ? ["\\frac{" + f[3](n)[0] + "}{" + f[3](n)[1] + "}", f[3](n).join("/")] : num1(f[2](n)); });
    var o = function (g) { return [g[0], g[1]]; }, bad = shuffle(W.filter(function (g) { return key(g) !== me && isFinite(g[2](1)); }));
    return put({ mode: "vzor", kind: k, first: N.map(f[2]), q: ["Первые члены: ", math(T4.map(function (x) { return x[0]; }).join(";\\ ") + ";\\ \\dots", T4.map(function (x) { return x[1]; }).join("; ") + "; …"), " Какая формула подходит для ", math("a_n", "a_n"), "?"],
      expl: why.concat([" Проверка: ", math("a_4 = " + T4[3][0], "a₄ = " + T4[3][1]), " тоже сходится."]) }, pick(o(f), bad.map(o)));
  });
  /* --- тема 18: возрастает или убывает --- */
  function genMono() {
    var k = rnd(["lin", "kv", "kv", "fr", "fr", "alt", "exp"]), f, tex, txt, ty, ex, a, b, c, d;
    if (k === "lin") { a = nz(5); b = ri(-6, 9); tex = b ? terms([[b, "", ""], [a, "n", "n"]], true) : lin(a, 0, true, "n"); txt = b ? terms([[b, "", ""], [a, "n", "n"]]) : lin(a, 0, false, "n"); f = function (n) { return a * n + b; }; ty = a > 0 ? 0 : 1; ex = [math("a_{n+1} - a_n = " + a, "a_(n+1) − a_n = " + nS(a)), a > 0 ? " > 0 при любом n." : " < 0 при любом n."]; }
    else if (k === "kv") { // n² − bn или bn − n²; разность 2n + 1 − b
      b = rnd([-3, -1, 0, 1, 2, 4, 5, 6, 7, 8]); var s = rnd([1, 1, -1]); tex = s > 0 ? terms([[1, "n^2", "n²"], [-b, "n", "n"]], true) : b > 0 ? terms([[b, "n", "n"], [-1, "n^2", "n²"]], true) : terms([[-1, "n^2", "n²"], [b, "n", "n"]], true); txt = s > 0 ? terms([[1, "n^2", "n²"], [-b, "n", "n"]]) : b > 0 ? terms([[b, "n", "n"], [-1, "n^2", "n²"]]) : terms([[-1, "n^2", "n²"], [b, "n", "n"]]);
      f = function (n) { return s * (n * n - b * n); }; ty = b >= 4 ? 2 : s > 0 ? 0 : 1; var dT = s > 0 ? terms([[2, "n", "n"], [1 - b, "", ""]], true) : terms(b > 1 ? [[b - 1, "", ""], [-2, "n", "n"]] : [[-2, "n", "n"], [b - 1, "", ""]], true), dS = s > 0 ? terms([[2, "n", "n"], [1 - b, "", ""]]) : terms(b > 1 ? [[b - 1, "", ""], [-2, "n", "n"]] : [[-2, "n", "n"], [b - 1, "", ""]]);
      var last = Math.floor((b + 1) / 2);
      ex = [math("a_{n+1} - a_n = " + dT, "a_(n+1) − a_n = " + dS)].concat(ty < 2 ? [s > 0 ? " > 0 при любом натуральном n." : " < 0 при любом натуральном n."] : [": при n = 1 это " + nS(f(2) - f(1)) + ", а при n = " + (last + 1) + " — " + nS(f(last + 2) - f(last + 1)) + ". Знак меняется, поэтому по первым членам судить нельзя."]); }
    else if (k === "fr") { do { a = ri(0, 4); b = ri(-3, 5); c = ri(1, 4); } while (a * c === b || (!a && b <= 0)); d = a * c - b; tex = "\\frac{" + lin(a, b, true, "n") + "}{" + lin(1, c, true, "n") + "}"; txt = "(" + lin(a, b, false, "n") + ")/(" + lin(1, c, false, "n") + ")"; f = function (n) { return (a * n + b) / (n + c); }; ty = d > 0 ? 0 : 1;
      ex = [math("a_{n+1} - a_n = \\frac{" + d + "}{(n+" + c + ")(n+" + (c + 1) + ")}", "a_(n+1) − a_n = " + nS(d) + "/((n+" + c + ")(n+" + (c + 1) + "))"), ". Знаменатель положительный, знак решает числитель: разность " + (d > 0 ? "> 0" : "< 0") + " при любом n."]; }
    else if (k === "alt") { a = rnd([1, 2, 3]); b = rnd([0, 1]); tex = b ? "\\frac{(-1)^n}{n" + (a > 1 ? "+" + (a - 1) : "") + "}" : "(-1)^n" + (a === 1 ? "n" : "\\cdot" + a + "n"); txt = b ? "(−1)^n / " + (a > 1 ? "(n+" + (a - 1) + ")" : "n") : "(−1)^n · " + (a === 1 ? "" : a) + "n"; f = function (n) { return (n % 2 ? -1 : 1) * (b ? 1 / (n + a - 1) : a * n); }; ty = 2; ex = ["Знаки членов чередуются: −, +, −, +… Последовательность то растёт, то падает."]; }
    else { a = rnd([2, 3]); b = rnd([1, 0]); c = rnd([1, -1]); tex = (c < 0 ? "-" : "") + (b ? a + "^n" : "\\left(\\frac1" + a + "\\right)^n"); txt = (c < 0 ? "−" : "") + (b ? a + "^n" : "(1/" + a + ")^n"); f = function (n) { return c * Math.pow(b ? a : 1 / a, n); }; ty = (b === 1) === (c > 0) ? 0 : 1;
      ex = [b ? math(a + "^n", a + "^n") : math("\\left(\\frac1" + a + "\\right)^n", "(1/" + a + ")^n"), b ? " растёт (основание больше 1)" : " убывает (основание меньше 1)", c < 0 ? ", а минус перед степенью меняет направление на обратное." : "."]; }
    var W = [[null, "возрастает"], [null, "убывает"], [null, "не монотонна"]];
    return { mode: "mono", kind: k, opts: W, right: ty, terms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(f), q: ["Как ведёт себя последовательность ", math("a_n = " + tex, "a_n = " + txt), "?"], expl: [["Она возрастает. ", "Она убывает. ", "Она не монотонна: не возрастает и не убывает. "][ty]].concat(ex) };
  }

  var GEN = { venn: genVenn, int: genInt, mocn: genMocn, sous: genSous, viet: genViet, par: genPar, abs: genAbs, inq: genInq, abq: genAbq, kor: genKor, lkor: genLkor,
    irq: genIrq, exq: genExq, baze: genBaze, lval: genLval, lnq: genLnq, graf: function () { return genGraf(topic); },
    hper: genHper, kvad: genKvad, gneq: genGneq, poc: genPoc, kalk: genKalk, kvr: genKvr, gtv: genGtv, moiv: genMoiv, clen: genClen, vzor: genVzor, mono: genMono };

  /* =====================================================================
   *  ОКНО
   * ===================================================================== */
  var sess = { n: 0, ok: 0, row: 0, best: 0 };
  function record(t, ok) {
    st = load(); st.log.push({ t: Date.now(), m: t.mode, k: t.kind, ok: !!ok }); save(st);
    sess.n++; if (ok) { sess.ok++; sess.row++; sess.best = Math.max(sess.best, sess.row); } else sess.row = 0;
  }
  var body = null, task = null;
  function show(n) {
    topic = n; var t = DATA.find(function (x) { return x.n === n; });
    openSheet("Тема " + n + (t ? " · " + t.name : ""), "Тренажёр: " + TOPICS[n].map(function (m) { return MODES[m]; }).join(" · "));
    body = $("sbody"); st = load();
    mode = TOPICS[n].indexOf(st.modes[n]) >= 0 ? st.modes[n] : TOPICS[n][0];
    task = GEN[mode](); draw();
  }
  function draw() {
    body.replaceChildren();
    var root = mk("div", "hx");
    if (TOPICS[topic].length > 1) {
      var tabs = mk("div", "hx-tabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Режим");
      TOPICS[topic].forEach(function (m) {
        var b = mk("button", "chip", MODES[m]); b.type = "button"; b.setAttribute("aria-pressed", String(mode === m));
        b.addEventListener("click", function () { if (mode === m) return; mode = m; st = load(); st.modes[topic] = mode; save(st); task = GEN[mode](); draw(); });
        tabs.append(b);
      });
      root.append(tabs);
    }
    var stat = mk("p", "hx-stat");
    stat.innerHTML = (sess.n ? "Сейчас: верно <b>" + sess.ok + "</b> из " + sess.n : "Задачи бесконечные — решайте, сколько хочется") + (sess.row > 1 ? " · подряд <b>" + sess.row + "</b>" : "") + (sess.best > 2 ? " · рекорд <b>" + sess.best + "</b>" : "");
    root.append(stat);
    VIEW[mode](root);
    body.append(root); ts(root);
  }
  function result(ok, parts) {
    var r = mk("div", "hx-res " + (ok ? "good" : "wrong")); r.setAttribute("tabindex", "-1");
    r.append(mk("b", "v", ok ? "Верно" : "Неверно"));
    if (parts && parts.length) r.append(para(parts, ""));
    return r;
  }
  function finish(r, anchor) {
    var act = mk("div", "hx-act"), b = mk("button", "btn", "Следующая задача"); b.type = "button";
    b.addEventListener("click", function () { task = GEN[mode](); draw(); var s = body.querySelector(".hx-opt, .hx-chip, [tabindex='0']"); if (s) s.focus(); });
    act.append(b); r.append(act); anchor.replaceWith(r); ts(r); b.focus({ preventScroll: true });
  }
  function checkRow(enabled) { var act = mk("div", "hx-act"), b = mk("button", "btn", "Проверить"); b.type = "button"; b.disabled = !enabled; act.append(b); return { row: act, btn: b }; }
  function fig(caption, el) { var f = mk("div", "hx-fig"); if (caption) f.append(caption.nodeType ? caption : mk("p", "hx-cap", caption)); f.append(el); return f; }

  /* ---------- выбор из четырёх (степени, Виета, основание, логарифмы) ---------- */
  function viewChoice(root) {
    var t = task; root.append(para(t.q));
    var opts = mk("div", "hx-opts" + (t.opts.some(function (o) { return o[1].length > 13; }) ? " w" : "")); opts.setAttribute("role", "group"); opts.setAttribute("aria-label", "Варианты ответа");
    t.opts.forEach(function (o, k) {
      var b = mk("button", "hx-opt"); b.type = "button"; b.append(o[0] === null ? o[1] : math(o[0], o[1])); b.setAttribute("aria-label", o[1]);
      b.addEventListener("click", function () {
        if (t.done) return; t.done = true; var ok = k === t.right; record(t, ok);
        opts.querySelectorAll("button").forEach(function (x, j) { x.disabled = true; if (j === t.right) x.classList.add("good"); else if (j === k) x.classList.add("wrong"); });
        var r = result(ok, t.expl), sp = mk("span"); opts.after(sp); finish(r, sp);
      });
      opts.append(b);
    });
    root.append(opts);
  }

  /* ---------- числовая прямая с промежутками ---------- */
  function nline(pts, o) {
    o = o || {};
    var n = pts.length, y = 40, X = [], items = [];
    for (var i = 0; i < n; i++) X.push(50 + (i + 1) * 300 / (n + 1));
    var svg = sv("svg", { viewBox: "0 0 400 76", "class": "hx-nl" });
    svg.append(sv("line", { x1: 4, y1: y, x2: 388, y2: y, "class": "ax" }), sv("path", { d: "M397 40 L385 34.5 L385 45.5 Z", "class": "axh" }));
    var segG = sv("g", {}), ptG = sv("g", {}); svg.append(segG, ptG);
    for (var s = 0; s <= n; s++) {
      var x1 = s ? X[s - 1] : 6, x2 = s < n ? X[s] : 384;
      if (o.dom && (s === 0 || s === n)) { if (s < n) addPt(s); continue; } // задача на отрезке: снаружи отмечать нечего
      var gS = sv("g", { "class": "it" });
      gS.append(sv("rect", { x: x1 + (s ? 10 : 0), y: y - 22, width: Math.max(6, x2 - x1 - (s ? 10 : 0) - (s < n ? 10 : 0)), height: 44, "class": "hit" }), sv("line", { x1: x1, y1: y, x2: x2, y2: y, "class": "bar" }));
      gS.dataset.l = "промежуток (" + (s ? pts[s - 1].s : "−∞") + "; " + (s < n ? pts[s].s : "∞") + ")";
      segG.append(gS); items[2 * s] = gS;
      if (o.signs) { var tt = sv("text", { x: (x1 + x2) / 2, y: 20, "class": "sg" }); tt.textContent = o.signs[s]; svg.append(tt); }
      if (s < n) addPt(s);
    }
    function addPt(s) {
      var gP = sv("g", { "class": "it" });
      gP.append(sv("circle", { cx: X[s], cy: y, r: 17, "class": "hit" }), sv("circle", { cx: X[s], cy: y, r: 6.5, "class": "pt" }));
      var tl = sv("text", { x: X[s], y: 70, "class": "lb" }); tl.textContent = pts[s].s; svg.append(tl);
      gP.dataset.l = "точка " + pts[s].s; ptG.append(gP); items[2 * s + 1] = gP;
    }
    function paint(state, marks) {
      items.forEach(function (it, i) { it.classList.toggle("on", !!state[i]); it.classList.remove("ok", "bad"); if (marks && marks[i]) it.classList.add(marks[i]); if (it.getAttribute("role")) it.setAttribute("aria-checked", String(!!state[i])); });
    }
    svg.setAttribute("role", "img"); svg.setAttribute("aria-label", o.label || "Числовая прямая");
    return { svg: svg, items: items, paint: paint };
  }
  function viewLine(root) {
    var t = task; root.append(para(t.q));
    var sel = t.sel || (t.sel = t.ans.map(function () { return false; }));
    var NL = nline(t.pts, { dom: t.dom }), svg = NL.svg;
    svg.classList.add("live"); svg.setAttribute("role", "group"); svg.setAttribute("aria-label", "Числовая прямая: отметьте промежутки и точки");
    NL.items.forEach(function (it, i) {
      it.setAttribute("tabindex", "0"); it.setAttribute("role", "checkbox"); it.setAttribute("aria-label", it.dataset.l);
      function tog() { if (t.done) return; sel[i] = !sel[i]; NL.paint(sel); }
      it.addEventListener("click", tog);
      it.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tog(); } });
    });
    NL.paint(sel);
    var stage = mk("div", "hx-stage"); stage.append(svg); root.append(stage);
    var C = checkRow(true); root.append(C.row);
    root.append(mk("p", "hx-help", "Нажимайте на промежутки прямой и на точки: закрашенная точка входит в ответ, пустая — нет. Точки стоят по порядку, не в масштабе. Если решений нет — ничего не отмечайте. С клавиатуры: Tab — к следующему куску, пробел — отметить."));
    C.btn.addEventListener("click", function () {
      if (t.done) return; t.done = true;
      var ok = t.ans.every(function (v, i) { return v === sel[i]; }); record(t, ok);
      svg.classList.remove("live"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Ваш ответ: " + ivl(t.pts, sel, false));
      NL.items.forEach(function (it) { it.removeAttribute("tabindex"); it.removeAttribute("role"); it.removeAttribute("aria-checked"); it.removeAttribute("aria-label"); });
      NL.paint(sel, sel.map(function (v, i) { return v !== t.ans[i] ? "bad" : v ? "ok" : null; }));
      var parts = ["Ответ: ", math((t.ansT || "x \\in ") + ivl(t.pts, t.ans, true), (t.ansT ? "" : "x ∈ ") + ivl(t.pts, t.ans, false)), ". "].concat(t.expl || []);
      if (!ok) parts.push(" Вы отметили: ", math(ivl(t.pts, sel, true), ivl(t.pts, sel, false)), ".");
      var r = result(ok, parts);
      (t.aux || []).forEach(function (a) { var L = nline(t.pts, { dom: t.dom, label: "Вспомогательная прямая" }); L.paint(a.ans); r.append(fig(para([a.c, a.m], "hx-cap"), L.svg)); });
      var R = nline(t.pts, { dom: t.dom, signs: t.signs, label: "Правильный ответ: " + ivl(t.pts, t.ans, false) }); R.paint(t.ans, t.ans.map(function (v) { return v ? "ok" : null; }));
      r.append(fig(t.signs ? "Знаки выражения и правильный ответ" : "Правильный ответ", R.svg));
      finish(r, C.row);
    });
  }

  /* ---------- точки на прямой (модуль) ---------- */
  function viewPts(root) {
    var t = task, LO = -6, HI = 6, X = function (v) { return 200 + v * 28; };
    root.append(para(["Отметьте на прямой все решения уравнения ", t.q, "."]));
    var sel = t.sel || (t.sel = {}), none = !!t.none, cur = 0;
    var svg = sv("svg", { viewBox: "0 0 400 76", "class": "hx-nl hx-pts", tabindex: "0", role: "application", "aria-label": "Числовая прямая от −6 до 6: стрелки — выбрать число, пробел — отметить, Enter — проверить" });
    svg.append(sv("line", { x1: 4, y1: 36, x2: 388, y2: 36, "class": "ax" }), sv("path", { d: "M397 36 L385 30.5 L385 41.5 Z", "class": "axh" }));
    for (var v = LO; v <= HI; v++) { svg.append(sv("line", { x1: X(v), y1: 30, x2: X(v), y2: 42, "class": "tk" })); var tl = sv("text", { x: X(v), y: 64, "class": "tl" }); tl.textContent = nS(v); svg.append(tl); }
    var L = sv("g", {}), ring = sv("circle", { cx: X(0), cy: 36, r: 12, "class": "cur" }); svg.append(L, ring); ring.style.display = "none";
    var stage = mk("div", "hx-stage"); stage.append(svg); root.append(stage);
    var now = mk("p", "hx-now"); now.setAttribute("aria-live", "polite"); root.append(now);
    var nb = mk("button", "hx-chip", "Нет решений"); nb.type = "button";
    var C = checkRow(false); C.row.prepend(nb); root.append(C.row);
    root.append(mk("p", "hx-help", "Нажмите на число на прямой — появится точка, ещё раз — исчезнет. Если корней нет, нажмите «Нет решений»."));
    function paint() {
      L.replaceChildren(); var list = Object.keys(sel).filter(function (k) { return sel[k]; }).map(Number).sort(function (a, b) { return a - b; });
      list.forEach(function (v) { L.append(sv("circle", { cx: X(v), cy: 36, r: 7, "class": "d" })); });
      nb.setAttribute("aria-pressed", String(none));
      now.replaceChildren(); if (list.length) now.append(document.createTextNode("Отмечено: "), mk("b", null, list.map(nS).join("; "))); else if (none) now.append(mk("b", null, "Нет решений"));
      C.btn.disabled = !(list.length || none);
    }
    function tog(v) { if (t.done) return; sel[v] = !sel[v]; none = t.none = false; paint(); }
    svg.addEventListener("click", function (e) {
      var m = svg.getScreenCTM(); if (!m) return; var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse());
      var v = Math.round((p.x - 200) / 28); if (v < LO || v > HI) return; cur = v; tog(v);
    });
    svg.addEventListener("focus", function () { ring.style.display = ""; ring.setAttribute("cx", X(cur)); });
    svg.addEventListener("blur", function () { ring.style.display = "none"; });
    svg.addEventListener("keydown", function (e) {
      if (t.done) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); cur = Math.max(LO, Math.min(HI, cur + (e.key === "ArrowLeft" ? -1 : 1))); ring.setAttribute("cx", X(cur)); now.textContent = "Число " + nS(cur) + (sel[cur] ? " — отмечено" : ""); }
      else if (e.key === " ") { e.preventDefault(); tog(cur); }
      else if (e.key === "Enter" && !C.btn.disabled) { e.preventDefault(); C.btn.click(); }
    });
    nb.addEventListener("click", function () { if (t.done) return; none = t.none = !none; if (none) sel = t.sel = {}; paint(); });
    paint();
    C.btn.addEventListener("click", function () {
      if (t.done) return; t.done = true;
      var mine = Object.keys(sel).filter(function (k) { return sel[k]; }).map(Number), ok = mine.length === t.sols.length && t.sols.every(function (s) { return sel[s]; });
      record(t, ok); svg.removeAttribute("tabindex"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Решения: " + (t.sols.length ? t.sols.map(nS).join("; ") : "нет"));
      svg.classList.remove("hx-pts"); ring.remove(); L.replaceChildren();
      // разбор: центр a и расстояние r
      if (t.kind === "r") { [t.a - t.r, t.a + t.r].forEach(function (s) { L.append(sv("path", { d: "M" + X(t.a) + " 22 Q" + (X(t.a) + X(s)) / 2 + " 8 " + X(s) + " 22", "class": "br" })); var lb = sv("text", { x: (X(t.a) + X(s)) / 2, y: 12, "class": "brt" }); lb.textContent = t.r; L.append(lb); }); L.append(sv("rect", { x: X(t.a) - 4, y: 32, width: 8, height: 8, "class": "cn" })); }
      mine.forEach(function (v) { if (t.sols.indexOf(v) < 0) L.append(sv("circle", { cx: X(v), cy: 36, r: 7, "class": "d bad" })); });
      t.sols.forEach(function (v) { L.append(sv("circle", { cx: X(v), cy: 36, r: 7, "class": "d " + (sel[v] ? "ok" : "miss") })); });
      nb.disabled = true; if (none) nb.classList.add(t.sols.length ? "wrong" : "good"); else if (!t.sols.length) nb.classList.add("good");
      now.remove();
      var r = result(ok, [t.sols.length ? "Решения: " + t.sols.map(nS).join("; ") + ". " : "Решений нет. "].concat(t.expl));
      finish(r, C.row);
    });
  }

  /* ---------- диаграмма Венна ---------- */
  var VG = { 2: { w: 300, h: 190, c: [[112, 98, 64], [188, 98, 64]], lb: [[62, 34], [238, 34]] }, 3: { w: 300, h: 222, c: [[122, 84, 56], [178, 84, 56], [150, 136, 56]], lb: [[60, 30], [240, 30], [222, 206]] } };
  var NM = ["A", "B", "C"];
  function regName(key) {
    var inn = [], out = []; key.split("").forEach(function (b, i) { (b === "1" ? inn : out).push(NM[i]); });
    if (!inn.length) return "вне " + (out.length === 2 ? "A и B" : "всех трёх множеств");
    return "в " + inn.join(" и ") + (out.length ? ", но не в " + out.join(" и ") : "");
  }
  function venn(k, small) {
    var G = VG[k], id = "hxv" + (++uid), svg = sv("svg", { viewBox: "0 0 " + G.w + " " + G.h, "class": "hx-venn" + (small ? " sm ro" : "") }), defs = sv("defs", {}); svg.append(defs);
    G.c.forEach(function (c, i) { var cp = sv("clipPath", { id: id + "c" + i }); cp.append(sv("circle", { cx: c[0], cy: c[1], r: c[2] })); defs.append(cp); });
    var regs = {}, keys = vennKeys(k);
    keys.forEach(function (key) {
      var mask = sv("mask", { id: id + "m" + key, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: G.w, height: G.h }); mask.append(sv("rect", { x: 0, y: 0, width: G.w, height: G.h, fill: "#fff" }));
      G.c.forEach(function (c, i) { if (key[i] === "0") mask.append(sv("circle", { cx: c[0], cy: c[1], r: c[2], fill: "#000" })); });
      defs.append(mask);
      var wrap = sv("rect", { x: 2, y: 2, width: G.w - 4, height: G.h - 4, mask: "url(#" + id + "m" + key + ")", "class": "fl" });
      G.c.forEach(function (c, i) { if (key[i] === "1") { var gg = sv("g", { "clip-path": "url(#" + id + "c" + i + ")" }); gg.append(wrap); wrap = gg; } });
      var rg = sv("g", { "class": "rg" }); rg.append(wrap); rg.dataset.k = key; svg.append(rg); regs[key] = rg;
    });
    svg.append(sv("rect", { x: 2, y: 2, width: G.w - 4, height: G.h - 4, rx: 6, "class": "u" }));
    G.c.forEach(function (c, i) { svg.append(sv("circle", { cx: c[0], cy: c[1], r: c[2], "class": "cl" })); var t = sv("text", { x: G.lb[i][0], y: G.lb[i][1], "class": "vl" }); t.textContent = NM[i]; svg.append(t); });
    var u = sv("text", { x: 12, y: G.h - 12, "class": "vu" }); u.textContent = "U"; svg.append(u);
    function keyAt(x, y) { return G.c.map(function (c) { return Math.hypot(x - c[0], y - c[1]) < c[2] ? "1" : "0"; }).join(""); }
    function paint(state, marks) { keys.forEach(function (key) { var rg = regs[key]; rg.classList.toggle("on", !!state[key]); rg.classList.remove("ok", "bad"); if (marks && marks[key]) rg.classList.add(marks[key]); if (rg.getAttribute("role")) rg.setAttribute("aria-checked", String(!!state[key])); }); }
    return { svg: svg, regs: regs, keys: keys, keyAt: keyAt, paint: paint };
  }
  function viewVenn(root) {
    var t = task; root.append(para(["Закрасьте ", math(t.tex, t.txt), "."]));
    var sel = t.sel || (t.sel = {}), V = venn(t.k), svg = V.svg;
    svg.setAttribute("role", "group"); svg.setAttribute("aria-label", "Диаграмма Венна: отметьте области");
    function tog(key) { if (t.done) return; sel[key] = !sel[key]; V.paint(sel); }
    V.keys.forEach(function (key) {
      var rg = V.regs[key]; rg.setAttribute("tabindex", "0"); rg.setAttribute("role", "checkbox"); rg.setAttribute("aria-label", "Область: " + regName(key));
      rg.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tog(key); } });
    });
    svg.addEventListener("click", function (e) {
      var m = svg.getScreenCTM(); if (!m) return; var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse());
      if (p.x < 2 || p.y < 2 || p.x > VG[t.k].w - 2 || p.y > VG[t.k].h - 2) return; tog(V.keyAt(p.x, p.y));
    });
    V.paint(sel);
    var stage = mk("div", "hx-stage"); stage.append(svg); root.append(stage);
    var C = checkRow(true); root.append(C.row);
    root.append(mk("p", "hx-help", "Нажимайте на области — они закрашиваются; повторное нажатие снимает. U — всё множество (прямоугольник). С клавиатуры: Tab — к следующей области, пробел — закрасить."));
    C.btn.addEventListener("click", function () {
      if (t.done) return; t.done = true;
      var ok = V.keys.every(function (k) { return !!sel[k] === t.ans[k]; }); record(t, ok);
      V.keys.forEach(function (k) { var rg = V.regs[k]; rg.removeAttribute("tabindex"); rg.removeAttribute("role"); rg.removeAttribute("aria-checked"); rg.removeAttribute("aria-label"); });
      svg.classList.add("ro"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Ваш ответ");
      var marks = {}; V.keys.forEach(function (k) { marks[k] = !!sel[k] !== t.ans[k] ? "bad" : sel[k] ? "ok" : null; }); V.paint(sel, marks);
      var ops = [];
      if (/cap/.test(t.tex)) ops.push("∩ (пересечение) — общая часть: и там, и там");
      if (/cup/.test(t.tex)) ops.push("∪ (объединение) — хотя бы в одном из множеств");
      if (/setminus/.test(t.tex)) ops.push("∖ (разность) — в первом, но не во втором");
      if (/'/.test(t.tex)) ops.push("′ (дополнение) — всё в U, кроме этого множества");
      var nm = V.keys.filter(function (k) { return t.ans[k]; }).map(regName);
      var r = result(ok, ["Нужные области: " + nm.join("; ") + ". " + ops.join("; ") + "."]);
      var W = venn(t.k, true), cm = {}; W.keys.forEach(function (k) { cm[k] = t.ans[k] ? "ok" : null; }); W.paint(t.ans, cm);
      W.svg.setAttribute("role", "img"); W.svg.setAttribute("aria-label", "Правильный ответ: " + nm.join("; "));
      r.append(fig("Правильный ответ", W.svg));
      finish(r, C.row);
    });
  }

  /* ---------- координатная плоскость ±6 ---------- */
  function gplane(o) {
    o = o || {}; var R = 6, V = 6.7, id = "hxg" + (++uid), fs = .62;
    var svg = sv("svg", { viewBox: [-V, -V, 2 * V, 2 * V].join(" "), "class": "hx-gr" }), defs = sv("defs", {}), cp = sv("clipPath", { id: id });
    cp.append(sv("rect", { x: -R - .3, y: -R - .3, width: 2 * R + .6, height: 2 * R + .6 })); defs.append(cp); svg.append(defs);
    for (var k = -R; k <= R; k++) { if (!k) continue; svg.append(sv("line", { x1: k, y1: -R - .3, x2: k, y2: R + .3, "class": "gr" }), sv("line", { x1: -R - .3, y1: k, x2: R + .3, y2: k, "class": "gr" })); }
    svg.append(sv("line", { x1: -V + .1, y1: 0, x2: V - .1, y2: 0, "class": "ax" }), sv("line", { x1: 0, y1: -V + .1, x2: 0, y2: V - .1, "class": "ax" }));
    if (!o.mini) {
      var xl = sv("text", { x: V - .2, y: -.35, "class": "axl", "text-anchor": "end", "font-size": fs }); xl.textContent = "x"; svg.append(xl);
      var yl = sv("text", { x: .3, y: -V + .6, "class": "axl", "font-size": fs }); yl.textContent = "y"; svg.append(yl);
      [-4, -2, 2, 4].forEach(function (x) {
        var t = sv("text", { x: x, y: .5, "class": "tl", "font-size": fs * .85 }); t.textContent = o.pi ? piQ(6 * x) : nS(x); svg.append(t);
        var u = sv("text", { x: -.45, y: -x, "class": "tl", "font-size": fs * .85 }); u.textContent = nS(x); svg.append(u);
      });
    }
    var layer = sv("g", { "clip-path": "url(#" + id + ")" }), top = sv("g", {}); svg.append(layer, top);
    return { svg: svg, layer: layer, top: top, fs: fs };
  }
  function curve(L, f, cls) {
    var d = "", pen = false, prev = null;
    for (var i = 0; i <= 660; i++) {
      var x = -6.6 + i * .02, y = f(x);
      if (!isFinite(y) || Math.abs(y) > 40) { pen = false; prev = null; continue; }
      if (prev !== null && Math.abs(y - prev) > 10) pen = false;
      d += (pen ? " L" : " M") + x.toFixed(3) + " " + (-y).toFixed(3); pen = true; prev = y;
    }
    if (d) L.append(sv("path", { d: d, "class": cls || "cv" }));
  }
  function curveP(L, X, Y, t0, t1, cls) { var d = ""; for (var i = 0; i <= 400; i++) { var t = t0 + (t1 - t0) * i / 400, x = X(t), y = Y(t); if (!isFinite(x) || Math.abs(x) > 40) continue; d += (d ? " L" : "M") + x.toFixed(3) + " " + (-y).toFixed(3); } if (d) L.append(sv("path", { d: d, "class": cls || "cv" })); }
  function plotFam(P, fam, p, cls) {
    var L = P.layer;
    if (fam === "lom") { L.append(sv("line", { x1: p[1], y1: -7, x2: p[1], y2: 7, "class": "as" }), sv("line", { x1: -7, y1: -p[2], x2: 7, y2: -p[2], "class": "as" })); }
    if (fam === "gon" && p[3]) L.append(sv("line", { x1: -7, y1: -p[3], x2: 7, y2: -p[3], "class": "as" }));
    if (fam === "exp") L.append(sv("line", { x1: -7, y1: -p[2], x2: 7, y2: -p[2], "class": "as" }));
    if (fam === "log") { L.append(sv("line", { x1: p[1], y1: -7, x2: p[1], y2: 7, "class": "as" })); curveP(L, function (t) { return p[1] + Math.pow(p[0], t); }, function (t) { return p[2] + t; }, -14, 14, cls); return; }
    curve(L, FAM[fam].f(p), cls);
  }
  function kdot(P, x, y, cls, lab) { P.top.append(sv("circle", { cx: x, cy: -y, r: .24, "class": cls || "kp" })); if (lab) { var t = sv("text", { x: x + (x > 3 ? -.35 : .35), y: -y - .4, "class": "pl" + (cls === "bad" ? " badt" : ""), "font-size": P.fs, "text-anchor": x > 3 ? "end" : "start" }); t.textContent = lab; P.top.append(t); } }
  function grafExpl(fam, p, P) {
    var bt = function (a) { return a === .5 ? "1/2" : a === 1 / 3 ? "1/3" : String(a); };
    if (fam === "gon") {
      var A = Math.abs(p[1]), y0 = p[0] ? p[1] + p[3] : p[3], T = 4 / p[2];
      if (P) { kdot(P, 0, y0, "kp"); if (T <= 6) kdot(P, T, y0, "kp"); }
      return ["Значения от " + nS(p[3] - A) + " до " + nS(p[3] + A) + ": середина y = " + nS(p[3]) + ", размах " + A + ". Период 2π : " + (p[2] === .5 ? "½" : p[2]) + " = " + piQ(24 / p[2]) + (T <= 6 ? " — расстояние между зелёными точками" : "") + ". При x = 0 " + (p[0] ? "cos 0 = 1, график начинает " + (p[1] > 0 ? "с верхней" : "с нижней (коэффициент отрицательный)") + " точки, y = " : "sin 0 = 0, график проходит через середину и идёт " + (p[1] > 0 ? "вверх" : "вниз (коэффициент отрицательный)") + ", y = ") + nS(y0) + "."];
    }
    if (fam === "lin") {
      var k = p[0], q = p[1], step = Math.abs(k) === .5 ? 2 : 1;
      if (P) { P.top.append(sv("path", { d: "M0 " + (-q) + " L" + step + " " + (-q) + " L" + step + " " + (-(q + k * step)), "class": "st" })); kdot(P, 0, q, "kp", "[0; " + nS(q) + "]"); }
      return ["Прямая пересекает ось y в точке [0; " + nS(q) + "] — это свободный член. Коэффициент при x — наклон: шаг вправо на " + step + " меняет y на " + nS(k * step) + (k > 0 ? " (прямая растёт)." : " (прямая убывает).")];
    }
    if (fam === "kv") { if (P) kdot(P, p[1], p[2], "kp", "V[" + nS(p[1]) + "; " + nS(p[2]) + "]"); return ["Вершина V[" + nS(p[1]) + "; " + nS(p[2]) + "]: в скобке ", math("x - m", "x − m"), " вершина сдвигается на m (знак меняется!), слагаемое снаружи сдвигает вверх-вниз. " + (p[0] > 0 ? "Перед скобкой «+» — ветви вверх." : "Перед скобкой «−» — ветви вниз.")]; }
    if (fam === "lom") { if (P) kdot(P, p[1] + 1, p[0] + p[2], "kp"); return ["Асимптоты: x = " + nS(p[1]) + " (там знаменатель равен нулю) и y = " + nS(p[2]) + ". " + (p[0] > 0 ? "Числитель > 0 — ветви справа сверху и слева снизу от асимптот." : "Числитель < 0 — ветви слева сверху и справа снизу от асимптот.")]; }
    if (fam === "exp") { if (P) kdot(P, p[1], 1 + p[2], "kp", "[" + nS(p[1]) + "; " + nS(1 + p[2]) + "]"); return ["Асимптота y = " + nS(p[2]) + ". При x = " + nS(p[1]) + " показатель равен 0, значит y = 1 " + (p[2] < 0 ? "− " + (-p[2]) : "+ " + p[2]) + " = " + nS(1 + p[2]) + ". Основание " + bt(p[0]) + (p[0] > 1 ? " > 1 — функция растёт." : " < 1 — функция убывает.")]; }
    if (P) kdot(P, p[1] + 1, p[2], "kp", "[" + nS(p[1] + 1) + "; " + nS(p[2]) + "]");
    return ["Асимптота x = " + nS(p[1]) + " (аргумент логарифма > 0, то есть x > " + nS(p[1]) + "). При x = " + nS(p[1] + 1) + " аргумент равен 1, логарифм — 0, значит y = " + nS(p[2]) + ". Основание " + bt(p[0]) + (p[0] > 1 ? " > 1 — функция растёт." : " < 1 — функция убывает.")];
  }
  function viewGraf(root) {
    var t = task, F = FAM[t.kind], LT = ["A", "B", "C", "D"];
    var opts = mk("div", "hx-opts" + (t.kind === "gon" && t.dir === "g2f" ? " w" : "")); opts.setAttribute("role", "group"); opts.setAttribute("aria-label", "Варианты ответа");
    var main = null;
    if (t.dir === "f2g") {
      root.append(para(["Какой график у функции ", math(F.tex(t.p, true), F.tex(t.p, false)), "?"]));
    } else {
      root.append(para(["Какая формула у этого графика?"]));
      main = gplane({ pi: t.kind === "gon" }); plotFam(main, t.kind, t.p); main.svg.setAttribute("role", "img"); main.svg.setAttribute("aria-label", "График функции — выберите формулу");
      var stage = mk("div", "hx-stage"); stage.append(main.svg); root.append(stage);
    }
    var minis = [];
    t.opts.forEach(function (p, k) {
      var b = mk("button", "hx-opt" + (t.dir === "f2g" ? " g" : "")); b.type = "button";
      if (t.dir === "f2g") { var M = gplane({ mini: true, pi: t.kind === "gon" }); plotFam(M, t.kind, p); M.svg.setAttribute("aria-hidden", "true"); b.append(M.svg, mk("span", "lt", LT[k])); b.setAttribute("aria-label", "График " + LT[k]); minis.push(M); }
      else { b.append(math(F.tex(p, true), F.tex(p, false))); b.setAttribute("aria-label", F.tex(p, false)); }
      b.addEventListener("click", function () {
        if (t.done) return; t.done = true; var ok = k === t.right; record(t, ok);
        opts.querySelectorAll("button").forEach(function (x, j) { x.disabled = true; if (j === t.right) x.classList.add("good"); else if (j === k) x.classList.add("wrong"); });
        var r, ex;
        if (t.dir === "f2g") {
          var Bg = gplane({ pi: t.kind === "gon" }); plotFam(Bg, t.kind, t.p, "cv ok"); ex = grafExpl(t.kind, t.p, Bg); Bg.svg.setAttribute("role", "img"); Bg.svg.setAttribute("aria-label", "Правильный график");
          r = result(ok, ["Правильно — график " + LT[t.right] + ". "].concat(ex)); r.append(fig("График " + F.tex(t.p, false), Bg.svg));
        } else {
          ex = grafExpl(t.kind, t.p, main); if (!ok) plotFam(main, t.kind, t.opts[k], "cv2");
          r = result(ok, ["Правильно: ", math(F.tex(t.p, true), F.tex(t.p, false)), ". "].concat(ex, ok ? [] : [" Жёлтым — график выбранной вами формулы."]));
        }
        var sp = mk("span"); opts.after(sp); finish(r, sp);
      });
      opts.append(b);
    });
    root.append(opts);
    root.append(mk("p", "hx-help", t.kind === "gon" ? "Одна клетка по оси x — π/2. Смотрите на три вещи: между какими значениями график, какой у него период и что происходит при x = 0." : "Ищите опорные приметы: точку пересечения с осью y, вершину, асимптоты (пунктир), растёт функция или убывает."));
  }

  /* ---------- система: точка пересечения ---------- */
  function viewSous(root) {
    var t = task, E = t.E;
    root.append(para(["Решение системы ", math("\\begin{cases} " + eqT(E[0][0], E[0][1], E[0][2], true) + " \\\\ " + eqT(E[1][0], E[1][1], E[1][2], true) + " \\end{cases}", eqT(E[0][0], E[0][1], E[0][2]) + " и " + eqT(E[1][0], E[1][1], E[1][2])), " — точка. Поставьте её на сетке."]));
    var P = gplane(), svg = P.svg, R = 6; svg.classList.add("pick"); svg.setAttribute("tabindex", "0"); svg.setAttribute("role", "application"); svg.setAttribute("aria-label", "Координатная сетка: стрелки двигают точку, Enter — проверить");
    var stage = mk("div", "hx-stage"); stage.append(svg); root.append(stage);
    var now = mk("p", "hx-now"); now.setAttribute("aria-live", "polite"); root.append(now);
    var C = checkRow(false); root.append(C.row);
    root.append(mk("p", "hx-help", "Каждое уравнение — прямая; решение системы — точка, где они пересекаются. Можно решить подстановкой или сложением, а можно подставлять узлы сетки. С клавиатуры: стрелки двигают точку, Enter — проверить."));
    var cur = null, drag = false;
    function place(p) { if (t.done) return; cur = p; P.top.replaceChildren(); kdot(P, p[0], p[1], "mk"); now.replaceChildren(document.createTextNode("Ваша точка: "), mk("b", null, "[" + nS(p[0]) + "; " + nS(p[1]) + "]")); C.btn.disabled = false; }
    function at(e) { var m = svg.getScreenCTM(); if (!m) return null; var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; pt = pt.matrixTransform(m.inverse()); return [Math.max(-R, Math.min(R, Math.round(pt.x))), Math.max(-R, Math.min(R, Math.round(-pt.y)))]; }
    svg.addEventListener("pointerdown", function (e) { if (t.done) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} place(at(e)); });
    svg.addEventListener("pointermove", function (e) { if (!drag || t.done) return; var p = at(e); if (p && (!cur || p[0] !== cur[0] || p[1] !== cur[1])) place(p); });
    svg.addEventListener("pointerup", function () { drag = false; });
    svg.addEventListener("keydown", function (e) {
      if (t.done) return; var c = cur || [0, 0], d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (d) { e.preventDefault(); place([Math.max(-R, Math.min(R, c[0] + d[0])), Math.max(-R, Math.min(R, c[1] + d[1]))]); } else if (e.key === "Enter" && cur) { e.preventDefault(); C.btn.click(); }
    });
    C.btn.addEventListener("click", function () {
      if (!cur || t.done) return; t.done = true; var A = t.ans, ok = cur[0] === A[0] && cur[1] === A[1]; record(t, ok);
      svg.classList.remove("pick"); svg.removeAttribute("tabindex"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Прямые системы и их точка пересечения");
      P.top.replaceChildren();
      E.forEach(function (e, i) { var cls = i ? "cv2" : "cv"; if (e[1]) curve(P.layer, function (x) { return (e[2] - e[0] * x) / e[1]; }, cls); else P.layer.append(sv("line", { x1: e[2] / e[0], y1: -7, x2: e[2] / e[0], y2: 7, "class": cls })); });
      if (!ok) kdot(P, cur[0], cur[1], "bad");
      kdot(P, A[0], A[1], "kp", "[" + nS(A[0]) + "; " + nS(A[1]) + "]");
      var chk = E.map(function (e) { return math(e[0] + "\\cdot" + (A[0] < 0 ? "(" + A[0] + ")" : A[0]) + (e[1] < 0 ? " - " : " + ") + Math.abs(e[1]) + "\\cdot" + (A[1] < 0 ? "(" + A[1] + ")" : A[1]) + " = " + e[2], "…"); });
      var r = result(ok, ["Решение: x = " + nS(A[0]) + ", y = " + nS(A[1]) + ". Проверка подстановкой: ", chk[0], " и ", chk[1], ". Синяя и жёлтая прямые — два уравнения системы."].concat(ok ? [] : [" Вы поставили [" + nS(cur[0]) + "; " + nS(cur[1]) + "]."]));
      now.remove(); finish(r, C.row);
    });
  }

  /* ---------- параметр: ползунок ---------- */
  function viewPar(root) {
    var t = task;
    root.append(para(["Подберите a так, чтобы уравнение ", math(t.tex, t.tex.replace(/\\/g, "")), " имело "].concat(t.kind === "root" ? ["корень ", math("x = " + t.mark, "x = " + nS(t.mark))] : [t.want], ["."])));
    var P = gplane(); P.svg.setAttribute("role", "img");
    var stage = mk("div", "hx-stage"); stage.append(P.svg);
    var wrap = mk("div", "hx-sl"), lab = mk("label"), out = mk("output"), inp = mk("input"); var iid = "hxsl" + (++uid);
    inp.type = "range"; inp.min = -9; inp.max = 9; inp.step = 1; inp.value = t.a; inp.id = iid; lab.htmlFor = iid; lab.append(document.createTextNode("Параметр a ="), out);
    wrap.append(lab, inp); stage.append(wrap); root.append(stage);
    var now = mk("p", "hx-now"); now.setAttribute("aria-live", "polite"); root.append(now);
    function redraw() {
      var a = t.a = +inp.value; out.textContent = nS(a); P.layer.replaceChildren(); P.top.replaceChildren();
      if (t.lin) {
        curve(P.layer, t.f(a), "cv"); curve(P.layer, t.g(a), "cv2");
        var k = a - t.m; now.textContent = k ? "Прямые пересекаются в одной точке — одно решение." : a - t.n ? "Прямые параллельны — общих точек нет." : "Прямые совпадают — решений бесконечно много.";
      } else {
        var f = t.f(a); curve(P.layer, f, "cv");
        var B = (f(1) - f(-1)) / 2, C0 = f(0), D = B * B - 4 * C0, zs = D < 0 ? [] : D === 0 ? [-B / 2] : [(-B - Math.sqrt(D)) / 2, (-B + Math.sqrt(D)) / 2];
        zs.forEach(function (z) { if (Math.abs(z) <= 6.2) P.top.append(sv("circle", { cx: z, cy: 0, r: .22, "class": "zr" })); });
        if (t.mark != null) P.top.append(sv("line", { x1: t.mark, y1: -7, x2: t.mark, y2: 7, "class": "as" }));
        now.textContent = "Общих точек с осью x: " + zs.length + (zs.length === 1 ? " (касание)" : "") + ".";
      }
      P.svg.setAttribute("aria-label", "График при a = " + nS(a) + ". " + now.textContent);
    }
    inp.addEventListener("input", function () { if (!t.done) redraw(); });
    redraw();
    var C = checkRow(true); root.append(C.row);
    root.append(mk("p", "hx-help", t.lin ? "Синяя прямая — левая часть y = (a − …)x, жёлтая — правая часть. Двигайте ползунок (или стрелками) и смотрите, как меняются прямые." : "Синяя кривая — левая часть уравнения, корни — её точки на оси x (жёлтые). Двигайте ползунок (или стрелками) и смотрите, как меняется график."));
    C.btn.addEventListener("click", function () {
      if (t.done) return; t.done = true; var a = t.a, ok = t.cond(a); record(t, ok); inp.disabled = true;
      var parts = ok ? ["При a = " + nS(a) + " условие выполнено. "] : ["При a = " + nS(a) + " условие не выполнено. "];
      if (t.lin) parts.push("Уравнение ", math("kx = c", "kx = c"), " не имеет решений, когда ", math("k = 0", "k = 0"), ", а ", math("c \\ne 0", "c ≠ 0"), ": ", math("a " + (t.m ? (t.m > 0 ? "- " + t.m : "+ " + (-t.m)) : "") + " = 0", "…"), " ⇒ ", math(t.sol, t.sol), ", и тогда правая часть ", math(nS(t.m - t.n).replace("−", "-") + " \\ne 0", nS(t.m - t.n) + " ≠ 0"), ". Прямые параллельны.");
      else if (t.kind === "root") parts.push("Подставляем корень: ", math(t.sub, "…"), ".");
      else parts.push(t.want === "нет корней" ? "Корней нет, когда " : "Ровно один корень — когда ", math(t.want === "нет корней" ? "D < 0" : "D = 0", t.want === "нет корней" ? "D < 0" : "D = 0"), ": ", math(t.Dt, t.Dt), " ⇒ ", math(t.sol, t.sol.replace("\\pm", "±")), ". ", t.note || "При этом значении парабола касается оси x.");
      var r = result(ok, parts); now.remove(); finish(r, C.row);
    });
  }

  /* ---------- кандидаты: какие корни настоящие ---------- */
  function viewKor(root) {
    var t = task; root.append(para(t.q)); root.append(para(t.step, "hx-sub"));
    root.append(mk("p", "hx-q", "Какие из кандидатов — корни исходного уравнения?"));
    var sel = t.sel || (t.sel = t.cands.map(function () { return false; })), none = false;
    var chips = mk("div", "hx-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "Кандидаты");
    var bs = t.cands.map(function (c, i) { var b = mk("button", "hx-chip"); b.type = "button"; b.append(math("x = " + c, "x = " + nS(c))); b.setAttribute("aria-label", "x = " + nS(c)); b.addEventListener("click", function () { if (t.done) return; sel[i] = !sel[i]; none = false; paint(); }); chips.append(b); return b; });
    var nb = mk("button", "hx-chip", "Ни один"); nb.type = "button"; nb.addEventListener("click", function () { if (t.done) return; none = !none; if (none) sel.fill(false); paint(); }); chips.append(nb);
    root.append(chips);
    var C = checkRow(false); root.append(C.row);
    root.append(mk("p", "hx-help", t.mode === "kor" ? "При возведении в квадрат могут появиться лишние корни: подставьте каждого кандидата в исходное уравнение." : "Логарифм определён только для положительного аргумента: проверьте каждого кандидата."));
    function paint() { bs.forEach(function (b, i) { b.setAttribute("aria-pressed", String(sel[i])); }); nb.setAttribute("aria-pressed", String(none)); C.btn.disabled = !(none || sel.some(Boolean)); }
    paint();
    C.btn.addEventListener("click", function () {
      if (t.done) return; t.done = true; var ok = t.ok.every(function (v, i) { return v === sel[i]; }); record(t, ok);
      bs.forEach(function (b, i) { b.disabled = true; if (t.ok[i]) b.classList.add(sel[i] ? "good" : "wrong"); else if (sel[i]) b.classList.add("wrong"); });
      nb.disabled = true; if (!t.ok.some(Boolean)) nb.classList.add(none ? "good" : "wrong"); else if (none) nb.classList.add("wrong");
      var good = t.cands.filter(function (c, i) { return t.ok[i]; });
      var r = result(ok, [good.length ? "Ответ: " + good.map(function (x) { return "x = " + nS(x); }).join(", ") + "." : "Ответ: корней нет — оба кандидата лишние."]);
      var ul = mk("ul"); t.chk.forEach(function (c) { var li = mk("li"); c.forEach(function (x) { li.append(typeof x === "string" ? document.createTextNode(x) : x); }); ul.append(li); }); r.append(ul);
      finish(r, C.row);
    });
  }

  var VIEW = { venn: viewVenn, int: viewLine, mocn: viewChoice, sous: viewSous, viet: viewChoice, par: viewPar, abs: viewPts, inq: viewLine, abq: viewLine, kor: viewKor, lkor: viewKor,
    irq: viewLine, exq: viewLine, baze: viewChoice, lval: viewChoice, lnq: viewLine, graf: viewGraf,
    hper: viewChoice, kvad: viewChoice, gneq: viewLine, poc: viewChoice, kalk: viewChoice, kvr: viewChoice, gtv: viewChoice, moiv: viewChoice, clen: viewChoice, vzor: viewChoice, mono: viewChoice };

  /* ---------- значок: мишень ---------- */
  function icon() {
    var s = sv("svg", { viewBox: "0 0 20 20", "class": "hx-ico", "aria-hidden": "true" });
    s.append(sv("circle", { cx: 10, cy: 10, r: 8, "class": "l" }), sv("circle", { cx: 10, cy: 10, r: 4.2, "class": "l" }), sv("circle", { cx: 10, cy: 10, r: 1.6, "class": "p" }));
    return s;
  }
  // кнопка «Тренажёр» — в карточке станции на пути курса
  var linkBtn = g("linkBtn"), renderList0 = g("renderList"), pcPop0 = g("pcPop");
  if (typeof linkBtn === "function" && typeof pcPop0 === "function") {
    window.pcPop = function (n, s, t) {
      var p = pcPop0.apply(this, arguments), acts = p && p.querySelector(".pc-acts");
      if (acts && t && TOPICS[n]) { var b = linkBtn("chip hx-btn", HASH + n, "Тренажёр"); b.prepend(icon()); acts.append(b); }
      return p;
    };
    if (typeof renderList0 === "function" && document.querySelector("#months .pc-pop")) { try { renderList0(); } catch (e) {} }
  }

  // …и в карточке текущей темы
  var renderWeek0 = g("renderWeek"), latest = g("latest");
  if (typeof linkBtn === "function" && typeof renderWeek0 === "function" && latest && TOPICS[latest.n]) {
    window.renderWeek = function () {
      renderWeek0.apply(this, arguments);
      var w = $("week"), btns = w && w.querySelector(".btns"); if (!btns || btns.querySelector(".hx-btn")) return;
      var b = linkBtn("btn soft hx-btn", HASH + latest.n, "Тренажёр"); b.prepend(icon()); btns.append(b);
    };
    try { window.renderWeek(); } catch (e) {}
  }

  function fromHash() { var m = /^#hra-(\d+)$/.exec(location.hash); return m && TOPICS[+m[1]] && DATA.some(function (t) { return t.n === +m[1] && t.lekce; }) ? +m[1] : 0; }
  window.addEventListener("hashchange", function () { var n = fromHash(); if (n) show(n); else sess = { n: 0, ok: 0, row: 0, best: 0 }; });
  if (fromHash()) show(fromHash());
  if (/[?&]hrytest\b/.test(location.search)) window.__hry = { GEN: GEN, TOPICS: TOPICS, ivl: ivl, FAM: FAM, setTopic: function (n) { topic = n; }, task: function () { return task; } };
})();
