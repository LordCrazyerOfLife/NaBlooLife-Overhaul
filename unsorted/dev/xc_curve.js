// curva de fitness por edad (balance). node dev/xc_curve.js
const path=require("path"),vm=require("vm"),fs=require("fs");
const w={console,Math,Date,JSON,Object,Array,String,Number,Set,Promise,isNaN,isFinite};w.window=w;w.global=w;w.document={getElementById:()=>({addEventListener(){}}),body:null};vm.createContext(w);
w.usd=n=>"$"+n;w.play=()=>{};w.say=()=>{};w.renderStats=()=>{};w.CHEV="";w.BACK_ICON="<";w.screen={classList:{add(){},remove(){}}};w.sTitle={};w.sSub={style:{}};w.sBack={};w.sList={querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){}};w.openSpecialCareers=()=>{};
const cards=[];w.jCard=o=>cards.push(o);w.notice=()=>{};w.setTimeout=f=>{try{f()}catch(e){}return 0};
const drain=()=>{let k=0;while(cards.length&&k++<5000){const c=cards.shift();if(c.choices&&c.choices.length){const a=c.choices.filter(x=>!/^(Retire|Not now|Back|Cancel|Hang up|Skip college|Decline|Pass)/.test(x[0]));(a[Math.floor(Math.random()*a.length)]||c.choices[0])[1]();}else if(c.ok)c.ok();}};
vm.runInContext(fs.readFileSync(path.resolve(__dirname,"..","..","mod","content-packs","xc.js"),"utf8"),w);
const X=w.FL_XC,agg={};const S={wins:0,aa:0,worlds:0,nxn:0,pro:0,coll:0,N:300};
for(let r=0;r<S.N;r++){w.state={age:14,birthYear:2012,money:1e5,gender:"m",country:"us",stats:{Health:75,Happiness:60}};cards.length=0;X.start();drain();const n=X.state();
 for(let a=14;a<=40&&!n.retired;a++){if(a>14){w.state.age=a;X.tick();drain();}(agg[a]=agg[a]||[]).push(X.fit(n));}
 S.wins+=n.titles.length>0;S.aa+=n.allAm>0;S.worlds+=n.worlds>0;S.coll+=n.lv?1:0;S.pro+=n.stage==="pro"?1:0;}
for(const a of Object.keys(agg).slice(0,16)){const v=agg[a].sort((x,y)=>x-y);console.log(a,"n",v.length,"p10",v[Math.floor(v.length*.1)].toFixed(0),"med",v[Math.floor(v.length/2)].toFixed(0),"p90",v[Math.floor(v.length*.9)].toFixed(0));}
console.log(JSON.stringify(S));
