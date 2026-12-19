// node dev/workshop_test.js  (client of scripts/tools/workshop.js with a fake fetch for the Neon API; UI not tested)
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../scripts/tools/workshop.js"), "utf8");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const store = {}, calls = [];
let adminAnswer = true, anonOn = true;
const UUID = "22222222-2222-2222-2222-222222222222";
const fakeFetch = async (url, o = {}) => {
  calls.push({ url, method: o.method || "GET", headers: o.headers || {}, body: o.body });
  const R = (j, status = 200) => ({ ok: status < 300, status, json: async () => j, text: async () => (j == null ? "" : typeof j === "string" ? j : JSON.stringify(j)), arrayBuffer: async () => new TextEncoder().encode(j == null ? "" : typeof j === "string" ? j : JSON.stringify(j)).buffer });
  if (url.endsWith("/api/config")) return R({ storageBase: "https://storage.test/mod-files" });
  if (url.includes("/auth/v1/signup")) return R(anonOn ? { access_token: "anon1", refresh_token: "anon1", expires_in: 3600, user: { id: "33333333-3333-3333-3333-333333333333", is_anonymous: true } } : {});
  if (url.includes("grant_type=refresh_token")) return R({ access_token: "tok2", refresh_token: "tok2", expires_in: 3600, user: { id: "11111111-1111-1111-1111-111111111111" } });
  if (url.includes("rpc/claim_admin")) return R(JSON.parse(o.body).code === "right");
  if (url.includes("rpc/is_admin")) return R(adminAnswer);
  if (url.includes("rpc/bump_download")) return R(null);
  if (url.includes("/rest/v1/mods/current?ids=")) return R({ m1: { version: "1.2.0", changelog: "c", name: "A" } });
  if (url.includes("/rest/v1/mods?mine=1")) return R([{ id: UUID, name: "A", versions: [{ id: "v1", version: "1.2.0", status: "approved" }] }]);
  if (/\/rest\/v1\/mods\?/.test(url)) return R([{ id: "x", name: "N", cur: { version: "1.0.0" }, rating_avg: 4.5, rating_count: 2 }]);
  if (url.includes(`/rest/v1/mods/${UUID}/reviews/mine`)) return R({ id: "r1", rating: 4, comment: "ok", author_name: "Bo", hidden: false });
  if (url.includes(`/rest/v1/mods/${UUID}/reviews`)) {
    if ((o.method || "GET") === "POST") return R(null);
    return R([{ id: "r2", author_name: "Al", rating: 5, comment: "great", created_at: "2026-12-01", user_id: "u" }]);
  }
  if (url.includes("/rest/v1/mod_versions/pending")) return R([]);
  if (url.includes("/rest/v1/mod_reviews/")) return R(null);
  if (url.includes("/rest/v1/mod_versions/") || url.includes("/rest/v1/mods/")) return R(null);
  if (url.includes("/rest/v1/mod_versions") || url.includes("/rest/v1/mods") || url.includes("/rest/v1/reports")) return R(null);
  if (url.includes("/mod-files/") && (o.method || "GET") === "GET") return R("console.log(1)");
  if (url.includes("/storage/v1/object/")) return R(null);
  return R(null);
};
const ctx = { console, setTimeout, fetch: fakeFetch, Blob, TextDecoder, TextEncoder, URLSearchParams, crypto: require("crypto").webcrypto,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => (store[k] = String(v)), removeItem: (k) => delete store[k] } };
store["fl-ws-ai-own"] = JSON.stringify({ prov: "custom", url: "https://api.example.com/v1/chat/completions", key: "sk-test-123456789", model: "gpt-4o-mini" });
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
const W = ctx.FL_WORKSHOP, api = W.api;
(async () => {
  const ownRt = W.aiRoute("own:gpt-4o-mini");
  ok(ownRt.url === "https://api.example.com/v1/chat/completions" && ownRt.key === "sk-test-123456789" && ownRt.id === "gpt-4o-mini", "own API key and provider route");
  ok(W.aiRoute("l:deepseek-v4-flash:free").id === "deepseek-v4-flash:free", "literouter route keeps its prefix strip");
  ok(W.aiRoute("deepseek-v4.1-flash:free").url.startsWith("https://api.unorouter.com"), "built-in models still use unorouter");
  ok(api.cmpVer("1.10.0", "1.9.9") > 0 && api.cmpVer("1.0", "1.0.0") === 0 && api.cmpVer("1.0.1", "1.1.0") < 0, "cmpVer");
  const U = "11111111-1111-1111-1111-111111111111", M = UUID;
  ok(api.safePath(`${U}/${M}/1.0.0/mod.js`) && api.safePath(`${U}/${M}/icon.png`), "safePath ok");
  ok(!api.safePath("../../etc/passwd") && !api.safePath(`${U}/${M}/../x`) && !api.safePath("http://evil/x.png") && !api.safePath(null), "safePath rejects");
  ok(api.pubUrl("javascript:alert(1)") === null, "pubUrl rejects junk");
  ok(api.checkCode("") && api.checkCode("function (") && !api.checkCode("(()=>{})()"), "checkCode syntax (not executed)");
  ok(api.checkImage({ type: "image/webp", size: 10 }) === "" && api.checkImage({ type: "image/png", size: 500000 }) === "" && /under/.test(api.checkImage({ type: "image/png", size: 1200000 })) && /PNG/.test(api.checkImage({ type: "image/gif", size: 10 })) && api.checkImage(undefined) === "", "checkImage");

  const g = await api.anon();
  ok(g.user.anon === true && g.user.id.startsWith("3333") && !calls.at(-1).headers.Authorization && JSON.parse(store["fl-ws-session"]).access_token === "anon1", "anonymous sign-in works without email");
  api.logout(); anonOn = false; let t0 = false; try { await api.anon(); } catch { t0 = true; } ok(t0 && !api.isIn(), "anon disabled on server -> clear error, no session"); anonOn = true;

  // admin guest flow
  await api.anon();
  const sess = JSON.parse(store["fl-ws-session"]);
  sess.user.id = "11111111-1111-1111-1111-111111111111";
  store["fl-ws-session"] = JSON.stringify(sess);
  const s2 = await api.anon();
  ok(s2.user.id.startsWith("3333"), "new guest signup");

  await api.browse({ q: "a*b%,(", tag: "x}", sort: "rating", limit: 25 });
  const bu = calls.at(-1).url.split("?")[1];
  const sp = new URLSearchParams(bu);
  ok(sp.get("q") === "a*b%,(" && sp.get("tag") === "x}" && sp.get("sort") === "rating" && sp.get("limit") === "25", "browse query params encoded safely");
  ok(calls.at(-1).headers.Authorization === "Bearer anon1", "browse uses user token");
  await api.browse({});
  ok(!calls.at(-1).url.includes("sort=") && !calls.at(-1).url.includes("q=") && !calls.at(-1).url.includes("tag="), "browse defaults keep the URL clean");
  ok((await api.isAdmin()) === true, "isAdmin true");
  adminAnswer = false; ok((await api.isAdmin()) === false, "isAdmin false");

  await api.upload(`${U}/${M}/1.0.0/mod.js`, new Blob(["x"]), "text/javascript");
  const up = calls.at(-1); ok(up.method === "POST" && up.url.includes(`/storage/v1/object/mod-files/${U}/${M}/1.0.0/mod.js`) && up.headers["x-upsert"] === "false" && up.headers["Content-Type"] === "text/javascript", "upload never upserts");
  await api.createMod({ id: M, name: "A" }); const cm = JSON.parse(calls.at(-1).body);
  ok(calls.at(-1).url.endsWith("/rest/v1/mods") && calls.at(-1).method === "POST" && cm.id === M && !/status/.test(cm.id), "createMod body");
  await api.patchMod(M, { name: "B" }); ok(calls.at(-1).method === "PATCH" && calls.at(-1).url.includes(`/rest/v1/mods/${M}`) && JSON.parse(calls.at(-1).body).name === "B", "patchMod");
  await api.deleteMod(M); ok(calls.at(-1).method === "DELETE" && calls.at(-1).url.includes(`/rest/v1/mods/${M}`), "deleteMod");
  await api.addVersion({ mod_id: M, version: "1.0.0" });
  ok(JSON.parse(calls.at(-1).body).mod_id === M && !("status" in JSON.parse(calls.at(-1).body)), "addVersion body");
  await api.review("vid", false, "bad");
  ok(JSON.parse(calls.at(-1).body).status === "rejected" && JSON.parse(calls.at(-1).body).reject_reason === "bad", "reject");
  const cv = await api.currentVersions(["m1"]); ok(cv.m1.version === "1.2.0", "currentVersions");
  ok(Object.keys(await api.currentVersions([])).length === 0, "currentVersions empty makes no call");
  ok((await api.code(`${U}/${M}/1.0.0/mod.js`)) === "console.log(1)", "code download");
  let threw = false; try { await api.code("https://evil/x.js"); } catch { threw = true; } ok(threw, "code refuses foreign url");
  ok((await api.mine()).length === 1 && calls.at(-1).url.includes("/rest/v1/mods?mine=1"), "mine lists my mods with versions");
  await api.report(M, "bad mod"); ok(JSON.parse(calls.at(-1).body).mod_id === M && JSON.parse(calls.at(-1).body).reason === "bad mod", "report mod");
  await api.bump("m1"); ok(JSON.parse(calls.at(-1).body).p_id === "m1", "bump download");

  // ---------- ratings and comments
  api.logout(); ok((await api.myReview(M)) === null, "myReview without a session is null");
  await api.anon();
  const rv = await api.reviews(M); ok(rv.length === 1 && calls.at(-1).url.includes(`/rest/v1/mods/${M}/reviews`), "reviews list");
  const mine = await api.myReview(M); ok(mine && mine.rating === 4 && calls.at(-1).url.includes(`/reviews/mine`), "myReview");
  ok(api.checkReview({ rating: 0, comment: "", author_name: "Bob" }) && api.checkReview({ rating: 6, comment: "", author_name: "Bob" }) && api.checkReview({ rating: 3.5, comment: "", author_name: "Bob" }), "bad ratings rejected");
  ok(api.checkReview({ rating: 3, comment: "x".repeat(601), author_name: "Bob" }) && api.checkReview({ rating: 3, comment: "", author_name: "B" }) && !api.checkReview({ rating: 5, comment: "", author_name: "Bob" }), "comment length and name rules");
  await api.saveReview({ mod_id: M, rating: 4.6, comment: "  " + "y".repeat(700) + "  ", author_name: "N".repeat(50) });
  const sv = calls.at(-1), sb = JSON.parse(sv.body);
  ok(sv.method === "POST" && sv.url.includes(`/rest/v1/mods/${M}/reviews`), "saveReview posts to the mod's reviews");
  ok(sb.rating === 5 && sb.comment.length === 600 && sb.author_name.length === 32 && !("user_id" in sb) && !("hidden" in sb), "saveReview sanitizes and never sends user_id or hidden");
  await api.reportReview(M, "rid", "spam"); const rb = JSON.parse(calls.at(-1).body); ok(rb.review_id === "rid" && rb.mod_id === M && rb.reason === "spam", "reportReview body");
  await api.setReviewHidden("rid", true); ok(calls.at(-1).method === "PATCH" && JSON.parse(calls.at(-1).body).hidden === true && calls.at(-1).url.includes("/rest/v1/mod_reviews/rid"), "admin can hide a review");
  await api.deleteReview("rid"); ok(calls.at(-1).method === "DELETE" && calls.at(-1).url.includes("/rest/v1/mod_reviews/rid"), "deleteReview");
  ok(api.stars(4.2) === "★★★★☆" && api.stars(0) === "☆☆☆☆☆" && api.stars(9) === "★★★★★", "stars helper");

  // expired token refresh
  api.session().expires_at = 1;
  await api.isAdmin(); ok(calls.some((c) => c.url.includes("grant_type=refresh_token")), "expired token refreshes");
  api.logout(); ok(!api.isIn() && !store["fl-ws-session"], "logout clears");
  ok((await api.claimAdmin(" right ")) === true && (await api.claimAdmin("nope")) === false, "claimAdmin trims the key and the server decides");

  // no handler that returns false for a key event (that would cancel typing)
  ok(!/\.onkey(down|up|press) = \(\w+\) => [^{\n]*&&/.test(src), "no key handler that returns false");
  // old Supabase endpoints must be gone
  ok(!/supabase\.co|SB_KEY|apikey/.test(src), "client no longer points at Supabase");
  console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
