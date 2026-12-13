// Balance de los 5 caminos al poder (fase "path"): prob. de llegar, de morir/ser arrestado, tiempo. Solo Node/jsdom.
// Uso: NODE_PATH=_tmp-harness/node_modules node dev/dictator_paths_balance.js [N] [year]
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const N = +process.argv[2] || 60, YEAR = +process.argv[3] || 1960;
(async () => {
  const pick = { g: "m", first: "Test", last: "Pb", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country: "es", city: null, talent: null, birthYear: YEAR - 30, era: YEAR < 1980 ? "1800s" : null };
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
    window.__c=[]; window.jCard=function(o){window.__c.push(o)};
    window.queuePopup=function(f){f()}; window.notice=function(t,x,cb){cb&&cb()}; window.arrest=function(){}; window.die=function(){}; window.say=function(){}; window.renderStats=function(){};
    const D=FL_DICT_DATA, res={};
    const score=(c,pol)=>{ if(pol==="random") return Math.random(); if(pol==="fast") return (c.prog||0); return (c.prog||0)-(c.risk?c.risk.p*200:0); };
    for (const pid of ["coup","party","legal","dynasty","puppet"]) for (const pol of ["random","fast","safe"]) {
      const rows=[];
      for (let n=0;n<${N};n++) {
        state.dead=false; state.prison=false; state.birthYear=${YEAR - 30}; state.age=30; state.country="es"; state.royal = pid==="dynasty"?{}:null;
        const r=FL_DICTATOR.newRegime(pid); if(pid==="dynasty") r.prog=25; state.regime=r; let outc="timeout", yrs=0;
        for (let y=0;y<40;y++) {
          yrs=y; state.age=30+y;
          for (let k=0;k<2 && state.regime && state.regime.prog<100;k++) {
            window.__c=[]; state.regime.act={age:-1,n:0}; FL_DICTATOR.advance();
            const c=window.__c[window.__c.length-1]; if(!c||!c.choices||c.title==="Road to Power") break;
            const st=D.PATHS[pid].steps.find(s=>s.title===c.title); if(!st) break;
            const ch=c.choices.map((x,i)=>[x,st.choices[i]]).sort((a,b)=>score(b[1],pol)-score(a[1],pol))[0];
            ch[0][1]();
            if(!state.regime){outc=(ch[1].risk&&ch[1].risk.end==="killed")?"killed":"arrested"; break;}
          }
          if(!state.regime) break;
          if(state.regime.prog>=100){ FL_DICTATOR.seize(); if(!state.regime){outc="seize_failed";break;} if(state.regime.phase==="power"){outc="power";break;} outc="retry"; }
        }
        rows.push({o:outc,y:yrs});
      }
      const o={}; rows.forEach(r=>o[r.o]=(o[r.o]||0)+1);
      const ys=rows.filter(r=>r.o==="power").map(r=>r.y).sort((a,b)=>a-b);
      res[pid+"/"+pol]={out:o,medYearsToPower:ys.length?ys[Math.floor(ys.length/2)]:null};
    }
    return JSON.stringify(res);
  })()`);
  const res = JSON.parse(out);
  for (const [k, v] of Object.entries(res)) console.log(k.padEnd(14), JSON.stringify(v));
  process.exit(0);
})();
