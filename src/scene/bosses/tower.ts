/**
 * The Block Boss: a head with a roof on a tower of painted blocks. One draw call. Acts and `x`: sim/bosses/tower.ts. His figure is in tower/model.ts, his face in tower/face.ts.
 * The rules only know where the blocks belong. Here they drop, wiggle, fly out and jump back. All of it hangs on `boss.t`, so nothing has to be remembered but which paint a block has.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { BLOCK } from "../../sim/bosses/tower.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { wood } from "../worlds/blocks/wood.ts";
import { FACE, faceUniforms, show } from "./tower/face.ts";
import { draw, J, JOINTS } from "./tower/model.ts";
import { bend, calm, toward, want } from "./tower/poses.ts";

const HELD = 1 / 12, STEP = 1 / 60, { sin, cos, max, min, exp, PI } = Math, clamp = (x: number) => max(0, min(1, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Falls and bounces twice: 0 above, 1 down. */
const drop = (k: number) => { const x = clamp(k); return x < 0.5 ? 4 * x * x : x < 0.8 ? 1 - 0.18 * (1 - ((x - 0.65) / 0.15) ** 2) : 1 - 0.05 * (1 - ((x - 0.9) / 0.1) ** 2); };
/** In jail: how far behind the door, beside its middle, how high, how large. Only his head is left, on his feet. */
const JAIL = { in: 1.6, side: -1.05, up: 0.42, size: 0.8 };
const TALL = 2.05, SNAP = new Set(["hurt", "sink", "slam", "carried", "flying", "bare"]), WHOLE = new Set(["carried", "flying", "jailed"]);
bossSize.tower = { shade: 1.15, high: 2.5, wide: 1.05 };
/** The show: the blocks fall down one on the other, the partner on his right kicks the loose one out, and he pulls it back. */
export const view: BossView = { tall: true, wide: 1.6, slim: { back: 3, lean: 0.42 }, stage: { at: [1.2, 2.2, -6.4], headings: [0.42, 0.2, 0.62, -0.1], keep: [[0, 0, -7], [0, 3.4, -7], [3.6, 0, -7]], climb: 0.05, fit: [11, 6.6], go: 1.2, back: 1.1, until: 5.6 } };

/** The pages for pictures show a boss without parts: then he has three blocks, and the one in the middle is loose on his left. */
const whole = (b: Boss): Boss => (b.parts?.length ? b : { ...b, x: { yaw: b.heading, left: 3, next: 3, from: 1, fall: b.heading, hop: 0.45, demo: 0, ...b.x }, parts: [0, 1, 2].map((i) => ({ id: "block", pos: b.pos, heading: b.heading + (i === 1 ? PI / 2 : 0), act: i >= (b.x.left ?? 3) ? "away" : i === 1 ? "loose" : "in", t: 0, dur: 0 })) });

export function createTower(): ScenePart {
  const root = new Group(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], now = calm(), own = faceUniforms(), bones = Array.from({ length: JOINTS }, () => new Matrix4()), a = new Matrix4(), c = new Matrix4(), tilt = new Matrix4(), head = new Matrix4(), foot = new Matrix4(), v = new Vector3(), one = new Vector3(), low: number[] = [0, 0, 0]; root.name = "tower";
  /** Which paint the block of this part has. The rules always take the top one away, so the paints change places when a lower one flies out. */
  const paint = [0, 1, 2];
  let body: Mesh | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, way = 0, last = 0, feel = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
  /** Writes block i in its paint or its coat, and hides the other coats. */
  const set = (i: number, coat: string, at: Matrix4 | null) => { const slot = coat === "loose" ? J.loose : coat === "glued" || coat === "boing" ? J.glued : J.block, color = slot === J.block ? paint[i] : i; for (const s of [J.loose, J.glued]) if (s !== slot) bones[s + i].makeScale(0, 0, 0); if (slot !== J.block) bones[J.block + paint[i]].makeScale(0, 0, 0); if (at) bones[slot + color].copy(at); else { bones[slot + color].makeScale(0, 0, 0); } };
  /** Turns everything around the edge of his foot on the side of `h`: he falls that way. */
  const fall = (h: number, by: number) => { const ux = sin(h), uz = -cos(h), px = ux * BLOCK.half, pz = uz * BLOCK.half; tilt.makeTranslation(px, 0, pz).multiply(c.makeRotationAxis(v.set(uz, 0, -ux), by)).multiply(c.makeTranslation(-px, 0, -pz)); };
  function tower(b: Boss, time: number, first: boolean): void {
    const parts = b.parts!, k = clamp(b.t / max(0.01, b.dur)), left = b.x.left; let headY = left * BLOCK.high, up = 0, squash = 1; tilt.identity();
    for (let i = 0; i < 3; i++) low[i] = i * BLOCK.high;
    if (b.act === "enter") { for (let i = 0; i < left; i++) low[i] += 9 * (1 - drop((b.t - 0.1 - i * 0.25) / 0.5)); headY += 9 * (1 - drop((b.t - 0.1 - left * 0.25) / 0.5)); }
    if (b.act === "hop") { const q = (b.t % b.x.hop) / b.x.hop, air = clamp((q - 0.25) / 0.6); up = 0.62 * 4 * air * (1 - air); squash = q < 0.25 ? 1 - 0.09 * sin(q / 0.25 * PI) : q > 0.85 ? 1 - 0.12 * sin((q - 0.85) / 0.15 * PI) : 1.03; fall(b.heading, 0.07 * sin(air * PI)); }
    if (b.act === "tip") fall(b.x.fall + PI, 0.16 * soft(b.t / 0.5) + 0.018 * sin(time * 40) * k);
    if (b.act === "slam") fall(b.x.fall, k < 0.25 ? -0.16 * (1 - k * 4) : 1.571 * ((k - 0.25) / 0.75) ** 2);
    if (b.act === "lie") fall(b.x.fall, 1.571 - 0.09 * Math.abs(sin(b.t * 12)) * exp(-b.t * 7));
    if (b.act === "up") fall(b.x.fall, 1.571 * (1 - soft(k)) - 0.10 * sin(clamp((k - 0.7) / 0.3) * PI));
    // Blocks above the one that has gone wait a moment in the air. Then they come down.
    if (b.act === "sink") { const above = BLOCK.high * (1 - drop((b.t - 0.12) / 0.5)); for (let i = b.x.from; i < left; i++) low[i] += above; headY += above; }
    if (b.act === "mend") { const from = b.x.demo ? left : 0, many = b.x.next; headY = 0; for (let i = 0; i < many; i++) headY += BLOCK.high * soft((b.t - 0.25 - i * 0.22) / 0.22); if (b.x.demo) headY = max(headY, from * BLOCK.high); headY += 0.4 * sin(clamp(b.t / 1.1) * PI); }
    const sway = b.act === "stand" ? 0.035 * sin(time * 3.4) : b.act === "still" ? 0.015 * sin(time * 2) : 0;
    parts.forEach((p, i) => {
      const loose = p.act === "loose", glued = p.act === "glued" || p.act === "boing", turned = PI - (loose || glued ? p.heading : b.x.yaw);
      if (p.act === "out") {
        // It turns over while it flies, lands, and is gone at the end.
        const q = p.t / p.dur, gone = 1 - soft((q - 0.86) / 0.14); a.makeRotationAxis(v.set(cos(p.heading), 0, sin(p.heading)), -q * 7.5).multiply(c.makeRotationY(PI - p.heading)).scale(one.setScalar(max(1e-3, gone))).setPosition(p.pos[0] - x, p.pos[1], p.pos[2] - z); set(i, "loose", a); return;
      }
      if (p.act === "away") {
        if (b.act === "mend" && i < b.x.next) { const q = soft((b.t - 0.1 - i * 0.22) / 0.42), far = 5 * (1 - q), h = i * 2.2 + 0.7; if (q > 0) { a.makeRotationY(turned + (1 - q) * 6).setPosition(sin(h) * far, (i + 0.5) * BLOCK.high * q + 2.6 * sin(q * PI), cos(h) * far); set(i, "in", a); return; } }
        set(i, "in", null); return;
      }
      // It wiggles out and in, and looks as if it could fall any moment.
      const stands = b.act !== "enter" && b.act !== "mend", out = !stands ? 0 : loose ? BLOCK.out + 0.07 * sin(time * 9) : glued ? BLOCK.out - 0.06 + (p.act === "boing" ? 0.34 * exp(-p.t * 7) * -cos(p.t * 40) : 0) : 0, shake = loose && stands ? 0.05 * sin(time * 13) : 0;
      const wave = sway * (i + 1); a.makeRotationY(turned + shake).multiply(c.makeRotationZ(shake * 0.5)).setPosition(sin(p.heading) * out + wave, low[i] + BLOCK.high / 2, -cos(p.heading) * out);
      if (b.act === "lie" || b.act === "up") a.elements[13] += 0.05 * i * (1 - (b.act === "up" ? k : 0));
      set(i, p.act, a.premultiply(tilt));
    });
    yaw = first ? PI - b.heading : yaw; head.makeRotationY(yaw).setPosition(sway * (left + 1.4), headY, 0).premultiply(tilt); foot.makeRotationY(left ? PI - b.x.yaw : yaw).premultiply(tilt);
    // Feet of a tower stick out from under it. A head alone stands on them.
    if (left) foot.multiply(c.makeTranslation(0, 0, 0.42)); a.makeTranslation(0, up, 0).multiply(c.makeScale(2 - squash, squash, 2 - squash)); head.premultiply(a); foot.premultiply(a); for (let i = 0; i < 9; i++) bones[i].premultiply(a);
    if (b.act === "bare" || b.act === "hurt" || b.act === "dizzy" || (b.act === "mend" && !b.x.demo)) { c.makeTranslation(0, 0.12, 0); head.premultiply(c); }
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return;
      body = new Mesh(draw(tier !== "low"), wood({ bones, face: { code: FACE, uniforms: own }, feel: true, rim: 0.5 })); body.name = "tower"; body.frustumCulled = false; body.matrixAutoUpdate = false; root.add(body);
    },
    frame(dt, state, _events, alpha, time) {
      const shown = state.boss, here = shown?.id === "tower"; if (!body) return; body.visible = here; if (!shown || !here) { act = ""; return; } const b = whole(shown);
      // The rules run 60 times a second. Between two steps he is shown a little behind.
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = PI - b.heading, tick = Math.floor(time / HELD); last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = aim; paint.splice(0, 3, 0, 1, 2); }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; way += Math.hypot(b.pos[0] - x, b.pos[2] - z); [x, y, z] = b.pos; }
      if (fresh) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act === "sink") { const top = b.x.left, from = b.x.from; [paint[from], paint[top]] = [paint[top], paint[from]]; } if (b.act === "mend") paint.splice(0, 3, 0, 1, 2); act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - exp(-12 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      const size = max(0.42, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, alone = WHOLE.has(b.act), holder = b.act === "carried" ? holderOf(-1) : null, k = clamp(b.t / max(0.01, b.dur)), fast = b.act === "dizzy" ? min(1, Math.hypot(dx, dz) * 30) : 0;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.5 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed") { const n = jail, nx = sin(n.turn), nz = -cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, PI - n.turn, 0, 0, JAIL.size, JAIL.size, JAIL.size); }
      else place(rows, px, py, pz, 0, 0, 0, size, size, size);
      const r = rows; body.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); body.matrixWorldNeedsUpdate = true;
      if (tick !== beat || fresh) { beat = tick; toward(now, want(b.act, b.t, k, way, fast, time, tick % 2 ? 1 : -1, b.stage), first || (fresh && SNAP.has(b.act)) ? 1 : 0.55); show(own, now); }
      if (alone) { for (let i = 0; i < 9; i++) bones[i].makeScale(0, 0, 0); head.makeTranslation(0, 0.12, 0); foot.identity(); } else tower(b, time, first);
      bend(bones, now, head, foot);
      feel += ((b.act === "stand" || b.act === "still" || b.act === "hop" || b.act === "tip" ? 1 : 0) - feel) * min(1, dt * 8); (body.material as ShaderMaterial).uniforms.uFeel.value = feel; bones[J.cape].makeScale(0, 0, 0);
    },
    clear() { body?.geometry.dispose(); (body?.material as ShaderMaterial | undefined)?.dispose(); root.clear(); body = null; act = ""; },
  };
}
