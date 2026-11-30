export interface SaveData { gold: number; up: Record<string, number>; runs: number; bestFloor: number; clears: number; }
const KEY = 'greed-stairs-save-v1';
export function loadSave(): SaveData {
  const d: SaveData = { gold: 0, up: {}, runs: 0, bestFloor: 0, clears: 0 };
  try { const r = localStorage.getItem(KEY); if (r) Object.assign(d, JSON.parse(r)); } catch { /* 저장소 사용 불가 */ }
  return d;
}
export function writeSave(d: SaveData) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 무시 */ } }
