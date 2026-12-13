// Electron main process for the desktop builds (Windows, Linux, macOS).
// The game is a plain web app, so it is served from a small local HTTP server instead of
// file:// (fetch/XHR and localStorage behave the same as on the site).
const { app, BrowserWindow, shell } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const WWW = path.join(__dirname, "www");
const STATE_FILE = () => path.join(app.getPath("userData"), "window.json");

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

// Serves desktop/www on 127.0.0.1 with a random free port.
function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let pathname = "/game.html";
      try {
        pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      } catch {
        // keep the default page
      }
      if (pathname === "/") pathname = "/game.html";
      const file = path.normalize(path.join(WWW, pathname));
      if (!file.startsWith(WWW)) {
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

function loadBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(STATE_FILE(), "utf8"));
    if (b && Number.isFinite(b.width) && Number.isFinite(b.height)) return b;
  } catch {
    // first run or a broken file: fall back to the default size
  }
  return { width: 1280, height: 820 };
}

function saveBounds(win) {
  if (!win || win.isDestroyed()) return;
  try {
    const b = win.getNormalBounds();
    fs.writeFileSync(STATE_FILE(), JSON.stringify(b));
  } catch {
    // the window size is a nicety, not a requirement
  }
}

async function createWindow(port) {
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
  // links to the web open in the real browser, never inside the game window
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(`http://127.0.0.1:${port}/`)) {
      event.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });
  win.webContents.on("did-fail-load", (_e, code, desc, url) => {
    console.error("load failed", code, desc, url);
  });

  await win.loadURL(`http://127.0.0.1:${port}/game.html`);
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
    win = await createWindow(port);
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow(server);
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
