import puppeteer from 'puppeteer-core';
const [,, url, out, w='390', h='844', adv='0', wait='1500'] = process.argv;
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage();
await p.setViewport({width:+w,height:+h,deviceScaleFactor:2,isMobile:+w<600,hasTouch:+w<600});
const errs=[]; p.on('console',m=>{ if(['error','warning'].includes(m.type())) errs.push(m.type()+': '+m.text()); }); p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto(url,{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,+wait));
if(+adv>0){ await p.evaluate((s)=>{const g=window.__g; for(let i=0;i<s*60;i++){ g.update(1/60); if(g.state==='levelup'&&g.auto)g.pick(0);} }, +adv); await new Promise(r=>setTimeout(r,300)); }
await p.screenshot({path:out});
const st = await p.evaluate(()=>{const g=window.__g; return g?{state:g.state,floor:g.floor,time:Math.round(g.time),hp:Math.round(g.hp),lvl:g.level,kills:g.kills,en:g.enemies.length,gold:g.gold}:null});
console.log(JSON.stringify(st)); if(errs.length) console.log(errs.slice(0,8).join('\n'));
await b.close();
