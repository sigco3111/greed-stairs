export interface SaveData { gold: number; up: Record<string, number>; runs: number; bestFloor: number; clears: number; opts: { diff: string; rules: string[]; autoMove: boolean; autoPick: boolean; sfx: number; bgm: number }; codex: Record<string, number>; skills: Record<string, number>; startRelic: string; quest: Record<string, number>; bld: Record<string, number>; }
const KEY = 'greed-stairs-save-v1';
export function loadSave(): SaveData {
  const d: SaveData = { gold: 0, up: {}, runs: 0, bestFloor: 0, clears: 0, opts: { diff: 'normal', rules: [], autoMove: false, autoPick: false, sfx: 0.7, bgm: 0.5 }, codex: {}, skills: {}, startRelic: 'r_regen', quest: {}, bld: {} };
  try { const r = localStorage.getItem(KEY); if (r) { const j = JSON.parse(r); Object.assign(d, j); d.opts = Object.assign({ diff: 'normal', rules: [], autoMove: false, autoPick: false, sfx: 0.7, bgm: 0.5 }, j.opts || {}); d.codex = j.codex || {}; d.skills = j.skills || {}; d.quest = j.quest || {}; d.bld = j.bld || {}; } } catch { /* 저장소 사용 불가 */ }
  return d;
}
export function writeSave(d: SaveData) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 무시 */ } }
