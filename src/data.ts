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
  { id: 'hero_knight2', name: '근위기사', role: '탱커', desc: '몸 주위를 도는 칼날로 적을 갈아낸다.', startWeapon: 'orbit', hp: 125, speed: 155, feet: 83, body: 39, flipDefault: false },
  { id: 'fantasy_warrior', name: '투척 전사', role: '범위 폭발', desc: '폭탄을 던져 무리를 날려버린다.', startWeapon: 'bomb', hp: 100, speed: 165, feet: 101, body: 45, flipDefault: false },
  { id: 'medieval_warrior', name: '용병', role: '연사', desc: '화살을 빠르게 연달아 쏜다.', startWeapon: 'bow', hp: 95, speed: 170, feet: 125, body: 68, flipDefault: false },
  { id: 'medieval_king', name: '왕', role: '충격파', desc: '주변을 밀어내는 파동. 단단하지만 느리다.', startWeapon: 'nova', hp: 145, speed: 148, feet: 116, body: 68, flipDefault: false },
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
  key?: string; // 도감 키(에셋 id와 다를 때)
  name?: string; // 한글 이름
  fl?: number[]; // 이 층들에서만 등장(테마 몬스터)
  ai?: 'ranged' | 'charge' | 'tank';
  elite?: boolean;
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
  // 층 테마 몬스터 (fl: 등장 층)
  { id: 'mage_frost', name: '서리 마법사', anim: 'walk', ai: 'ranged', hp: 26, speed: 58, dmg: 9, r: 13, scale: 1.15, xp: 3, from: 99, fl: [2, 3], weight: 6 },
  { id: 'slime_blue', name: '푸른 슬라임', anim: 'hop', hp: 28, speed: 58, dmg: 7, r: 13, scale: 1.15, xp: 2, from: 99, fl: [2, 3], weight: 6 },
  { id: 'slime_red', name: '붉은 슬라임', anim: 'hop', hp: 30, speed: 66, dmg: 9, r: 13, scale: 1.15, xp: 2, from: 99, fl: [3, 4], weight: 6 },
  { id: 'hobgoblin', name: '홉고블린', anim: 'walk', ai: 'charge', hp: 40, speed: 72, dmg: 11, r: 15, scale: 1.25, xp: 3, from: 99, fl: [3, 4, 5], weight: 5 },
  { id: 'mushroom_blue', name: '푸른 버섯', anim: 'hop', hp: 40, speed: 52, dmg: 10, r: 14, scale: 1.2, xp: 3, from: 99, fl: [4, 5], weight: 5 },
  { id: 'scorpion', name: '전갈', anim: 'walk', ai: 'charge', hp: 34, speed: 92, dmg: 10, r: 14, scale: 1.2, xp: 3, from: 99, fl: [4, 5, 6], weight: 5 },
  { id: 'slime_purple', name: '독 슬라임', anim: 'hop', hp: 36, speed: 60, dmg: 10, r: 14, scale: 1.2, xp: 3, from: 99, fl: [5, 6], weight: 6 },
  { id: 'mushroom_purple', name: '독포자 버섯', anim: 'hop', ai: 'ranged', hp: 38, speed: 46, dmg: 11, r: 14, scale: 1.2, xp: 4, from: 99, fl: [5, 6], weight: 4 },
  { id: 'eye', name: '저주의 눈', anim: 'idle', ai: 'ranged', hp: 36, speed: 66, dmg: 11, r: 13, scale: 1.2, xp: 4, from: 99, fl: [6, 7, 8], weight: 5 },
  { id: 'dark_knight', name: '어둠의 기사', anim: 'walk', ai: 'tank', hp: 90, speed: 56, dmg: 15, r: 17, scale: 1.35, xp: 5, from: 99, fl: [6, 7, 8, 9], weight: 4 },
  { id: 'scorpion_red', name: '붉은 전갈', anim: 'walk', ai: 'charge', hp: 46, speed: 100, dmg: 13, r: 14, scale: 1.25, xp: 4, from: 99, fl: [7, 8], weight: 5 },
  { id: 'golem_magma', name: '용암 골렘', anim: 'walk', ai: 'tank', hp: 130, speed: 42, dmg: 18, r: 20, scale: 1.5, xp: 6, from: 99, fl: [7, 8], weight: 3 },
  { id: 'mage', name: '심연 마법사', anim: 'walk', ai: 'ranged', hp: 44, speed: 58, dmg: 13, r: 13, scale: 1.2, xp: 5, from: 99, fl: [8, 9], weight: 5 },
  { id: 'golem', name: '석상 골렘', anim: 'walk', ai: 'tank', hp: 150, speed: 44, dmg: 20, r: 20, scale: 1.5, xp: 6, from: 99, fl: [9], weight: 3 },
  { id: 'mimic', name: '미믹', anim: 'hop', ai: 'charge', hp: 60, speed: 66, dmg: 15, r: 15, scale: 1.2, xp: 6, from: 99, fl: [9], weight: 4 },
  // 정예 몬스터 (층마다 1종, 주기적으로 등장)
  { id: 'hobgoblin', key: 'el_hobgoblin', name: '정예 홉고블린', elite: true, anim: 'walk', ai: 'charge', hp: 260, speed: 70, dmg: 14, r: 18, scale: 1.7, xp: 14, from: 1, fl: [1], weight: 0 },
  { id: 'mage_frost', key: 'el_mage_frost', name: '서리 대마법사', elite: true, anim: 'walk', ai: 'ranged', hp: 240, speed: 56, dmg: 12, r: 16, scale: 1.7, xp: 14, from: 2, fl: [2], weight: 0 },
  { id: 'orc_chieftain', key: 'el_orc_chieftain', name: '피의 족장', elite: true, anim: 'walk', ai: 'charge', hp: 380, speed: 66, dmg: 18, r: 20, scale: 1.7, xp: 18, from: 3, fl: [3], weight: 0 },
  { id: 'scorpion', key: 'el_scorpion', name: '거대 전갈', elite: true, anim: 'walk', ai: 'charge', hp: 340, speed: 88, dmg: 16, r: 19, scale: 1.8, xp: 18, from: 4, fl: [4], weight: 0 },
  { id: 'mushroom_purple', key: 'el_mushroom_purple', name: '독포자 군주', elite: true, anim: 'hop', ai: 'ranged', hp: 360, speed: 44, dmg: 15, r: 19, scale: 1.8, xp: 20, from: 5, fl: [5], weight: 0 },
  { id: 'dark_knight', key: 'el_dark_knight', name: '저주받은 기사', elite: true, anim: 'walk', ai: 'tank', hp: 560, speed: 54, dmg: 22, r: 21, scale: 1.7, xp: 24, from: 6, fl: [6], weight: 0 },
  { id: 'golem_magma', key: 'el_golem_magma', name: '용암 거신', elite: true, anim: 'walk', ai: 'tank', hp: 760, speed: 40, dmg: 26, r: 25, scale: 1.9, xp: 28, from: 7, fl: [7], weight: 0 },
  { id: 'eye', key: 'el_eye', name: '심연의 시선', elite: true, anim: 'idle', ai: 'ranged', hp: 520, speed: 62, dmg: 18, r: 18, scale: 1.8, xp: 28, from: 8, fl: [8], weight: 0 },
  { id: 'mimic', key: 'el_mimic', name: '탐욕의 미믹 군주', elite: true, anim: 'hop', ai: 'charge', hp: 700, speed: 64, dmg: 24, r: 20, scale: 1.7, xp: 32, from: 9, fl: [9], weight: 0 },
];

export const eKey = (e: EnemyDef) => 'e:' + (e.key || e.id);

export interface Card {
  id: string;
  kind: 'weapon' | 'passive' | 'newweapon' | 'mutation' | 'relic' | 'curse' | 'evolve';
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
export type Pat = 'barrage' | 'rain' | 'cross' | 'slam' | 'jumpslam' | 'dualslam' | 'ring' | 'fan' | 'laser' | 'charge' | 'summon' | 'zone' | 'teleport';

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
  title?: string; // 등장 연출 부제
  p2?: Pat; // 체력 50% 이하 2페이즈에서 추가되는 패턴
}

export const BOSSES: BossDef[] = [
  { id: 'orc_chieftain', name: '오크 족장', title: '지하 입구의 문지기', p2: 'rain', slot: 1, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'attack', scale: 1.9, r: 26, hp: 1.0, speed: 70, dmg: 14, patterns: ['charge', 'summon'], hint: '돌진 + 졸개 소환' },
  { id: 'mimic_gold', name: '황금 미믹', title: '탐욕이 낳은 상자', p2: 'barrage', slot: 1, kind: 'voxel', idle: 'idle', move: 'hop', attack: 'bite', scale: 2.0, r: 26, hp: 0.9, speed: 85, dmg: 14, patterns: ['jumpslam', 'fan'], hint: '점프 낙하 + 금화 투척' },
  { id: 'eye', name: '아이', title: '심연을 엿보는 눈', p2: 'cross', slot: 1, kind: 'voxel', idle: 'idle', move: 'idle', attack: 'attack', scale: 2.4, r: 24, hp: 0.8, speed: 60, dmg: 12, patterns: ['laser', 'teleport'], hint: '직선 레이저 + 순간이동' },
  { id: 'ew2', name: '암흑 마법사', title: '어둠을 부르는 자', p2: 'barrage', slot: 1, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 22, hp: 0.9, speed: 60, dmg: 13, bodyH: 95, patterns: ['fan', 'zone'], hint: '부채꼴 투사 + 지속 장판' },
  { id: 'dark_knight', name: '다크나이트', title: '몰락한 수호자', p2: 'cross', slot: 2, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'attack', scale: 2.0, r: 26, hp: 1.0, speed: 78, dmg: 18, patterns: ['charge', 'ring'], hint: '돌진 + 충격파 링' },
  { id: 'ew3', name: '저주의 마법사', title: '저주를 엮는 자', p2: 'barrage', slot: 2, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 22, hp: 0.9, speed: 62, dmg: 17, bodyH: 53, patterns: ['summon', 'laser'], hint: '소환 + 저격' },
  { id: 'worm', name: '불꽃 벌레', title: '땅속의 불꽃', p2: 'rain', slot: 2, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 22, hp: 0.9, speed: 70, dmg: 17, bodyH: 41, patterns: ['zone', 'teleport'], hint: '불길 장판 + 땅속 순간이동' },
  { id: 'mummy', name: '미이라', title: '잠들지 못한 왕', p2: 'rain', slot: 2, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 34, hp: 1.1, speed: 0, dmg: 18, fixed: true, bodyH: 75, patterns: ['dualslam', 'summon'], hint: '양손 내려치기(원형 경고 2곳) + 소환' },
  { id: 'golem', name: '골렘', title: '계단을 떠받치는 돌', p2: 'rain', slot: 3, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'slam', scale: 1.6, r: 40, hp: 1.1, speed: 56, dmg: 22, patterns: ['slam', 'ring'], hint: '내려치기 + 충격파 링' },
  { id: 'golem_magma', name: '마그마 골렘', title: '끓어오르는 심장', p2: 'cross', slot: 3, kind: 'voxel', idle: 'idle', move: 'walk', attack: 'slam', scale: 1.6, r: 40, hp: 1.1, speed: 56, dmg: 22, patterns: ['zone', 'slam'], hint: '용암 장판 + 내려치기' },
  { id: 'trex', name: 'T-rex', title: '태고의 폭군', p2: 'barrage', slot: 3, kind: 'voxel', idle: 'idle', move: 'idle', attack: 'roar', scale: 2.2, r: 38, hp: 1.0, speed: 0, dmg: 22, fixed: true, patterns: ['ring', 'summon'], hint: '제자리 포효: 충격파 링 + 소환' },
  { id: 'dragon', name: '드래곤', title: '탐욕의 수호룡', p2: 'barrage', slot: 3, kind: 'custom', idle: 'idle', move: 'walk', attack: 'attack', hit: 'hit', scale: 1, r: 46, hp: 1.2, speed: 52, dmg: 24, flip: true, bodyH: 172, patterns: ['fan', 'zone'], hint: '부채꼴 화염 + 지속 장판' },
];

export const BOSS_BASE_HP = { 1: 2400, 2: 6500, 3: 15000 } as const;
export const BOSS_FLOORS = [3, 6, 9];

// 저주: 장점 + 단점 한 쌍. cm(곱셈 보정) 키에 값을 곱한다.
export type CM = { eHp: number; eSpd: number; eDmg: number; eCnt: number; xp: number; gold: number; taken: number; crit: number; pspd: number; cd: number; might: number; maxhp: number; magnet: number; drain: number };
export interface CurseDef { id: string; name: string; up: string; down: string; fx: Partial<CM>; }
export const CURSES: CurseDef[] = [
  { id: 'c1', name: '탐욕의 피', up: '경험치 +30%', down: '적 체력 +25%', fx: { xp: 1.3, eHp: 1.25 } },
  { id: 'c2', name: '질주하는 군단', up: '골드 +30%', down: '적 이동속도 +15%', fx: { gold: 1.3, eSpd: 1.15 } },
  { id: 'c3', name: '유리 심장', up: '피해 +25%', down: '받는 피해 +30%', fx: { might: 1.25, taken: 1.3 } },
  { id: 'c4', name: '무거운 갑옷', up: '받는 피해 -25%', down: '이동속도 -12%', fx: { taken: 0.75, pspd: 0.88 } },
  { id: 'c5', name: '끝없는 행렬', up: '경험치 +25%', down: '적 수 +30%', fx: { xp: 1.25, eCnt: 1.3 } },
  { id: 'c6', name: '날 선 증오', up: '치명타 +10%', down: '적 공격력 +25%', fx: { crit: 0.1, eDmg: 1.25 } },
  { id: 'c7', name: '피의 계약', up: '공격 쿨타임 -15%', down: '최대 체력 -20%', fx: { cd: 0.85, maxhp: 0.8 } },
  { id: 'c8', name: '느린 손', up: '피해 +30%', down: '공격 쿨타임 +15%', fx: { might: 1.3, cd: 1.15 } },
  { id: 'c9', name: '고갈', up: '골드 +50%', down: '초당 체력 -0.4', fx: { gold: 1.5, drain: 0.4 } },
  { id: 'c10', name: '짙은 안개', up: '경험치 +35%', down: '자석 범위 -30%', fx: { xp: 1.35, magnet: 0.7 } },
  { id: 'c11', name: '도박꾼의 손', up: '경험치·골드 +25%', down: '적 체력 +15%, 속도 +10%', fx: { xp: 1.25, gold: 1.25, eHp: 1.15, eSpd: 1.1 } },
  { id: 'c12', name: '약한 몸', up: '치명타 +18%, 이동 +10%', down: '최대 체력 -30%', fx: { crit: 0.18, pspd: 1.1, maxhp: 0.7 } },
];

export interface RelicDef { id: string; name: string; desc: string; }
export const RELICS: RelicDef[] = [
  { id: 'r_regen', name: '생명의 씨앗', desc: '초당 체력 0.6 회복' },
  { id: 'r_xp', name: '현자의 눈', desc: '경험치 +25%' },
  { id: 'r_crit', name: '독수리 깃털', desc: '치명타 확률 +12%' },
  { id: 'r_armor', name: '강철 방패', desc: '받는 피해 -15%' },
  { id: 'r_kill', name: '흡혈귀의 송곳니', desc: '8킬마다 체력 2 회복' },
  { id: 'r_gold', name: '황금 두꺼비', desc: '골드 +30%' },
  { id: 'r_luck', name: '네잎 클로버', desc: '레벨업 카드 4장 제시' },
  { id: 'r_revive', name: '불사조 깃털', desc: '죽으면 1회 체력 40%로 부활' },
  { id: 'r_aura', name: '가시 오라', desc: '몸 주위 적에게 지속 피해' },
  { id: 'r_boots', name: '바람의 장화', desc: '이동속도 +10%, 자석 범위 +40%' },
];

// 캠프 영구 강화
export interface CampDef { id: string; name: string; desc: (lv: number) => string; base: number; max: number; group: string; bl?: number; }
export const CAMP_GROUPS: { id: string; name: string; sub: string }[] = [{ id: 'forge', name: '대장간', sub: '전투 능력' }, { id: 'yard', name: '단련장', sub: '생존과 이동' }, { id: 'altar', name: '제단과 시장', sub: '성장과 보상' }];
export const CAMP: CampDef[] = [
  { id: 'crit', name: '예리한 날', desc: (l) => `치명타 확률 +${l}%`, base: 140, max: 8, group: 'forge', bl: 2 },
  { id: 'might2', name: '명품 단조', desc: (l) => `피해 +${l * 3}%`, base: 260, max: 5, group: 'forge', bl: 3 },
  { id: 'regen', name: '회복 훈련', desc: (l) => `초당 체력 회복 +${(l * 0.1).toFixed(1)}`, base: 150, max: 5, group: 'yard', bl: 2 },
  { id: 'hp2', name: '불굴의 몸', desc: (l) => `최대 체력 +${l * 5}%`, base: 260, max: 5, group: 'yard', bl: 3 },
  { id: 'xpstart', name: '현자의 서', desc: (l) => `판 시작 경험치 +${l}`, base: 130, max: 5, group: 'altar', bl: 2 },
  { id: 'greed2', name: '황금 인장', desc: (l) => `골드 획득 +${l * 4}%`, base: 260, max: 5, group: 'altar', bl: 3 },
  { id: 'hp', name: '튼튼한 몸', desc: (l) => `최대 체력 +${l * 8}%`, base: 60, max: 10, group: 'yard' },
  { id: 'might', name: '단련된 팔', desc: (l) => `피해 +${l * 4}%`, base: 80, max: 10, group: 'forge' },
  { id: 'speed', name: '가벼운 걸음', desc: (l) => `이동속도 +${l * 2}%`, base: 60, max: 10, group: 'yard' },
  { id: 'greed', name: '탐욕', desc: (l) => `골드 획득 +${l * 5}%`, base: 50, max: 10, group: 'altar' },
  { id: 'xp', name: '배움', desc: (l) => `경험치 +${l * 4}%`, base: 70, max: 10, group: 'altar' },
  { id: 'magnet', name: '자석', desc: (l) => `흡수 범위 +${l * 8}%`, base: 40, max: 10, group: 'yard' },
  { id: 'haste', name: '빠른 손', desc: (l) => `공격 쿨타임 -${l * 2}%`, base: 90, max: 10, group: 'forge' },
  { id: 'skcd', name: '재정비', desc: (l) => `영웅 스킬 재사용 대기 -${l * 2}%`, base: 120, max: 5, group: 'forge' },
  { id: 'elite', name: '정예 사냥꾼', desc: (l) => `정예 처치 경험치/골드 +${l * 10}%`, base: 100, max: 5, group: 'altar' },
  { id: 'srelic', name: '시작 유물', desc: (l) => l ? '판 시작 시 고른 유물 1개 보유(아래 선택)' : '판 시작 시 유물 1개를 가지고 시작', base: 400, max: 1, group: 'altar' },
];
export const START_RELICS = ['r_regen', 'r_xp', 'r_crit', 'r_armor', 'r_kill', 'r_gold', 'r_aura', 'r_boots'];
export const campCost = (c: CampDef, lv: number) => Math.round(c.base * (1 + lv * 0.7) * (1 + lv * lv * 0.04));

// 난이도 / 규칙 카드
export interface DiffDef { id: string; name: string; desc: string; fx: Partial<CM>; }
export const DIFFS: DiffDef[] = [
  { id: 'normal', name: '보통', desc: '기본 난이도', fx: {} },
  { id: 'hard', name: '어려움', desc: '적 체력 +30%, 속도 +7%, 공격 +20% / 골드 +25%', fx: { eHp: 1.3, eSpd: 1.07, eDmg: 1.2, gold: 1.25 } },
  { id: 'hell', name: '지옥', desc: '적 체력 +80%, 속도 +14%, 공격 +50%, 수 +20% / 골드 +60%', fx: { eHp: 1.8, eSpd: 1.14, eDmg: 1.5, eCnt: 1.2, gold: 1.6 } },
];
export interface RuleDef { id: string; name: string; desc: string; fx: Partial<CM>; }
export const RULES: RuleDef[] = [
  { id: 'glass', name: '유리 대포', desc: '최대 체력 -50%, 피해 +50% / 골드 +30%', fx: { maxhp: 0.5, might: 1.5, gold: 1.3 } },
  { id: 'horde', name: '군단 행진', desc: '적 수 +40%, 경험치 +20% / 골드 +20%', fx: { eCnt: 1.4, xp: 1.2, gold: 1.2 } },
  { id: 'iron', name: '철갑 적', desc: '적 체력 +50% / 골드 +35%', fx: { eHp: 1.5, gold: 1.35 } },
  { id: 'rush', name: '질주', desc: '적 이동속도 +25% / 골드 +25%', fx: { eSpd: 1.25, gold: 1.25 } },
  { id: 'thorn', name: '가시밭', desc: '받는 피해 +40% / 골드 +30%', fx: { taken: 1.4, gold: 1.3 } },
  { id: 'hunger', name: '굶주림', desc: '초당 체력 -0.5, 경험치 +30% / 골드 +30%', fx: { drain: 0.5, xp: 1.3, gold: 1.3 } },
];

// 무기 진화: 무기 Lv5 이상 + 해당 유물 보유 시 레벨업 카드로 진화 (한 번)
export interface EvoDef { weapon: WeaponId; relic: string; name: string; desc: string; dmg: number; cd: number; range: number; count: number; pierce: number; full?: boolean; }
export const EVOS: Record<WeaponId, EvoDef> = {
  sword: { weapon: 'sword', relic: 'r_crit', name: '광휘의 검', desc: '전방위를 베는 황금 참격', dmg: 1.5, cd: 1, range: 1.35, count: 0, pierce: 0, full: true },
  fist: { weapon: 'fist', relic: 'r_kill', name: '광란의 연타', desc: '전방위 난타, 더 빠르게', dmg: 1.4, cd: 0.7, range: 1.2, count: 0, pierce: 0, full: true },
  spear: { weapon: 'spear', relic: 'r_boots', name: '폭풍창', desc: '창 2자루 추가, 끝없이 관통', dmg: 1.3, cd: 1, range: 1.1, count: 2, pierce: 99 },
  bolt: { weapon: 'bolt', relic: 'r_xp', name: '유성탄', desc: '추적탄 2발 추가', dmg: 1.4, cd: 1, range: 1.1, count: 2, pierce: 0 },
  bow: { weapon: 'bow', relic: 'r_luck', name: '천궁', desc: '화살 3발 추가, 관통 +3', dmg: 1.3, cd: 1, range: 1.1, count: 3, pierce: 3 },
  orbit: { weapon: 'orbit', relic: 'r_aura', name: '파멸의 궤도', desc: '칼날 3개 추가, 궤도 확대', dmg: 1.5, cd: 1, range: 1.3, count: 3, pierce: 0 },
  bomb: { weapon: 'bomb', relic: 'r_gold', name: '황금 폭격', desc: '폭탄 2발 추가, 강한 폭발', dmg: 1.5, cd: 1, range: 1.15, count: 2, pierce: 0 },
  nova: { weapon: 'nova', relic: 'r_armor', name: '성역의 파동', desc: '범위 +50%, 더 자주', dmg: 1.5, cd: 0.8, range: 1.5, count: 0, pierce: 0 },
};

// 도감 달성 보너스: 부문별 50% / 100% 발견 시 영구 소폭 보너스 (누적)
export type CxFx = { might?: number; xp?: number; gold?: number; taken?: number; hp?: number; speed?: number; magnet?: number; skillcd?: number };
export interface CxSet { id: string; name: string; keys: string[]; tiers: { fx: CxFx; desc: string }[]; }
export const CODEX_SETS: CxSet[] = [
  { id: 'w', name: '무기', keys: Object.keys(WEAPONS).map((k) => 'w:' + k), tiers: [{ fx: { might: 0.02 }, desc: '피해 +2%' }, { fx: { might: 0.03 }, desc: '피해 +3% 추가 (총 +5%)' }] },
  { id: 'm', name: '변이', keys: Object.keys(MUTS).map((k) => 'm:' + k), tiers: [{ fx: { xp: 0.02 }, desc: '경험치 +2%' }, { fx: { xp: 0.03 }, desc: '경험치 +3% 추가 (총 +5%)' }] },
  { id: 'r', name: '유물', keys: RELICS.map((r) => 'r:' + r.id), tiers: [{ fx: { gold: 0.03 }, desc: '골드 획득 +3%' }, { fx: { gold: 0.04 }, desc: '골드 획득 +4% 추가 (총 +7%)' }] },
  { id: 'c', name: '저주', keys: CURSES.map((c) => 'c:' + c.id), tiers: [{ fx: { taken: 0.02 }, desc: '받는 피해 -2%' }, { fx: { taken: 0.03 }, desc: '받는 피해 -3% 추가 (총 -5%)' }] },
  { id: 'e', name: '몬스터', keys: ENEMIES.filter((e) => !e.elite).map(eKey), tiers: [{ fx: { hp: 0.03 }, desc: '최대 체력 +3%' }, { fx: { hp: 0.04 }, desc: '최대 체력 +4% 추가 (총 +7%)' }] },
  { id: 'el', name: '정예', keys: ENEMIES.filter((e) => e.elite).map(eKey), tiers: [{ fx: { might: 0.01 }, desc: '피해 +1%' }, { fx: { might: 0.02 }, desc: '피해 +2% 추가 (총 +3%)' }] },
  { id: 'hm', name: '영웅 숙련', keys: HEROES.flatMap((h) => ['h:' + h.id, 'hh:' + h.id]), tiers: [{ fx: { skillcd: 0.03 }, desc: '스킬 재사용 대기 -3%' }, { fx: { skillcd: 0.03 }, desc: '스킬 재사용 대기 -3% 추가 (총 -6%)' }] },
  { id: 'v', name: '진화', keys: Object.keys(EVOS).map((k) => 'v:' + k), tiers: [{ fx: { gold: 0.02 }, desc: '골드 획득 +2%' }, { fx: { gold: 0.03 }, desc: '골드 획득 +3% 추가 (총 +5%)' }] },
  { id: 'b', name: '보스', keys: BOSSES.map((b) => 'e:' + b.id), tiers: [{ fx: { speed: 0.01, magnet: 0.05 }, desc: '이동속도 +1%, 흡수 범위 +5%' }, { fx: { speed: 0.02, magnet: 0.05 }, desc: '이동속도 +2%, 흡수 범위 +5% 추가 (총 +3%, +10%)' }] },
];
export const cxNeed = (set: CxSet, tier: number) => Math.ceil(set.keys.length * (tier === 0 ? 0.5 : 1));
export function cxStatus(codex: Record<string, number>) {
  return CODEX_SETS.map((set) => { const have = set.keys.filter((k) => codex[k]).length; return { set, have, total: set.keys.length, tiers: set.tiers.map((t, i) => ({ ...t, need: cxNeed(set, i), on: have >= cxNeed(set, i) })) }; });
}
export function cxFx(codex: Record<string, number>): Required<CxFx> {
  const o = { might: 0, xp: 0, gold: 0, taken: 0, hp: 0, speed: 0, magnet: 0, skillcd: 0 } as Required<CxFx>;
  for (const st of cxStatus(codex)) for (const t of st.tiers) if (t.on) for (const k of Object.keys(t.fx) as (keyof CxFx)[]) o[k] += t.fx[k]!;
  return o;
}

// 영웅 고유 능력: 패시브 1 + 버튼 스킬 1 (재사용 대기)
export const HERO_KIT: Record<string, { passive: string; skill: string; skillDesc: string; cd: number }> = {
  hero_knight: { passive: '받는 피해 -7%', skill: '대회전 베기', skillDesc: '주변 적을 크게 베고 밀어냄', cd: 14 },
  martial_hero: { passive: '공격 쿨다운 -8%', skill: '질풍', skillDesc: '4초간 이동 +40%, 공격 속도 크게 증가', cd: 16 },
  huntress: { passive: '경험치 +8%', skill: '화살비', skillDesc: '주변 적 위로 화살 10발이 쏟아짐', cd: 15 },
  evil_wizard: { passive: '피해 +8%', skill: '차원 이동', skillDesc: '이동 방향으로 순간이동, 출발지에서 폭발, 잠시 무적', cd: 9 },
  hero_knight2: { passive: '초당 체력 +0.4 회복', skill: '철벽', skillDesc: '4초간 받는 피해 75% 감소, 주변을 밀어냄', cd: 18 },
  fantasy_warrior: { passive: '골드 +12%', skill: '융단 폭격', skillDesc: '주변에 폭탄 8발을 연달아 투하', cd: 15 },
  medieval_warrior: { passive: '치명타 확률 +6%', skill: '난사', skillDesc: '3.5초간 공격 속도 2.5배', cd: 16 },
  medieval_king: { passive: '경험치 흡수 범위 +25%', skill: '왕의 일갈', skillDesc: '넓은 범위 피해 + 강하게 밀어내고 느려지게 함', cd: 16 },
};

export const BLD_UP: Record<string, { cost: number[]; names: string[] }> = {
  forge: { cost: [800, 2500], names: ['작은 대장간', '확장된 대장간', '명장의 대장간'] },
  yard: { cost: [800, 2500], names: ['낡은 단련장', '정비된 단련장', '웅장한 투기장'] },
  altar: { cost: [800, 2500], names: ['작은 제단', '번성하는 시장', '황금빛 대시장'] },
};

// 보스 대사: 등장 / 2페이즈 / 처치
export const BOSS_LINES: Record<string, { intro: string; p2: string; die: string }> = {
  orc_chieftain: { intro: '여긴 내 문턱이다. 금화 한 닢도 못 지나간다!', p2: '이제부터 진짜 싸움이다, 애송이!', die: '문이... 열렸군. 더 깊은 곳은... 더 무섭다...' },
  mimic_gold: { intro: '반짝이는 게 좋지? 더 가까이 와서 열어 봐~', p2: '배고파... 네 금화를 전부 삼킬 거야!', die: '뚜껑이... 닫히질... 않아... 꿀꺽...' },
  eye: { intro: '나는 보고 있다. 네 욕심의 밑바닥까지.', p2: '눈을 감아도 소용없다. 나는 네 안에 있다.', die: '보였다... 네 끝도... 보인다...' },
  ew2: { intro: '어둠은 탐욕을 먹고 자라지. 네 영혼부터 맛보마.', p2: '빛이 꺼지는 소리를 들어라!', die: '어둠이... 나를 버리는가...' },
  dark_knight: { intro: '이 계단을 지키던 맹세는 오래전에 부서졌다.', p2: '검이 울고 있다. 끝을 보자, 침입자.', die: '수호는... 끝났다. 이제야... 쉴 수 있겠군...' },
  ew3: { intro: '저주를 엮는 데는 한 가닥이면 충분하지.', p2: '모든 사슬이 네 발목을 향한다...', die: '엮어 둔 저주가... 풀려... 간다...' },
  worm: { intro: '땅이 뜨겁지 않나? 내가 올라가는 중이거든.', p2: '타올라라! 발밑까지 전부!', die: '불씨가... 꺼진다... 흙으로... 돌아간다...' },
  mummy: { intro: '수천 년을 기다렸다. 잠을 깨운 값을 치러라.', p2: '내 손이 닿는 곳은 모두 무덤이 된다.', die: '드디어... 잠들 수... 있겠구나...' },
  golem: { intro: '……(바위 부딪히는 소리) 지나갈 수 없다.', p2: '……돌이 갈라진다. 더 무거워진다.', die: '……계단이……무너진다……' },
  golem_magma: { intro: '심장이 끓는다. 다가오면 녹아내릴 거다!', p2: '용암이 차오른다! 모조리 태워 주마!', die: '불길이... 식어... 간다... 쿠르릉...' },
  trex: { intro: '쿠아아앙!! (대지가 흔들린다)', p2: '쿠오오오오!! (분노로 눈이 번뜩인다)', die: '쿠우...웅... (거대한 몸이 쓰러진다)' },
  dragon: { intro: '이 황금은 모두 내 것. 한 닢이라도 탐내는 자는 재가 되리라.', p2: '날개를 펴게 만든 건 네가 처음이다, 인간!', die: '탐욕의... 끝이... 이런 것이었나... 아깝구나...' },
};
