import { heroSheets } from './assets';
import { CAMP, CAMP_GROUPS, START_RELICS, RELICS, campCost, cxStatus, HEROES } from './data';
import type { SaveData } from './save';

// 마을 화면: 캐릭터를 움직여 건물에 다가가 눌러 이용한다. 모든 그림은 코드로 그린다(별도 에셋 없음).
const W = 360, H = 560;
interface Bld { id: string; name: string; sub: string; x: number; y: number; w: number; h: number; roof: string; wall: string; kind: 'camp' | 'codex' | 'gate'; }
const BLDS: Bld[] = [
  { id: 'forge', name: '대장간', sub: '전투 능력', x: 20, y: 70, w: 120, h: 90, roof: '#a8442c', wall: '#6b5a4a', kind: 'camp' },
  { id: 'yard', name: '단련장', sub: '생존과 이동', x: 220, y: 70, w: 120, h: 90, roof: '#3f6fa8', wall: '#5d6577', kind: 'camp' },
  { id: 'altar', name: '제단과 시장', sub: '성장과 보상', x: 20, y: 250, w: 120, h: 90, roof: '#7a3fa8', wall: '#6a5a78', kind: 'camp' },
  { id: 'codex', name: '도감 비석', sub: '발견 보너스', x: 220, y: 250, w: 120, h: 90, roof: '#2f8a6a', wall: '#586a63', kind: 'codex' },
  { id: 'gate', name: '계단 입구', sub: '영웅 선택', x: 125, y: 430, w: 110, h: 96, roof: '#2a2233', wall: '#3a3046', kind: 'gate' },
];
export interface VillageCtx { save: SaveData; heroId: string; root: HTMLElement; write: () => void; applyPerm: () => void; sfx: (n: string) => void; openCodex: () => void; onGate: () => void; onChange: () => void; }
let raf = 0, cleanup: (() => void) | null = null;

function purchasable(save: SaveData, g: string) { return CAMP.filter((c) => c.group === g && (save.up[c.id] || 0) < c.max && save.gold >= campCost(c, save.up[c.id] || 0)).length; }

export function closeVillage(ctx: VillageCtx) { cancelAnimationFrame(raf); cleanup?.(); cleanup = null; ctx.root.classList.add('hidden'); ctx.root.innerHTML = ''; }

export function openVillage(ctx: VillageCtx) {
  const { save, root } = ctx;
  cancelAnimationFrame(raf); cleanup?.();
  root.classList.remove('hidden');
  root.innerHTML = `<canvas id="vc"></canvas><div id="vhud"><span class="gold" id="vgold"></span><button id="vback" class="vbtn">나가기</button></div><div id="vhint">건물을 눌러 다가가세요</div><div id="vpanel" class="hidden"></div>`;
  const cv = root.querySelector('#vc') as HTMLCanvasElement; const c = cv.getContext('2d')!;
  const hud = root.querySelector('#vgold') as HTMLElement; const panel = root.querySelector('#vpanel') as HTMLElement; const hint = root.querySelector('#vhint') as HTMLElement;
  const hero = HEROES.find((h) => h.id === ctx.heroId) || HEROES[0];
  let scale = 1, ox = 0, oy = 0;
  const fit = () => { const dpr = window.devicePixelRatio || 1; const vw = innerWidth, vh = innerHeight; scale = Math.min(vw / W, vh / H); ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2; cv.width = vw * dpr; cv.height = vh * dpr; cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); const onResize = () => fit(); addEventListener('resize', onResize);
  const me = { x: 180, y: 380, tx: 180, ty: 380, face: 1, moving: false, t: 0 };
  let target: Bld | null = null; let near: Bld | null = null; let panelOpen = false; let time = 0;
  const door = (b: Bld) => ({ x: b.x + b.w / 2, y: b.y + b.h + 14 });
  const upd = () => { hud.textContent = `보유 골드 ${save.gold}`; };
  upd();

  const toWorld = (e: PointerEvent) => ({ x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale });
  const hit = (p: { x: number; y: number }) => BLDS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y - 10 && p.y <= b.y + b.h + 28);
  const enter = (b: Bld) => { ctx.sfx('ui'); if (b.kind === 'gate') { ctx.onGate(); return; } if (b.kind === 'codex') { ctx.openCodex(); return; } openPanel(b); };
  cv.addEventListener('pointerdown', (e) => {
    if (panelOpen) return; const p = toWorld(e); const b = hit(p);
    if (b) { target = b; const d = door(b); me.tx = d.x; me.ty = d.y; } else { target = null; me.tx = Math.max(12, Math.min(W - 12, p.x)); me.ty = Math.max(30, Math.min(H - 6, p.y)); }
  });
  const keys: Record<string, boolean> = {};
  const kd = (e: KeyboardEvent) => { keys[e.key.toLowerCase()] = true; if ((e.key === 'Enter' || e.key === ' ') && near && !panelOpen) enter(near); if (e.key === 'Escape' && panelOpen) closePanel(); };
  const ku = (e: KeyboardEvent) => { keys[e.key.toLowerCase()] = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  (root.querySelector('#vback') as HTMLElement).onclick = () => { closeVillage(ctx); ctx.onChange(); };
  cleanup = () => { removeEventListener('resize', onResize); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };

  function closePanel() { panelOpen = false; panel.classList.add('hidden'); panel.innerHTML = ''; upd(); ctx.onChange(); }
  function openPanel(b: Bld) {
    panelOpen = true; panel.classList.remove('hidden');
    const g = CAMP_GROUPS.find((x) => x.id === b.id)!;
    const items = CAMP.filter((x) => x.group === b.id);
    panel.innerHTML = `<h2>${g.name}</h2><div class="sub">${g.sub} · <span class="gold">보유 골드 ${save.gold}</span></div><div class="row" id="vcards"></div>` + (b.id === 'altar' ? `<div class="sub" id="vsum"></div>` : '') + `<button class="btn" id="vclose">닫기</button>`;
    const row = panel.querySelector('#vcards')!;
    for (const it of items) {
      const lv = save.up[it.id] || 0, maxed = lv >= it.max, cost = campCost(it, lv), ok = !maxed && save.gold >= cost;
      const bt = document.createElement('button'); bt.className = 'card camp' + (ok ? ' can' : '');
      bt.innerHTML = `<b>${it.name} Lv${lv}/${it.max}${ok ? ' <i class="tag">구매 가능</i>' : ''}</b><span>${it.desc(lv)}${maxed ? '' : ' → ' + it.desc(lv + 1)}</span><span class="k">${maxed ? '최대' : cost + ' 골드'}</span><span class="bar"><i style="width:${lv / it.max * 100}%"></i></span>`;
      bt.onclick = () => { if (maxed || save.gold < cost) return; save.gold -= cost; save.up[it.id] = lv + 1; ctx.applyPerm(); ctx.write(); ctx.sfx('pick'); flash = 0.6; openPanel(b); };
      row.appendChild(bt);
      if (it.id === 'srelic' && lv) {
        const rl = RELICS.find((r) => r.id === save.startRelic)!; const sb = document.createElement('button'); sb.className = 'card camp can'; sb.id = 'srsel';
        sb.innerHTML = `<b>시작 유물: ${rl.name}</b><span>${rl.desc}</span><span class="k">눌러서 바꾸기 (${START_RELICS.indexOf(save.startRelic) + 1}/${START_RELICS.length})</span>`;
        sb.onclick = () => { save.startRelic = START_RELICS[(START_RELICS.indexOf(save.startRelic) + 1) % START_RELICS.length]; ctx.applyPerm(); ctx.write(); ctx.sfx('ui'); openPanel(b); };
        row.appendChild(sb);
      }
    }
    const cs = cxStatus(save.codex); const on = cs.reduce((a, x) => a + x.tiers.filter((t) => t.on).length, 0), tot = cs.reduce((a, x) => a + x.tiers.length, 0);
    const sm = panel.querySelector('#vsum'); if (sm) sm.textContent = `도감 보너스 ${on}/${tot} 적용 중 (도감 비석에서 확인)`;
    (panel.querySelector('#vclose') as HTMLElement).onclick = closePanel;
  }
  let flash = 0;

  // ---- 그리기 ----
  const rr = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const rnd = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  function ground() {
    rr(0, 0, W, H, '#2c4a35');
    for (let i = 0; i < 260; i++) { const x = rnd(i) * W, y = rnd(i + 999) * H; rr(x, y, 2, 2, rnd(i + 5) > 0.5 ? '#35593f' : '#26402e'); }
    // 길: 계단 입구에서 각 건물 문으로
    const path = '#6e6150', edge = '#574c3f';
    rr(168, 150, 24, 300, edge); rr(170, 150, 20, 300, path);
    for (const b of BLDS) { const d = door(b); const x0 = Math.min(d.x, 180), x1 = Math.max(d.x, 180); if (b.id !== 'gate') { rr(x0, d.y - 4, x1 - x0, 18, edge); rr(x0, d.y - 2, x1 - x0, 14, path); } }
    for (let i = 0; i < 40; i++) rr(170 + rnd(i + 3) * 20, 150 + rnd(i + 77) * 300, 3, 2, '#85765f');
  }
  function tree(x: number, y: number, s = 1) { rr(x - 2 * s, y - 6 * s, 4 * s, 8 * s, '#4a3424'); rr(x - 11 * s, y - 26 * s, 22 * s, 20 * s, '#1f5a34'); rr(x - 7 * s, y - 32 * s, 14 * s, 8 * s, '#27703f'); rr(x - 9 * s, y - 24 * s, 6 * s, 4 * s, '#3b8b50'); }
  function lamp(x: number, y: number) { rr(x - 1, y - 22, 3, 22, '#2b2530'); const g = 0.6 + 0.2 * Math.sin(time * 3 + x); c.fillStyle = `rgba(255,210,110,${g * 0.35})`; c.beginPath(); c.arc(x, y - 24, 12, 0, 7); c.fill(); rr(x - 3, y - 27, 7, 7, '#ffd86a'); }
  function building(b: Bld) {
    const { x, y, w, h } = b; const hot = near === b; const cnt = b.kind === 'camp' ? purchasable(save, b.id) : 0;
    rr(x - 2, y + h - 2, w + 4, 8, 'rgba(0,0,0,.35)');
    if (b.kind === 'gate') {
      rr(x, y + 14, w, h - 14, '#2d2638'); rr(x + 10, y + 4, w - 20, 14, '#3a3046');
      for (let i = 0; i < 5; i++) { rr(x + 14 + i * 4, y + 22 + i * 12, w - 28 - i * 8, 10, i % 2 ? '#201a2a' : '#17121f'); rr(x + 14 + i * 4, y + 22 + i * 12, w - 28 - i * 8, 2, '#4a3f58'); }
      rr(x + 8, y + 18, 6, h - 22, '#463c55'); rr(x + w - 14, y + 18, 6, h - 22, '#463c55');
      const gl = 0.5 + 0.5 * Math.sin(time * 2.5); c.fillStyle = `rgba(255,120,60,${0.15 + gl * 0.2})`; c.fillRect(x + 20, y + 24, w - 40, h - 30);
    } else if (b.kind === 'codex') {
      rr(x + 30, y + 10, 60, 78, '#6a7a73'); rr(x + 34, y + 6, 52, 8, '#7d8f87'); rr(x + 30, y + 10, 6, 78, '#586861'); rr(x + 84, y + 10, 6, 78, '#586861');
      for (let i = 0; i < 6; i++) rr(x + 42, y + 22 + i * 10, 36 - (i % 3) * 8, 3, '#2f8a6a');
      rr(x + 20, y + 82, 80, 10, '#4a5a53');
    } else {
      rr(x + 6, y + 30, w - 12, h - 30, b.wall); for (let i = 0; i < 6; i++) rr(x + 6, y + 36 + i * 9, w - 12, 1, 'rgba(0,0,0,.2)');
      // 지붕
      for (let i = 0; i < 6; i++) rr(x + i * 3, y + 30 - (i + 1) * 5, w - i * 6, 5, i % 2 ? b.roof : shade(b.roof));
      rr(x + 2, y + 30, w - 4, 4, '#2a2020');
      rr(x + w / 2 - 12, y + h - 36, 24, 36, '#2a1e18'); rr(x + w / 2 - 10, y + h - 34, 20, 34, '#4a3626'); rr(x + w / 2 + 5, y + h - 18, 3, 3, '#ffd86a');
      rr(x + 14, y + 46, 22, 18, '#1b1620'); rr(x + 16, y + 48, 18, 14, `rgba(255,200,100,${0.5 + 0.2 * Math.sin(time * 2 + x)})`);
      rr(x + w - 36, y + 46, 22, 18, '#1b1620'); rr(x + w - 34, y + 48, 18, 14, `rgba(255,200,100,${0.5 + 0.2 * Math.cos(time * 2 + x)})`);
      if (b.id === 'forge') { rr(x + w - 24, y - 10, 12, 18, '#443a38'); const sm = (time * 20) % 18; c.fillStyle = 'rgba(200,200,200,.35)'; c.fillRect(x + w - 22, y - 12 - sm, 8, 8); }
    }
    if (hot) { c.strokeStyle = '#ffd86a'; c.lineWidth = 2; c.strokeRect(x - 3, y - 3, w + 6, h + 8); }
    // 간판
    c.font = '700 12px Galmuri11, sans-serif'; c.textAlign = 'center'; const tw = c.measureText(b.name).width + 14;
    rr(x + w / 2 - tw / 2, y - 22, tw, 17, '#1d1726'); rr(x + w / 2 - tw / 2, y - 22, tw, 2, hot ? '#ffd86a' : '#4b3f63');
    c.fillStyle = hot ? '#ffd86a' : '#f0e6d0'; c.fillText(b.name, x + w / 2, y - 9);
    if (cnt) { rr(x + w - 10, y - 36, 22, 16, '#2c6b3f'); c.fillStyle = '#d6ffe0'; c.font = '700 11px Galmuri11, sans-serif'; c.fillText('+' + cnt, x + w + 1, y - 24); }
  }
  function shade(h: string) { const n = parseInt(h.slice(1), 16); const r = Math.max(0, (n >> 16) - 24), g = Math.max(0, ((n >> 8) & 255) - 24), b = Math.max(0, (n & 255) - 24); return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0'); }
  function drawHero() {
    const sh = heroSheets[hero.id]?.[me.moving ? 'run' : 'idle']; if (!sh) return;
    const sc = 46 / hero.body; const f = Math.floor(time * (me.moving ? 12 : 7)) % sh.n;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(me.x, me.y, 10, 4, 0, 0, 7); c.fill();
    c.save(); c.translate(me.x, me.y); c.scale(me.face, 1); c.imageSmoothingEnabled = false;
    c.drawImage(sh.img, f * sh.fw, 0, sh.fw, sh.fh, -sh.fw / 2 * sc, -hero.feet * sc, sh.fw * sc, sh.fh * sc); c.restore();
  }
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; if (flash > 0) flash -= dt;
    if (!panelOpen) {
      let dx = me.tx - me.x, dy = me.ty - me.y;
      const kx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0), ky = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
      if (kx || ky) { me.tx = me.x; me.ty = me.y; target = null; dx = kx; dy = ky; }
      const d = Math.hypot(dx, dy);
      if (d > 3) { const sp = 120 * dt; const k = Math.min(1, sp / d); me.x += dx * (kx || ky ? sp / d : k); me.y += dy * (kx || ky ? sp / d : k); me.moving = true; if (Math.abs(dx) > 1) me.face = dx > 0 ? 1 : -1; me.x = Math.max(10, Math.min(W - 10, me.x)); me.y = Math.max(30, Math.min(H - 4, me.y)); } else me.moving = false;
      near = null; for (const b of BLDS) { const dd = door(b); if (Math.hypot(me.x - dd.x, me.y - dd.y) < 40) near = b; }
      if (target && near === target && !me.moving) { const t = target; target = null; enter(t); }
      hint.textContent = near ? `${near.name}: 눌러서 들어가기` : '건물을 눌러 다가가세요 (화살표/WASD도 가능)';
    }
    c.save(); c.translate(ox, oy); c.scale(scale, scale); c.imageSmoothingEnabled = false;
    c.beginPath(); c.rect(0, 0, W, H); c.clip();
    ground();
    tree(20, 200); tree(340, 200, 1.1); tree(30, 400); tree(335, 420); tree(60, 535, 0.9); tree(315, 540, 0.9); tree(200, 215, 0.8);
    lamp(150, 190); lamp(210, 190); lamp(150, 400); lamp(210, 400);
    const items: { y: number; f: () => void }[] = BLDS.map((b) => ({ y: b.y + b.h, f: () => building(b) }));
    items.push({ y: me.y, f: drawHero }); items.sort((a, b) => a.y - b.y); for (const it of items) it.f();
    if (flash > 0) { c.fillStyle = `rgba(255,216,106,${flash * 0.25})`; c.fillRect(0, 0, W, H); }
    c.restore();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  (window as any).__village = { me, BLDS, enter: (id: string) => enter(BLDS.find((b) => b.id === id)!), tap: (x: number, y: number) => cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: ox + x * scale, clientY: oy + y * scale })) };
}
