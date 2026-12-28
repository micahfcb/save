/**
 * The Black Hole of the Star Room: a round ball of dark glass with a hot bright edge, a huge mouth in which light turns, three belts of light, a bib, a fork and a spoon. He floats, and paddles with star slippers.
 * Two draw calls, one more while he spits. Shapes: blackhole/shape.ts. Shaders: blackhole/night.ts. What he does and what x means: src/sim/bosses/blackhole.ts. The planets belong to the world (worlds/space/planets.ts).
 */
import { BufferAttribute, BufferGeometry, Euler, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { crumbs, night, whirl, type NightUniforms } from "./blackhole/night.ts";
import { bonesOf, CALM, createRig, MID, type Pose, R } from "./blackhole/rig.ts";
import { starTrail } from "./blackhole/trail.ts";
import { bodyShape } from "./blackhole/shape.ts";

const STEP = 1 / 60, TALL = 3.3, JAIL = { in: 1.78, side: -1.05, up: 0.8, size: 0.6 }, sin = Math.sin;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["gulp", "spit", "burp", "pop", "enter"]);
bossSize.blackhole = { shade: 1.55, high: 3.35, wide: 1.1 };
/** The entrance: he comes out of a dot, and three planets fly into his mouth. */
/** One step back in his fight: the planets beside a hero who stands right before him stay in the picture. */
export const view: BossView = {
  wide: 1.8,
  slim: { back: 3.2, lean: .26 },
  // The three or four pickups lie on a half-circle. Look over the
  // player's shoulder and keep this heading for the whole arc. Using
  // the short demonstration would spoil the close-up of the burp.
  sheet(b, _hero, upright) {
    if (b.act !== "woozy" || b.dur < 2 || b.x.belts < 2) return null;
    const middle = b.x.firstStar + (b.stage === 1 ? .92 : -1.19);
    const turn = middle + Math.PI;
    return { turn, back: upright ? 13.5 : 8.7, climb: .69,
      at: [b.pos[0]+2.14*sin(middle),b.pos[2]-2.14*Math.cos(middle)], lean: upright ? .39 : .57, most: 4.5 };
  },
  stage: { at: [0, 2.35, -1.4], headings: [0, 0.35, -0.35, 0.7, -0.7], keep: [[0, 0, -3], [0, 0, -2], [0, 0, 0]], climb: 0.02, fit: [10.4, 7.4], go: 1.1, back: 1.2, until: 6.2, near: 2 } };
export const blackholeStats = { calls: 0, triangles: 0 };

export function createBlackhole(): ScenePart {
  let trail: ReturnType<typeof starTrail> | undefined;
  const all = new Group(), root = new Group(); root.name = "blackhole"; root.matrixAutoUpdate = false; all.add(root); let body: Mesh | null = null, disc: Mesh | null = null, bits: Mesh | null = null, jail: WorldSpec["jail"];
  const own: NightUniforms = { uBone: { value: bonesOf() }, uMouth: { value: new Vector4() }, uFat: { value: new Vector4() }, uGaze: { value: new Vector4() }, uEye: { value: new Vector4() }, uBelt: { value: new Vector3(1, 1, 1) }, uSpin: { value: 0 } }, flat = { uWhirl: { value: new Vector4(0, 0, 0, 7.5) } }, spat = { uFrom: { value: new Vector4() }, uTo: { value: new Vector4() } };
  const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], build = createRig(own);
  let act = "", x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, last = 0, yaw = 0, liftedYaw = 0, spun = 0, speed = 0, step = 0, fed = 0, bump = 9, belly = 0;
  const line: V3 = [0, 0, 0]; let lineHot = 0;

  function want(b: Boss, t: number): Pose {
    const k = clamp(b.t / Math.max(0.01, b.dur)), a = b.act, chew = sin(t * 9);
    switch (a) {
      case "enter": return { ...CALM, up: 1.3, pupil: 0.3, brow: 0.12, open: 0.2, wide: 0.3, armUp: 0.9, armOut: 1, float: 0.5 * (1 - k), paddle: 1 };
      // He cannot wait: mouth wide open, tongue out, both hands reach for the food, the feet paddle.
      case "feast": case "hungry": { const near = b.act === "feast" ? 1 : clamp((b.x.pull ?? 0) * 1.4), eager = 0.04 * chew; return { ...CALM, wide: 0.60 + eager, open: 0.42 + 0.05 * sin(t * 5.2), mouth: -0.16, smile: 0.12, tongue: 0.55, up: 0.9, pupil: 0.52, gy: 0.05, brow: 0.06, browTurn: -0.12, armUp: 0.12 + 0.14 * sin(t * 6), armOut: 0.85, armFore: 0.75, float: 0.2 + 0.06 * sin(t * 2.6), nod: 0.10, roll: 0.05 * sin(t * 3), paddle: 0.6 + 0.4 * near }; }
      case "breathe": { const g = soft(k * 1.2); return { ...CALM, wide: 0.42 + 0.24 * g, open: 0.36 + 0.26 * g, mouth: -0.14, smile: 0, puff: 0, fat: 0.10 * g, up: 0.42, tilt: 0.45, pupil: 0.38, brow: -0.10, browTurn: 0.5, armUp: 0.5 + 0.45 * g, armOut: 1, armFore: 0.1, nod: -0.22 * g, tall: 1 + 0.07 * g, float: 0.35 * g, roll: 0.025 * sin(t * 44) * g, paddle: 0 }; }
      case "gulp": return { ...CALM, open: 0.04, wide: 0.5, puff: 0.9 * (1 - k), smile: 0.1, up: 0.2, low: 0.4, nod: 0.24 * (1 - k), tall: 0.86 + 0.14 * k, armUp: 0, armFore: 0.9 };
      // Cheeks full of crumbs: a tiny mouth and crossed eyes.
      case "aim": return { ...CALM, wide: 0.17, open: 0.11, smile: 0, puff: 0.7 + 0.5 * k + 0.05 * chew, up: 0.40, tilt: 0.5, pupil: 0.36, brow: -0.1, browTurn: 0.5, armUp: 0.1, armOut: 0.9, armFore: 0.2, nod: -0.20 * soft(k * 1.3), roll: 0.02 * sin(t * 38) * k, float: 0.12 };
      case "spit": return { ...CALM, wide: 0.26, open: 0.27, smile: 0, puff: 0.2 * (1 - k), up: 0.15, low: 0.35, nod: 0.26 * (1 - k * 0.6), tall: 1.05, armUp: 0.2, armOut: 1, armFore: -0.4, hot: b.x.hot ? 0.8 : 0 };
      // It burns! Wide eyes, red all over, he fans his mouth with both hands.
      case "hot": return { ...CALM, wide: 0.42, open: 0.26 + 0.04 * sin(t * 21), smile: -0.10, tongue: 1, hot: 0.65 + 0.35 * soft(k * 2), up: 1.5, low: 1.5, pupil: 0.24, brow: 0.22, browTurn: -0.45, armUp: 0.45 + 0.2 * sin(t * 26), armOut: 0.55, armFore: 0.9, nod: -0.08, roll: 0.05 * sin(t * 30), float: 0.25 + 0.12 * Math.abs(sin(t * 10)), paddle: 1.6 };
      // He pats his belly and closes his eyes.
      case "rest": return { ...CALM, open: 0.03, wide: 0.44, smile: 0.2, up: -0.12, low: 0.9, brow: 0.05, browTurn: -0.2, armUp: -0.42 + 0.10 * sin(t * 12), armOut: 0.25, armFore: 1, float: 0.05, puff: 0.15 + 0.1 * chew, paddle: 0 };
      case "full": return { ...CALM, open: 0.035, wide: 0.24, smile: -0.12, puff: 1.1, fat: 0.42, up: 1.5, low: 1.5, pupil: 0.24, eye: 1.16, brow: 0.24, browTurn: -0.5, armUp: -0.3, armOut: 1.1, armFore: 0.1, roll: 0.05 * sin(t * 42), tall: 0.96 + 0.05 * sin(t * 36), float: 0, paddle: 0 };
      case "burp": { const o = 1 - soft((k - 0.65) / 0.35); return { ...CALM, wide: 0.34 + 0.24 * o, open: 0.14 + 0.44 * o + 0.03 * sin(t * 47), smile: 0, tongue: o, up: 0.05, low: 0.2, brow: 0.05, browTurn: 0.4, fat: 0.25 * (1 - k), nod: -0.30 * o, roll: 0.04 * sin(t * 40), armUp: 0.6, armOut: 1.1, armFore: -0.3, tall: 1.08, float: 0.15 }; }
      // KICK ME: green-eyed and soft, he holds his belly and sways.
      case "woozy": case "dizzy": { const w = sin(t * 2.7); return { ...CALM, wide: 0.40, open: 0.13 + 0.03 * sin(t * 4), smile: -0.10, tongue: 0.9, up: 1.5, low: 1.5, pupil: 0.5, brow: 0.14, browTurn: -0.45, fat: 0.10 + 0.04 * sin(t * 5), armUp: -0.45, armOut: 0.55, armFore: 0.8, nod: 0.06 + 0.05 * sin(t * 5.4), roll: 0.20 * w, tall: 0.95, float: 0, paddle: 0 }; }
      case "carried": case "flying": return { ...CALM, wide: 0.42, open: 0.24, smile: -0.08, tongue: 1, up: 1.5, low: 1.5, brow: 0.2, browTurn: -0.5, armUp: 0.9, armOut: 1, armFore: 0.2 * sin(t * 14), roll: 0, float: 0, paddle: 1.8 };
      case "pop": return { ...CALM, wide: 0.36, open: 0.32 * (1 - k * 0.6), smile: -0.08, up: 1.5, low: 1.5, pupil: 0.22, eye: 1.12, brow: 0.24, browTurn: -0.4, armUp: 0.8, armOut: 1.1, float: 0.6 * sin(clamp(k * 1.6) * Math.PI), tall: 1 + 0.12 * sin(k * 18) * (1 - k), paddle: 1.5 };
      case "wake": return { ...CALM, up: 0.35, tilt: 0.5, browTurn: 0.5, brow: -0.08, pupil: 0.4, smile: -0.06, open: 0.05, wide: 0.4, roll: 0.16 * sin(t * 30) * (1 - k), armUp: 0.1 };
      // In jail he sulks and presses his hands to the bars.
      case "jailed": return { ...CALM, open: 0.03, wide: 0.30, smile: -0.12, up: 0.62, tilt: -0.35, pupil: 0.44, gx: 0.7 * sin(t * 1.1), browTurn: -0.45, brow: 0.04, puff: 0.25, armUp: 0.05, armOut: 0.62, armFore: 1, float: 0, paddle: 0, tall: 1 + 0.015 * sin(t * 2.2) };
      case "slip": return { ...CALM, smile: 0.2, up: 0.5, tilt: 0.3, browTurn: 0.3, gx: 0.6, armUp: 0.3, armFore: 0.6, paddle: 1 };
      default: { const blink = (t * 0.31) % 1 > 0.96; return { ...CALM, up: blink ? -0.1 : 0.8 }; }
    }
  }

  return {
    root: all,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; const low = tier === "low";
      trail = starTrail(); all.add(trail.mesh);
      body = new Mesh(bodyShape(low ? 0.88 : 1.7), night(own)); const ring = new BufferGeometry(), at: number[] = [], index: number[] = [], n = low ? 28 : 48; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; at.push(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, Math.cos(a), 0, Math.sin(a)); if (i < n) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } ring.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); ring.setIndex(index);
      disc = new Mesh(ring, whirl(flat)); (disc.material as ReturnType<typeof whirl>).side = 2; const one = new InstancedBufferGeometry(), card = new PlaneGeometry(2, 2), many = low ? 26 : 44, r = new Float32Array(many * 4); for (let i = 0; i < r.length; i++) r[i] = (Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1 * 0.5 + 0.5; one.setIndex(card.index); one.setAttribute("position", card.getAttribute("position")); one.setAttribute("aOne", new InstancedBufferAttribute(r, 4)); one.instanceCount = many;
      bits = new Mesh(one, crumbs(spat)); disc.renderOrder = 0.4; bits.renderOrder = 3; for (const m of [body, disc, bits]) m.frustumCulled = false; root.add(body); all.add(disc, bits); blackholeStats.calls = 2; blackholeStats.triangles = body.geometry.index!.count / 3;
    },
    frame(dt, state, _events, alpha, time) {
      if (trail) {
        const current = state.boss;
        trail.mesh.visible = state.phase === "boss" && current?.id === "blackhole" && current.act === "woozy" && current.x.belts > 1;
        if (trail.mesh.visible && current) trail.update(current, time);
      }
      const b = state.boss, on = !!b && b.id === "blackhole"; root.visible = on; if (!body || !disc || !bits) return; if (!b || !on) { act = ""; disc.visible = bits.visible = false; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; fed = b.x.fed ?? 0; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; }
      // Every planet that goes in lets him wobble, and stays in his belly.
      bump += dt; if ((b.x.fed ?? 0) > fed || (b.act === "hot" && fresh)) bump = 0; fed = b.x.fed ?? 0; belly += (fed * 0.085 - belly) * Math.min(1, dt * 6);
      speed += (Math.hypot(dx, dz) / STEP - speed) * Math.min(1, dt * 8); step += dt * (2.4 + speed * 2.4); const goal = want(b, time), soon = first || (fresh && SNAP.has(b.act)) ? 0.8 : 1 - Math.exp(-11 * dt);
      if (b.x.px !== undefined && !["woozy", "dizzy", "jailed", "carried", "flying", "rest"].includes(b.act)) goal.gx = clamp(sin(Math.atan2(b.x.px - x, b.x.pz - z) - yaw) * 1.6, -1, 1);
      for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * soon; const aim = Math.PI - b.heading; yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-12 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; act = b.act; const swoons = ["dizzy", "carried", "flying", "woozy"].includes(act); build(now, { dizzy: swoons, calm: swoons || act === "jailed", bump, belly, belts: b.x.belts ?? 3, burst: act === "pop" ? b.t / 0.7 : 0, step, cape: 0 }, time);
      const caught = b.act === "jailed" || b.act === "slip", k = clamp(b.t / Math.max(0.01, b.dur)), born = b.act === "enter" ? soft(k * 1.25) * (1 + 0.22 * sin(clamp((k - 0.5) / 0.5) * Math.PI)) : 1, size = Math.max(0.02, (caught ? JAIL.size : b.size) * born), holder = b.act === "carried" ? holderOf(-1) : null, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, R * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + (b.act === "enter" ? 2.2 * (1 - soft(k * 1.4)) : 0), pz, yaw + (b.act === "enter" ? (1 - soft(k * 1.2)) * 14 : 0), 0, 0, size, size, size);
      const r = rows; root.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); root.matrixWorldNeedsUpdate = true; root.updateMatrixWorld(true);
      // The whirl on the floor, and the light in his throat.
      const pull = b.act === "enter" ? 1 - Math.abs(k * 2 - 1) * 0.6 : b.x.pull ?? 0, fast = 1 + pull * 2.4 + (b.act === "breathe" ? 2.5 : 0); own.uSpin.value += dt * (0.9 + fast * 0.8); const w = flat.uWhirl.value; disc.visible = pull > 0.02 && !caught; w.x = pull * 0.8; w.y += dt * fast; w.z += ((b.act === "breathe" ? 1 : 0) - w.z) * Math.min(1, dt * 5); w.w = 6.4 + 1.6 * pull; disc.position.set(px, 0, pz);
      // Crumbs, fire and smoke.
      const spits = b.act === "spit"; if (b.act === "aim" || b.act === "hot") { lineHot = b.act === "hot" ? 1 : 0; const d = state.warnings.find((o) => o.id === b.x.m0); if (d?.shape.kind === "line") { line[0] = d.shape.to[0]; line[1] = 0.5; line[2] = d.shape.to[2]; } } bits.visible = spits || b.act === "hot";
      if (spits) { const h = yaw; spat.uFrom.value.set(px + sin(h) * 1.3 * size, MID * size, pz + Math.cos(h) * 1.3 * size, clamp(b.t / Math.max(0.01, b.dur) * 1.0)); spat.uTo.value.set(line[0], line[1], line[2], lineHot); }
      else if (b.act === "hot") { spat.uFrom.value.set(px, (MID + 0.45) * size, pz, 1); spat.uTo.value.set(Math.cos(yaw) * 1.25 * size, 0, -sin(yaw) * 1.25 * size, 2); }
    },
    clear() {
      if (trail) { all.remove(trail.mesh); trail.mesh.geometry.dispose(); trail.mesh.material.dispose(); trail = undefined; }
      for (const o of [body, disc, bits]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); for (const o of [disc, bits]) if (o) all.remove(o); body = disc = bits = null; act = ""; },
  };
}
