// Neon Function: Workshop API for scripts/tools/workshop.js
// - Guest accounts: POST /auth/v1/signup returns a bearer token (stored hashed).
// - Data: Postgres (mods, mod_versions, mod_reviews, reports, admins).
// - Files: Neon Object Storage bucket "mod-files" (public_read) via S3 PutObject.
import crypto from "node:crypto";
import pg from "pg";
import { S3Client, PutObjectCommand, HeadObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { attachDatabasePool } from "@neon/functions";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
attachDatabasePool(pool);

const BUCKET = "mod-files";
const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-east-2",
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});
const STORAGE_BASE = String(process.env.AWS_ENDPOINT_URL_S3 || "").replace(/\/+$/, "") + "/" + BUCKET;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const UUID_RE = new RegExp(`^${UUID}$`, "i");
const PATH_RE = new RegExp(`^${UUID}/${UUID}/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)?$`, "i");
const VER_RE = /^[0-9A-Za-z][0-9A-Za-z.\-]{0,19}$/;
const MB = 1024 * 1024;
const MAX_CODE = 2 * MB; // uncompressed mod code size stored as metadata
const MAX_UPLOAD = 512 * 1024; // compressed mod body accepted by the Function
const MAX_IMG = 1 * MB;

// Hard budgets kept well under the Neon Free plan (1 GB Postgres, 5 GB Object Storage,
// 5 GB public transfer, 100 CU-hours per project per month). Change them here and redeploy.
const LIMITS = {
  // Object Storage + DB growth
  totalFileBytes: 400 * MB,
  totalFiles: 4000,
  userFileBytes: 4 * MB,
  userFiles: 12,
  modsPerUser: 10,
  versionsPerMod: 10,
  pendingPerUser: 3,
  totalUsers: 50000,
  totalMods: 5000,
  totalVersions: 20000,
  totalReviews: 50000,
  totalReports: 10000,
  // Request rate (protects compute CU-hours and egress)
  reqGlobal10m: 2000,
  reqGlobalDay: 12000,
  reqUser10m: 120,
  signupsIpHour: 40,
  signupsGlobalHour: 300,
  tokenIp10m: 120,
  uploadsUserHour: 20,
  createModUserHour: 15,
  versionsUserHour: 25,
  reviewsUserHour: 15,
  reportsUserHour: 10,
  bumpIp10m: 60,
  bumpGlobal10m: 600,
};
const IMG_OK = { "image/png": "png", "image/webp": "webp", "image/jpeg": "jpg" };

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Authorization,Content-Type,apikey,Prefer,x-upsert",
  "Access-Control-Max-Age": "86400",
};
const json = (data, status = 200, extra = {}) =>
  new Response(data === null || data === undefined ? "" : JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS, ...extra },
  });
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => {
  throw new HttpError(status, message);
};
async function hit(key, limit, windowSec) {
  const r = await pool.query("select public.ws_rate_hit($1,$2,$3) as ok", [key, limit, windowSec]);
  if (!(r.rows[0] && r.rows[0].ok)) fail(429, "Too many requests. Try again later.");
}
function clientIp(req) {
  const fwd = String(req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  return (fwd || String(req.headers.get("x-real-ip") || "unknown")).slice(0, 60);
}
const sha256 = (s) => crypto.createHash("sha256").update(String(s || ""), "utf8").digest("hex");
const safePath = (p) => (typeof p === "string" && PATH_RE.test(p) && !/(^|\/)\.+(\/|$)/.test(p) ? p : null);
const isUuid = (s) => typeof s === "string" && UUID_RE.test(s);
const cleanStr = (v, max) => String(v == null ? "" : v).trim().slice(0, max);
const cleanTags = (v) => {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const t of v) {
    const s = String(t || "").trim().toLowerCase().slice(0, 20);
    if (s && !out.includes(s)) out.push(s);
    if (out.length >= 6) break;
  }
  return out;
};
const cleanShots = (v) => (Array.isArray(v) ? v.filter((p) => safePath(p)).slice(0, 4) : []);

async function readJson(req, max = 64 * 1024) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > max) fail(413, "Request body too large.");
  const text = await req.text();
  if (text.length > max) fail(413, "Request body too large.");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    fail(400, "Invalid JSON body.");
  }
}

async function authUser(req, client = pool) {
  const h = req.headers.get("authorization") || "";
  const m = /^Bearer\s+([a-f0-9]{32,200})$/i.exec(h.trim());
  if (!m) return null;
  const r = await client.query("select id from public.ws_users where token_hash = $1", [sha256(m[1])]);
  return r.rows[0] || null;
}
async function requireUser(req, client = pool) {
  const u = await authUser(req, client);
  if (!u) fail(401, "Not signed in");
  await hit("user:" + u.id, LIMITS.reqUser10m, 600);
  return u;
}
async function isAdmin(uid) {
  if (!uid) return false;
  const r = await pool.query("select 1 from public.ws_admins where user_id = $1", [uid]);
  return r.rows.length > 0;
}
async function requireAdmin(req) {
  const u = await requireUser(req);
  if (!(await isAdmin(u.id))) fail(403, "Admins only");
  return u;
}
function canOwn(client, mod, uid, admin) {
  return !!mod && (admin || mod.author_id === uid);
}

function sessionFor(id, token) {
  return {
    access_token: token,
    refresh_token: token,
    expires_at: Math.floor(Date.now() / 1000) + 315360000,
    user: { id, is_anonymous: true },
  };
}

// ------------------------------------------------------------------ handlers
async function handle(req, url) {
  const method = req.method || "GET";
  const path = url.pathname;

  if (method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

  // ---- global request budget (compute hours and egress protection)
  const ip = clientIp(req);
  await hit("global:10m", LIMITS.reqGlobal10m, 600);
  await hit("global:day:" + new Date().toISOString().slice(0, 10), LIMITS.reqGlobalDay, 86400);

  // ---- config
  if (method === "GET" && path === "/api/config") return json({ storageBase: STORAGE_BASE });

  // ---- auth (guest accounts)
  if (method === "POST" && path === "/auth/v1/signup") {
    await hit("signup:ip:" + ip, LIMITS.signupsIpHour, 3600);
    await hit("signup:all", LIMITS.signupsGlobalHour, 3600);
    const uc = (await pool.query("select count(*)::int as n from public.ws_users")).rows[0].n;
    if (uc >= LIMITS.totalUsers) fail(503, "The Workshop is full right now. Try again later.");
    const id = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString("hex");
    await pool.query("insert into public.ws_users (id, token_hash) values ($1, $2)", [id, sha256(token)]);
    return json(sessionFor(id, token));
  }
  if (method === "POST" && path === "/auth/v1/token") {
    await hit("token:ip:" + ip, LIMITS.tokenIp10m, 600);
    const body = await readJson(req);
    const token = String(body.refresh_token || body.token || "");
    if (!/^[a-f0-9]{32,200}$/i.test(token)) fail(401, "Invalid session");
    const r = await pool.query("select id from public.ws_users where token_hash = $1", [sha256(token)]);
    if (!r.rows.length) fail(401, "Session expired");
    return json(sessionFor(r.rows[0].id, token));
  }
  if (method === "POST" && path === "/auth/v1/logout") return json({});

  // ---- rpc
  if (method === "POST" && path === "/rest/v1/rpc/is_admin") {
    const u = await authUser(req);
    return json(await isAdmin(u && u.id));
  }
  if (method === "POST" && path === "/rest/v1/rpc/claim_admin") {
    const u = await requireUser(req);
    const body = await readJson(req);
    const code = String(body.code || "").trim().slice(0, 200);
    try {
      const r = await pool.query("select public.ws_claim_admin($1, $2) as ok", [u.id, code]);
      return json(!!(r.rows[0] && r.rows[0].ok));
    } catch (e) {
      fail(429, e.message || "Could not check the key");
    }
  }
  if (method === "POST" && path === "/rest/v1/rpc/bump_download") {
    await hit("bump:ip:" + ip, LIMITS.bumpIp10m, 600);
    await hit("bump:all", LIMITS.bumpGlobal10m, 600);
    const body = await readJson(req);
    if (!isUuid(body.p_id)) fail(400, "Bad mod id");
    await pool.query("update public.mods set downloads = downloads + 1 where id = $1 and current_version_id is not null and hidden = false", [body.p_id]);
    return json(null);
  }

  // ---- storage upload (client uploads raw bytes to its own folder)
  if (method === "POST" && path.startsWith("/storage/v1/object/")) {
    const u = await requireUser(req);
    const rel = decodeURIComponent(path.slice("/storage/v1/object/".length));
    const key = rel.startsWith(BUCKET + "/") ? rel.slice(BUCKET.length + 1) : rel;
    const objPath = safePath(key);
    if (!objPath) fail(400, "Invalid file path");
    if (!objPath.toLowerCase().startsWith(u.id.toLowerCase() + "/")) fail(403, "You can only upload to your own folder");
    const type = String(req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const isCode = /\/mod\.js$/i.test(objPath);
    if (!isCode && !IMG_OK[type]) fail(400, "Images must be PNG, WebP or JPG.");
    if (isCode && !["text/javascript", "application/javascript", "text/plain", ""].includes(type)) fail(400, "Mod files must be JavaScript.");
    const limit = isCode ? MAX_UPLOAD : MAX_IMG;
    const maxTxt = `${(limit / MB).toFixed(limit % MB ? 1 : 0)} MB`;
    if (Number(req.headers.get("content-length") || 0) > 8 * MB) fail(413, `File is too big (max ${maxTxt}).`);
    // Read the whole body first: replying before consuming it makes the gateway drop the connection.
    const buf = Buffer.from(await req.arrayBuffer());
    if (!buf.length) fail(400, "Empty file.");
    if (buf.length > limit) fail(413, `File is too big (max ${maxTxt}).`);
    await hit("upload:" + u.id, LIMITS.uploadsUserHour, 3600);
    // never overwrite an existing object
    try {
      await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: objPath }));
      fail(409, "That file already exists.");
    } catch (e) {
      if (e instanceof HttpError) throw e;
      // 404/NotFound is expected
    }
    // reserve the bytes under a lock, so concurrent uploads can never pass the quotas
    const modSeg = objPath.split("/")[1];
    const qc = await pool.connect();
    try {
      await qc.query("begin");
      await qc.query("select pg_advisory_xact_lock(hashtext('ws_files_budget'))");
      const uq = (await qc.query("select coalesce(sum(size_bytes),0)::bigint as bytes, count(*)::int as files from public.ws_files where owner = $1", [u.id])).rows[0];
      const gq = (await qc.query("select coalesce(sum(size_bytes),0)::bigint as bytes, count(*)::int as files from public.ws_files")).rows[0];
      if (Number(uq.bytes) + buf.length > LIMITS.userFileBytes) fail(413, "Your upload space is full. Delete one of your mods to free space.");
      if (Number(uq.files) >= LIMITS.userFiles) fail(413, "You reached the file limit for one account.");
      if (Number(gq.bytes) + buf.length > LIMITS.totalFileBytes || Number(gq.files) >= LIMITS.totalFiles)
        fail(503, "The Workshop storage is full right now. Try again later.");
      await qc.query("insert into public.ws_files (path, owner, mod_id, kind, size_bytes) values ($1,$2,$3,$4,$5)", [
        objPath,
        u.id,
        modSeg,
        isCode ? "code" : "image",
        buf.length,
      ]);
      await qc.query("commit");
    } catch (e) {
      try {
        await qc.query("rollback");
      } catch {}
      throw e;
    } finally {
      qc.release();
    }
    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: objPath,
          Body: buf,
          ContentType: isCode ? "text/javascript" : type,
          CacheControl: "public, max-age=31536000, immutable",
        }),
      );
    } catch (e) {
      await pool.query("delete from public.ws_files where path = $1", [objPath]).catch(() => {});
      throw e;
    }
    return json({ path: objPath });
  }

  // ---- browse mods
  if (method === "GET" && path === "/rest/v1/mods" && !url.searchParams.has("id") && url.searchParams.get("mine") !== "1") {
    const q = cleanStr(url.searchParams.get("q") || "", 80);
    const tag = cleanStr(url.searchParams.get("tag") || "", 20).toLowerCase();
    const sort = url.searchParams.get("sort") || "downloads";
    const limit = Math.max(1, Math.min(100, Number(url.searchParams.get("limit")) || 40));
    const order =
      sort === "rating"
        ? "m.rating_avg desc, m.rating_count desc, m.created_at desc"
        : sort === "newest"
          ? "m.created_at desc"
          : "m.downloads desc, m.created_at desc";
    const r = await pool.query(
      `select m.id, m.name, m.summary, m.tags, m.icon_path, m.downloads, m.author_name,
              m.rating_avg::float8 as rating_avg, m.rating_count,
              json_build_object('id', v.id, 'version', v.version) as cur
       from public.mods m join public.mod_versions v on v.id = m.current_version_id
       where m.hidden = false and m.current_version_id is not null
         and ($1 = '' or m.name ilike '%' || $1 || '%')
         and ($2 = '' or $2 = any(m.tags))
       order by ${order}
       limit $3`,
      [q, tag, limit],
    );
    return json(r.rows);
  }

  // ---- my mods
  if (method === "GET" && path === "/rest/v1/mods" && url.searchParams.get("mine") === "1") {
    const u = await requireUser(req);
    const r = await pool.query(
      `select m.id, m.name, m.summary, m.description, m.tags, m.icon_path, m.shots, m.downloads,
              m.hidden, m.current_version_id, m.author_name, m.rating_avg::float8 as rating_avg, m.rating_count,
              m.created_at, m.updated_at,
              coalesce((select json_agg(json_build_object('id', v.id, 'version', v.version, 'status', v.status,
                'reject_reason', v.reject_reason, 'created_at', v.created_at) order by v.created_at desc)
                from public.mod_versions v where v.mod_id = m.id), '[]'::json) as versions
       from public.mods m where m.author_id = $1 order by m.created_at desc`,
      [u.id],
    );
    return json(r.rows);
  }

  // ---- current versions for installed mods
  if (method === "GET" && path === "/rest/v1/mods/current") {
    const ids = String(url.searchParams.get("ids") || "")
      .split(",")
      .filter(isUuid)
      .slice(0, 200);
    if (!ids.length) return json({});
    const r = await pool.query(
      `select m.id, m.name, v.version, v.changelog
       from public.mods m join public.mod_versions v on v.id = m.current_version_id
       where m.id = any($1::uuid[]) and m.current_version_id is not null and m.hidden = false`,
      [ids],
    );
    const out = {};
    for (const row of r.rows) out[row.id] = { version: row.version, changelog: row.changelog, name: row.name };
    return json(out);
  }

  // ---- create mod
  if (method === "POST" && path === "/rest/v1/mods") {
    const u = await requireUser(req);
    const b = await readJson(req);
    const id = isUuid(b.id) ? b.id : crypto.randomUUID();
    const name = cleanStr(b.name, 60);
    const summary = cleanStr(b.summary, 140);
    const author = cleanStr(b.author_name, 32);
    const description = cleanStr(b.description, 4000);
    if (name.length < 3) fail(400, "Give the mod a name (3+ letters).");
    if (!summary) fail(400, "Write a short description.");
    if (author.length < 2) fail(400, "Type the name to show as the author.");
    const icon = b.icon_path && safePath(b.icon_path) ? b.icon_path : null;
    if (icon && !icon.toLowerCase().startsWith(u.id.toLowerCase() + "/")) fail(403, "Icon path must be in your folder");
    const shots = cleanShots(b.shots);
    for (const s of shots) if (!s.toLowerCase().startsWith(u.id.toLowerCase() + "/")) fail(403, "Screenshot path must be in your folder");
    await hit("createmod:" + u.id, LIMITS.createModUserHour, 3600);
    const mc = (await pool.query("select count(*)::int as n from public.mods where author_id = $1", [u.id])).rows[0].n;
    if (mc >= LIMITS.modsPerUser) fail(409, `You can have up to ${LIMITS.modsPerUser} mods. Delete one to upload another.`);
    const mt = (await pool.query("select count(*)::int as n from public.mods")).rows[0].n;
    if (mt >= LIMITS.totalMods) fail(503, "The Workshop is full right now. Try again later.");
    await pool.query(
      `insert into public.mods (id, author_id, author_name, name, summary, description, tags, icon_path, shots)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [id, u.id, author, name, summary, description, cleanTags(b.tags), icon, shots],
    );
    return json({ id }, 201);
  }

  // ---- mod by id: detail / patch / delete
  const modMatch = new RegExp(`^/rest/v1/mods/(${UUID})$`, "i").exec(path);
  if (modMatch) {
    const id = modMatch[1];
    if (method === "GET") {
      const u = await authUser(req);
      const admin = await isAdmin(u && u.id);
      const r = await pool.query(
        `select m.id, m.author_id, m.name, m.summary, m.description, m.tags, m.icon_path, m.shots, m.downloads,
                m.author_name, m.rating_avg::float8 as rating_avg, m.rating_count, m.hidden, m.current_version_id,
                m.created_at, m.updated_at,
                case when v.id is not null then json_build_object('id', v.id, 'version', v.version, 'changelog', v.changelog,
                  'code_path', v.code_path, 'size_bytes', v.size_bytes) end as cur
         from public.mods m left join public.mod_versions v on v.id = m.current_version_id
         where m.id = $1`,
        [id],
      );
      const m = r.rows[0];
      if (!m) fail(404, "Mod not found");
      if (!m.current_version_id || (m.hidden && !admin && !(u && u.id === m.author_id))) fail(404, "Mod not found");
      return json(m);
    }
    if (method === "PATCH") {
      const u = await requireUser(req);
      const admin = await isAdmin(u.id);
      const cur = (await pool.query("select * from public.mods where id = $1", [id])).rows[0];
      if (!canOwn(pool, cur, u.id, admin)) fail(403, "Not your mod");
      const b = await readJson(req);
      const sets = [];
      const vals = [];
      const add = (col, val) => {
        vals.push(val);
        sets.push(`${col} = $${vals.length}`);
      };
      if (b.name !== undefined) {
        const name = cleanStr(b.name, 60);
        if (name.length < 3) fail(400, "Name must be 3+ letters.");
        add("name", name);
      }
      if (b.summary !== undefined) {
        const sum = cleanStr(b.summary, 140);
        if (!sum) fail(400, "Short description is required.");
        add("summary", sum);
      }
      if (b.description !== undefined) add("description", cleanStr(b.description, 4000));
      if (b.tags !== undefined) add("tags", cleanTags(b.tags));
      if (b.hidden !== undefined) {
        if (!admin) fail(403, "Admins only");
        add("hidden", !!b.hidden);
      }
      if (!sets.length) fail(400, "Nothing to update");
      vals.push(id);
      await pool.query(`update public.mods set ${sets.join(", ")} where id = $${vals.length}`, vals);
      return json(null);
    }
    if (method === "DELETE") {
      const u = await requireUser(req);
      const admin = await isAdmin(u.id);
      const cur = (await pool.query("select * from public.mods where id = $1", [id])).rows[0];
      if (!canOwn(pool, cur, u.id, admin)) fail(403, "Not your mod");
      await pool.query("delete from public.mods where id = $1", [id]);
      await pool.query("delete from public.ws_files where owner = $1 and mod_id = $2", [cur.author_id, id]).catch(() => {});
      // best-effort object cleanup
      try {
        const listed = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: `${cur.author_id}/${id}/` }));
        for (const obj of listed.Contents || []) {
          if (obj.Key) await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: obj.Key }));
        }
      } catch (e) {
        console.warn("[workshop] object cleanup failed", e && e.message);
      }
      return json(null);
    }
  }

  // ---- add version
  if (method === "POST" && path === "/rest/v1/mod_versions") {
    const u = await requireUser(req);
    const b = await readJson(req);
    const modId = b.mod_id;
    if (!isUuid(modId)) fail(400, "Bad mod id");
    const mod = (await pool.query("select * from public.mods where id = $1", [modId])).rows[0];
    if (!mod || mod.author_id !== u.id) fail(403, "Not your mod");
    const version = String(b.version || "").trim();
    if (!VER_RE.test(version)) fail(400, "Version looks like 1.0.0.");
    const codePath = safePath(b.code_path);
    if (!codePath || !codePath.toLowerCase().startsWith(`${u.id}/${modId}/${version}/`.toLowerCase())) fail(400, "Bad code path");
    const size = Math.max(0, Math.min(MAX_CODE, Math.floor(Number(b.size_bytes) || 0)));
    await hit("version:" + u.id, LIMITS.versionsUserHour, 3600);
    const vc = (await pool.query("select count(*)::int as n from public.mod_versions where mod_id = $1", [modId])).rows[0].n;
    if (vc >= LIMITS.versionsPerMod) fail(409, `Each mod can have up to ${LIMITS.versionsPerMod} versions.`);
    const pc = (
      await pool.query("select count(*)::int as n from public.mod_versions v join public.mods m on m.id = v.mod_id where m.author_id = $1 and v.status = 'pending'", [u.id])
    ).rows[0].n;
    if (pc >= LIMITS.pendingPerUser) fail(429, `You already have ${LIMITS.pendingPerUser} versions waiting for review. Wait for an admin first.`);
    const vt = (await pool.query("select count(*)::int as n from public.mod_versions")).rows[0].n;
    if (vt >= LIMITS.totalVersions) fail(503, "The Workshop is full right now. Try again later.");
    const dup = await pool.query("select 1 from public.mod_versions where mod_id = $1 and version = $2", [modId, version]);
    if (dup.rows.length) fail(409, "That version number already exists. Use a new one.");
    // status is always forced to pending, whatever the client sends
    const r = await pool.query(
      `insert into public.mod_versions (mod_id, version, changelog, code_path, size_bytes, status)
       values ($1,$2,$3,$4,$5,'pending') returning id`,
      [modId, version, cleanStr(b.changelog, 1000), codePath, size],
    );
    return json({ id: r.rows[0].id }, 201);
  }

  // ---- delete version (owner; never the live one)
  const verDelMatch = new RegExp(`^/rest/v1/mod_versions/(${UUID})$`, "i").exec(path);
  if (verDelMatch && method === "DELETE") {
    const u = await requireUser(req);
    const admin = await isAdmin(u.id);
    const v = (await pool.query("select v.*, m.author_id, m.current_version_id from public.mod_versions v join public.mods m on m.id = v.mod_id where v.id = $1", [verDelMatch[1]])).rows[0];
    if (!v) fail(404, "Version not found");
    if (!admin && v.author_id !== u.id) fail(403, "Not your mod");
    if (v.current_version_id === v.id) fail(409, "Cannot delete the live version");
    await pool.query("delete from public.mod_versions where id = $1", [v.id]);
    const prefix = `${v.author_id}/${v.mod_id}/${v.version}/`;
    await pool.query("delete from public.ws_files where owner = $1 and path like $2", [v.author_id, prefix + "%"]).catch(() => {});
    try {
      const listed = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix }));
      for (const obj of listed.Contents || []) {
        if (obj.Key) await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: obj.Key }));
      }
    } catch (e) {
      console.warn("[workshop] version cleanup failed", e && e.message);
    }
    return json(null);
  }

  // ---- review queue
  if (method === "GET" && path === "/rest/v1/mod_versions/pending") {
    await requireAdmin(req);
    const r = await pool.query(
      `select v.id, v.version, v.changelog, v.code_path, v.size_bytes, v.created_at,
              json_build_object('id', m.id, 'name', m.name, 'summary', m.summary, 'author_name', m.author_name) as mod
       from public.mod_versions v join public.mods m on m.id = v.mod_id
       where v.status = 'pending' order by v.created_at asc limit 50`,
    );
    return json(r.rows);
  }

  // ---- approve / reject version
  const verMatch = new RegExp(`^/rest/v1/mod_versions/(${UUID})$`, "i").exec(path);
  if (verMatch && method === "PATCH") {
    await requireAdmin(req);
    const b = await readJson(req);
    const status = String(b.status || "");
    if (!["approved", "rejected"].includes(status)) fail(400, "Bad status");
    const reason = status === "rejected" ? cleanStr(b.reject_reason || "Rejected", 300) : null;
    const r = await pool.query(
      "update public.mod_versions set status = $1, reject_reason = $2 where id = $3 returning id, mod_id",
      [status, reason, verMatch[1]],
    );
    if (!r.rows.length) fail(404, "Version not found");
    return json(null);
  }

  // ---- reviews
  const revListMatch = new RegExp(`^/rest/v1/mods/(${UUID})/reviews$`, "i").exec(path);
  if (revListMatch) {
    const modId = revListMatch[1];
    if (method === "GET") {
      const u = await authUser(req);
      const r = await pool.query(
        `select id, author_name, rating, comment, created_at, user_id
         from public.mod_reviews where mod_id = $1 and (hidden = false or user_id = $2)
         order by created_at desc limit 20`,
        [modId, (u && u.id) || "00000000-0000-0000-0000-000000000000"],
      );
      return json(r.rows);
    }
    if (method === "POST") {
      const u = await requireUser(req);
      const b = await readJson(req);
      const rating = Math.round(Number(b.rating));
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail(400, "Pick 1 to 5 stars.");
      const comment = cleanStr(b.comment, 600);
      const author = cleanStr(b.author_name, 32);
      if (author.length < 2) fail(400, "Type the name to show next to your review.");
      const mod = (await pool.query("select id from public.mods where id = $1 and current_version_id is not null and hidden = false", [modId])).rows[0];
      if (!mod) fail(404, "This mod is not available.");
      await hit("review:" + u.id, LIMITS.reviewsUserHour, 3600);
      const rt = (await pool.query("select count(*)::int as n from public.mod_reviews")).rows[0].n;
      if (rt >= LIMITS.totalReviews) fail(503, "The Workshop is full right now. Try again later.");
      await pool.query(
        `insert into public.mod_reviews (mod_id, user_id, author_name, rating, comment)
         values ($1,$2,$3,$4,$5)
         on conflict (mod_id, user_id) do update set
           rating = excluded.rating, comment = excluded.comment, author_name = excluded.author_name, updated_at = now()`,
        [modId, u.id, author, rating, comment],
      );
      return json(null, 201);
    }
  }
  const revMineMatch = new RegExp(`^/rest/v1/mods/(${UUID})/reviews/mine$`, "i").exec(path);
  if (revMineMatch && method === "GET") {
    const u = await authUser(req);
    if (!u) return json(null);
    const r = await pool.query(
      "select id, rating, comment, author_name, hidden from public.mod_reviews where mod_id = $1 and user_id = $2 limit 1",
      [revMineMatch[1], u.id],
    );
    return json(r.rows[0] || null);
  }
  const revMatch = new RegExp(`^/rest/v1/mod_reviews/(${UUID})$`, "i").exec(path);
  if (revMatch) {
    const id = revMatch[1];
    if (method === "PATCH") {
      const admin = await isAdmin((await authUser(req))?.id);
      if (!admin) await requireAdmin(req);
      const b = await readJson(req);
      await pool.query("update public.mod_reviews set hidden = $1 where id = $2", [!!b.hidden, id]);
      return json(null);
    }
    if (method === "DELETE") {
      const u = await requireUser(req);
      const admin = await isAdmin(u.id);
      const r = (await pool.query("select id, user_id from public.mod_reviews where id = $1", [id])).rows[0];
      if (!r) fail(404, "Review not found");
      if (!admin && r.user_id !== u.id) fail(403, "Not your review");
      await pool.query("delete from public.mod_reviews where id = $1", [id]);
      return json(null);
    }
  }

  // ---- reports
  if (method === "POST" && path === "/rest/v1/reports") {
    const u = await requireUser(req);
    const b = await readJson(req);
    const reason = cleanStr(b.reason, 500);
    if (!reason) fail(400, "Say what is wrong.");
    let modId = isUuid(b.mod_id) ? b.mod_id : null;
    let reviewId = isUuid(b.review_id) ? b.review_id : null;
    if (reviewId) {
      const rv = (await pool.query("select id, mod_id from public.mod_reviews where id = $1", [reviewId])).rows[0];
      if (!rv) fail(404, "Review not found");
      modId = rv.mod_id;
    }
    if (modId) {
      const m = (await pool.query("select id from public.mods where id = $1", [modId])).rows[0];
      if (!m) fail(404, "Mod not found");
    }
    if (!modId) fail(400, "Bad report target");
    await hit("report:" + u.id, LIMITS.reportsUserHour, 3600);
    const rpT = (await pool.query("select count(*)::int as n from public.reports")).rows[0].n;
    if (rpT >= LIMITS.totalReports) fail(503, "The Workshop is full right now. Try again later.");
    await pool.query("insert into public.reports (mod_id, review_id, reason) values ($1,$2,$3)", [modId, reviewId, reason]);
    return json(null, 201);
  }
  if (method === "GET" && path === "/rest/v1/reports") {
    await requireAdmin(req);
    const r = await pool.query(
      `select r.id, r.reason, r.created_at, r.review_id,
              case when rv.id is not null then json_build_object('id', rv.id, 'author_name', rv.author_name, 'comment', rv.comment, 'hidden', rv.hidden) end as review,
              case when m.id is not null then json_build_object('id', m.id, 'name', m.name, 'author_name', m.author_name, 'hidden', m.hidden) end as mod
       from public.reports r
       left join public.mod_reviews rv on rv.id = r.review_id
       left join public.mods m on m.id = r.mod_id
       order by r.created_at desc limit 50`,
    );
    return json(r.rows);
  }

  fail(404, "Not found");
}

export default {
  async fetch(req) {
    const url = new URL(req.url);
    try {
      return await handle(req, url);
    } catch (e) {
      if (e instanceof HttpError) return json({ message: e.message }, e.status);
      console.error("[workshop] error", e);
      return json({ message: "Something went wrong. Try again." }, 500);
    }
  },
};
