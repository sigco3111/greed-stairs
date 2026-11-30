import puppeteer from 'puppeteer-core';
const url=process.argv[2], hero=process.argv[3]||'hero_knight', seed=process.argv[4]||'3', out=process.argv[5]||'shots/botclear.png';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(m.text())});
await p.goto(`${url}/?hero=${hero}&seed=${seed}&auto=1&speed=12&keepclear=1`,{waitUntil:'networkidle0'});
const t0=Date.now(); let st;
while(Date.now()-t0<95000){ await new Promise(r=>setTimeout(r,2000)); st=await p.evaluate(()=>{const g=window.__g;return {state:g.state,floor:g.floor,time:Math.round(g.time),kills:g.kills,gold:g.gold,hp:Math.round(g.hp),lvl:g.level}}); if(st.state==='clear'||st.state==='dead'||st.state==='end')break;}
console.log(hero,seed,JSON.stringify(st),'wall',Math.round((Date.now()-t0)/1000)+'s');
await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:out});
console.log('ERR',errs.slice(0,5));
await b.close();
