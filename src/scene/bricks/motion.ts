/** Curves for poses. All of them take 0 to 1 and are quiet outside of it. `tick` is Math.floor(time * 12): everybody in this game takes a new pose 12 times a second. */
export const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));
/** Begins and ends softly. */
export const soft = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Quickly there, too far, and back: for whatever pops out, lands or unfolds. */
export const spring = (x: number): number => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 12); };
/** Up and down again once: a jump, a blow, a nod. */
export const hop = (x: number): number => Math.sin(clamp(x) * Math.PI);
/** 1 while the eyes are shut. `who` keeps two figures from blinking together. */
export const blink = (tick: number, who = 0): number => ((tick + who * 17) % 41 < 2 ? 1 : 0);
/** Two legs. `way`: metres walked so far, divided by the size. `go`: 0 stands, 1 walks. ahead: how far this foot is before the hips, up: how high, bend: its toes, -1 to 1. */
export function legs(way: number, go: number, step = 0.46, lift = 0.36): { ahead: number; up: number; bend: number }[] {
  return [0, Math.PI].map((side) => { const a = way * 2.3 + side, high = Math.max(0, Math.sin(a)); return { ahead: Math.cos(a) * step * go, up: high * lift * go, bend: -high * go }; });
}
