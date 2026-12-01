import { BOSS_LINES, HERO_KIT, eKey, EVOS, BOSSES, BOSS_BASE_HP, ENEMIES, HEROES, MUTS, DIFFS, RULES, CURSES, RELICS, PASSIVES, WEAPONS, type BossDef, type CM, type Card, type EnemyDef, type HeroDef, type MutId, type Pat, type WeaponId } from './data';
import { sfx } from './audio';
import { bossArt, bossBBox, bossSheets, creatureSheets, fxSheets, heroSheets, tiles, type Sheet } from './assets';

const FONT = '"Galmuri11","Apple SD Gothic Neo","Noto Sans CJK KR","Malgun Gothic",sans-serif';
export const FLOOR_SEC = 90;
const bd3 = (n: number) => Math.max(1, Math.min(3, n));
// 층별 테마: 바닥 타일 세트(0 돌, 16 이끼) + 곱연산 색조 + 이름
export const THEMES: { set: number; tint: string; name: string }[] = [
  { set: 0, tint: '#ffffff', name: '지하 입구' },
  { set: 0, tint: '#9db4ff', name: '차가운 회랑' },
  { set: 0, tint: '#ff9f90', name: '핏빛 홀' },
  { set: 16, tint: '#ffffff', name: '이끼 동굴' },
  { set: 16, tint: '#8dffc8', name: '독 늪' },
  { set: 16, tint: '#d49bff', name: '저주받은 숲' },
  { set: 0, tint: '#ffbf7a', name: '용암 회랑' },
  { set: 0, tint: '#a58ad0', name: '심연' },
  { set: 16, tint: '#ff8a8a', name: '탐욕의 심장' },
];

// 층 테마별 바닥 모양 오버레이 (코드로 직접 그림, 외부 에셋 없음). 64px 타일 4변형 캐시
const shapeCache: HTMLCanvasElement[][] = [];
function rnd(seed: number) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
function shapeTile(theme: number, v: number): HTMLCanvasElement {
  shapeCache[theme] ??= [];
  if (shapeCache[theme][v]) return shapeCache[theme][v];
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d')!;
  const r = rnd(theme * 17 + v * 5 + 3);
  const line = (col: string, w: number, pts: number[][]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) c.lineTo(q[0], q[1]); c.stroke(); };
  switch (theme) {
    case 0: // 지하 입구: 큰 사각 석판 + 균열
      c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 61, 61);
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1; c.strokeRect(4.5, 4.5, 55, 55);
      if (v % 2) line('rgba(0,0,0,0.45)', 2, [[10 + r() * 10, 12], [24, 28], [20 + r() * 10, 44], [34, 58]]);
      break;
    case 1: // 차가운 회랑: 마름모(다이아) 얼음 타일
      c.strokeStyle = 'rgba(190,225,255,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(32, 2); c.lineTo(62, 32); c.lineTo(32, 62); c.lineTo(2, 32); c.closePath(); c.stroke();
      c.fillStyle = 'rgba(220,240,255,0.14)'; c.fill();
      line('rgba(255,255,255,0.5)', 1, [[22, 22], [30, 18]]);
      break;
    case 2: // 핏빛 홀: 어두운 줄눈 벽돌 + 핏자국
      c.fillStyle = 'rgba(40,0,0,0.5)'; c.fillRect(0, 30, 64, 4); c.fillRect(0, 0, 64, 3); c.fillRect(v % 2 ? 16 : 40, 0, 3, 32); c.fillRect(v % 2 ? 44 : 20, 32, 3, 32);
      c.fillStyle = 'rgba(160,10,10,0.55)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(8 + r() * 48, 8 + r() * 48, 2 + r() * 4, 0, 7); c.fill(); }
      break;
    case 3: // 이끼 동굴: 둥근 자갈 + 이끼 덩어리
      c.strokeStyle = 'rgba(0,30,0,0.5)'; c.lineWidth = 2; for (const [x, y, rr] of [[16, 16, 13], [46, 18, 12], [18, 47, 12], [48, 46, 13]]) { c.beginPath(); c.arc(x, y, rr, 0, 7); c.stroke(); }
      c.fillStyle = 'rgba(90,170,60,0.4)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(r() * 64, r() * 64, 3 + r() * 5, 0, 7); c.fill(); }
      break;
    case 4: // 독 늪: 물결 + 거품
      c.strokeStyle = 'rgba(160,255,120,0.4)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const y = 12 + i * 20 + (v % 2) * 4; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(16, y - 8, 32, y + 8, 48, y - 4); c.lineTo(64, y); c.stroke(); }
      c.fillStyle = 'rgba(200,255,150,0.35)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(r() * 64, r() * 64, 2 + r() * 3, 0, 7); c.fill(); }
      break;
    case 5: // 저주받은 숲: 나무 널빤지 + 뿌리/가시
      c.fillStyle = 'rgba(20,0,30,0.5)'; for (const x of [0, 21, 42]) c.fillRect(x, 0, 3, 64);
      line('rgba(70,20,90,0.8)', 3, [[10, 64], [14, 40], [26, 30], [24, 10]]); line('rgba(70,20,90,0.8)', 2, [[14, 40], [4, 28]]);
      c.fillStyle = 'rgba(200,120,255,0.5)'; c.beginPath(); c.arc(40 + r() * 16, 20 + r() * 30, 3, 0, 7); c.fill();
      break;
    case 6: // 용암 회랑: 육각 균열 + 빛나는 용암 틈
      c.strokeStyle = 'rgba(255,120,20,0.9)'; c.lineWidth = 2.5; c.shadowColor = '#ff6a00'; c.shadowBlur = 6;
      line('rgba(255,120,20,0.9)', 2.5, [[0, 20], [14, 26], [22, 44], [40, 50], [64, 44]]); line('rgba(255,150,30,0.9)', 2, [[22, 44], [26, 64]]); line('rgba(255,150,30,0.9)', 2, [[14, 26], [20, 0]]);
      c.shadowBlur = 0; c.strokeStyle = 'rgba(30,10,0,0.55)'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 61, 61);
      break;
    case 7: // 심연: 동심 원형 룬 문양
      c.strokeStyle = 'rgba(190,150,255,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.stroke(); c.beginPath(); c.arc(32, 32, 14, 0, 7); c.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + v * 0.3; line('rgba(190,150,255,0.5)', 2, [[32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14], [32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26]]); }
      c.fillStyle = 'rgba(0,0,20,0.35)'; c.fillRect(0, 0, 64, 64); break;
    default: // 탐욕의 심장: 육각 맥관 + 금화 문양
      c.strokeStyle = 'rgba(255,60,60,0.6)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; const x = 32 + Math.cos(a) * 26, y = 32 + Math.sin(a) * 26; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.stroke();
      c.fillStyle = 'rgba(255,210,60,0.55)'; c.beginPath(); c.arc(32, 32, 7, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,70,0,0.8)'; c.lineWidth = 1.5; c.stroke();
      line('rgba(255,40,40,0.5)', 1.5, [[32, 39], [32, 58]]); line('rgba(255,40,40,0.5)', 1.5, [[32, 25], [32, 6]]);
  }
  return (shapeCache[theme][v] = cv);
}
export const themeOf = (floor: number) => THEMES[(Math.max(1, floor) - 1) % THEMES.length];

interface BossState { pats: Pat[]; p2: boolean; def: BossDef; cd: number; st: 'move' | 'wind' | 'dash'; stT: number; pat: Pat | null; pi: number; tx: number; ty: number; ang: number; alpha: number; atkT: number; enraged: boolean; }
interface Enemy { at?: number; st?: number; dx?: number; dy?: number; elite?: boolean; def: EnemyDef; x: number; y: number; hp: number; maxhp: number; t: number; flash: number; face: number; kx: number; ky: number; dmg: number; boss?: BossState; burn?: { t: number; dps: number }; poison?: { t: number; dps: number }; slowT?: number; dotAcc?: number; }
interface Hz { kind: 'circle' | 'ring' | 'line' | 'zone' | 'cone'; x: number; y: number; r: number; R: number; ang: number; len: number; w: number; warn: number; t: number; dmg: number; dur: number; done: boolean; tick: number; speed: number; spread: number; }
interface EProj { x: number; y: number; vx: number; vy: number; r: number; dmg: number; life: number; kind: string; }
const SHOW: Record<string, number> = { ew2: 120, ew3: 100, worm: 84, mummy: 150, dragon: 190 };
interface Proj { x: number; y: number; vx: number; vy: number; dmg: number; pierce: number; life: number; kind: WeaponId; hit: Set<Enemy>; r: number; target?: Enemy; src?: Wpn; col?: string; tx?: number; ty?: number; }
interface Gem { x: number; y: number; v: number; mag: boolean; }
interface Coin { x: number; y: number; v: number; mag: boolean; }
interface Slash { evo?: boolean; x: number; y: number; ang: number; arc: number; r: number; t: number; dur: number; }
interface Fx { name: string; x: number; y: number; t: number; scale: number; flip?: boolean; life?: number; follow?: boolean; dy?: number; a?: number; }
interface Corpse { id: string; x: number; y: number; t: number; face: number; scale: number; }
interface Dmg { x: number; y: number; v: number; t: number; crit?: boolean; }
interface Wpn { evo?: boolean; id: WeaponId; lv: number; t: number; alt: number; mut?: MutId; ang?: number; hitcd?: Map<Enemy, number>; }
interface Ring { x: number; y: number; r: number; t: number; dur: number; col: string; }

export type GameState = 'menu' | 'play' | 'levelup' | 'dead' | 'clear' | 'end';

export class Game {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w = 0; h = 0; dpr = 1; zoom = 1;
  state: GameState = 'menu';
  frozen = false;
  hero: HeroDef = HEROES[0];

  // 플레이어
  px = 0; py = 0; hp = 100; maxHp = 100; face = 1; moving = false;
  invul = 0; hurtT = 0; atkT = 0; deadT = 0;
  level = 1; xp = 0; xpNeed = 5;
  weapons: Wpn[] = [];
  mods = { might: 1, haste: 1, magnet: 70, speed: 1, greed: 1 };
  passiveLv: Record<string, number> = {};

  // 월드
  enemies: Enemy[] = [];
  projs: Proj[] = [];
  gems: Gem[] = [];
  coins: Coin[] = [];
  slashes: Slash[] = [];
  perm: Record<string, number> = {}; startRelic = 'r_regen'; cdx: Record<string, number> = {};
  diff = 'normal'; rules: string[] = []; autoMove = false; onDiscover?: (key: string) => void; onSkill?: (heroId: string) => void;
  discover(k: string) { this.onDiscover?.(k); }
  rings: Ring[] = [];
  relics = new Set<string>(); curses: string[] = []; killAcc = 0; revived = false;
  cm: CM = { eHp: 1, eSpd: 1, eDmg: 1, eCnt: 1, xp: 1, gold: 1, taken: 1, crit: 0, pspd: 1, cd: 1, might: 1, maxhp: 1, magnet: 1, drain: 0 };
  found = new Set<string>();
  fxs: Fx[] = [];
  corpses: Corpse[] = [];
  dmgs: Dmg[] = [];
  cut: { id: string; kind: 'intro' | 'p2' | 'kill'; line: string; t: number; dur: number; name: string; title: string; slot: number } | null = null; deathFx: { t: number; x: number; y: number; n: number }[] = [];
  introT = 0; introSlot = 1; introX = 0; introY = 0; bannerSub = '';
  themeFrom = 0; themeT = 1; flashT = 0; sweepT = 0;
  time = 0; floor = 1; kills = 0; gold = 0; shake = 0; banner = ''; bannerT = 0; spawnAcc = 0;
  animT = 0;
  hazards: Hz[] = [];
  eprojs: EProj[] = [];
  eliteT = 18;
  skillCdMax = 14; skillCd = 6; skillT = 0; skillKind = ''; skillQ: { t: number; x: number; y: number; r: number; dmg: number; fx: string }[] = []; skillFlash = 0; ldx = 1; ldy = 0;
  ft = 0; bossSpawned = false; bossDefeatT = -1; clearedOnce = false; bossEnemy: Enemy | null = null;
  trans: { cards: Card[]; t: number } | null = null;
  endKind: 'dead' | 'return' = 'dead';
  onTrans?: (cards: Card[]) => void;
  onTransEnd?: () => void;
  onClear?: () => void;

  // 입력
  keys = new Set<string>();
  joy: { id: number; ox: number; oy: number; x: number; y: number } | null = null;
  auto = false; // 봇(검증용)
  curveOn = true; // 층별 난이도 곡선(1층=1.0 유지, 2층부터 상승). ?curve=0 이면 이전 수치(비교용)
  // 층별 추가 배율 (가안): 체력/피해/수/이동속도
  fHp(f = this.floor) { return this.curveOn ? 1 + 0.08 * (f - 1) + 0.025 * (f - 1) * (f - 1) : 1; }
  fDmg(f = this.floor) { return this.curveOn ? 1 + 0.05 * (f - 1) : 1; }
  fCnt(f = this.floor) { return this.curveOn ? 1 + 0.05 * (f - 1) + 0.005 * (f - 1) * (f - 1) : 1; }
  fSpd(f = this.floor) { return this.curveOn ? Math.min(1.25, 1 + 0.025 * (f - 1)) : 1; }
  sx = 0; sy = 0; faceT = 0; botGem: Gem | null = null; // 이동 위임: 조향 평활화/방향 전환 지연/목표 고정
  seed = 1;

  onLevelUp?: (cards: Card[]) => void;
  onDead?: () => void;
  choices: Card[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindInput();
  }

  rnd() { // 시드 가능한 난수 (검증 재현용)
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.zoom = Math.max(0.7, Math.min(1.5, Math.min(this.w, this.h) / 520));
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if ((k === ' ' || k === 'e') && this.state === 'play' && !this.frozen) { this.castSkill(); e.preventDefault(); }
      if (this.frozen) return;
      if (['1', '2', '3'].includes(k)) { if (this.state === 'levelup') this.pick(Number(k) - 1); else if (this.state === 'play' && this.trans) this.pickTrans(Number(k) - 1); }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      if (this.state !== 'play') return;
      { const b = this.skillBtn(), r = c.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - b.x, e.clientY - r.top - b.y) < b.r + 14) { this.castSkill(); return; } }
      c.setPointerCapture(e.pointerId);
      this.joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
    });
    c.addEventListener('pointermove', (e) => { if (this.joy && this.joy.id === e.pointerId) { this.joy.x = e.clientX; this.joy.y = e.clientY; } });
    const up = (e: PointerEvent) => { if (this.joy && this.joy.id === e.pointerId) this.joy = null; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }

  // ---------- 새 판 ----------
  start(heroId: string) {
    this.hero = HEROES.find((h) => h.id === heroId) || HEROES[0];
    this.px = 0; this.py = 0; this.maxHp = this.hero.hp; this.hp = this.maxHp; this.face = 1;
    this.invul = 0; this.hurtT = 0; this.atkT = 0; this.deadT = 0;
    this.level = 1; this.xp = 0; this.xpNeed = this.needFor(1);
    this.weapons = [{ id: this.hero.startWeapon, lv: 1, t: 0.3, alt: 0 }];
    this.mods = { might: 1, haste: 1, magnet: 70, speed: 1, greed: 1 };
    this.passiveLv = {}; this.relics = new Set(); this.curses = []; this.killAcc = 0; this.revived = false; this.cm = { eHp: 1, eSpd: 1, eDmg: 1, eCnt: 1, xp: 1, gold: 1, taken: 1, crit: 0, pspd: 1, cd: 1, might: 1, maxhp: 1, magnet: 1, drain: 0 };
    { const u = this.perm; const l = (k: string) => u[k] || 0;
      this.maxHp = Math.round(this.maxHp * (1 + 0.08 * l('hp')) * (1 + 0.05 * l('hp2'))); this.hp = this.maxHp;
      this.mods.might *= (1 + 0.04 * l('might')) * (1 + 0.03 * l('might2')); this.cm.crit += 0.01 * l('crit'); this.mods.speed *= 1 + 0.02 * l('speed'); this.mods.greed *= (1 + 0.05 * l('greed')) * (1 + 0.04 * l('greed2'));
      this.mods.magnet *= 1 + 0.08 * l('magnet'); this.mods.haste *= 1 - 0.02 * l('haste'); this.cm.xp *= 1 + 0.04 * l('xp'); 
      const x = this.cdx; this.maxHp = Math.round(this.maxHp * (1 + (x.hp || 0))); this.hp = this.maxHp; this.mods.might *= 1 + (x.might || 0); this.mods.speed *= 1 + (x.speed || 0); this.mods.greed *= 1 + (x.gold || 0); this.mods.magnet *= 1 + (x.magnet || 0); this.cm.xp *= 1 + (x.xp || 0); this.cm.taken *= 1 - (x.taken || 0); }
    { const cm = this.cm as unknown as Record<string, number>;
      const ap = (fx: Record<string, number | undefined>) => { for (const k of Object.keys(fx)) { const v = fx[k]!; if (k === 'crit' || k === 'drain') cm[k] += v; else cm[k] *= v; } };
      ap((DIFFS.find((d) => d.id === this.diff) || DIFFS[0]).fx as Record<string, number>);
      for (const r of this.rules) { const d = RULES.find((x) => x.id === r); if (d) ap(d.fx as Record<string, number>); }
      this.maxHp = Math.max(10, Math.round(this.maxHp * this.cm.maxhp)); this.hp = this.maxHp; this.mods.might *= this.cm.might; this.cm.might = 1; this.cm.maxhp = 1; }
    this.discover('w:' + this.hero.startWeapon);
    if (this.perm.srelic) this.relics.add(this.startRelic);
    this.xp += (this.perm.xpstart || 0);
    this.skillCd = 6; this.skillT = 0; this.skillKind = ''; this.skillQ = []; this.skillFlash = 0;
    { const id = this.hero.id;
      if (id === 'hero_knight') this.cm.taken *= 0.93;
      else if (id === 'martial_hero') this.mods.haste *= 0.92;
      else if (id === 'huntress') this.cm.xp *= 1.08;
      else if (id === 'evil_wizard') this.mods.might *= 1.08;
      else if (id === 'fantasy_warrior') this.mods.greed *= 1.12;
      else if (id === 'medieval_warrior') this.cm.crit += 0.06;
      else if (id === 'medieval_king') this.mods.magnet *= 1.25; }
    this.enemies = []; this.projs = []; this.gems = []; this.coins = []; this.slashes = []; this.rings = []; this.fxs = []; this.corpses = []; this.dmgs = [];
    this.time = 0; this.floor = 1; this.kills = 0; this.gold = 0; this.shake = 0; this.spawnAcc = 0;
    this.hazards = []; this.eprojs = []; this.eliteT = 18; this.ft = 0; this.bossSpawned = false; this.bossDefeatT = -1; this.clearedOnce = false; this.bossEnemy = null; this.cut = null; this.deathFx = []; this.trans = null; this.endKind = 'dead';
    this.banner = `1층 · ${themeOf(1).name}`; this.bannerT = 2.2; this.themeT = 1; this.flashT = 0; this.sweepT = 0;
    this.state = 'play';
  }

  needFor(level: number) { return Math.floor(5 + (level - 1) * 4.5 + Math.pow(level - 1, 1.4)); }

  // ---------- 업데이트 ----------
  update(dt: number) {
    this.animT += dt;
    for (const d of this.dmgs) d.t += dt;
    this.dmgs = this.dmgs.filter((d) => d.t < 0.7);
    for (const f of this.fxs) { f.t += dt; if (f.follow) { f.x = this.px; f.y = this.py + (f.dy || 0); } }
    this.fxs = this.fxs.filter((f) => f.t < (f.life ?? fxSheets[f.name].n / (fxSheets[f.name].fps || 20)));
    for (const s of this.slashes) s.t += dt;
    for (const r of this.rings) r.t += dt;
    this.rings = this.rings.filter((r) => r.t < r.dur);
    this.slashes = this.slashes.filter((s) => s.t < s.dur);
    for (const c of this.corpses) c.t += dt;
    this.corpses = this.corpses.filter((c) => c.t < 1.2);
    this.shake = Math.max(0, this.shake - dt * 30);
    if (this.bannerT > 0) { this.bannerT -= dt; if (this.bannerT <= 0) this.bannerSub = ''; }
    if (this.themeT < 1) this.themeT = Math.min(1, this.themeT + dt / 1.6);
    if (this.flashT > 0) this.flashT -= dt;
    if (this.introT > 0) { this.introT -= dt; if (this.introSlot === 3) this.shake = Math.max(this.shake, 3); }
    if (this.sweepT > 0) this.sweepT -= dt;
    if (this.cut) { this.cut.t += dt; if (this.cut.t >= this.cut.dur) this.cut = null; }
    for (const d of this.deathFx) { d.t -= dt; if (d.t <= 0 && d.n > 0) { d.n = -1; const a = Math.random() * 6.28, r = 10 + Math.random() * 34; this.fxs.push({ name: 'explosion', x: d.x + Math.cos(a) * r, y: d.y - 16 + Math.sin(a) * r * 0.6, t: 0, scale: 1.6 + Math.random() * 1.6 }); this.rings.push({ x: d.x, y: d.y, r: 90 + Math.random() * 60, t: 0, dur: 0.5, col: '#ffd24a' }); this.shake = Math.max(this.shake, 5); sfx('hit'); } }
    this.deathFx = this.deathFx.filter((d) => d.n > 0);
    if (this.state === 'dead') { this.deadT += dt; return; }
    if (this.state !== 'play') return;

    this.time += dt;
    this.ft += dt;
    this.floorFlow(dt);
    if (this.trans) {
      this.trans.t -= dt;
      if (this.trans.t <= 0) this.pickTrans(Math.floor(this.rnd() * this.trans.cards.length));
    }

    // 이동
    let dx = 0, dy = 0;
    if (this.auto) {
      [dx, dy] = this.botMove();
    } else if (this.autoMove) {
      // 이동 위임: 매 프레임 바뀌는 목표 방향을 그대로 쓰면 좌우로 떨려서, 조향을 부드럽게 따라가게 함
      const [tx, ty] = this.botMove(); const k = 1 - Math.exp(-dt / 0.2);
      this.sx += (tx - this.sx) * k; this.sy += (ty - this.sy) * k; dx = this.sx; dy = this.sy;
    } else {
      this.sx = this.sy = 0;
      if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;
      if (this.joy) {
        const jx = this.joy.x - this.joy.ox, jy = this.joy.y - this.joy.oy;
        const m = Math.hypot(jx, jy);
        if (m > 8) { dx = jx / Math.max(m, 1); dy = jy / Math.max(m, 1); const k = Math.min(1, m / 50); dx *= k; dy *= k; }
      }
    }
    const m = Math.hypot(dx, dy);
    this.moving = m > 0.05;
    if (m > 1) { dx /= m; dy /= m; }
    const sp = this.hero.speed * this.mods.speed * this.cm.pspd * (this.relics.has('r_boots') ? 1.1 : 1) * (this.skillT > 0 && this.skillKind === 'gale' ? 1.4 : 1);
    if (m > 0.3) { this.ldx = dx / (Math.hypot(dx, dy) || 1); this.ldy = dy / (Math.hypot(dx, dy) || 1); }
    this.px += dx * sp * dt; this.py += dy * sp * dt;
    if (this.autoMove && !this.auto) { // 이동 위임: 방향 전환은 일정 시간 유지될 때만 (좌우 깜빡임 방지)
      const want = dx > 0 ? 1 : -1;
      if (Math.abs(dx) > 0.3 && want !== this.face) { this.faceT += dt; if (this.faceT > 0.25) { this.face = want; this.faceT = 0; } } else this.faceT = Math.max(0, this.faceT - dt * 2);
    } else if (Math.abs(dx) > 0.1) this.face = dx > 0 ? 1 : -1;
    this.invul = Math.max(0, this.invul - dt);
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.atkT = Math.max(0, this.atkT - dt);
    this.updateSkill(dt);

    this.updateRelics(dt);
    this.spawn(dt);
    this.updateDots(dt);
    this.updateEnemies(dt);
    this.updateWeapons(dt);
    this.updateProjs(dt);
    this.updatePickups(dt);

    if (this.hp <= 0 && this.relics.has('r_revive') && !this.revived) {
      this.revived = true; this.hp = this.maxHp * 0.4; this.invul = 2; this.fxs.push({ name: 'heal', x: this.px, y: this.py - 10, t: 0, scale: 3 }); this.banner = '불사조의 부활'; this.bannerT = 2;
      for (const e of this.enemies) { const d = Math.hypot(e.x - this.px, e.y - this.py) || 1; if (d < 200) { e.kx += (e.x - this.px) / d * 500; e.ky += (e.y - this.py) / d * 500; } }
    }
    if (this.hp <= 0) {
      sfx('dead'); this.state = 'dead'; this.deadT = 0; this.joy = null; this.endKind = 'dead';
      this.onDead?.();
    }
  }

  spawnElite() {
    const def = ENEMIES.find((q) => q.elite && q.fl![0] === ((this.floor - 1) % 9) + 1); if (!def) return;
    const ang = this.rnd() * Math.PI * 2; const dist = Math.max(this.w, this.h) / this.zoom * 0.55 + 40;
    const hp = def.hp * (1 + 0.1 * (this.floor - 1) + this.time / 900) * this.cm.eHp;
    this.enemies.push({ def, elite: true, x: this.px + Math.cos(ang) * dist, y: this.py + Math.sin(ang) * dist, hp, maxhp: hp, t: 0, flash: 0, face: 1, kx: 0, ky: 0, dmg: def.dmg * (1 + 0.1 * (this.floor - 1)) * this.cm.eDmg, at: 2 });
    this.banner = `정예 출현 · ${def.name}`; this.bannerT = 2; this.shake = Math.max(this.shake, 4); sfx('hurt');
  }

  spawn(dt: number) {
    this.eliteT -= dt;
    if (this.eliteT <= 0 && !this.bossEnemy && this.ft >= 12 && this.ft < FLOOR_SEC - 12 && !this.enemies.some((q) => q.elite)) { this.eliteT = this.curveOn ? Math.max(30, 50 - 3 * (this.floor - 1)) : 50; this.spawnElite(); }
    let target = Math.min(230, (10 + this.time * 0.32 + (this.floor - 1) * 7) * this.cm.eCnt * this.fCnt());
    if (this.bossEnemy) target = Math.min(target, 14);
    if (this.enemies.length >= target) return;
    this.spawnAcc += dt * (3 + this.floor * 0.6) * this.fCnt();
    while (this.spawnAcc >= 1 && this.enemies.length < target) {
      this.spawnAcc -= 1;
      const pool = ENEMIES.filter((e) => !e.elite && (e.fl ? e.fl.includes(this.floor) : e.from <= this.floor));
      const tot = pool.reduce((a, e) => a + e.weight, 0);
      let r = this.rnd() * tot; let def = pool[0];
      for (const e of pool) { r -= e.weight; if (r <= 0) { def = e; break; } }
      if (def.ai === 'ranged' && this.enemies.filter((q) => q.def.ai === 'ranged' && !q.elite).length >= 2 + Math.floor(this.floor / (this.curveOn ? 2 : 3))) def = pool.find((q) => !q.ai) || pool[0];
      const ang = this.rnd() * Math.PI * 2;
      const dist = Math.max(this.w, this.h) / this.zoom * 0.6 + 40;
      const hpMul = 1 + 0.28 * (this.floor - 1) + this.time / 260;
      const hp = def.hp * hpMul * this.cm.eHp * this.fHp();
      this.enemies.push({ def, x: this.px + Math.cos(ang) * dist, y: this.py + Math.sin(ang) * dist, hp, maxhp: hp, t: this.rnd() * 3, flash: 0, face: 1, kx: 0, ky: 0, dmg: def.dmg * (1 + 0.14 * (this.floor - 1)) * this.cm.eDmg * this.fDmg() });
    }
  }

  updateEnemies(dt: number) {
    const cell = 40; const grid = new Map<number, Enemy[]>();
    const key = (cx: number, cy: number) => cx * 73856093 ^ cy * 19349663;
    for (const e of this.enemies) {
      const k = key(Math.floor(e.x / cell), Math.floor(e.y / cell));
      const a = grid.get(k); if (a) a.push(e); else grid.set(k, [e]);
    }
    for (const e of this.enemies) {
      e.t += dt; e.flash = Math.max(0, e.flash - dt);
      const dx = this.px - e.x, dy = this.py - e.y; const d = Math.hypot(dx, dy) || 1;
      if (e.boss) {
        this.updateBoss(e, dt, dx, dy, d);
        if (d < e.def.r + 12 && e.boss.alpha > 0.5) this.hurtPlayer(e.dmg);
        continue;
      }
      if (e.slowT && e.slowT > 0) e.slowT -= dt;
      const spm = e.slowT && e.slowT > 0 ? 0.5 : 1;
      let vx = dx / d * e.def.speed * spm * this.cm.eSpd * this.fSpd(), vy = dy / d * e.def.speed * spm * this.cm.eSpd * this.fSpd();
      if (e.def.ai) {
        e.at = (e.at ?? 1 + this.rnd() * 2) - dt;
        const el = e.elite ? 1 : 0;
        if (e.def.ai === 'ranged') {
          if (d < 190) { vx = -dx / d * e.def.speed * 0.8; vy = -dy / d * e.def.speed * 0.8; } else if (d < 300) { vx *= 0.15; vy *= 0.15; }
          if (e.at <= 0 && d < 520) {
            e.at = el ? 2.8 : 3.4 + this.rnd() * 0.8; const base = Math.atan2(dy, dx); const n = el ? (e.def.id === 'eye' ? 3 : 2) : 1;
            for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.3; this.eprojs.push({ x: e.x, y: e.y - 16, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, r: 8, dmg: e.dmg * (el ? 0.45 : 0.55), life: 3.2, kind: e.def.id === 'mage_frost' || e.def.id === 'mage' ? 'orb' : 'fire' }); }
          }
        } else if (e.def.ai === 'charge') {
          if (e.st === 1) { vx = 0; vy = 0; if (e.at <= 0) { e.st = 2; e.at = 0.5; } }
          else if (e.st === 2) { vx = e.dx! * e.def.speed * 3.4; vy = e.dy! * e.def.speed * 3.4; if (e.at <= 0) { e.st = 0; e.at = el ? 2.2 : 3 + this.rnd() * 1.2; } }
          else if (e.at <= 0 && d < 380) { e.st = 1; e.at = 0.6; e.dx = dx / d; e.dy = dy / d; }
        } else if (e.def.ai === 'tank') {
          e.kx *= 0.4; e.ky *= 0.4;
          if (el && e.at <= 0 && d < 420) { e.at = 3.6; this.newHz({ kind: 'circle', x: this.px, y: this.py, r: 80, warn: 0.9, dmg: e.dmg }); }
        }
      }
      // 겹침 밀어내기
      const cx = Math.floor(e.x / cell), cy = Math.floor(e.y / cell);
      for (let ix = -1; ix <= 1; ix++) for (let iy = -1; iy <= 1; iy++) {
        const a = grid.get(key(cx + ix, cy + iy)); if (!a) continue;
        for (const o of a) {
          if (o === e) continue;
          const ox = e.x - o.x, oy = e.y - o.y; const od = Math.hypot(ox, oy);
          const min = (e.def.r + o.def.r) * 0.9;
          if (od > 0 && od < min) { vx += ox / od * 40; vy += oy / od * 40; }
        }
      }
      e.kx *= Math.pow(0.0005, dt); e.ky *= Math.pow(0.0005, dt);
      e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt;
      if (Math.abs(dx) > 4) e.face = dx > 0 ? 1 : -1;
      if (d < e.def.r + 12) this.hurtPlayer(e.dmg);
    }
    this.updateHazards(dt);
  }


  // ---------- 영웅 스킬 ----------
  skillBtn() { return { x: this.w - 50, y: this.h - 118, r: 36 }; }
  skillDmg() { return (20 + this.level * 1.6) * this.mods.might * this.cm.might; }
  inRange(x: number, y: number, r: number, fn: (e: Enemy) => void) { for (const e of this.enemies.slice()) if (e.hp > 0 && Math.hypot(e.x - x, e.y - y) < r + e.def.r) fn(e); }
  pushEnemy(e: Enemy, k: number) { if (e.def.ai === "ranged") k *= 0.2; const dx = e.x - this.px, dy = e.y - this.py, d = Math.hypot(dx, dy) || 1; return [dx / d * k, dy / d * k]; }
  castSkill() {
    if (this.state !== 'play' || this.frozen || this.skillCd > 0) return false;
    const id = this.hero.id; const kit = HERO_KIT[id]; if (!kit) return false;
    const S = this.skillDmg(); this.skillCdMax = kit.cd * (1 - (this.cdx.skillcd || 0)) * (1 - 0.02 * (this.perm.skcd || 0)); this.skillCd = this.skillCdMax; this.onSkill?.(id); this.skillFlash = 0.35; sfx('boss');
    const ring = (r: number, col: string) => this.rings.push({ x: this.px, y: this.py - 10, r, t: 0, dur: 0.5, col });
    if (id === 'hero_knight') {
      ring(170, '#ffe08a'); this.fxs.push({ name: 'pfx_spin_slash', x: this.px, y: this.py - 4, t: 0, scale: 2.1 }); this.fxs.push({ name: 'slash', x: this.px, y: this.py - 20, t: 0, scale: 4, a: 0.55 }); this.shake = 6;
      this.inRange(this.px, this.py, 170, (e) => { const [kx, ky] = this.pushEnemy(e, 260); this.hit(e, S * 1.8, kx, ky); });
    } else if (id === 'martial_hero') { this.skillKind = 'gale'; this.skillT = 4; this.invul = Math.max(this.invul, 0.6); ring(90, '#9be7ff'); this.fxs.push({ name: 'dust_puff', x: this.px, y: this.py, t: 0, scale: 2.4 }); }
    else if (id === 'medieval_warrior') { this.skillKind = 'rapid'; this.skillT = 3.5; ring(90, '#ffd24a'); this.fxs.push({ name: 'sparkle', x: this.px, y: this.py - 20, t: 0, scale: 2.4 }); }
    else if (id === 'hero_knight2') {
      this.skillKind = 'guard'; this.skillT = 4; ring(140, '#8ec5ff'); this.fxs.push({ name: 'pfx_divine_shield', x: this.px, y: this.py - 4, t: 0, scale: 1.25, life: 4, follow: true, dy: -4, a: 0.85 }); this.fxs.push({ name: 'shield_bubble', x: this.px, y: this.py - 20, t: 0, scale: 3, a: 0.5 });
      this.inRange(this.px, this.py, 140, (e) => { const [kx, ky] = this.pushEnemy(e, 320); this.hit(e, S * 0.8, kx, ky); });
    } else if (id === 'medieval_king') {
      ring(300, '#ffcf5a'); this.fxs.push({ name: 'magic_circle', x: this.px, y: this.py - 10, t: 0, scale: 5, a: 0.7 }); this.fxs.push({ name: 'pfx_sunburst', x: this.px, y: this.py - 10, t: 0, scale: 3.2, a: 0.8 }); this.shake = 9;
      this.inRange(this.px, this.py, 300, (e) => { const [kx, ky] = this.pushEnemy(e, 560); this.hit(e, S * 1.4, kx, ky); if (!e.boss) e.slowT = 2.5; });
    } else if (id === 'evil_wizard') {
      const ox = this.px, oy = this.py; this.fxs.push({ name: 'pfx_blink_out', x: ox, y: oy + 6, t: 0, scale: 1.5 });
      this.inRange(ox, oy, 120, (e) => { const [kx, ky] = this.pushEnemy(e, 200); this.hit(e, S * 1.8, kx, ky); });
      this.px += this.ldx * 230; this.py += this.ldy * 230; this.invul = Math.max(this.invul, 1.2);
      this.fxs.push({ name: 'pfx_blink_in', x: this.px, y: this.py + 6, t: 0, scale: 1.5 }); ring(110, '#c79bff');
    } else if (id === 'huntress') {
      for (let i = 0; i < 10; i++) { const a = this.rnd() * Math.PI * 2, d = 40 + this.rnd() * 260; const tg = this.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - this.px, e.y - this.py) < 340); const e = tg.length ? tg[Math.floor(this.rnd() * tg.length)] : null; this.skillQ.push({ t: 0.1 + i * 0.1, x: e ? e.x : this.px + Math.cos(a) * d, y: e ? e.y : this.py + Math.sin(a) * d, r: 56, dmg: S * 1.3, fx: 'arrow' }); }
      ring(60, '#9dffb0');
    } else if (id === 'fantasy_warrior') {
      for (let i = 0; i < 8; i++) { const a = this.rnd() * Math.PI * 2, d = 50 + this.rnd() * 220; this.skillQ.push({ t: 0.15 + i * 0.12, x: this.px + Math.cos(a) * d, y: this.py + Math.sin(a) * d, r: 78, dmg: S * 1.6, fx: 'explosion' }); }
      ring(60, '#ffb36b');
    }
    return true;
  }
  updateSkill(dt: number) {
    this.skillCd = Math.max(0, this.skillCd - dt); this.skillFlash = Math.max(0, this.skillFlash - dt);
    if (this.skillT > 0) { this.skillT -= dt; if (this.skillT <= 0) this.skillKind = ''; }
    for (const q of this.skillQ) {
      q.t -= dt; if (q.t > 0) continue;
      this.fxs.push({ name: q.fx === 'arrow' ? 'explosion' : q.fx, x: q.x, y: q.y - 10, t: 0, scale: q.r / 36 });
      this.inRange(q.x, q.y, q.r, (e) => { const dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy) || 1; this.hit(e, q.dmg, dx / d * 120, dy / d * 120); });
      q.dmg = -1;
    }
    this.skillQ = this.skillQ.filter((q) => q.dmg >= 0);
    // 위임: 이동 위임이 켜져 있으면 스킬도 알아서 사용
    if ((this.auto || this.autoMove) && this.skillCd <= 0) {
      let n = 0, big = false; for (const e of this.enemies) { const d = Math.hypot(e.x - this.px, e.y - this.py); if (d < 200) { n++; if (e.boss || e.elite) big = true; } }
      if (n >= 7 || (big && n >= 1)) this.castSkill();
    }
  }

  drawSkillBtn() {
    const c = this.ctx; const b = this.skillBtn(); const kit = HERO_KIT[this.hero.id]; if (!kit) return;
    const ready = this.skillCd <= 0, active = this.skillT > 0;
    c.save(); c.textAlign = 'center';
    c.fillStyle = ready ? 'rgba(255,210,74,0.28)' : 'rgba(0,0,0,0.5)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill();
    c.lineWidth = 4; c.strokeStyle = ready ? '#ffd24a' : 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.stroke();
    if (!ready) { c.strokeStyle = '#6ee7ff'; c.beginPath(); c.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + (1 - this.skillCd / this.skillCdMax) * Math.PI * 2); c.stroke(); }
    if (active) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, b.r + 5, 0, Math.PI * 2); c.stroke(); }
    c.font = `bold 13px ${FONT}`; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3;
    const t1 = kit.skill.length > 4 ? kit.skill.slice(0, 3) : kit.skill; const txt = ready ? t1 : String(Math.ceil(this.skillCd));
    c.strokeText(txt, b.x, b.y + 5); c.fillText(txt, b.x, b.y + 5);
    c.font = `10px ${FONT}`; c.fillStyle = '#ddd'; c.strokeText(ready ? '스킬 (Space)' : kit.skill, b.x, b.y + b.r + 14); c.fillText(ready ? '스킬 (Space)' : kit.skill, b.x, b.y + b.r + 14);
    c.restore();
  }

  hurtPlayer(dmg: number) {
    if (this.invul > 0 || this.state !== 'play') return;
    sfx('hurt');
    sfx('hurt');
    dmg *= this.cm.taken * (this.relics.has('r_armor') ? 0.85 : 1) * (this.skillT > 0 && this.skillKind === 'guard' ? 0.25 : 1);
    this.hp -= dmg; this.invul = 0.7; this.hurtT = 0.25; this.shake = 6;
    this.dmgs.push({ x: this.px, y: this.py - 40, v: -Math.round(dmg), t: 0 });
  }

  // ---------- 층 흐름 ----------
  slotOf(floor: number): 1 | 2 | 3 { return Math.min(3, Math.floor(floor / 3)) as 1 | 2 | 3; }

  floorFlow(dt: number) {
    const bossFloor = this.floor % 3 === 0;
    if (!bossFloor) { if (this.ft >= FLOOR_SEC) this.nextFloor(); return; }
    if (!this.bossSpawned && this.ft >= 4) this.spawnBoss();
    const alive = this.bossEnemy && this.bossEnemy.hp > 0;
    if (this.bossSpawned && !alive) {
      if (this.bossDefeatT < 0) this.bossDefeatT = 0;
      this.bossDefeatT += dt;
      if (this.floor === 9 && !this.clearedOnce && this.bossDefeatT >= 2) {
        this.clearedOnce = true; sfx('clear'); this.state = 'clear'; this.joy = null; this.onClear?.(); return;
      }
      if (this.bossDefeatT >= 3) this.nextFloor();
    } else if (alive && this.bossEnemy!.boss && !this.bossEnemy!.boss!.enraged && this.ft > 124) {
      this.bossEnemy!.boss!.enraged = true; this.banner = '보스가 격노했다'; this.bannerT = 2;
    }
  }

  jumpTo(f: number) { this.beginTheme(this.floor, f); this.floor = f; this.ft = 0; this.bossSpawned = false; this.bossDefeatT = -1; this.bossEnemy = null; this.time = (f - 1) * FLOOR_SEC; this.banner = `${f}층 · ${themeOf(f).name}`; this.bannerT = 2; this.level = Math.max(this.level, f * 3); }

  nextFloor() {
    sfx('floor');
    this.beginTheme(this.floor, this.floor + 1);
    this.floor++; this.ft = 0; this.bossSpawned = false; this.bossDefeatT = -1; this.bossEnemy = null;
    this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.2);
    this.banner = `${this.floor}층 · ${themeOf(this.floor).name}`; this.bannerT = 2.6;
    this.startTrans();
  }

  beginTheme(from: number, to: number) { this.themeFrom = from; this.themeT = 0; this.flashT = 0.5; this.sweepT = 1.2; this.shake = Math.max(this.shake, 4); }

  startTrans() {
    const cards = this.rollCards();
    if (!cards.length) return;
    this.trans = { cards, t: 6 };
    this.onTrans?.(cards);
  }

  pickTrans(i: number) {
    if (!this.trans) return;
    const c = this.trans.cards[i]; this.trans = null;
    if (c) this.applyCard(c);
    this.onTransEnd?.();
  }

  patLog: Record<string, number> = {};

  spawnBoss(forceId?: string) {
    sfx('boss');
    const slot = this.slotOf(this.floor);
    const pool = BOSSES.filter((b) => b.slot === slot);
    const bd = (forceId && BOSSES.find((b) => b.id === forceId)) || pool[Math.floor(this.rnd() * pool.length)];
    const extra = this.floor > 9 ? 1 + 0.45 * Math.floor((this.floor - 9) / 3) : 1;
    const hp = BOSS_BASE_HP[slot] * bd.hp * extra * (this.curveOn ? 1 + 0.15 * (this.floor - 1) : 1) * this.cm.eHp; // 후반 보스 체력 층 비례 강화(풀빌드 순살 방지)
    const ang = this.rnd() * Math.PI * 2; const dist = 340;
    const def: EnemyDef = { id: bd.id, anim: bd.move, hp, speed: bd.speed, dmg: bd.dmg, r: bd.r, scale: bd.scale, xp: 20, from: 1, weight: 0 };
    const e: Enemy = { def, x: this.px + Math.cos(ang) * dist, y: this.py + Math.sin(ang) * dist, hp, maxhp: hp, t: 0, flash: 0, face: 1, kx: 0, ky: 0, dmg: bd.dmg * (1 + 0.12 * (this.floor - 1)) * this.cm.eDmg,
      boss: { def: bd, cd: 1.6, st: 'move', stT: 0, pat: null, pi: 0, pats: this.bossPats(bd), p2: false, tx: 0, ty: 0, ang: 0, alpha: 1, atkT: 0, enraged: false } };
    this.enemies.push(e); this.bossEnemy = e; this.bossSpawned = true;
    this.banner = `${bd.name}`; this.bannerT = 3; this.bannerSub = bd.title || ''; this.shake = 8;
    this.introT = bd.slot === 3 ? 2.6 : bd.slot === 2 ? 2.0 : 1.4; this.introSlot = bd.slot; this.introX = e.x; this.introY = e.y; e.boss!.cd = 1.6 + this.introT * 0.6; e.boss!.alpha = bd.slot === 1 ? 1 : 0;
    this.cut = { id: bd.id, kind: 'intro', line: BOSS_LINES[bd.id]?.intro || '', t: 0, dur: 3.0, name: bd.name, title: bd.title || '', slot: bd.slot };
    this.fxs.push({ name: 'teleport', x: e.x, y: e.y - 20, t: 0, scale: 3 });
    if (bd.slot === 1) { this.fxs.push({ name: 'dust_puff', x: e.x, y: e.y, t: 0, scale: 4 }); this.flashT = 0.35; }
    else if (bd.slot === 2) { this.fxs.push({ name: 'lightning', x: e.x, y: e.y - 30, t: 0, scale: 4 }); this.rings.push({ x: e.x, y: e.y, r: 300, t: 0, dur: 0.9, col: '#ff3a3a' }); this.flashT = 0.5; }
    else { this.fxs.push({ name: 'explosion', x: e.x, y: e.y - 20, t: 0, scale: 5 }); this.rings.push({ x: e.x, y: e.y, r: 420, t: 0, dur: 1.1, col: '#ffcf3a' }); this.rings.push({ x: e.x, y: e.y, r: 260, t: 0, dur: 0.8, col: '#ffffff' }); this.flashT = 0.6; this.shake = 14; }
  }

  // 층(슬롯)이 오를수록 패턴이 늘어남: 1슬롯 기본, 2슬롯 +낙하 폭격, 3슬롯 +탄막 +십자 레이저
  bossPats(bd: BossDef): Pat[] {
    const l: Pat[] = bd.patterns.slice();
    const add: Pat[] = bd.slot === 2 ? ['rain'] : bd.slot === 3 ? ['barrage', 'cross'] : [];
    for (const a of add) if (!l.includes(a)) l.push(a);
    return l;
  }

  // ---------- 보스 AI ----------
  updateBoss(e: Enemy, dt: number, dx: number, dy: number, d: number) {
    const b = e.boss!; const bd = b.def; const en = b.enraged ? 1.4 : 1;
    b.atkT = Math.max(0, b.atkT - dt);
    if (Math.abs(dx) > 4 && b.st !== 'dash') e.face = dx > 0 ? 1 : -1;
    if (b.alpha < 1) b.alpha = Math.min(1, b.alpha + dt * (this.introT > 0 ? 1.2 : 4));
    if (!b.p2 && e.hp > 0 && e.hp <= e.maxhp * 0.5) {
      b.p2 = true; { const cand: Pat[] = [bd.p2 as Pat, 'rain', 'barrage', 'cross']; const np = cand.find((x) => x && !b.pats.includes(x)); if (np) b.pats.push(np); } b.pi = b.pats.length - 1; b.cd = Math.min(b.cd, 0.8);
      this.banner = '2페이즈 돌입'; this.bannerT = 2.4; this.bannerSub = `${bd.name} 각성: 패턴 강화`; this.cut = { id: bd.id, kind: 'p2', line: BOSS_LINES[bd.id]?.p2 || '', t: 0, dur: 2.2, name: bd.name, title: '각성', slot: bd.slot }; this.shake = 10; this.flashT = 0.5; sfx('boss');
      this.rings.push({ x: e.x, y: e.y, r: 260, t: 0, dur: 0.7, col: '#ff4a3a' }); this.fxs.push({ name: 'explosion', x: e.x, y: e.y - 20, t: 0, scale: 3 });
    }
    if (b.st === 'move') {
      if (!bd.fixed && d > 70) { e.x += dx / d * bd.speed * en * dt; e.y += dy / d * bd.speed * en * dt; }
      b.cd -= dt;
      if (b.cd <= 0) this.startPattern(e, b.pats[b.pi++ % b.pats.length]);
    } else if (b.st === 'wind') {
      b.stT -= dt;
      if (b.stT <= 0) this.execPattern(e);
    } else if (b.st === 'dash') {
      b.stT -= dt;
      e.x += Math.cos(b.ang) * 700 * dt; e.y += Math.sin(b.ang) * 700 * dt;
      if (b.stT <= 0) { b.st = 'move'; b.cd = 1.6 / en; }
    }
  }

  newHz(o: Partial<Hz>): Hz {
    const h: Hz = { kind: 'circle', x: 0, y: 0, r: 80, R: 0, ang: 0, len: 0, w: 0, warn: 1, t: 0, dmg: 0, dur: 0.25, done: false, tick: 0, speed: 0, spread: 0, ...o };
    this.hazards.push(h); return h;
  }

  startPattern(e: Enemy, pat: Pat) {
    const b = e.boss!; const bd = b.def; const dmg = e.dmg;
    b.pat = pat; b.st = 'wind'; b.stT = 1.0;
    const ang = Math.atan2(this.py - e.y, this.px - e.x);
    const big = bd.id.includes('golem') || bd.id === 'trex' || bd.id === 'dragon';
    if (pat === 'slam' || pat === 'jumpslam') { b.tx = this.px; b.ty = this.py; this.newHz({ kind: 'circle', x: this.px, y: this.py, r: big ? 115 : 88, warn: 1.0, dmg: dmg * 1.5 }); }
    else if (pat === 'dualslam') {
      const a2 = this.rnd() * Math.PI * 2;
      this.newHz({ kind: 'circle', x: this.px, y: this.py, r: 80, warn: 1.0, dmg: dmg * 1.4 });
      this.newHz({ kind: 'circle', x: this.px + Math.cos(a2) * 150, y: this.py + Math.sin(a2) * 150, r: 80, warn: 1.0, dmg: dmg * 1.4 });
    }
    else if (pat === 'ring') { b.stT = 0.9; this.newHz({ kind: 'ring', x: e.x, y: e.y, R: 340, warn: 0.9, dmg: dmg * 1.2, speed: 260 }); }
    else if (pat === 'fan') { b.stT = 0.9; b.ang = ang; this.newHz({ kind: 'cone', x: e.x, y: e.y - 10, ang, len: 380, spread: 0.5, warn: 0.9 }); }
    else if (pat === 'laser') { b.ang = ang; this.newHz({ kind: 'line', x: e.x, y: e.y - 10, ang, len: 800, w: 30, warn: 1.0, dmg: dmg * 1.5, dur: 0.3 }); }
    else if (pat === 'charge') { b.stT = 0.9; b.ang = ang; this.newHz({ kind: 'line', x: e.x, y: e.y, ang, len: 380, w: 44, warn: 0.9, dmg: 0, dur: 0.1 }); }
    else if (pat === 'summon') { b.stT = 0.9; this.newHz({ kind: 'circle', x: e.x, y: e.y, r: 80, warn: 0.9, dmg: 0 }); }
    else if (pat === 'zone') {
      const a2 = this.rnd() * Math.PI * 2;
      this.newHz({ kind: 'zone', x: this.px, y: this.py, r: 78, warn: 0.9, dmg: dmg * 0.4, dur: 7 });
      this.newHz({ kind: 'zone', x: this.px + Math.cos(a2) * 170, y: this.py + Math.sin(a2) * 170, r: 78, warn: 0.9, dmg: dmg * 0.4, dur: 7 });
      b.stT = 0.9;
    }
    else if (pat === 'barrage') { b.stT = 1.0; this.newHz({ kind: 'circle', x: e.x, y: e.y, r: 70, warn: 1.0, dmg: 0 }); }
    else if (pat === 'rain') {
      b.stT = 1.1;
      for (let i = 0; i < (b.p2 ? 9 : 6); i++) { const a2 = this.rnd() * Math.PI * 2, rr = i === 0 ? 0 : 60 + this.rnd() * 170; this.newHz({ kind: 'circle', x: this.px + Math.cos(a2) * rr, y: this.py + Math.sin(a2) * rr, r: 62, warn: 0.9 + i * 0.28, dmg: dmg * 1.2 }); }
    }
    else if (pat === 'cross') {
      b.stT = 1.0;
      for (let i = 0; i < 4; i++) this.newHz({ kind: 'line', x: e.x, y: e.y - 10, ang: ang + i * Math.PI / 2, len: 760, w: 34, warn: 1.1, dmg: dmg * 1.4, dur: 0.3 });
      if (b.p2) for (let i = 0; i < 4; i++) this.newHz({ kind: 'line', x: e.x, y: e.y - 10, ang: ang + Math.PI / 8 + i * Math.PI / 2, len: 760, w: 34, warn: 2.3, dmg: dmg * 1.4, dur: 0.3 });
      for (let i = 0; i < 4; i++) this.newHz({ kind: 'line', x: e.x, y: e.y - 10, ang: ang + Math.PI / 4 + i * Math.PI / 2, len: 760, w: 34, warn: 1.7, dmg: dmg * 1.4, dur: 0.3 });
    }
    else if (pat === 'teleport') {
      const a2 = this.rnd() * Math.PI * 2; b.tx = this.px + Math.cos(a2) * 180; b.ty = this.py + Math.sin(a2) * 180; b.stT = 0.9;
      this.newHz({ kind: 'circle', x: b.tx, y: b.ty, r: 70, warn: 0.9, dmg: dmg * 1.2 });
    }
  }

  execPattern(e: Enemy) {
    const b = e.boss!; const en = b.enraged ? 1.4 : 1; const pat = b.pat!;
    b.atkT = 0.6; this.patLog[b.def.id + ':' + pat] = (this.patLog[b.def.id + ':' + pat] || 0) + 1;
    if (pat === 'jumpslam') { e.x = b.tx; e.y = b.ty; this.fxs.push({ name: 'dust_puff', x: e.x, y: e.y, t: 0, scale: 3 }); }
    if (pat === 'slam' || pat === 'dualslam') this.shake = 8;
    if (pat === 'charge') { b.st = 'dash'; b.stT = 0.55; return; }
    if (pat === 'summon') this.spawnAround(e.x, e.y, 5);
    if (pat === 'fan') {
      const base = b.ang; const n = 7;
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * (1.0 / (n - 1)); this.eprojs.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, r: 10, dmg: e.dmg, life: 2.4, kind: b.def.id === 'mimic_gold' ? 'coin' : b.def.id === 'dragon' || b.def.id === 'ew2' ? 'fire' : 'orb' }); }
    }
    if (pat === 'barrage') {
      const kind = b.def.id === 'mimic_gold' ? 'coin' : b.def.id === 'dragon' || b.def.id === 'ew2' || b.def.id === 'trex' ? 'fire' : 'orb'; const rings = (b.enraged ? 3 : 2) + (b.p2 ? 1 : 0); this.shake = 5;
      for (let k = 0; k < rings; k++) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + k * 0.22 + this.rnd() * 0.02; const sp = 170 + k * 70; this.eprojs.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 9, dmg: e.dmg * 0.9, life: 3.2, kind }); }
    }
    if (pat === 'teleport') { e.x = b.tx; e.y = b.ty; b.alpha = 0.2; this.fxs.push({ name: 'teleport', x: e.x, y: e.y - 20, t: 0, scale: 2.4 }); }
    b.st = 'move'; b.cd = (2.0 + this.rnd() * 0.8) / en * [1, 1, 0.92, 0.85][bd3(b.def.slot)] * (b.p2 ? 0.8 : 1);
  }

  spawnAround(x: number, y: number, n: number) {
    const pool = ENEMIES.filter((q) => !q.elite && !q.fl && q.from <= Math.min(this.floor, 5));
    for (let i = 0; i < n; i++) {
      const def = pool[Math.floor(this.rnd() * pool.length)]; const a = (i / n) * Math.PI * 2;
      const hp = def.hp * (1 + 0.28 * (this.floor - 1)) * this.cm.eHp;
      this.enemies.push({ def, x: x + Math.cos(a) * 80, y: y + Math.sin(a) * 80, hp, maxhp: hp, t: this.rnd() * 3, flash: 0, face: 1, kx: 0, ky: 0, dmg: def.dmg * (1 + 0.14 * (this.floor - 1)) });
    }
  }

  updateHazards(dt: number) {
    for (const h of this.hazards) {
      h.t += dt;
      if (h.kind === 'circle' && h.t >= h.warn && !h.done) {
        h.done = true;
        if (h.dmg > 0) { this.fxs.push({ name: 'explosion', x: h.x, y: h.y, t: 0, scale: h.r / 30 }); if (Math.hypot(this.px - h.x, this.py - h.y) < h.r) this.hurtPlayer(h.dmg); }
      } else if (h.kind === 'ring' && h.t >= h.warn) {
        const rad = (h.t - h.warn) * h.speed;
        if (!h.done && Math.abs(Math.hypot(this.px - h.x, this.py - h.y) - rad) < 24) { h.done = true; this.hurtPlayer(h.dmg); }
      } else if (h.kind === 'line' && h.t >= h.warn && !h.done && h.dmg > 0) {
        h.done = true;
        const ex = Math.cos(h.ang), ey = Math.sin(h.ang); const rx = this.px - h.x, ry = this.py - h.y;
        const along = rx * ex + ry * ey; const perp = Math.abs(-rx * ey + ry * ex);
        if (along > 0 && along < h.len && perp < h.w / 2 + 12) this.hurtPlayer(h.dmg);
      } else if (h.kind === 'zone' && h.t >= h.warn) {
        h.tick -= dt;
        if (h.tick <= 0) { h.tick = 0.5; if (Math.hypot(this.px - h.x, this.py - h.y) < h.r) this.hurtPlayer(h.dmg); }
      }
    }
    this.hazards = this.hazards.filter((h) => {
      if (h.kind === 'circle') return h.t < h.warn + 0.3;
      if (h.kind === 'ring') return (h.t - h.warn) * h.speed < h.R;
      if (h.kind === 'line') return h.t < h.warn + h.dur;
      if (h.kind === 'cone') return h.t < h.warn;
      return h.t < h.warn + h.dur;
    });
    for (const p of this.eprojs) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.hypot(p.x - this.px, p.y - (this.py - 16)) < p.r + 12) { this.hurtPlayer(p.dmg); p.life = 0; }
    }
    this.eprojs = this.eprojs.filter((p) => p.life > 0);
  }

  nearest(maxD: number, from?: { x: number; y: number }): Enemy | null {
    const fx = from?.x ?? this.px, fy = from?.y ?? this.py;
    let best: Enemy | null = null, bd = maxD * maxD;
    for (const e of this.enemies) {
      const d = (e.x - fx) ** 2 + (e.y - fy) ** 2;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  wstats(w: Wpn) {
    const d = WEAPONS[w.id]; const e = w.evo ? EVOS[w.id] : undefined;
    return {
      dmg: d.dmg * (1 + 0.3 * (w.lv - 1)) * this.mods.might * this.cm.might * (e ? e.dmg : 1),
      cd: d.cd * Math.pow(0.92, w.lv - 1) * this.mods.haste * this.cm.cd * (e ? e.cd : 1),
      range: d.range * (1 + 0.06 * (w.lv - 1)) * (e ? e.range : 1),
      arc: e && e.full ? Math.PI * 2 : (110 + w.lv * 8) * Math.PI / 180,
      count: 1 + (w.lv >= 4 ? 1 : 0) + (w.lv >= 7 ? 1 : 0) + (e ? e.count : 0),
      pierce: e && e.pierce >= 99 ? 99 : 3 + Math.floor(w.lv / 2),
      extra: e ? e.count : 0, xpierce: e && e.pierce < 99 ? e.pierce : 0,
    };
  }

  updateWeapons(dt: number) {
    for (const w of this.weapons) {
      if (w.id === 'orbit') { this.updateOrbit(w, dt); continue; }
      w.t -= dt * (this.skillT > 0 ? (this.skillKind === 'gale' ? 1 / 0.6 : this.skillKind === 'rapid' ? 2.5 : 1) : 1);
      if (w.t > 0) continue;
      const s = this.wstats(w);
      const def = WEAPONS[w.id];
      if (w.id === 'nova') {
        w.t = s.cd;
        if (!this.nearest(s.range + 60)) { w.t = 0.1; continue; }
        const col = w.mut ? MUTS[w.mut].color : w.evo ? '#ffd84a' : '#9fd0ff';
        this.rings.push({ x: this.px, y: this.py, r: s.range, t: 0, dur: 0.4, col });
        for (const e of this.enemies.slice()) {
          const d = Math.hypot(e.x - this.px, e.y - this.py); if (d > s.range + e.def.r) continue;
          this.hit(e, s.dmg, (e.x - this.px) / (d || 1) * 260, (e.y - this.py) / (d || 1) * 260, w);
        }
        this.shake = Math.max(this.shake, 2); continue;
      }
      if (w.id === 'bomb') {
        const t = this.nearest(this.w / this.zoom * 0.5);
        if (!t) { w.t = 0.1; continue; }
        const n = 1 + (w.lv >= 5 ? 1 : 0) + s.extra;
        for (let i = 0; i < n; i++) {
          const tt = i === 0 ? t : (this.nearest(300, undefined) || t);
          const jx = (i ? (this.rnd() - 0.5) * 60 : 0), jy = (i ? (this.rnd() - 0.5) * 60 : 0);
          this.projs.push({ x: this.px, y: this.py - 10, vx: (tt.x + jx - this.px) / 0.6, vy: (tt.y + jy - this.py) / 0.6, dmg: s.dmg, pierce: 1, life: 0.6, kind: 'bomb', hit: new Set(), r: 0, src: w, col: w.mut ? MUTS[w.mut].color : w.evo ? '#ffd84a' : '#ffb84a', tx: tt.x + jx, ty: tt.y + jy });
        }
        this.atkT = 0.3; w.t = s.cd; continue;
      }
      if (w.id === 'sword' || w.id === 'fist') {
        const t = this.nearest(s.range + 10); // 판정 거리(사거리+적 반경) 밖에서 헛스윙하지 않도록
        if (!t) { w.t = 0.05; continue; }
        const ang = Math.atan2(t.y - this.py, t.x - this.px);
        this.face = Math.cos(ang) >= 0 ? 1 : -1;
        const arc = w.id === 'sword' || w.evo ? s.arc : 150 * Math.PI / 180;
        let hits = 0;
        for (const e of this.enemies.slice()) {
          const d = Math.hypot(e.x - this.px, e.y - this.py);
          if (d > s.range + e.def.r) continue;
          let da = Math.atan2(e.y - this.py, e.x - this.px) - ang;
          while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) > arc / 2) continue;
          this.hit(e, s.dmg, Math.cos(ang) * 140, Math.sin(ang) * 140, w); hits++;
        }
        this.slashes.push({ x: this.px, y: this.py - 18, ang, arc, r: s.range, t: 0, dur: w.id === 'sword' ? 0.22 : 0.12, evo: w.evo });
        this.atkT = 0.25; w.alt++;
        w.t = s.cd;
      } else if (w.id === 'spear' || w.id === 'bolt' || w.id === 'bow') {
        const t = this.nearest(this.w / this.zoom * 0.55);
        if (!t) { w.t = 0.05; continue; }
        const base = Math.atan2(t.y - this.py, t.x - this.px);
        this.face = Math.cos(base) >= 0 ? 1 : -1;
        const n = (w.id === 'spear' ? s.count : w.id === 'bow' ? 1 + Math.floor((w.lv - 1) / 2) : 1 + Math.floor((w.lv - 1) / 3)) + (w.id === 'spear' ? 0 : s.extra);
        for (let i = 0; i < n; i++) {
          const spread = n > 1 ? (i - (n - 1) / 2) * (w.id === 'bow' ? 0.14 : 0.22) : 0;
          const a = base + spread; const sp = def.speed!;
          this.projs.push({ x: this.px, y: this.py - 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: s.dmg, pierce: w.id === 'spear' ? s.pierce : w.id === 'bow' ? 1 + (w.lv >= 5 ? 1 : 0) + (w.lv >= 8 ? 1 : 0) + s.xpierce : 1, life: s.range / sp, kind: w.id, hit: new Set(), r: w.id === 'spear' ? 12 : w.id === 'bow' ? 7 : 11, src: w, col: w.mut ? MUTS[w.mut].color : w.evo ? '#ffd84a' : undefined, target: w.id === 'bolt' ? (i === 0 ? t : this.nearest(450) || t) : undefined });
        }
        this.atkT = 0.3;
        w.t = s.cd;
      }
    }
  }

  updateProjs(dt: number) {
    for (const p of this.projs) {
      p.life -= dt;
      if (p.kind === 'bomb') {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) {
          const R = 62 + (p.src ? p.src.lv * 5 : 0);
          this.fxs.push({ name: 'explosion', x: p.x, y: p.y, t: 0, scale: R / 24 });
          this.shake = Math.max(this.shake, 3);
          for (const e of this.enemies.slice()) if (Math.hypot(e.x - p.x, e.y - p.y) < R + e.def.r) this.hit(e, p.dmg, (e.x - p.x) * 3, (e.y - p.y) * 3, p.src);
        }
        continue;
      }
      if (p.kind === 'bolt') {
        if (!p.target || p.target.hp <= 0) p.target = this.nearest(500, p) || undefined;
        if (p.target) {
          const a = Math.atan2(p.target.y - p.y, p.target.x - p.x); const cur = Math.atan2(p.vy, p.vx);
          let da = a - cur; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
          const na = cur + Math.max(-6 * dt, Math.min(6 * dt, da)); const sp = Math.hypot(p.vx, p.vy);
          p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp;
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      for (const e of this.enemies) {
        if (p.hit.has(e)) continue;
        if (Math.hypot(e.x - p.x, e.y - (p.y + 14)) < e.def.r + p.r) {
          p.hit.add(e);
          const n = Math.hypot(p.vx, p.vy) || 1;
          this.hit(e, p.dmg, p.vx / n * 120, p.vy / n * 120, p.src);
          if (p.kind === 'bolt') {
            this.fxs.push({ name: 'explosion', x: p.x, y: p.y + 10, t: 0, scale: 1.3 });
            for (const o of this.enemies) if (o !== e && Math.hypot(o.x - p.x, o.y - p.y) < 50) this.hit(o, p.dmg * 0.5, 0, 0, p.src, true);
          }
          p.pierce--; if (p.pierce <= 0) { p.life = 0; break; }
        }
      }
    }
    this.projs = this.projs.filter((p) => p.life > 0);
  }

  hit(e: Enemy, dmg: number, kx: number, ky: number, src?: Wpn, noMut = false) {
    if (e.hp <= 0) return;
    const mut = !noMut && src ? src.mut : undefined;
    if (mut === 'dark') dmg *= 1.3;
    const crit = this.rnd() < 0.08 + this.cm.crit + (this.relics.has('r_crit') ? 0.12 : 0); const d = Math.round(dmg * (crit ? 2 : 1));
    e.hp -= d; e.flash = 0.1; if (!e.boss) { e.kx += kx; e.ky += ky; }
    sfx(e.hp <= 0 ? 'kill' : 'hit');
    if (crit || this.dmgs.length < 28) this.dmgs.push({ x: e.x, y: e.y - 30, v: d, t: 0, crit });
    // 타격 이펙트(pixelfx impacts): 일반=hit-spark(밀려나는 방향으로 튐), 치명타=crit-hit+약한 흔들림, 처치=blunt-hit 먼지 폭발
    const hx = e.x, hy = e.y - 8;
    if (crit) { this.fxs.push({ name: 'pfx_crit_hit', x: hx, y: hy, t: 0, scale: 0.9 }); this.shake = Math.max(this.shake, 2.5); }
    else if (this.fxs.length < 34) this.fxs.push({ name: 'pfx_hit_spark', x: hx, y: hy, t: 0, scale: this.fxs.length > 18 ? 0.7 : 0.95, flip: kx < 0 });
    if (e.hp <= 0 && !e.boss && this.fxs.length < 46) this.fxs.push({ name: 'pfx_blunt_hit', x: hx, y: hy + 6, t: 0, scale: 0.85 });
    if (mut && e.hp > 0) this.applyMut(e, mut, d, src!);
    if (e.hp <= 0) this.kill(e);
  }

  applyMut(e: Enemy, mut: MutId, d: number, src: Wpn) {
    this.found.add(src.id + ':' + mut);
    if (mut === 'fire') e.burn = { t: 3, dps: Math.max(2, d * 0.35) };
    else if (mut === 'poison') e.poison = { t: 4, dps: Math.max(1.5, d * 0.25) };
    else if (mut === 'frost') { if (!e.boss) e.slowT = 2; else e.slowT = 0.01; }
    else if (mut === 'vampire') this.hp = Math.min(this.maxHp, this.hp + 0.9 + src.lv * 0.12);
    else if (mut === 'dark') { if (!e.boss && e.hp < e.maxhp * 0.14) { e.hp = 0; this.fxs.push({ name: 'sparkle', x: e.x, y: e.y - 10, t: 0, scale: 1.4 }); } }
    else if (mut === 'blast') {
      this.fxs.push({ name: 'explosion', x: e.x, y: e.y, t: 0, scale: 1.3 });
      for (const o of this.enemies.slice()) if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 56) this.hit(o, d * 0.5, (o.x - e.x) * 2, (o.y - e.y) * 2, src, true);
    } else if (mut === 'thunder') {
      const near = this.enemies.filter((o) => o !== e && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < 150).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, 2 + Math.floor(src.lv / 4));
      for (const o of near) {
        this.fxs.push({ name: 'lightning', x: o.x, y: o.y - 20, t: 0, scale: 1.1 });
        this.hit(o, d * 0.6, 0, 0, src, true);
      }
    }
  }

  updateRelics(dt: number) {
    let rg = 0.1 * (this.perm.regen || 0); if (this.relics.has('r_regen')) rg += 0.6; if (this.hero.id === 'hero_knight2') rg += 0.4; rg -= this.cm.drain;
    if (rg > 0) this.hp = Math.min(this.maxHp, this.hp + rg * dt); else if (rg < 0) this.hp = Math.max(1, this.hp + rg * dt);
    if (this.relics.has('r_aura')) {
      this.auraT = (this.auraT || 0) + dt;
      if (this.auraT >= 0.4) { this.auraT = 0; for (const e of this.enemies.slice()) if (e.hp > 0 && Math.hypot(e.x - this.px, e.y - this.py) < 70 + e.def.r) { const d = Math.round(5 + this.level * 0.6); e.hp -= d; e.flash = 0.05; if (e.hp <= 0) this.kill(e); } }
    }
  }
  auraT = 0;

  updateDots(dt: number) {
    for (const e of this.enemies.slice()) {
      if (!e.burn && !e.poison) continue;
      e.dotAcc = (e.dotAcc || 0) + dt;
      let dps = 0;
      if (e.burn) { dps += e.burn.dps; e.burn.t -= dt; if (e.burn.t <= 0) e.burn = undefined; }
      if (e.poison) { dps += e.poison.dps; e.poison.t -= dt; if (e.poison.t <= 0) e.poison = undefined; }
      if (e.dotAcc >= 0.5) {
        const dmg = Math.round(dps * e.dotAcc); e.dotAcc = 0;
        e.hp -= dmg; this.dmgs.push({ x: e.x + (this.rnd() - 0.5) * 10, y: e.y - 24, v: dmg, t: 0 });
        if (e.hp <= 0) this.kill(e);
      }
    }
  }

  updateOrbit(w: Wpn, dt: number) {
    w.ang = (w.ang || 0) + dt * (3.0 + w.lv * 0.12); if (!w.hitcd) w.hitcd = new Map();
    const s = this.wstats(w); const n = 2 + Math.floor(w.lv / 3) + s.extra;
    for (const [k, v] of w.hitcd) { if (v - dt <= 0 || k.hp <= 0) w.hitcd.delete(k); else w.hitcd.set(k, v - dt); }
    for (let i = 0; i < n; i++) {
      const a = w.ang + i / n * Math.PI * 2; const bx = this.px + Math.cos(a) * s.range, by = this.py - 14 + Math.sin(a) * s.range * 0.8;
      for (const e of this.enemies.slice()) {
        if (e.hp <= 0 || w.hitcd.has(e)) continue;
        if (Math.hypot(e.x - bx, (e.y - 12) - by) < e.def.r + 14) { w.hitcd.set(e, 0.45); this.hit(e, s.dmg, Math.cos(a + Math.PI / 2) * 120, Math.sin(a + Math.PI / 2) * 120, w); }
      }
    }
  }

  kill(e: Enemy) {
    this.discover(eKey(e.def));
    if (this.relics.has('r_kill') && ++this.killAcc >= 8) { this.killAcc = 0; this.hp = Math.min(this.maxHp, this.hp + 2); }
    this.kills++;
    if (e.boss) {
      this.hazards = []; this.eprojs = [];
      this.fxs.push({ name: 'explosion', x: e.x, y: e.y - 20, t: 0, scale: 4 });
      for (let i = 0; i < 3; i++) this.gems.push({ x: e.x + (i - 1) * 24, y: e.y + 10, v: e.def.xp, mag: false });
      for (let i = 0; i < 8; i++) this.coins.push({ x: e.x + Math.cos(i) * 40, y: e.y + Math.sin(i) * 30, v: Math.max(2, Math.round((3 + this.floor) * this.mods.greed)), mag: false });
      this.banner = `${e.boss.def.name} 처치`; this.bannerT = 2; this.shake = 10; this.flashT = 0.5;
      this.cut = { id: e.boss.def.id, kind: 'kill', line: BOSS_LINES[e.boss.def.id]?.die || '', t: 0, dur: 1.9, name: e.boss.def.name, title: '처치!', slot: e.boss.def.slot };
      for (let i = 0; i < 7; i++) this.deathFx.push({ t: 0.15 + i * 0.16, x: e.x, y: e.y, n: 1 });
      this.rings.push({ x: e.x, y: e.y, r: 380, t: 0, dur: 1.0, col: '#ffe08a' }); this.rings.push({ x: e.x, y: e.y, r: 220, t: 0, dur: 0.7, col: '#ffffff' });
      this.corpses.push({ id: e.def.id, x: e.x, y: e.y, t: 0, face: e.face, scale: e.def.scale });
      const bi = this.enemies.indexOf(e); if (bi >= 0) this.enemies.splice(bi, 1);
      return;
    }
    this.corpses.push({ id: e.def.id, x: e.x, y: e.y, t: 0, face: e.face, scale: e.def.scale });
    if (e.elite) {
      const em = 1 + 0.1 * (this.perm.elite || 0);
      this.fxs.push({ name: 'explosion', x: e.x, y: e.y - 16, t: 0, scale: 2.2 }); this.shake = Math.max(this.shake, 6);
      for (let i = 0; i < 3; i++) this.gems.push({ x: e.x + (i - 1) * 20, y: e.y + 6, v: e.def.xp / 3 * em, mag: false });
      for (let i = 0; i < 6; i++) this.coins.push({ x: e.x + Math.cos(i) * 34, y: e.y + Math.sin(i) * 26, v: Math.max(2, Math.round((2 + this.floor * 0.8) * this.mods.greed * em)), mag: false });
      this.banner = `${e.def.name} 처치`; this.bannerT = 1.6; sfx('clear');
      const ei = this.enemies.indexOf(e); if (ei >= 0) this.enemies.splice(ei, 1); this.corpses.push({ id: e.def.id, x: e.x, y: e.y, t: 0, face: e.face, scale: e.def.scale }); return;
    }
    this.gems.push({ x: e.x, y: e.y, v: e.def.xp, mag: false });
    if (this.rnd() < 0.14) this.coins.push({ x: e.x + 8, y: e.y + 4, v: Math.max(1, Math.round((1 + this.floor * 0.6) * this.mods.greed)), mag: false });
    const i = this.enemies.indexOf(e); if (i >= 0) this.enemies.splice(i, 1);
  }

  updatePickups(dt: number) {
    const mag = this.mods.magnet * this.cm.magnet * (this.relics.has('r_boots') ? 1.4 : 1);
    for (const g of this.gems) {
      const d = Math.hypot(this.px - g.x, this.py - g.y);
      if (d < mag) g.mag = true;
      if (g.mag) { const s = 420 * dt; g.x += (this.px - g.x) / (d || 1) * Math.min(s, d); g.y += (this.py - g.y) / (d || 1) * Math.min(s, d); }
      if (d < 16) { this.xp += g.v * this.cm.xp * (this.relics.has('r_xp') ? 1.25 : 1); g.v = 0; }
    }
    this.gems = this.gems.filter((g) => g.v > 0);
    for (const c of this.coins) {
      const d = Math.hypot(this.px - c.x, this.py - c.y);
      if (d < mag * 0.8) c.mag = true;
      if (c.mag) { const s = 380 * dt; c.x += (this.px - c.x) / (d || 1) * Math.min(s, d); c.y += (this.py - c.y) / (d || 1) * Math.min(s, d); }
      if (d < 16) { sfx('gold'); this.gold += Math.round(c.v * this.cm.gold * (this.relics.has('r_gold') ? 1.3 : 1)); c.v = 0; }
    }
    this.coins = this.coins.filter((c) => c.v > 0);
    if (this.xp >= this.xpNeed) {
      this.xp -= this.xpNeed; this.level++; this.xpNeed = this.needFor(this.level);
      this.fxs.push({ name: 'level_up', x: this.px, y: this.py - 10, t: 0, scale: 2.4 });
      this.makeChoices();
    }
  }

  // ---------- 레벨업 카드 ----------
  makeChoices() {
    this.choices = this.rollCards();
    this.state = 'levelup'; sfx('level');
    this.joy = null;
    this.onLevelUp?.(this.choices);
  }

  rollCards(): Card[] {
    const pool: Card[] = [];
    const evoCards: Card[] = [];
    for (const w of this.weapons) if (w.lv >= 5 && !w.evo && this.relics.has(EVOS[w.id].relic)) { const e = EVOS[w.id]; evoCards.push({ id: 'evo_' + w.id, kind: 'evolve', weapon: w.id, name: `진화: ${WEAPONS[w.id].name} → ${e.name}`, desc: e.desc }); }
    for (const w of this.weapons) {
      if (w.lv < 8) pool.push({ id: 'up_' + w.id, kind: 'weapon', weapon: w.id, name: `${WEAPONS[w.id].name} Lv${w.lv + 1}`, desc: '피해 +30%, 쿨타임 -8%, 범위 증가' });
    }
    if (this.level >= 5) {
      const rp = RELICS.filter((r) => !this.relics.has(r.id)); if (rp.length && this.relics.size < 6 && this.rnd() < 0.3) { const r = rp[Math.floor(this.rnd() * rp.length)]; pool.push({ id: r.id, kind: 'relic', name: '유물: ' + r.name, desc: r.desc }); pool.push({ id: r.id, kind: 'relic', name: '유물: ' + r.name, desc: r.desc }); }
      const cp = CURSES.filter((c) => !this.curses.includes(c.id)); if (cp.length && this.curses.length < 4 && this.rnd() < 0.3) { const c = cp[Math.floor(this.rnd() * cp.length)]; pool.push({ id: c.id, kind: 'curse', name: '저주: ' + c.name, desc: `+ ${c.up} / - ${c.down}` }); pool.push({ id: c.id, kind: 'curse', name: '저주: ' + c.name, desc: `+ ${c.up} / - ${c.down}` }); }
    }
    for (const w of this.weapons) if (w.lv >= 3 && !w.mut) {
      const ids = Object.keys(MUTS) as MutId[]; const m = ids[Math.floor(this.rnd() * ids.length)];
      pool.push({ id: 'mut_' + w.id + '_' + m, kind: 'mutation', weapon: w.id, mut: m, name: `변이: ${WEAPONS[w.id].name} + ${MUTS[m].name}`, desc: MUTS[m].desc });
    }
    if (this.weapons.length < 4) {
      for (const id of Object.keys(WEAPONS) as WeaponId[]) if (!this.weapons.find((w) => w.id === id)) pool.push({ id: 'new_' + id, kind: 'newweapon', weapon: id, name: `새 무기: ${WEAPONS[id].name}`, desc: WEAPONS[id].desc });
    }
    for (const p of PASSIVES) if ((this.passiveLv[p.id] || 0) < 5) pool.push({ ...p, name: `${p.name} Lv${(this.passiveLv[p.id] || 0) + 1}` });
    const out: Card[] = [];
    const nc = this.relics.has('r_luck') ? 4 : 3;
    while (out.length < nc && pool.length) { const c = pool.splice(Math.floor(this.rnd() * pool.length), 1)[0]; out.push(c); for (let i = pool.length - 1; i >= 0; i--) if (pool[i].id === c.id) pool.splice(i, 1); }
    if (evoCards.length) { for (const ec of evoCards.slice().reverse()) { if (!out.find((o) => o.id === ec.id)) { if (out.length >= nc) out.pop(); out.unshift(ec); } } }
    return out;
  }

  pick(i: number) {
    const c = this.choices[i]; if (!c || this.state !== 'levelup') return;
    this.discover(c.kind === 'weapon' || c.kind === 'passive' ? '' : c.kind === 'evolve' ? 'v:' + c.weapon : c.kind === 'newweapon' ? 'w:' + c.weapon : c.kind === 'mutation' ? 'm:' + c.mut : c.kind === 'relic' ? 'r:' + c.id : 'c:' + c.id);
    this.applyCard(c);
    this.state = 'play';
    this.choices = [];
    this.onPicked?.();
  }

  applyCard(c: Card) {
    if (c.kind === 'evolve') {
      const w = this.weapons.find((x) => x.id === c.weapon); if (!w || w.evo) return; w.evo = true; this.discover('v:' + w.id); sfx('level'); sfx('boss');
      const e = EVOS[w.id]; this.banner = `진화! ${WEAPONS[w.id].name} → ${e.name}`; this.bannerT = 3; this.flashT = 0.6; this.shake = 8;
      this.rings.push({ x: this.px, y: this.py, r: 190, t: 0, dur: 0.7, col: '#ffd84a' }); this.rings.push({ x: this.px, y: this.py, r: 120, t: 0, dur: 0.5, col: '#ffffff' });
      this.fxs.push({ name: 'level_up', x: this.px, y: this.py - 10, t: 0, scale: 3 }); this.fxs.push({ name: 'sparkle', x: this.px, y: this.py - 30, t: 0, scale: 3 });
    }
    else if (c.kind === 'weapon') { this.weapons.find((w) => w.id === c.weapon)!.lv++; }
    else if (c.kind === 'relic') { this.relics.add(c.id); if (c.id === 'r_luck') { /* 다음 레벨업부터 */ } }
    else if (c.kind === 'curse') {
      this.curses.push(c.id); const d = CURSES.find((x) => x.id === c.id)!; const f = d.fx as Record<string, number>; const cm = this.cm as unknown as Record<string, number>;
      for (const k of Object.keys(f)) { if (k === 'crit' || k === 'drain') cm[k] += f[k]; else cm[k] *= f[k]; if (k === 'maxhp') { this.maxHp = Math.round(this.maxHp * f[k]); this.hp = Math.min(this.hp, this.maxHp); } }
    }
    else if (c.kind === 'mutation') { this.weapons.find((w) => w.id === c.weapon)!.mut = c.mut; }
    else if (c.kind === 'newweapon') { this.weapons.push({ id: c.weapon!, lv: 1, t: 0.2, alt: 0 }); }
    else {
      const id = c.id.startsWith('hp') ? 'hp' : c.id; this.passiveLv[id] = (this.passiveLv[id] || 0) + 1;
      if (id === 'hp') { this.maxHp = Math.round(this.maxHp * 1.2); this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.25); }
      if (id === 'speed') this.mods.speed *= 1.08;
      if (id === 'magnet') this.mods.magnet *= 1.35;
      if (id === 'might') this.mods.might *= 1.12;
      if (id === 'haste') this.mods.haste *= 0.94;
      if (id === 'greed') this.mods.greed *= 1.2;
    }
  }
  onPicked?: () => void;

  // ---------- 봇 (검증용) ----------
  botMove(): [number, number] {
    let ax = 0, ay = 0;
    // 근접 무기 보유 시: 목표 적에게 사거리 안으로 접근한다 (이동 위임에서 공격이 닿지 않던 문제 수정)
    let meleeR = 0, mw: { t: number } | null = null;
    for (const wp of this.weapons) if (wp.id === 'sword' || wp.id === 'fist') { const r = this.wstats(wp).range; if (r > meleeR) { meleeR = r; mw = wp; } }
    const tgt = meleeR > 0 ? this.nearest(420) : null;
    const ready = mw ? mw.t <= 0.08 : false; // 쿨이 돌 때만 진입, 쿨 동안은 거리 유지(히트 앤 런)
    for (const e of this.enemies) {
      const dx = this.px - e.x, dy = this.py - e.y; const d = Math.hypot(dx, dy);
      if (e === tgt) {
        const rr = ready ? meleeR * 0.5 : meleeR * 1.3;
        if (d < rr && d > 0) { const w = (rr - d) / rr; ax += dx / d * w * w * 3; ay += dy / d * w * w * 3; }
        continue;
      }
      if (d < 110 && d > 0) { const w = (110 - d) / 110; ax += dx / d * w * w * 3; ay += dy / d * w * w * 3; }
    }
    let best: Gem | null = null, bd = 1e9;
    for (const g of this.gems) { const d = Math.hypot(g.x - this.px, g.y - this.py); if (d < bd) { bd = d; best = g; } }
    if (this.autoMove && !this.auto) { // 목표 젬 고정: 더 가까운 젬이 생겨도 현재 목표가 40 이내 차이면 유지
      const cur = this.botGem && this.gems.includes(this.botGem) ? this.botGem : null;
      if (cur) { const cd = Math.hypot(cur.x - this.px, cur.y - this.py); if (cd < 300 && cd <= bd + 40) { best = cur; bd = cd; } }
      this.botGem = best;
    }
    if (best && bd < 300) { ax += (best.x - this.px) / bd * 0.5; ay += (best.y - this.py) / bd * 0.5; }
    if (tgt) {
      const d = Math.hypot(tgt.x - this.px, tgt.y - this.py) || 1;
      if (ready && d > meleeR * 0.7) { ax += (tgt.x - this.px) / d * 1.0; ay += (tgt.y - this.py) / d * 1.0; } // 쿨이 찼는데 사거리 밖이면 접근
    } else {
      const ne = this.nearest(260); if (ne && Math.hypot(ax, ay) < 0.3) { const d = Math.hypot(ne.x - this.px, ne.y - this.py) || 1; if (d > 90) { ax += (ne.x - this.px) / d * 0.6; ay += (ne.y - this.py) / d * 0.6; } }
    }
    // 같은 자리 맴돌기 방지용 접선 성분
    
    const m = Math.hypot(ax, ay);
    return m < 0.05 ? [0, 0] : [ax / m, ay / m];
  }

  // ---------- 그리기 ----------
  frame(s: Sheet, t: number, ms = 100, loop = true) {
    let f = Math.floor(t * 1000 / ms);
    f = loop ? f % s.n : Math.min(f, s.n - 1);
    return f;
  }

  private tintCv: HTMLCanvasElement | null = null;

  drawSprite(s: Sheet, f: number, x: number, y: number, scale: number, flip: boolean, ax: number, ay: number, alpha = 1, tint = false) {
    const c = this.ctx;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    c.globalAlpha = alpha;
    if (tint) {
      // 피격 플래시: 오프스크린에서 스프라이트 모양만 하얗게 칠한 뒤 그린다(화면 전체에 source-atop을 쓰면 흰 사각형이 생김)
      if (!this.tintCv) this.tintCv = document.createElement('canvas');
      const tc = this.tintCv; if (tc.width !== s.fw || tc.height !== s.fh) { tc.width = s.fw; tc.height = s.fh; }
      const t2 = tc.getContext('2d')!; t2.clearRect(0, 0, tc.width, tc.height);
      t2.globalCompositeOperation = 'source-over'; t2.drawImage(s.img, f * s.fw, 0, s.fw, s.fh, 0, 0, s.fw, s.fh);
      t2.globalCompositeOperation = 'source-atop'; t2.fillStyle = 'rgba(255,255,255,0.8)'; t2.fillRect(0, 0, tc.width, tc.height);
      c.drawImage(tc, 0, 0, s.fw, s.fh, -ax * scale, -ay * scale, s.fw * scale, s.fh * scale);
    } else {
      c.drawImage(s.img, f * s.fw, 0, s.fw, s.fh, -ax * scale, -ay * scale, s.fw * scale, s.fh * scale);
    }
    c.restore();
  }

  render() {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#14111a'; c.fillRect(0, 0, this.w, this.h);
    if (this.state === 'menu') return;
    const sh = this.shake;
    const cx = this.w / 2 + (sh ? (Math.random() - 0.5) * sh : 0), cy = this.h / 2 + (sh ? (Math.random() - 0.5) * sh : 0);
    c.save();
    c.translate(cx, cy); c.scale(this.zoom, this.zoom); c.translate(-this.px, -this.py);
    this.drawFloor();
    // 줍는 것
    for (const h of this.hazards) this.drawHazard(h);
    for (const g of this.gems) this.drawGem(g.x, g.y, g.v);
    for (const co of this.coins) this.drawCoin(co.x, co.y);
    // 정렬 대상
    type D = { y: number; f: () => void };
    const list: D[] = [];
    for (const k of this.corpses) list.push({ y: k.y, f: () => this.drawCorpse(k) });
    for (const e of this.enemies) list.push({ y: e.y, f: () => this.drawEnemy(e) });
    list.push({ y: this.py, f: () => this.drawHero() });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) d.f();
    for (const p of this.projs) this.drawProj(p);
    for (const p of this.eprojs) this.drawEProj(p);
    for (const s of this.slashes) this.drawSlash(s);
    this.drawExtras();
    for (const f of this.fxs) { const sh = fxSheets[f.name]; const raw = Math.floor(f.t * (sh.fps || 20)); const fr = sh.loop ? raw % sh.n : Math.min(sh.n - 1, raw); let al = f.a ?? 1; if (f.life) al *= Math.min(1, (f.life - f.t) / 0.4, f.t / 0.15 + 0.2); this.drawSprite(sh, fr, f.x, f.y, f.scale, !!f.flip, sh.ax ?? sh.fw / 2, sh.ay ?? sh.fh / 2, al); }
    // 피해 숫자
    c.textAlign = 'center';
    for (const d of this.dmgs) {
      const a = 1 - d.t / 0.7; c.globalAlpha = a;
      c.font = `bold ${d.crit ? 17 : 13}px ${FONT}`;
      c.fillStyle = d.v < 0 ? '#ff6b6b' : d.crit ? '#ffd24a' : '#ffffff';
      c.strokeStyle = '#000'; c.lineWidth = 3;
      const t = (d.v < 0 ? '' : '') + Math.abs(d.v);
      c.strokeText(t, d.x, d.y - d.t * 40); c.fillText(t, d.x, d.y - d.t * 40);
    }
    c.globalAlpha = 1;
    c.restore();
    this.drawFloorFx();
    this.drawHud();
    this.drawSkillBtn();
  }

  drawFloor() {
    const c = this.ctx; const ts = 64;
    const x0 = Math.floor((this.px - this.w / 2 / this.zoom) / ts) - 1, x1 = Math.ceil((this.px + this.w / 2 / this.zoom) / ts) + 1;
    const y0 = Math.floor((this.py - this.h / 2 / this.zoom) / ts) - 1, y1 = Math.ceil((this.py + this.h / 2 / this.zoom) / ts) + 1;
    const cur = themeOf(this.floor), old = themeOf(this.themeFrom);
    const layer = (th: { set: number; tint: string }, alpha: number, ti: number) => {
      c.globalAlpha = alpha;
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        const img = tiles[th.set + (((ty % 4) + 4) % 4) * 4 + (((tx % 4) + 4) % 4)]; if (!img) continue;
        c.drawImage(img, tx * ts, ty * ts, ts, ts);
      }
      c.globalCompositeOperation = 'multiply'; c.fillStyle = th.tint; c.fillRect(x0 * ts, y0 * ts, (x1 - x0 + 1) * ts, (y1 - y0 + 1) * ts); c.globalCompositeOperation = 'source-over';
      c.globalAlpha = alpha * (ti === 6 || ti === 8 ? 0.4 : 0.5);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) c.drawImage(shapeTile(ti, (((tx * 3 + ty * 7) % 4) + 4) % 4), tx * ts, ty * ts, ts, ts);
      c.globalAlpha = 1;
    };
    const idx = (f: number) => (Math.max(1, f) - 1) % THEMES.length;
    if (this.themeT < 1) layer(old, 1, idx(this.themeFrom));
    layer(cur, this.themeT, idx(this.floor));
  }

  drawFloorFx() {
    const c = this.ctx;
    if (this.sweepT > 0) { // 플레이어 중심에서 퍼지는 빛의 고리 (조작은 끊기지 않음)
      const k = 1 - this.sweepT / 1.2; const R = k * Math.hypot(this.w, this.h) * 0.8;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 14 * (1 - k) + 2; c.strokeStyle = `rgba(255,230,160,${0.55 * (1 - k)})`;
      c.beginPath(); c.arc(this.w / 2, this.h / 2, R, 0, Math.PI * 2); c.stroke(); c.restore();
    }
    if (this.introT > 0) {
      const tot = this.introSlot === 3 ? 2.6 : this.introSlot === 2 ? 2.0 : 1.4; const k = this.introT / tot; const w = this.w, h = this.h;
      if (this.introSlot === 2) { // 어둠과 붉은 맥동
        c.fillStyle = `rgba(20,0,10,${0.45 * Math.min(1, k * 2)})`; c.fillRect(0, 0, w, h);
        c.strokeStyle = `rgba(255,40,40,${0.5 * k * (0.6 + 0.4 * Math.sin(this.animT * 14))})`; c.lineWidth = 26; c.strokeRect(0, 0, w, h);
      } else if (this.introSlot === 3) { // 레터박스 + 경고
        const bar = h * 0.1 * Math.min(1, (1 - k) * 8, k * 6); c.fillStyle = '#000'; c.fillRect(0, 0, w, bar); c.fillRect(0, h - bar, w, bar);
        c.fillStyle = `rgba(60,0,0,${0.3 * k})`; c.fillRect(0, 0, w, h);
        c.textAlign = 'center'; c.font = `bold 20px ${FONT}`; c.fillStyle = `rgba(255,70,50,${0.55 + 0.45 * Math.sin(this.animT * 16)})`; c.fillText('WARNING', w / 2, bar + 26);
      } else { // 번쩍이는 하강 라인
        c.fillStyle = `rgba(255,255,255,${0.22 * k})`; c.fillRect(0, 0, w, h);
      }
    }
    if (this.flashT > 0) { c.fillStyle = `rgba(255,255,255,${0.35 * (this.flashT / 0.5)})`; c.fillRect(0, 0, this.w, this.h); }
  }

  // 보스 컷인: 등장/각성/처치 때 일러스트 패널이 화면 중앙에 작게 슬라이드 인. 조작·게임 진행은 멈추지 않는 순수 연출
  drawCut() {
    const u = this.cut; if (!u) return; const img = bossArt[u.id]; if (!img) return;
    const c = this.ctx, w = this.w, h = this.h;
    const inT = 0.28, outT = 0.35; const kin = Math.min(1, u.t / inT), kout = Math.min(1, (u.dur - u.t) / outT);
    const ease = (x: number) => 1 - Math.pow(1 - x, 3); const pr = Math.min(ease(kin), ease(Math.max(0, kout))); const a = Math.min(1, pr * 1.6);
    const small = u.kind === 'p2';
    const pw = Math.round(w * (small ? 0.32 : 0.44)), ph = Math.round(pw * 1.2);
    const cx0 = Math.round((w - pw) / 2); const px = cx0 + Math.round((w - cx0) * (1 - pr)), py = Math.round(h * 0.12);
    const slant = 18;
    c.save(); c.globalAlpha = a;
    c.beginPath(); c.moveTo(px + slant, py); c.lineTo(px + pw, py); c.lineTo(px + pw - slant, py + ph); c.lineTo(px, py + ph); c.closePath();
    c.save(); c.clip();
    const iw = img.width, ih = img.height; const sc = Math.max(pw / iw, ph / ih) * (1.04 + 0.04 * (u.t / u.dur));
    c.drawImage(img, px + pw / 2 - iw * sc / 2, py + ph / 2 - ih * sc / 2, iw * sc, ih * sc);
    if (u.kind === 'kill') { c.fillStyle = `rgba(0,0,0,${Math.min(0.62, u.t * 0.5)})`; c.fillRect(px, py, pw, ph); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(px + pw * 0.15, py + ph * 0.1); c.lineTo(px + pw * 0.9, py + ph * 0.92); c.stroke(); }
    const g = c.createLinearGradient(0, py + ph * 0.55, 0, py + ph); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.85)'); c.fillStyle = g; c.fillRect(px, py, pw, ph);
    c.restore();
    const edge = u.kind === 'kill' ? '#ffd24a' : u.slot === 3 ? '#ff4a3a' : u.slot === 2 ? '#c05bff' : '#ffb347';
    // 패널 외곽선
    c.strokeStyle = edge; c.lineWidth = 3; c.beginPath(); c.moveTo(px + slant, py); c.lineTo(px + pw, py); c.lineTo(px + pw - slant, py + ph); c.lineTo(px, py + ph); c.closePath(); c.stroke();
    // 이름 (패널 안쪽 아래)
    c.textAlign = 'right'; c.lineJoin = 'round';
    let fs = small ? 18 : 22; c.font = `bold ${fs}px ${FONT}`; while (fs > 12 && c.measureText(u.name).width > pw - 24) { fs -= 2; c.font = `bold ${fs}px ${FONT}`; }
    c.lineWidth = 5; c.strokeStyle = '#000'; c.fillStyle = '#fff'; c.strokeText(u.name, px + pw - 12, py + ph - 30); c.fillText(u.name, px + pw - 12, py + ph - 30);
    c.font = `bold 12px ${FONT}`; c.fillStyle = u.kind === 'kill' ? '#ffe08a' : '#ffd9a0'; c.lineWidth = 4; c.strokeText(u.title, px + pw - 12, py + ph - 10); c.fillText(u.title, px + pw - 12, py + ph - 10);
    // 대사
    if (u.line) {
      const lw = Math.round(w * (small ? 0.56 : 0.64)); const lx = Math.round((w - lw) / 2); c.font = `bold 14px ${FONT}`;
      const lines: string[] = []; let cur = ''; for (const ch of u.line) { if (c.measureText(cur + ch).width > lw - 24) { lines.push(cur); cur = ch; } else cur += ch; } if (cur) lines.push(cur);
      const bh = lines.length * 19 + 16, by = py + ph + 14; const shown = Math.min(u.line.length, Math.floor(Math.max(0, u.t - 0.2) * 40));
      c.fillStyle = 'rgba(8,4,14,0.82)'; c.fillRect(lx, by, lw, bh); c.strokeStyle = edge; c.lineWidth = 2; c.strokeRect(lx, by, lw, bh);
      c.textAlign = 'left'; c.fillStyle = '#fff'; let n = 0;
      lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, shown - n)); n += ln.length; c.fillText(part, lx + 12, by + 20 + i * 19); });
    }
    c.restore();
  }

  drawGem(x: number, y: number, v: number) {
    const c = this.ctx; const bob = Math.sin(this.animT * 5 + x) * 1.5;
    c.save(); c.translate(x, y - 6 + bob);
    c.fillStyle = v >= 3 ? '#ff7bd5' : v >= 2 ? '#6ee7ff' : '#7dffb0';
    c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 0); c.lineTo(0, 6); c.lineTo(-5, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1; c.stroke();
    c.restore();
  }

  drawCoin(x: number, y: number) {
    const c = this.ctx; const w = Math.abs(Math.cos(this.animT * 4 + x)) * 5 + 2;
    c.fillStyle = '#ffcf3a'; c.strokeStyle = '#a06a00'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(x, y - 6, w, 5.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  }

  drawHero() {
    const h = this.hero; const sh = heroSheets[h.id];
    let key = this.moving ? 'run' : 'idle'; let t = this.animT; let loop = true;
    if (this.state === 'dead') { key = 'death'; t = this.deadT; loop = false; }
    else if (this.hurtT > 0) { key = 'hit'; t = 0.25 - this.hurtT; loop = false; }
    else if (this.atkT > 0) { key = 'attack'; t = (this.hero.id === 'martial_hero' ? 0.25 : 0.3) - this.atkT; loop = false; }
    const s = sh[key];
    const per = key === 'attack' ? 0.05 : key === 'hit' ? 0.07 : 0.09;
    const f = this.frame(s, t, per * 1000, loop);
    const scale = 64 / h.body;
    const flip = (this.face < 0) !== h.flipDefault;
    // 그림자
    const c = this.ctx; c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(this.px, this.py, 16, 6, 0, 0, Math.PI * 2); c.fill();
    const blink = this.invul > 0 && Math.floor(this.invul * 20) % 2 === 0 && this.state !== 'dead';
    this.drawSprite(s, f, this.px, this.py, scale, flip, s.fw / 2, h.feet, blink ? 0.45 : 1);
  }

  drawHazard(h: Hz) {
    const c = this.ctx; const k = Math.min(1, h.t / h.warn); const warning = h.t < h.warn;
    c.save();
    if (h.kind === 'circle') {
      if (!warning) { c.restore(); return; }
      c.fillStyle = `rgba(255,60,60,${0.12 + 0.18 * k})`; c.strokeStyle = 'rgba(255,90,90,0.9)'; c.lineWidth = 3;
      c.beginPath(); c.arc(h.x, h.y, h.r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,60,60,0.35)'; c.beginPath(); c.arc(h.x, h.y, h.r * k, 0, Math.PI * 2); c.fill();
    } else if (h.kind === 'ring') {
      if (warning) { c.strokeStyle = `rgba(255,90,90,${0.25 + 0.4 * k})`; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.arc(h.x, h.y, h.R, 0, Math.PI * 2); c.stroke(); }
      else { const rad = (h.t - h.warn) * h.speed; c.strokeStyle = 'rgba(255,200,120,0.95)'; c.lineWidth = 12; c.beginPath(); c.arc(h.x, h.y, rad, 0, Math.PI * 2); c.stroke(); c.strokeStyle = 'rgba(255,80,40,0.7)'; c.lineWidth = 4; c.stroke(); }
    } else if (h.kind === 'line') {
      c.translate(h.x, h.y); c.rotate(h.ang);
      if (warning) { c.fillStyle = `rgba(255,60,60,${0.12 + 0.2 * k})`; c.fillRect(0, -h.w / 2, h.len, h.w); c.strokeStyle = 'rgba(255,90,90,0.9)'; c.lineWidth = 2; c.strokeRect(0, -h.w / 2, h.len, h.w); }
      else if (h.dmg > 0) { c.fillStyle = 'rgba(255,240,200,0.95)'; c.fillRect(0, -h.w / 2, h.len, h.w); }
    } else if (h.kind === 'cone') {
      c.fillStyle = `rgba(255,120,40,${0.12 + 0.2 * k})`; c.strokeStyle = 'rgba(255,140,60,0.8)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(h.x, h.y); c.arc(h.x, h.y, h.len, h.ang - h.spread, h.ang + h.spread); c.closePath(); c.fill(); c.stroke();
    } else if (h.kind === 'zone') {
      if (warning) { c.fillStyle = `rgba(255,120,40,${0.12 + 0.15 * k})`; c.strokeStyle = 'rgba(255,140,60,0.8)'; c.lineWidth = 3; c.setLineDash([6, 6]); }
      else { const pul = 0.5 + 0.12 * Math.sin(this.animT * 6); c.fillStyle = `rgba(255,90,20,${pul * 0.6})`; c.strokeStyle = 'rgba(255,200,80,0.9)'; c.lineWidth = 3; }
      c.beginPath(); c.arc(h.x, h.y, h.r, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.restore();
  }

  drawEProj(p: EProj) {
    const c = this.ctx; c.save(); c.translate(p.x, p.y - 16);
    const col = p.kind === 'coin' ? ['#fff3a0', '#ffb800'] : p.kind === 'fire' ? ['#fff0b0', '#ff5a1a'] : ['#ffd0f0', '#b02aff'];
    const g = c.createRadialGradient(0, 0, 1, 0, 0, p.r + 6); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r + 6, 0, Math.PI * 2); c.fill(); c.restore();
  }

  drawBoss(e: Enemy) {
    const b = e.boss!; const bd = b.def; const c = this.ctx;
    const moving = !bd.fixed && b.st === 'move';
    let anim = moving ? bd.move : bd.idle; let t = e.t; let loop = true;
    if (b.atkT > 0) { anim = bd.attack; t = 0.6 - b.atkT; loop = false; }
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(e.x, e.y, e.def.r * 1.1, e.def.r * 0.4, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = b.alpha;
    if (bd.kind === 'voxel') {
      const s = creatureSheets[bd.id + '_' + anim] || creatureSheets[bd.id + '_idle'];
      const dur = anim === bd.attack ? 0.6 / s.n * 1000 : (s.ms || 100);
      this.drawSprite(s, this.frame(s, t, dur, loop), e.x, e.y, bd.scale, e.face < 0, s.fw / 2, s.fh * 0.86, 1, e.flash > 0);
    } else {
      let key = anim === bd.attack && bd.id === 'mummy' ? (Math.floor(b.pi) % 2 === 0 ? 'attack' : 'attack2') : anim;
      const set = bossSheets[bd.id]; const s = set[key] || set.idle;
      const bb = bossBBox[bd.id]; const sc = SHOW[bd.id] / (bd.bodyH || (bb[3] - bb[1]));
      const dur = anim === bd.attack ? 0.6 / s.n * 1000 : 110;
      const flip = (e.face < 0) !== !!bd.flip;
      this.drawSprite(s, this.frame(s, t, dur, loop), e.x, e.y, sc, flip, (bb[0] + bb[2]) / 2, bb[3], 1, e.flash > 0);
    }
    c.globalAlpha = 1;
  }

  drawEnemy(e: Enemy) {
    if (e.boss) { this.drawBoss(e); return; }
    const s = creatureSheets[e.def.id + '_' + e.def.anim];
    const f = this.frame(s, e.t, s.ms || 100);
    const c = this.ctx; c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(e.x, e.y, e.def.r, e.def.r * 0.4, 0, 0, Math.PI * 2); c.fill();
    if (e.elite) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,200,60,${0.55 + 0.25 * Math.sin(this.animT * 6)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, e.def.r * 1.5, e.def.r * 0.6, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
    if (e.st === 1) { c.save(); c.strokeStyle = 'rgba(255,60,60,0.7)'; c.lineWidth = 10; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + e.dx! * 190, e.y + e.dy! * 190); c.stroke(); c.restore(); }
    this.drawSprite(s, f, e.x, e.y, e.def.scale, e.face < 0, s.fw / 2, s.fh * 0.86, 1, e.flash > 0);
    this.drawStatus(e);
    if (e.elite) { c.font = `bold 12px ${FONT}`; c.textAlign = 'center'; c.strokeStyle = '#000'; c.lineWidth = 3; c.fillStyle = '#ffd24a'; const ty = e.y - e.def.scale * 56 - 6; c.strokeText(e.def.name!, e.x, ty); c.fillText(e.def.name!, e.x, ty); }
    if (e.hp < e.maxhp || e.elite) {
      const w = e.elite ? 44 : 26; c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(e.x - w / 2, e.y + 4, w, 3);
      c.fillStyle = '#ff5a5a'; c.fillRect(e.x - w / 2, e.y + 4, w * Math.max(0, e.hp / e.maxhp), 3);
    }
  }

  drawCorpse(k: Corpse) {
    const s = creatureSheets[k.id + '_death']; if (!s) return;
    const f = Math.min(s.n - 1, Math.floor(k.t * 1000 / (s.ms || 100)));
    this.drawSprite(s, f, k.x, k.y, k.scale, k.face < 0, s.fw / 2, s.fh * 0.86, Math.max(0, 1 - Math.max(0, k.t - 0.7) / 0.5));
  }

  drawProj(p: Proj) {
    const c = this.ctx; const a = Math.atan2(p.vy, p.vx);
    c.save(); c.translate(p.x, p.y); c.rotate(a);
    if (p.kind === 'bomb') {
      c.restore(); c.save(); const k = 1 - Math.max(0, p.life) / 0.6; const hgt = Math.sin(k * Math.PI) * 50;
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(p.x, p.y, 8, 4, 0, 0, Math.PI * 2); c.fill();
      c.translate(p.x, p.y - hgt); c.rotate(k * 9); c.fillStyle = '#2b2b33'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = p.col || '#ffb84a'; c.fillRect(-2, -14, 4, 6); c.fillStyle = '#fff'; c.fillRect(-4, -5, 3, 3);
    } else if (p.kind === 'bow') {
      c.fillStyle = '#d9c28a'; c.fillRect(-16, -1, 24, 2); c.fillStyle = p.col || '#e8f0ff'; c.beginPath(); c.moveTo(8, -4); c.lineTo(17, 0); c.lineTo(8, 4); c.closePath(); c.fill();
      c.fillStyle = '#b04a4a'; c.fillRect(-18, -3, 5, 2); c.fillRect(-18, 1, 5, 2);
    } else if (p.kind === 'spear') {
      c.fillStyle = '#c9a36a'; c.fillRect(-22, -2, 38, 4);
      c.fillStyle = '#e8f0ff'; c.beginPath(); c.moveTo(16, -5); c.lineTo(28, 0); c.lineTo(16, 5); c.closePath(); c.fill();
    } else {
      const g = c.createRadialGradient(0, 0, 1, 0, 0, 14);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, p.col || '#b58cff'); g.addColorStop(1, 'rgba(120,60,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  drawStatus(e: Enemy) {
    const cols: string[] = []; if (e.burn) cols.push(MUTS.fire.color); if (e.poison) cols.push(MUTS.poison.color); if (e.slowT && e.slowT > 0) cols.push(MUTS.frost.color);
    if (!cols.length) return; const c = this.ctx;
    cols.forEach((col, i) => { c.save(); c.globalAlpha = 0.55 + 0.2 * Math.sin(this.animT * 10 + i); c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 10;
      c.beginPath(); c.ellipse(e.x, e.y - 4, e.def.r * 0.9 + i * 4, e.def.r * 0.45 + i * 2, 0, 0, Math.PI * 2); c.stroke(); c.restore(); });
    if (e.burn || e.poison) { c.save(); c.fillStyle = e.burn ? MUTS.fire.color : MUTS.poison.color; for (let i = 0; i < 3; i++) { const k = ((this.animT * 1.6 + i / 3) % 1); c.globalAlpha = 1 - k; c.fillRect(e.x - 8 + i * 8, e.y - 20 - k * 26, 4, 4); } c.restore(); }
  }

  drawExtras() {
    const c = this.ctx;
    for (const r of this.rings) {
      const k = r.t / r.dur; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = r.col; c.lineWidth = 6 * (1 - k) + 2;
      c.beginPath(); c.ellipse(r.x, r.y - 10, r.r * (0.3 + 0.7 * k), r.r * (0.3 + 0.7 * k) * 0.8, 0, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = (1 - k) * 0.18; c.fillStyle = r.col; c.fill(); c.restore();
    }
    for (const w of this.weapons) if (w.id === 'orbit') {
      const s = this.wstats(w); const n = 2 + Math.floor(w.lv / 3) + s.extra; const col = w.mut ? MUTS[w.mut].color : w.evo ? '#ffd84a' : '#cfe6ff';
      for (let i = 0; i < n; i++) {
        const a = (w.ang || 0) + i / n * Math.PI * 2; const bx = this.px + Math.cos(a) * s.range, by = this.py - 14 + Math.sin(a) * s.range * 0.8;
        c.save(); c.translate(bx, by); c.rotate(a + Math.PI / 2 + this.animT * 6);
        c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 8;
        c.beginPath(); c.moveTo(0, -13); c.lineTo(6, 0); c.lineTo(0, 13); c.lineTo(-6, 0); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.fillRect(-1, -9, 2, 18); c.restore();
      }
    }
  }

  drawSlash(s: Slash) {
    const c = this.ctx; const k = s.t / s.dur; const a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2;
    c.save(); c.translate(s.x, s.y);
    c.globalAlpha = 1 - k; c.lineCap = 'round';
    const r = s.r * (0.75 + 0.25 * k);
    c.strokeStyle = s.evo ? 'rgba(255,216,74,0.97)' : 'rgba(255,255,255,0.95)'; c.lineWidth = (s.evo ? 14 : 10) * (1 - k) + 2;
    c.beginPath(); c.arc(0, 0, r, a0 + (a1 - a0) * k * 0.4, a1); c.stroke();
    c.strokeStyle = 'rgba(120,200,255,0.7)'; c.lineWidth = 4;
    c.beginPath(); c.arc(0, 0, r - 6, a0 + (a1 - a0) * k * 0.4, a1); c.stroke();
    c.restore();
  }

  drawHud() {
    const c = this.ctx; const w = this.w;
    c.textBaseline = 'alphabetic';
    // 경험치 바
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, w, 12);
    c.fillStyle = '#6ee7ff'; c.fillRect(0, 0, w * Math.min(1, this.xp / this.xpNeed), 12);
    c.font = `bold 10px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(`Lv ${this.level}`, 6, 10);
    // 체력
    const bw = Math.min(180, w * 0.45);
    c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(10, 20, bw, 14);
    c.fillStyle = '#e0414b'; c.fillRect(10, 20, bw * Math.max(0, this.hp / this.maxHp), 14);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1; c.strokeRect(10.5, 20.5, bw, 14);
    c.font = `bold 11px ${FONT}`; c.fillStyle = '#fff'; c.fillText(`${Math.max(0, Math.ceil(this.hp))}/${this.maxHp}`, 14, 31);
    // 층, 시간
    c.textAlign = 'center'; c.font = `bold 18px ${FONT}`; c.fillStyle = '#ffe9a8'; c.strokeStyle = '#000'; c.lineWidth = 4;
    c.strokeText(`${this.floor}층`, w / 2, 34); c.fillText(`${this.floor}층`, w / 2, 34);
    const label = this.floor % 3 === 0 ? '보스 층' : `다음 층 ${Math.max(0, Math.ceil(FLOOR_SEC - this.ft))}초`;
    c.font = `bold 12px ${FONT}`; c.fillStyle = '#ddd'; c.strokeText(label, w / 2, 50); c.fillText(label, w / 2, 50);
    const be = this.bossEnemy;
    if (be && be.hp > 0) {
      const bw = Math.min(320, w * 0.82), bx = (w - bw) / 2;
      c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(bx, 58, bw, 12);
      c.fillStyle = be.boss!.enraged ? '#ff7a2a' : '#c0392b'; c.fillRect(bx, 58, bw * Math.max(0, be.hp / be.maxhp), 12);
      c.strokeStyle = '#ffe9a8'; c.lineWidth = 1; c.strokeRect(bx + 0.5, 58.5, bw, 12);
      c.textAlign = 'center'; c.font = `bold 11px ${FONT}`; c.fillStyle = '#fff'; c.fillText(be.boss!.def.name, w / 2, 80);
    }
    // 골드, 처치
    c.textAlign = 'right'; c.font = `bold 13px ${FONT}`; c.fillStyle = '#ffcf3a';
    c.fillText(`골드 ${this.gold}`, w - 10, 31); c.fillStyle = '#ddd'; c.fillText(`처치 ${this.kills}`, w - 10, 48);
    // 무기
    c.textAlign = 'left'; c.font = `bold 11px ${FONT}`; c.fillStyle = '#ddd';
    this.weapons.forEach((wp, i) => c.fillText(`${wp.evo ? EVOS[wp.id].name : WEAPONS[wp.id].name} Lv${wp.lv}${wp.mut ? ' [' + MUTS[wp.mut].name + ']' : ''}`, 10, 54 + i * 14));
    if (this.trans) { c.textAlign = 'left'; c.fillStyle = '#ffe9a8'; c.fillText('층 이동 선택', 10, 54 + this.weapons.length * 14 + 6); }
    this.drawCut();
    if (this.bannerT > 0 && !(this.cut && this.cut.kind !== 'p2')) {
      c.globalAlpha = Math.min(1, this.bannerT); c.textAlign = 'center'; { let fs = 34; c.font = `bold ${fs}px ${FONT}`; while (fs > 16 && c.measureText(this.banner).width > w - 24) { fs -= 2; c.font = `bold ${fs}px ${FONT}`; } } c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 6;
      c.strokeText(this.banner, w / 2, this.h * 0.28); c.fillText(this.banner, w / 2, this.h * 0.28);
      if (this.bannerSub) { c.font = `bold 15px ${FONT}`; c.fillStyle = '#ffd9a0'; c.lineWidth = 4; c.strokeText(this.bannerSub, w / 2, this.h * 0.28 + 28); c.fillText(this.bannerSub, w / 2, this.h * 0.28 + 28); }
      c.globalAlpha = 1;
    }
    if (this.joy) {
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath(); c.arc(this.joy.ox, this.joy.oy, 50, 0, Math.PI * 2); c.stroke();
      const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy; const m = Math.min(50, Math.hypot(dx, dy)); const a = Math.atan2(dy, dx);
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(this.joy.ox + Math.cos(a) * m, this.joy.oy + Math.sin(a) * m, 20, 0, Math.PI * 2); c.fill();
    }
  }
}

export { HEROES };
