// Central settings for the APK launcher (webview-app/android/app/src/main/assets/launcher).
// This launcher is only packaged inside the Android APK, not on the website.
// Edit this file to change the fallback build label, the storage figure or the changelog.
window.LAUNCHER_CONFIG = {
  // Fallback label shown when the offline copy has not been downloaded yet.
  build: "APK",
  // Total size of the game files in bytes (offline-manifest.json -> "bytes").
  storageBytes: 485191815,
  // Native endpoint served by MainActivity: { version, local } of the downloaded copy.
  statusUrl: "status.json",
  // Version marker published on every push to main.
  updateUrl:
    "https://raw.githubusercontent.com/LordCrazyerOfLife/NaBlooLife-Overhaul/main/offline/update.json",
  // Game page opened by ENTER (same origin as the launcher, so the saves are shared).
  gameUrl: "https://www.nabloolife.com/game.html?local=1",
  // Recent changes shown in the CHANGES block.
  changelog: [
    "Fixed save export and import; life summaries stay accurate.",
    "Fixed pregnancy so the baby arrives for both parents.",
    "Fixed wedding invitations at age 5 and under-18 proposals.",
    "Fixed phone screen ratio (Display Fix no longer shrinks the game).",
    "Android app updates itself and keeps an offline copy of the game.",
  ],
};
