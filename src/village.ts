import { heroSheets } from './assets';
import { CAMP, CAMP_GROUPS, START_RELICS, RELICS, campCost, cxStatus, HEROES } from './data';
import type { SaveData } from './save';

// 마을 화면: 캐릭터를 움직여 건물에 다가가 눌러 이용한다. 모든 그림은 코드로 그린다(별도 에셋 없음).
const W = 360, H = 640;
interface Bld { id: string; name: string; sub: string; x: number; y: number; w: number; h: number; sx: number; sy: number; kind: 'camp' | 'codex' | 'gate'; }
// x,y,w,h: 눌러서 들어가는 영역(그림 위 좌표), sx,sy: 문 앞에 서는 자리
const BLDS: Bld[] = [
  { id: 'forge', name: '대장간', sub: '전투 능력', x: 10, y: 30, w: 135, h: 120, sx: 100, sy: 158, kind: 'camp' },
  { id: 'yard', name: '단련장', sub: '생존과 이동', x: 205, y: 25, w: 150, h: 125, sx: 250, sy: 158, kind: 'camp' },
  { id: 'altar', name: '제단과 시장', sub: '성장과 보상', x: 0, y: 170, w: 150, h: 130, sx: 155, sy: 292, kind: 'camp' },
  { id: 'codex', name: '도감 비석', sub: '발견 보너스', x: 205, y: 190, w: 150, h: 125, sx: 235, sy: 318, kind: 'codex' },
  { id: 'gate', name: '계단 입구', sub: '영웅 선택', x: 140, y: 350, w: 90, h: 190, sx: 180, sy: 352, kind: 'gate' },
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
  const me = { x: 180, y: 250, tx: 180, ty: 250, face: 1, moving: false, t: 0 };
  let target: Bld | null = null; let near: Bld | null = null; let panelOpen = false; let time = 0;
  const door = (b: Bld) => ({ x: b.sx, y: b.sy });
  const upd = () => { hud.textContent = `보유 골드 ${save.gold}`; };
  upd();

  const toWorld = (e: PointerEvent) => ({ x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale });
  const hit = (p: { x: number; y: number }) => BLDS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  const enter = (b: Bld) => { ctx.sfx('ui'); if (b.kind === 'gate') { ctx.onGate(); return; } if (b.kind === 'codex') { ctx.openCodex(); return; } openPanel(b); };
  cv.addEventListener('pointerdown', (e) => {
    if (panelOpen) return; const p = toWorld(e); const b = hit(p);
    if (b) { target = b; const d = door(b); me.tx = d.x; me.ty = d.y; } else { target = null; me.tx = Math.max(12, Math.min(W - 12, p.x)); me.ty = Math.max(40, Math.min(352, p.y)); }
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

  // ---- 그리기 ----  (배경은 생성 이미지, 간판과 표시만 코드로)
  const bg = new Image(); let bgOk = false; bg.onload = () => { bgOk = true; }; bg.src = import.meta.env.BASE_URL + 'assets/village/village_bg.jpg';
  const rr = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let fill: HTMLCanvasElement | null = null, fillKey = '';
  function mkFill() {
    fillKey = innerWidth + 'x' + innerHeight; const f = document.createElement('canvas'); f.width = Math.ceil(innerWidth / 4); f.height = Math.ceil(innerHeight / 4); const g = f.getContext('2d')!;
    const k = Math.max(f.width / bg.width, f.height / bg.height); g.filter = 'blur(3px) brightness(0.45)'; g.drawImage(bg, (f.width - bg.width * k) / 2, (f.height - bg.height * k) / 2, bg.width * k, bg.height * k); fill = f;
  }
  function building(b: Bld) {
    const hot = near === b; const cnt = b.kind === 'camp' ? purchasable(save, b.id) : 0;
    const cx = b.sx, cy = b.sy + 15;
    if (hot) { c.fillStyle = `rgba(255,216,106,${0.10 + 0.07 * Math.sin(time * 5)})`; c.fillRect(b.x, b.y, b.w, b.h); }
    c.font = '700 12px Galmuri11, sans-serif'; c.textAlign = 'center'; const tw = c.measureText(b.name).width + 16;
    rr(cx - tw / 2, cy - 12, tw, 18, 'rgba(18,13,26,.86)'); rr(cx - tw / 2, cy - 12, tw, 2, hot ? '#ffd86a' : '#6b5a8a');
    c.fillStyle = hot ? '#ffd86a' : '#f0e6d0'; c.fillText(b.name, cx, cy + 1);
    if (cnt) { const bx = cx + tw / 2 - 4, by = cy - 22; rr(bx, by, 22, 15, '#2c6b3f'); rr(bx, by, 22, 2, '#7dffa0'); c.fillStyle = '#d6ffe0'; c.font = '700 11px Galmuri11, sans-serif'; c.fillText('+' + cnt, bx + 11, by + 12); }
  }
  function drawHero() {
    const sh = heroSheets[hero.id]?.[me.moving ? 'run' : 'idle']; if (!sh) return;
    const sc = 54 / hero.body; const f = Math.floor(time * (me.moving ? 12 : 7)) % sh.n;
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
      if (d > 3) { const sp = 120 * dt; const k = Math.min(1, sp / d); me.x += dx * (kx || ky ? sp / d : k); me.y += dy * (kx || ky ? sp / d : k); me.moving = true; if (Math.abs(dx) > 1) me.face = dx > 0 ? 1 : -1; me.x = Math.max(10, Math.min(W - 10, me.x)); me.y = Math.max(40, Math.min(352, me.y)); } else me.moving = false;
      near = null; for (const b of BLDS) { const dd = door(b); if (Math.hypot(me.x - dd.x, me.y - dd.y) < 40) near = b; }
      if (target && near === target && !me.moving) { const t = target; target = null; enter(t); }
      hint.textContent = near ? `${near.name}: 눌러서 들어가기` : '건물을 눌러 다가가세요 (화살표/WASD도 가능)';
    }
    if (bgOk) { if (!fill || fillKey !== innerWidth + 'x' + innerHeight) mkFill(); c.drawImage(fill!, 0, 0, innerWidth, innerHeight); }
    c.save(); c.translate(ox, oy); c.scale(scale, scale); c.imageSmoothingEnabled = false;
    c.beginPath(); c.rect(0, 0, W, H); c.clip();
    if (bgOk) c.drawImage(bg, 0, 0, W, H); else rr(0, 0, W, H, '#1a1724');
    const items: { y: number; f: () => void }[] = [];
    items.push({ y: me.y, f: drawHero }); for (const b of BLDS) building(b); items.sort((a, b) => a.y - b.y); for (const it of items) it.f();
    if (flash > 0) { c.fillStyle = `rgba(255,216,106,${flash * 0.25})`; c.fillRect(0, 0, W, H); }
    c.restore();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  (window as any).__village = { me, BLDS, enter: (id: string) => enter(BLDS.find((b) => b.id === id)!), tap: (x: number, y: number) => cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: ox + x * scale, clientY: oy + y * scale })) };
}
