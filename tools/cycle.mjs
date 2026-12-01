import puppeteer from 'puppeteer-core';
const base=process.argv[2]||'https://sigco3111.github.io/greed-stairs/'; const RUNS=+(process.argv[3]||6); const SPEED=process.argv[4]||'6'; const TAG=process.argv[5]||'cyc'; const START=+(process.argv[6]||1); const CAP=+(process.argv[7]||75000);
const b=await puppeteer.launch({userDataDir:'/tmp/gsprof',executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const url=base+'?speed='+SPEED;
await p.goto(url,{waitUntil:'networkidle0'}); if(START===1){await p.evaluate(()=>localStorage.clear()); await p.goto(url,{waitUntil:'networkidle0'});} await sleep(800);
const sv=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('greed-stairs-save-v1')||'null'));
const clickOff=(t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#menu .chip')].find(x=>x.textContent.includes(t)); if(e&&!e.classList.contains('on')){e.click();}},t);
const clickText=(sel,txt)=>p.evaluate((s,t)=>{const e=[...document.querySelectorAll(s)].find(x=>x.textContent.includes(t)); if(e){e.click();return true}return false},sel,txt);
console.log('fresh save',JSON.stringify(await sv()));
const log=[];
for(let r=START;r<=RUNS;r++){
  // village -> gate -> menu
  const inVillage=await p.evaluate(()=>!!window.__village&&!document.getElementById('village').classList.contains('hidden'));
  if(inVillage){ await p.evaluate(()=>window.__village.pick('gate')); await sleep(300); console.log(await clickText('#vpanel .card','계단으로 내려간다')); await sleep(400);}
  else { const dd=await p.evaluate(()=>!document.getElementById('dead').classList.contains('hidden')); if(dd){await clickText('#dead button','영웅 선택'); await sleep(400);} }
  if(r>=2){ await clickOff('이동 위임'); await sleep(100);} // r1 = no delegation, standing idle
  if(r>=2){ await clickOff('선택 위임'); await sleep(100);} 
  const heroes=await p.evaluate(()=>[...document.querySelectorAll('#heroes .card.hero')].length);
  const hi=(r-1)%heroes;
  if(r===1) await p.screenshot({path:`shots/${TAG}_menu.png`});
  await p.evaluate(i=>document.querySelectorAll('#heroes .card.hero')[i].click(),hi);
  const t0=Date.now(); let st;
  while(Date.now()-t0<CAP){ await sleep(1000); if(r===1){await p.evaluate(()=>{const c=document.querySelector('#levelup:not(.hidden) .card')||document.querySelector('#trans:not(.hidden) .card'); if(c)c.click();});} st=await p.evaluate(()=>{const g=__g;return {state:g.state,floor:g.floor,time:Math.round(g.time),hp:Math.round(g.hp),max:Math.round(g.maxHp),lvl:g.level,kills:g.kills,gold:g.gold}}); if(['dead','end','clear'].includes(st.state))break; }
  await sleep(2500);
  const endTxt=await p.evaluate(()=>document.getElementById('dead').innerText.replace(/\n/g,' | '));
  await p.screenshot({path:`shots/${TAG}_end${r}.png`});
  const s1=await sv();
  console.log(`RUN${r} hero#${hi}`,JSON.stringify(st),'wall',Math.round((Date.now()-t0)/1000),'\n  END:',endTxt,'\n  SAVE gold',s1.gold,'runs',s1.runs,'best',s1.bestFloor);
  if(st.state==='clear'){ await clickText('#dead button','귀환'); await sleep(500); }
  // to camp & buy
  await clickText('#dead button','마을로'); await sleep(600);
  const goldBefore=(await sv()).gold; let bought=[];
  for(const bid of ['yard','forge','altar']){
    for(let k=0;k<12;k++){
      await p.evaluate(id=>window.__village.pick(id),bid); await sleep(120);
      const t=await p.evaluate(()=>{const e=document.querySelector('#vpanel .card.camp.can:not(.quest):not(.bup):not(#srsel)'); if(!e)return null; const n=e.querySelector('b').innerText; e.click(); return n});
      if(!t)break; bought.push(t.replace(/\s*구매 가능/,'')); await sleep(100);
    }
    await p.evaluate(()=>document.getElementById('vclose')?.click());
  }
  const s2=await sv();
  console.log('  BOUGHT',bought.join(', ')||'(none)','gold',goldBefore,'->',s2.gold);
  if(r===1) await p.screenshot({path:`shots/${TAG}_camp1.png`});
  // reload persistence
  await p.reload({waitUntil:'networkidle0'}); await sleep(800);
  const s3=await sv(); const same=JSON.stringify(s2.up)===JSON.stringify(s3.up)&&s2.gold===s3.gold&&s2.runs===s3.runs;
  const hud=await p.evaluate(()=>document.getElementById('vgold')?.textContent);
  console.log('  RELOAD persisted',same,'village hud',hud,'up',JSON.stringify(s3.up));
  log.push({r,floor:st.floor,time:st.time,state:st.state});
}
console.log('SUMMARY',JSON.stringify(log)); console.log('ERR',errs.slice(0,6));
await b.close();
