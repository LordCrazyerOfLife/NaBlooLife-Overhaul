#!/usr/bin/env python3
"""Run from mobile/ after `npx cap add android`: adds the file-storage plugin to the generated Android project and the shim to www/game.html."""
import os, re, shutil

here = os.path.dirname(os.path.abspath(__file__))
mobile = os.path.dirname(here)
app = os.path.join(mobile, "android", "app")
main = os.path.join(app, "src", "main")
assert os.path.isdir(app), "run `npx cap add android` first"

# 1. Java
pkg = os.path.join(main, "java", "com", "nabloolife", "overhaul")
os.makedirs(pkg, exist_ok=True)
src = os.path.join(here, "java", "com", "nabloolife", "overhaul")
for f in os.listdir(src):
    shutil.copy(os.path.join(src, f), pkg)

# 2. manifest: no storage permission. The launcher reaches the files through NblProvider, guarded by PACKAGE.FILES,
#    a permission you grant to it in a normal Android prompt.
mp = os.path.join(main, "AndroidManifest.xml")
m = open(mp, encoding="utf-8").read()
if "NblProvider" not in m:
    perm = """
    <permission
        android:name="${applicationId}.FILES"
        android:protectionLevel="dangerous"
        android:label="@string/nbl_files_label"
        android:description="@string/nbl_files_desc" />
"""
    prov = """
        <provider
            android:name=".NblProvider"
            android:authorities="${applicationId}.nbl"
            android:exported="true"
            android:readPermission="${applicationId}.FILES"
            android:writePermission="${applicationId}.FILES" />
"""
    m = m.replace("<application", perm + "\n    <application", 1)
    m = m.replace("</application>", prov + "    </application>", 1)
open(mp, "w", encoding="utf-8").write(m)
open(os.path.join(main, "res", "values", "nbl_strings.xml"), "w", encoding="utf-8").write(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
    '    <string name="nbl_files_label">manage NaBlooLife saves and settings</string>\n'
    '    <string name="nbl_files_desc">Lets an app (the NaBlooLife Launcher) read and change your NaBlooLife saves, mods and settings.</string>\n'
    '</resources>\n')

# 3. the shim: copied into the web files and loaded first in game.html's <head>
www = os.path.join(mobile, "www")
shutil.copy(os.path.join(mobile, "storage-shim.js"), os.path.join(www, "nbl-storage.js"))
for page in ("game.html",):
    p = os.path.join(www, page)
    if not os.path.exists(p):
        continue
    h = open(p, encoding="utf-8").read()
    if "nbl-storage.js" not in h:
        h2 = re.sub(r"<head[^>]*>", lambda mo: mo.group(0) + '\n    <script src="/nbl-storage.js"></script>', h, count=1, flags=re.I)
        assert h2 != h, "no <head> in " + page
        open(p, "w", encoding="utf-8").write(h2)
print("file storage added")
