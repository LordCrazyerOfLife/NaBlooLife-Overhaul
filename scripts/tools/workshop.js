/* [tool] Community Workshop (workshop.js). Browse, install, upload and update player-made mods.
 * Backend: Supabase (REST + Storage + email-code login). Only the PUBLIC project URL and publishable key live here.
 * Moderation: every uploaded version is "pending" until an admin approves it (admins table, see WORKSHOP.md).
 * Installing reuses FL_MODS_USER (unsorted/mod-workshop.js): code is kept on the device in IndexedDB.
 * API: window.FL_WORKSHOP = { open, api (pure client, used by tests) }. */
(() => {
  "use strict";
  if (window.FL_WORKSHOP) return;

  // Small string decoder. It keeps public keys out of plain sight; it is not real secrecy.
  const _d=(a,s)=>{const n=a.length;let x=s>>>0;const r=()=>(x=(Math.imul(x,1664525)+1013904223)>>>0,x>>>8);const k=[];for(let i=0;i<n;i++)k.push(r()&255);const p=[];for(let i=0;i<n;i++)p.push(i);for(let i=n-1;i>0;i--){const j=r()%(i+1);const t=p[i];p[i]=p[j];p[j]=t;}let o="";for(let i=0;i<n;i++)o+=String.fromCharCode(((a[p[i]]-(i*7+13))&255)^k[i]);return o;};
  const SB_URL = "https://uibdpfoldunyndgjrnmr.supabase.co";
  const SB_KEY = _d([51,169,225,111,6,141,6,227,201,22,100,14,128,142,104,126,129,97,177,240,201,11,65,198,18,38,74,35,227,104,133,233,198,0,250,8,66,164,48,204,210,108,31,138,252,42], 2654435761);
  const BUCKET = "mod-files";
  const SES_KEY = "fl-ws-session";
  const MAX_CODE = 150 * 1024 * 1024; // size of the mod code itself (after unzipping)
  const MAX_UPLOAD = 50 * 1024 * 1024; // free-plan Supabase file limit: what is actually stored, so big mods are gzipped
  const GZ_FROM = 1024 * 1024; // mods over 1 MB are stored gzipped; smaller ones stay plain text
  const gzOn = () => typeof CompressionStream === "function" && typeof DecompressionStream === "function";
  async function pipeBytes(blob, stream) { return new Response(blob.stream().pipeThrough(stream)); }
  async function gzipText(text) { return (await pipeBytes(new Blob([text]), new CompressionStream("gzip"))).blob(); }
  // downloads are plain text (old mods) or gzip (starts with 1f 8b)
  async function bytesToText(buf) {
    const u = new Uint8Array(buf);
    if (u.length > 2 && u[0] === 0x1f && u[1] === 0x8b) {
      if (!gzOn()) throw new Error("This browser cannot unzip big mods. Update your browser.");
      return (await pipeBytes(new Blob([u]), new DecompressionStream("gzip"))).text();
    }
    return new TextDecoder().decode(u);
  }
  const MAX_IMG = 2 * 1024 * 1024;
  const IMG_OK = { "image/png": "png", "image/webp": "webp", "image/jpeg": "jpg" };
  const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  const PATH_RE = new RegExp(`^${UUID}/${UUID}/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)?$`, "i");
  const MENU_ROW = "wsRow";

  // ------------------------------------------------------------------ helpers
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const bytes = (n) =>
    n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " B";
  const lsGet = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const lsSet = (k, v) => {
    try {
      v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
    } catch {}
  };
  const uuid = () =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          return (c === "x" ? r : (r & 3) | 8).toString(16);
        });
  const safePath = (p) => (typeof p === "string" && PATH_RE.test(p) && !/(^|\/)\.+(\/|$)/.test(p) ? p : null);
  const pubUrl = (p) => (safePath(p) ? `${SB_URL}/storage/v1/object/public/${BUCKET}/${p}` : null);
  const cmpVer = (a, b) => {
    const pa = String(a).split(/[.\-]/), pb = String(b).split(/[.\-]/);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const x = parseInt(pa[i] || "0", 10) || 0, y = parseInt(pb[i] || "0", 10) || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  };

  // ------------------------------------------------------------------ API client (no DOM)
  let session = null;
  try {
    session = JSON.parse(lsGet(SES_KEY) || "null");
  } catch {}
  const saveSession = (s) => {
    session = s;
    lsSet(SES_KEY, s ? JSON.stringify(s) : null);
  };
  const fromAuth = (j) => ({
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
    user: { id: j.user && j.user.id, email: j.user && j.user.email, anon: !!(j.user && j.user.is_anonymous) },
  });
  async function token() {
    if (!session) return null;
    if (session.expires_at - 60 > Date.now() / 1000) return session.access_token;
    try {
      const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { apikey: SB_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token }),
      });
      if (!r.ok) throw new Error("refresh failed");
      saveSession(fromAuth(await r.json()));
      return session.access_token;
    } catch {
      saveSession(null);
      return null;
    }
  }
  async function req(path, { method = "GET", body, headers = {}, raw = false, auth = true } = {}) {
    const t = auth ? await token() : null;
    const h = { apikey: SB_KEY, Authorization: `Bearer ${t || SB_KEY}`, ...headers };
    if (body !== undefined && !raw) h["Content-Type"] = "application/json";
    const r = await fetch(SB_URL + path, { method, headers: h, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
    if (!r.ok) {
      let msg = "";
      try {
        const j = await r.json();
        msg = j.message || j.msg || j.error_description || j.error || "";
      } catch {}
      const e = new Error(msg || `Request failed (${r.status})`);
      e.status = r.status;
      throw e;
    }
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  }
  const enc = encodeURIComponent;

  const SORTS = { downloads: "downloads.desc", rating: "rating_avg.desc,rating_count.desc", newest: "created_at.desc" };
  const stars = (n) => { const k = Math.max(0, Math.min(5, Math.round(Number(n) || 0))); return "★".repeat(k) + "☆".repeat(5 - k); };
  const api = {
    session: () => session,
    isIn: () => !!session,
    // guest account: no email, no code. Real session, so the same rules apply. Lost if the browser data is cleared.
    async anon() {
      const j = await req("/auth/v1/signup", { method: "POST", body: { data: {} }, auth: false });
      if (!j || !j.access_token) throw new Error("Guest accounts are turned off on the server.");
      saveSession(fromAuth(j));
      return session;
    },
    sendCode: (email) => req("/auth/v1/otp", { method: "POST", body: { email, create_user: true }, auth: false }),
    async verify(email, code) {
      const j = await req("/auth/v1/verify", { method: "POST", body: { type: "email", email, token: String(code).trim() }, auth: false });
      saveSession(fromAuth(j));
      return session;
    },
    logout: () => saveSession(null),
    async isAdmin() {
      if (!session) return false;
      try {
        return (await req("/rest/v1/rpc/is_admin", { method: "POST", body: {} })) === true;
      } catch {
        return false;
      }
    },
    async browse({ q = "", tag = "", limit = 40, sort = "downloads" } = {}) {
      const build = (rated) => {
        let p = `/rest/v1/mods?select=id,name,summary,tags,icon_path,downloads,author_name,${rated ? "rating_avg,rating_count," : ""}cur:mod_versions!mods_cur_fk(id,version)` +
          `&current_version_id=not.is.null&hidden=eq.false&order=${rated ? SORTS[sort] || SORTS.downloads : sort === "newest" ? SORTS.newest : SORTS.downloads}&limit=${limit}`;
        if (q) p += `&name=ilike.${enc("*" + q.replace(/[*%,()]/g, " ") + "*")}`;
        if (tag) p += `&tags=cs.${enc("{" + tag.replace(/[{},"]/g, "") + "}")}`;
        return p;
      };
      try {
        return await req(build(true));
      } catch (e) {
        // the ratings SQL (WORKSHOP-reviews.sql) was not run yet: list the mods without stars instead of failing
        if (/rating_(avg|count)/.test(String((e && e.message) || e))) return req(build(false));
        throw e;
      }
    },
    // the admin key is checked on the server (WORKSHOP-admin.sql): the game never contains it
    async claimAdmin(code) {
      return (await req("/rest/v1/rpc/claim_admin", { method: "POST", body: { code: String(code || "").trim() } })) === true;
    },
    async detail(id) {
      const r = await req(
        `/rest/v1/mods?select=*,cur:mod_versions!mods_cur_fk(id,version,changelog,code_path,size_bytes)&id=eq.${enc(id)}&limit=1`,
      );
      return r && r[0];
    },
    async code(codePath) {
      const u = pubUrl(codePath);
      if (!u) throw new Error("Invalid file path");
      const r = await fetch(u);
      if (!r.ok) throw new Error(`Could not download the mod (${r.status})`);
      return bytesToText(await r.arrayBuffer());
    },
    bump: (id) => req("/rest/v1/rpc/bump_download", { method: "POST", body: { p_id: id } }).catch(() => {}),
    async currentVersions(ids) {
      if (!ids.length) return {};
      const rows = await req(`/rest/v1/mods?select=id,name,cur:mod_versions!mods_cur_fk(version,changelog)&id=in.(${ids.map(enc).join(",")})`);
      const out = {};
      (rows || []).forEach((m) => m.cur && (out[m.id] = { version: m.cur.version, changelog: m.cur.changelog, name: m.name }));
      return out;
    },
    mine: () =>
      req(`/rest/v1/mods?select=*,versions:mod_versions!mod_versions_mod_id_fkey(id,version,status,reject_reason,created_at)&author_id=eq.${enc(session.user.id)}&order=created_at.desc`),
    async upload(path, blob, type) {
      return req(`/storage/v1/object/${BUCKET}/${path}`, { method: "POST", body: blob, raw: true, headers: { "Content-Type": type, "x-upsert": "false" } });
    },
    createMod: (row) => req("/rest/v1/mods", { method: "POST", body: row, headers: { Prefer: "return=minimal" } }),
    patchMod: (id, row) => req(`/rest/v1/mods?id=eq.${enc(id)}`, { method: "PATCH", body: row, headers: { Prefer: "return=minimal" } }),
    deleteMod: (id) => req(`/rest/v1/mods?id=eq.${enc(id)}`, { method: "DELETE" }),
    addVersion: (row) => req("/rest/v1/mod_versions", { method: "POST", body: row, headers: { Prefer: "return=minimal" } }),
    deleteVersion: (id) => req(`/rest/v1/mod_versions?id=eq.${enc(id)}`, { method: "DELETE" }),
    report: (modId, reason) => req("/rest/v1/reports", { method: "POST", body: { mod_id: modId, reason: String(reason).slice(0, 500) }, headers: { Prefer: "return=minimal" } }),
    pending: () =>
      req(`/rest/v1/mod_versions?select=id,version,changelog,code_path,size_bytes,created_at,mod:mods!mod_versions_mod_id_fkey(id,name,summary,author_name)&status=eq.pending&order=created_at.asc&limit=50`),
    review: (id, ok, reason) =>
      req(`/rest/v1/mod_versions?id=eq.${enc(id)}`, { method: "PATCH", body: ok ? { status: "approved", reject_reason: null } : { status: "rejected", reject_reason: String(reason || "Rejected").slice(0, 300) }, headers: { Prefer: "return=minimal" } }),
    reports: () => req(`/rest/v1/reports?select=id,reason,created_at,review_id,review:mod_reviews(id,author_name,comment,hidden),mod:mods(id,name,author_name,hidden)&order=created_at.desc&limit=50`),
    // ---- ratings and comments (WORKSHOP-reviews.sql)
    reviews: (modId, limit = 20) => req(`/rest/v1/mod_reviews?select=id,author_name,rating,comment,created_at,user_id&mod_id=eq.${enc(modId)}&hidden=eq.false&order=created_at.desc&limit=${limit}`),
    async myReview(modId) {
      if (!session) return null;
      const r = await req(`/rest/v1/mod_reviews?select=id,rating,comment,author_name,hidden&mod_id=eq.${enc(modId)}&user_id=eq.${enc(session.user.id)}&limit=1`);
      return (r && r[0]) || null;
    },
    checkReview({ rating, comment, author_name } = {}) {
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return "Pick 1 to 5 stars.";
      if (String(comment || "").length > 600) return "Keep the comment under 600 characters.";
      if (String(author_name || "").trim().length < 2) return "Type the name to show next to your review.";
      return "";
    },
    saveReview({ mod_id, rating, comment, author_name }) {
      return req("/rest/v1/mod_reviews?on_conflict=mod_id,user_id", { method: "POST", body: { mod_id, rating: Math.round(rating), comment: String(comment || "").trim().slice(0, 600), author_name: String(author_name).trim().slice(0, 32) }, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
    },
    deleteReview: (id) => req(`/rest/v1/mod_reviews?id=eq.${enc(id)}`, { method: "DELETE" }),
    reportReview: (modId, reviewId, reason) => req("/rest/v1/reports", { method: "POST", body: { mod_id: modId, review_id: reviewId, reason: String(reason).slice(0, 500) }, headers: { Prefer: "return=minimal" } }),
    setReviewHidden: (id, hidden) => req(`/rest/v1/mod_reviews?id=eq.${enc(id)}`, { method: "PATCH", body: { hidden: !!hidden }, headers: { Prefer: "return=minimal" } }),
    stars,
    setHidden: (id, hidden) => patchHidden(id, hidden),
    // validate a mod before it is uploaded: syntax only, the code is NOT run
    checkCode(text) {
      if (!text || !text.trim()) return "The file is empty.";
      if (text.length > MAX_CODE) return `The file is bigger than ${bytes(MAX_CODE)}.`;
      try {
        new Function(text);
      } catch (e) {
        return "The code has a syntax error: " + e.message;
      }
      return "";
    },
    checkImage(file) {
      if (!file) return "";
      if (!IMG_OK[file.type]) return "Images must be PNG, WebP or JPG.";
      if (file.size > MAX_IMG) return `Each image must be under ${bytes(MAX_IMG)}.`;
      return "";
    },
    cmpVer,
    safePath,
    pubUrl,
  };
  const patchHidden = (id, hidden) => api.patchMod(id, { hidden: !!hidden });

  // ------------------------------------------------------------------ UI (reuses the game's #screen / sList)
  const note = (t, m) => (typeof notice === "function" ? notice(t, m, null, true) : console.warn("[workshop]", t, m));
  // error visible en pantalla (toast rojo arriba), además del aviso normal
  const showErr = (m) => {
    try {
      const msg = String(m || "Something went wrong. Try again.");
      let t = document.getElementById("wsToast");
      if (!t) {
        t = document.createElement("div");
        t.id = "wsToast";
        t.setAttribute("role", "alert");
        t.style.cssText = "position:fixed;left:12px;right:12px;top:64px;z-index:2147483000;padding:12px 14px;border-radius:10px;background:#c0392b;border-bottom:3px solid #8e2a20;color:#fff;font-weight:800;font-size:14px;line-height:1.35;box-shadow:0 6px 20px rgba(0,0,0,.45);overflow-wrap:anywhere";
        t.onclick = () => t.remove();
        document.body.appendChild(t);
      }
      t.textContent = msg;
      clearTimeout(showErr.t);
      showErr.t = setTimeout(() => t.remove(), 9000);
    } catch {}
  };
  const sfx = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const ICON = "ui/gear.png";
  let css = false;
  function addCss() {
    if (css) return;
    css = true;
    const st = document.createElement("style");
    st.textContent = [
      // theme tokens: light (default), .phone.dark and .phone.gold, same palette as the game's rows/sec bars
      "#sList{--ws-card:#fff;--ws-line:#c9ced6;--ws-text:#1f2a37;--ws-muted:#5d6672;--ws-head:var(--link,#075493);--ws-bar:#7a7d82;--ws-in:#f4f6f9;--ws-in-line:#a9b1bc;--ws-sec:#e6e9ee;--ws-sec-t:#1f2a37;--ws-sec-line:#c3c9d2;--ws-pri:#1a7ed6;--ws-pri-d:#1466b0;--ws-red:#d63a1f;--ws-red-d:#a82a13;--ws-red-t:#c0321a;--ws-star:#d99500;--ws-focus:rgba(26,126,214,.35);--ws-chip:#e8ebef}",
      ".phone.dark #sList{--ws-card:#232529;--ws-line:#3b3f46;--ws-text:#e4e6e9;--ws-muted:#a3a8b0;--ws-head:#27c3d1;--ws-bar:#4c5057;--ws-in:#1a1b1e;--ws-in-line:#555a62;--ws-sec:#3b3e44;--ws-sec-t:#e4e6e9;--ws-sec-line:#4c5057;--ws-red-t:#ff7a5c;--ws-star:#ffc21a;--ws-focus:rgba(39,195,209,.4);--ws-chip:#2f3237}",
      ".phone.gold #sList{--ws-card:#fffdf5;--ws-line:#d9c38a;--ws-text:#5b4320;--ws-muted:#7d6235;--ws-head:#8a5a12;--ws-bar:#b7914a;--ws-in:#fbf6e6;--ws-in-line:#d6a842;--ws-sec:#f4ead0;--ws-sec-t:#6b4a1a;--ws-sec-line:#d9c38a;--ws-pri:#9c6b12;--ws-pri-d:#7a520c;--ws-red-t:#b3301a;--ws-star:#c8860a;--ws-focus:rgba(214,168,66,.5);--ws-chip:#f4ead0}",
      ".ws-wrap,.ws-box{max-width:620px;margin:0 auto;padding:14px 14px 28px;color:var(--ws-text);font-size:14px;line-height:1.4}.ws-box{padding-bottom:12px}",
      ".ws-card{background:var(--ws-card);border:1px solid var(--ws-line);border-radius:14px;padding:0 14px 4px;margin-bottom:12px;overflow:hidden;color:var(--ws-text)}",
      ".ws-card h5{margin:0 -14px 12px;padding:0 14px;background:var(--ws-bar);color:#fff;font-weight:800;font-size:13px;height:24px;line-height:24px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".ws-f{margin-bottom:14px;min-width:0}.ws-lbl{display:block;margin-bottom:6px;font-weight:800;font-size:14px;color:var(--ws-head)}",
      ".ws-in{display:block;width:100%;padding:11px 12px;border:1px solid var(--ws-in-line);border-radius:10px;background:var(--ws-in);color:var(--ws-text);font:inherit;font-size:16px;outline:none;transition:border-color .15s,box-shadow .15s;user-select:text;-webkit-user-select:text}",
      ".ws-in:focus{border-color:var(--ws-head);box-shadow:0 0 0 3px var(--ws-focus)}.ws-in::placeholder{color:var(--ws-muted);opacity:.75}",
      "textarea.ws-in{min-height:96px;resize:vertical}",
      ".ws-hint{display:block;margin-top:6px;font-size:12.5px;line-height:1.4;color:var(--ws-muted)}.ws-muted{color:var(--ws-muted);font-size:13px;font-weight:600}",
      ".ws-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px}@media(max-width:420px){.ws-2{grid-template-columns:minmax(0,1fr)}}",
      // file picker: own flex row (no inherited label rule), wraps instead of overlapping
      ".ws-file{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 12px;border:1.5px dashed var(--ws-in-line);border-radius:12px;background:var(--ws-in);cursor:pointer;min-width:0}",
      ".ws-file:hover{border-color:var(--ws-head)}.ws-file:focus-within{border-color:var(--ws-head);box-shadow:0 0 0 3px var(--ws-focus)}",
      ".ws-file input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}",
      ".ws-fbtn{flex:none;display:inline-block;padding:8px 14px;border-radius:8px;background:var(--ws-pri);border-bottom:3px solid var(--ws-pri-d);color:#fff;font-weight:800;font-size:13px;line-height:1.2;white-space:nowrap}",
      ".ws-fname{flex:1 1 140px;min-width:0;font-size:13px;line-height:1.35;color:var(--ws-muted);overflow-wrap:anywhere}",
      ".ws-prev{display:flex;gap:8px;flex-wrap:wrap}.ws-prev:not(:empty){margin-top:10px}.ws-prev img{width:68px;height:68px;object-fit:cover;border-radius:10px;border:1px solid var(--ws-line)}",
      // buttons, same shape as .jm-apply
      ".ws-btn{display:block;width:100%;margin-top:10px;padding:0 14px;min-height:44px;border:0;border-bottom:3px solid var(--ws-pri-d);border-radius:8px;background:var(--ws-pri);color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer;transition:filter .15s}",
      ".ws-btn:hover{filter:brightness(1.08)}.ws-btn:active{filter:brightness(.62);transform:translateY(1px)}.ws-btn:focus-visible,.ws-copy:focus-visible,.ws-sort button:focus-visible,.ws-stars button:focus-visible,.ws-link:focus-visible{outline:3px solid var(--ws-focus);outline-offset:2px}",
      ".ws-btn.sec{background:var(--ws-sec);border:1px solid var(--ws-sec-line);border-bottom-width:3px;color:var(--ws-sec-t)}.ws-btn.sec.dng{color:var(--ws-red-t)}",
      ".ws-btn.red{background:var(--ws-red);border-bottom-color:var(--ws-red-d)}.ws-btn.blue{background:var(--ws-pri);border-bottom-color:var(--ws-pri-d)}",
      ".ws-btn:disabled,.ws-btn:disabled:hover{opacity:1;filter:brightness(.85);transform:none;cursor:progress}",
      ".ws-hero{display:flex;gap:14px;align-items:center;min-width:0}.ws-hero>div{min-width:0}",
      ".ws-hero img,.ws-hero i{width:88px;height:88px;border-radius:20px;object-fit:cover;flex:none;background:var(--ws-chip);border:1px solid var(--ws-line)}",
      ".ws-hero h2{margin:0;font-weight:900;font-size:22px;line-height:1.15;color:var(--ws-head);overflow-wrap:anywhere}.ws-by{margin-top:5px;color:var(--ws-muted);font-size:13.5px;font-weight:600}",
      ".ws-stats{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 6px}",
      ".ws-stat{padding:5px 10px;border-radius:99px;background:var(--ws-chip);border:1px solid var(--ws-line);color:var(--ws-text);font-weight:700;font-size:12px}",
      ".ws-tag{display:inline-block;margin:2px 5px 2px 0;padding:3px 9px;border-radius:99px;border:1px solid var(--ws-in-line);color:var(--ws-muted);font-size:12px;font-weight:700}",
      ".ws-shots{display:flex;gap:10px;overflow-x:auto;padding:4px 0 10px;scroll-snap-type:x mandatory}.ws-shots img{height:190px;max-width:85%;object-fit:cover;border-radius:12px;flex:none;scroll-snap-align:start;border:1px solid var(--ws-line)}",
      ".ws-desc{white-space:pre-wrap;font-size:14px;line-height:1.5;margin:0 0 12px;color:var(--ws-text);overflow-wrap:anywhere}",
      ".ws-big{font-weight:900;font-size:19px;color:var(--ws-head);margin-bottom:12px;overflow-wrap:anywhere}",
      // status pills: white text on dark-enough backgrounds in every theme
      ".ws-pill{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:99px;font-weight:800;font-size:11px;line-height:1.5;color:#fff;background:#b45309;vertical-align:1px;white-space:nowrap}.ws-pill.ok{background:#1e7d32}.ws-pill.no{background:#c62828}.ws-pill.up{background:#1565c0}",
      ".ws-ver{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:9px 0;border-top:1px solid var(--ws-line);font-weight:700}.ws-ver:first-of-type{border-top:0}.ws-ver .ws-pill{margin-left:4px}.ws-ver .ws-hint{flex-basis:100%;margin-top:2px}",
      ".ws-code{display:block;width:100%;height:240px;font:11px/1.4 ui-monospace,Consolas,monospace;padding:10px;border:1px solid var(--ws-in-line);border-radius:10px;background:var(--ws-in);color:var(--ws-text);user-select:text;-webkit-user-select:text}",
      ".ws-sort{display:flex;gap:6px;margin:8px 0 0}.ws-sort button{flex:1;min-width:0;padding:8px 6px;border:1px solid var(--ws-in-line);border-radius:8px;background:var(--ws-card);color:var(--ws-text);font:inherit;font-weight:800;font-size:12.5px;cursor:pointer}",
      ".ws-sort button.on{background:var(--ws-pri);border-color:var(--ws-pri-d);color:#fff}",
      ".ws-star{color:var(--ws-star);letter-spacing:1px}.ws-avg{font-weight:800;font-size:16px;color:var(--ws-text)}",
      ".ws-stars{display:flex;gap:6px;margin:2px 0 10px}.ws-stars button{flex:1;min-width:0;padding:8px 0;border:1px solid var(--ws-in-line);border-radius:8px;background:var(--ws-in);color:var(--ws-muted);font:22px/1 system-ui,sans-serif;cursor:pointer}",
      ".ws-stars button.on{color:var(--ws-star);border-color:var(--ws-star);background:rgba(245,179,1,.16)}",
      ".ws-rev{padding:10px 0;border-top:1px solid var(--ws-line)}.ws-rev:first-of-type{border-top:0}.ws-rev b{font-weight:800;font-size:14px;color:var(--ws-head)}.ws-rev small{color:var(--ws-muted);font-size:12px;margin-left:6px}",
      ".ws-rev p{margin:6px 0 0;font-size:14px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ws-text)}.ws-rev button{background:none;border:0;color:var(--ws-muted);font:inherit;font-size:12px;text-decoration:underline;cursor:pointer;padding:4px 0}",
      ".ws-link{display:block;margin:14px auto 0;padding:6px 10px;background:none;border:0;color:var(--ws-red-t);font:inherit;font-weight:700;font-size:13px;text-decoration:underline;cursor:pointer}",
      // copyable ids
      ".ws-id{display:flex;align-items:stretch;gap:8px;min-width:0}",
      ".ws-sel{flex:1;min-width:0;padding:9px 10px;border-radius:8px;background:var(--ws-in);border:1px solid var(--ws-in-line);color:var(--ws-text);font:12.5px/1.35 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;cursor:text}",
      ".ws-copy{flex:none;padding:0 12px;min-height:38px;border:1px solid var(--ws-sec-line);border-bottom-width:3px;border-radius:8px;background:var(--ws-sec);color:var(--ws-sec-t);font:inherit;font-weight:800;font-size:13px;cursor:pointer;white-space:nowrap}.ws-copy:active{filter:brightness(.8)}",
      ".ws-tools{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}.ws-tools .ws-copy{flex:1 1 auto}",
      // native rows with two lines of subtitle
      ".row.ws-row{height:auto;min-height:76px;padding-top:10px;padding-bottom:10px}.row.ws-row .t span{display:block;font-size:13.5px;line-height:1.35;overflow-wrap:anywhere}.row.ws-row .t span .ws-pill{margin-left:2px}",
    ].join("");
    document.head.append(st);
  }
  function show(title, html, onBack, wire) {
    addCss();
    sfx("choice");
    (sTitle.textContent = title), (sSub.style.display = "none");
    (sBack.innerHTML = back()), (sBack.onclick = onBack || (() => (typeof openMainMenu === "function" ? openMainMenu() : screen.classList.remove("open"))));
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
    wire && wire();
    sList.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = (e) => (e.stopPropagation(), copyBtn(b, b.dataset.copy))));
  }
  async function copyText(t) {
    try {
      await navigator.clipboard.writeText(t);
      return true;
    } catch {}
    const ta = document.createElement("textarea");
    ta.value = t;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;user-select:text;-webkit-user-select:text";
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    ta.remove();
    return ok;
  }
  async function copyBtn(btn, text) {
    const old = btn.dataset.lbl || (btn.dataset.lbl = btn.textContent);
    const ok = await copyText(String(text || ""));
    if (!ok) return note("Could not copy", "Select the text and copy it by hand.");
    sfx("choice");
    btn.textContent = "Copied!";
    clearTimeout(btn._t);
    btn._t = setTimeout(() => (btn.textContent = old), 1500);
  }
  const idBox = (label, value, btn = "Copy") =>
    `<div class="ws-f"><span class="ws-lbl">${label}</span><div class="ws-id"><code class="ws-sel">${esc(value)}</code><button type="button" class="ws-copy" data-copy="${esc(value)}">${btn}</button></div></div>`;
  const row = (attr, icon, title, sub, extra = "") =>
    `<div class="row ws-row" ${attr}><img src="${esc(icon || ICON)}" style="object-fit:contain"><div class="t"><b>${esc(title)}</b><span>${sub}</span></div>${extra}${chev()}</div>`;
  const onAll = (sel, fn) => sList.querySelectorAll(sel).forEach((el) => (el.onclick = () => (sfx("choice"), fn(el))));
  const busy = async (btn, label, fn) => {
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = label;
    try {
      return await fn();
    } catch (e) {
      const m = e && e.message ? e.message : "Something went wrong. Try again.";
      showErr(m);
      note("Workshop", m);
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  };
  const tagsOf = (m) => (m.tags || []).map((t) => `<span class="ws-tag">${esc(t)}</span>`).join("");

  // ---- installed workshop mods + updates
  const installed = () => (window.FL_MODS_USER ? FL_MODS_USER.list().filter((m) => m.wsId) : []);
  let updates = {}; // wsId -> { version, changelog, name }
  async function checkUpdates() {
    const list = installed();
    if (!list.length) return (updates = {});
    try {
      const cur = await api.currentVersions(list.map((m) => m.wsId));
      updates = {};
      list.forEach((m) => cur[m.wsId] && cmpVer(cur[m.wsId].version, m.wsVersion || "0") > 0 && (updates[m.wsId] = cur[m.wsId]));
    } catch {}
    return updates;
  }
  async function install(mod, ver, btn) {
    if (!window.FL_MODS_USER) throw new Error("The mod system is not loaded. Reload the game and try again.");
    const code = await Promise.race([api.code(ver.code_path), new Promise((_, no) => setTimeout(() => no(new Error("Could not download the mod (timed out). Check your connection.")), 300000))]);
    const err = api.checkCode(code);
    if (err) throw new Error(err);
    const old = installed().find((m) => m.wsId === mod.id);
    const wasOn = old ? old.enabled !== false : true;
    // add() puts the code in IndexedDB and returns null if the device cannot store it
    const id = await FL_MODS_USER.add({
      name: mod.name,
      code,
      size: code.length,
      enabled: wasOn,
      wsId: mod.id,
      wsVersion: ver.version,
      wsAuthor: mod.author_name,
      wsIcon: safePath(mod.icon_path) ? mod.icon_path : null,
    });
    if (!id) throw new Error("The mod could not be saved on this device. Free some space and try again.");
    if (old) FL_MODS_USER.remove(old.id);
    api.bump(mod.id);
    delete updates[mod.id];
    note(old ? "Mod updated" : "Mod installed", `${mod.name} ${ver.version} is installed.${old ? " Reload the game so the new version replaces the old one." : wasOn ? " It loads now and starts by itself next time." : ""}`);
    if (!old && wasOn && FL_MODS_USER.inject) FL_MODS_USER.inject({ id, name: mod.name, code });
  }
  function confirmInstall(mod, ver, btn) {
    const go = () => busy(btn, "Installing...", () => install(mod, ver, btn).then(() => openDetail(mod.id)));
    if (typeof jCard !== "function") return go();
    jCard({
      tag: "Careful",
      iconSrc: "emoji/26a0-fe0f.png",
      title: "Community mod",
      lead: `<b>${esc(mod.name)}</b> was made by <b>${esc(mod.author_name)}</b>. It runs with full access to the game and your saves. Only install mods from people you trust.`,
      choices: [["Install", go], ["Cancel", () => {}, "gray"]],
    });
  }

  // ---- screens
  async function openHome() {
    const adm = session ? await api.isAdmin() : false;
    const n = Object.keys(updates).length;
    show(
      "WORKSHOP",
      '<div class="mm-foot" style="padding:8px 14px;text-align:left">Mods made by players. Every mod is checked before it goes public.</div>' +
        '<div class="sec">Community</div>' +
        row('data-w="browse"', "serial/magnifier.png", "Browse mods", "Find and install mods") +
        row('data-w="inst"', "emoji/1f4e6.png", "Installed", n ? `${n} update${n > 1 ? "s" : ""} available` : "Your Workshop mods") +
        '<div class="sec">Make your own</div>' +
        // AI chat ("Make a mod") disabled: row hidden. openMakeMod() still exists; re-add the row to turn it back on.
        row('data-w="aimods"', "emoji/1f4e6.png", "My AI mods", `${aiMods().length} made with the AI · turn them on or off`) +
        row('data-w="up"', "emoji/1f4e6.png", "Upload a mod", "Share a mod with everyone") +
        row('data-w="mine"', "emoji/1f4cb.png", "My mods", "Edit, update or delete yours") +
        (adm ? '<div class="sec">Admin</div>' + row('data-w="admin"', "emoji/1f6e1-fe0f.png", "Review queue", "Approve or reject uploads") + row('data-w="reports"', "emoji/26a0-fe0f.png", "Reports", "Mods players reported") : "") +
        '<div class="sec">Credits</div>' +
        '<div class="mm-foot" style="padding:8px 14px;text-align:left">FlyingRaptorz made thi,s goat‼</div>' +
        '<div class="sec">Account</div>' +
        row('data-w="acct"', "emoji/1f464.png", session ? (session.user.anon ? "Guest" : "Signed in") : "Account", "Guest account · admin key"),
      null,
      () =>
        onAll("[data-w]", (el) => ({ browse: () => openBrowse(), inst: openInstalled, ai: () => openMakeMod(), aimods: () => openAiMods(), up: () => requireLogin(() => openUpload()), mine: () => requireLogin(openMine), admin: openAdmin, reports: openReports, acct: openAccount })[el.dataset.w]()),
    );
  }

  let browseQ = "", browseSort = "downloads";
  async function openBrowse(q = browseQ, sort = browseSort) {
    browseQ = q;
    browseSort = sort;
    show("BROWSE MODS", '<div class="mm-foot" style="padding:14px">Loading...</div>', openHome);
    let list;
    try {
      list = await api.browse({ q, sort });
    } catch (e) {
      return show("BROWSE MODS", `<div class="mm-foot" style="padding:14px">Could not reach the Workshop.<br>${esc(e.message)}</div>`, openHome);
    }
    show(
      "BROWSE MODS",
      `<div class="ws-box"><input class="ws-in" id="wsQ" placeholder="Search mods" value="${esc(q)}"><div class="ws-sort">${[["downloads", "Popular"], ["rating", "Top rated"], ["newest", "Newest"]].map(([k, l]) => `<button type="button" data-sort="${k}" class="${sort === k ? "on" : ""}">${l}</button>`).join("")}</div></div>` +
        (list.length ? "" : '<div class="mm-foot" style="padding:14px">No mods found.</div>') +
        list
          .map((m) => row(`data-m="${esc(m.id)}"`, pubUrl(m.icon_path) || ICON, m.name, `${esc(m.summary)}<br>${m.rating_count ? `<span class="ws-star">${stars(m.rating_avg)}</span> ${Number(m.rating_avg).toFixed(1)} (${m.rating_count})` : "No ratings yet"} · by ${esc(m.author_name)} · ${m.downloads} downloads · v${esc(m.cur && m.cur.version)}`))
          .join(""),
      openHome,
      () => {
        const inp = document.getElementById("wsQ");
        inp.onkeydown = (e) => {
          if (e.key === "Enter") openBrowse(inp.value.trim());
        };
        sList.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => (sfx("choice"), openBrowse(browseQ, b.dataset.sort))));
        onAll("[data-m]", (el) => openDetail(el.dataset.m));
      },
    );
  }

  async function openDetail(id) {
    show("MOD", '<div class="mm-foot" style="padding:14px">Loading...</div>', () => openBrowse());
    let m;
    try {
      m = await api.detail(id);
    } catch (e) {
      showErr(e.message);
      return note("Workshop", e.message);
    }
    if (!m || !m.cur) return show("MOD", '<div class="mm-foot" style="padding:14px">This mod is not available.</div>', () => openBrowse());
    const mine = installed().find((x) => x.wsId === m.id);
    const upd = mine && cmpVer(m.cur.version, mine.wsVersion || "0") > 0;
    const shots = (m.shots || []).map(pubUrl).filter(Boolean);
    show(
      m.name.toUpperCase().slice(0, 24),
      `<div class="ws-wrap"><div class="ws-hero">${pubUrl(m.icon_path) ? `<img src="${esc(pubUrl(m.icon_path))}" alt="">` : "<i></i>"}<div><h2>${esc(m.name)}</h2><div class="ws-by">by ${esc(m.author_name)}</div>${m.rating_count ? `<div class="ws-by"><span class="ws-star">${stars(m.rating_avg)}</span> ${Number(m.rating_avg).toFixed(1)} (${m.rating_count})</div>` : ""}</div></div>` +
        `<div class="ws-stats"><span class="ws-stat">v${esc(m.cur.version)}</span><span class="ws-stat">${m.downloads} downloads</span><span class="ws-stat">${bytes(m.cur.size_bytes || 0)}</span></div>` +
        (m.tags && m.tags.length ? `<div style="margin-bottom:4px">${tagsOf(m)}</div>` : "") +
        `<button class="ws-btn" id="wsInst">${mine ? (upd ? `Update to v${esc(m.cur.version)}` : `Installed (v${esc(mine.wsVersion)}) · reinstall`) : "Install"}</button>` +
        (mine ? `<button class="ws-btn sec dng" id="wsUninst">Uninstall</button>` : "") +
        (shots.length ? `<div class="ws-shots" style="margin-top:12px">${shots.map((u) => `<img src="${esc(u)}" loading="lazy" alt="">`).join("")}</div>` : "") +
        `<div class="ws-card" style="margin-top:12px"><h5>About</h5><div class="ws-desc">${esc(m.description || m.summary)}</div></div>` +
        (m.cur.changelog ? `<div class="ws-card"><h5>What's new in v${esc(m.cur.version)}</h5><div class="ws-desc">${esc(m.cur.changelog)}</div></div>` : "") +
        `<div class="ws-card"><h5>Ratings and comments</h5><div id="wsRevBody" class="ws-hint" style="margin:0 0 12px">Loading...</div></div>` +
        `<button class="ws-link" id="wsRep">Report this mod</button></div>`,
      () => openBrowse(),
      () => {
        document.getElementById("wsInst").onclick = (e) => confirmInstall(m, m.cur, e.currentTarget);
        const un = document.getElementById("wsUninst");
        un && (un.onclick = () => {
          if (!un.dataset.sure) return (un.dataset.sure = 1), (un.textContent = "Tap again to uninstall");
          FL_MODS_USER.remove(mine.id);
          note("Uninstalled", `${m.name} was removed. Reload the game to stop it completely.`);
          openDetail(m.id);
        });
        loadReviews(m, !!mine);
        document.getElementById("wsRep").onclick = () =>
          requireLogin(() => {
            const r = prompt("What is wrong with this mod?");
            r && r.trim() && api.report(m.id, r.trim()).then(() => note("Reported", "Thanks. An admin will look at it."), (e) => note("Workshop", e.message));
          });
      },
    );
  }

  // ---- ratings and comments on the detail page
  const ensureSession = async () => { if (!session) await api.anon(); };
  async function loadReviews(m, isInstalled) {
    const box = document.getElementById("wsRevBody");
    if (!box) return;
    let list = [], mine = null;
    try {
      [list, mine] = await Promise.all([api.reviews(m.id), api.myReview(m.id)]);
    } catch (e) {
      box.textContent = "Could not load the reviews.";
      return;
    }
    const avg = Number(m.rating_avg) || 0, cnt = m.rating_count || 0;
    let pick = mine ? mine.rating : 0;
    const me = session && session.user && session.user.id;
    const date = (t) => { try { return new Date(t).toLocaleDateString(); } catch { return ""; } };
    const form = isInstalled || mine
      ? `<div class="ws-f" style="margin-top:12px"><label class="ws-lbl">${mine ? "Your review" : "Rate this mod"}</label><div class="ws-stars" id="wsStars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-st="${n}" class="${n <= pick ? "on" : ""}">\u2605</button>`).join("")}</div>` +
        `<input class="ws-in" id="wsRvName" maxlength="32" placeholder="Name shown with your review" value="${esc((mine && mine.author_name) || lsGet("fl-ws-author") || "")}" style="margin-bottom:8px">` +
        `<textarea class="ws-in" id="wsRvText" maxlength="600" placeholder="Say what you think (optional)">${esc((mine && mine.comment) || "")}</textarea>` +
        `<button class="ws-btn" id="wsRvSave" style="margin-top:8px">${mine ? "Update my review" : "Post review"}</button>` +
        (mine ? `<button class="ws-btn sec" id="wsRvDel">Delete my review</button>` : "") + `</div>`
      : `<div class="ws-hint" style="margin:10px 0">Install this mod to rate it.</div>`;
    box.className = "";
    box.style.margin = "0";
    box.innerHTML =
      `<div class="ws-avg"><span class="ws-star">${stars(avg)}</span> ${cnt ? avg.toFixed(1) : "-"} <span class="ws-muted">(${cnt} rating${cnt === 1 ? "" : "s"})</span></div>` + form +
      `<div style="margin:10px 0 8px">${list.length ? list.map((r) => `<div class="ws-rev"><b>${esc(r.author_name)}${r.user_id === me ? " (you)" : ""}</b><small>${esc(date(r.created_at))}</small><div class="ws-star">${stars(r.rating)}</div>${r.comment ? `<p>${esc(r.comment)}</p>` : ""}${r.user_id === me ? "" : `<button type="button" data-rep="${esc(r.id)}">Report</button>`}</div>`).join("") : '<div class="ws-hint">No comments yet.</div>'}</div>`;
    box.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { pick = +b.dataset.st; box.querySelectorAll("[data-st]").forEach((x) => x.classList.toggle("on", +x.dataset.st <= pick)); }));
    const save = document.getElementById("wsRvSave");
    save && (save.onclick = (e) => busy(e.currentTarget, "Saving...", async () => {
      const row = { mod_id: m.id, rating: pick, comment: val("wsRvText"), author_name: val("wsRvName") };
      const bad = api.checkReview(row);
      if (bad) throw new Error(bad);
      await ensureSession();
      await api.saveReview(row);
      lsSet("fl-ws-author", row.author_name.trim());
      note("Thanks", "Your review was saved.");
      openDetail(m.id);
    }));
    const del = document.getElementById("wsRvDel");
    del && mine && (del.onclick = (e) => busy(e.currentTarget, "Deleting...", async () => { await api.deleteReview(mine.id); openDetail(m.id); }));
    box.querySelectorAll("[data-rep]").forEach((b) => (b.onclick = () => {
      const why = prompt("What is wrong with this comment?");
      why && why.trim() && ensureSession().then(() => api.reportReview(m.id, b.dataset.rep, why.trim())).then(() => note("Reported", "Thanks. An admin will look at it."), (e) => note("Workshop", e.message));
    }));
  }

  async function openInstalled() {
    show("INSTALLED", '<div class="mm-foot" style="padding:14px">Checking for updates...</div>', openHome);
    await checkUpdates();
    const list = installed();
    show(
      "INSTALLED",
      list.length
        ? list
            .map((m) => row(`data-i="${esc(m.wsId)}"`, pubUrl(m.wsIcon) || ICON, m.name, `v${esc(m.wsVersion)} by ${esc(m.wsAuthor || "?")}${updates[m.wsId] ? ` <span class="ws-pill up">v${esc(updates[m.wsId].version)} available</span>` : ""}`))
            .join("")
        : '<div class="mm-foot" style="padding:14px">You have not installed any Workshop mods yet.</div>',
      openHome,
      () => onAll("[data-i]", (el) => openDetail(el.dataset.i)),
    );
  }

  // ---- mods made with "Make a mod": turn on / off / remove
  const aiMods = () => (window.FL_MODS_USER ? FL_MODS_USER.list().filter((m) => m.ai || /^AI mod /.test(m.name || "")) : []);
  function openAiMods() {
    const list = aiMods();
    show(
      "MY AI MODS",
      '<div class="mm-foot" style="padding:8px 14px;text-align:left">Mods you installed from Make a mod. Tap one to turn it on or off, or to remove it.</div>' +
        (list.length
          ? list.map((m) => row(`data-am="${esc(m.id)}"`, "emoji/2728.png", m.name, `${m.enabled === false ? '<span class="ws-pill">Off</span>' : '<span class="ws-pill ok">On</span>'} ${bytes(m.size || (m.code || "").length)}`)).join("")
          : '<div class="mm-foot" style="padding:14px">Nothing here yet. Ask the AI for a mod in Make a mod and press Install this mod.</div>'),
      openHome,
      () => onAll("[data-am]", (el) => openAiMod(el.dataset.am)),
    );
  }
  function openAiMod(id) {
    const m = aiMods().find((x) => x.id === id);
    if (!m) return openAiMods();
    const on = m.enabled !== false;
    show(
      m.name.toUpperCase().slice(0, 24),
      `<div class="ws-wrap"><div class="ws-card"><h5>${esc(m.name)}</h5><div class="ws-desc">${on ? "On: it loads every time the game starts." : "Off: it will not load."} ${bytes(m.size || (m.code || "").length)}</div>` +
        `<button class="ws-btn${on ? " sec" : ""}" id="wsAmTog" style="margin-top:10px">${on ? "Turn off" : "Turn on"}</button>` +
        (typeof m.code === "string" && m.code ? `<button class="ws-btn sec" id="wsAmCopy">Copy code</button>` : "") +
        `<button class="ws-btn sec dng" id="wsAmDel">Remove</button></div></div>`,
      openAiMods,
      () => {
        document.getElementById("wsAmTog").onclick = () => {
          FL_MODS_USER.setOn(m.id, !on);
          if (!on && typeof m.code === "string" && m.code && FL_MODS_USER.inject) FL_MODS_USER.inject({ id: m.id, name: m.name, code: m.code });
          note(on ? "Turned off" : "Turned on", on ? "It will not load next time. Reload the game to stop it completely." : "It is running now and will load every time the game starts.");
          openAiMod(m.id);
        };
        const cp = document.getElementById("wsAmCopy");
        cp && (cp.onclick = () => copyBtn(cp, m.code));
        const del = document.getElementById("wsAmDel");
        del.onclick = () => {
          if (!del.dataset.sure) return (del.dataset.sure = 1), (del.textContent = "Tap again to remove for good");
          FL_MODS_USER.remove(m.id);
          note("Removed", "The mod was deleted. Reload the game to stop it completely.");
          openAiMods();
        };
      },
    );
  }

  // ---- account
  async function requireLogin(next) {
    if (session) return next();
    try {
      await api.anon(); // no sign up: a guest account is created silently
    } catch (e) {
      return note("Workshop", e.message);
    }
    next();
  }
  function openAccount(next) {
    // everything is anonymous: a guest account is created silently, there is no email or password
    if (!session) return api.anon().then(() => openAccount(next), (e) => note("Workshop", e.message));
    show(
      "ACCOUNT",
      `<div class="ws-wrap"><div class="ws-card"><h5>Guest account</h5>` +
        `<div class="ws-desc">No email, no password. Your mods are tied to this browser: if you clear the site data you lose the power to edit them, so keep a copy of your files.</div>` +
        idBox("User ID", session.user.id, "Copy ID") + `</div>` +
        `<div class="ws-card"><h5>Admin key</h5>` +
        fld("Key", `<input class="ws-in" id="wsKey" type="password" autocomplete="off" placeholder="Enter the admin key">`, "If you are a moderator, this account becomes an admin.") +
        `<button class="ws-btn blue" id="wsKeyGo" style="margin-top:0">Unlock admin</button></div>` +
        `<button class="ws-btn sec dng" id="wsOut">Forget this guest account</button></div>`,
      openHome,
      () => {
        document.getElementById("wsOut").onclick = () => (api.logout(), openHome());
        document.getElementById("wsKeyGo").onclick = (e) =>
          busy(e.currentTarget, "Checking...", async () => {
            const ok = await api.claimAdmin(document.getElementById("wsKey").value);
            if (!ok) throw new Error("Wrong key.");
            note("Admin unlocked", "This account is an admin now. The Review queue and Reports are in the Workshop menu.");
            openHome();
          });
      },
    );
  }

  // ---- upload / new version / edit
  const readText = (f) => new Promise((res, rej) => ((r) => ((r.onload = () => res(String(r.result || ""))), (r.onerror = rej), r.readAsText(f)))(new FileReader()));
  const IMG_ACCEPT = "image/png,image/webp,image/jpeg";
  const fld = (label, inner, hint) => `<div class="ws-f"><label class="ws-lbl">${label}</label>${inner}${hint ? `<span class="ws-hint">${hint}</span>` : ""}</div>`;
  const pick = (id, accept, multi, btn, hint) =>
    `<label class="ws-file"><input id="${id}" type="file" accept="${accept}"${multi ? " multiple" : ""}><span class="ws-fbtn">${btn}</span><span class="ws-fname" data-for="${id}" data-d="${esc(hint)}">${esc(hint)}</span></label><div class="ws-prev" data-prev="${id}"></div>`;
  function wirePickers() {
    sList.querySelectorAll(".ws-file input").forEach((inp) => {
      inp.onchange = () => {
        const fs = [...inp.files], nm = sList.querySelector(`[data-for="${inp.id}"]`), pv = sList.querySelector(`[data-prev="${inp.id}"]`);
        nm.textContent = fs.length ? (fs.length > 1 ? `${fs.length} files selected` : `${fs[0].name} · ${bytes(fs[0].size)}`) : nm.dataset.d;
        pv.innerHTML = "";
        fs.slice(0, 4).forEach((f) => {
          if (!/^image\//.test(f.type)) return;
          const im = document.createElement("img");
          im.src = URL.createObjectURL(f);
          pv.append(im);
        });
      };
    });
  }
  const val = (id) => (document.getElementById(id) || {}).value || "";
  const files = (id) => [...(((document.getElementById(id) || {}).files) || [])];
  const parseTags = (s) => [...new Set(s.split(",").map((t) => t.trim().toLowerCase().slice(0, 20)).filter(Boolean))].slice(0, 6);

  function openUpload(existing, prefill) {
    // existing = a row from api.mine() -> upload a NEW VERSION of that mod
    const isNew = !existing;
    show(
      isNew ? "UPLOAD A MOD" : "NEW VERSION",
      `<div class="ws-wrap">` +
        (prefill ? `<div class="mm-foot" style="padding:6px 2px 10px;text-align:left">Using the mod from your Make a mod chat (${bytes(prefill.code.length)}). Leave "Mod file" empty.</div>` : "") +
        (isNew
          ? `<div class="ws-card"><h5>About your mod</h5>` +
            fld("Name", `<input class="ws-in" id="wsName" maxlength="60" value="${esc(prefill ? prefill.name : "")}" placeholder="e.g. Pirate Life">`) +
            fld("Short description", `<input class="ws-in" id="wsSum" maxlength="140" placeholder="One line that sells it">`, "Max 140 characters") +
            fld("Full description", `<textarea class="ws-in" id="wsDesc" maxlength="4000" placeholder="What does it add? How do you use it?"></textarea>`) +
            `<div class="ws-2">` + fld("Tags", `<input class="ws-in" id="wsTags" placeholder="career, cars, fun">`, "Comma separated") +
            fld("Author name", `<input class="ws-in" id="wsAuth" maxlength="32" value="${esc(lsGet("fl-ws-author") || "")}" placeholder="Shown on the mod">`) + `</div></div>` +
            `<div class="ws-card"><h5>How it looks</h5>` +
            fld("Icon", pick("wsIcon", IMG_ACCEPT, false, "Choose icon", "PNG, WebP or JPG · max 2 MB")) +
            fld("Screenshots", pick("wsShots", IMG_ACCEPT, true, "Choose images", "Up to 4 images · max 2 MB each")) + `</div>`
          : `<div class="ws-card"><h5>New version of</h5><div class="ws-big">${esc(existing.name)}</div></div>`) +
        `<div class="ws-card"><h5>The mod</h5><div class="ws-2">` + fld("Version", `<input class="ws-in" id="wsVer" value="${isNew ? "1.0.0" : ""}" placeholder="1.0.1" maxlength="20">`) + `<div></div></div>` +
        fld("What changed", `<textarea class="ws-in" id="wsLog" maxlength="1000" placeholder="Optional"></textarea>`) +
        fld("Mod file", pick("wsFile", ".js,text/javascript,application/javascript", false, "Choose .js", `Your mod's .js file · max ${bytes(MAX_CODE)} (big files are zipped automatically, the zipped size must fit ${bytes(MAX_UPLOAD)})`), "It goes to review first. Nobody can install it until it is approved.") + `</div>` +
        `<button class="ws-btn" id="wsSubmit">Submit for review</button><button class="ws-btn sec" id="wsCancel">Cancel</button></div>`,
      isNew ? (prefill ? () => openMakeMod() : openHome) : openMine,
      () => {
        wirePickers();
        document.getElementById("wsCancel").onclick = () => (isNew ? (prefill ? openMakeMod() : openHome()) : openMine());
        document.getElementById("wsSubmit").onclick = (e) =>
          busy(e.currentTarget, "Uploading...", async () => {
            const ver = val("wsVer").trim();
            if (!/^[0-9A-Za-z][0-9A-Za-z.\-]{0,19}$/.test(ver)) throw new Error("Version looks like 1.0.0.");
            if (!isNew && (existing.versions || []).some((v) => v.version === ver)) throw new Error("That version number already exists. Use a new one.");
            const [jsFile] = files("wsFile");
            if (!jsFile && !prefill) throw new Error("Choose the .js file of your mod.");
            const code = jsFile ? await readText(jsFile) : prefill.code;
            const cerr = api.checkCode(code);
            if (cerr) throw new Error(cerr);
            const uid = session.user.id;
            let modId, meta = null;
            if (isNew) {
              const name = val("wsName").trim(), sum = val("wsSum").trim(), author = val("wsAuth").trim();
              if (name.length < 3) throw new Error("Give the mod a name (3+ letters).");
              if (!sum) throw new Error("Write a short description.");
              if (author.length < 2) throw new Error("Type the name to show as the author.");
              const icon = files("wsIcon")[0], shots = files("wsShots").slice(0, 4);
              for (const f of [icon, ...shots]) { const ie = api.checkImage(f); if (ie) throw new Error(ie); }
              lsSet("fl-ws-author", author);
              modId = uuid();
              meta = { name, summary: sum, description: val("wsDesc").trim(), tags: parseTags(val("wsTags")), author_name: author, icon, shots };
            } else modId = existing.id;
            const codePath = `${uid}/${modId}/${ver}/mod.js`;
            if (isNew) {
              const iconPath = meta.icon ? `${uid}/${modId}/icon.${IMG_OK[meta.icon.type]}` : null;
              const shotPaths = meta.shots.map((f, i) => `${uid}/${modId}/shot${i + 1}.${IMG_OK[f.type]}`);
              if (iconPath) await api.upload(iconPath, meta.icon, meta.icon.type);
              for (let i = 0; i < meta.shots.length; i++) await api.upload(shotPaths[i], meta.shots[i], meta.shots[i].type);
              await api.createMod({ id: modId, author_id: uid, author_name: meta.author_name, name: meta.name, summary: meta.summary, description: meta.description, tags: meta.tags, icon_path: iconPath, shots: shotPaths });
            }
            let body = new Blob([code], { type: "text/javascript" });
            if (code.length > GZ_FROM && gzOn()) body = new Blob([await gzipText(code)], { type: "text/javascript" });
            if (body.size > MAX_UPLOAD) throw new Error(`Even compressed the mod is ${bytes(body.size)}. The upload limit is ${bytes(MAX_UPLOAD)}.`);
            await api.upload(codePath, body, "text/javascript");
            await api.addVersion({ mod_id: modId, version: ver, changelog: val("wsLog").trim(), code_path: codePath, size_bytes: code.length, status: "pending" });
            note("Sent for review", "Your mod is in the queue. When it is approved it shows up in Browse.");
            openMine();
          });
      },
    );
  }

  const STATUS = { pending: ["In review", ""], approved: ["Live", "ok"], rejected: ["Rejected", "no"] };
  async function openMine() {
    show("MY MODS", '<div class="mm-foot" style="padding:14px">Loading...</div>', openHome);
    let list;
    try {
      list = await api.mine();
    } catch (e) {
      return note("Workshop", e.message);
    }
    show(
      "MY MODS",
      list.length
        ? list
            .map((m) => {
              const vs = (m.versions || []).slice().sort((a, b) => cmpVer(b.version, a.version));
              const top = vs[0];
              return row(`data-my="${esc(m.id)}"`, pubUrl(m.icon_path) || ICON, m.name, `${m.current_version_id ? "Live" : "Not live yet"}${m.hidden ? " (hidden by admin)" : ""} · ${m.downloads} downloads${top ? `<br>Latest: v${esc(top.version)} <span class="ws-pill ${STATUS[top.status][1]}">${STATUS[top.status][0]}</span>${top.status === "rejected" && top.reject_reason ? `<br>Reason: ${esc(top.reject_reason)}` : ""}` : ""}`);
            })
            .join("")
        : '<div class="mm-foot" style="padding:14px">You have not uploaded anything yet.</div>',
      openHome,
      () => onAll("[data-my]", (el) => openMyMod(list.find((x) => x.id === el.dataset.my))),
    );
  }
  function openMyMod(m) {
    show(
      m.name.toUpperCase().slice(0, 24),
      `<div class="ws-wrap"><div class="ws-card"><h5>Manage</h5><button class="ws-btn" id="wsNew" style="margin-top:0">Upload a new version</button><button class="ws-btn sec" id="wsEdit">Edit name, description, tags</button>` +
        `<button class="ws-btn sec" id="wsView" style="margin-bottom:14px">View public page</button></div>` +
        `<div class="ws-card"><h5>Versions</h5>${(m.versions || []).slice().sort((a, b) => cmpVer(b.version, a.version)).map((v) => `<div class="ws-ver">v${esc(v.version)} <span class="ws-pill ${STATUS[v.status][1]}">${STATUS[v.status][0]}</span>${v.status === "rejected" && v.reject_reason ? `<span class="ws-hint">Reason: ${esc(v.reject_reason)}</span>` : ""}</div>`).join("") || '<div class="ws-hint" style="margin:0 0 12px">No versions yet.</div>'}<div style="height:8px"></div></div>` +
        `<div class="ws-card"><h5>Mod ID</h5>${idBox("Share this if an admin asks for it", m.id)}</div>` +
        `<button class="ws-btn red" id="wsDel">Delete this mod</button></div>`,
      openMine,
      () => {
        document.getElementById("wsNew").onclick = () => openUpload(m);
        document.getElementById("wsEdit").onclick = () => openEdit(m);
        document.getElementById("wsView").onclick = () => (m.current_version_id ? openDetail(m.id) : note("Not live", "It will have a public page once a version is approved."));
        document.getElementById("wsDel").onclick = () => {
          if (!confirm("Delete this mod for everyone? This cannot be undone.")) return;
          api.deleteMod(m.id).then(openMine, (e) => note("Workshop", e.message));
        };
      },
    );
  }
  function openEdit(m) {
    show(
      "EDIT MOD",
      `<div class="ws-wrap"><div class="ws-card"><h5>Details</h5>` +
        fld("Name", `<input class="ws-in" id="wsName" maxlength="60" value="${esc(m.name)}">`) +
        fld("Short description", `<input class="ws-in" id="wsSum" maxlength="140" value="${esc(m.summary)}">`) +
        fld("Full description", `<textarea class="ws-in" id="wsDesc" maxlength="4000">${esc(m.description)}</textarea>`) +
        fld("Tags", `<input class="ws-in" id="wsTags" value="${esc((m.tags || []).join(", "))}">`, "Text changes go live right away. To change the code, upload a new version.") +
        `</div><button class="ws-btn" id="wsSave">Save</button></div>`,
      () => openMyMod(m),
      () =>
        (document.getElementById("wsSave").onclick = (e) =>
          busy(e.currentTarget, "Saving...", async () => {
            const name = val("wsName").trim(), summary = val("wsSum").trim();
            if (name.length < 3 || !summary) throw new Error("Name and short description are required.");
            await api.patchMod(m.id, { name, summary, description: val("wsDesc").trim(), tags: parseTags(val("wsTags")) });
            openMine();
          })),
    );
  }

  // ---- admin
  async function openAdmin() {
    show("REVIEW QUEUE", '<div class="mm-foot" style="padding:14px">Loading...</div>', openHome);
    let list;
    try {
      list = await api.pending();
    } catch (e) {
      return note("Workshop", e.message);
    }
    show(
      "REVIEW QUEUE",
      list.length ? list.map((v) => row(`data-v="${esc(v.id)}"`, ICON, `${v.mod.name} v${v.version}`, `by ${esc(v.mod.author_name)} · ${bytes(v.size_bytes)}<br>${esc(v.mod.summary)}`)).join("") : '<div class="mm-foot" style="padding:14px">Nothing waiting.</div>',
      openHome,
      () => onAll("[data-v]", (el) => openReview(list.find((x) => x.id === el.dataset.v))),
    );
  }
  async function openReview(v) {
    show("REVIEW", '<div class="mm-foot" style="padding:14px">Downloading the code...</div>', openAdmin);
    let code = "";
    try {
      code = await api.code(v.code_path);
    } catch (e) {
      code = "// could not download: " + e.message;
    }
    show(
      "REVIEW",
      `<div class="ws-wrap"><div class="ws-card"><h5>Upload</h5><div class="ws-big" style="margin-bottom:4px">${esc(v.mod.name)} v${esc(v.version)}</div>` +
        `<div class="ws-muted" style="margin-bottom:12px">by ${esc(v.mod.author_name)} · ${bytes(v.size_bytes)} · ${esc(api.checkCode(code) || "syntax OK")}</div>` +
        (v.changelog ? `<span class="ws-lbl">What changed</span><div class="ws-desc">${esc(v.changelog)}</div>` : "") +
        idBox("Mod ID", v.mod.id) + idBox("Version ID", v.id) + `</div>` +
        `<div class="ws-card"><h5>Code (first 60,000 characters)</h5><textarea class="ws-code" readonly>${esc(code.slice(0, 60000))}</textarea>` +
        `<div class="ws-tools"><button type="button" class="ws-copy" id="wsCopyCode">Copy code</button><button type="button" class="ws-copy" data-copy="${esc(v.code_path)}">Copy file path</button></div>` +
        `<span class="ws-hint" style="margin-bottom:12px">Look for fetch(), localStorage, document.cookie, eval, external URLs and anything that touches the account.</span></div>` +
        `<button class="ws-btn" id="wsOk">Approve</button><button class="ws-btn red" id="wsNo">Reject</button></div>`,
      openAdmin,
      () => {
        document.getElementById("wsCopyCode").onclick = (e) => copyBtn(e.currentTarget, code);
        document.getElementById("wsOk").onclick = (e) => busy(e.currentTarget, "Approving...", () => api.review(v.id, true).then(openAdmin));
        document.getElementById("wsNo").onclick = (e) => {
          const r = prompt("Reason (the author will see it):");
          if (r === null) return;
          busy(e.currentTarget, "Rejecting...", () => api.review(v.id, false, r).then(openAdmin));
        };
      },
    );
  }
  async function openReports() {
    show("REPORTS", '<div class="mm-foot" style="padding:14px">Loading...</div>', openHome);
    let list;
    try {
      list = await api.reports();
    } catch (e) {
      return note("Workshop", e.message);
    }
    show(
      "REPORTS",
      list.length ? list.map((r) => r.review ? row(`data-rv="${esc(r.review.id)}" data-h="${r.review.hidden ? 1 : 0}"`, ICON, `Comment by ${r.review.author_name}${r.mod ? " on " + r.mod.name : ""}`, `${esc(r.reason)}<br>"${esc(String(r.review.comment).slice(0, 120))}"<br>${r.review.hidden ? "Hidden - tap to show again" : "Tap to hide this comment"}`) : row(`data-r="${esc(r.mod && r.mod.id)}" data-h="${r.mod && r.mod.hidden ? 1 : 0}"`, ICON, (r.mod && r.mod.name) || "(deleted)", `${esc(r.reason)}<br>${r.mod && r.mod.hidden ? "Hidden - tap to show again" : "Tap to hide this mod"}`)).join("") : '<div class="mm-foot" style="padding:14px">No reports.</div>',
      openHome,
      () => {
        onAll("[data-r]", (el) => el.dataset.r && api.setHidden(el.dataset.r, el.dataset.h !== "1").then(openReports, (e) => note("Workshop", e.message)));
        onAll("[data-rv]", (el) => api.setReviewHidden(el.dataset.rv, el.dataset.h !== "1").then(openReports, (e) => note("Workshop", e.message)));
      },
    );
  }

  // ------------------------------------------------------------------ Make a mod (AI chat via UnoRouter)
  // NOTE: these keys ship inside the game (scrambled, not secret). Limit them to free models on the router side.
  const AI_URL = "https://api.unorouter.com/v1/chat/completions";
  const AI_KEY = _d([75,33,180,161,192,113,232,186,130,227,53,170,86,151,132,242,225,240,9,99,51,85,113,24,212,13,33,189,229,242,224,73,133,13,116,74,113,5,151,39,247,218,14,55,239,108,147,223,37,199,223], 2654435761);
  const AI_URL_L = "https://api.literouter.com/v1/chat/completions";
  const AI_IMG_L = "https://image.literouter.com";
  const AI_KEY_L = _d([159,56,107,84,9,100,222,226,88,4,54,7,184,191,28,28,209,63,74,113,114,111,0,90,207,110,138,41,191,129,252,165,53,34,246,0,19,7,77,35,40,23,83,168,36,165,226,172,241,75,207,184,240,238,26,176,56,196,91,122,24,126,199,114], 2246822507);
  const AI_MODELS_U = ["deepseek-v4.1-flash:free", "gemini-3.6-flash:free", "gemini-3.5-flash-lite:free", "gemini-3.1-flash-lite:free", "glm-4.5-flash:free", "gpt-6:free", "gemma-4-31b:free", "gemma-4-26b:free", "gemma-4-26b-a4b-it-chimerax:free", "gemma-4-26b-a4b-it-darksoul:free", "gemma-4-26b-a4b-it-luminous:free", "gemma-4-26b-a4b-it-meromero:free", "gemma-4-26b-a4b-it-moonlight:free", "xing4.0-29b-a4b:free", "allam-2-7b:free"];
  // "l:" = LiteRouter models (same names can exist on both routers)
  const AI_MODELS_L = ["l:deepseek-flash-cheap:free","l:deepseek-flash:free","l:deepseek-v3.1:free","l:deepseek-v3.2:free","l:deepseek-v4-flash-0731-cheap:free","l:deepseek-v4-flash-0731:free","l:deepseek-v4-flash-cheap:free","l:deepseek-v4-flash:free","l:deepseek-v4.1-flash-1017:free","l:deepseek-v4.1-flash-cheap:free","l:deepseek-v4.1-flash:free","l:glm-5.1-cheap:free","l:glm-5.2-cheap:free","l:glm-5.3-flash-cheap:free","l:glm-5.3-flash:free","l:hy4-flash:free","l:kimi-k2.6-cheap:free","l:kimi-k2.7-code-cheap:free","l:llama-3.3-70b-instruct:free","l:magistral-small:free","l:minimax-m2.5:free","l:minimax-m2.7:free","l:minimax-m2:free","l:minimax-m3.1-flash:free","l:ministral-3-14b-instruct:free","l:ministral-3-8b-instruct:free","l:ministral-3b-2512:free","l:mistral-large-3:free","l:muse-spark-1.2-contributor:free","l:mythomax-l2-13b:free","l:openai-gpt-oss-20b:free","l:openai-gpt-oss-safeguard-20b:free","l:qwen3-32b:free","l:qwen3-coder-30b-a3b-instruct:free","l:qwen3-coder-next:free","l:qwen3-next-80b-a3b-instruct:free"];
  // Your own key and provider: any OpenAI-compatible endpoint. Saved on this device only (localStorage).
  const AI_OWN_STORE = "fl-ws-ai-own";
  const AI_PROVIDERS = [
    { id: "openai", name: "OpenAI", url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
    { id: "openrouter", name: "OpenRouter", url: "https://openrouter.ai/api/v1/chat/completions", model: "openai/gpt-4o-mini" },
    { id: "groq", name: "Groq", url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.3-70b-versatile" },
    { id: "deepseek", name: "DeepSeek", url: "https://api.deepseek.com/chat/completions", model: "deepseek-chat" },
    { id: "mistral", name: "Mistral", url: "https://api.mistral.ai/v1/chat/completions", model: "mistral-small-latest" },
    { id: "together", name: "Together AI", url: "https://api.together.xyz/v1/chat/completions", model: "meta-llama/Llama-3.3-70B-Instruct-Turbo" },
    { id: "custom", name: "Custom (OpenAI-compatible)", url: "", model: "" },
  ];
  const aiOwnLoad = () => {
    try {
      const o = JSON.parse(lsGet(AI_OWN_STORE) || "null");
      return o && o.key && /^https?:\/\//.test(o.url || "") && o.model ? o : null;
    } catch {
      return null;
    }
  };
  let aiOwn = aiOwnLoad();
  const aiAllModels = () => [...AI_MODELS_U, ...AI_MODELS_L, ...(aiOwn ? ["own:" + aiOwn.model] : [])];
  const aiRoute = (m) =>
    m.startsWith("own:") && aiOwn
      ? { url: aiOwn.url, key: aiOwn.key, id: m.slice(4) }
      : m.startsWith("l:")
        ? { url: AI_URL_L, key: AI_KEY_L, id: m.slice(2) }
        : { url: AI_URL, key: AI_KEY, id: m };
  const AI_SYS = "You write mods for NaBlooLife, a browser life-simulation game (a BitLife-style clone). A mod is ONE plain JavaScript file wrapped in an IIFE: (() => { 'use strict'; ... })(). It runs after the game loaded, in the page scope, so the game's globals are plain variables.\n\nREAL GLOBALS (verified): state = the current life. state.age (number), state.birthYear, state.money (BANK balance), state.cash (cash in hand), state.dead, state.job, state.country, state.stats = {Happiness, Health, Smarts, Looks} (each 0-100, capitalised keys), state.family (array of {dead, rel 0-100}), state.cars (array of {cond 0-100}). Always clamp stats to 0-100 and use Number(x)||0 before doing math.\n\nFunctions: say(text) adds one line to the life log. renderStats() redraws the bars and money (call it after changing state). notice(title, text, onClose, true) shows a popup. jCard({tag, title, lead, rows:[[label,value]], choices:[[label, fn]], close:fn}) shows a card with buttons. play('choice') plays a click sound. MOD_SWITCH.menuRow(id, order, title, text, onClick) adds a row to the Main Menu. Wrap your calls: if (typeof say === 'function') say('...').\n\nYEARLY EFFECTS (the pattern the game's own mods use): document.getElementById('ageBtn').addEventListener('click', () => setTimeout(yearly, 120)); inside yearly() check state && !state.dead, change state, call say(...) and renderStats(). Retry with setTimeout(hook, 200) until the button exists.\n\nWRAPPING a game function: const prev = openActivities; openActivities = function () { const r = prev.apply(this, arguments); /* add your UI after */ return r; }; Only wrap functions you are sure exist: guard with typeof prev === 'function'. Useful ones: openActivities, openMainMenu, renderStats, notice, jCard.\n\nRULES: only use names listed above or ones you check with typeof first; never invent other state fields without guarding them (state.x = state.x || 0). Keep saved data in localStorage under a key starting with 'fl-mod-' inside try/catch. No eval, no new Function, no external scripts, no fetch or network calls, no document.write, no innerHTML with user text. Keep the file under 300 lines unless asked.\n\nREPLY FORMAT: two or three short sentences, then the COMPLETE mod in ONE ```js code block (never several). If the user asks for changes, send the full updated file again. If a request is impossible with these globals, say so and offer the closest thing.";
  let aiModel = lsGet("fl-ws-ai-model") || aiAllModels()[0];
  if (!aiAllModels().includes(aiModel)) aiModel = aiAllModels()[0];
  // chat is kept on the device (IndexedDB), so it survives closing the game
  const AI_DB = "fl-ws-ai";
  const idb = (mode, fn) =>
    new Promise((res) => {
      try {
        const q = indexedDB.open(AI_DB, 1);
        q.onupgradeneeded = () => q.result.createObjectStore("kv");
        q.onerror = () => res(null);
        q.onsuccess = () => {
          try {
            const t = q.result.transaction("kv", mode);
            const rq = fn(t.objectStore("kv"));
            t.oncomplete = () => (q.result.close(), res(rq ? rq.result : null));
            t.onerror = t.onabort = () => res(null);
          } catch (e) {
            res(null);
          }
        };
      } catch (e) {
        res(null);
      }
    });
  const aiSave = () => idb("readwrite", (st) => st.put(aiChat.slice(-60), "chat"));
  let aiChat = []; // {role, content, model, ts, atts:[{k:"img"|"file"|"sticker", name, data, text, code}], failed, err}
  let aiDraft = "", aiAtts = [], aiPanel = null, aiPending = false;
  const AI_STICKERS = ["1f602", "1f60d", "1f60e", "1f62d", "1f621", "1f631", "1f914", "1f973", "1f970", "1f525", "2764-fe0f", "1f389", "1f64f", "1f4af", "1f62e", "1f634", "1f917", "1f644", "1f91d", "1f440", "1f9e0", "1f47b", "1f916", "1f680", "1f431", "1f436", "1f3c6"];
  const AI_EMOJI = ["😀", "😂", "🤣", "😍", "😎", "😭", "😡", "😱", "🤔", "🥳", "🔥", "❤️", "👍", "👎", "🙏", "💯", "✨", "🎉", "💀", "👀", "🤝", "🚀"];
  const aiCode = (t) => {
    const m = /```(?:js|javascript)?\s*\n([\s\S]*?)```/i.exec(t || "");
    return m ? m[1].trim() : "";
  };
  const emojiOf = (code) => String.fromCodePoint(...code.split("-").map((h) => parseInt(h, 16)));
  // what the model sees for one message
  function aiApiMsg(m) {
    const at = m.atts || [];
    if (!at.length) return { role: m.role, content: m.content };
    let text = m.content || "";
    const parts = [];
    for (const a of at) {
      if (a.k === "sticker") text += (text ? "\n" : "") + "[sticker: " + a.text + "]";
      else if (a.k === "file") text += `\n\nFile "${a.name}":\n\`\`\`\n${a.text}\n\`\`\``;
      else if (a.k === "img") parts.push({ type: "image_url", image_url: { url: a.data } });
    }
    return { role: m.role, content: [{ type: "text", text: text || "(photo)" }, ...parts] };
  }
  async function aiAsk() {
    const rt = aiRoute(aiModel);
    const r = await fetch(rt.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + rt.key },
      body: JSON.stringify({ model: rt.id, messages: [{ role: "system", content: AI_SYS }, ...aiChat.slice(-12).map(aiApiMsg)] }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(String((j.error && (j.error.message || j.error)) || "HTTP " + r.status));
    const out = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!out) throw new Error("Empty answer. Try another model.");
    return String(out);
  }
  idb("readonly", (st) => st.get("chat")).then((v) => {
    if (Array.isArray(v) && v.length && !aiChat.length) {
      aiChat = v.filter((m) => m && (m.role === "user" || m.role === "assistant"));
      chatOpen() && openMakeMod();
    }
  });
  const chatOpen = () => typeof screen !== "undefined" && screen.classList.contains("open") && sTitle.textContent === "MAKE A MOD";
  async function aiRun() {
    if (aiPending) return;
    aiChat.forEach((m) => (m.failed = false));
    aiSave();
    aiPending = true;
    chatOpen() && openMakeMod();
    try {
      aiChat.push({ role: "assistant", content: await aiAsk(), model: aiModel, ts: Date.now() });
    } catch (e) {
      // keep what you sent: the unanswered messages stay in the chat, marked "not sent"
      for (let i = aiChat.length - 1; i >= 0 && aiChat[i].role === "user"; i--) (aiChat[i].failed = true), (aiChat[i].err = e.message);
    }
    aiPending = false;
    aiSave();
    chatOpen() && openMakeMod();
  }
  const SVG = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IG_ICON = {
    smile: SVG('<circle cx="12" cy="12" r="9.5"/><path d="M8 14.2c1 1.4 2.3 2.1 4 2.1s3-.7 4-2.1"/><circle cx="9" cy="9.7" r=".6" fill="currentColor"/><circle cx="15" cy="9.7" r=".6" fill="currentColor"/>'),
    img: SVG('<rect x="3" y="3.5" width="18" height="17" rx="3.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M3.5 17l5-4.5 4 3.5 3-2.5 5 4.5"/>'),
    sticker: SVG('<path d="M20.5 12.5V9a5.5 5.5 0 0 0-5.5-5.5H9A5.5 5.5 0 0 0 3.5 9v6A5.5 5.5 0 0 0 9 20.5h3.5z"/><path d="M20.5 12.5A8 8 0 0 0 12.5 20.5"/><path d="M8.5 9v1.5M13.5 9v1.5M8.5 14c1 1 3.5 1 4.5 0"/>'),
    clip: SVG('<path d="M20 11.5l-8.2 8.2a5 5 0 0 1-7-7l8.5-8.5a3.4 3.4 0 0 1 4.8 4.8l-8.5 8.5a1.8 1.8 0 0 1-2.5-2.5l7.8-7.8"/>'),
    theme: SVG('<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.6-1-2.7 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3z"/><circle cx="7.5" cy="11" r="1" fill="currentColor"/><circle cx="10" cy="7.2" r="1" fill="currentColor"/><circle cx="14.5" cy="7.2" r="1" fill="currentColor"/>'),
    send: SVG('<path d="M21 3L10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>'),
    key: SVG('<circle cx="7.5" cy="15.5" r="4"/><path d="M10.4 12.6 19 4M15.5 7.5l3 3M13.5 5.5l2 2"/>'),
  };
  const IG_THEMES = {
    dark: ["Instagram", "#0b0d10", "#f5f6f8", "#8a8f98", "#1f2329", "#2c3037", "#262a30", "#4b5cf5", "#fff", "#1b1e24", "#16181c", "#6d7cff", "#cfe3ff", "#323741", "#fff", "#3a49d0", "#5566ff"],
    light: ["Light", "#ffffff", "#111111", "#737373", "#e6e6e6", "#dbdbdb", "#efefef", "#4b5cf5", "#fff", "#f5f5f5", "#f5f5f5", "#4b5cf5", "#1d3b6e", "#dbdbdb", "#111", "#3a49d0", "#5566ff"],
    purple: ["Midnight", "#100a1f", "#f3ecff", "#9a8bb8", "#241a3d", "#35295a", "#2a2045", "#8b5cf6", "#fff", "#1d1535", "#1a1230", "#a78bfa", "#e0d4ff", "#3b2d63", "#fff", "#6d3fd6", "#8b5cf6"],
    hacker: ["Hacker", "#020a04", "#c8ffd4", "#4f8f62", "#0f2a17", "#174d2a", "#0d2316", "#12a150", "#02150a", "#0a1a10", "#08150d", "#3dff8a", "#7dffa8", "#14391f", "#c8ffd4", "#0c7a3a", "#12a150"],
    sunset: ["Sunset", "#1a0d0f", "#fff1ea", "#c0948a", "#3a1c1f", "#55292c", "#3a1f22", "#f2603c", "#fff", "#2a1517", "#261215", "#ff8a5c", "#ffd9c7", "#5a2e31", "#fff", "#c8472a", "#f2603c"],
    pink: ["Pink", "#fff5f9", "#3a1226", "#a86a86", "#f5d5e3", "#eebfd3", "#fbe3ee", "#ec4899", "#fff", "#fde8f1", "#fde8f1", "#ec4899", "#7a1d4d", "#f5c7db", "#3a1226", "#be2f78", "#ec4899"],
    ocean: ["Ocean", "#06141c", "#e6f6ff", "#7fa6b8", "#12303f", "#1b4a60", "#0f2a38", "#0ea5e9", "#fff", "#0c2230", "#0a1d29", "#38bdf8", "#bfeaff", "#174a63", "#fff", "#0a78ad", "#0ea5e9"],
  };
  const IG_VARS = ["bg", "tx", "mu", "ln", "ln2", "rx", "sx", "sxt", "card", "pan", "acc", "code", "btn2", "btn2t", "fm", "fm2"];
  let aiTheme = lsGet("fl-ws-ai-theme");
  if (!IG_THEMES[aiTheme]) aiTheme = "dark";
  let aiWp = lsGet("fl-ws-ai-wp");
  const wpList = () => (window.FL_WALLPAPERS ? FL_WALLPAPERS.list : []);
  const wpSrc = (id) => (wpList().find((w) => w.id === id) || {}).src || "";
  const igLight = () => aiTheme === "light" || aiTheme === "pink";
  const igVars = () => IG_VARS.map((v, i) => "--" + v + ":" + IG_THEMES[aiTheme][i + 1]).join(";");
  function igCss() {
    if (document.getElementById("wsIgCss")) return;
    const st = document.createElement("style");
    st.id = "wsIgCss";
    st.textContent = [
      ".ig{display:flex;flex-direction:column;min-height:100%;background:var(--bg);color:var(--tx);font-size:15px}",
      ".ig-head{display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:1px solid var(--ln);position:sticky;top:0;z-index:2;background:var(--bg)}",
      ".ig-av{width:40px;height:40px;border-radius:50%;background:var(--rx);object-fit:contain;padding:7px;flex:none;box-sizing:border-box}",
      ".ig-head select{background:transparent;color:var(--mu);border:0;font:inherit;font-size:12.5px;padding:0;max-width:100%;outline:none}.ig-head option{background:var(--pan);color:var(--tx)}",
      ".ig-head .pal{margin-left:auto;border:0;background:none;color:var(--tx);cursor:pointer;padding:4px;display:flex}.ig-head b{display:block;font-size:15px}.ig-hint{padding:26px 22px;text-align:center;color:var(--mu);font-size:13.5px;line-height:1.4}",
      ".ig-msgs{flex:1;padding:10px 12px 6px;display:flex;flex-direction:column}",
      ".ig-sw{display:flex;flex-direction:column;align-items:center;gap:4px;width:64px;font-size:11px;color:var(--mu)}.ig-sw i{width:34px;height:34px;border-radius:50%;border:3px solid var(--ln2);box-sizing:border-box}.ig-sw.on i{border-color:var(--acc)}.ig-panel .ig-sw{border:0;background:none;cursor:pointer;font-size:11px}",
      ".ig-time{align-self:center;margin:12px 0 8px;font-size:11.5px;color:var(--mu)}",
      ".ig-row{display:flex;align-items:flex-end;gap:8px;margin:2px 0}.ig-row.me{justify-content:flex-end}.ig-row .ig-av{width:28px;height:28px;padding:5px}",
      ".ig-col{display:flex;flex-direction:column;max-width:76%;gap:3px}.ig-row.me .ig-col{align-items:flex-end}",
      ".ig-b{padding:9px 14px;border-radius:20px;background:var(--rx);overflow-wrap:anywhere;line-height:1.35;white-space:pre-wrap}.me .ig-b{background:var(--sx);color:var(--sxt)}",
      ".ig-b.fail{opacity:.65}.ig-fail{color:#ff5b6b;font-size:12px;cursor:pointer;text-align:right;padding:0 4px}",
      ".ig-b img.ph{display:block;max-width:100%;max-height:260px;border-radius:14px}.ig-b.pic{padding:3px;background:transparent!important}",
      ".ig-st{width:120px;height:120px;object-fit:contain}.ig-file{display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:20px;background:var(--card);border:1px solid var(--ln2);font-size:13px}.me .ig-file{background:var(--fm);border-color:var(--fm2)}",
      ".ig-code{margin:6px -6px 0;padding:10px;background:var(--bg);border:1px solid var(--ln2);border-radius:12px;font:12px/1.4 ui-monospace,Consolas,monospace;max-height:170px;overflow:auto;white-space:pre;color:var(--code)}",
      ".ig-act{display:flex;gap:8px;margin-top:6px}.ig-act button{flex:1;border:0;border-radius:18px;padding:8px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:var(--sx);color:#fff}.ig-act button.s{background:var(--btn2);color:var(--btn2t)}",
      ".ig-dots{display:inline-flex;gap:4px;padding:3px 0}.ig-dots i{width:7px;height:7px;border-radius:50%;background:var(--mu);animation:igd 1s infinite}.ig-dots i:nth-child(2){animation-delay:.15s}.ig-dots i:nth-child(3){animation-delay:.3s}@keyframes igd{50%{opacity:.25}}",
      ".ig-bar{position:sticky;bottom:0;background:var(--bg);padding:8px 10px 10px}",
      ".ig-chips{display:flex;gap:8px;overflow-x:auto;padding:0 4px 8px}.ig-chip{position:relative;flex:none;max-width:150px;height:56px;display:flex;align-items:center;border-radius:12px;background:var(--card);border:1px solid var(--ln2);overflow:hidden;font-size:12px;padding:0 26px 0 10px;white-space:nowrap;text-overflow:ellipsis}.ig-chip img{height:56px;margin:0 -26px 0 -10px;width:150px;object-fit:cover}.ig-chip u{position:absolute;right:4px;top:2px;text-decoration:none;cursor:pointer;background:#000a;border-radius:50%;width:20px;height:20px;line-height:20px;text-align:center}",
      ".ig-panel{display:flex;flex-wrap:wrap;gap:6px;max-height:150px;overflow:auto;padding:8px;margin-bottom:8px;border-radius:16px;background:var(--pan);border:1px solid var(--rx)}.ig-panel button{border:0;background:none;font-size:26px;cursor:pointer;padding:2px 4px;border-radius:8px}.ig-panel button img{width:48px;height:48px;object-fit:contain;display:block}",
      ".ig-pill{display:flex;align-items:flex-end;gap:6px;padding:6px 10px;border:1px solid var(--ln2);border-radius:26px;background:var(--bg);color:var(--tx)}",
      ".ig-pill button{flex:none;border:0;background:none;color:var(--tx);cursor:pointer;padding:4px;display:flex;align-items:center}.ig-pill button:disabled{opacity:.4}.ig-pill button.go{color:var(--acc)}",
      ".ig-pill textarea{flex:1;min-width:0;border:0;outline:none;background:transparent;color:var(--tx);font:inherit;font-size:16px;resize:none;min-height:26px;max-height:110px;user-select:text;-webkit-user-select:text;pointer-events:auto;padding:7px 2px;line-height:1.3}.ig-pill textarea::placeholder{color:var(--mu)}",
    ].join("");
    document.head.append(st);
  }
  const igTime = (ts) => {
    const d = new Date(ts),
      same = new Date().toDateString() === d.toDateString();
    return (same ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + ", ") + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  };
  function igBubble(m, i) {
    const me = m.role === "user",
      at = m.atts || [];
    let out = "";
    for (const a of at) {
      if (a.k === "sticker") out += `<img class="ig-st" src="emoji/${esc(a.code)}.png" alt="">`;
      else if (a.k === "img") out += `<div class="ig-b pic"><img class="ph" src="${esc(a.data)}" alt=""></div>`;
      else out += `<div class="ig-file">${IG_ICON.clip.replace(/width="26" height="26"/, 'width="18" height="18"')}<span>${esc(a.name)}</span></div>`;
    }
    const code = me ? "" : aiCode(m.content);
    let txt = (m.content || "").replace(/```[\s\S]*?```/g, "").trim();
    if (txt) out += `<div class="ig-b${m.failed ? " fail" : ""}">${esc(txt)}</div>`;
    if (code) out += `<div class="ig-b"><div class="ig-code">${esc(code)}</div><div class="ig-act"><button type="button" data-aiinst="${i}">Install this mod</button><button type="button" class="s" data-aicopy="${i}">Copy code</button></div><div class="ig-act"><button type="button" class="s" data-aipub="${i}">Publish to Workshop</button></div></div>`;
    if (m.failed) out += `<div class="ig-fail" data-airetry="1">Not sent. ${esc(m.err || "")} Tap to retry</div>`;
    return `<div class="ig-row${me ? " me" : ""}">${me ? "" : `<img class="ig-av" src="emoji/2728.png" alt="">`}<div class="ig-col">${out}</div></div>`;
  }
  // The composer lives on the screen itself (not inside the scrolling list), so scrolling, re-rendering or the page-slide animation can never cover it.
  let barWatch = false;
  function unmountBar() {
    const h = document.getElementById("wsAiHost");
    h && h.remove();
  }
  function mountBar(html) {
    let h = document.getElementById("wsAiHost");
    if (!h) {
      h = document.createElement("div");
      h.id = "wsAiHost";
      h.style.cssText = "position:absolute;left:0;right:0;bottom:0;z-index:20;pointer-events:auto";
      screen.appendChild(h);
    }
    h.innerHTML = html;
    const sp = document.getElementById("wsAiSpacer");
    sp && (sp.style.height = h.offsetHeight + 6 + "px");
    if (!barWatch) {
      barWatch = true;
      const chk = () => {
        if (sTitle.textContent !== "MAKE A MOD" || !screen.classList.contains("open")) unmountBar();
      };
      new MutationObserver(chk).observe(sTitle, { childList: true, characterData: true, subtree: true });
      new MutationObserver(chk).observe(screen, { attributes: true, attributeFilter: ["class"] });
    }
  }
  // ---- your own API key and provider (saved on this device only)
  function openAiApi() {
    const cur = aiOwn || {};
    const prov = cur.prov && AI_PROVIDERS.some((p) => p.id === cur.prov) ? cur.prov : "openai";
    const provOpts = AI_PROVIDERS.map((p) => `<option value="${p.id}"${p.id === prov ? " selected" : ""}>${esc(p.name)}</option>`).join("");
    show(
      "YOUR API",
      `<div class="ws-wrap"><div class="ws-card"><h5>Use your own API</h5>` +
        `<div class="ws-desc">Pick a provider and paste your own API key. The key is saved on this device only (localStorage) and goes straight from your browser to that provider; it never reaches the Workshop or the game's own routers.</div>` +
        fld("Provider", `<select class="ws-in" id="wsAiProv">${provOpts}</select>`) +
        fld("Base URL", `<input class="ws-in" id="wsAiOwnUrl" value="${esc(cur.url || "")}" placeholder="https://api.openai.com/v1/chat/completions" spellcheck="false">`, "Any OpenAI-compatible /chat/completions endpoint.") +
        fld("API key", `<input class="ws-in" id="wsAiOwnKey" type="password" autocomplete="off" spellcheck="false" placeholder="${cur.key ? "A key is saved on this device (type to replace it)" : "sk-..."}">`) +
        fld("Model", `<input class="ws-in" id="wsAiOwnModel" value="${esc(cur.model || "")}" placeholder="gpt-4o-mini" spellcheck="false">`, "The model id exactly as the provider writes it.") +
        (cur.key ? `<div class="ws-hint">Your own API is on: using ${esc(cur.model)}.</div>` : "") +
        `</div><button class="ws-btn" id="wsAiOwnSave">Save and use it</button>` +
        (cur.key ? `<button class="ws-btn sec dng" id="wsAiOwnForget">Forget my key</button>` : "") +
        `<button class="ws-btn sec" id="wsAiOwnBack">Back to chat</button></div>`,
      () => openMakeMod(),
      () => {
        document.getElementById("wsAiProv").onchange = () => {
          const p = AI_PROVIDERS.find((x) => x.id === val("wsAiProv"));
          const u = document.getElementById("wsAiOwnUrl"),
            m = document.getElementById("wsAiOwnModel");
          u.value = (p && p.url) || "";
          u.placeholder = (p && p.url) || "https://your-provider/v1/chat/completions";
          if (p && p.model) m.placeholder = p.model;
        };
        document.getElementById("wsAiOwnBack").onclick = () => openMakeMod();
        const fg = document.getElementById("wsAiOwnForget");
        fg &&
          (fg.onclick = () => {
            aiOwn = null;
            lsSet(AI_OWN_STORE, null);
            if (aiModel.startsWith("own:")) {
              aiModel = AI_MODELS_U[0];
              lsSet("fl-ws-ai-model", aiModel);
            }
            note("Your API", "Your key was removed from this device. The free models are back.");
            openMakeMod();
          });
        document.getElementById("wsAiOwnSave").onclick = () => {
          const p = AI_PROVIDERS.find((x) => x.id === val("wsAiProv")) || AI_PROVIDERS[0];
          const url = val("wsAiOwnUrl").trim() || p.url;
          const key = val("wsAiOwnKey").trim() || (aiOwn && aiOwn.key) || "";
          const model = val("wsAiOwnModel").trim() || (aiOwn && aiOwn.model) || "";
          if (!/^https?:\/\/\S+$/i.test(url)) return note("Your API", "The base URL must start with http:// or https:// (for example, the provider's /v1/chat/completions address).");
          if (key.length < 8) return note("Your API", "Paste the API key from your provider.");
          if (!model) return note("Your API", "Type the model id (for example gpt-4o-mini).");
          aiOwn = { prov: p.id, url, key, model };
          lsSet(AI_OWN_STORE, JSON.stringify(aiOwn));
          aiModel = "own:" + model;
          lsSet("fl-ws-ai-model", aiModel);
          note("Your API", "Saved. The chat now uses " + model + " with your key.");
          openMakeMod();
        };
      },
    );
  }
  function openMakeMod() {
    igCss();
    let last = 0,
      msgs = "";
    aiChat.forEach((m, i) => {
      if (!last || m.ts - last > 30 * 60000) msgs += `<div class="ig-time">${igTime(m.ts)}</div>`;
      last = m.ts;
      msgs += igBubble(m, i);
    });
    if (aiPending) msgs += `<div class="ig-row"><img class="ig-av" src="emoji/2728.png" alt=""><div class="ig-col"><div class="ig-b"><span class="ig-dots"><i></i><i></i><i></i></span></div></div></div>`;
    const mkOpt = (m) => `<option value="${esc(m)}"${m === aiModel ? " selected" : ""}>${esc(m.replace(/^(l:|own:)/, "").replace(":free", ""))}</option>`;
    const opts =
      `<optgroup label="UnoRouter">${AI_MODELS_U.map(mkOpt).join("")}</optgroup>` +
      `<optgroup label="LiteRouter">${AI_MODELS_L.map(mkOpt).join("")}</optgroup>` +
      (aiOwn ? `<optgroup label="Your API">${["own:" + aiOwn.model].map(mkOpt).join("")}</optgroup>` : "");
    const chips = aiAtts.length ? `<div class="ig-chips">${aiAtts.map((a, i) => `<div class="ig-chip">${a.k === "img" ? `<img src="${esc(a.data)}" alt="">` : esc(a.name)}<u data-aidel="${i}">×</u></div>`).join("")}</div>` : "";
    const panel = aiPanel === "theme" ? `<div class="ig-panel">${Object.entries(IG_THEMES).map(([k, t]) => `<button type="button" class="ig-sw${k === aiTheme ? " on" : ""}" data-aithm="${k}"><i style="background:linear-gradient(135deg,${t[1]} 50%,${t[7]} 50%)"></i>${t[0]}</button>`).join("")}${[{ id: "", name: "No wallpaper" }, ...wpList()].map((w) => `<button type="button" class="ig-sw${w.id === aiWp ? " on" : ""}" data-aiwp="${esc(w.id)}"><i style="${w.id ? `background:url(${esc(w.src)}) center/cover` : "background:transparent"}"></i>${esc(w.name)}</button>`).join("")}</div>` : aiPanel === "emoji" ? `<div class="ig-panel">${AI_EMOJI.map((e) => `<button type="button" data-aiemo="${e}">${e}</button>`).join("")}</div>` : aiPanel === "sticker" ? `<div class="ig-panel">${AI_STICKERS.map((c) => `<button type="button" data-aistk="${c}"><img src="emoji/${c}.png" alt=""></button>`).join("")}</div>` : "";
    const barHtml = `<div class="ig-bar" style="${igVars()}">${chips}${panel}<div class="ig-pill"><button type="button" id="wsAiEmo" aria-label="Emoji">${IG_ICON.smile}</button><textarea id="wsAiIn" rows="1" placeholder="Message..." autocomplete="off" autocapitalize="sentences" enterkeyhint="send" spellcheck="true">${esc(aiDraft)}</textarea><button type="button" id="wsAiFile" aria-label="Attach file">${IG_ICON.clip}</button><button type="button" id="wsAiImg" aria-label="Photo">${IG_ICON.img}</button><button type="button" id="wsAiStk" aria-label="Stickers">${IG_ICON.sticker}</button><button type="button" class="go" id="wsAiSend" aria-label="Send"${aiPending ? " disabled" : ""}>${IG_ICON.send}</button></div></div>`;
    show(
      "MAKE A MOD",
      `<div class="ig" style="${igVars()}"><div class="ig-head"><img class="ig-av" src="emoji/2728.png" alt=""><div><b>Mod maker</b><select id="wsAiModel">${opts}</select></div>${aiChat.length ? '<button type="button" class="pal" id="wsAiNew" style="margin-left:auto;font:inherit;font-size:13px;font-weight:700;padding:4px 8px;color:var(--acc)">New chat</button>' : ""}<button type="button" class="pal" id="wsAiApi" aria-label="Your API key"${aiChat.length ? ' style="margin-left:0"' : ""}>${IG_ICON.key}</button><button type="button" class="pal" id="wsAiTheme" aria-label="Theme" style="margin-left:0">${IG_ICON.theme}</button></div><div class="ig-msgs"${wpSrc(aiWp) ? ` style="background:linear-gradient(${igLight() ? "rgba(255,255,255,.6),rgba(255,255,255,.6)" : "rgba(0,0,0,.4),rgba(0,0,0,.4)"}),url(${wpSrc(aiWp)}) center/cover"` : ""}>${aiChat.length ? msgs : '<div class="ig-hint">Describe the mod you want and send it.<br>The AI writes it and you install it with one tap. You can attach photos, files and stickers. Free models, answers can be wrong. Tap the key icon to use your own API key and provider.</div>' + msgs}</div><div id="wsAiSpacer" style="height:150px"></div></div>`,
      () => openHome(),
      () => {
        mountBar(barHtml);
        const $ = (id) => document.getElementById(id),
          inp = $("wsAiIn");
        const grow = () => ((inp.style.height = "auto"), (inp.style.height = Math.max(26, Math.min(inp.scrollHeight, 110)) + "px"));
        grow();
        inp.oninput = () => ((aiDraft = inp.value), grow());
        inp.onkeydown = (e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendNow();
          }
        };
        $("wsAiModel").onchange = (e) => {
          aiModel = e.target.value;
          try {
            localStorage.setItem("fl-ws-ai-model", aiModel);
          } catch {}
        };
        const sendNow = () => {
          const text = inp.value.trim();
          if ((!text && !aiAtts.length) || aiPending) return;
          aiChat.push({ role: "user", content: text, atts: aiAtts, ts: Date.now() });
          (aiDraft = ""), (aiAtts = []), (aiPanel = null);
          aiRun();
        };
        $("wsAiSend").onclick = () => (sfx("choice"), sendNow());
        document.querySelectorAll("[data-aiwp]").forEach((b) => (b.onclick = () => {
          aiWp = b.dataset.aiwp;
          aiPanel = null;
          try {
            localStorage.setItem("fl-ws-ai-wp", aiWp);
          } catch {}
          openMakeMod();
        }));
        const nw = $("wsAiNew");
        nw && (nw.onclick = () => (aiPending ? 0 : ((aiChat = []), aiSave(), (aiPanel = null), openMakeMod())));
        $("wsAiApi").onclick = () => (sfx("choice"), openAiApi());
        $("wsAiTheme").onclick = () => ((aiPanel = aiPanel === "theme" ? null : "theme"), openMakeMod());
        document.querySelectorAll("[data-aithm]").forEach((b) => (b.onclick = () => {
          aiTheme = b.dataset.aithm;
          aiPanel = null;
          try {
            localStorage.setItem("fl-ws-ai-theme", aiTheme);
          } catch {}
          openMakeMod();
        }));
        $("wsAiEmo").onclick = () => ((aiPanel = aiPanel === "emoji" ? null : "emoji"), openMakeMod());
        $("wsAiStk").onclick = () => ((aiPanel = aiPanel === "sticker" ? null : "sticker"), openMakeMod());
        const pick = (accept, onFile) => {
          const f = document.createElement("input");
          f.type = "file";
          f.accept = accept;
          f.multiple = true;
          f.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;width:1px;height:1px";
          document.body.append(f);
          f.onchange = async () => {
            for (const file of [...f.files].slice(0, 4)) {
              try {
                aiAtts.push(await onFile(file));
              } catch (e) {
                note("Make a mod", e.message);
              }
            }
            f.remove();
            openMakeMod();
          };
          f.click();
        };
        $("wsAiImg").onclick = () => pick("image/*", aiReadImage);
        $("wsAiFile").onclick = () => pick(".js,.json,.txt,.md,.html,.css,.csv,.tsv,.xml,.yml,.yaml,.log,text/*", aiReadFile);
        document.querySelectorAll("[data-aidel]").forEach((b) => (b.onclick = () => (aiAtts.splice(+b.dataset.aidel, 1), openMakeMod())));
        document.querySelectorAll("[data-aiemo]").forEach((b) => (b.onclick = () => ((aiDraft = inp.value + b.dataset.aiemo), (inp.value = aiDraft), grow())));
        document.querySelectorAll("[data-aistk]").forEach(
          (b) =>
            (b.onclick = () => {
              if (aiPending) return;
              sfx("choice");
              const c = b.dataset.aistk;
              aiChat.push({ role: "user", content: "", atts: [{ k: "sticker", code: c, text: emojiOf(c) }], ts: Date.now() });
              aiPanel = null;
              aiRun();
            }),
        );
        document.querySelectorAll("[data-airetry]").forEach((b) => (b.onclick = () => (sfx("choice"), aiRun())));
        document.querySelectorAll("[data-aipub]").forEach(
          (b) =>
            (b.onclick = () => {
              const code = aiCode(aiChat[b.dataset.aipub].content);
              const err = api.checkCode(code);
              if (err) return note("Make a mod", err);
              const first = (aiChat.find((m) => m.role === "user" && m.content) || {}).content || "";
              requireLogin(() => openUpload(null, { code, name: first.replace(/\s+/g, " ").slice(0, 40) }));
            }),
        );
        document.querySelectorAll("[data-aicopy]").forEach((b) => (b.onclick = () => copyBtn(b, aiCode(aiChat[b.dataset.aicopy].content))));
        document.querySelectorAll("[data-aiinst]").forEach(
          (b) =>
            (b.onclick = async () => {
              const code = aiCode(aiChat[b.dataset.aiinst].content);
              const err = api.checkCode(code);
              if (err) return note("Make a mod", err);
              if (!window.FL_MODS_USER) return note("Make a mod", "The mod system is not loaded.");
              const name = "AI mod " + new Date().toLocaleDateString();
              const id = await FL_MODS_USER.add({ name, code, size: code.length, enabled: true, ai: true });
              if (!id) return;
              FL_MODS_USER.inject && FL_MODS_USER.inject({ id, name, code });
              note("Mod installed", name + " is installed. Turn it off or remove it in Mod Loader > Mods.");
            }),
        );
        sList.scrollTop = sList.scrollHeight;
      },
    );
  }
  async function aiReadImage(file) {
    if (!/^image\//.test(file.type)) throw new Error(file.name + " is not an image.");
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    (c.width = Math.max(1, Math.round(bmp.width * k))), (c.height = Math.max(1, Math.round(bmp.height * k)));
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return { k: "img", name: file.name, data: c.toDataURL("image/jpeg", 0.82) };
  }
  async function aiReadFile(file) {
    if (file.size > 100 * 1024) throw new Error(file.name + " is too big (max 100 KB).");
    const text = await file.text();
    if (text.includes("\u0000")) throw new Error(file.name + " is not a text file.");
    return { k: "file", name: file.name, text };
  }

  // ------------------------------------------------------------------ menu row + boot
  let hooked = false;
  function hookMenu() {
    if (hooked) return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        const n = Object.keys(updates).length;
        window.MOD_SWITCH && MOD_SWITCH.menuRow(MENU_ROW, 4, "Workshop", n ? `${n} mod update${n > 1 ? "s" : ""} available` : "Download mods made by players", openHome);
      } catch (e) {
        console.warn("[workshop] menu", e);
      }
      return r;
    };
  }
  function ready() {
    return !!window.MOD_SWITCH && typeof openMainMenu === "function" && typeof sList !== "undefined" && !!sList && !!document.querySelector(".phone");
  }
  function boot() {
    if (!ready()) return setTimeout(boot, 80);
    hookMenu();
    setTimeout(checkUpdates, 4000); // quiet update check once per session
  }

  window.FL_WORKSHOP = { open: openHome, api, checkUpdates, aiRoute };
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})();
