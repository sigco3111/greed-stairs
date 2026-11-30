import { CAMP, CAMP_GROUPS, START_RELICS, RELICS, campCost, cxStatus } from './data';
import type { SaveData } from './save';
import { QUESTS, questState } from './quests';

// 마을 화면: 배경은 생성 일러스트. 건물을 마우스로 가리키거나 눌러 선택하면 담당 NPC 일러스트와 대사창이 열리고 거기서 구매/이동을 진행한다.
const W = 360, H = 640;
interface Npc { name: string; role: string; hi: string; buy: string[]; poor: string[]; max: string; }
interface Bld { id: string; name: string; x: number; y: number; w: number; h: number; lx: number; ly: number; kind: 'camp' | 'codex' | 'gate'; npc: Npc; }
const BLDS: Bld[] = [
  { id: 'forge', name: '대장간', x: 10, y: 30, w: 135, h: 120, lx: 90, ly: 160, kind: 'camp', npc: { name: '브룬힐다', role: '대장장이', hi: '어서 와. 불은 항상 달궈 두었지. 무기가 더 아프게 때리길 원해? 값만 치르면 손봐 줄게.', buy: ['좋아, 이건 제대로 벼려졌어.', '쇠는 두드릴수록 단단해지지.', '다음 판엔 놈들이 후회할 거야.'], poor: ['골드가 모자라네. 쇠는 공짜로 안 녹아.'], max: '더 손볼 데가 없어. 최고의 물건이야.' } },
  { id: 'yard', name: '단련장', x: 205, y: 25, w: 150, h: 125, lx: 270, ly: 160, kind: 'camp', npc: { name: '가렌 교관', role: '단련장 교관', hi: '자세가 흐트러졌군. 살아 돌아오고 싶으면 몸부터 만들어라. 훈련비는 선불이다.', buy: ['좋다. 어제의 너보다 낫군.', '버텨라. 계단 아래는 더 지독하다.', '그 정도면 첫 번째 시험은 통과다.'], poor: ['훈련비가 모자란다. 골드를 더 모아 와라.'], max: '더 가르칠 게 없다. 이미 완성된 몸이다.' } },
  { id: 'altar', name: '제단과 시장', x: 0, y: 170, w: 150, h: 130, lx: 85, ly: 312, kind: 'camp', npc: { name: '세이렌', role: '제단 상인', hi: '후후, 탐욕은 죄가 아니야, 손님. 가장 좋은 거래의 시작이지. 보라색 물건들이 마음에 들 거야.', buy: ['현명한 거래네. 영수증은 필요 없겠지?', '그래, 그 눈빛이야. 더 갖고 싶어 하는.', '또 와 줘. 값은 언제든 흥정 가능하니까.'], poor: ['어머, 골드가 부족하네. 외상은 안 받아.'], max: '이 물건은 더 팔 게 없어. 다 가져갔잖아.' } },
  { id: 'codex', name: '도감 비석', x: 205, y: 190, w: 150, h: 125, lx: 275, ly: 328, kind: 'codex', npc: { name: '오르넬 노인', role: '도감 관리인', hi: '허허, 이 비석에는 네가 만난 모든 것이 새겨진다네. 많이 발견할수록 비석이 힘을 나눠 주지.', buy: [], poor: [], max: '' } },
  { id: 'gate', name: '계단 입구', x: 140, y: 350, w: 90, h: 190, lx: 185, ly: 362, kind: 'gate', npc: { name: '무명 문지기', role: '계단 문지기', hi: '...이 아래로 내려갈 텐가. 층마다 더 깊고 더 탐욕스러운 것들이 기다린다. 준비는 끝났나?', buy: [], poor: [], max: '' } },
];
export interface VillageCtx { save: SaveData; root: HTMLElement; write: () => void; applyPerm: () => void; sfx: (n: string) => void; openCodex: () => void; openSettings: () => void; openCredits: () => void; onGate: () => void; onChange: () => void; }
let raf = 0, cleanup: (() => void) | null = null;
function purchasable(save: SaveData, g: string) { return CAMP.filter((c) => c.group === g && (save.up[c.id] || 0) < c.max && save.gold >= campCost(c, save.up[c.id] || 0)).length; }
export function closeVillage(ctx: VillageCtx) { cancelAnimationFrame(raf); cleanup?.(); cleanup = null; ctx.root.classList.add('hidden'); ctx.root.innerHTML = ''; }

export function openVillage(ctx: VillageCtx) {
  const { save, root } = ctx;
  cancelAnimationFrame(raf); cleanup?.();
  root.classList.remove('hidden');
  root.innerHTML = `<canvas id="vc"></canvas><div id="vhud"><span class="gold" id="vgold"></span></div><div id="vhint">건물을 선택하세요</div><div id="vpanel" class="hidden"></div>`;
  const cv = root.querySelector('#vc') as HTMLCanvasElement; const c = cv.getContext('2d')!;
  const hud = root.querySelector('#vgold') as HTMLElement; const panel = root.querySelector('#vpanel') as HTMLElement; const hint = root.querySelector('#vhint') as HTMLElement;
  let scale = 1, ox = 0, oy = 0;
  const fit = () => { const dpr = window.devicePixelRatio || 1; const vw = innerWidth, vh = innerHeight; scale = Math.min(vw / W, vh / H); ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2; cv.width = vw * dpr; cv.height = vh * dpr; cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); const onResize = () => fit(); addEventListener('resize', onResize);
  let hot: Bld | null = null, panelOpen = false, time = 0, flash = 0;
  const upd = () => { hud.textContent = `보유 골드 ${save.gold}`; }; upd();
  const toWorld = (e: PointerEvent) => ({ x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale });
  const hit = (p: { x: number; y: number }) => BLDS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  cv.addEventListener('pointermove', (e) => { if (!panelOpen) hot = hit(toWorld(e)) || null; });
  cv.addEventListener('pointerdown', (e) => { if (panelOpen) return; const b = hit(toWorld(e)); hot = b || null; if (b) { ctx.sfx('ui'); openNpc(b); } });
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape' && panelOpen) closePanel(); if (!panelOpen && /^[1-5]$/.test(e.key)) { const b = BLDS[+e.key - 1]; hot = b; openNpc(b); } };
  addEventListener('keydown', kd);
  cleanup = () => { removeEventListener('resize', onResize); removeEventListener('keydown', kd); };

  function closePanel() { panelOpen = false; panel.classList.add('hidden'); panel.innerHTML = ''; hot = null; upd(); ctx.onChange(); }
  function story(b: Bld, lines: string[], i: number, chapter: number) {
    const n = b.npc; panelOpen = true;
    const last = i >= lines.length - 1;
    panel.innerHTML = `<div class="npcbox"><img class="npcimg" src="${import.meta.env.BASE_URL}assets/village/npc_${b.id}.jpg" alt="${n.name}"><div class="said"><div class="nm"><b>${n.name}</b><span>${n.role}</span><em class="gold">이야기 ${chapter + 1}장 (${i + 1}/${lines.length})</em></div><p>${lines[i]}</p></div></div><div class="row"><button class="btn" id="vnext">${last ? '보상 받기' : '다음'}</button></div>`;
    (panel.querySelector('#vnext') as HTMLElement).onclick = () => {
      if (!last) { ctx.sfx('ui'); story(b, lines, i + 1, chapter); return; }
      const q = QUESTS[b.id][chapter]; save.quest[b.id] = chapter + 1; save.gold += q.reward; ctx.write(); ctx.sfx('pick'); flash = 0.6; upd(); openNpc(b, `수고했다. 보상으로 ${q.reward} 골드를 받아라.`);
    };
  }
  function openNpc(b: Bld, line?: string) {
    panelOpen = true; panel.classList.remove('hidden'); const n = b.npc;
    const say = line ?? n.hi;
    panel.innerHTML = `<div class="npcbox"><img class="npcimg" src="${import.meta.env.BASE_URL}assets/village/npc_${b.id}.jpg" alt="${n.name}"><div class="said"><div class="nm"><b>${n.name}</b><span>${n.role}</span><em class="gold">보유 골드 ${save.gold}</em></div><p>${say}</p></div></div><div class="row" id="vcards"></div><div class="row"><button class="btn" id="vclose">${b.kind === 'gate' ? '마을에 남는다' : '대화 끝내기'}</button></div>`;
    const row = panel.querySelector('#vcards')!;
    { const qs = questState(save, b.id); const qb = document.createElement('button'); qb.className = 'card camp quest' + (qs.ready ? ' can' : '');
      if (qs.q) {
        qb.innerHTML = `<b>의뢰 ${qs.done + 1}/${qs.list.length}: ${qs.q.title}${qs.ready ? ' <i class="tag">완료 보고</i>' : ''}</b><span>${qs.q.goal} (${qs.val}/${qs.q.need})</span><span class="k">보상 ${qs.q.reward} 골드${qs.ready ? ' · 눌러서 보고하기' : ''}</span><span class="bar"><i style="width:${qs.val / qs.q.need * 100}%"></i></span>`;
        qb.onclick = () => { if (!qs.ready) { ctx.sfx('ui'); openNpc(b, `"${qs.q!.goal}" ... 아직이다. ${qs.q!.need - qs.val}만큼 더 남았어.`); return; } ctx.sfx('pick'); story(b, qs.q!.story, 0, qs.done); };
      } else { qb.innerHTML = `<b>의뢰 모두 완료 ${qs.list.length}/${qs.list.length}</b><span>${n.name}의 이야기를 끝까지 들었습니다.</span>`; qb.onclick = () => openNpc(b, qs.list[qs.list.length - 1].story[qs.list[qs.list.length - 1].story.length - 1]); }
      row.appendChild(qb); }
    if (b.kind === 'camp') {
      for (const it of CAMP.filter((x) => x.group === b.id)) {
        const lv = save.up[it.id] || 0, maxed = lv >= it.max, cost = campCost(it, lv), ok = !maxed && save.gold >= cost;
        const bt = document.createElement('button'); bt.className = 'card camp' + (ok ? ' can' : '');
        bt.innerHTML = `<b>${it.name} Lv${lv}/${it.max}${ok ? ' <i class="tag">구매 가능</i>' : ''}</b><span>${it.desc(lv)}${maxed ? '' : ' → ' + it.desc(lv + 1)}</span><span class="k">${maxed ? '최대' : cost + ' 골드'}</span><span class="bar"><i style="width:${lv / it.max * 100}%"></i></span>`;
        bt.onclick = () => {
          if (maxed) { openNpc(b, n.max); return; }
          if (save.gold < cost) { ctx.sfx('ui'); openNpc(b, n.poor[0]); return; }
          save.gold -= cost; save.up[it.id] = lv + 1; ctx.applyPerm(); ctx.write(); ctx.sfx('pick'); flash = 0.5; upd(); openNpc(b, n.buy[(lv + it.id.length) % n.buy.length]);
        };
        row.appendChild(bt);
        if (it.id === 'srelic' && lv) {
          const rl = RELICS.find((r) => r.id === save.startRelic)!; const sb = document.createElement('button'); sb.className = 'card camp can'; sb.id = 'srsel';
          sb.innerHTML = `<b>시작 유물: ${rl.name}</b><span>${rl.desc}</span><span class="k">눌러서 바꾸기 (${START_RELICS.indexOf(save.startRelic) + 1}/${START_RELICS.length})</span>`;
          sb.onclick = () => { save.startRelic = START_RELICS[(START_RELICS.indexOf(save.startRelic) + 1) % START_RELICS.length]; ctx.applyPerm(); ctx.write(); ctx.sfx('ui'); openNpc(b, '이 유물로 하겠다고? 좋은 선택이야.'); };
          row.appendChild(sb);
        }
      }
    } else if (b.kind === 'codex') {
      const cs = cxStatus(save.codex); const have = cs.reduce((a, x) => a + x.have, 0), tot = cs.reduce((a, x) => a + x.total, 0), on = cs.reduce((a, x) => a + x.tiers.filter((t) => t.on).length, 0), tt = cs.reduce((a, x) => a + x.tiers.length, 0);
      const bt = document.createElement('button'); bt.className = 'card camp can'; bt.innerHTML = `<b>도감 열람</b><span>발견 ${have}/${tot} · 영구 보너스 ${on}/${tt} 적용 중</span><span class="k">눌러서 도감 보기</span>`; bt.onclick = () => { closePanel(); ctx.openCodex(); }; row.appendChild(bt);
    } else {
      const bt = document.createElement('button'); bt.className = 'card camp can'; bt.innerHTML = `<b>계단으로 내려간다</b><span>난이도, 규칙, 위임을 정하고 영웅을 골라 도전을 시작합니다</span>`; bt.onclick = () => { ctx.sfx('ui'); closeVillage(ctx); ctx.onGate(); }; row.appendChild(bt);
      for (const [label, desc, fn] of [['설정', '소리와 진행 데이터', ctx.openSettings], ['크레딧', '사용한 에셋과 출처', ctx.openCredits]] as [string, string, () => void][]) {
        const b2 = document.createElement('button'); b2.className = 'card camp'; b2.innerHTML = `<b>${label}</b><span>${desc}</span>`; b2.onclick = () => { ctx.sfx('ui'); closeVillage(ctx); fn(); }; row.appendChild(b2);
      }
    }
    (panel.querySelector('#vclose') as HTMLElement).onclick = closePanel;
  }

  const rr = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const bg = new Image(); let bgOk = false; bg.onload = () => { bgOk = true; }; bg.src = import.meta.env.BASE_URL + 'assets/village/village_bg.jpg';
  let fill: HTMLCanvasElement | null = null, fillKey = '';
  function mkFill() {
    fillKey = innerWidth + 'x' + innerHeight; const f = document.createElement('canvas'); f.width = Math.ceil(innerWidth / 4); f.height = Math.ceil(innerHeight / 4); const g = f.getContext('2d')!;
    const k = Math.max(f.width / bg.width, f.height / bg.height); g.filter = 'blur(3px) brightness(0.45)'; g.drawImage(bg, (f.width - bg.width * k) / 2, (f.height - bg.height * k) / 2, bg.width * k, bg.height * k); fill = f;
  }
  function building(b: Bld) {
    const on = hot === b; const cnt = b.kind === 'camp' ? purchasable(save, b.id) : 0;
    if (on) { const a = 0.14 + 0.08 * Math.sin(time * 5); c.fillStyle = `rgba(255,216,106,${a})`; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = `rgba(255,216,106,${0.7 + 0.3 * Math.sin(time * 5)})`; c.lineWidth = 2; c.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2); }
    c.font = '700 12px Galmuri11, sans-serif'; c.textAlign = 'center'; const tw = c.measureText(b.name).width + 16;
    rr(b.lx - tw / 2, b.ly - 12, tw, 18, 'rgba(18,13,26,.86)'); rr(b.lx - tw / 2, b.ly - 12, tw, 2, on ? '#ffd86a' : '#6b5a8a');
    c.fillStyle = on ? '#ffd86a' : '#f0e6d0'; c.fillText(b.name, b.lx, b.ly + 1);
    if (questState(save, b.id).ready) { const qx = b.lx - tw / 2 - 28, qy = b.ly - 22; rr(qx, qy, 30, 15, '#a8442c'); rr(qx, qy, 30, 2, '#ffb36a'); c.fillStyle = '#fff'; c.font = '700 10px Galmuri11, sans-serif'; c.fillText('의뢰', qx + 15, qy + 12); }
    if (cnt) { const bx = b.lx + tw / 2 - 4, by = b.ly - 22; rr(bx, by, 22, 15, '#2c6b3f'); rr(bx, by, 22, 2, '#7dffa0'); c.fillStyle = '#d6ffe0'; c.font = '700 11px Galmuri11, sans-serif'; c.fillText('+' + cnt, bx + 11, by + 12); }
  }
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; if (flash > 0) flash -= dt;
    hint.textContent = panelOpen ? '' : hot ? `${hot.name}: 눌러서 ${hot.npc.name}와 대화` : (save.runs ? '건물을 선택하세요' : '먼저 계단 입구에서 영웅을 골라 보세요');
    if (bgOk) { if (!fill || fillKey !== innerWidth + 'x' + innerHeight) mkFill(); c.drawImage(fill!, 0, 0, innerWidth, innerHeight); }
    c.save(); c.translate(ox, oy); c.scale(scale, scale); c.imageSmoothingEnabled = false;
    c.beginPath(); c.rect(0, 0, W, H); c.clip();
    if (bgOk) c.drawImage(bg, 0, 0, W, H); else rr(0, 0, W, H, '#1a1724');
    for (const b of BLDS) building(b);
    if (flash > 0) { c.fillStyle = `rgba(255,216,106,${flash * 0.25})`; c.fillRect(0, 0, W, H); }
    c.restore();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  (window as any).__village = { BLDS, pick: (id: string) => { const b = BLDS.find((x) => x.id === id)!; hot = b; openNpc(b); }, hover: (id: string) => { hot = BLDS.find((x) => x.id === id) || null; }, tap: (x: number, y: number) => cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: ox + x * scale, clientY: oy + y * scale })) };
}
