package com.nabloolife.webview;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

// Light WebView shell (~1 MB APK) with automatic updates and offline play.
// On every launch it reads offline/update.json on main. When the version changed, it downloads www.zip
// (the whole game) in the background and extracts it into the app storage. The next launch serves the
// game from that copy, so it works without internet. If there is no copy yet, the live site opens while
// the copy downloads in the background. No reinstall is needed when the web changes.
//
// Launcher: it is hosted on the site (https://www.nabloolife.com/launcher/index.html) so it updates
// without a new APK. Load order: remote launcher -> cached copy (filesDir/launcher-cache, written only
// after all four files download correctly) -> packaged fallback (assets/launcher). The launcher cache is
// separate from the downloaded game bundle (filesDir/bundle/www, www.zip). ENTER still opens
// /game.html?local=1 on the same origin, so the saves stay in the same place.
public class MainActivity extends Activity {
    private static final String HOST = "www.nabloolife.com";
    private static final String SITE_HOST = "nabloolife.com";
    private static final String LAUNCHER_DIR = "/__launcher/";
    private static final String REMOTE_LAUNCHER_DIR = "/launcher/";
    private static final String LAUNCHER_BASE = "https://" + HOST + REMOTE_LAUNCHER_DIR;
    private static final String START_URL = LAUNCHER_BASE + "index.html?app=1";
    private static final String[] LAUNCHER_FILES = {"index.html", "style.css", "launcher.js", "config.js"};
    private static final String MARKER_URL =
            "https://raw.githubusercontent.com/LordCrazyerOfLife/NaBlooLife-Overhaul/main/offline/update.json";
    private static final String FALLBACK_ZIP =
            "https://github.com/LordCrazyerOfLife/NaBlooLife-Overhaul/releases/download/latest/www.zip";

    private WebView web;
    private File bundleDir;
    private File wwwDir;
    private boolean useLocal;
    private File launcherCacheDir;
    private String launcherMode; // null = not chosen yet, "remote", "cache" or "asset"
    private final Map<String, byte[]> launcherRemote = new HashMap<String, byte[]>();
    private final Object launcherLock = new Object();
    // host of the page on screen; it is null for any page that is not our own https site.
    // FLNative (save export) only works while this is set (the game and the launcher).
    private volatile String trustedHost;
    private static final int REQ_FILE = 4101;
    private static final int REQ_WRITE = 4102;
    private ValueCallback<Uri[]> filePathCallback;
    private final AtomicBoolean syncing = new AtomicBoolean(false);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);

        bundleDir = new File(getFilesDir(), "bundle");
        wwwDir = new File(bundleDir, "www");
        launcherCacheDir = new File(getFilesDir(), "launcher-cache");
        useLocal = hasBundle();

        // Requests made from a service worker do not reach WebViewClient.shouldInterceptRequest on Android.
        // Route them through the same handler so the launcher and the local copy still load.
        try {
            ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                    return serve(request);
                }
            });
        } catch (Exception ignored) {
        }

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setAllowFileAccess(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return serve(request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // stay on the official https site; other links open in the system browser
                return handleNavigation(request == null ? null : request.getUrl());
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                trustedHost = hostOf(url);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (!hasBundle()) startSync();
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                // Never leave a blank screen: if a page cannot load (for example the game without an
                // offline copy and without internet), show the small offline page with a Retry link.
                try {
                    if (request != null && request.isForMainFrame()) {
                        String url = request.getUrl() == null ? "" : request.getUrl().toString();
                        if (!url.contains(REMOTE_LAUNCHER_DIR) && !url.contains(LAUNCHER_DIR)) {
                            view.loadDataWithBaseURL("https://" + HOST + "/", offlinePage(), "text/html", "utf-8", null);
                        }
                    }
                } catch (Exception ignored) {
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    try { filePathCallback.onReceiveValue(null); } catch (Exception ignored) {}
                }
                filePathCallback = callback;
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    // No MIME filter: mod .js files, images and .zip packs come with many
                    // different types, and a filter greys out or hides the file the player needs.
                    i.setType("*/*");
                    startActivityForResult(i, REQ_FILE);
                    return true;
                } catch (Exception e) {
                    try {
                        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                        i.addCategory(Intent.CATEGORY_OPENABLE);
                        i.setType("*/*");
                        startActivityForResult(Intent.createChooser(i, "Pick a file"), REQ_FILE);
                        return true;
                    } catch (Exception e2) {
                        filePathCallback = null;
                        return false;
                    }
                }
            }
        });
        web.addJavascriptInterface(new NativeBridge(), "FLNative");
        setContentView(web);
        immersive();
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            try { requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_WRITE); } catch (Exception ignored) {}
        }

        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) {
            // The launcher URL always has an answer: remote, its cached copy or the packaged fallback.
            // So even without internet the launcher opens (and the offline game stays reachable).
            web.loadUrl(START_URL);
        }
        startSync();
    }

    // Shared by page requests and service-worker requests.
    private WebResourceResponse serve(WebResourceRequest request) {
        if (request == null || request.getUrl() == null) return null;
        Uri u = request.getUrl();
        String host = u.getHost();
        String path = u.getPath();
        if (path != null && isSiteHost(host)) {
            if (path.equals(LAUNCHER_DIR + "status.json") || path.equals(REMOTE_LAUNCHER_DIR + "status.json"))
                return statusJson();
            if (path.startsWith(REMOTE_LAUNCHER_DIR)) {
                // Remote launcher -> cached remote copy -> packaged fallback (assets/launcher)
                WebResourceResponse r = serveRemoteLauncher(path.substring(REMOTE_LAUNCHER_DIR.length()));
                if (r != null) return r;
            } else if (path.startsWith(LAUNCHER_DIR)) {
                // Legacy path of the packaged fallback launcher
                WebResourceResponse r = serveAsset(path.substring(LAUNCHER_DIR.length()));
                if (r != null) return r;
            }
        }
        if (!useLocal) return null;
        return serveLocal(u);
    }

    // ------------------------------------------------------------ navigation + origin checks
    private static boolean isSiteHost(String host) {
        if (host == null) return false;
        host = host.toLowerCase(Locale.US);
        return host.equals(HOST) || host.equals(SITE_HOST);
    }

    // Host of a loaded page when it is our own https site; null for anything else.
    private static String hostOf(String url) {
        try {
            if (url == null) return null;
            Uri u = Uri.parse(url);
            if (u.getScheme() == null || !u.getScheme().equalsIgnoreCase("https")) return null;
            String h = u.getHost();
            if (h == null) return null;
            h = h.toLowerCase(Locale.US);
            return isSiteHost(h) ? h : null;
        } catch (Exception e) {
            return null;
        }
    }

    // true = do not load the URL in the WebView. Only https pages of the official site may load here;
    // links to other http(s) sites open in the system browser (FLNative never reaches those pages).
    private boolean handleNavigation(Uri u) {
        if (u == null) return true;
        String scheme = u.getScheme();
        if (scheme != null && scheme.equalsIgnoreCase("about") && "about:blank".equalsIgnoreCase(u.toString()))
            return false;
        if (scheme == null || (!scheme.equalsIgnoreCase("https") && !scheme.equalsIgnoreCase("http"))) return true;
        if (isSiteHost(u.getHost())) return !scheme.equalsIgnoreCase("https");
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception ignored) {
        }
        return true;
    }

    // ------------------------------------------------------------ launcher (remote -> cache -> packaged fallback)
    private static boolean validLauncherName(String name) {
        if (name == null || name.length() == 0 || name.length() > 64 || name.startsWith(".")) return false;
        for (int i = 0; i < name.length(); i++) {
            char c = name.charAt(i);
            boolean ok = (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9')
                    || c == '.' || c == '-' || c == '_';
            if (!ok) return false;
        }
        return true;
    }

    // Name of the packaged fallback file for a launcher file name.
    private static String assetNameFor(String name) {
        if ("style.css".equals(name)) return "launcher.css";
        if ("config.js".equals(name)) return "launcher-config.js";
        return name;
    }

    // A downloaded or cached file is only accepted when it looks like the real launcher file.
    private static boolean validLauncherFile(String name, byte[] b) {
        if (b == null || b.length == 0 || b.length > 512 * 1024) return false;
        String t = new String(b, StandardCharsets.UTF_8);
        if (name == null) return false;
        if (name.endsWith(".html")) return t.toLowerCase(Locale.US).contains("<html") && t.contains("enterBtn");
        if (name.equals("launcher.js")) return t.contains("FL_LAUNCHER");
        if (name.equals("config.js")) return t.contains("LAUNCHER_CONFIG");
        return t.trim().length() > 0;
    }

    // Picks the launcher source once per launch. Runs on a WebView background thread (network I/O is ok).
    private void chooseLauncher() {
        synchronized (launcherLock) {
            if (launcherMode != null) return;
            Map<String, byte[]> fresh = null;
            if (isOnline()) {
                try {
                    Map<String, byte[]> got = new HashMap<String, byte[]>();
                    for (String name : LAUNCHER_FILES) {
                        byte[] b = fetchLauncherFile(name);
                        if (!validLauncherFile(name, b)) throw new IOException("invalid " + name);
                        got.put(name, b);
                    }
                    fresh = got;
                } catch (Exception e) {
                    // remote launcher unavailable (offline, server down, bad files): use cache or fallback
                    fresh = null;
                }
            }
            if (fresh != null) {
                launcherRemote.putAll(fresh);
                saveLauncherCache(fresh);
                launcherMode = "remote";
            } else if (hasLauncherCache()) {
                launcherMode = "cache";
            } else {
                launcherMode = "asset";
            }
        }
    }

    // Serves /launcher/<name>: remote first, then the cached remote copy, then the packaged fallback.
    private WebResourceResponse serveRemoteLauncher(String name) {
        if (!validLauncherName(name)) return null;
        chooseLauncher();
        String mode = launcherMode;
        byte[] data = null;
        if ("remote".equals(mode)) {
            synchronized (launcherLock) {
                data = launcherRemote.get(name);
            }
            if (data == null && isOnline()) {
                // extra file requested by the remote launcher (not one of the four core files): fetch it
                try {
                    byte[] b = fetchLauncherFile(name);
                    if (b != null && b.length > 0 && b.length <= 512 * 1024) data = b;
                } catch (Exception ignored) {
                }
            }
        }
        if (data == null && !"asset".equals(mode)) data = readLauncherCache(name);
        if (data == null) data = readAsset(assetNameFor(name));
        if (data == null) return null;
        return bytesResponse(name, data);
    }

    private static WebResourceResponse bytesResponse(String name, byte[] data) {
        String mime = mimeOf(name);
        String enc = isTextMime(mime) ? "utf-8" : null;
        Map<String, String> headers = new HashMap<String, String>();
        headers.put("Cache-Control", "no-cache, no-store, must-revalidate");
        headers.put("Pragma", "no-cache");
        return new WebResourceResponse(mime, enc, 200, "OK", headers,
                new java.io.ByteArrayInputStream(data));
    }

    // Packaged fallback launcher (assets/launcher): only plain names are accepted.
    private WebResourceResponse serveAsset(String name) {
        byte[] data = readAsset(name);
        if (data == null) return null;
        return bytesResponse(name, data);
    }

    private byte[] readAsset(String name) {
        if (!validLauncherName(name)) return null;
        InputStream in = null;
        try {
            in = getAssets().open("launcher/" + name);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            return bo.toByteArray();
        } catch (IOException e) {
            return null;
        } finally {
            if (in != null) try { in.close(); } catch (IOException ignored) {
            }
        }
    }

    // Cached remote launcher copy (filesDir/launcher-cache), separate from the game bundle.
    private byte[] readLauncherCache(String name) {
        if (!validLauncherName(name) || launcherCacheDir == null) return null;
        File f = new File(launcherCacheDir, name);
        FileInputStream in = null;
        try {
            String base = launcherCacheDir.getCanonicalPath();
            String fp = f.getCanonicalPath();
            if (!fp.startsWith(base + File.separator) || !f.isFile() || f.length() <= 0) return null;
            in = new FileInputStream(f);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            return bo.toByteArray();
        } catch (IOException e) {
            return null;
        } finally {
            if (in != null) try { in.close(); } catch (IOException ignored) {
            }
        }
    }

    private boolean hasLauncherCache() {
        if (launcherCacheDir == null) return false;
        for (String name : LAUNCHER_FILES) {
            if (!validLauncherFile(name, readLauncherCache(name))) return false;
        }
        return true;
    }

    // Writes the remote set to a temporary folder and swaps it in only when every file was written.
    private void saveLauncherCache(Map<String, byte[]> files) {
        if (launcherCacheDir == null) return;
        File parent = launcherCacheDir.getParentFile();
        if (parent == null) return;
        File next = new File(parent, launcherCacheDir.getName() + ".next");
        File old = new File(parent, launcherCacheDir.getName() + ".old");
        try {
            deleteTree(next);
            if (!next.mkdirs()) return;
            for (Map.Entry<String, byte[]> e : files.entrySet()) {
                if (!validLauncherName(e.getKey())) continue;
                FileOutputStream out = new FileOutputStream(new File(next, e.getKey()));
                try {
                    out.write(e.getValue());
                    out.flush();
                } finally {
                    out.close();
                }
            }
            deleteTree(old);
            if (launcherCacheDir.exists() && !launcherCacheDir.renameTo(old)) deleteTree(launcherCacheDir);
            if (!next.renameTo(launcherCacheDir)) {
                if (old.exists()) old.renameTo(launcherCacheDir);
                deleteTree(next);
                return;
            }
            deleteTree(old);
        } catch (Exception e) {
            deleteTree(next);
        }
    }

    // Downloads one launcher file. Only https://www.nabloolife.com/launcher/<name> and redirects inside it.
    private static byte[] fetchLauncherFile(String name) throws IOException {
        if (!validLauncherName(name)) throw new IOException("bad name");
        String u = LAUNCHER_BASE + name + "?v=" + System.currentTimeMillis();
        for (int hop = 0; hop < 4; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setConnectTimeout(3500);
            c.setReadTimeout(4500);
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache, no-store");
            c.setRequestProperty("User-Agent", "NaBlooLife-Android");
            InputStream in = null;
            try {
                int code = c.getResponseCode();
                if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                    String loc = c.getHeaderField("Location");
                    if (loc == null) throw new IOException("redirect without location");
                    URL next = new URL(new URL(u), loc);
                    if (!"https".equalsIgnoreCase(next.getProtocol()) || !HOST.equalsIgnoreCase(next.getHost())
                            || next.getPath() == null || !next.getPath().startsWith(REMOTE_LAUNCHER_DIR))
                        throw new IOException("redirect outside the launcher");
                    u = next.toString();
                    continue;
                }
                if (code != 200) throw new IOException("HTTP " + code);
                in = new BufferedInputStream(c.getInputStream(), 16384);
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) {
                    bo.write(buf, 0, n);
                    if (bo.size() > 512 * 1024) throw new IOException("launcher file too big");
                }
                return bo.toByteArray();
            } finally {
                if (in != null) try { in.close(); } catch (IOException ignored) {
                }
                c.disconnect();
            }
        }
        throw new IOException("too many redirects");
    }

    // Installed copy for the launcher: version of the downloaded bundle and whether it exists.
    private WebResourceResponse statusJson() {
        try {
            String version = readVersion().replace("\\", "").replace("\"", "");
            boolean local = hasBundle();
            String json = "{\"version\":\"" + version + "\",\"local\":" + (local ? "true" : "false") + "}";
            Map<String, String> headers = new HashMap<String, String>();
            headers.put("Cache-Control", "no-cache");
            return new WebResourceResponse("application/json", "utf-8", 200, "OK", headers,
                    new java.io.ByteArrayInputStream(json.getBytes("UTF-8")));
        } catch (Exception e) {
            return null;
        }
    }

    // ------------------------------------------------------------ local copy
    private boolean hasBundle() {
        return wwwDir != null && new File(wwwDir, "game.html").isFile();
    }

    // Serves a downloaded game file for www.nabloolife.com; anything else goes to the network.
    private WebResourceResponse serveLocal(Uri u) {
        String host = u.getHost();
        if (host == null || (!host.equals(HOST) && !host.equals("nabloolife.com"))) return null;
        String path = u.getPath();
        if (path == null || path.length() == 0 || path.equals("/")) path = "/index.html";
        if (path.contains("..")) return null;
        String rel = path.startsWith("/") ? path.substring(1) : path;
        File f = new File(wwwDir, rel);
        try {
            String base = wwwDir.getCanonicalPath();
            String fp = f.getCanonicalPath();
            if (!fp.startsWith(base + File.separator)) return null;
        } catch (IOException e) {
            return null;
        }
        if (!f.isFile()) return null;
        try {
            FileInputStream in = new FileInputStream(f);
            String mime = mimeOf(rel);
            String enc = isTextMime(mime) ? "utf-8" : null;
            Map<String, String> headers = new HashMap<String, String>();
            headers.put("Cache-Control", "no-cache");
            return new WebResourceResponse(mime, enc, 200, "OK", headers, in);
        } catch (IOException e) {
            return null;
        }
    }

    private static String mimeOf(String name) {
        int i = name.lastIndexOf('.');
        String ext = i >= 0 ? name.substring(i + 1).toLowerCase(Locale.US) : "";
        if (ext.equals("css")) return "text/css";
        if (ext.equals("html") || ext.equals("htm")) return "text/html";
        if (ext.equals("webp")) return "image/webp";
        if (ext.equals("webmanifest")) return "application/manifest+json";
        if (ext.equals("js") || ext.equals("mjs")) return "application/javascript";
        if (ext.equals("json")) return "application/json";
        if (ext.equals("wav")) return "audio/wav";
        if (ext.equals("ogg") || ext.equals("opus")) return "audio/ogg";
        if (ext.equals("mp3")) return "audio/mpeg";
        if (ext.equals("woff2")) return "font/woff2";
        if (ext.equals("svg")) return "image/svg+xml";
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return m != null ? m : "application/octet-stream";
    }

    private static boolean isTextMime(String m) {
        return m.startsWith("text/")
                || m.equals("application/javascript")
                || m.equals("application/json")
                || m.equals("application/manifest+json")
                || m.equals("image/svg+xml");
    }

    // ------------------------------------------------------------ auto-update
    private void startSync() {
        if (!syncing.compareAndSet(false, true)) return;
        Thread t = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    syncBundle();
                } catch (Exception e) {
                    // no connection or interrupted: keep the current copy and try again on the next launch
                } finally {
                    syncing.set(false);
                }
            }
        }, "bundle-sync");
        t.setDaemon(true);
        t.start();
    }

    private void syncBundle() {
        if (!bundleDir.exists()) bundleDir.mkdirs();
        String local = readVersion();
        String version;
        String url = FALLBACK_ZIP;
        try {
            JSONObject m = readMarker();
            version = m.optString("version", "");
            String u = m.optString("url", "");
            if (u.length() > 0) url = u;
        } catch (Exception e) {
            // offline or marker unreachable: the downloaded copy (if any) stays in use
            return;
        }
        if (hasBundle() && version.length() > 0 && version.equals(local)) return;
        if (version.length() == 0) version = "3.0." + (System.currentTimeMillis() / 1000L);

        File next = new File(bundleDir, "www.next");
        deleteTree(next);
        boolean done = false;
        HttpURLConnection conn = null;
        InputStream in = null;
        try {
            conn = open(url);
            if (!next.exists()) next.mkdirs();
            in = new BufferedInputStream(conn.getInputStream(), 65536);
            unzip(in, next);
            done = new File(next, "game.html").isFile();
        } catch (Exception e) {
            done = false;
        } finally {
            try {
                if (in != null) in.close();
            } catch (IOException ignored) {
            }
            if (conn != null) conn.disconnect();
        }
        if (!done) {
            deleteTree(next);
            return;
        }

        // swap the old copy for the new one; useLocal is fixed for this session, so the new copy is used next launch
        File old = new File(bundleDir, "www.old");
        deleteTree(old);
        if (wwwDir.exists() && !wwwDir.renameTo(old)) deleteTree(wwwDir);
        if (!next.renameTo(wwwDir)) {
            if (old.exists()) old.renameTo(wwwDir);
            deleteTree(next);
            return;
        }
        deleteTree(old);
        writeVersion(version);
    }

    private JSONObject readMarker() throws Exception {
        HttpURLConnection c = null;
        InputStream in = null;
        try {
            c = open(MARKER_URL + "?t=" + System.currentTimeMillis());
            in = c.getInputStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0 && bo.size() < 16384) bo.write(buf, 0, n);
            return new JSONObject(new String(bo.toByteArray(), "UTF-8"));
        } finally {
            try {
                if (in != null) in.close();
            } catch (IOException ignored) {
            }
            if (c != null) c.disconnect();
        }
    }

    // GET that follows redirects (the release download goes through several of them)
    private static HttpURLConnection open(String url) throws IOException {
        String u = url;
        for (int hop = 0; hop < 8; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(45000);
            c.setRequestProperty("User-Agent", "NaBlooLife-Android");
            c.setInstanceFollowRedirects(false);
            int code = c.getResponseCode();
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String loc = c.getHeaderField("Location");
                c.disconnect();
                if (loc == null) throw new IOException("redirect without location");
                u = new URL(new URL(u), loc).toString();
                continue;
            }
            if (code != 200) {
                c.disconnect();
                throw new IOException("HTTP " + code);
            }
            return c;
        }
        throw new IOException("too many redirects");
    }

    // Extracts the game zip straight from the download stream (no big zip file on the device)
    private static void unzip(InputStream raw, File dest) throws IOException {
        String base = dest.getCanonicalPath();
        ZipInputStream zin = new ZipInputStream(raw);
        byte[] buf = new byte[65536];
        ZipEntry e;
        while ((e = zin.getNextEntry()) != null) {
            String name = e.getName().replace('\\', '/');
            if (name.length() == 0 || name.startsWith("/") || name.contains("..")) continue;
            File out = new File(dest, name);
            String p = out.getCanonicalPath();
            if (!p.equals(base) && !p.startsWith(base + File.separator)) continue;
            if (e.isDirectory()) {
                out.mkdirs();
                continue;
            }
            File parent = out.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            FileOutputStream fos = new FileOutputStream(out);
            try {
                int n;
                while ((n = zin.read(buf)) > 0) fos.write(buf, 0, n);
            } finally {
                fos.close();
            }
        }
    }

    private String readVersion() {
        File f = new File(bundleDir, "version.txt");
        if (!f.isFile()) return "";
        BufferedReader r = null;
        try {
            r = new BufferedReader(new InputStreamReader(new FileInputStream(f), "UTF-8"));
            String line = r.readLine();
            return line == null ? "" : line.trim();
        } catch (IOException e) {
            return "";
        } finally {
            try {
                if (r != null) r.close();
            } catch (IOException ignored) {
            }
        }
    }

    private void writeVersion(String version) {
        File tmp = new File(bundleDir, "version.tmp");
        File dst = new File(bundleDir, "version.txt");
        FileOutputStream out = null;
        try {
            out = new FileOutputStream(tmp);
            out.write((version + "\n").getBytes("UTF-8"));
            out.getFD().sync();
            out.close();
            out = null;
            if (dst.exists()) dst.delete();
            tmp.renameTo(dst);
        } catch (IOException e) {
            // the worst case is downloading the same version again on the next launch
        } finally {
            try {
                if (out != null) out.close();
            } catch (IOException ignored) {
            }
        }
    }

    private static void deleteTree(File f) {
        if (f == null || !f.exists()) return;
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteTree(k);
        f.delete();
    }

    @SuppressWarnings("deprecation")
    private boolean isOnline() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return true;
            NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    private static String offlinePage() {
        return "<!doctype html><html><head><meta charset=\"utf-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">"
                + "<style>html,body{margin:0;height:100%;background:#1d3a6b;color:#fff;"
                + "font:700 16px/1.45 system-ui,sans-serif}body{display:flex;align-items:center;"
                + "justify-content:center;text-align:center;padding:24px;box-sizing:border-box}"
                + "a{display:inline-block;margin-top:14px;padding:12px 20px;border-radius:12px;"
                + "background:#33b249;color:#fff;text-decoration:none}</style></head><body><div>"
                + "<h2>NaBlooLife</h2><p>Connect to the internet once. The app downloads the game and "
                + "keeps it on this device. After that it opens without internet.</p>"
                + "<p>The launcher will open again from the Retry button.</p>"
                + "<a href=\"" + START_URL + "\">Retry</a></div></body></html>";
    }

    // ------------------------------------------------------------ window
    private void immersive() {
        View v = getWindow().getDecorView();
        v.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getData() != null) result = new Uri[]{data.getData()};
                else if (data.getClipData() != null && data.getClipData().getItemCount() > 0)
                    result = new Uri[]{data.getClipData().getItemAt(0).getUri()};
            }
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(result);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    // ------------------------------------------------------------ save export (JS bridge)
    // The interface is only usable while the page on screen is our own https site (the game or the
    // launcher). Untrusted pages cannot load (navigation is blocked) and could not call it anyway.
    private class NativeBridge {
        @JavascriptInterface
        public String saveToDownloads(String fileName, String mime, String content) {
            if (trustedHost == null) return "ERR:not allowed from this page";
            try {
                String safe = safeName(fileName);
                String type = (mime == null || mime.length() == 0) ? "application/json" : mime;
                byte[] bytes = (content == null ? "" : content).getBytes(StandardCharsets.UTF_8);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, safe);
                    v.put(MediaStore.Downloads.MIME_TYPE, type);
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    v.put(MediaStore.Downloads.IS_PENDING, 1);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return "ERR:cannot create the file in Downloads";
                    OutputStream out = null;
                    try {
                        out = getContentResolver().openOutputStream(uri);
                        if (out == null) {
                            getContentResolver().delete(uri, null, null);
                            return "ERR:cannot open the file in Downloads";
                        }
                        out.write(bytes);
                        out.flush();
                    } finally {
                        if (out != null) try { out.close(); } catch (IOException ignored) {}
                    }
                    ContentValues done = new ContentValues();
                    done.put(MediaStore.Downloads.IS_PENDING, 0);
                    getContentResolver().update(uri, done, null, null);
                    return "OK:Downloads/" + safe;
                }
                if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED)
                    return "ERR:allow storage permission for Downloads and try again";
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (dir != null && !dir.exists()) dir.mkdirs();
                File f = new File(dir, safe);
                FileOutputStream fos = new FileOutputStream(f);
                try {
                    fos.write(bytes);
                    fos.flush();
                } finally {
                    fos.close();
                }
                return "OK:Downloads/" + safe;
            } catch (Exception e) {
                return "ERR:" + (e.getMessage() == null ? "could not save the file" : e.getMessage());
            }
        }
    }

    private static String safeName(String name) {
        String n = name == null ? "" : name.replaceAll("[^A-Za-z0-9._-]", "_");
        if (n.length() == 0 || n.startsWith(".")) n = "nabloolife-save.json";
        if (!n.toLowerCase(Locale.US).endsWith(".json")) n += ".json";
        return n;
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
