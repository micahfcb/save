/**
 * King Stripes of the Banner Castle: a stuffed shield with the stripes of the banners, a parrot's head and three proud feathers. One draw call for all of him, one for the feathers that fly.
 * Shapes: crest/shape.ts, cloth and how he disappears: crest/cloth.ts, bones: crest/rig.ts, poses: crest/moves.ts. It reads the state of the rules and changes nothing. Acts and numbers: sim/bosses/crest.ts.
 */
import { Group, Matrix4, Mesh, type DataTexture } from "three";
import type { ScenePart, V3, WorldSpec } from "../../contract.ts";
import { HANGS } from "../../worlds/tapestry.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { centre, place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { lowerEdge } from "../worlds/tapestry/hangings.ts";
import { drawWeave } from "../worlds/tapestry/weave.ts";
import { crestCloth, crestUniforms } from "./crest/cloth.ts";
import { Feathers } from "./crest/feathers.ts";
import { SNAP, want } from "./crest/moves.ts";
import { createRig, toward } from "./crest/rig.ts";
import { buildCrest, HIGH } from "./crest/shape.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.45, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door, how high, how large. */
const JAIL = { in: 1.7, up: 1.0, size: 0.78 };
bossSize.crest = { shade: 1.5, high: 3.9, wide: 1.2 };
export const crestStats = { calls: 0, triangles: 0 };

export function createCrest(): ScenePart {
  const root = new Group(), him = new Group(), own = crestUniforms(), rig = createRig(own), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], m4 = new Matrix4(); root.name = "crest"; him.matrixAutoUpdate = false; root.add(him);
  let body: Mesh | null = null, weave: DataTexture | null = null, feathers: Feathers | null = null, jail: WorldSpec["jail"], act = "", beat = -1, last = 0, yaw = 0, liftedYaw = 0, spun = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, eyes = 0, bend = 0, off = false;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; rig.reset(); if (body) return; const low = tier === "low"; weave = drawWeave(low ? 2 : 8); body = new Mesh(buildCrest(!low), crestCloth(own, weave)); body.frustumCulled = false; body.name = "crest"; him.add(body); feathers = new Feathers(low ? 22 : 40); root.add(feathers.mesh);
      crestStats.calls = 2; crestStats.triangles = body.geometry.index!.count / 3 + feathers.triangles;
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!body || !feathers) return; feathers.frame(dt); him.visible = !!b && b.id === "crest"; if (!b || b.id !== "crest") { act = ""; return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; rig.reset(); }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; } x = b.pos[0]; y = b.pos[1]; z = b.pos[2];
      if (fresh) { off = false; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act === "ruffled") rig.jolt(-9, 5); if (b.act === "found") rig.jolt(7, 3); if (b.act === "skid") rig.jolt(8, 0); }
      act = b.act; yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-14 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      const caught = b.act === "jailed", won = state.phase === "won", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      // He turns around once for everybody to see, and a blow turns him too.
      const reel = b.act === "twirl" ? soft(b.t / 0.85) * Math.PI * 2 : b.act === "ruffled" ? soft(b.t / 0.5) * Math.PI * 2 : 0;
      if (holder) held(rows, holder, state, lifted, liftedYaw, 2.5 * size, 1.5 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + HIGH * size, pz, yaw + spun, -spun * 0.7, 0, size, size, size); centre(rows, HIGH); }
      else if (caught) { const n = jail, out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + sin(n.turn) * out, JAIL.up, n.pos[2] - Math.cos(n.turn) * out, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + (b.act === "ruffled" ? 0.5 * sin(clamp(b.t / 0.45) * Math.PI) : 0), pz, yaw + reel, 0, 0, size, size, size);
      const r = rows; m4.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrix.copy(m4); him.matrixWorldNeedsUpdate = true;
      const tick = Math.floor(time / HELD); if (tick !== beat || fresh) {
        beat = tick; const goal = want(b, time, won), tx = b.x.tx, tz = b.x.tz; if (tx !== undefined && ["enter", "hid", "crouch", "huff", "found"].includes(b.act)) { const a = turn(Math.atan2(tx - x, tz - z) - yaw); goal.gx += clamp(sin(a) * 0.9, -0.6, 0.6); goal.look += clamp(a, -0.5, 0.5) * 0.7; }
        toward(rig.now, goal, first || (fresh && SNAP.has(b.act)) ? 1 : b.act === "found" || b.act === "ruffled" || b.act === "charge" || b.act === "dash" ? 0.85 : 0.6);
      }
      rig.frame(dt, m4, size, time, b.x.left ?? 3);
      // Before which cloth he hides. While it rolls up over him, he is there again from below.
      const i = b.x.at, veil = own.uVeil.value, how = own.uAt.value, k = i >= 0 ? state.props[i]?.on ?? 1 : 1, opens = b.act === "found" && k < 1, hidden = opens ? 1 : ["sneak", "dash", "hid", "crouch"].includes(b.act) ? b.x.hide : 0;
      if (i >= 0) { const h = HANGS[i], w = own.uWay.value; how.set(h.pos[0], h.pos[2], i, opens ? 1 : 0); w.set(h.fx, h.fz, -Math.cos(h.heading), -Math.sin(h.heading)); }
      const peeks = b.act === "crouch" || (b.act === "hid" && (b.x.clue === 2 || b.x.laugh > 0)); eyes += ((peeks ? 1 : 0) - eyes) * Math.min(1, dt * 9); if (hidden === 0) eyes = 0;
      const wave = b.act === "dash" || b.act === "sneak" ? 0.30 : peeks ? 0.22 : b.x.pants || b.x.clue ? 0.16 : 0.05 + 0.25 * Math.exp(-b.t * 3); bend += (wave - bend) * Math.min(1, dt * 8);
      veil.set(hidden, opens ? lowerEdge(soft(k)) : 0.5, eyes, bend); own.uMood.value.w = b.act === "crouch" || (b.act === "hid" && (b.x.clue >= 1 || b.x.pants > 0)) ? 1 : 0;
      // What flies off him.
      if (b.act === "ruffled" && !off) { off = true; feathers.burst(px, 2.9, pz, 18, 5, 6.5, 0.30, 2.6); feathers.throw(px, 3.4, pz, 1.2, 8, 1.5, 0.62, 3.4, Math.max(0, 2 - (b.x.left ?? 0))); }
      if (b.act === "found" && !off && k > 0.5) { off = true; feathers.burst(px, 2.4, pz, 7, 3.4, 3.4, 0.22, 1.7); }
      if (b.act === "huff" && !off) { off = true; feathers.burst(px, 2.4, pz, 4, 2.6, 2.6, 0.20, 1.5); }
      for (const e of events) { if (e.type !== "boss") continue; if (e.what === "pat") { rig.jolt(5, 5); bend = 0.6; } if (e.what === "gone" && !first) feathers.burst(px, 2.0, pz, 3, 1.6, 1.8, 0.18, 1.4); }
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); weave?.dispose(); feathers?.dispose(); him.clear(); root.clear(); root.add(him); body = null; weave = null; feathers = null; act = ""; },
  };
}

/** The banners hang in an arc, and the whole of it has to be read: so the camera looks straight at it and does not turn with the hero. */
export const view: BossView = {
  tall: true,
  stage: { at: [0, 2.0, -7], headings: [0, 0.2, -0.2], keep: [[0, 0, -7], [5, 0, -9], [-5, 0, -9]], climb: 0.03, fit: [17, 7.5], go: 1.0, back: 1.0, until: 5.1, face: true },
  // While he hides the camera must not tell where. When he stands there it leans toward him. On an upright screen it also leans a little when he looks out himself or runs: the outer banners would lie at the very edge.
  sheet(b, _hero, upright) { if (["dizzy", "carried", "flying", "jailed", "enter", "ruffled"].includes(b.act) || b.x.demo) return null; const seen = b.act === "found" || b.act === "huff", peeps = upright && (b.act === "crouch" || b.act === "charge" || (b.act === "hid" && b.x.clue > 1)), x = seen ? b.pos[0] : peeps ? Math.max(-3.4, Math.min(3.4, b.pos[0] * 0.55)) : 0; return upright ? { turn: 0, back: seen ? 9 : 12.5, climb: 0.08, at: [x, seen ? -4 : 0], lean: 0.75, most: 7 } : { turn: 0, back: 5, climb: 0.03, at: [x * 0.6, -7], lean: 0.4, most: 5 }; },
};
