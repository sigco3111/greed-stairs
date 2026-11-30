export interface Sheet {
  img: HTMLImageElement;
  fw: number;
  fh: number;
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
  for (const [si, set] of ['stone', 'moss'].entries()) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      track(loadImg(`tiles/floor_${set}_r${r}c${c}.png`).then((img) => { tiles[si * 16 + r * 4 + c] = img; }));
    }
  }
  await Promise.all(jobs);
}
