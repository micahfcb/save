/**
 * The food that lies there, and the cloud over a head that shows what is wanted. In the waves it belongs to the pot (state.idea), at the boss to Slurp (boss.parts): the same things
 * with the same numbers (sim/bosses/ramen/food.ts), so they are drawn here for both. One draw call.
 */
import { Euler, Matrix4, Mesh, Quaternion, type Texture, Vector3, type Vector4 } from "three";
import type { GameState, V3 } from "../../../contract.ts";
import { FOODS } from "../../../sim/bosses/ramen/food.ts";
import { POT } from "../../../worlds/noodlebar.ts";
import { shadeUnder } from "../../kit.ts";
import { Kiln } from "../songland/kiln.ts";
import { FOOD } from "./foods.ts";
import { lacquer, MADE } from "./lacquer.ts";

/** Bones: the five things, their four pictures, and the cloud: left end, middle, right end, two puffs. */
const PIC = 5, END_L = 9, MID = 10, END_R = 11, PUFF = 12, BONES = 14;
/** From picture to picture in the cloud, how large they are, and how high the cloud is over the rim of the bowl or the pot. */
const CARD = { step: 1.16, size: 0.78, boss: 4.75, pot: 3.9, grow: 1.35 };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 10); };

function build(low: boolean) {
  const on = new Kiln(), n = (k: number) => Math.max(5, Math.round(k * (low ? 0.55 : 1)));
  FOODS.forEach((id, i) => FOOD[id](on, { bone: i }, n));
  // The pictures are the same things, seen from the front.
  FOODS.slice(0, 4).forEach((id, i) => FOOD[id](on, { bone: PIC + i }, low ? () => 6 : (k) => Math.max(5, Math.round(k * 0.6))));
  const white = (bone: number) => ({ color: "#fffdf6", kind: MADE.white, bone });
  for (const s of [-1, 1]) for (const [x, y, r] of [[0.2, 0.42, 0.42], [0.42, -0.05, 0.46], [0.15, -0.45, 0.4]]) on.ball([s * x, y, 0], [r, r, 0.16], white(s < 0 ? END_L : END_R), n(14), n(8));
  on.ball([0, 0, 0], [0.5, 0.8, 0.15], white(MID), n(14), n(8), 5); on.ball([0, 0, 0], [0.24, 0.2, 0.12], white(PUFF), n(10), n(6)); on.ball([0, 0, 0], [0.13, 0.11, 0.08], white(PUFF + 1), n(8), n(5));
  return on.done();
}
export function createPantry(surface: Texture, lamps: Vector4[], low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, time: number, eye: Vector3, alpha: number): void; dispose(): void } {
  const bones = Array.from({ length: BONES }, () => new Matrix4().makeScale(0, 0, 0)), g = build(low), m = lacquer(surface, { name: "pantry", lamps, bones: BONES, uniforms: { uBone: { value: bones } }, tile: 1.4,
    // The cloud and its pictures shine a little, because it is night. What lies on the ground too, so that nobody overlooks it.
    lit: `if (kind == ${MADE.white}) out3 = mix(out3, vec3(1.02, .98, .9), .72); else out3 += col * (vHow.x > 4.5 ? .62 : .2);`, headF: "" }), mesh = new Mesh(g, m), at = new Vector3(), size = new Vector3(), q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), face = new Matrix4(), one = new Matrix4(), head: V3 = [0, 0, 0], shown = FOODS.map(() => 0), gone = [0, 0, 0, 0]; let open = 0, many = 1, last = 0;
  mesh.name = "pantry"; mesh.frustumCulled = false;
  const hide = (i: number) => bones[i].makeScale(0, 0, 0);
  return {
    mesh,
    frame(dt, state, time, eye) {
      const boss = state.boss?.id === "ramen" ? state.boss : null, idea = boss ? null : state.phase === "wave" ? state.idea : null, parts = (boss ?? idea)?.parts, soft = 1 - Math.exp(-dt * 12);
      FOODS.forEach((_, i) => {
        const p = parts?.[i], there = !!p && p.act !== "none"; shown[i] = there ? Math.min(1, shown[i] + dt * 7) : 0; if (!there || !p) { hide(i); return; }
        const k = clamp(p.t / Math.max(0.01, p.dur)), flies = p.act === "fly" || p.act === "spat" || p.act === "hop", land = p.act === "rest" ? Math.exp(-p.t * 6) * Math.cos(p.t * 18) : 0, idle = p.act === "rest" ? Math.sin(time * 3 + i * 1.7) : 0, back = p.act === "held" ? 0.62 : p.act === "fly" ? 1 - 0.25 * k : 1;
        // On the ground they look at the camera, so that everybody knows them. In the air they tumble.
        e.set(flies && p.act !== "hop" ? k * Math.PI * 4 : 0, Math.atan2(eye.x - p.pos[0], eye.z - p.pos[2]), 0.07 * idle + (p.act === "held" ? 0.25 * Math.sin(time * 14) : 0)); q.setFromEuler(e); const s = back * shown[i] * 1.06; size.set(s * (1 + 0.16 * land), s * (1 - 0.22 * land + 0.02 * idle), s * (1 + 0.16 * land));
        bones[i].compose(at.set(p.pos[0], p.pos[1] + 0.06 * Math.max(0, idle), p.pos[2]), q, size); shadeUnder(p.pos, 0.62, 0.9);
      });
      // The cloud.
      const x = (boss ?? idea)?.x, wants = boss ? (["order", "ask", "gulp", "yuck", "mix"].includes(boss.act) || (boss.act === "slosh" && x!.sour > 0) ? x!.want : 0) : idea && x!.act === 0 && x!.want >= 0 ? 1 << x!.want : 0;
      if (wants) { last = wants; many = 0; for (let i = 0; i < 4; i++) if ((wants >> i) & 1) many++; if (boss) { head[0] = boss.pos[0]; head[1] = CARD.boss; head[2] = boss.pos[2]; } else { head[0] = POT[0]; head[1] = CARD.pot; head[2] = POT[2]; } }
      open = clamp(open + (wants ? dt * 1.7 : -dt * 6)); if (open <= 0) { for (let i = PIC; i < BONES; i++) hide(i); gone.fill(0); return; }
      const pop = wants ? spring(open) : open, big = pop * CARD.grow, half = (many - 1) * CARD.step * 0.5; e.set(-Math.atan2(eye.y - head[1], Math.hypot(eye.x - head[0], eye.z - head[2])) * 0.7, Math.atan2(eye.x - head[0], eye.z - head[2]), 0.02 * Math.sin(time * 2.1)); q.setFromEuler(e);
      face.compose(at.set(head[0], head[1] + 0.07 * Math.sin(time * 2.4), head[2]), q, size.set(big, big, big));
      const put = (i: number, px: number, py: number, pz: number, sx = 1, sy = sx, sz = sx, tip = 0) => { one.makeRotationZ(tip); one.scale(size.set(sx, sy, sz)); one.setPosition(px, py, pz); bones[i].multiplyMatrices(face, one); };
      put(END_L, -half - 0.12, 0, 0); put(END_R, half + 0.12, 0, 0); put(MID, 0, 0, 0, half * 2 + 1.1, 1, 1); put(PUFF, 0.35, -1.06, 0); put(PUFF + 1, 0.16, -1.36, 0);
      let slot = 0; const got = boss ? x!.got : 0;
      for (let i = 0; i < 4; i++) {
        if (!((last >> i) & 1)) { hide(PIC + i); continue; }
        // What is in the bowl already shrinks and goes, and its place stays free.
        const px = slot++ * CARD.step - half; gone[i] += (((got >> i) & 1 ? 1 : 0) - gone[i]) * soft; const s = CARD.size * (1 - gone[i]) * (1 + 0.05 * Math.sin(time * 5 + slot)); put(PIC + i, px, -0.78 * s, 0.13, s, s, s * 0.45, 0.06 * Math.sin(time * 3 + slot));
      }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
