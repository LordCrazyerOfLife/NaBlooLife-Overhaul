// Loads i18n.js and the four language files in a sandbox: the dictionaries must build
// without a SyntaxError (an invalid rule used to abort the whole file) and translate() must work.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const dir = path.resolve(__dirname, "../i18n");
const sandbox = { console, localStorage: { getItem: () => null } };
sandbox.window = sandbox;
sandbox.document = { querySelectorAll: () => [] };
const ctx = vm.createContext(sandbox);

const run = (file) => vm.runInContext(fs.readFileSync(path.join(dir, file), "utf8"), ctx, { filename: file });

// i18n.js sits in unsorted/, the dictionaries in unsorted/i18n/
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "../i18n.js"), "utf8"), ctx, { filename: "i18n.js" });
const errs = [];
for (const f of ["es.js", "pt.js", "fr.js", "id.js"]) {
  try {
    run(f);
  } catch (e) {
    errs.push(f + ": " + e.message);
  }
}
console.log("language files with errors:", errs.length);
for (const e of errs) console.log(" -", e);

const dicts = ctx.FL_I18N;
ctx.FL_I18N.setLang("es");
const power = ctx.FL_I18N.t("+5 power");
const health = ctx.FL_I18N.t("Roleplay");
console.log('es "+5 power" ->', JSON.stringify(power));
console.log('es "Roleplay" ->', JSON.stringify(health));
ctx.FL_I18N.setLang("fr");
console.log('fr "+3 ki" ->', JSON.stringify(ctx.FL_I18N.t("+3 ki")));
