// Temporary: compiles MainActivity.java against small Android API stubs (no SDK needed). Deleted after use.
import { mkdirSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const base = join(here, "_android_stubs");
rmSync(base, { recursive: true, force: true });
const src = join(base, "src");
const out = join(base, "out");
mkdirSync(out, { recursive: true });

const S = {
  "android/Manifest.java": `package android; public class Manifest { public static class permission { public static final String WRITE_EXTERNAL_STORAGE = "w"; } }`,
  "android/R.java": `package android; public class R {}`,
  "android/graphics/Bitmap.java": `package android.graphics; public class Bitmap {}`,
  "android/os/Bundle.java": `package android.os; public class Bundle {}`,
  "android/os/Build.java": `package android.os; public class Build { public static class VERSION { public static int SDK_INT; } public static class VERSION_CODES { public static final int Q = 29; } }`,
  "android/os/Environment.java": `package android.os; import java.io.File; public class Environment { public static final String DIRECTORY_DOWNLOADS = "Download"; public static File getExternalStoragePublicDirectory(String t){ return null; } }`,
  "android/content/Context.java": `package android.content; import java.io.File; public class Context { public static final String CONNECTIVITY_SERVICE = "connectivity"; public Object getSystemService(String n){ return null; } public File getFilesDir(){ return null; } public ContentResolver getContentResolver(){ return null; } public int checkSelfPermission(String p){ return 0; } public void requestPermissions(String[] p, int c){} public android.content.res.AssetManager getAssets(){ return null; } }`,
  "android/content/res/AssetManager.java": `package android.content.res; import java.io.InputStream; import java.io.IOException; public class AssetManager { public InputStream open(String n) throws IOException { return null; } }`,
  "android/content/ContentResolver.java": `package android.content; import android.net.Uri; import android.os.Bundle; import java.io.OutputStream; public class ContentResolver { public Uri insert(Uri u, ContentValues v){ return null; } public OutputStream openOutputStream(Uri u){ return null; } public int delete(Uri u, String s, String[] a){ return 0; } public int update(Uri u, ContentValues v, String s, String[] a){ return 0; } }`,
  "android/content/ContentValues.java": `package android.content; public class ContentValues { public void put(String k, String v){} public void put(String k, int v){} }`,
  "android/content/ClipData.java": `package android.content; import android.net.Uri; public class ClipData { public int getItemCount(){ return 0; } public Item getItemAt(int i){ return null; } public static class Item { public Uri getUri(){ return null; } } }`,
  "android/content/Intent.java": `package android.content; import android.net.Uri; public class Intent { public Intent(String a){} public Intent(String a, Uri u){} public static final int FLAG_ACTIVITY_NEW_TASK = 1; public Intent addFlags(int f){ return this; } public static final String ACTION_VIEW = "v"; public static final String ACTION_OPEN_DOCUMENT = "o"; public static final String CATEGORY_OPENABLE = "c"; public static final String EXTRA_MIME_TYPES = "m"; public static final String ACTION_GET_CONTENT = "g"; public Intent addCategory(String c){ return this; } public Intent setType(String t){ return this; } public Intent putExtra(String k, String[] v){ return this; } public Uri getData(){ return null; } public ClipData getClipData(){ return null; } public static Intent createChooser(Intent i, String t){ return i; } }`,
  "android/content/pm/PackageManager.java": `package android.content.pm; public class PackageManager { public static final int PERMISSION_GRANTED = 0; }`,
  "android/app/Activity.java": `package android.app; import android.content.Context; import android.content.Intent; import android.os.Bundle; import android.view.Window; public class Activity extends Context { public static final int RESULT_OK = -1; public void startActivity(Intent i){} protected void onCreate(Bundle b){} protected void onSaveInstanceState(Bundle b){} protected void onDestroy(){} public Window getWindow(){ return null; } public void setContentView(android.view.View v){} public void onBackPressed(){} public void onWindowFocusChanged(boolean h){} protected void onActivityResult(int a, int b, Intent d){} public void startActivityForResult(Intent i, int c){} }`,
  "android/view/View.java": `package android.view; public class View { public static final int SYSTEM_UI_FLAG_IMMERSIVE_STICKY = 1, SYSTEM_UI_FLAG_FULLSCREEN = 2, SYSTEM_UI_FLAG_HIDE_NAVIGATION = 4, SYSTEM_UI_FLAG_LAYOUT_STABLE = 8, SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN = 16, SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION = 32; public void setSystemUiVisibility(int v){} }`,
  "android/view/Window.java": `package android.view; public class Window { public void addFlags(int f){} public View getDecorView(){ return null; } }`,
  "android/view/WindowManager.java": `package android.view; public interface WindowManager { class LayoutParams { public static final int FLAG_FULLSCREEN = 1024; } }`,
  "android/net/ConnectivityManager.java": `package android.net; public class ConnectivityManager { public NetworkInfo getActiveNetworkInfo(){ return null; } }`,
  "android/net/NetworkInfo.java": `package android.net; public class NetworkInfo { public boolean isConnected(){ return true; } }`,
  "android/net/Uri.java": `package android.net; public class Uri { public static Uri parse(String s){ return null; } public String getScheme(){ return null; } public String getHost(){ return null; } public String getPath(){ return null; } }`,
  "android/provider/MediaStore.java": `package android.provider; import android.net.Uri; public class MediaStore { public static class Downloads { public static final Uri EXTERNAL_CONTENT_URI = null; public static final String DISPLAY_NAME = "d", MIME_TYPE = "m", RELATIVE_PATH = "r", IS_PENDING = "p"; } }`,
  "android/webkit/ValueCallback.java": `package android.webkit; public interface ValueCallback<T> { void onReceiveValue(T t); }`,
  "android/webkit/JavascriptInterface.java": `package android.webkit; public @interface JavascriptInterface {}`,
  "android/webkit/WebResourceRequest.java": `package android.webkit; import android.net.Uri; public interface WebResourceRequest { Uri getUrl(); boolean isForMainFrame(); }`,
  "android/webkit/WebResourceError.java": `package android.webkit; public class WebResourceError {}`,
  "android/webkit/WebResourceResponse.java": `package android.webkit; import java.io.InputStream; import java.util.Map; public class WebResourceResponse { public WebResourceResponse(String mime, String enc, int code, String reason, Map<String,String> h, InputStream d){} }`,
  "android/webkit/ServiceWorkerClient.java": `package android.webkit; public class ServiceWorkerClient { public WebResourceResponse shouldInterceptRequest(WebResourceRequest r){ return null; } }`,
  "android/webkit/ServiceWorkerController.java": `package android.webkit; public class ServiceWorkerController { public static ServiceWorkerController getInstance(){ return null; } public void setServiceWorkerClient(ServiceWorkerClient c){} }`,
  "android/webkit/MimeTypeMap.java": `package android.webkit; public class MimeTypeMap { public static MimeTypeMap getSingleton(){ return null; } public String getMimeTypeFromExtension(String e){ return null; } }`,
  "android/webkit/WebSettings.java": `package android.webkit; public class WebSettings { public static final int LOAD_DEFAULT = -1; public void setJavaScriptEnabled(boolean b){} public void setDomStorageEnabled(boolean b){} public void setDatabaseEnabled(boolean b){} public void setMediaPlaybackRequiresUserGesture(boolean b){} public void setSupportZoom(boolean b){} public void setBuiltInZoomControls(boolean b){} public void setDisplayZoomControls(boolean b){} public void setAllowFileAccess(boolean b){} public void setCacheMode(int m){} }`,
  "android/webkit/WebChromeClient.java": `package android.webkit; import android.net.Uri; public class WebChromeClient { public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p){ return false; } public static abstract class FileChooserParams {} }`,
  "android/webkit/WebViewClient.java": `package android.webkit; import android.graphics.Bitmap; public class WebViewClient { public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){ return null; } public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){ return false; } public void onPageStarted(WebView v, String u, Bitmap f){} public void onPageFinished(WebView v, String u){} public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e){} }`,
  "android/webkit/WebView.java": `package android.webkit; import android.content.Context; import android.os.Bundle; import java.util.Map; public class WebView extends android.view.View { public WebView(Context c){} public WebSettings getSettings(){ return null; } public void setWebViewClient(WebViewClient c){} public void setWebChromeClient(WebChromeClient c){} public void addJavascriptInterface(Object o, String n){} public void loadUrl(String u){} public void loadDataWithBaseURL(String b, String d, String m, String e, String h){} public boolean canGoBack(){ return false; } public void goBack(){} public WebBackForwardList restoreState(Bundle b){ return null; } public WebBackForwardList saveState(Bundle b){ return null; } public void destroy(){} }`,
  "android/webkit/WebBackForwardList.java": `package android.webkit; public class WebBackForwardList {}`,
  "org/json/JSONObject.java": `package org.json; public class JSONObject { public JSONObject(String s){} public String optString(String k, String d){ return d; } }`,
  "android/content/ClipboardManager.java": `package android.content; public class ClipboardManager {}`,
};
for (const [rel, txt] of Object.entries(S)) {
  const p = join(src, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, txt);
}
const walk = (d, acc = []) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p, acc) : acc.push(p); } return acc; };
const files = [join(root, "webview-app/android/app/src/main/java/com/nabloolife/webview/MainActivity.java"), ...walk(src)];
const r = spawnSync("javac", ["-nowarn", "-encoding", "UTF-8", "-d", out, ...files], { encoding: "utf8" });
console.log(r.stdout || "", r.stderr || "");
const ok = r.status === 0;
console.log(ok ? "JAVAC_OK" : "JAVAC_FAILED");
rmSync(base, { recursive: true, force: true });
process.exit(ok ? 0 : 1);
