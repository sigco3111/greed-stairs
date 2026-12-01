import { loadAssets, heroSheets } from './assets';
import { CAMP_GROUPS, START_RELICS, HERO_KIT, eKey, EVOS, CODEX_SETS, cxFx, cxStatus, BOSSES, CAMP, campCost, CURSES, DIFFS, ENEMIES, HEROES, MUTS, RELICS, RULES, WEAPONS } from './data';
import { loadSave, writeSave } from './save';
import { Game } from './game';
import { openVillage, closeVillage, type VillageCtx } from './village';
import { applyVol, bgm, sfx, unlock, vol } from './audio';

const q = new URLSearchParams(location.search);
const canvas = document.getElementById('c') as HTMLCanvasElement;
const menu = document.getElementById('menu')!;
const lvl = document.getElementById('levelup')!;
const dead = document.getElementById('dead')!;
const trans = document.getElementById('trans')!;
const game = new Game(canvas);
(window as any).__g = game;
const save = loadSave(); game.perm = save.up; game.startRelic = save.startRelic; game.cdx = cxFx(save.codex);
game.onSkill = (id) => { const n = (save.skills[id] = (save.skills[id] || 0) + 1); let ch = n % 5 === 0; if (n >= 25 && !save.codex['h:' + id]) { save.codex['h:' + id] = 1; ch = true; } if (n >= 100 && !save.codex['hh:' + id]) { save.codex['hh:' + id] = 1; ch = true; } if (ch) writeSave(save); };
game.onDiscover = (k) => { if (k && !save.codex[k]) { save.codex[k] = 1; writeSave(save); } };
function syncOpts() { game.diff = save.opts.diff; game.rules = save.opts.rules.slice(); game.autoMove = save.opts.autoMove; }
syncOpts();
vol.sfx = save.opts.sfx; vol.bgm = save.opts.bgm;
addEventListener('pointerdown', () => { unlock(); }, { once: false });
addEventListener('keydown', () => unlock());
const hud = document.createElement('div'); hud.id = 'deleg'; hud.className = 'hidden'; document.body.appendChild(hud);
function buildHud() {
  hud.innerHTML = `<button id="dm" class="${save.opts.autoMove ? 'on' : ''}">이동 위임</button><button id="dp" class="${save.opts.autoPick ? 'on' : ''}">선택 위임</button><button id="dq" class="quit">도전 종료</button>`;
  (document.getElementById('dq') as HTMLElement).onclick = askQuit;
  (document.getElementById('dm') as HTMLElement).onclick = () => { save.opts.autoMove = !save.opts.autoMove; game.autoMove = save.opts.autoMove; writeSave(save); buildHud(); };
  (document.getElementById('dp') as HTMLElement).onclick = () => { save.opts.autoPick = !save.opts.autoPick; writeSave(save); buildHud(); if (save.opts.autoPick && game.state === 'levelup') game.pick(bestCard(game.choices)); };
}
const quitBox = document.createElement('div'); quitBox.id = 'quit'; quitBox.className = 'overlay hidden'; document.body.appendChild(quitBox);
const toast = document.createElement('div'); toast.id = 'toast'; toast.className = 'hidden'; document.body.appendChild(toast);
function askQuit() {
  if (game.state === 'dead' || game.state === 'menu' || game.state === 'end' || quitBox.classList.contains('hidden') === false) return;
  game.frozen = true; game.joy = null;
  const gain = Math.floor(game.gold * 0.3);
  quitBox.innerHTML = `<h2>도전을 종료할까요?</h2><div class="sub">${game.floor}층 · 처치 ${game.kills} · 이번 판 골드 ${game.gold}</div><div class="sub gold">종료하면 정산 +${gain} 골드 (30%, 쓰러졌을 때와 같음)</div><div class="sub">이번 판은 여기서 끝나고 마을로 돌아갑니다</div><button class="btn" id="qkeep">계속하기</button><button class="btn" id="qend">종료하고 마을로</button>`;
  show(quitBox, true);
  (document.getElementById('qkeep') as HTMLElement).onclick = () => { game.frozen = false; show(quitBox, false); };
  (document.getElementById('qend') as HTMLElement).onclick = () => {
    show(quitBox, false); game.frozen = false;
    const got = settle('dead');
    game.state = 'menu'; bgm(false); show(hud, false); show(lvl, false); show(trans, false); show(dead, false);
    buildCamp();
    toast.textContent = `도전 종료 · 정산 +${got} 골드 (보유 ${save.gold})`; show(toast, true); setTimeout(() => show(toast, false), 3500);
  };
}
function bestCard(cards: { kind: string }[]): number {
  const rank: Record<string, number> = { evolve: 9, mutation: 6, weapon: 5, newweapon: 4, relic: 4, passive: 3, curse: 0 };
  let bi = 0, bs = -1; cards.forEach((c, i) => { const sc = (rank[c.kind] ?? 1) + game.rnd() * 0.5; if (sc > bs) { bs = sc; bi = i; } }); return bi;
}
(window as any).__save = save; (window as any).__cx = CODEX_SETS;
let settled = false;
function settle(kind: 'dead' | 'return'): number {
  if (settled) return 0; settled = true;
  const gain = kind === 'return' ? game.gold : Math.floor(game.gold * 0.3);
  save.gold += gain; save.runs++; save.bestFloor = Math.max(save.bestFloor, game.floor); if (kind === 'return' && game.clearedOnce) save.clears++;
  writeSave(save); return gain;
}

function show(el: HTMLElement, on: boolean) { el.classList.toggle('hidden', !on); }

let lastHero = HEROES[0].id;
let backTo: () => void = () => buildMenu();
const vroot = document.createElement('div'); vroot.id = 'village'; vroot.className = 'hidden'; document.body.appendChild(vroot);
const vctx: VillageCtx = {
  save, root: vroot, write: () => writeSave(save),
  applyPerm: () => { game.perm = save.up; game.startRelic = save.startRelic; },
  sfx: (n) => sfx(n as any), openCodex: () => { closeVillage(vctx); backTo = buildCamp; buildCodex(); }, openSettings: () => { backTo = buildCamp; buildSettings(); }, openCredits: () => { backTo = buildCamp; buildCredits(); },
  onGate: () => { closeVillage(vctx); buildMenu(); }, onChange: () => {},
};
function buildCamp() { show(menu, false); show(dead, false); backTo = buildMenu; openVillage(vctx); }
(window as any).__openCamp = buildCamp;

const ENEMY_KO: Record<string, string> = { slime_green: '녹색 슬라임', rat: '쥐', bat: '박쥐', goblin: '고블린', skeleton: '해골', spider: '거미', mushroom_red: '붉은 버섯', orc: '오크', ghost: '유령' };

function buildSettings() {
  menu.innerHTML = `<h1>설정</h1><div class="sub">효과음 <span id="sv"></span></div><input type="range" id="rs" min="0" max="100"><div class="sub">배경음악 <span id="bv"></span></div><input type="range" id="rb" min="0" max="100"><div class="sub">소리는 전부 코드로 합성한 것이라 별도 음원 파일이 없습니다.</div><button class="btn" id="back">돌아가기</button>`;
  const rs = document.getElementById('rs') as HTMLInputElement, rb = document.getElementById('rb') as HTMLInputElement;
  const upd = () => { (document.getElementById('sv') as HTMLElement).textContent = rs.value + '%'; (document.getElementById('bv') as HTMLElement).textContent = rb.value + '%'; };
  rs.value = String(Math.round(save.opts.sfx * 100)); rb.value = String(Math.round(save.opts.bgm * 100)); upd();
  rs.oninput = () => { save.opts.sfx = vol.sfx = Number(rs.value) / 100; applyVol(); upd(); };
  rs.onchange = () => { writeSave(save); sfx('pick'); };
  rb.oninput = () => { save.opts.bgm = vol.bgm = Number(rb.value) / 100; applyVol(); upd(); };
  rb.onchange = () => writeSave(save);
  (document.getElementById('back') as HTMLElement).onclick = () => backTo();
  show(menu, true);
}

function buildCredits() {
  const L = [
    ['영웅, 보스(기사, 무술가, 헌트리스, 사악한 마법사 1~3, 판타지 전사, 파이어 웜 등)', 'LuizMelo, CC0 (OpenGameArt)'],
    ['드래곤', 'Cethiel "Dragon - Fully Animated", CC0 (OpenGameArt)'],
    ['미이라', 'skoam "RPG boss brown mummy", CC0 (OpenGameArt)'],
    ['몬스터, 보스, 바닥 타일', 'Voxel Dungeon Pack, Cole Foster, CC0'],
    ['이펙트', 'pixelfx, Patch / Hugo Duprez, MIT License'],
    ['마을 배경과 NPC 일러스트(대장장이, 교관, 상인, 관리인, 문지기)', 'AI 이미지 생성 도구로 이 프로젝트용으로 새로 생성 (제3자 저작물 사용 없음, public/assets/village/)'],
    ['보스 컷인 일러스트(12종)', 'AI 이미지 생성 도구로 이 프로젝트용으로 새로 생성 (제3자 저작물 사용 없음)'],
    ['글꼴', 'Galmuri11, quiple, SIL Open Font License 1.1'],
    ['효과음, 배경음악', '이 게임 코드로 직접 합성 (외부 음원 없음)'],
    ['참고한 게임', 'abyss-stairs (patch.gg), 원작 아이디어만 참고'],
  ];
  menu.innerHTML = `<h1>크레딧</h1>` + L.map(([a, b]) => `<div class="cx"><b>${a}</b><span> · ${b}</span></div>`).join('') + `<div class="sub">라이선스 전문은 게임 폴더의 assets/*LICENSE* 파일에 있습니다.</div><button class="btn" id="back">돌아가기</button>`;
  (document.getElementById('back') as HTMLElement).onclick = () => backTo();
  show(menu, true);
}

function buildCodex() {
  const bon = (title: string) => { const st = cxStatus(save.codex).find((x) => x.set.name === title)!; return `<div class="bonus">${st.tiers.map((t) => `<div class="${t.on ? 'on' : ''}">${t.on ? '적용 중' : '미달성'} · ${t.need}개 발견: ${t.desc}</div>`).join('')}</div>`; };
  const sec = (title: string, items: { k: string; name: string; desc: string }[]) => `<div class="sub">${title} ${items.filter((i) => save.codex[i.k]).length}/${items.length}</div>${bon(title)}<div class="row">${items.map((i) => save.codex[i.k] ? `<div class="cx"><b>${i.name}</b><span>${i.desc}</span></div>` : (i.k.startsWith('h:') || i.k.startsWith('hh:') ? `<div class="cx off"><b>${i.name}</b><span>${i.desc}</span></div>` : `<div class="cx off"><b>???</b><span>아직 발견하지 못함</span></div>`)).join('')}</div>`;
  menu.innerHTML = `<h1>도감</h1><div class="sub">부문별로 절반, 전부 발견하면 영구 보너스를 받습니다. 새로 발견한 보너스는 다음 도전부터 적용됩니다.</div>` +
    sec('무기', Object.values(WEAPONS).map((w) => ({ k: 'w:' + w.id, name: w.name, desc: w.desc }))) +
    sec('변이', Object.values(MUTS).map((m) => ({ k: 'm:' + m.id, name: m.name, desc: m.desc }))) +
    sec('진화', Object.values(EVOS).map((e) => ({ k: 'v:' + e.weapon, name: e.name, desc: `${WEAPONS[e.weapon].name} Lv5+ & ${RELICS.find((r) => r.id === e.relic)!.name}: ${e.desc}` }))) +
    sec('영웅 숙련', HEROES.flatMap((h) => [{ k: 'h:' + h.id, name: `${h.name} 숙련`, desc: `${HERO_KIT[h.id].skill} 25회 사용 (${Math.min(25, save.skills[h.id] || 0)}/25)` }, { k: 'hh:' + h.id, name: `${h.name} 달인`, desc: `${HERO_KIT[h.id].skill} 100회 사용 (${Math.min(100, save.skills[h.id] || 0)}/100)` }])) +
    sec('유물', RELICS.map((r) => ({ k: 'r:' + r.id, name: r.name, desc: r.desc }))) +
    sec('저주', CURSES.map((c) => ({ k: 'c:' + c.id, name: c.name, desc: `+ ${c.up} / - ${c.down}` }))) +
    sec('몬스터', ENEMIES.filter((e) => !e.elite).map((e) => ({ k: eKey(e), name: e.name || ENEMY_KO[e.id] || e.id, desc: `체력 ${e.hp}${e.fl ? ' · ' + e.fl.join('/') + '층' : ''}${e.ai === 'ranged' ? ' · 원거리' : e.ai === 'charge' ? ' · 돌진' : e.ai === 'tank' ? ' · 단단함' : ''}` }))) +
    sec('정예', ENEMIES.filter((e) => e.elite).map((e) => ({ k: eKey(e), name: e.name || e.id, desc: `${e.fl![0]}층 정예 · 체력 ${e.hp}${e.ai === 'ranged' ? ' · 원거리' : e.ai === 'charge' ? ' · 돌진' : ' · 강타'}` }))) +
    sec('보스', BOSSES.map((b) => ({ k: 'e:' + b.id, name: b.name || b.id, desc: '' }))) +
    `<button class="btn" id="back">돌아가기</button>`;
  (document.getElementById('back') as HTMLElement).onclick = () => backTo();
  show(menu, true);
}

function buildMenu() {
  menu.innerHTML = `<h1>탐욕의 계단</h1><div class="sub gold">보유 골드 ${save.gold} · 최고 ${save.bestFloor}층 · 도전 ${save.runs}회</div><div class="row"><button class="btn" id="camp">마을로</button><button class="btn" id="settings">설정</button><button class="btn" id="credits">크레딧</button></div><div class="sub">난이도</div><div class="row" id="diffs"></div><div class="sub">규칙 카드 (골드 보너스, 복수 선택)</div><div class="row" id="rules"></div><div class="sub">위임 (게임 중에도 바꿀 수 있음)</div><div class="row" id="dels"></div><div class="sub">영웅을 고르세요</div><div class="row" id="heroes"></div>`;
  (menu.querySelector('#camp') as HTMLElement).onclick = buildCamp;
  (menu.querySelector('#settings') as HTMLElement).onclick = () => { backTo = buildMenu; buildSettings(); };
  (menu.querySelector('#credits') as HTMLElement).onclick = () => { backTo = buildMenu; buildCredits(); };
  const chip = (host: Element, label: string, on: boolean, tip: string, fn: () => void) => { const b = document.createElement('button'); b.className = 'chip' + (on ? ' on' : ''); b.innerHTML = `<b>${label}</b><span>${tip}</span>`; b.onclick = fn; host.appendChild(b); };
  const dr = menu.querySelector('#diffs')!; for (const d of DIFFS) chip(dr, d.name, save.opts.diff === d.id, d.desc, () => { save.opts.diff = d.id; syncOpts(); writeSave(save); buildMenu(); });
  const rr = menu.querySelector('#rules')!; for (const r of RULES) chip(rr, r.name, save.opts.rules.includes(r.id), r.desc, () => { const i = save.opts.rules.indexOf(r.id); if (i >= 0) save.opts.rules.splice(i, 1); else save.opts.rules.push(r.id); syncOpts(); writeSave(save); buildMenu(); });
  const dl = menu.querySelector('#dels')!;
  chip(dl, '이동 위임', save.opts.autoMove, '캐릭터가 알아서 이동', () => { save.opts.autoMove = !save.opts.autoMove; syncOpts(); writeSave(save); buildMenu(); });
  chip(dl, '선택 위임', save.opts.autoPick, '카드를 알아서 선택(저주 제외)', () => { save.opts.autoPick = !save.opts.autoPick; writeSave(save); buildMenu(); });
  const row = menu.querySelector('#heroes')!;
  for (const h of HEROES) {
    const b = document.createElement('button'); b.className = 'card hero';
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
    const s = heroSheets[h.id].idle; const cx = cv.getContext('2d')!; cx.imageSmoothingEnabled = false;
    const sc = 70 / h.body; cx.drawImage(s.img, 0, 0, s.fw, s.fh, 48 - s.fw / 2 * sc, 84 - h.feet * sc, s.fw * sc, s.fh * sc);
    b.appendChild(cv);
    b.insertAdjacentHTML('beforeend', `<b>${h.name} · ${h.role}</b><span>${h.desc}</span><span class="k">체력 ${h.hp} · 이동 ${h.speed}</span><span class="k">패시브: ${HERO_KIT[h.id].passive}</span><span class="k">스킬 · ${HERO_KIT[h.id].skill} (${HERO_KIT[h.id].cd}초): ${HERO_KIT[h.id].skillDesc}</span>`);
    b.onclick = () => begin(h.id);
    row.appendChild(b);
  }
  show(menu, true);
}

function begin(id: string) {
  lastHero = id;
  settled = false;
  show(menu, false); show(dead, false); show(lvl, false); show(trans, false);
  syncOpts(); buildHud(); show(hud, true);
  game.cdx = cxFx(save.codex); unlock(); bgm(true); game.start(id);
  const fl = Number(q.get('floor') || 0); if (fl > 1) game.jumpTo(fl);
}

game.onLevelUp = (cards) => {
  if (game.auto) { game.pick(q.get('smart') ? bestCard(cards) : Math.floor(game.rnd() * cards.length)); return; }
  if (save.opts.autoPick) { game.pick(bestCard(cards)); return; }
  lvl.innerHTML = '<h2>레벨 업</h2><div class="row"></div><div class="sub">1 2 3 키 또는 탭으로 선택</div>';
  lvl.classList.add('clear');
  const row = lvl.querySelector('.row')!;
  cards.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'card ' + c.kind;
    b.innerHTML = `<span class="k">${i + 1}</span><b>${c.name}</b><span>${c.desc}</span>`;
    b.onclick = () => { sfx('pick'); game.pick(i); };
    row.appendChild(b);
  });
  show(lvl, true);
};
game.onPicked = () => show(lvl, false);

game.onTrans = (cards) => {
  if (game.auto) { game.pickTrans(Math.floor(game.rnd() * cards.length)); return; }
  if (save.opts.autoPick) { game.pickTrans(Math.floor(game.rnd() * cards.length)); return; }
  trans.innerHTML = '<div class="row"></div><div class="bar"><i></i></div>';
  const row = trans.querySelector('.row')!;
  cards.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'card';
    b.innerHTML = `<b>${i + 1}. ${c.name}</b><span>${c.desc}</span>`;
    b.onclick = () => game.pickTrans(i);
    row.appendChild(b);
  });
  show(trans, true);
};
game.onTransEnd = () => show(trans, false);

game.onClear = () => {
  bgm(false);
  show(trans, false);
  const m = Math.floor(game.time / 60), s = Math.floor(game.time % 60);
  if (game.auto && !q.get('keepclear')) { game.state = 'play'; game.nextFloor(); return; }
  dead.innerHTML = `<h2>9층 보스를 쓰러뜨렸다</h2><div class="sub">첫 클리어 · ${m}분 ${s}초 · 처치 ${game.kills} · 골드 ${game.gold}</div><div class="sub">계속 내려가면 끝없는 하강이 이어집니다</div><button class="btn" id="go">계속 내려가기</button><button class="btn" id="ret">귀환</button>`;
  show(dead, true);
  (document.getElementById('go') as HTMLElement).onclick = () => { show(dead, false); game.state = 'play'; game.nextFloor(); };
  (document.getElementById('ret') as HTMLElement).onclick = () => { game.endKind = 'return'; game.state = 'end'; showEnd('귀환했습니다', settle('return'), '100%'); };
};

function showEnd(title: string, gain = 0, rate = '') {
  const m = Math.floor(game.time / 60), s = Math.floor(game.time % 60);
  dead.innerHTML = `<h2>${title}</h2><div class="sub">${game.floor}층 · ${m}분 ${s}초 · 처치 ${game.kills} · 획득 골드 ${game.gold}</div><div class="sub gold">정산 +${gain} 골드 (${rate}) · 보유 ${save.gold}</div><button class="btn" id="again">다시 도전</button><button class="btn" id="tomenu">마을로</button><button class="btn" id="tohero">영웅 선택</button>`;
  show(dead, true);
  (document.getElementById('again') as HTMLElement).onclick = () => begin(game.hero.id);
  (document.getElementById('tomenu') as HTMLElement).onclick = () => { show(dead, false); buildCamp(); game.state = 'menu'; bgm(false); };
  (document.getElementById('tohero') as HTMLElement).onclick = () => { show(dead, false); buildMenu(); game.state = 'menu'; bgm(false); };
}

game.onDead = () => {
  bgm(false);
  show(hud, false);
  const g = settle('dead'); setTimeout(() => showEnd('쓰러졌습니다', g, '30%'), game.auto ? 0 : 1200);
};

let last = performance.now(); let acc = 0;
function loop(now: number) {
  const speed = Number(q.get('speed') || 1);
  acc += Math.min(0.1, (now - last) / 1000) * speed; last = now;
  const step = 1 / 60;
  while (acc >= step) {
    if (game.frozen) { acc = 0; break; } game.update(step); acc -= step; }
  const ti = trans.querySelector('.bar i') as HTMLElement | null; if (ti && game.trans) ti.style.width = Math.max(0, game.trans.t / 6 * 100) + '%';
  game.render();
  requestAnimationFrame(loop);
}

(async () => {
  const msg = document.createElement('div'); msg.className = 'sub'; msg.textContent = '불러오는 중...'; menu.append(msg);
  await Promise.all([document.fonts.load('12px Galmuri11'), document.fonts.load('bold 12px Galmuri11')]);
  await loadAssets(HEROES.map((h) => h.id), [...new Set([...ENEMIES.map((e) => e.id), ...BOSSES.filter((b) => b.kind === 'voxel').map((b) => b.id)])]);
  if (q.get('auto')) game.auto = true;
  if (q.get('curve') === '0') game.curveOn = false;
  if (q.get('seed')) game.seed = Number(q.get('seed'));
  const hero = q.get('hero');
  if (hero) begin(hero); else buildCamp();
  requestAnimationFrame(loop);
})();
