/** The two little alarm clocks of the waves (sim/levels/clockwork.ts): small violet cousins of the boss. Ready they hop and look about, pulled they ring, and then they sleep until they are wound up again. One draw call each, only while they are there. */
import { Group, Mesh } from "three";
import type { GameState } from "../../../contract.ts";
import { clay, COAT, uniformsOf } from "../../bosses/clock/paint.ts";
import { CALM, createRig, type Pose } from "../../bosses/clock/rig.ts";
import { bodyShape } from "../../bosses/clock/shape.ts";
import { shadeUnder } from "../../kit.ts";

const SIZE = 0.44, sin = Math.sin;
function want(act: string, t: number, dur: number, time: number, one: number): Pose {
  const beat = time * 5 + one * 2;
  if (act === "ring") return { ...CALM, upL: 1.4, upR: 1.4, eye: 1.2, pupil: 0.3, mood: 1, bell: 1, wide: 0.3, open: 0.2, tache: 0.35, armUp: 1, armOut: 0.9, lift: 0.35 * Math.abs(sin(t * 14)), roll: 0.08 * sin(t * 31) };
  if (act === "wind") { const near = t > dur - 0.8 ? 1 : 0; return { ...CALM, upL: near ? 0.4 : -0.22, upR: near ? 0.4 : -0.22, low: near ? 1.2 : 0.24, mood: 0, bubble: near ? 0 : 0.7 + 0.35 * sin(time * 2.4 + one), armUp: -0.8, armOut: 0.35, nod: 0.1, tache: -0.15 }; }
  return { ...CALM, upL: (time * 0.37 + one * 0.4) % 1 > 0.95 ? -0.1 : 1, upR: (time * 0.37 + one * 0.4) % 1 > 0.95 ? -0.1 : 1, pupil: 0.46, mood: 0.5, tache: 0.12, wide: 0.24, open: 0.12, armUp: 0.35 + 0.25 * sin(beat), armOut: 0.9, lift: 0.16 * Math.max(0, sin(beat)), roll: 0.05 * sin(beat * 0.5), key: 0.1 };
}
export function createAlarms(low: boolean): { root: Group; frame(dt: number, s: GameState, time: number): void; dispose(): void } {
  const root = new Group(), shape = bodyShape(low ? 0.36 : 0.9, "small"); root.name = "alarm clocks";
  const all = [0, 1].map(() => { const own = uniformsOf(COAT.small), mesh = new Mesh(shape, clay(own)); mesh.scale.setScalar(SIZE); mesh.frustumCulled = false; root.add(mesh); return { mesh, build: createRig(own), now: { ...CALM }, how: { dizzy: false, wheel: 0, tuck: 0, keyTurn: 0, lying: null, step: 0, cape: 0, feet: true } }; });
  let warm = 3;
  return {
    root,
    frame(dt, s, time) {
      if (warm > 0) warm--; const parts = s.idea?.parts;
      all.forEach((it, i) => {
        const p = parts?.[i]; it.mesh.visible = !!p || warm > 0; if (!p) return; const hero = s.units.find((u) => u.id === s.active), goal = want(p.act, p.t, p.dur, time, i), soon = 1 - Math.exp(-12 * dt);
        for (const n of Object.keys(goal) as (keyof Pose)[]) it.now[n] += (goal[n] - it.now[n]) * soon; it.now.lift = goal.lift; it.how.keyTurn += dt * (p.act === "wind" ? -4 : p.act === "ring" ? 14 : 0.6);
        // It looks at the hero, but its key stays in sight from the side.
        const a = hero ? Math.atan2(hero.pos[0] - p.pos[0], hero.pos[2] - p.pos[2]) : 0; it.mesh.rotation.y = a * 0.35 + (i ? -0.75 : 0.75); it.mesh.position.set(p.pos[0], 0, p.pos[2]); it.now.gx = Math.max(-1, Math.min(1, sin(a - it.mesh.rotation.y) * 1.3)); it.build(it.now, it.how, time + i * 1.7); shadeUnder(p.pos, 0.6);
      });
    },
    dispose() { shape.dispose(); for (const it of all) it.mesh.material.dispose(); },
  };
}
