/** How the Swing King is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Group, Matrix4, Mesh, type Object3D } from "three";
import type { Boss, GameState, LevelSetup, V3 } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { maple,conker } from "../../worlds/playground/maple.ts";
import { CREAM, SKY, TWINE, YELLOW, tireOf } from "../../worlds/playground/things.ts";
import { FRAY, GLOW, PAINT, ROPE, RUBBER, yardStuff } from "../../worlds/playground/yard.ts";
import { TIRE } from "../../worlds/playground/moving.ts";
import { Forge, spot } from "../../worlds/racetrack/forge.ts";
import { createSwinger } from "../swinger.ts";

const cast = (build: (f: Forge) => void): Object3D => { const f = new Forge(); build(f); f.place(); return new Mesh(f.done(), yardStuff({ far: true })); };
const rope = { c: TWINE, k: ROPE, m: 0.09 };
/** A tire on a rope, as in the arena, and the knot on top of it. */
function swing(f: Forge, long = 3): void {
  f.place(new Matrix4().makeRotationY(0.5)); tireOf(f, [0, 0, 0], 0.98, 0.56, false, YELLOW); f.place(); for (let k = 0; k < 4; k++) f.tube(Array.from({ length: 10 }, (_, q): V3 => { const a = (q / 10) * Math.PI * 2; return [(k - 1.5) * 0.17, 0.76 + Math.cos(a) * 0.3, Math.sin(a) * 0.4]; }), 0.09, 6, rope, true);
  for(const side of [-1,1]){
    maple(f,spot(.08+side*.19,.99,.3,.27,[.77,.73,1],.16,-side*.94),side>0?"#da4117":"#e6a12d");
  }
  conker(f,spot(.06,.84,.442,0,.158,.32));
  f.place().egg([0, 1.2, 0], [0.2, 0.24, 0.2], rope, 10, 7).tube([[0, 1.2, 0], [0, 1.2 + long / 2, 0], [0, 1.2 + long, 0]], 0.13, 8, rope).tube([[0.1, 1.12, 0.12], [0.3, 0.98, 0.3], [0.34, 0.62, 0.36]], (k) => 0.07 + 0.04 * k * k, 6, { c: TWINE, k: FRAY, m: 0.2 });
}
/** He in his tire, seen from the side, as he flies. Without the act "swoosh" he would not hold the rope. */
async function rider(act: string, t: number, more: Partial<Boss> = {}, x: Record<string, number> = {}): Promise<Object3D> {
  const part = createSwinger(), setup = { world: "playground", round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup; await part.prepare(setup, WORLDS.playground!, "high");
  const b: Boss = { id: "swinger", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI / 2, stage: 1, act, t: 0, dur: 1.25, size: 1, solid: 0, x: { hook: 0, e: -Math.PI / 2, wide: 4.8, up: 0, need: 2, lit: 0, pushed: 1, lost: 0, turn: 1, ...x }, parts: [], ...more }; for (let i = 0; i < 50; i++) { b.t = Math.min(t, i / 60); part.frame(1 / 60, { boss: b, time: i / 60, units: [] } as unknown as GameState, [], 1, i / 60); }
  // His tire and the rope up to the edge of the picture. The arena draws them, not he.
  const g = new Group(), tire = cast((f) => swing(f, 5)); tire.scale.setScalar(TIRE.r / 0.98); tire.position.set(0, -TIRE.below, 0); g.add(part.root as Object3D, tire); return g;
}
const eye = { from: [0.9, 2.5, 9.4] as V3, to: [0, 1.95, 0.3] as V3, fov: 22.5 }, x = { hook: 0, e: Math.PI / 2, wide: 0, up: 0, need: 2, lit: 1, pushed: 0, lost: 0, turn: 1 };
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "hang", t: 1.2, dur: 2, x }, 2: { ...eye, act: "look", t: 1.2, dur: 2, stage: 2, x: { ...x, lost: 1 } }, 3: { ...eye, act: "hang", t: 1.35, dur: 2, stage: 3, x: { ...x, lost: 2, pushed: 1 } },
    dizzy: { from: [0.6, 2.4, 9.4], to: [0, 1.3, 0.3], fov: 21, act: "dizzy", t: 1.3, dur: 7, stage: 3, x: { ...x, lost: 3 } },
  },
  hero: { mid: 0.71, high: 1.11, turn: 0.35 }, turned: { mid: 0.71, high: 1.11, turn: 0.35 },
  things: {
    "swing-king": { make: () => rider("swoosh", 0.3), from: [1.7, 2.2, 14], to: [0.1, 1.01, 0], fov: 21.7 },
    "swing-tire": { make: () => cast((f) => swing(f, 1.6)), from: [0, 1.6, 14], to: [0, 0.95, 0], fov: 16.5 },
    "swing-place": { make: () => cast((f) => { f.lathe([[1.42, 0], [1.42, 0.12], [1.14, 0.12], [1.12, 0.06], [0, 0.06]], 40, (k) => (k < 3 ? { c: "#ffc93c", k: PAINT } : { c: "#2a5268", k: RUBBER })); f.tube(Array.from({length:48},(_,k):V3=>[Math.cos(Math.PI*k/24)*1.45,.12,Math.sin(Math.PI*k/24)*1.45]),.082,6,rope,true);
    for (const q of [1, -1]) { f.place(new Matrix4().makeTranslation(q * 0.4, 0.08, 0).multiply(new Matrix4().makeRotationX(-Math.PI / 2))); f.press(Array.from({ length: 28 }, (_, k): [number, number] => { const a = (k / 28) * Math.PI * 2, y = Math.cos(a), wide = y > 0 ? 0.27 : 0.2 + 0.05 * y * y; return [Math.sin(a) * wide * (1 - 0.28 * Math.exp(-((y + 0.12) ** 2) * 14)) - q * 0.05 * y, y * 0.68]; }), 0.05, { c: CREAM, k: GLOW }); } }), from: [0, 9, 7], to: [0, 0, 0], fov: 15 },
    "swinger-power": { make: () => cast((f) => {
      // The tire on its rope, and the round track behind it.
      const track = (r: number, w: number, y: number, c: string) => { const a0 = 0.5, a1 = 5.3, rows = [r - w, r + w].map((q) => Array.from({ length: 40 }, (_, i): V3 => { const a = a0 + ((a1 - a0) * i) / 39; return [Math.cos(a) * q, y, Math.sin(a) * q]; })); f.net(rows, { c, k: PAINT }).net(rows, { c, k: PAINT }, false, true); };
      f.place(spot(0, 0, 0, 0, 1, 0.75)); track(1.55, 0.42, 0, "#17323f"); track(1.55, 0.3, 0.05, SKY); track(1.55, 0.1, 0.1, CREAM); track(1.55,.054,.14,YELLOW); f.place(spot(0.85, -0.55, 1.35, -0.3, 0.86, 0, 0.28)); f.tube([[0, 0.9, 0], [0, 2.2, 0], [0, 3.6, 0]], 0.14, 8, rope); f.place(spot(0.85, -0.55, 1.35, 0.3, 0.86, 0.3, 0.2)); tireOf(f, [0, 0, 0], 1, 0.6, false, YELLOW); f.egg([0, 0.95, 0], [0.34, 0.3, 0.42], rope, 12, 8);
      maple(f,spot(.89,.56,1.84,0,1.07,0,-.56),"#d74b1c");
      conker(f,spot(.81,.32,1.89,0,.18,.2));
    }), from: [0, 0.3, 14], to: [0, 0.35, 0], fov: 17 },
  },
};
