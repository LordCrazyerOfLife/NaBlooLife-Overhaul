package com.nabloolife.overhaul;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.List;

/** java -cp out com.nabloolife.overhaul.NblStorageTest */
public final class NblStorageTest {
  static int fails = 0;
  static void ok(boolean c, String m) { System.out.println((c ? "ok   " : "FAIL ") + m); if (!c) fails++; }

  public static void main(String[] a) throws Exception {
    File tmp = Files.createTempDirectory("nbl").toFile();
    NblStorage s = new NblStorage(new File(tmp, "root"));
    ok(new File(tmp, "root/config").isDirectory() && new File(tmp, "root/saves").isDirectory() && new File(tmp, "root/README.txt").exists(), "creates config/, saves/ and a README");

    // names
    String[] names = { "bitlifepp-mods", "modloader-custom-sources", "cem:abc/1", "a b", "héllo ☃", "100%", "%41", "", "..", "../evil", "x.json", "ünï", "a%", "%" };
    boolean all = true;
    for (String n : names) { String e = NblStorage.enc(n); boolean good = e.matches("[A-Za-z0-9_%-]+") && NblStorage.dec(e).equals(n); if (!good) System.out.println("   bad: [" + n + "] -> " + e + " -> " + NblStorage.dec(e)); all &= good; }
    ok(all, "key/id names round-trip and are always safe file names (no / . \\0)");
    ok(!NblStorage.enc("../evil").contains("/") && !NblStorage.enc("..").contains("."), "path tricks cannot escape the folder");

    // settings
    s.setItem("modloader-enabled", "{\"pack-a\":false}");
    s.setItem("bitlifepp-active", "kx3p9");
    s.setItem("emoji", "café ☃ 😀 \"quote\" \\ back\nnewline");
    ok(s.getItem("modloader-enabled").equals("{\"pack-a\":false}") && s.getItem("nope") == null, "getItem / missing is null");
    ok(s.getItem("emoji").equals("café ☃ 😀 \"quote\" \\ back\nnewline"), "unicode, quotes and newlines survive");
    ok(new String(Files.readAllBytes(new File(tmp, "root/config/modloader-enabled.json").toPath()), StandardCharsets.UTF_8).equals("{\"pack-a\":false}"), "the file holds exactly the value (so the launcher can edit it by hand)");
    List<String> ks = s.keys(); ok(ks.size() == 3 && ks.contains("bitlifepp-active") && ks.contains("emoji"), "keys(): " + ks);
    ok(s.keysJson().startsWith("[") && s.keysJson().contains("\"emoji\""), "keysJson");
    s.setItem("modloader-enabled", "{\"pack-a\":true}"); ok(s.getItem("modloader-enabled").equals("{\"pack-a\":true}") && s.keys().size() == 3, "overwrite replaces the file");
    s.removeItem("emoji"); ok(s.getItem("emoji") == null && s.keys().size() == 2, "removeItem");
    ok(!Arrays.asList(new File(tmp, "root/config").list()).stream().anyMatch(n -> n.endsWith(".tmp")), "no temporary files left behind");
    // editing a file by hand (as the launcher does) is seen right away
    Files.write(new File(tmp, "root/config/bitlifepp-active.json").toPath(), "edited".getBytes(StandardCharsets.UTF_8));
    ok(s.getItem("bitlifepp-active").equals("edited"), "a file edited from outside is read as edited");
    Files.write(new File(tmp, "root/config/.hidden.json").toPath(), "x".getBytes());
    Files.write(new File(tmp, "root/config/notes.txt").toPath(), "x".getBytes());
    ok(s.keys().size() == 2, "hidden and non-json files are not settings");

    // saves
    String life = "{\"nbl\":1,\"meta\":{\"id\":\"life1\"},\"root\":{\"$r\":0},\"objs\":[{\"$o\":{}}]}";
    s.livePut("life1", life); s.livePut("cem:life1", "{\"x\":\"line1\\nline2\"}");
    ok(s.liveGet("life1").equals(life) && s.liveGet("none") == null, "livePut / liveGet");
    String all2 = s.liveAllJson(); ok(all2.startsWith("[\"") && all2.contains("\\\"nbl\\\":1") && all2.endsWith("\"]"), "liveAllJson is a JSON array of the files' text");
    s.liveDelete("cem:life1"); ok(s.liveGet("cem:life1") == null && s.liveAllJson().contains("nbl"), "liveDelete");
    s.liveClear(); ok(s.liveAllJson().equals("[]"), "liveClear");
    StringBuilder big = new StringBuilder("{\"d\":\""); for (int i = 0; i < 3_000_000; i++) big.append((char) ('a' + i % 26)); big.append("\"}");
    long t0 = System.nanoTime(); s.livePut("big", big.toString()); boolean same = s.liveGet("big").equals(big.toString()); long ms = (System.nanoTime() - t0) / 1_000_000;
    ok(same, "a 3 MB save round-trips (" + ms + " ms)");

    // JSON escaping of control characters
    ok(NblStorage.quote("a\"b\\c\n\u0001 ").equals("\"a\\\"b\\\\c\\n\\u0001\\u2028\""), "quote() escapes quotes, backslashes, control characters");

    // moving between folders never overwrites
    NblStorage priv = new NblStorage(new File(tmp, "private"));
    priv.setItem("only-private", "P"); priv.setItem("both", "private-version"); priv.livePut("lifeP", "{\"p\":1}");
    s.setItem("both", "shared-version");
    int n = s.importFrom(priv.root());
    ok(n == 2 && s.getItem("only-private").equals("P") && s.getItem("both").equals("shared-version") && s.liveGet("lifeP") != null, "importFrom copies what is missing and never overwrites (" + n + " copied)");
    ok(s.importFrom(priv.root()) == 0, "importing again copies nothing");

    // for the launcher
    s.livePut("lifeZ", "{\"nbl\":1,\"meta\":{\"id\":\"lifeZ\",\"summary\":{\"first\":\"Zed\"}},\"root\":{}}"); s.setItem("k-a", "1");
    List<NblStorage.Info> sv = s.infoSaves(40); NblStorage.Info z = null; for (NblStorage.Info i : sv) if (i.name.equals("lifeZ")) z = i;
    ok(z != null && z.size > 40 && z.head.length() == 40 && z.head.startsWith("{\"nbl\":1,\"meta\""), "infoSaves: name, size, and only the first N bytes");
    List<NblStorage.Info> cf = s.infoConfig(); ok(cf.size() == s.keys().size() && cf.get(0).head == null && cf.get(0).size > 0, "infoConfig: names and sizes");
    String stamp = s.backup("20260101-120000"); File bk = new File(s.root(), "backups/" + stamp);
    ok(new File(bk, "config/k-a.json").exists() && new File(bk, "saves/lifeZ.json").exists() && new File(bk, "saves/lifeZ.json").length() == z.size, "backup copies config/ and saves/ into backups/STAMP/");
    ok(s.infoSaves(0).size() == sv.size(), "backups/ is not counted as saves");

    // the folder is switchable (the app moves from private to shared when access is granted)
    s.setRoot(new File(tmp, "second"));
    ok(s.getItem("only-private") == null && new File(tmp, "second/config").isDirectory(), "setRoot switches folders");

    System.out.println(fails == 0 ? "\nall passed" : "\n" + fails + " FAILED");
    System.exit(fails == 0 ? 0 : 1);
  }
}
