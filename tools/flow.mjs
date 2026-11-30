import puppeteer from 'puppeteer-core';
const url=process.argv[2];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(m.text())});
await p.goto(url+'/?hero=hero_knight&seed=7',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,800));
// 전환 카드
await p.evaluate(()=>{const g=window.__g; g.hp=g.maxHp=99999; g.jumpTo(2); g.ft=88; });
await new Promise(r=>setTimeout(r,3500));
await p.screenshot({path:'shots/flow_trans_mobile.png'});
console.log('trans', await p.evaluate(()=>({floor:window.__g.floor,trans:!!window.__g.trans,vis:!document.getElementById('trans').classList.contains('hidden')})));
// 클리어
await p.evaluate(()=>{const g=window.__g; g.jumpTo(9); g.enemies=[]; g.spawnBoss(); g.bossSpawned=true; g.bossEnemy.hp=1; g.bossEnemy.x=g.px+30;g.bossEnemy.y=g.py; });
await new Promise(r=>setTimeout(r,200));
await p.evaluate(()=>{const g=window.__g; for(let i=0;i<900&&g.state!=='clear';i++){ if(g.state==='levelup'){g.pick(0);continue;} g.update(1/60); if(g.bossEnemy&&g.bossEnemy.hp>0)g.bossEnemy.hp=0;}});
await new Promise(r=>setTimeout(r,4500));
console.log('clear', await p.evaluate(()=>({state:window.__g.state,cleared:window.__g.clearedOnce,vis:!document.getElementById('dead').classList.contains('hidden')})));
await p.screenshot({path:'shots/flow_clear_mobile.png'});
console.log('ERR',errs.slice(0,5));
await b.close();
