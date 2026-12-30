// Focused check for compact money formatting (K, M, B, T, ...).
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (g.ev(`typeof window.usd === "function" && !!window.FL_STORES`)) break;
  }
  await wait(300);
  g.ev(`state.country = "us"; true`);
  const cases = [
    [0, "$0"],
    [999, "$999"],
    [1000, "$1K"],
    [1234.5, "$1.23K"],
    [1500, "$1.5K"],
    [12345, "$12.3K"],
    [123456, "$123K"],
    [999499, "$999K"],
    [999500, "$1M"],
    [1000000, "$1M"],
    [1250000, "$1.25M"],
    [1000000000, "$1B"],
    [2500000000000, "$2.5T"],
    [3400000000000000, "$3.4Qa"],
    [-1500, "-$1.5K"],
  ];
  for (const [n, exp] of cases) {
    const got = g.ev(`window.usd(${n})`);
    ok(got === exp, `usd(${n}) -> ${got} (expected ${exp})`);
  }
  ok(!/([0-9]{4,})/.test(g.ev(`window.usd(987654321)`)), "Large amounts do not show long digit runs");
  console.log(fails ? "MONEY_FORMAT FAILS=" + fails : "MONEY_FORMAT TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
