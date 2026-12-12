// Thin iOS shell: downloads the whole game once, then the app runs it from the phone.
// The game bundle is a zip of mobile/www (workflow "Offline bundle"), served from the "latest" release.
const ZIP_URL =
  "https://github.com/LordCrazyerOfLife/NaBlooLife-Overhaul/releases/download/latest/www.zip";
const SITE = "https://www.nabloolife.com/game.html";
// the "Offline bundle" workflow writes this on every push to main (raw.githubusercontent sends CORS *)
const META =
  "https://raw.githubusercontent.com/LordCrazyerOfLife/NaBlooLife-Overhaul/main/offline/update.json";

const $ = (id) => document.getElementById(id);

// the plugin ships as capgo-updater.js (a plain script); it lands on Capacitor.Plugins and on its own global
function updater() {
  const C = window.Capacitor;
  return (
    (C && C.Plugins && C.Plugins.CapacitorUpdater) ||
    (window.capacitorCapacitorUpdater && window.capacitorCapacitorUpdater.CapacitorUpdater) ||
    null
  );
}

function status(text) {
  $("status").textContent = text;
}
function bar(percent) {
  const p = Math.max(0, Math.min(100, percent || 0));
  $("bar").style.width = p + "%";
}
function buttons(enabled) {
  $("download").disabled = !enabled;
  $("online").disabled = !enabled;
}

async function boot() {
  const U = updater();

  // tell the updater this bundle works; without this call it rolls back to the previous one
  if (U) {
    try {
      await U.notifyAppReady();
    } catch (e) {}
  }

  $("download").addEventListener("click", install);
  $("online").addEventListener("click", () => {
    location.href = SITE;
  });

  if (!U) {
    status("The offline updater is missing from this build. Use \"Play online instead\".");
    $("download").style.display = "none";
    return;
  }

  // a finished download that never got activated: activate it now
  try {
    const next = await U.next();
    if (next && next.id) {
      status("Installing the downloaded game…");
      buttons(false);
      await U.set({ id: next.id });
      return;
    }
  } catch (e) {}

  status(
    navigator.onLine
      ? "Connect once to download the game. After that it works without internet."
      : "No internet yet. Connect once to download the game.",
  );
  buttons(true);
}

// newest published version; the app uses the same numbers, so it never downloads the same build twice
async function remoteMeta() {
  try {
    const res = await fetch(META + "?t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) return null;
    const d = await res.json();
    return d && d.version && d.url ? d : null;
  } catch (e) {
    return null;
  }
}

async function install() {
  const U = updater();
  buttons(false);
  bar(0);
  status("Downloading the game… keep the app open.");

  try {
    U.addListener("download", (info) => {
      if (info && typeof info.percent === "number") {
        bar(info.percent);
        status("Downloading the game… " + Math.round(info.percent) + "%");
      }
    });
  } catch (e) {}

  try {
    const remote = await remoteMeta();
    // any version above the built-in one works; the number only has to grow
    const version = remote ? remote.version : "2.0." + (Math.floor(Date.now() / 1000) % 1000000);
    const bundle = await U.download({ url: remote ? remote.url : ZIP_URL, version });
    status("Unpacking the game… this takes a minute.");
    bar(100);
    await U.set({ id: bundle.id });
  } catch (e) {
    status("Download failed: " + ((e && e.message) || e) + ". Check the connection and try again.");
    buttons(true);
  }
}

window.addEventListener("online", () => {
  if ($("download").disabled) return;
  status("Connected. Tap \"Download the game\".");
});
document.addEventListener("DOMContentLoaded", boot);
