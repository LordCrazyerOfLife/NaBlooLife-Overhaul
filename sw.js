// Service worker for the installed app. Network first, so updates show up straight away.
// Files you have already loaded are kept as a fallback for when the network is unavailable.
// Offline Mode (offline-mode.js) can also ask it to download everything in offline-manifest.json, a few packs at a time.
const PREFIX = `nabloo-app:${self.registration.scope}:`;
const CACHE = `${PREFIX}v1`;
const NET_WAIT = 6000;
const META = `${PREFIX}meta`;
const MANIFEST = "offline-manifest.json";
const CONCURRENCY = 6;
const RETRY_WAIT = [0, 2000, 5000];

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// exact copy first, then the same file with another ?v=, then (page loads only) index.html
async function lookup(req) {
  const o = { cacheName: CACHE };
  let hit = await caches.match(req, o).catch(() => undefined);
  if (!hit) hit = await caches.match(req, { ...o, ignoreSearch: true }).catch(() => undefined);
  if (!hit && req.mode === "navigate") hit = await caches.match(new URL("index.html", self.registration.scope).href, o).catch(() => undefined);
  return hit;
}

// ---------------------------------------------------------------- Offline Mode
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fileUrl = (u) => new URL(u.split("/").map(encodeURIComponent).join("/"), self.registration.scope).href;
async function readMeta() {
  try {
    const c = await caches.open(META);
    const r = await c.match("meta");
    return r ? await r.json() : { build: "", done: [], hashes: {} };
  } catch (_) {
    return { build: "", done: [], hashes: {} };
  }
}
async function writeMeta(m) {
  const c = await caches.open(META);
  await c.put("meta", new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } }));
}
async function loadManifest() {
  const res = await fetch(new URL(MANIFEST, self.registration.scope).href, { cache: "no-store" });
  if (!res.ok) throw new Error("manifest " + res.status);
  return res.json();
}
function summary(man, meta, extra) {
  const done = new Set(meta.done);
  let saved = 0;
  man.packs.forEach((p, i) => {
    if (done.has(i)) for (let k = p[0]; k < p[1]; k++) saved += man.files[k].s;
  });
  return { ok: true, packsDone: done.size, packsTotal: man.packs.length, bytesSaved: saved, bytesTotal: man.bytes, build: man.build, ...extra };
}
// one file: skipped when already saved, 3 tries, reports a full disk
async function saveFile(cache, f) {
  const url = fileUrl(f.u);
  if (await cache.match(url)) return null;
  let err = "";
  for (const wait of RETRY_WAIT) {
    if (wait) await sleep(wait);
    try {
      const res = await fetch(url, { cache: "reload" });
      if (res.status !== 200) throw new Error(f.u + " " + res.status);
      await cache.put(url, res);
      return null;
    } catch (e) {
      err = e && e.name === "QuotaExceededError" ? "quota" : String((e && e.message) || e);
      if (err === "quota") break;
    }
  }
  return err;
}
// a new build: forget the packs whose files changed and delete those copies
async function applyBuild(man, meta) {
  const cache = await caches.open(CACHE);
  const old = meta.hashes || {};
  const hashes = {};
  const dirty = new Set();
  man.files.forEach((f, k) => {
    hashes[f.u] = f.h;
    if (old[f.u] !== f.h) dirty.add(k);
  });
  const hadOld = Object.keys(old).length > 0;
  const keepDone = [];
  for (const i of meta.done) {
    const [a, b] = man.packs[i] || [0, 0];
    let changed = !hadOld;
    for (let k = a; k < b && !changed; k++) if (dirty.has(k)) changed = true;
    if (!changed) keepDone.push(i);
  }
  if (hadOld) for (const k of dirty) await cache.delete(fileUrl(man.files[k].u), { ignoreSearch: true }).catch(() => {});
  const next = { build: man.build, done: keepDone.filter((i) => man.packs[i]), hashes };
  await writeMeta(next);
  return next;
}
async function prefetch(limit, port) {
  let man;
  try {
    man = await loadManifest();
  } catch (e) {
    return { ok: false, error: "could not read the file list: " + e.message };
  }
  let meta = await readMeta();
  if (meta.build !== man.build) meta = await applyBuild(man, meta);
  const cache = await caches.open(CACHE);
  const todo = man.packs.map((_, i) => i).filter((i) => !meta.done.includes(i)).slice(0, Math.max(1, limit | 0));
  const failed = [];
  let quota = false;
  for (const i of todo) {
    const [a, b] = man.packs[i];
    const list = man.files.slice(a, b);
    let bad = 0, next = 0;
    await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
      while (next < list.length && !quota) {
        const f = list[next++];
        const e = await saveFile(cache, f);
        if (e === "quota") quota = true;
        else if (e) (bad++, failed.push(f.u));
      }
    }));
    if (quota) return { ...summary(man, meta), ok: false, quota: true, error: "storage full" };
    if (!bad) {
      meta.done.push(i);
      await writeMeta(meta);
    }
    try { port && port.postMessage({ ...summary(man, meta), partial: true }); } catch (_) {}
  }
  return summary(man, meta, { failed });
}
self.addEventListener("message", (e) => {
  const d = e.data || {};
  const port = e.ports && e.ports[0];
  if (!/^fl-/.test(d.type || "") || !port) return;
  const reply = (v) => { try { port.postMessage(v); } catch (_) {} };
  const job = (async () => {
    if (d.type === "fl-clear") {
      await caches.delete(CACHE);
      await caches.delete(META);
      return reply({ ok: true, packsDone: 0, bytesSaved: 0 });
    }
    if (d.type === "fl-prefetch") return reply(await prefetch(d.packs, port));
    let man;
    try {
      man = await loadManifest();
    } catch (err) {
      return reply({ ok: false, error: "offline" });
    }
    let meta = await readMeta();
    if (d.type === "fl-check") {
      const fresh = meta.build !== man.build;
      if (fresh) meta = await applyBuild(man, meta);
      return reply(summary(man, meta, { fresh: fresh && meta.done.length < man.packs.length }));
    }
    reply(summary(man, meta)); // fl-status
  })().catch((err) => reply({ ok: false, error: String((err && err.message) || err) }));
  try { e.waitUntil(job); } catch (_) {}
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range") || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    (async () => {
      try {
        // Network first, but a stalled connection must not freeze the game: after NET_WAIT ms a saved copy wins
        // (the request keeps going and refreshes the cache for next time). Without a saved copy we keep waiting.
        const net = fetch(req).then((res) => {
          if (res.status === 200) {
            const copy = res.clone();
            const put = caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            try { e.waitUntil(put); } catch (_) {} // too late to extend the event when the answer arrives after the timeout
          }
          return res;
        });
        const saved = await lookup(req);
        if (!saved) return await net;
        net.catch(() => {}); // the late answer or its failure is ignored once the saved copy was served
        return await Promise.race([net, new Promise((r) => setTimeout(() => r(saved), NET_WAIT))]);
      } catch (err) {
        const saved = await lookup(req);
        if (saved) return saved;
        throw err;
      }
    })(),
  );
});
