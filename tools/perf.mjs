import puppeteer from 'puppeteer-core';
const url=process.argv[2];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(url,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,800));
const r = await p.evaluate(()=>{const g=window.__g; const out={};
 for(let i=0;i<60*400 && g.state!=='dead';i++){ g.update(1/60); if(g.state==='levelup')g.pick(0); }
 out.after={state:g.state,t:Math.round(g.time),floor:g.floor,lvl:g.level,kills:g.kills,en:g.enemies.length,hp:Math.round(g.hp)};
 g.hp=9999; g.maxHp=9999; g.state='play';
 let t0=performance.now(); for(let i=0;i<300;i++){ g.update(1/60); if(g.state==='levelup')g.pick(0);} out.updMs=((performance.now()-t0)/300).toFixed(2);
 t0=performance.now(); for(let i=0;i<60;i++) g.render(); out.renderMs=((performance.now()-t0)/60).toFixed(2); out.enemies=g.enemies.length; return out;});
console.log(JSON.stringify(r)); await b.close();
