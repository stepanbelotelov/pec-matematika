/* PEC · офлайн-режим и установка на телефон. Генерируется gen.py (версия ниже меняется при каждой сборке). */
const LINE = "cvut", VER = "20270101023123";
const CORE = "pec-" + LINE + "-core-" + VER, PDF = "pec-" + LINE + "-pdf", CDN = "pec-cdn";
const REPLACED = { "pdf/lekce_01.pdf": "20261219000000",   // лекция 1 написана заново
                   "pdf/lekce_02.pdf": "20261219130000", "pdf/du_02.pdf": "20261219130000",
                   // ДЗ: переставлены варианты, исправлены условия
                   "pdf/du_03.pdf": "20270101023123", "pdf/du_07.pdf": "20270101023123", "pdf/du_09.pdf": "20270101023123", "pdf/du_10.pdf": "20270101023123", "pdf/du_11.pdf": "20270101023123", "pdf/du_12.pdf": "20270101023123", "pdf/du_19.pdf": "20270101023123" }; // тема 2 написана заново
const SHELL = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
const LIBS = ["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
              "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
              "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE), l = await caches.open(CDN);
    await Promise.allSettled(SHELL.map((u) => c.add(u)));
    await Promise.allSettled(LIBS.map(async (u) => { if (!(await l.match(u))) await l.add(u); }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("pec-" + LINE + "-core-") && k !== CORE) {
      // PDF, заменённые по тому же адресу: у кого кэш старше даты замены — удалить старую копию (один раз)
      const old = k.slice(("pec-" + LINE + "-core-").length);
      for (const [p, since] of Object.entries(REPLACED)) if (old < since) await (await caches.open(PDF)).delete(new URL(p, self.registration.scope).href);
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

async function pdf(req) {
  const url = req.url.split("#")[0], cache = await caches.open(PDF);
  const hit = await cache.match(url);
  const net = fetch(url).then(async (r) => { if (r.ok && r.status === 200) await cache.put(url, r.clone()); return r; }).catch(() => null);
  const res = hit || (await net);
  if (!res) return new Response("offline", { status: 503 });
  // целый файл без Range: pdf.js работает и офлайн
  return new Response(await res.clone().blob(), { status: 200, headers: { "Content-Type": "application/pdf" } });
}
async function page(req) {
  const c = await caches.open(CORE);
  try { const r = await fetch(req); if (r.ok) await c.put("./", r.clone()); return r; }
  catch (e) { return (await c.match("./")) || (await c.match(req)) || new Response("Нет сети", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }); }
}
// банк задач (../bank/tasks.site.json, ../bank/vse/tasks.site.json): сначала сеть, без сети — последняя сохранённая копия
async function bank(req) {
  const c = await caches.open("pec-bank");
  try { const r = await fetch(req); if (r.ok) await c.put(req, r.clone()); return r; }
  catch (e) { return (await c.match(req)) || new Response("{}", { status: 503, headers: { "Content-Type": "application/json" } }); }
}
async function cdn(req) {
  const c = await caches.open(CDN), hit = await c.match(req);
  if (hit) return hit;
  try { const r = await fetch(req); if (r.ok || r.type === "opaque") await c.put(req, r.clone()); return r; }
  catch (e) { return new Response("", { status: 503 }); }
}
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin && /\/bank\/(vse\/)?tasks\.site\.json$/.test(u.pathname)) return e.respondWith(bank(req));
  if (u.origin === location.origin) {
    if (req.mode === "navigate" || u.pathname.endsWith("/" + LINE + "/") || u.pathname.endsWith("/index.html")) return e.respondWith(page(req));
    if (u.pathname.endsWith(".pdf")) return e.respondWith(pdf(req));
    return e.respondWith(caches.match(req).then((r) => r || fetch(req)));
  }
  if (/cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.host)) e.respondWith(cdn(req));
});
