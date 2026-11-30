// 전부 코드로 합성한 소리 (WebAudio). 외부 음원 파일을 쓰지 않아 라이선스 이슈가 없다.
let ctx: AudioContext | null = null;
let master: GainNode, sfxG: GainNode, bgmG: GainNode;
export const vol = { sfx: 0.7, bgm: 0.5 };
let bgmOn = false, bgmTimer = 0, step = 0, nextT = 0;
const lastAt: Record<string, number> = {};

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  const AC = (window as any).AudioContext || (window as any).webkitAudioContext; if (!AC) return null;
  ctx = new AC() as AudioContext;
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  sfxG = ctx.createGain(); sfxG.connect(master); bgmG = ctx.createGain(); bgmG.connect(master);
  applyVol(); return ctx;
}
export function applyVol() { if (!ctx) return; sfxG.gain.value = vol.sfx; bgmG.gain.value = vol.bgm * 0.5; }
export function unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume(); }

function tone(f: number, dur: number, type: OscillatorType, g: number, t0 = 0, f2?: number, dest?: AudioNode) {
  const c = ctx!; const o = c.createOscillator(), a = c.createGain(); const t = c.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(a); a.connect(dest || sfxG); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur: number, g: number, fc: number, t0 = 0) {
  const c = ctx!; const n = Math.floor(c.sampleRate * dur); const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fc; const a = c.createGain(); a.gain.value = g;
  s.connect(f); f.connect(a); a.connect(sfxG); s.start(c.currentTime + t0);
}
const GAP: Record<string, number> = { hit: 0.05, kill: 0.04, gold: 0.06 };
export function sfx(n: 'hit' | 'kill' | 'hurt' | 'gold' | 'level' | 'pick' | 'boss' | 'floor' | 'dead' | 'clear' | 'ui') {
  if (!ctx || ctx.state !== 'running' || vol.sfx <= 0) return;
  const now = ctx.currentTime; if (GAP[n] && now - (lastAt[n] || 0) < GAP[n]) return; lastAt[n] = now;
  switch (n) {
    case 'hit': tone(220 + Math.random() * 60, 0.07, 'square', 0.12, 0, 110); break;
    case 'kill': noise(0.12, 0.25, 1800); tone(330, 0.1, 'triangle', 0.12, 0, 80); break;
    case 'hurt': noise(0.2, 0.4, 900); tone(160, 0.25, 'sawtooth', 0.25, 0, 60); break;
    case 'gold': tone(988, 0.06, 'square', 0.08); tone(1319, 0.1, 'square', 0.08, 0.05); break;
    case 'level': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.22, i * 0.08)); break;
    case 'pick': tone(660, 0.08, 'square', 0.15); tone(990, 0.14, 'square', 0.15, 0.07); break;
    case 'boss': tone(80, 1.2, 'sawtooth', 0.35, 0, 50); tone(120, 1.2, 'square', 0.15, 0, 70); noise(0.6, 0.3, 500); break;
    case 'floor': [392, 523, 659].forEach((f, i) => tone(f, 0.25, 'triangle', 0.2, i * 0.1)); break;
    case 'dead': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.2, i * 0.22)); break;
    case 'clear': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.25, i * 0.14)); break;
    case 'ui': tone(500, 0.05, 'square', 0.1); break;
  }
}
// BGM: 단조 아르페지오 + 베이스 반복 (직접 작곡, 합성)
const BASS = [110, 110, 87.31, 98];
const ARP = [[220, 261.6, 329.6, 261.6], [220, 261.6, 329.6, 261.6], [174.6, 220, 261.6, 220], [196, 246.9, 293.7, 246.9]];
function sched() {
  if (!bgmOn || !ctx) return;
  while (nextT < ctx.currentTime + 0.4) {
    const bar = Math.floor(step / 16) % 4, beat = step % 16;
    const t0 = Math.max(0, nextT - ctx.currentTime);
    if (beat % 4 === 0) tone(BASS[bar], 0.4, 'triangle', 0.5, t0, undefined, bgmG);
    if (beat % 2 === 0) tone(ARP[bar][(beat / 2) % 4] * 2, 0.16, 'square', 0.12, t0, undefined, bgmG);
    if (beat === 8 || beat === 15) tone(ARP[bar][2] * 4, 0.3, 'sine', 0.1, t0, undefined, bgmG);
    step++; nextT += 0.14;
  }
}
export function bgm(on: boolean) {
  if (on === bgmOn) return; bgmOn = on; clearInterval(bgmTimer);
  if (on && ensure()) { nextT = ctx!.currentTime + 0.05; step = 0; bgmTimer = window.setInterval(sched, 120); }
}
