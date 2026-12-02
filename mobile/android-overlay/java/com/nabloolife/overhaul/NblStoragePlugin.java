package com.nabloolife.overhaul;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;

/**
 * Gives the game page a synchronous bridge (window.NBL) to NblStorage, and manages where the files live:
 *   /storage/emulated/0/NaBlooLife   when the app has "All files access" (the launcher and the user can see it)
 *   the app's private folder         otherwise (everything works, just not shared)
 * When access is granted later, the private files are copied across (nothing is overwritten) and the shared folder takes over.
 */
@CapacitorPlugin(name = "NblStorage")
public class NblStoragePlugin extends Plugin {
  private NblStorage store;
  private File privateRoot;
  private boolean shared;

  private static boolean sharedAllowed() {
    return Build.VERSION.SDK_INT >= 30 && Environment.isExternalStorageManager();
  }

  private File sharedRoot() { return new File(Environment.getExternalStorageDirectory(), "NaBlooLife"); }

  @Override
  public void load() {
    privateRoot = new File(getContext().getFilesDir(), "NaBlooLife");
    shared = sharedAllowed();
    File chosen = shared ? sharedRoot() : privateRoot;
    store = new NblStorage(chosen);
    if (shared) store.importFrom(privateRoot);
    getBridge().getWebView().addJavascriptInterface(new Js(), "NBL");
  }

  /** Coming back from the permission screen: switch to the shared folder if access was just granted. */
  @Override
  protected void handleOnResume() {
    if (!shared && sharedAllowed()) {
      try {
        File s = sharedRoot();
        NblStorage next = new NblStorage(s);
        next.importFrom(privateRoot);
        synchronized (this) { store = next; shared = true; }
      } catch (Exception ignored) {}
    }
  }

  private synchronized NblStorage s() { return store; }

  @PluginMethod
  public void status(PluginCall call) {
    JSObject r = new JSObject();
    r.put("shared", shared);
    r.put("root", s().root().getAbsolutePath());
    call.resolve(r);
  }

  @PluginMethod
  public void requestAccess(PluginCall call) {
    if (Build.VERSION.SDK_INT < 30) { call.reject("Needs Android 11 or newer."); return; }
    try {
      Intent i = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(i);
    } catch (Exception e) {
      Intent i = new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION);
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(i);
    }
    call.resolve();
  }

  /** The synchronous side the page uses (these run on a WebView background thread, not the UI thread). */
  public class Js {
    @JavascriptInterface public String getItem(String k) { return s().getItem(k); }
    @JavascriptInterface public void setItem(String k, String v) { s().setItem(k, v); }
    @JavascriptInterface public void removeItem(String k) { s().removeItem(k); }
    @JavascriptInterface public String keys() { return s().keysJson(); }
    @JavascriptInterface public void clearConfig() { s().clearConfig(); }
    @JavascriptInterface public void livePut(String id, String json) { s().livePut(id, json); }
    @JavascriptInterface public String liveGet(String id) { return s().liveGet(id); }
    @JavascriptInterface public String liveAll() { return s().liveAllJson(); }
    @JavascriptInterface public void liveDelete(String id) { s().liveDelete(id); }
    @JavascriptInterface public void liveClear() { s().liveClear(); }
    @JavascriptInterface public boolean hasSharedAccess() { return shared; }
    @JavascriptInterface public String root() { return s().root().getAbsolutePath(); }
  }
}
