// Electron main process for the desktop builds (Windows, Linux, macOS).
//
// The app works as a launcher:
//   1. it opens the live site (https://www.nabloolife.com/game.html);
//   2. in the background it downloads the newest offline bundle (www.zip) and unpacks it
//      into the user folder;
//   3. when there is no internet it opens that local copy instead (or the copy that ships
//      inside the installer if nothing was downloaded yet).
//
// The local copy is served from a small HTTP server on 127.0.0.1 and not from file://,
// because fetch/XHR and localStorage behave the same as on the site.
const { app, BrowserWindow, Menu, net, shell } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { downloadTo, fetchMarker, extractZip } = require("./offline");

// the copy that ships inside the installer: the game as it was on the day of the build
const PACKED = path.join(__dirname, "www");

const SITE_ORIGIN = "https://www.nabloolife.com";
const SITE_URL = SITE_ORIGIN + "/game.html";

const UPDATE_DELAY = 8000; // let the game start first

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".tsv": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

const userFile = (name) => path.join(app.getPath("userData"), name);
const bundleDir = () => userFile("game");
const versionFile = () => userFile("game-version.txt");

// the downloaded copy if there is one, the packed copy otherwise
function gameRoot() {
  const local = bundleDir();
  if (fs.existsSync(path.join(local, "game.html"))) return local;
  return PACKED;
}

function installedVersion() {
  try {
    return fs.readFileSync(versionFile(), "utf8").trim();
  } catch {
    return "";
  }
}

// Serves gameRoot() on 127.0.0.1 with a random free port.
function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const root = gameRoot();
      let pathname = "/game.html";
      try {
        pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      } catch {
        // keep the default page
      }
      if (pathname === "/") pathname = "/game.html";
      const file = path.normalize(path.join(root, pathname));
      if (!file.startsWith(root)) {
        res.writeHead(403, { "content-type": "text/plain" });
        res.end("Forbidden");
        return;
      }
      fs.readFile(file, (err, data) => {
        if (err) {
          res.writeHead(404, { "content-type": "text/plain" });
          res.end("Not found: " + pathname);
          return;
        }
        res.writeHead(200, {
          "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
          "cache-control": "no-cache",
        });
        res.end(data);
      });
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

// ---------- offline copy ----------

// Downloads the newest www.zip, unpacks it next to the user data and keeps the version.
// The game keeps running from wherever it is now: the new copy is used on the next launch
// or as soon as the site cannot be reached.
let updating = false;
async function refreshOfflineCopy() {
  if (updating) return;
  updating = true;
  const tmpZip = userFile("www.zip");
  const tmpDir = userFile("game.tmp");
  try {
    const marker = await fetchMarker();
    if (String(marker.version) === installedVersion()) {
      console.log("[offline] already on", marker.version);
      return;
    }
    console.log("[offline] downloading", marker.version);
    await downloadTo(marker.url, tmpZip);
    fs.rmSync(tmpDir, { recursive: true, force: true });
    await extractZip(tmpZip, tmpDir);
    fs.rmSync(bundleDir(), { recursive: true, force: true });
    fs.renameSync(tmpDir, bundleDir());
    fs.writeFileSync(versionFile(), String(marker.version));
    console.log("[offline] ready:", marker.version);
  } catch (e) {
    console.error("[offline] skipped:", (e && e.message) || e);
  } finally {
    fs.rmSync(tmpZip, { force: true });
    fs.rmSync(tmpDir, { recursive: true, force: true });
    updating = false;
  }
}

// ---------- window ----------

function loadBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(userFile("window.json"), "utf8"));
    if (b && Number.isFinite(b.width) && Number.isFinite(b.height)) return b;
  } catch {
    // first run or a broken file: fall back to the default size
  }
  return { width: 1280, height: 820 };
}

function saveBounds(win) {
  if (!win || win.isDestroyed()) return;
  try {
    fs.writeFileSync(userFile("window.json"), JSON.stringify(win.getNormalBounds()));
  } catch {
    // the window size is a nicety, not a requirement
  }
}

const localURL = (port) => `http://127.0.0.1:${port}/game.html`;

async function loadOnline(win) {
  try {
    await win.loadURL(SITE_URL);
    return true;
  } catch (e) {
    console.error("[launcher] site failed:", (e && e.message) || e);
    return false;
  }
}

function createWindow(port) {
  const bounds = loadBounds();
  const win = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: "#1d3a6b",
    autoHideMenuBar: process.platform !== "darwin",
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  win.once("ready-to-show", () => win.show());
  win.on("close", () => saveBounds(win));
  // links outside the game open in the real browser, never inside the game window
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (url.startsWith(`http://127.0.0.1:${port}/`) || url.startsWith(SITE_ORIGIN + "/")) return;
    event.preventDefault();
    if (/^https?:/i.test(url)) shell.openExternal(url);
  });

  const menu = Menu.buildFromTemplate([
    ...(process.platform === "darwin" ? [{ role: "appMenu" }] : []),
    {
      label: "Game",
      submenu: [
        { label: "Play online", accelerator: "CmdOrCtrl+1", click: () => loadOnline(win) },
        {
          label: "Play the offline copy",
          accelerator: "CmdOrCtrl+2",
          click: () => win.loadURL(localURL(port)),
        },
        { type: "separator" },
        { label: "Download the newest copy now", click: () => refreshOfflineCopy() },
        { type: "separator" },
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: process.platform === "darwin" ? "close" : "quit" },
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);

  // online first, local copy when there is no internet
  (async () => {
    const online = net.isOnline();
    if (online && (await loadOnline(win))) return;
    console.log("[launcher] opening the offline copy");
    await win.loadURL(localURL(port));
  })();

  return win;
}

// one game window only: a second launch focuses the first one
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let server = null;
  let win = null;

  app.on("second-instance", () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(async () => {
    const port = await startServer();
    server = port;
    win = createWindow(port);
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) win = createWindow(server);
    });
    // keep the newest copy on disk while the player plays online
    setTimeout(() => {
      if (net.isOnline()) refreshOfflineCopy();
    }, UPDATE_DELAY);
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
