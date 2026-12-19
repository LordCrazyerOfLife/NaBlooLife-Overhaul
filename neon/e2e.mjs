// End-to-end check of the deployed Workshop Function (real network).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const BASE = process.env.WORKSHOP_API || "https://br-empty-field-boew0glp-workshop.compute.c-11.us-east-2.aws.neon.tech";
const root = path.resolve(import.meta.dirname, "..");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } else console.log("OK:", m); };
async function call(p, { method = "GET", token, body, raw, type } = {}) {
  const h = {};
  if (token) h.Authorization = "Bearer " + token;
  if (type) h["Content-Type"] = type;
  if (body !== undefined && !raw) h["Content-Type"] = "application/json";
  const r = await fetch(BASE + p, { method, headers: h, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
  const txt = await r.text();
  let j = null;
  try { j = txt ? JSON.parse(txt) : null; } catch { j = txt; }
  return { status: r.status, ok: r.ok, j };
}

const cfg = await call("/api/config");
ok(cfg.ok && /mod-files$/.test(cfg.j.storageBase || ""), "config returns storage base");
const storageBase = cfg.j.storageBase;

const a = await call("/auth/v1/signup", { method: "POST", body: {} });
ok(a.ok && a.j.access_token && a.j.user.is_anonymous && a.j.user.id, "guest signup returns session");
const token = a.j.access_token, uid = a.j.user.id;
ok((await call("/rest/v1/rpc/is_admin", { method: "POST", token, body: {} })).j === false, "new user is not admin");

const adminKey = fs.readFileSync(path.join(root, ".neon-admin-key.txt"), "utf8").trim();
ok((await call("/rest/v1/rpc/claim_admin", { method: "POST", token, body: { code: "wrong-key" } })).j === false, "wrong admin key rejected");
ok((await call("/rest/v1/rpc/claim_admin", { method: "POST", token, body: { code: adminKey } })).j === true, "right admin key accepted");
ok((await call("/rest/v1/rpc/is_admin", { method: "POST", token, body: {} })).j === true, "user is admin");

const modId = crypto.randomUUID();
const iconPath = `${uid}/${modId}/icon.png`;
const iconUp = await call(`/storage/v1/object/mod-files/${iconPath}`, { method: "POST", token, raw: true, type: "image/png", body: new Uint8Array([137, 80, 78, 71]) });
ok(iconUp.ok, "upload icon to own folder");
const dupUp = await call(`/storage/v1/object/mod-files/${iconPath}`, { method: "POST", token, raw: true, type: "image/png", body: new Uint8Array([1, 2, 3]) });
ok(dupUp.status === 409, "upload never overwrites");
const otherPath = `${crypto.randomUUID()}/${modId}/icon.png`;
ok((await call(`/storage/v1/object/mod-files/${otherPath}`, { method: "POST", token, raw: true, type: "image/png", body: new Uint8Array([1]) })).status === 403, "cannot upload to another user's folder");

const created = await call("/rest/v1/mods", { method: "POST", token, body: { id: modId, author_name: "Tester", name: "Test Mod", summary: "A test mod", description: "Long description", tags: ["fun", "test"], icon_path: iconPath, shots: [] } });
ok(created.ok, "create mod");
const codePath = `${uid}/${modId}/1.0.0/mod.js`;
const code = "console.log('hello from mod');";
const codeUp = await call(`/storage/v1/object/mod-files/${codePath}`, { method: "POST", token, raw: true, type: "text/javascript", body: code });
ok(codeUp.ok, "upload mod code");
const ver = await call("/rest/v1/mod_versions", { method: "POST", token, body: { mod_id: modId, version: "1.0.0", changelog: "first", code_path: codePath, size_bytes: code.length, status: "approved" } });
ok(ver.ok && ver.j.id, "add version (status forced pending)");
ok((await call("/rest/v1/mods/" + modId)).status === 404, "pending mod not public yet");
const pend = await call("/rest/v1/mod_versions/pending", { token });
ok(pend.ok && pend.j.some((v) => v.id === ver.j.id && v.status === undefined && v.mod.name === "Test Mod"), "pending queue lists upload");
const other = await call("/auth/v1/signup", { method: "POST", body: {} });
ok((await call("/rest/v1/mod_versions/" + ver.j.id, { method: "PATCH", token: other.j.access_token, body: { status: "approved" } })).status === 403, "non-admin cannot approve");
ok((await call("/rest/v1/mod_versions/" + ver.j.id, { method: "PATCH", token, body: { status: "approved", reject_reason: null } })).ok, "admin approves version");
const det = await call("/rest/v1/mods/" + modId);
ok(det.ok && det.j.cur && det.j.cur.version === "1.0.0" && det.j.rating_count === 0, "detail shows live version");
const pub = await fetch(`${storageBase}/${codePath}`);
ok(pub.ok && (await pub.text()) === code, "public bucket serves mod code");
const img = await fetch(`${storageBase}/${iconPath}`);
ok(img.ok, "public bucket serves icon");
const browse = await call("/rest/v1/mods?q=test&sort=rating");
ok(browse.ok && browse.j.some((m) => m.id === modId && m.cur.version === "1.0.0"), "browse finds approved mod");
ok((await call("/rest/v1/mods?tag=fun")).j.some((m) => m.id === modId), "browse filters by tag");
const cur = await call(`/rest/v1/mods/current?ids=${modId}`);
ok(cur.ok && cur.j[modId] && cur.j[modId].version === "1.0.0", "currentVersions works");
await call("/rest/v1/rpc/bump_download", { method: "POST", body: { p_id: modId } });
ok((await call("/rest/v1/mods/" + modId)).j.downloads === 1, "download counter bumps");

const rv = await call(`/rest/v1/mods/${modId}/reviews`, { method: "POST", token, body: { rating: 5, comment: "great", author_name: "Tester" } });
ok(rv.ok, "post review");
const rvUp = await call(`/rest/v1/mods/${modId}/reviews`, { method: "POST", token, body: { rating: 4, comment: "still good", author_name: "Tester" } });
ok(rvUp.ok, "review upserts one per user");
const revs = await call(`/rest/v1/mods/${modId}/reviews`);
ok(revs.ok && revs.j.length === 1 && revs.j[0].rating === 4 && revs.j[0].user_id === uid, "reviews list");
const mineRv = await call(`/rest/v1/mods/${modId}/reviews/mine`, { token });
ok(mineRv.ok && mineRv.j && mineRv.j.rating === 4, "my review");
ok((await call("/rest/v1/mods/" + modId)).j.rating_count === 1 && (await call("/rest/v1/mods/" + modId)).j.rating_avg === 4, "rating avg/count trigger");
const revId = revs.j[0].id;
const rep = await call("/rest/v1/reports", { method: "POST", token: other.j.access_token, body: { mod_id: modId, review_id: revId, reason: "spam" } });
ok(rep.ok, "report review");
const reps = await call("/rest/v1/reports", { token });
ok(reps.ok && reps.j.some((r) => r.reason === "spam" && r.review && r.review.id === revId), "reports list with joins");
ok((await call("/rest/v1/mod_reviews/" + revId, { method: "PATCH", token, body: { hidden: true } })).ok, "admin hides review");
ok((await call("/rest/v1/mods/" + modId)).j.rating_count === 0, "hidden review not counted");
ok((await call("/rest/v1/mods/" + modId + "/reviews")).j.length === 0, "hidden review hidden from list");
ok((await call(`/rest/v1/mods/${modId}/reviews/mine`, { token })).j.hidden === true, "owner still sees own hidden review");
const modsMine = await call("/rest/v1/mods?mine=1", { token });
ok(modsMine.ok && modsMine.j[0].versions[0].status === "approved", "my mods with versions");
ok((await call("/rest/v1/mod_reviews/" + revId, { method: "DELETE", token })).ok, "delete own review");
ok((await call("/rest/v1/mods/" + modId, { method: "DELETE", token })).ok, "delete own mod");
ok((await call("/rest/v1/mods/" + modId)).status === 404, "deleted mod is gone");
const after = await fetch(`${storageBase}/${codePath}`);
ok(after.status === 404 || after.status === 403, "mod files cleaned up");
const refresh = await call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: token } });
ok(refresh.ok && refresh.j.user.id === uid, "token refresh returns same user");

// ---------------- limits and abuse protection ----------------
const bigImg = await call(`/storage/v1/object/mod-files/${uid}/${crypto.randomUUID()}/icon.png`, { method: "POST", token, raw: true, type: "image/png", body: new Uint8Array(1024 * 1024 + 1) });
ok(bigImg.status === 413, "image over 1 MB rejected (413)");
const bigCode = await call(`/storage/v1/object/mod-files/${uid}/${crypto.randomUUID()}/1.0.0/mod.js`, { method: "POST", token, raw: true, type: "text/javascript", body: new Uint8Array(600 * 1024) });
ok(bigCode.status === 413, "mod file over 512 KB rejected (413) got " + bigCode.status + " " + JSON.stringify(bigCode.j));

// per-user storage quota (4 MB) on a separate user
const oTok = other.j.access_token, oUid = other.j.user.id;
const qMod = crypto.randomUUID();
const chunk = new Uint8Array(512 * 1024 - 100);
let qOk = true;
for (let i = 0; i < 8; i++) {
  const up = await call(`/storage/v1/object/mod-files/${oUid}/${qMod}/1.0.${i}/mod.js`, { method: "POST", token: oTok, raw: true, type: "text/javascript", body: chunk });
  qOk = qOk && up.ok;
}
ok(qOk, "user can upload up to the 4 MB quota");
const qFull = await call(`/storage/v1/object/mod-files/${oUid}/${qMod}/1.0.8/mod.js`, { method: "POST", token: oTok, raw: true, type: "text/javascript", body: "x".repeat(900) });
ok(qFull.status === 413 && /space is full/i.test(qFull.j.message), "upload over the user quota rejected (413)");

// reports per-user rate limit (10 per hour); other already sent 1 report
await call("/rest/v1/mods", { method: "POST", token: oTok, body: { id: qMod, author_name: "Tester", name: "Quota Mod", summary: "quota test" } });
let repOk = 0, repLimited = 0;
for (let i = 0; i < 10; i++) {
  const r = await call("/rest/v1/reports", { method: "POST", token: oTok, body: { mod_id: qMod, reason: "rate " + i } });
  if (r.ok) repOk++;
  else if (r.status === 429) { repLimited++; break; }
}
ok(repOk === 9 && repLimited === 1, "report rate limit stops the 11th report in an hour");
ok((await call("/rest/v1/mods/" + qMod, { method: "DELETE", token: oTok })).ok, "quota test mod deleted");
const qAfter = await fetch(`${storageBase}/${oUid}/${qMod}/1.0.0/mod.js`);
ok(qAfter.status === 404 || qAfter.status === 403, "quota test files cleaned up");

// max mods per user (10)
const made = [];
let tenthOk = true;
for (let i = 0; i < 10; i++) {
  const m = await call("/rest/v1/mods", { method: "POST", token, body: { id: crypto.randomUUID(), author_name: "Tester", name: "Limit Mod " + i, summary: "limit test" } });
  if (m.ok) made.push(m.j.id);
  else tenthOk = false;
}
const eleventh = await call("/rest/v1/mods", { method: "POST", token, body: { id: crypto.randomUUID(), author_name: "Tester", name: "Limit Mod X", summary: "limit test" } });
ok(tenthOk && made.length === 10 && eleventh.status === 409 && /up to 10 mods/i.test(eleventh.j.message), "user cannot create more than 10 mods (409)");
for (const id of made) await call("/rest/v1/mods/" + id, { method: "DELETE", token });
ok((await call("/rest/v1/mods?mine=1", { token })).j.length === 0, "limit test mods deleted");

// versions per mod (10) and pending queue per user (3)
const vMod = crypto.randomUUID();
ok((await call("/rest/v1/mods", { method: "POST", token, body: { id: vMod, author_name: "Tester", name: "Version Mod", summary: "version limits" } })).ok, "create version-limit mod");
const addVer = (v) => call("/rest/v1/mod_versions", { method: "POST", token, body: { mod_id: vMod, version: v, code_path: `${uid}/${vMod}/${v}/mod.js`, size_bytes: 1 } });
const vIds = [];
for (const v of ["1.0.0", "1.0.1", "1.0.2"]) { const r = await addVer(v); if (r.ok) vIds.push(r.j.id); }
const fourthPending = await addVer("1.0.3");
ok(vIds.length === 3 && fourthPending.status === 429 && /waiting for review/i.test(fourthPending.j.message), "pending versions capped at 3 per user (429)");
for (const id of vIds) await call("/rest/v1/mod_versions/" + id, { method: "PATCH", token, body: { status: "approved", reject_reason: null } });
for (let i = 3; i < 10; i++) { const r = await addVer("1.0." + i); if (r.ok) await call("/rest/v1/mod_versions/" + r.j.id, { method: "PATCH", token, body: { status: "approved", reject_reason: null } }); }
const eleventhVer = await addVer("1.1.0");
ok(eleventhVer.status === 409 && /up to 10 versions/i.test(eleventhVer.j.message), "mod cannot have more than 10 versions (409)");
ok((await call("/rest/v1/mods/" + vMod, { method: "DELETE", token })).ok, "version-limit mod deleted");

console.log(fails ? `\nFALLAS: ${fails}` : "\nTODO OK");
process.exit(fails ? 1 : 0);
