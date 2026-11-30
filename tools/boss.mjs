import puppeteer from 'puppeteer-core';
const url=process.argv[2]; const outdir=process.argv[3]; const w=+process.argv[4]||1280, h=+process.argv[5]||720; const only=process.argv[6];
const ids=['orc_chieftain','mimic_gold','eye','ew2','dark_knight','ew3','worm','mummy','golem','golem_magma','trex','dragon'];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(m.text())});
await p.goto(url+'/?hero=hero_knight&seed=4',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,800));
for(const id of ids){ if(only&&only!==id) continue;
  const res = await p.evaluate((id)=>{
    const g=window.__g; g.start('hero_knight'); const slot={orc_chieftain:3,mimic_gold:3,eye:3,ew2:3,dark_knight:6,ew3:6,worm:6,mummy:6,golem:9,golem_magma:9,trex:9,dragon:9}[id];
    g.jumpTo(slot); g.hp=g.maxHp=99999; g.patLog={}; g.enemies=[]; g.spawnBoss(id); g.bossSpawned=true;
    const be=g.bossEnemy; be.x=g.px+260; be.y=g.py-30; be.boss.cd=0.3;
    let shot=null, t=0, snaps=[];
    for(let i=0;i<60*30;i++){ g.update(1/60); g.enemies=g.enemies.filter(e=>e.boss||g.enemies.length<30); if(g.state==='levelup'){g.pick(0);} t+=1/60;
      const hz=g.hazards.find(h=>h.dmg>=0&&h.t>0.55&&h.t<0.6); if(hz&&snaps.length<1&&i>60){snaps.push(i);} }
    return {patLog:g.patLog, hp:Math.round(be.hp), max:Math.round(be.maxhp), enraged:be.boss.enraged};
  }, id);
  // screenshot: 텔레그래프 순간 찾기
  await p.evaluate((id)=>{const g=window.__g; g.start('hero_knight'); const slot={orc_chieftain:3,mimic_gold:3,eye:3,ew2:3,dark_knight:6,ew3:6,worm:6,mummy:6,golem:9,golem_magma:9,trex:9,dragon:9}[id];
    g.jumpTo(slot); g.hp=g.maxHp=99999; g.enemies=[]; g.spawnBoss(id); g.bossSpawned=true; const be=g.bossEnemy; be.x=g.px+230; be.y=g.py-20; be.boss.cd=0.2; g.bannerT=0;
    for(let i=0;i<60*20;i++){ g.update(1/60); g.enemies=g.enemies.filter(e=>e.boss); const hz=g.hazards[0]; if(hz&&hz.t>0.65&&hz.t<0.72&&hz.kind!=='zone') break; if(g.hazards.find(h=>h.kind==='zone'&&h.t>1.2)) break; } },id);
  await new Promise(r=>setTimeout(r,250));
  await p.screenshot({path:`${outdir}/boss_${id}.png`});
  console.log(id, JSON.stringify(res));
}
if(errs.length) console.log('ERR',errs.slice(0,5).join('|'));
await b.close();
