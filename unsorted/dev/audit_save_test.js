// Regression test: save persistence, IndexedDB-unavailable fallback, save failure reporting,
// and recovery of the synchronous backup written for mobile/iOS app suspension.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const packsOff = () => {
  const e = {};
  for (const id of allModIds()) e[id] = false;
  // keep settings-hub on so its manual save path is loaded
  e["settings-hub"] = true;
  return e;
};

function brokenIdb() {
  return {
    open() {
      const req = {};
      setTimeout(() => {
        req.error = new Error("IndexedDB blocked");
        req.onerror && req.onerror();
      }, 0);
      return req;
    },
  };
}

function quotaIdb() {
  return {
    open() {
      const req = {};
      setTimeout(() => {
        req.result = {
          objectStoreNames: { contains: () => true },
          createObjectStore() {},
          close() {},
          transaction() {
            const tx = { error: null, oncomplete: null, onerror: null, onabort: null };
            tx.objectStore = () => ({
              put() {
                setTimeout(() => {
                  const e = new Error("QuotaExceededError");
                  e.name = "QuotaExceededError";
                  tx.error = e;
                  tx.onerror && tx.onerror();
                }, 0);
                return {};
              },
              get() {
                const q = { result: undefined };
                setTimeout(() => tx.oncomplete && tx.oncomplete(), 0);
                return q;
              },
              getAll() {
                const q = { result: [] };
                setTimeout(() => tx.oncomplete && tx.oncomplete(), 0);
                return q;
              },
            });
            return tx;
          },
        };
        req.onsuccess && req.onsuccess();
      }, 0);
      return req;
    },
  };
}

async function waitReady(g, ms = 12000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (g.w.FL_SAVES && g.ev("typeof state !== 'undefined' && !!state.lifeId")) return;
    await wait(120);
  }
}

(async () => {
  // ---------------------------------------------------------------- normal save
  const g = await boot({ modsEnabled: packsOff(), quiet: true });
  await waitReady(g);
  await wait(500);
  g.ev("state.money = 123456; state.age = 33; state.customAuditValue = 'persist-me'; true");
  const okSave = await g.ev("FL_SAVES.save()");
  ok(okSave === true, "saveLife resolves true after a successful save");
  ok(!!g.mem.get("bitlifepp-last-save"), "save writes a synchronous backup copy to localStorage");
  const fromDb = await g.ev(`new Promise((res) => FL_SAVES.dbDo("readonly", (s) => s.get(state.lifeId)).then((r) => res(!!(r && r.state && r.state.customAuditValue === "persist-me" && r.state.money === 123456)), () => res(false)))`);
  ok(fromDb === true, "the saved IndexedDB record contains the current life data");

  // simulate an app kill before IndexedDB finished: record missing, backup present
  await g.ev(`new Promise((res) => FL_SAVES.dbDo("readwrite", (s) => s.delete(state.lifeId)).then(res, res))`);
  g.ev("state.money = 999; true"); // make sure the fallback, not memory, supplies the data after reload
  g.close();
  const g2 = await boot({ modsEnabled: packsOff(), quiet: true, storage: g.mem, idb: g.idb, pick: null });
  await waitReady(g2);
  for (let i = 0; i < 40 && !g2.ev("!!(window.state && state.lifeId && state.customAuditValue === 'persist-me')"); i++) await wait(120);
  ok(g2.ev("state.customAuditValue === 'persist-me' && state.money === 123456"), "if the IndexedDB write did not finish, the synchronous backup restores the newer save");
  g2.close();

  // ---------------------------------------------------------------- IndexedDB unavailable (iOS / private mode)
  const broken = await boot({ modsEnabled: packsOff(), quiet: true, idb: brokenIdb() });
  await waitReady(broken);
  await wait(500);
  broken.ev("state.money = 777001; state.customAuditValue = 'fallback-ok'; true");
  const fallbackSave = await broken.ev("FL_SAVES.save()");
  ok(fallbackSave === true, "saving still succeeds when IndexedDB is blocked (localStorage fallback)");
  await wait(300);
  broken.close();

  const broken2 = await boot({ modsEnabled: packsOff(), quiet: true, storage: broken.mem, idb: brokenIdb(), pick: null });
  await waitReady(broken2);
  for (let i = 0; i < 60 && !broken2.ev("!!(window.state && state.lifeId && state.customAuditValue === 'fallback-ok')"); i++) await wait(120);
  ok(broken2.ev("state.customAuditValue === 'fallback-ok' && state.money === 777001"), "the life saved with the fallback loads again when IndexedDB stays unavailable");
  broken2.close();

  // ---------------------------------------------------------------- storage failure is reported, not faked
  const bad = await boot({ modsEnabled: packsOff(), quiet: true, idb: quotaIdb() });
  await wait(bad, 500);
  for (let i = 0; i < 60 && !bad.ev("!!(window.FL_SAVES && state.lifeId)"); i++) await wait(120);
  await wait(300);
  bad.mem.delete("bitlifepp-last-save");
  const badSave = await bad.ev("FL_SAVES.save()");
  ok(badSave === false, "saveLife resolves false when the database rejects the write");
  ok(!!bad.ev("window.FL_SAVE_ERROR"), "a save failure records FL_SAVE_ERROR for the UI");
  ok(!bad.mem.get("bitlifepp-last-save"), "a failed save removes its temporary backup so it cannot look saved later");
  bad.close();

  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  process.exit(fails ? 1 : 0);
})();
