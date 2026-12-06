// node dev/workshop_test.js  (client of scripts/tools/workshop.js with a fake fetch; the UI is not tested)
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../scripts/tools/workshop.js"), "utf8");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const store = {}, calls = [];
let adminAnswer = true, anonOn = true;
const fakeFetch = async (url, o = {}) => {
  calls.push({ url, method: o.method || "GET", headers: o.headers || {}, body: o.body });
  const R = (j, status = 200) => ({ ok: status < 300, status, json: async () => j, text: async () => (j == null ? "" : typeof j === "string" ? j : JSON.stringify(j)) });
  if (url.includes("/auth/v1/signup")) return R(anonOn ? { access_token: "anon1", refresh_token: "r", expires_in: 3600, user: { id: "33333333-3333-3333-3333-333333333333", is_anonymous: true } } : { id: "x" });
  if (url.includes("/auth/v1/otp")) return R({});
  if (url.includes("/auth/v1/verify")) return R({ access_token: "tok1", refresh_token: "ref1", expires_in: 3600, user: { id: "11111111-1111-1111-1111-111111111111", email: "a@b.c" } });
  if (url.includes("grant_type=refresh_token")) return R({ access_token: "tok2", refresh_token: "ref2", expires_in: 3600, user: { id: "11111111-1111-1111-1111-111111111111", email: "a@b.c" } });
  if (url.includes("rpc/is_admin")) return R(adminAnswer);
  if (url.includes("/storage/v1/object/public/")) return R("console.log(1)");
  if (url.includes("/rest/v1/mod_reviews?select=id,rating,comment")) return R([{ id: "r1", rating: 4, comment: "ok", author_name: "Bo", hidden: false }]);
  if (url.includes("/rest/v1/mod_reviews?select=id,author_name")) return R([{ id: "r2", author_name: "Al", rating: 5, comment: "great", created_at: "2026-12-01", user_id: "u" }]);
  if (url.includes("/rest/v1/mods?select=id,name,summary")) return R([{ id: "x", name: "N", cur: { version: "1.0.0" } }]);
  if (url.includes("&id=in.(")) return R([{ id: "m1", name: "A", cur: { version: "1.2.0", changelog: "c" } }]);
  return R(null);
};
const ctx = { console, setTimeout, fetch: fakeFetch, Blob, crypto: require("crypto").webcrypto,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => (store[k] = String(v)), removeItem: (k) => delete store[k] } };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
const W = ctx.FL_WORKSHOP, api = W.api;
(async () => {
  ok(api.cmpVer("1.10.0", "1.9.9") > 0 && api.cmpVer("1.0", "1.0.0") === 0 && api.cmpVer("1.0.1", "1.1.0") < 0, "cmpVer");
  const U = "11111111-1111-1111-1111-111111111111", M = "22222222-2222-2222-2222-222222222222";
  ok(api.safePath(`${U}/${M}/1.0.0/mod.js`) && api.safePath(`${U}/${M}/icon.png`), "safePath ok");
  ok(!api.safePath("../../etc/passwd") && !api.safePath(`${U}/${M}/../x`) && !api.safePath("http://evil/x.png") && !api.safePath(null), "safePath rejects");
  ok(api.pubUrl("javascript:alert(1)") === null, "pubUrl rejects junk");
  ok(api.checkCode("") && api.checkCode("function (") && !api.checkCode("(()=>{})()"), "checkCode syntax (not executed)");
  ok(api.checkImage({ type: "image/gif", size: 10 }) && api.checkImage({ type: "image/png", size: 3e6 }) && !api.checkImage({ type: "image/png", size: 1000 }) && !api.checkImage(undefined), "checkImage");
  const g = await api.anon();
  ok(g.user.anon === true && g.user.id.startsWith("3333") && !calls.at(-1).headers.Authorization.includes("anon1") && JSON.parse(store["fl-ws-session"]).access_token === "anon1", "anonymous sign-in works without email");
  api.logout(); anonOn = false; let t0 = false; try { await api.anon(); } catch { t0 = true; } ok(t0 && !api.isIn(), "anon disabled on server -> clear error, no session"); anonOn = true;
  await api.sendCode("a@b.c");
  ok(JSON.parse(calls.at(-1).body).create_user === true && !calls.at(-1).headers.Authorization.includes("tok"), "otp request, anon");
  const s = await api.verify("a@b.c", " 123456 ");
  ok(JSON.parse(calls.at(-1).body).token === "123456" && s.user.id === U, "verify trims code, stores session");
  ok(JSON.parse(store["fl-ws-session"]).access_token === "tok1", "session persisted");
  await api.browse({ q: "a*b%,(", tag: "x}" });
  const bu = calls.at(-1).url;
  ok(bu.includes("mods_cur_fk") && bu.includes("current_version_id=not.is.null") && !/ilike\.[^&]*[%(,]/.test(decodeURIComponent(bu).replace(/\*/g, "")) , "browse query is safe and filters approved");
  ok(calls.at(-1).headers.Authorization === "Bearer tok1", "browse uses user token");
  ok((await api.isAdmin()) === true, "isAdmin true");
  adminAnswer = false; ok((await api.isAdmin()) === false, "isAdmin false");
  await api.upload(`${U}/${M}/1.0.0/mod.js`, new Blob(["x"]), "text/javascript");
  const up = calls.at(-1); ok(up.method === "POST" && up.headers["x-upsert"] === "false" && up.headers["Content-Type"] === "text/javascript", "upload never upserts");
  await api.addVersion({ mod_id: M, version: "1.0.0" });
  ok(JSON.parse(calls.at(-1).body).mod_id === M && !("status" in JSON.parse(calls.at(-1).body)), "addVersion body");
  await api.review("vid", false, "bad");
  ok(JSON.parse(calls.at(-1).body).status === "rejected" && JSON.parse(calls.at(-1).body).reject_reason === "bad", "reject");
  const cv = await api.currentVersions(["m1"]); ok(cv.m1.version === "1.2.0", "currentVersions");
  ok(Object.keys(await api.currentVersions([])).length === 0, "currentVersions empty makes no call");
  ok((await api.code(`${U}/${M}/1.0.0/mod.js`)) === "console.log(1)", "code download");
  let threw = false; try { await api.code("https://evil/x.js"); } catch { threw = true; } ok(threw, "code refuses foreign url");
  // ---------- ratings and comments
  api.logout(); ok((await api.myReview("22222222-2222-2222-2222-222222222222")) === null, "myReview without a session is null");
  await api.anon();
  const MID = "22222222-2222-2222-2222-222222222222";
  await api.browse({ sort: "rating" }); ok(decodeURIComponent(calls.at(-1).url).includes("order=rating_avg.desc,rating_count.desc") && calls.at(-1).url.includes("rating_avg,rating_count"), "browse sorts by rating and selects it");
  await api.browse({}); ok(calls.at(-1).url.includes("order=downloads.desc"), "browse default order is downloads");
  await api.browse({ sort: "x; drop table" }); ok(calls.at(-1).url.includes("order=downloads.desc"), "unknown sort falls back");
  const rv = await api.reviews(MID); ok(rv.length === 1 && calls.at(-1).url.includes("hidden=eq.false") && calls.at(-1).url.includes("mod_id=eq." + MID), "reviews list hides hidden ones");
  const mine = await api.myReview(MID); ok(mine && mine.rating === 4 && calls.at(-1).url.includes("user_id=eq.33333333"), "myReview filters by my user id");
  ok(api.checkReview({ rating: 0, comment: "", author_name: "Bob" }) && api.checkReview({ rating: 6, comment: "", author_name: "Bob" }) && api.checkReview({ rating: 3.5, comment: "", author_name: "Bob" }), "bad ratings rejected");
  ok(api.checkReview({ rating: 3, comment: "x".repeat(601), author_name: "Bob" }) && api.checkReview({ rating: 3, comment: "", author_name: "B" }) && !api.checkReview({ rating: 5, comment: "", author_name: "Bob" }), "comment length and name rules");
  await api.saveReview({ mod_id: MID, rating: 4.6, comment: "  " + "y".repeat(700) + "  ", author_name: "N".repeat(50) });
  const sv = calls.at(-1), sb = JSON.parse(sv.body);
  ok(sv.method === "POST" && sv.url.includes("on_conflict=mod_id,user_id") && sv.headers.Prefer.includes("merge-duplicates"), "saveReview upserts on (mod, user)");
  ok(sb.rating === 5 && sb.comment.length === 600 && sb.author_name.length === 32 && !("user_id" in sb) && !("hidden" in sb), "saveReview sanitizes and never sends user_id or hidden");
  await api.reportReview(MID, "rid", "spam"); const rb = JSON.parse(calls.at(-1).body); ok(rb.review_id === "rid" && rb.mod_id === MID && rb.reason === "spam", "reportReview body");
  await api.setReviewHidden("rid", true); ok(calls.at(-1).method === "PATCH" && JSON.parse(calls.at(-1).body).hidden === true, "admin can hide a review");
  await api.deleteReview("rid"); ok(calls.at(-1).method === "DELETE" && calls.at(-1).url.includes("id=eq.rid"), "deleteReview");
  ok(api.stars(4.2) === "★★★★☆" && api.stars(0) === "☆☆☆☆☆" && api.stars(9) === "★★★★★", "stars helper");
  // expired token refreshes
  const sess = JSON.parse(store["fl-ws-session"]); sess.expires_at = 1; store["fl-ws-session"] = JSON.stringify(sess);
  api.logout(); ok(!api.isIn() && !store["fl-ws-session"], "logout clears");
  // an on<key> property that returns false cancels the key: "e.key === Enter && ..." arrows blocked typing in the text boxes
  const src = require("fs").readFileSync(require("path").join(__dirname, "../../scripts/tools/workshop.js"), "utf8");
  ok(!/.onkey(down|up|press) = (w+) => [^{
]*&&/.test(src), "no key handler that returns false (it would cancel typing)");
  console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
