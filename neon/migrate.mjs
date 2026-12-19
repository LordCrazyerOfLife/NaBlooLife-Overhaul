// Applies neon/schema.sql to the linked branch and sets the workshop admin key.
// Usage: node neon/migrate.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import pg from "pg";

const root = path.resolve(import.meta.dirname, "..");
const envFile = path.join(root, ".env.local");
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}
loadEnv(envFile);
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL_UNPOOLED is missing. Run: neon env pull");
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: url, max: 2 });
const client = await pool.connect();
try {
  await client.query("begin");
  await client.query(fs.readFileSync(path.join(root, "neon", "schema.sql"), "utf8"));
  // Admin key: keep an existing key unless ADMIN_CODE is given; otherwise mint one.
  const given = process.env.ADMIN_CODE || process.argv[2] || "";
  const { rows } = await client.query("select code_hash from public.admin_secret where id = 1");
  let adminKey = given;
  if (!rows.length) {
    if (!adminKey) adminKey = crypto.randomBytes(24).toString("base64url");
    await client.query("select public.ws_set_admin_code($1)", [adminKey]);
    fs.writeFileSync(path.join(root, ".neon-admin-key.txt"), adminKey + "\n", { mode: 0o600 });
    console.log("Admin key created and saved to .neon-admin-key.txt (local only, not tracked).");
  } else if (given) {
    await client.query("select public.ws_set_admin_code($1)", [given]);
    fs.writeFileSync(path.join(root, ".neon-admin-key.txt"), given + "\n", { mode: 0o600 });
    console.log("Admin key updated and saved to .neon-admin-key.txt.");
  } else {
    console.log("Admin key already set; kept as is.");
  }
  await client.query("commit");
  const t = await client.query("select table_name from information_schema.tables where table_schema='public' and table_name in ('ws_users','ws_admins','mods','mod_versions','mod_reviews','reports','admin_secret','admin_attempts','ws_files','ws_events') order by 1");
  console.log("Tables:", t.rows.map((r) => r.table_name).join(", "));
} catch (e) {
  await client.query("rollback").catch(() => {});
  console.error("Migration failed:", e.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
