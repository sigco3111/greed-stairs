// 탐욕의 계단: 게임 데이터 (수치는 가안, 구현 중 조정)

export type WeaponId = 'sword' | 'fist' | 'spear' | 'bolt' | 'bow' | 'orbit' | 'bomb' | 'nova';
export type MutId = 'fire' | 'frost' | 'thunder' | 'blast' | 'poison' | 'vampire' | 'dark';

export interface HeroDef {
  id: string;
  name: string;
  role: string;
  desc: string;
  startWeapon: WeaponId;
  hp: number;
  speed: number;
  feet: number; // 프레임 내 발 위치(px)
  body: number; // 프레임 내 몸 높이(px)
  flipDefault: boolean; // 원본 스프라이트가 왼쪽을 보는지
}

export const HEROES: HeroDef[] = [
  { id: 'hero_knight', name: '기사', role: '균형형', desc: '검으로 전방을 베는 입문 영웅.', startWeapon: 'sword', hp: 110, speed: 165, feet: 114, body: 51, flipDefault: false },
  { id: 'martial_hero', name: '무도가', role: '고속 근접', desc: '짧은 사거리, 가장 빠른 연타.', startWeapon: 'fist', hp: 90, speed: 185, feet: 122, body: 52, flipDefault: false },
  { id: 'huntress', name: '사냥꾼', role: '원거리', desc: '창을 던져 일직선의 적을 꿰뚫는다.', startWeapon: 'spear', hp: 90, speed: 175, feet: 97, body: 42, flipDefault: false },
  { id: 'evil_wizard', name: '마법사', role: '마법', desc: '적을 쫓아가는 마법탄을 쏜다.', startWeapon: 'bolt', hp: 80, speed: 165, feet: 100, body: 55, flipDefault: false },
];

export interface WeaponDef {
  id: WeaponId;
  name: string;
  desc: string;
  cd: number; // 초
  dmg: number;
  range: number; // 근접 반경 또는 투사체 사거리
  speed?: number;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  sword: { id: 'sword', name: '검', desc: '전방 호를 베어 가른다', cd: 0.9, dmg: 16, range: 100 },
  fist: { id: 'fist', name: '연타', desc: '가까운 적을 빠르게 친다', cd: 0.38, dmg: 8, range: 62 },
  spear: { id: 'spear', name: '창', desc: '일직선으로 던져 관통한다', cd: 1.1, dmg: 15, range: 360, speed: 620 },
  bolt: { id: 'bolt', name: '마법탄', desc: '가까운 적을 쫓아간다', cd: 0.85, dmg: 13, range: 420, speed: 340 },
  bow: { id: 'bow', name: '활', desc: '빠른 화살을 연달아 쏜다', cd: 0.55, dmg: 8, range: 480, speed: 740 },
  orbit: { id: 'orbit', name: '회전 칼날', desc: '몸 주위를 도는 칼날이 닿는 적을 벤다', cd: 0, dmg: 7, range: 72 },
  bomb: { id: 'bomb', name: '폭탄', desc: '던져서 범위 폭발을 일으킨다', cd: 1.5, dmg: 22, range: 330, speed: 1 },
  nova: { id: 'nova', name: '충격파', desc: '주변을 밀어내는 파동을 내보낸다', cd: 2.2, dmg: 17, range: 135 },
};

export interface MutDef { id: MutId; name: string; desc: string; color: string; }
export const MUTS: Record<MutId, MutDef> = {
  fire: { id: 'fire', name: '화염', desc: '맞은 적이 3초간 불탄다', color: '#ff7a2a' },
  frost: { id: 'frost', name: '빙결', desc: '맞은 적이 2초간 느려진다', color: '#7ad7ff' },
  thunder: { id: 'thunder', name: '번개', desc: '근처 적에게 번개가 튄다', color: '#ffe94a' },
  blast: { id: 'blast', name: '폭발', desc: '맞은 자리에 작은 폭발이 일어난다', color: '#ff5a3c' },
  poison: { id: 'poison', name: '독', desc: '맞은 적이 4초간 중독된다', color: '#7be04a' },
  vampire: { id: 'vampire', name: '흡혈', desc: '적중 시 체력을 조금 회복한다', color: '#e0414b' },
  dark: { id: 'dark', name: '암흑', desc: '피해 +30%, 체력 낮은 적을 처형한다', color: '#b58cff' },
};

export interface EnemyDef {
  id: string; // 에셋 이름
  anim: string; // 이동 애니메이션 이름
  hp: number;
  speed: number;
  dmg: number;
  r: number; // 충돌 반경
  scale: number;
  xp: number;
  from: number; // 이 층부터 등장
  weight: number;
}

export const ENEMIES: EnemyDef[] = [
  { id: 'slime_green', anim: 'hop', hp: 14, speed: 62, dmg: 6, r: 13, scale: 1.1, xp: 1, from: 1, weight: 10 },
  { id: 'rat', anim: 'walk', hp: 10, speed: 96, dmg: 5, r: 11, scale: 1.1, xp: 1, from: 1, weight: 9 },
  { id: 'bat', anim: 'fly', hp: 8, speed: 120, dmg: 5, r: 10, scale: 1.0, xp: 1, from: 1, weight: 6 },
  { id: 'goblin', anim: 'walk', hp: 24, speed: 78, dmg: 8, r: 14, scale: 1.15, xp: 2, from: 2, weight: 8 },
  { id: 'skeleton', anim: 'walk', hp: 30, speed: 70, dmg: 9, r: 14, scale: 1.2, xp: 2, from: 2, weight: 7 },
  { id: 'spider', anim: 'walk', hp: 22, speed: 105, dmg: 8, r: 13, scale: 1.2, xp: 2, from: 3, weight: 6 },
  { id: 'mushroom_red', anim: 'hop', hp: 36, speed: 55, dmg: 10, r: 14, scale: 1.2, xp: 3, from: 3, weight: 5 },
  { id: 'orc', anim: 'walk', hp: 70, speed: 64, dmg: 14, r: 18, scale: 1.35, xp: 4, from: 4, weight: 5 },
  { id: 'ghost', anim: 'idle', hp: 40, speed: 88, dmg: 11, r: 14, scale: 1.2, xp: 3, from: 5, weight: 4 },
];

export interface Card {
  id: string;
  kind: 'weapon' | 'passive' | 'newweapon' | 'mutation';
  name: string;
  desc: string;
  weapon?: WeaponId;
  mut?: MutId;
}

export const PASSIVES: Card[] = [
  { id: 'hp', kind: 'passive', name: '강인함', desc: '최대 체력 +20%, 체력 일부 회복' },
  { id: 'speed', kind: 'passive', name: '가벼운 발', desc: '이동 속도 +8%' },
  { id: 'magnet', kind: 'passive', name: '자석', desc: '경험치 흡수 범위 +35%' },
  { id: 'might', kind: 'passive', name: '힘', desc: '모든 피해 +12%' },
  { id: 'haste', kind: 'passive', name: '민첩', desc: '모든 쿨타임 -6%' },
  { id: 'greed', kind: 'passive', name: '탐욕', desc: '골드 획득 +20%' },
];

// ---------- 보스 12종 ----------
export type Pat = 'slam' | 'jumpslam' | 'dualslam' | 'ring' | 'fan' | 'laser' | 'charge' | 'summon' | 'zone' | 'teleport';

export interface BossDef {
  id: string;
  name: string;
  slot: 1 | 2 | 3; // 1=3층 풀, 2=6층 풀, 3=9층 풀
  kind: 'voxel' | 'custom';
  idle: string; move: string; attack: string; hit?: string;
  scale: number;
  r: number;
  hp: number; // 슬롯 기본 체력은 아래에서 곱함
  speed: number;
  dmg: number;
  fixed?: boolean; // 제자리형
  flip?: boolean; // 원본이 왼쪽을 보는 스프라이트
  bodyH?: number; // custom: 몸 높이 기준 크기 맞춤용 (px, 원본 프레임 기준)
  patterns: Pat[];
  hint: string;
}

export const BOSSES: BossDef[] = [
  { id: 'orc_chieftain', name: '오크 족장', slot: 1, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'attack', scale: 1.9, r: 26, hp: 1.0, speed: 70, dmg: 14, patterns: ['charge', 'summon'], hint: '돌진 + 졸개 소환' },
  { id: 'mimic_gold', name: '황금 미믹', slot: 1, kind: 'voxel', idle: 'idle', move: 'hop', attack: 'bite', scale: 2.0, r: 26, hp: 0.9, speed: 85, dmg: 14, patterns: ['jumpslam', 'fan'], hint: '점프 낙하 + 금화 투척' },
  { id: 'eye', name: '아이', slot: 1, kind: 'voxel', idle: 'idle', move: 'idle', attack: 'attack', scale: 2.4, r: 24, hp: 0.8, speed: 60, dmg: 12, patterns: ['laser', 'teleport'], hint: '직선 레이저 + 순간이동' },
  { id: 'ew2', name: '암흑 마법사', slot: 1, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 22, hp: 0.9, speed: 60, dmg: 13, bodyH: 95, patterns: ['fan', 'zone'], hint: '부채꼴 투사 + 지속 장판' },
  { id: 'dark_knight', name: '다크나이트', slot: 2, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'attack', scale: 2.0, r: 26, hp: 1.0, speed: 78, dmg: 18, patterns: ['charge', 'ring'], hint: '돌진 + 충격파 링' },
  { id: 'ew3', name: '저주의 마법사', slot: 2, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 22, hp: 0.9, speed: 62, dmg: 17, bodyH: 53, patterns: ['summon', 'laser'], hint: '소환 + 저격' },
  { id: 'worm', name: '불꽃 벌레', slot: 2, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 22, hp: 0.9, speed: 70, dmg: 17, bodyH: 41, patterns: ['zone', 'teleport'], hint: '불길 장판 + 땅속 순간이동' },
  { id: 'mummy', name: '미이라', slot: 2, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 34, hp: 1.1, speed: 0, dmg: 18, fixed: true, bodyH: 75, patterns: ['dualslam', 'summon'], hint: '양손 내려치기(원형 경고 2곳) + 소환' },
  { id: 'golem', name: '골렘', slot: 3, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'slam', scale: 1.6, r: 40, hp: 1.1, speed: 56, dmg: 22, patterns: ['slam', 'ring'], hint: '내려치기 + 충격파 링' },
  { id: 'golem_magma', name: '마그마 골렘', slot: 3, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'slam', scale: 1.6, r: 40, hp: 1.1, speed: 56, dmg: 22, patterns: ['zone', 'slam'], hint: '용암 장판 + 내려치기' },
  { id: 'trex', name: 'T-rex', slot: 3, kind: 'voxel', idle: 'idle', move: 'idle', attack: 'roar', scale: 2.2, r: 38, hp: 1.0, speed: 0, dmg: 22, fixed: true, patterns: ['ring', 'summon'], hint: '제자리 포효: 충격파 링 + 소환' },
  { id: 'dragon', name: '드래곤', slot: 3, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 46, hp: 1.2, speed: 52, dmg: 24, flip: true, bodyH: 172, patterns: ['fan', 'zone'], hint: '부채꼴 화염 + 지속 장판' },
];

export const BOSS_BASE_HP = { 1: 2400, 2: 6500, 3: 15000 } as const;
export const BOSS_FLOORS = [3, 6, 9];
