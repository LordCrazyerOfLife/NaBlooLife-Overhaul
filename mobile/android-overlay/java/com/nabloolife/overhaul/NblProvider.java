package com.nabloolife.overhaul;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.os.Process;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * How the NaBlooLife Launcher reads and edits the game's settings and saves, without any storage permission:
 *   content://PACKAGE.nbl/config/KEY   and   content://PACKAGE.nbl/saves/ID     (open for reading or writing)
 *   call("list")                        names, sizes and the start of each save
 *   call("delete", {kind, name})
 * Everything requires the permission PACKAGE.FILES, which you grant to the launcher in a normal Android prompt.
 */
public class NblProvider extends ContentProvider {
  private NblStorage st() { return NblHolder.get(getContext()); }

  private void check() {
    if (Binder.getCallingUid() == Process.myUid()) return;
    String perm = getContext().getPackageName() + ".FILES";
    if (getContext().checkCallingPermission(perm) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("Needs " + perm);
  }

  @Override public boolean onCreate() { return true; }

  /** "config" or "saves" plus the name, from content://AUTH/config/NAME */
  private String[] target(Uri uri) throws FileNotFoundException {
    List<String> seg = uri.getPathSegments();
    if (seg.size() != 2 || !("config".equals(seg.get(0)) || "saves".equals(seg.get(0)))) throw new FileNotFoundException("unknown " + uri);
    return new String[] { "saves".equals(seg.get(0)) ? "save" : "config", seg.get(1) };
  }

  @Override
  public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
    check();
    final String[] t = target(uri);
    if (mode == null || mode.equals("r")) {
      File f = st().fileFor(t[0], t[1]);
      if (!f.exists()) throw new FileNotFoundException(t[1]);
      return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }
    // writes go to a temporary file that replaces the real one only once it is complete
    try {
      final File tmp = File.createTempFile("nbl", ".part", getContext().getCacheDir());
      return ParcelFileDescriptor.open(tmp, ParcelFileDescriptor.MODE_WRITE_ONLY | ParcelFileDescriptor.MODE_TRUNCATE,
          new Handler(Looper.getMainLooper()), e -> {
            try { if (e == null) st().replaceWith(t[0], t[1], tmp); } catch (IOException ignored) {} finally { tmp.delete(); }
          });
    } catch (IOException e) {
      throw new FileNotFoundException("could not write: " + e.getMessage());
    }
  }

  private static ArrayList<Bundle> bundles(List<NblStorage.Info> l) {
    ArrayList<Bundle> out = new ArrayList<>();
    for (NblStorage.Info i : l) {
      Bundle b = new Bundle();
      b.putString("name", i.name); b.putLong("size", i.size); b.putLong("modified", i.modified);
      if (i.head != null) b.putString("head", i.head);
      out.add(b);
    }
    return out;
  }

  @Override
  public Bundle call(String method, String arg, Bundle extras) {
    check();
    Bundle r = new Bundle();
    if ("list".equals(method)) {
      r.putParcelableArrayList("config", bundles(st().infoConfig()));
      r.putParcelableArrayList("saves", bundles(st().infoSaves(2500)));
      r.putInt("version", 1);
    } else if ("delete".equals(method) && extras != null) {
      String kind = extras.getString("kind"), name = extras.getString("name");
      if ("save".equals(kind)) st().liveDelete(name); else st().removeItem(name);
    } else if ("ping".equals(method)) {
      r.putInt("version", 1);
    } else {
      throw new IllegalArgumentException("unknown call " + method);
    }
    return r;
  }

  // not used: everything goes through openFile and call
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
  @Override public String getType(Uri u) { return "application/json"; }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
