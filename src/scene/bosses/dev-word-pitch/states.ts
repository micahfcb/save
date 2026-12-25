/** Made-up states of both bosses for the test pages, after the headers of src/sim/bosses/word.ts and pitch.ts. */
import type { Boss, GameEvent, GameState, V3 } from "../../../contract.ts";

type Draw = (s: GameState, events: GameEvent[]) => void;
type Part = NonNullable<Boss["parts"]>[number];
/** Act, seconds in, length, and what single parts do: [act, seconds, length, x, z, heading]. */
export type Shot = [act: string, t: number, dur: number, parts?: Record<string, [string, number, number, number?, number?, number?, number?]>, x?: Record<string, number>];
const part = (id: string, act: string): Part => ({ id, pos: [0, 0, 0], heading: Math.PI, act, t: 0, dur: 1 });
export const word = (stage: number): Boss => ({ id: "word", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "march", t: 0, dur: 2, size: 1, solid: 1, parts: ["b", "o", "s1", "s2"].map((n) => part(n, "word")), x: { lit: 0, order: 1, free: 4, nose: 1, left: 1, ox: 0, oz: 0, or: 5, od: 1, tangled: 0, last: -1, m0: 0, m1: 0, m2: 0 } });
export const pitch = (stage: number): Boss => ({ id: "pitch", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "drift", t: 0, dur: 2, size: 1, solid: 1, parts: ["flag1", "flag2", "flag3", "flag4"].map((n) => part(n, "held")).concat(part("ball", "none")), x: { mouth: 0, gulps: 0, need: 1 } });
export const HERO: V3 = [0, 0, 7];
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Where the letters are in an act of the whole word. */
function line(b: Boss): void {
  const free = b.parts!.filter((p) => p.act === "word" || (p.act === "hop" && b.act === "call"));
  free.forEach((p, i) => {
    const o = ((free.length - 1) / 2 - i) * 1.85, k = b.act === "sneeze" ? Math.sin(clamp((b.t - 0.7) / 1.1) * Math.PI) : 0, all = b.parts!.indexOf(p); p.heading = b.heading; if (b.act === "call") { const e = clamp(b.t / 1.3), a = all * 1.6 + 0.4; p.pos[0] = b.pos[0] + Math.cos(b.heading) * o * e + Math.sin(a) * 3.2 * (1 - e); p.pos[2] = b.pos[2] + Math.cos(a) * 3.2 * (1 - e); p.pos[1] = b.t < 1.3 ? Math.abs(Math.sin(b.t * 9)) * 0.6 : 0; return; }
    p.pos[0] = b.pos[0] + Math.cos(b.heading) * o * (1 + 0.6 * k); p.pos[2] = b.pos[2] + Math.sin(b.heading) * o * (1 + 0.6 * k); p.pos[1] = b.act === "rise" ? 9 * (1 - clamp((b.t - all * 0.28) / 0.45) ** 2) : b.pos[1] + k * 0.9;
  });
}
export function step(s: GameState, shot: Shot, n: number, draw: Draw, events: GameEvent[] = []): void {
  const b = s.boss!, [act, , dur, parts, x] = shot; if (n < 0) { b.act = "rest"; b.t = 1 + n / 60; b.dur = 3; for (const p of b.parts!) { p.act = b.id === "word" ? "word" : p.id === "ball" ? "none" : "held"; p.t = 0; p.pos[1] = 0; } b.pos[1] = 0; if (b.id === "word") line(b); else { b.act = "drift"; b.x.mouth = 0; } draw(s, []); return; }
  b.act = act; b.t = n / 60; b.dur = dur; Object.assign(b.x, x); if (b.id === "word") { b.x.nose = x?.nose ?? (act === "rest" || act === "march" ? 1 : 0); if (act === "lift") b.pos[1] = 0.4 * clamp(b.t / dur); if (act === "stamp") { const k = clamp(b.t / dur); b.pos[1] = 0.4 * (1 - k) + 12 * k * (1 - k); } }
  else { const k = clamp(b.t / dur); b.x.mouth = act === "show" ? clamp((b.t - 1.7) * 6) * clamp((2.6 - b.t) * 6) : act === "fall" ? k : act === "gape" || act === "lying" || act === "stuck" ? 1 : 0; if (["dizzy", "carried", "flying", "jailed"].includes(act)) b.size = 0.3; else if (act === "slip") b.size = 0.3 + 0.7 * k; }
  for (const p of b.parts!) { const q = parts?.[p.id]; if (!q) continue; p.act = q[0]; p.t = q[1] + Math.max(0, b.t); p.dur = q[2]; if (q[3] !== undefined) { p.pos[0] = q[3]; p.pos[2] = q[4]!; p.pos[1] = q[6] ?? 0; } if (q[5] !== undefined) p.heading = q[5]; }
  if (b.id === "word") line(b); draw(s, events);
}
export const play = (s: GameState, shot: Shot, draw: Draw, before = 24, events: GameEvent[] = []) => { for (let n = -before; n <= Math.round(shot[1] * 60); n++) step(s, shot, n, draw, n === 0 ? events : []); };
