export interface Sheet {
  img: HTMLImageElement;
  fw: number;
  fh: number;
  ax?: number; ay?: number; fps?: number; loop?: boolean;
  n: number;
  ms?: number;
}

const base = import.meta.env.BASE_URL + 'assets/';

function loadImg(path: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('이미지 로드 실패: ' + path));
    img.src = base + path;
  });
}

export const heroSheets: Record<string, Record<string, Sheet>> = {};
export const creatureSheets: Record<string, Sheet> = {};
export const fxSheets: Record<string, Sheet> = {};
export const bossArt: Record<string, HTMLImageElement> = {};
export const tiles: HTMLImageElement[] = [];
export const bossSheets: Record<string, Record<string, Sheet> & { bbox?: any }> = {};
export const bossBBox: Record<string, number[]> = {};

export async function loadAssets(heroIds: string[], enemyIds: string[], onProgress?: (p: number) => void) {
  const heroesJson = await (await fetch(base + 'heroes.json')).json();
  const creaturesJson = await (await fetch(base + 'creatures.json')).json();
  const jobs: Promise<void>[] = [];
  let done = 0;
  const total = () => jobs.length;
  const track = (p: Promise<void>) => {
    jobs.push(p.then(() => { done++; onProgress?.(done / total()); }));
  };
  for (const h of heroIds) {
    heroSheets[h] = {};
    for (const [k, v] of Object.entries<any>(heroesJson[h])) {
      track(loadImg(v.file).then((img) => { heroSheets[h][k] = { img, fw: v.fw, fh: v.fh, n: v.n }; }));
    }
  }
  for (const e of enemyIds) {
    for (const [k, v] of Object.entries<any>(creaturesJson)) {
      if (!k.startsWith(e + '_side_')) continue;
      const anim = k.slice((e + '_side_').length);
      track(loadImg(`creatures/${k}.png`).then((img) => { creatureSheets[e + '_' + anim] = { img, fw: v.w, fh: v.h, n: v.n, ms: v.ms }; }));
    }
  }
  const bj = await (await fetch(base + 'bosses.json')).json();
  for (const [bid, anims] of Object.entries<any>(bj)) {
    bossSheets[bid] = {}; bossBBox[bid] = anims.bbox;
    for (const [k, v] of Object.entries<any>(anims)) {
      if (k === 'bbox') continue;
      track(loadImg(v.file).then((img) => { bossSheets[bid][k] = { img, fw: v.fw, fh: v.fh, n: v.n }; }));
    }
  }
  for (const n of ['worm_fireball', 'ew3_proj']) track(loadImg(`bosses/${n}.png`).then((img) => { fxSheets[n] = { img, fw: n === 'worm_fireball' ? 46 : 50, fh: img.height, n: Math.round(img.width / (n === 'worm_fireball' ? 46 : 50)) }; }));
  for (const f of ['hit_spark', 'level_up', 'explosion', 'fireball', 'heal', 'slash', 'lightning', 'frost_shard', 'poison_cloud', 'smoke', 'sparkle', 'teleport', 'magic_circle', 'dust_puff', 'shield_bubble']) {
    track(loadImg(`fx/${f}_play.png`).then((img) => { fxSheets[f] = { img, fw: img.height, fh: img.height, n: Math.round(img.width / img.height) }; }));
  }
  // pixelfx(MIT) impacts: 프레임 크기가 제각각이라 가로 스트립 + 앵커(충격 중심)·fps를 직접 지정
  for (const [f, fw, fh, n, ax, ay] of [['pfx_hit_spark', 136, 80, 16, 48, 44], ['pfx_blunt_hit', 128, 88, 28, 64, 50], ['pfx_crit_hit', 216, 136, 28, 88, 80], ['pfx_spin_slash', 208, 104, 25, 104, 66], ['pfx_divine_shield', 88, 84, 36, 44, 46], ['pfx_sunburst', 128, 128, 10, 64, 64], ['pfx_blink_out', 136, 96, 49, 68, 60], ['pfx_blink_in', 136, 96, 43, 68, 64]] as [string, number, number, number, number, number][]) {
    const fps = f === 'pfx_divine_shield' ? 15 : f === 'pfx_sunburst' ? 10 : 30;
    track(loadImg(`fx/${f}.png`).then((img) => { fxSheets[f] = { img, fw, fh, n, ax, ay, fps, loop: f === 'pfx_divine_shield' }; }));
  }
  for (const id of ['orc_chieftain', 'mimic_gold', 'eye', 'ew2', 'dark_knight', 'ew3', 'worm', 'mummy', 'golem', 'golem_magma', 'trex', 'dragon']) track(loadImg(`bosses/art_${id}.jpg`).then((img) => { bossArt[id] = img; }));
  for (const [si, set] of ['stone', 'moss'].entries()) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      track(loadImg(`tiles/floor_${set}_r${r}c${c}.png`).then((img) => { tiles[si * 16 + r * 4 + c] = img; }));
    }
  }
  await Promise.all(jobs);
}
