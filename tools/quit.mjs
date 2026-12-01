import puppeteer from 'puppeteer-core';
const url=process.argv[2]; const shot=process.argv[3]||'shots/q';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await p.goto(url,{waitUntil:'networkidle0'}); await p.evaluate(()=>localStorage.clear()); await p.goto(url+'?speed=8',{waitUntil:'networkidle0'}); await sleep(800);
const sv=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('greed-stairs-save-v1')));
const click=(sel,t)=>p.evaluate((s,t)=>{const e=[...document.querySelectorAll(s)].find(x=>x.textContent.includes(t)); if(e){e.click();return true}return false},sel,t);
await p.evaluate(()=>window.__village.pick('gate')); await sleep(300); await click('#vpanel .card','계단으로'); await sleep(400);
await click('#menu .chip','이동 위임'); await click('#menu .chip','선택 위임'); await sleep(200);
await p.evaluate(()=>document.querySelectorAll('#heroes .card.hero')[0].click());
await sleep(9000);
const st=()=>p.evaluate(()=>({state:__g.state,t:+__g.time.toFixed(2),gold:__g.gold,floor:__g.floor,frozen:__g.frozen}));
const s0=await st(); console.log('before',JSON.stringify(s0));
console.log('btn',await click('#deleg button','도전 종료')); await sleep(300);
await p.screenshot({path:shot+'_confirm.png'});
const t1=await st(); await sleep(2500); const t2=await st(); console.log('frozen? ',JSON.stringify(t1),JSON.stringify(t2),'dialog',await p.evaluate(()=>document.getElementById('quit').innerText.replace(/\n/g,' | ')));
// keep
await click('#quit button','계속하기'); await sleep(2500); const t3=await st(); console.log('resumed',JSON.stringify(t3));
// quit
const goldRun=(await st()).gold; await click('#deleg button','도전 종료'); await sleep(300); const dlg=await p.evaluate(()=>document.getElementById('quit').innerText.replace(/\n/g,' | ')); console.log('dlg2',dlg,'runGold',goldRun);
const before=await sv();
await click('#quit button','종료하고 마을로'); await sleep(900);
const after=await sv(); console.log('save before',before.gold,before.runs,'after',after.gold,after.runs,'best',after.bestFloor,'expected +',Math.floor((await p.evaluate(()=>__g.gold))*0.3));
console.log('village visible',await p.evaluate(()=>!document.getElementById('village').classList.contains('hidden')),'hud hidden',await p.evaluate(()=>document.getElementById('deleg').classList.contains('hidden')),'toast',await p.evaluate(()=>document.getElementById('toast').textContent));
await p.screenshot({path:shot+'_village.png'});
await p.reload({waitUntil:'networkidle0'}); await sleep(600); const re=await sv(); console.log('reload gold',re.gold,'runs',re.runs);
// restart works
await p.evaluate(()=>window.__village.pick('gate')); await sleep(300); await click('#vpanel .card','계단으로'); await sleep(400);
await p.evaluate(()=>document.querySelectorAll('#heroes .card.hero')[1].click()); await sleep(3000); console.log('new run',JSON.stringify(await st()));
console.log('ERR',errs); await b.close();
