// Real-network check of the actual game client (scripts/tools/workshop.js) against the deployed Neon Function.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

const root = path.resolve(import.meta.dirname, "..");
const src = fs.readFileSync(path.join(root, "scripts/tools/workshop.js"), "utf8");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } else console.log("OK:", m); };
const store = {};
const ctx = {
  console, setTimeout, fetch, Blob, TextDecoder, TextEncoder, URLSearchParams, crypto: crypto.webcrypto,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => (store[k] = String(v)), removeItem: (k) => delete store[k] },
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(src, ctx);
const api = ctx.FL_WORKSHOP.api;
const adminKey = fs.readFileSync(path.join(root, ".neon-admin-key.txt"), "utf8").trim();

const s = await api.anon();
ok(s.user.anon && s.user.id, "client: guest account created against Neon");
const uid = s.user.id;
ok((await api.isAdmin()) === false, "client: not admin yet");
ok((await api.claimAdmin(adminKey)) === true, "client: admin key unlocks admin");

const modId = crypto.randomUUID();
const icon = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
await api.upload(`${uid}/${modId}/icon.png`, new Blob([icon], { type: "image/png" }), "image/png");
const code = "/* e2e */ console.log('workshop client e2e');";
await api.upload(`${uid}/${modId}/1.0.0/mod.js`, new Blob([code], { type: "text/javascript" }), "text/javascript");
await api.createMod({ id: modId, author_id: uid, author_name: "Client E2E", name: "Client Mod", summary: "From the client", description: "Real flow", tags: ["client"], icon_path: `${uid}/${modId}/icon.png`, shots: [] });
const av = await api.addVersion({ mod_id: modId, version: "1.0.0", changelog: "first", code_path: `${uid}/${modId}/1.0.0/mod.js`, size_bytes: code.length });
ok(av.id, "client: uploaded mod + pending version");
const pend = await api.pending();
ok(pend.some((v) => v.id === av.id), "client: pending queue shows the upload");
await api.review(av.id, true);
const list = await api.browse({ q: "Client", sort: "rating" });
ok(list.some((m) => m.id === modId && m.cur.version === "1.0.0" && m.rating_count === 0), "client: browse finds it after approval");
const det = await api.detail(modId);
ok(det && det.cur && det.cur.code_path === `${uid}/${modId}/1.0.0/mod.js` && det.icon_path, "client: detail returns cur + icon");
const dl = await api.code(det.cur.code_path);
ok(dl === code, "client: downloads mod code from public bucket");
api.bump(modId);
await api.bump(modId);
ok((await api.detail(modId)).downloads === 2, "client: download counter bumps");
const cur = await api.currentVersions([modId]);
ok(cur[modId] && cur[modId].version === "1.0.0", "client: currentVersions for update check");
await api.saveReview({ mod_id: modId, rating: 5, comment: "nice", author_name: "Client E2E" });
ok((await api.reviews(modId)).length === 1 && (await api.myReview(modId)).rating === 5, "client: review saved and listed");
ok((await api.detail(modId)).rating_avg === 5, "client: rating average updated");
const revId = (await api.reviews(modId))[0].id;
await api.reportReview(modId, revId, "test report");
const reps = await api.reports();
ok(reps.some((r) => r.review && r.review.id === revId), "client: reports list works");
await api.setReviewHidden(revId, true);
ok((await api.myReview(modId)).hidden === true && (await api.detail(modId)).rating_count === 0, "client: admin hides review");
await api.setReviewHidden(revId, false);
await api.deleteMod(modId);
ok((await api.browse({ q: "Client" })).every((m) => m.id !== modId), "client: mod deleted");
let gone = false;
try { await api.code(det.cur.code_path); } catch { gone = true; }
ok(gone, "client: mod file removed from storage");

console.log(fails ? `\nFALLAS: ${fails}` : "\nTODO OK");
process.exit(fails ? 1 : 0);
