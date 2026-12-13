// Simulador de balance de dictator.js (solo Node/jsdom): N regimenes por politica, resumen corto.
// Uso: NODE_PATH=_tmp-harness/node_modules node dev/dictator_balance.js [N]
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const N = +process.argv[2] || 200;
(async () => {
  const pick = { g: "m", first: "Test", last: "Bal", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country: "es", city: null, talent: null, birthYear: 1930, era: "1800s" };
  const dom = await JSDOM.fromFile(file, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: new VirtualConsole(), url: pathToFileURL(file).href,
    beforeParse(win) {
      win.ResizeObserver = win.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      const mem = new Map();
      const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
      Object.defineProperty(win, "localStorage", { value: ls, configurable: true });
      Object.defineProperty(win, "sessionStorage", { value: ls, configurable: true });
      ls.setItem("bitlifepp-pick", JSON.stringify(pick));
    } });
  const w = dom.window;
  for (let i = 0; i < 30; i++) { await wait(1500); try { if (w.eval("typeof state.birthYear") === "number" && w.eval("typeof FL_DICTATOR") === "object") break; } catch (e) {} }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  const out = w.eval(`(function(){
    window.__c=[]; const _j=window.jCard; window.jCard=function(o){window.__c.push(o)};
    window.queuePopup=function(f){f()}; window.notice=function(t,x,cb){cb&&cb()}; window.arrest=function(){}; window.die=function(){}; window.say=function(){}; window.renderStats=function(){}; window.saveLife=function(){};
    const D=FL_DICT_DATA, M=["army","elite","popular","treasury","stability","foreign"];
    const val=(fx,pol)=>{fx=fx||{}; if(pol==="hard") return (fx.army||0)+(fx.elite||0)+(fx.stability||0)+(fx.terror||0)*0.3; if(pol==="soft") return (fx.popular||0)+(fx.stability||0)+(fx.treasury||0)-(fx.terror||0); return Math.random();};
    const results={};
    for (const pol of ["random","hard","soft"]) {
      const rows=[];
      for (let n=0;n<${N};n++) {
        state.dead=false; state.prison=false; state.birthYear=1930; state.age=30; state.country="es";
        const r=FL_DICTATOR.newRegime("coup"); state.regime=r; r.phase="power"; r.pred={name:"X",real:false,fate:"x"}; r.tookAge=30;
        for (let y=0;y<60 && r.phase==="power";y++) {
          state.age=30+y; window.__c=[];
          // decretos (2/ano)
          for (let k=0;k<2;k++) { window.__c=[]; FL_DICTATOR.openDecrees(); const c=window.__c[0]; if(!c||!c.choices||!c.choices.length) break; const best=c.choices.map(ch=>[ch[0],ch[1],D.DECREES.find(d=>d.name===ch[0])]).sort((a,b)=>val(b[2]&&b[2].fx,pol)-val(a[2]&&a[2].fx,pol))[0]; best[1](); }
          window.__c=[]; FL_DICTATOR.tick();
          const c=window.__c[window.__c.length-1];
          if (c && c.choices && c.choices.length>0 && c.bars) { const ev=D.EVENTS.find(e=>e.title===c.title); const ch=c.choices.map((x,i)=>[x,ev&&ev.choices[i]]).sort((a,b)=>val(b[1]&&b[1].fx,pol)-val(a[1]&&a[1].fx,pol))[0]; ch[0][1](); }
        }
        rows.push({y:r.years,t:r.end?r.end.type:"alive60",terror:r.terror,peak:r.terrorPeak,s:r.end?r.end.score:FL_DICTATOR.score(r)});
      }
      const ys=rows.map(r=>r.y).sort((a,b)=>a-b), types={};
      rows.forEach(r=>types[r.t]=(types[r.t]||0)+1);
      const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10;
      results[pol]={n:rows.length,medYears:ys[Math.floor(ys.length/2)],p10:ys[Math.floor(ys.length*0.1)],p90:ys[Math.floor(ys.length*0.9)],avgScore:avg(rows.map(r=>r.s)),avgPeakTerror:avg(rows.map(r=>r.peak)),end:types};
    }
    return JSON.stringify(results);
  })()`);
  const res = JSON.parse(out);
  for (const [k, v] of Object.entries(res)) console.log(k.padEnd(7), JSON.stringify(v));
  process.exit(0);
})();
