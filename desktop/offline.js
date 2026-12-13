// Network and zip helpers for the offline copy of the game (no Electron here, so it can be tested).
const http = require("node:http");
const https = require("node:https");
const fs = require("node:fs");
const path = require("node:path");
const extract = require("extract-zip");

// written by .github/workflows/build-all.yml on every push to main (raw.githubusercontent sends CORS *)
const META_URL =
  "https://raw.githubusercontent.com/LordCrazyerOfLife/NaBlooLife-Overhaul/main/offline/update.json";

// GET that follows redirects (the release download goes through several of them)
function get(url, depth = 0) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https:") ? https : http;
    const req = mod.get(
      url,
      { headers: { "user-agent": "NaBlooLife-desktop", "cache-control": "no-store" } },
      (res) => {
        const code = res.statusCode || 0;
        if (code >= 300 && code < 400 && res.headers.location && depth < 5) {
          res.resume();
          get(new URL(res.headers.location, url).toString(), depth + 1).then(resolve, reject);
          return;
        }
        if (code !== 200) {
          res.resume();
          reject(new Error("HTTP " + code));
          return;
        }
        resolve(res);
      },
    );
    req.on("error", reject);
    req.setTimeout(60000, () => req.destroy(new Error("timeout")));
  });
}

function readAll(stream) {
  return new Promise((resolve, reject) => {
    const parts = [];
    stream.on("data", (c) => parts.push(c));
    stream.on("end", () => resolve(Buffer.concat(parts).toString("utf8")));
    stream.on("error", reject);
  });
}

async function downloadTo(url, dest) {
  const res = await get(url);
  await new Promise((resolve, reject) => {
    const out = fs.createWriteStream(dest);
    res.on("error", reject);
    out.on("error", reject);
    out.on("finish", () => resolve(dest));
    res.pipe(out);
  });
  return dest;
}

// the newest published build: { version, url }
async function fetchMarker(url = META_URL) {
  const marker = JSON.parse(await readAll(await get(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now())));
  if (!marker || !marker.version || !marker.url) throw new Error("marker without version/url");
  return marker;
}

// www.zip keeps game.html at its root. A zip that wraps everything in one folder is
// flattened, because the game page has to sit where the local server looks for it.
async function extractZip(zip, dir) {
  await extract(zip, { dir });
  if (fs.existsSync(path.join(dir, "game.html"))) return dir;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  if (entries.length === 1 && entries[0].isDirectory()) {
    const inner = path.join(dir, entries[0].name);
    if (fs.existsSync(path.join(inner, "game.html"))) {
      for (const name of fs.readdirSync(inner)) fs.renameSync(path.join(inner, name), path.join(dir, name));
      fs.rmdirSync(inner);
      return dir;
    }
  }
  throw new Error("zip without game.html");
}

module.exports = { META_URL, get, readAll, downloadTo, fetchMarker, extractZip };
