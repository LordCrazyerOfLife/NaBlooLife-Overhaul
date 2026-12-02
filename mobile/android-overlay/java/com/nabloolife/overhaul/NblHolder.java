package com.nabloolife.overhaul;

import android.content.Context;
import java.io.File;

/** One file store per app process, shared by the game page (NblStoragePlugin) and the launcher's access point (NblProvider). */
final class NblHolder {
  private static NblStorage store;

  static synchronized NblStorage get(Context c) {
    if (store == null) store = new NblStorage(new File(c.getApplicationContext().getFilesDir(), "NaBlooLife"));
    return store;
  }

  private NblHolder() {}
}
