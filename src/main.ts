import { loadAssets, heroSheets } from './assets';
import { BOSSES, CAMP, campCost, ENEMIES, HEROES } from './data';
import { loadSave, writeSave } from './save';
import { Game } from './game';

const q = new URLSearchParams(location.search);
const canvas = document.getElementById('c') as HTMLCanvasElement;
const menu = document.getElementById('menu')!;
const lvl = document.getElementById('levelup')!;
const dead = document.getElementById('dead')!;
const trans = document.getElementById('trans')!;
const game = new Game(canvas);
(window as any).__g = game;
const save = loadSave(); game.perm = save.up;
(window as any).__save = save;
let settled = false;
function settle(kind: 'dead' | 'return'): number {
  if (settled) return 0; settled = true;
  const gain = kind === 'return' ? game.gold : Math.floor(game.gold * 0.3);
  save.gold += gain; save.runs++; save.bestFloor = Math.max(save.bestFloor, game.floor); if (kind === 'return' && game.clearedOnce) save.clears++;
  writeSave(save); return gain;
}

function show(el: HTMLElement, on: boolean) { el.classList.toggle('hidden', !on); }

function buildCamp() {
  menu.innerHTML = `<h1>캠프</h1><div class="sub gold">보유 골드 ${save.gold}</div><div class="row" id="camp"></div><button class="btn" id="back">영웅 선택으로</button>`;
  const row = menu.querySelector('#camp')!;
  for (const c of CAMP) {
    const lv = save.up[c.id] || 0; const maxed = lv >= c.max; const cost = campCost(c, lv);
    const b = document.createElement('button'); b.className = 'card camp' + (!maxed && save.gold >= cost ? ' can' : '');
    b.innerHTML = `<b>${c.name} Lv${lv}/${c.max}</b><span>${c.desc(lv)}${maxed ? '' : ' → ' + c.desc(lv + 1)}</span><span class="k">${maxed ? '최대' : cost + ' 골드'}</span>`;
    b.onclick = () => { if (maxed || save.gold < cost) return; save.gold -= cost; save.up[c.id] = lv + 1; game.perm = save.up; writeSave(save); buildCamp(); };
    row.appendChild(b);
  }
  (document.getElementById('back') as HTMLElement).onclick = buildMenu;
  show(menu, true);
}

function buildMenu() {
  menu.innerHTML = `<h1>탐욕의 계단</h1><div class="sub gold">보유 골드 ${save.gold} · 최고 ${save.bestFloor}층 · 도전 ${save.runs}회</div><button class="btn" id="camp">캠프 (영구 강화)</button><div class="sub">영웅을 고르세요</div><div class="row" id="heroes"></div>`;
  (menu.querySelector('#camp') as HTMLElement).onclick = buildCamp;
  const row = menu.querySelector('#heroes')!;
  for (const h of HEROES) {
    const b = document.createElement('button'); b.className = 'card hero';
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
    const s = heroSheets[h.id].idle; const cx = cv.getContext('2d')!; cx.imageSmoothingEnabled = false;
    const sc = 70 / h.body; cx.drawImage(s.img, 0, 0, s.fw, s.fh, 48 - s.fw / 2 * sc, 84 - h.feet * sc, s.fw * sc, s.fh * sc);
    b.appendChild(cv);
    b.insertAdjacentHTML('beforeend', `<b>${h.name} · ${h.role}</b><span>${h.desc}</span><span class="k">체력 ${h.hp} · 이동 ${h.speed}</span>`);
    b.onclick = () => begin(h.id);
    row.appendChild(b);
  }
  show(menu, true);
}

function begin(id: string) {
  settled = false;
  show(menu, false); show(dead, false); show(lvl, false); show(trans, false);
  game.start(id);
  const fl = Number(q.get('floor') || 0); if (fl > 1) game.jumpTo(fl);
}

game.onLevelUp = (cards) => {
  if (game.auto) { game.pick(Math.floor(game.rnd() * cards.length)); return; }
  lvl.innerHTML = '<h2>레벨 업</h2><div class="row"></div><div class="sub">1 2 3 키 또는 탭으로 선택</div>';
  lvl.classList.add('clear');
  const row = lvl.querySelector('.row')!;
  cards.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'card ' + c.kind;
    b.innerHTML = `<span class="k">${i + 1}</span><b>${c.name}</b><span>${c.desc}</span>`;
    b.onclick = () => game.pick(i);
    row.appendChild(b);
  });
  show(lvl, true);
};
game.onPicked = () => show(lvl, false);

game.onTrans = (cards) => {
  if (game.auto) { game.pickTrans(Math.floor(game.rnd() * cards.length)); return; }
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
  dead.innerHTML = `<h2>${title}</h2><div class="sub">${game.floor}층 · ${m}분 ${s}초 · 처치 ${game.kills} · 획득 골드 ${game.gold}</div><div class="sub gold">정산 +${gain} 골드 (${rate}) · 보유 ${save.gold}</div><button class="btn" id="again">다시 도전</button><button class="btn" id="tomenu">영웅 선택</button>`;
  show(dead, true);
  (document.getElementById('again') as HTMLElement).onclick = () => begin(game.hero.id);
  (document.getElementById('tomenu') as HTMLElement).onclick = () => { show(dead, false); buildMenu(); game.state = 'menu'; };
}

game.onDead = () => {
  const g = settle('dead'); setTimeout(() => showEnd('쓰러졌습니다', g, '30%'), game.auto ? 0 : 1200);
};

let last = performance.now(); let acc = 0;
function loop(now: number) {
  const speed = Number(q.get('speed') || 1);
  acc += Math.min(0.1, (now - last) / 1000) * speed; last = now;
  const step = 1 / 60;
  while (acc >= step) { game.update(step); acc -= step; }
  const ti = trans.querySelector('.bar i') as HTMLElement | null; if (ti && game.trans) ti.style.width = Math.max(0, game.trans.t / 6 * 100) + '%';
  game.render();
  requestAnimationFrame(loop);
}

(async () => {
  const msg = document.createElement('div'); msg.className = 'sub'; msg.textContent = '불러오는 중...'; menu.append(msg);
  await Promise.all([document.fonts.load('12px Galmuri11'), document.fonts.load('bold 12px Galmuri11')]);
  await loadAssets(HEROES.map((h) => h.id), [...new Set([...ENEMIES.map((e) => e.id), ...BOSSES.filter((b) => b.kind === 'voxel').map((b) => b.id)])]);
  if (q.get('auto')) game.auto = true;
  if (q.get('seed')) game.seed = Number(q.get('seed'));
  const hero = q.get('hero');
  if (hero) begin(hero); else buildMenu();
  requestAnimationFrame(loop);
})();
