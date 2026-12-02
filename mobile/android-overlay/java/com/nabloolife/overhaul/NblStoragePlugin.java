package com.nabloolife.overhaul;

import android.webkit.JavascriptInterface;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Gives the game page a synchronous bridge (window.NBL) to the game's files. They live in the app's own private folder
 * (no storage permission at all). The NaBlooLife Launcher reaches them through NblProvider, only after you allow it.
 */
@CapacitorPlugin(name = "NblStorage")
public class NblStoragePlugin extends Plugin {
  private NblStorage s() { return NblHolder.get(getContext()); }

  @Override
  public void load() {
    getBridge().getWebView().addJavascriptInterface(new Js(), "NBL");
  }

  @PluginMethod
  public void status(PluginCall call) {
    JSObject r = new JSObject();
    r.put("root", s().root().getAbsolutePath());
    call.resolve(r);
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
    @JavascriptInterface public String root() { return s().root().getAbsolutePath(); }
  }
}
