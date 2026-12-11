/* PEC · очки, цель дня, серия дней и достижения.
 * Файл НЕ генерируется gen.py — правится вручную. Его подключает assets/extras.js.
 *
 * Как это работает. Страницы линий сами сохраняют ответы в браузере (pec-quiz-*, pec-bank-*, pec-warm-*,
 * pec-exam-*, pec-srez-*). Этот файл следит за этими записями: когда появляется новый ответ, начисляются очки.
 * Код страниц не меняется — поэтому пересборка gen.py ничего не ломает.
 *
 * Всё хранится в localStorage под ключом "pec-xp" (одна запись на обе линии):
 *   { v, goal, total, days: {"2026-12-06": 30}, met: {день: 1}, frz: {день: 1}, stock, last,
 *     facts: {"ČVUT:b:fit-2021-13": "2026-12-06"}, ach: {id: день}, best, rights, hard, exams }
 */
(function () {
  "use strict";
  var KEY = "pec-xp";
  var GOALS = [
    { xp: 30, name: "Спокойно", note: "около 3 задач в день" },
    { xp: 50, name: "Обычно", note: "около 5 задач в день" },
    { xp: 100, name: "Интенсив", note: "около 10 задач в день" }
  ];
  var XP = { right: 10, wrong: 2, again: 5, againWrong: 1, attempt: 20, vis: 5, visWrong: 1 };
  var BANK_XP = { 1: 10, 2: 15, 3: 20 };
  var MAX_STOCK = 2, STOCK_EVERY = 7;
  var ACH = [
    { id: "first", t: "Первый шаг", d: "Решить первую задачу" },
    { id: "s3", t: "Три дня подряд", d: "Серия 3 дня" },
    { id: "s7", t: "Неделя", d: "Серия 7 дней" },
    { id: "s30", t: "Месяц без перерыва", d: "Серия 30 дней" },
    { id: "g10", t: "Десять целей", d: "Выполнить цель дня 10 раз" },
    { id: "r50", t: "Полсотни", d: "50 задач решено верно" },
    { id: "r200", t: "Двести", d: "200 задач решено верно" },
    { id: "hard10", t: "Сложные задачи", d: "10 задач уровня 3 в банке верно" },
    { id: "exam", t: "Как на экзамене", d: "Пройти пробный экзамен или срез" },
    { id: "lvl5", t: "Уровень 5", d: "Набрать 500 очков" }
  ];

  var LINE = /\/cvut\//.test(location.pathname) ? "ČVUT" : /\/vse\//.test(location.pathname) ? "VŠE" : "";
  var $ = function (id) { return document.getElementById(id); };
  var mk = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var plural = function (n, one, few, many) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many; };
  var days = function (n) { return n + " " + plural(n, "день", "дня", "дней"); };
  var pts = function (n) { return n + " " + plural(n, "очко", "очка", "очков"); };

  /* ---------- дни ---------- */
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var dkey = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var today = function () { return dkey(new Date()); };
  var parse = function (k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var shift = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };

  /* ---------- хранение ---------- */
  var rawSet = Storage.prototype.setItem;
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!s || typeof s !== "object" || s.v !== 1) return null;
    ["days", "met", "frz", "facts", "ach"].forEach(function (k) { if (!s[k] || typeof s[k] !== "object") s[k] = {}; });
    ["total", "stock", "best", "rights", "hard", "exams"].forEach(function (k) { s[k] = +s[k] || 0; });
    if (!s.goal) s.goal = 50;
    return s;
  }
  function fresh() { return { v: 1, goal: 50, total: 0, days: {}, met: {}, frz: {}, stock: 0, last: "", facts: {}, ach: {}, best: 0, rights: 0, hard: 0, exams: 0 }; }
  function save(s) { try { rawSet.call(localStorage, KEY, JSON.stringify(s)); } catch (e) {} }

  /* ---------- серия ---------- */
  // Серия — дни подряд, в которые выполнена цель дня. Сегодняшний день ещё не закончился, поэтому серия
  // не сгорает, пока не наступило завтра. Выходной (заморозка) сохраняет серию за пропущенный день, но не увеличивает её.
  function streakAt(s, end) {
    var n = 0, d = end;
    for (var guard = 0; guard < 4000 && (s.met[d] || s.frz[d]); guard++) { if (s.met[d]) n++; d = shift(d, -1); }
    return n;
  }
  function streak(s) { var t = today(); return streakAt(s, s.met[t] ? t : shift(t, -1)); }
  // пропущенные дни до вчерашнего включительно: если есть выходной в запасе — тратим его
  function catchUp(s) {
    var y = shift(today(), -1);
    if (!s.last) { s.last = y; return; }
    var d = shift(s.last, 1);
    for (var guard = 0; guard < 400 && d <= y; guard++, d = shift(d, 1)) {
      if (s.met[d] || s.frz[d]) continue;
      if (s.stock > 0 && streakAt(s, shift(d, -1)) > 0) { s.stock--; s.frz[d] = 1; }
    }
    if (s.last < y) s.last = y;
  }
  var level = function (xp) { var l = 1; while (25 * (l + 1) * l <= xp) l++; return l; }; // порог уровня L: 25·L·(L−1)
  var levelFloor = function (l) { return 25 * l * (l - 1); };

  /* ---------- что уже решено (читается из записей страницы) ---------- */
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function g(name) { try { return (0, eval)(name); } catch (e) { return undefined; } } // const-переменные страницы не видны через window
  function snapshot() {
    var out = {}; if (!LINE) return out;
    var DATA = g("DATA"), CTX = g("CTX"), PB = g("PB");
    // тест ДЗ (самопроверка): ответы считаются после «Проверить»
    var quiz = read("pec-quiz-" + LINE) || {};
    (DATA || []).forEach(function (t) {
      var r = quiz[t.n]; if (!r || !r.checked || !r.a || !t.quiz) return;
      t.quiz.forEach(function (p) { (p.items || []).forEach(function (it) {
        var a = r.a[it.q]; if (a) out[LINE + ":q:" + t.n + ":" + it.q] = { ok: a === it.key };
      }); });
    });
    // банк задач přijímaček
    var bank = read("pec-bank-" + LINE) || {}, lv = {};
    if (PB && PB.all) PB.all.forEach(function (t) { lv[t.id] = t.level; });
    Object.keys(bank).forEach(function (id) {
      var r = bank[id]; if (!r || !(r.a || r.ok != null)) return;
      out[LINE + ":b:" + id] = { ok: r.ok === true, lvl: lv[id] || 1 };
    });
    // разминка недели
    var w = read("pec-warm-" + LINE);
    if (w && w.cur && w.cur.a) Object.keys(w.cur.a).forEach(function (id) {
      if (w.cur.a[id]) out[LINE + ":w:" + w.cur.week + ":" + id] = { ok: !!(w.hist && w.hist[id] === "right") };
    });
    // тренажёр «Единичная окружность» (visual.js): каждый ответ — отдельная запись
    var vis = read("pec-vis-" + LINE);
    if (vis && Array.isArray(vis.log)) vis.log.forEach(function (e) { if (e && e.t) out[LINE + ":v:" + e.t] = { ok: !!e.ok, vis: true }; });
    // пробный экзамен и срезы: каждая законченная попытка
    if (CTX) Object.keys(CTX).forEach(function (k) {
      var st = read(CTX[k].key); if (!st || !st.hist) return;
      st.hist.forEach(function (h, i) {
        out[LINE + ":x:" + k + ":" + i + ":" + h.date] = { exam: true, right: +h.right || 0, total: +h.total || 0 };
      });
    });
    return out;
  }
  function gain(s, f, k) {
    if (f.exam) return f.right * XP.right + (f.total - f.right) * XP.wrong + XP.attempt;
    if (f.vis) return f.ok ? XP.vis : XP.visWrong;
    var seen = s.facts[k];
    if (seen && seen !== "old" && seen === today()) return 0; // та же задача второй раз за день — без очков
    if (seen) return f.ok ? XP.again : XP.againWrong;
    return f.ok ? (f.lvl ? BANK_XP[f.lvl] || XP.right : XP.right) : XP.wrong;
  }

  /* ---------- начисление ---------- */
  var prev = null, listeners = [];
  function award(list, s, silent) {
    var t = today(), sum = 0;
    list.forEach(function (it) {
      var x = gain(s, it.f, it.k);
      if (!s.facts[it.k]) { // счётчики достижений — только за первое решение задачи
        if (it.f.ok) { s.rights++; if (it.f.lvl === 3) s.hard++; }
        if (it.f.exam) { s.exams++; s.rights += it.f.right; }
      }
      s.facts[it.k] = silent ? "old" : t;
      sum += x;
    });
    if (!sum) return 0;
    s.total += sum;
    if (silent) return sum;
    var before = s.days[t] || 0;
    s.days[t] = before + sum;
    if (before < s.goal && s.days[t] >= s.goal && !s.met[t]) {
      s.met[t] = 1;
      var st = streak(s);
      if (st > s.best) s.best = st;
      var gotStock = st % STOCK_EVERY === 0 && s.stock < MAX_STOCK;
      if (gotStock) s.stock++;
      s._goalMsg = { big: true, title: "Цель дня выполнена", text: "Серия: " + days(st) + (gotStock ? " · +1 выходной в запас" : "") };
    }
    return sum;
  }
  function checkAch(s) {
    var st = Math.max(streak(s), s.best), goals = Object.keys(s.met).length, got = [];
    var test = { first: s.rights > 0 || Object.keys(s.facts).length > 0, s3: st >= 3, s7: st >= 7, s30: st >= 30, g10: goals >= 10,
      r50: s.rights >= 50, r200: s.rights >= 200, hard10: s.hard >= 10, exam: s.exams > 0, lvl5: s.total >= levelFloor(5) };
    ACH.forEach(function (a) { if (test[a.id] && !s.ach[a.id]) { s.ach[a.id] = today(); got.push(a); } });
    return got;
  }
  function scan() {
    var now = snapshot(), s = load(), first = !s;
    if (!s) s = fresh();
    catchUp(s);
    if (prev === null) {
      prev = now;
      // первый запуск: всё, что студент уже решил раньше, засчитывается в общий счёт (но не в сегодняшний день)
      if (first) {
        var old = Object.keys(now).map(function (k) { return { k: k, f: now[k] }; });
        var got = award(old, s, true); checkAch(s); save(s);
        if (got) queue({ big: true, title: "Прогресс включён", text: "За то, что вы уже решили: " + pts(got) + ". Уровень " + level(s.total) + "." });
        return s;
      }
      checkAch(s); save(s); return s;
    }
    var fresh_ = [];
    Object.keys(now).forEach(function (k) { if (!prev[k]) fresh_.push({ k: k, f: now[k] }); });
    prev = now;
    var lvBefore = level(s.total);
    var got2 = award(fresh_, s, false);
    var ach = checkAch(s), goalMsg = s._goalMsg; delete s._goalMsg;
    save(s);
    if (got2) {
      queue({ xp: got2, text: (s.days[today()] || 0) >= s.goal ? "Сегодня " + pts(s.days[today()]) : "Цель дня: " + Math.min(s.days[today()] || 0, s.goal) + " / " + s.goal });
      if (goalMsg) queue(goalMsg);
      if (level(s.total) > lvBefore) queue({ big: true, title: "Уровень " + level(s.total), text: "Всего " + pts(s.total) });
    }
    ach.forEach(function (a) { queue({ big: true, title: "Достижение: " + a.t, text: a.d }); });
    listeners.forEach(function (f) { f(s); });
    return s;
  }

  /* ---------- всплывающие сообщения ---------- */
  var q = [], busy = false, pop = null;
  function queue(m) {
    // подряд идущие «+N» сливаются в одно
    var last = q[q.length - 1];
    if (m.xp && last && last.xp) { last.xp += m.xp; last.text = m.text; } else q.push(m);
    if (!busy) next();
  }
  function next() {
    var m = q.shift(); if (!m) { busy = false; return; }
    busy = true;
    if (!pop) { pop = mk("div", "pec-xp-pop"); pop.setAttribute("role", "status"); pop.setAttribute("aria-live", "polite"); document.body.append(pop); }
    pop.className = "pec-xp-pop" + (m.big ? " big" : "");
    pop.replaceChildren();
    if (m.xp) { pop.append(mk("b", "pec-xp-plus", "+" + m.xp)); pop.append(mk("span", null, m.text)); }
    else { pop.append(flame("pec-xp-ico")); var tx = mk("span", "pec-xp-tx"); tx.append(mk("b", null, m.title), mk("span", null, m.text)); pop.append(tx); }
    pop.classList.add("on");
    setTimeout(function () { pop.classList.remove("on"); setTimeout(next, 250); }, m.big ? 3400 : 1900);
  }

  /* ---------- значок серии (своя простая форма) ---------- */
  function flame(cls) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", cls || "");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", "M12 2.5c.6 3.2-1.2 4.9-2.8 6.6C7.6 10.8 6 12.6 6 15.4 6 18.8 8.7 21.5 12 21.5s6-2.7 6-6.1c0-2.4-1.1-4-2.3-5.2.1 1.6-.5 2.8-1.6 3.4.3-3.6-.8-7.4-2.1-10.1Z");
    p.setAttribute("fill", "currentColor"); s.append(p); return s;
  }

  /* ---------- оформление ---------- */
  var css = mk("style");
  css.textContent =
    ".pec-xp-pop{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;transform:translate(-50%,160%);display:flex;gap:10px;align-items:center;max-width:calc(100vw - 32px);padding:10px 16px;border-radius:999px;background:var(--fg,#1F2933);color:var(--bg,#fff);font:500 14px/1.3 var(--f-body,system-ui);box-shadow:0 10px 30px -10px rgba(0,0,0,.45);pointer-events:none;opacity:0}" +
    ".pec-xp-pop.on{transform:translate(-50%,0);opacity:1}" +
    // компьютер: левый верхний угол — окна открываются справа и его не закрывают; внизу по центру — сообщения страницы
    "@media (min-width:761px){.pec-xp-pop{left:24px;bottom:auto;top:20px;transform:translateY(-160%)}.pec-xp-pop.on{transform:none}}" +
    ".pec-xp-pop.big{border-radius:16px;padding:12px 18px}" +
    ".pec-xp-plus{font-size:18px;font-weight:700;color:var(--pxa)}" +
    ".pec-xp-tx{display:grid;gap:2px}.pec-xp-tx b{font-size:15px}" +
    ".pec-xp-ico{width:22px;height:22px;flex:none;color:var(--pxa)}" +
    "@media (prefers-reduced-motion:no-preference){.pec-xp-pop{transition:transform .35s cubic-bezier(.2,.9,.25,1.2),opacity .2s}}" +
    // общие цвета: огонёк серии — тёплый, полоса цели — акцент линии
    ":root{--pxa:#F08A24;--pxa-bg:#FFF1E2}" +
    "@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--pxa:#FFAA4D;--pxa-bg:#33240F}}:root[data-theme=dark]{--pxa:#FFAA4D;--pxa-bg:#33240F}" +
    ".line-cvut{--pxa:#FFB547;--pxa-bg:#2A2010}" +
    // карточка на главной линии
    ".pec-prog{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:14px 28px;align-items:center}" +
    ".line-cvut .pec-prog{margin-top:18px;padding:18px 24px}" +
    ".pec-prog-st{display:flex;gap:12px;align-items:center}" +
    ".pec-prog-fl{width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:12px;background:var(--pxa-bg);color:var(--pxa)}" +
    ".pec-prog-fl svg{width:26px;height:26px}.pec-prog-fl.off{color:var(--muted);background:transparent;border:1px dashed var(--line)}" +
    ".line-cvut .pec-prog-fl{border-radius:0}" +
    ".pec-prog-n{font:700 26px/1 var(--f-display,inherit);font-variant-numeric:tabular-nums}" +
    ".line-cvut .pec-prog-n{font-family:var(--f-mono,monospace)}" +
    ".pec-prog-l{font-size:13px;color:var(--muted);line-height:1.35}" +
    ".pec-prog-goal{display:grid;gap:8px;min-width:0}" +
    ".pec-prog-gt{display:flex;justify-content:space-between;gap:10px;font-size:14px;flex-wrap:wrap}.pec-prog-gt b{font-variant-numeric:tabular-nums}" +
    ".pec-prog-bar{height:10px;border-radius:5px;background:var(--line);overflow:hidden}" +
    ".pec-prog-bar i{display:block;height:100%;width:0;border-radius:inherit;background:var(--accent)}" +
    ".pec-prog-bar.done i{background:var(--pxa)}" +
    ".line-cvut .pec-prog-bar,.line-cvut .pec-prog-bar i{border-radius:0}" +
    ".pec-prog-wk{display:flex;gap:6px}" +
    ".pec-prog-d{display:grid;justify-items:center;gap:4px;font-size:11px;color:var(--muted)}" +
    ".pec-prog-d i{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);box-sizing:border-box;display:grid;place-items:center}" +
    ".line-cvut .pec-prog-d i{border-radius:0}" +
    ".pec-prog-d.met i{background:var(--pxa);border-color:var(--pxa)}" +
    ".pec-prog-d.frz i{border-style:dashed;border-color:var(--accent)}" +
    ".pec-prog-d.now i{border-color:var(--fg)}.pec-prog-d.now{color:var(--fg);font-weight:600}" +
    ".pec-prog-d.fut{opacity:.45}" +
    ".pec-prog>.chip{justify-self:end}" +
    "@media (prefers-reduced-motion:no-preference){.pec-prog-bar i{transition:width .7s cubic-bezier(.2,.8,.2,1)}}" +
    "@media (max-width:900px){.pec-prog{grid-template-columns:auto minmax(0,1fr)}.pec-prog-wk{grid-column:1/-1}.pec-prog>.chip{grid-column:1/-1;justify-self:start}}" +
    "@media (max-width:560px){.pec-prog{grid-template-columns:minmax(0,1fr)}.pec-prog-wk{justify-content:space-between}}" +
    // окно «Мой прогресс»
    ".pec-pg{display:grid;gap:22px}" +
    ".pec-pg h4{margin:0 0 10px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}" +
    ".pec-pg-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
    ".pec-pg-stat{padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--paper);display:grid;gap:4px}" +
    ".line-cvut .pec-pg-stat,.line-cvut .pec-pg-goal,.line-cvut .pec-pg-ach{border-radius:0}" +
    ".pec-pg-stat b{font:700 26px/1.1 var(--f-display,inherit);font-variant-numeric:tabular-nums}" +
    ".pec-pg-stat span{font-size:13px;color:var(--muted)}" +
    ".pec-pg-lvl{display:grid;gap:6px;font-size:13px;color:var(--muted)}" +
    ".pec-pg-goals{display:grid;gap:8px}" +
    ".pec-pg-goal{display:flex;gap:12px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--paper);cursor:pointer;font:inherit;color:inherit;text-align:left;min-height:52px}" +
    ".pec-pg-goal[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}" +
    ".pec-pg-goal:focus-visible{outline:3px solid var(--gold,#E0C15A);outline-offset:2px}" +
    ".pec-pg-goal b{min-width:74px}.pec-pg-goal span{color:var(--muted);font-size:14px}" +
    ".pec-pg-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;max-width:340px}" +
    ".pec-pg-cal span{font-size:11px;color:var(--muted);text-align:center}" +
    ".pec-pg-cal i{aspect-ratio:1;border-radius:6px;background:var(--line);opacity:.55;display:block}" +
    ".line-cvut .pec-pg-cal i{border-radius:0}" +
    ".pec-pg-cal i.some{background:var(--accent);opacity:.45}.pec-pg-cal i.met{background:var(--pxa);opacity:1}" +
    ".pec-pg-cal i.frz{background:transparent;border:2px dashed var(--accent);opacity:1;box-sizing:border-box}" +
    ".pec-pg-cal i.now{outline:2px solid var(--fg);outline-offset:1px}.pec-pg-cal i.fut{opacity:.15}" +
    ".pec-pg-key{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:10px}" +
    ".pec-pg-key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}" +
    ".pec-pg-achs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}" +
    ".pec-pg-ach{display:grid;gap:3px;padding:12px;border:1px solid var(--line);border-radius:12px;font-size:13px;color:var(--muted)}" +
    ".pec-pg-ach b{color:var(--fg);font-size:14px}" +
    ".pec-pg-ach.got{border-color:var(--pxa);background:var(--pxa-bg)}" +
    ".pec-pg-ach:not(.got){opacity:.6}" +
    ".pec-pg-rules{margin:0;padding-left:18px;color:var(--muted);font-size:14px;line-height:1.6}" +
    ".pec-pg-rules b{color:var(--fg)}" +
    // главная страница сайта (выбор линии)
    ".pec-home-st{display:inline-flex;gap:10px;align-items:center;font-size:14px;color:var(--muted);margin-top:14px}" +
    ".pec-home-st svg{width:20px;height:20px;color:var(--pxa)}.pec-home-st b{color:var(--fg)}";
  document.head.appendChild(css);

  /* ---------- главная страница сайта: одна строка с серией ---------- */
  if (!LINE) {
    var hs = load(); if (!hs) return;
    catchUp(hs); save(hs);
    var head = document.querySelector("main > header"); if (!head) return;
    var t0 = today(), st0 = streak(hs), x0 = hs.days[t0] || 0;
    var row = mk("p", "pec-home-st"); row.append(flame());
    var tx0 = mk("span"); tx0.append(mk("b", null, st0 ? "Серия " + days(st0) : "Серии пока нет"));
    tx0.append(document.createTextNode(hs.met[t0] ? " · цель дня выполнена" : " · сегодня " + x0 + " из " + pts(hs.goal) + (st0 ? " — решите задачи, чтобы не потерять серию" : "")));
    row.append(tx0);
    head.append(row);
    return;
  }

  /* ---------- страница линии ---------- */
  var openSheet_ = g("openSheet"), go_ = g("go");
  if (typeof openSheet_ !== "function" || typeof go_ !== "function" || !g("DATA")) return;

  // следим за записями страницы: любой новый ответ сохраняется через localStorage.setItem
  var timer = null;
  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (this === window.localStorage && typeof k === "string" && k.indexOf("pec-") === 0 && k !== KEY && !/^pec-(news|seen|last|line|calc|plot|gloss|name)/.test(k)) {
      clearTimeout(timer); timer = setTimeout(scan, 60);
    }
  };
  // ответы в другой вкладке
  window.addEventListener("storage", function (e) { if (e.key === KEY) listeners.forEach(function (f) { var s = load(); if (s) f(s); }); });

  var WD = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  var card = null;
  function weekStart(k) { var d = parse(k), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return dkey(d); }

  function drawCard(s) {
    var host = $("bento"); if (!host || !s) return;
    if (!card) {
      card = mk("section", "pec-prog " + (g("IS_CVUT") ? "hud" : "tile")); card.id = "pec-prog";
      card.setAttribute("aria-labelledby", "pec-prog-h");
    }
    var after = $("week");
    if (after && after.parentNode === host) { if (after.nextSibling !== card) after.after(card); } else if (card.parentNode !== host) host.prepend(card);
    var t = today(), st = streak(s), x = s.days[t] || 0, met = !!s.met[t];
    card.replaceChildren();
    var h = mk("h3", "sr-only", "Мой прогресс"); h.id = "pec-prog-h"; h.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:0";
    // серия
    var a = mk("div", "pec-prog-st");
    var fl = mk("div", "pec-prog-fl" + (met || st ? "" : " off")); fl.append(flame());
    var at = mk("div"); at.append(mk("div", "pec-prog-n", String(st)));
    at.append(mk("div", "pec-prog-l", plural(st, "день", "дня", "дней") + " подряд" + (s.stock ? " · выходных: " + s.stock : "")));
    a.append(fl, at);
    // цель дня
    var gl = mk("div", "pec-prog-goal");
    var gt = mk("div", "pec-prog-gt");
    var lb = mk("span", "lbl", met ? "Цель дня выполнена" : "Цель дня");
    var num = mk("b", null, Math.min(x, s.goal) + " / " + pts(s.goal)); if (x > s.goal) num.textContent = pts(x) + " · цель " + s.goal;
    gt.append(lb, num);
    var bar = mk("div", "pec-prog-bar" + (met ? " done" : "")); bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Цель дня"); bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", String(s.goal)); bar.setAttribute("aria-valuenow", String(Math.min(x, s.goal)));
    var fill = mk("i"); bar.append(fill);
    var hint = mk("div", "pec-prog-l", met ? "Отлично! Всё, что решите дальше, тоже идёт в общий счёт." : st ? "Решите задачи сегодня, чтобы серия не прервалась." : "Решайте тест ДЗ, банк задач или разминку — за каждую задачу очки.");
    gl.append(gt, bar, hint);
    // неделя
    var wk = mk("div", "pec-prog-wk"); wk.setAttribute("role", "img");
    var d0 = weekStart(t), lab = [];
    for (var i = 0; i < 7; i++) {
      var d = shift(d0, i), c = "pec-prog-d" + (s.met[d] ? " met" : s.frz[d] ? " frz" : "") + (d === t ? " now" : d > t ? " fut" : "");
      var cell = mk("span", c); cell.append(mk("i"), document.createTextNode(WD[i])); wk.append(cell);
      lab.push(WD[i] + ": " + (s.met[d] ? "цель выполнена" : s.frz[d] ? "выходной" : d > t ? "впереди" : "—"));
    }
    wk.setAttribute("aria-label", "Эта неделя. " + lab.join(", "));
    var btn = mk("button", "chip", "Мой прогресс"); btn.type = "button"; btn.dataset.go = "progress";
    btn.addEventListener("click", function () { go_("progress"); });
    card.append(h, a, gl, wk, btn);
    requestAnimationFrame(function () { fill.style.width = Math.min(100, 100 * x / s.goal) + "%"; });
  }

  function showProgress() {
    var s = load() || fresh();
    openSheet_("Очки, серия и достижения · " + LINE, "Мой прогресс");
    var body = $("sbody"), root = mk("div", "pec-pg"), t = today(), st = streak(s), lv = level(s.total);
    // цифры
    var stats = mk("div", "pec-pg-stats");
    [[st, plural(st, "день", "дня", "дней") + " подряд"], [Math.max(s.best, st), "лучшая серия"], [s.total, plural(s.total, "очко", "очка", "очков") + " всего"], [s.days[t] || 0, "сегодня"]].forEach(function (p) {
      var c = mk("div", "pec-pg-stat"); c.append(mk("b", null, String(p[0])), mk("span", null, p[1])); stats.append(c);
    });
    var lvl = mk("div", "pec-pg-lvl"), lo = levelFloor(lv), hi = levelFloor(lv + 1);
    var bar = mk("div", "pec-prog-bar"); var fi = mk("i"); fi.style.width = (100 * (s.total - lo) / (hi - lo)) + "%"; bar.append(fi);
    bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", "До уровня " + (lv + 1)); bar.setAttribute("aria-valuemin", String(lo)); bar.setAttribute("aria-valuemax", String(hi)); bar.setAttribute("aria-valuenow", String(s.total));
    var lt = mk("div", "pec-prog-gt"); lt.append(mk("b", null, "Уровень " + lv), mk("span", null, "до уровня " + (lv + 1) + ": " + pts(hi - s.total)));
    lvl.append(lt, bar);
    var sec1 = mk("section"); sec1.append(stats); root.append(sec1, lvl);
    // цель
    var sec2 = mk("section"); sec2.append(mk("h4", null, "Цель дня"));
    var gs = mk("div", "pec-pg-goals"); gs.setAttribute("role", "group"); gs.setAttribute("aria-label", "Цель дня");
    GOALS.forEach(function (G) {
      var b = mk("button", "pec-pg-goal"); b.type = "button"; b.setAttribute("aria-pressed", String(s.goal === G.xp));
      b.append(mk("b", null, G.name), mk("span", null, pts(G.xp) + " · " + G.note));
      b.addEventListener("click", function () {
        var s2 = load() || fresh(); s2.goal = G.xp;
        // если сегодня уже набрано достаточно для новой цели — день засчитывается
        if ((s2.days[t] || 0) >= s2.goal && !s2.met[t]) { s2.met[t] = 1; var k = streak(s2); if (k > s2.best) s2.best = k; }
        save(s2); drawCard(s2);
        gs.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      });
      gs.append(b);
    });
    sec2.append(gs); root.append(sec2);
    // календарь: 5 недель
    var sec3 = mk("section"); sec3.append(mk("h4", null, "Последние 5 недель"));
    var cal = mk("div", "pec-pg-cal"); WD.forEach(function (w) { cal.append(mk("span", null, w)); });
    var start = shift(weekStart(t), -28);
    for (var i = 0; i < 35; i++) {
      var d = shift(start, i), c = mk("i", (s.met[d] ? "met" : s.frz[d] ? "frz" : s.days[d] ? "some" : "") + (d === t ? " now" : d > t ? " fut" : ""));
      c.title = parse(d).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) + (s.days[d] ? ": " + pts(s.days[d]) : "") + (s.frz[d] ? ": выходной" : "");
      cal.append(c);
    }
    cal.setAttribute("role", "img");
    cal.setAttribute("aria-label", "За 5 недель цель выполнена " + Object.keys(s.met).filter(function (k) { return k >= start; }).length + " раз");
    var key = mk("div", "pec-pg-key");
    [["var(--pxa)", "цель выполнена"], ["color-mix(in srgb,var(--accent) 45%,transparent)", "занимались"], ["transparent;border:2px dashed var(--accent);box-sizing:border-box", "выходной"]].forEach(function (k) {
      var sp = mk("span"); var ii = mk("i"); ii.style.cssText = "background:" + k[0]; sp.append(ii, document.createTextNode(k[1])); key.append(sp);
    });
    sec3.append(cal, key); root.append(sec3);
    // выходные
    var sec4 = mk("section"); sec4.append(mk("h4", null, "Выходные"));
    sec4.append(mk("p", "pec-pg-rules", "За каждые " + days(STOCK_EVERY) + " серии вы получаете выходной, в запасе их может быть до " + MAX_STOCK + ". Если пропустить день, выходной потратится сам и серия сохранится. Сейчас в запасе: " + s.stock + "."));
    root.append(sec4);
    // достижения
    var sec5 = mk("section"); sec5.append(mk("h4", null, "Достижения · " + Object.keys(s.ach).length + " из " + ACH.length));
    var ag = mk("div", "pec-pg-achs");
    ACH.forEach(function (a) { var c = mk("div", "pec-pg-ach" + (s.ach[a.id] ? " got" : "")); c.append(mk("b", null, a.t), mk("span", null, s.ach[a.id] ? a.d + " ✓" : a.d)); ag.append(c); });
    sec5.append(ag); root.append(sec5);
    // правила
    var sec6 = mk("section"); sec6.append(mk("h4", null, "Как начисляются очки"));
    var ul = mk("ul", "pec-pg-rules");
    [["10", " — верный ответ в тесте ДЗ, разминке или банке (в банке за уровень 2 — 15, за уровень 3 — 20)"],
     ["2", " — за попытку, даже если ответ неверный"],
     ["5", " — та же задача снова в другой день (повторение)"],
     ["5", " — задача тренажёра «Единичная окружность» (кнопка «Окружность» у тем 14 и 15)"],
     ["+20", " — за законченный пробный экзамен или срез, плюс очки за каждую задачу"]].forEach(function (r) {
      var li = mk("li"); li.append(mk("b", null, r[0]), document.createTextNode(r[1])); ul.append(li);
    });
    var li2 = mk("li", null, "Прогресс хранится только в этом браузере: на другом устройстве он будет свой."); ul.append(li2);
    sec6.append(ul); root.append(sec6);
    body.append(root);
  }

  listeners.push(drawCard);
  window.addEventListener("hashchange", function () { if (location.hash === "#progress") showProgress(); });
  // банк задач грузится отдельно — уровни задач появляются позже; первый подсчёт ждёт его не дольше 3 секунд
  function start() {
    var s = scan(); drawCard(s);
    if (location.hash === "#progress") showProgress();
    if (window.MutationObserver && $("bento")) new MutationObserver(function () { if (card && ($("week") ? $("week").nextSibling !== card : !card.parentNode)) drawCard(load()); }).observe($("bento"), { childList: true });
    // в полночь начинается новый день
    setInterval(function () { if (card && card.dataset.day !== today()) { card.dataset.day = today(); var s2 = load(); if (s2) { catchUp(s2); save(s2); drawCard(s2); } } }, 60000);
    card && (card.dataset.day = today());
  }
  var PB0 = g("PB"), tries = 0;
  (function wait() { if ((PB0 && PB0.all) || tries++ > 30) start(); else setTimeout(wait, 100); })();
})();
