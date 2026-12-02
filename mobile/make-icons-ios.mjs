// Replaces Capacitor's default iOS app icon with unsorted/ui/navbarNabloo.png.
// Run after "npx cap add ios". iOS wants one opaque 1024x1024 PNG (no transparency, no rounded corners).
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const logo = join(here, "..", "unsorted", "ui", "navbarNabloo.png");
const set = join(here, "ios", "App", "App", "Assets.xcassets", "AppIcon.appiconset");
if (!existsSync(set)) throw new Error(`missing ${set}: run "npx cap add ios" first`);

const SIZE = 1024;
const art = await sharp(logo).resize(Math.round(SIZE * 0.72), Math.round(SIZE * 0.72), { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const icon = await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#1d3a6b" } })
  .composite([{ input: art, gravity: "centre" }])
  .removeAlpha()
  .png()
  .toBuffer();

// overwrite the file the template's Contents.json points at (usually AppIcon-512@2x.png)
const target = readdirSync(set).filter((f) => f.endsWith(".png"));
if (!target.length) target.push("AppIcon-512@2x.png");
for (const f of target) writeFileSync(join(set, f), icon);
console.log("iOS icon written:", target.join(", "));
