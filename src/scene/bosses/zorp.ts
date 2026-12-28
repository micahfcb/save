/**
 * Zorp, the captain of the bunk rocket. He warms himself proudly in the light of his lamps, and floats like a balloon as soon as somebody turns off the gravity: his blanket flies up, his feelers glow, and then his helmet hits the lamp.
 * Three draw calls: he, his glass, and small stars. The body: zorp/body.ts, the material: worlds/bunkship/stuff.ts, what the acts mean: sim/bosses/zorp.ts.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, type Vector4 } from "three";
import type { Boss, ScenePart } from "../../contract.ts";
import { BOOTS } from "../../sim/bosses/zorp-places.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { spot } from "../worlds/bunkship/forge.ts";
import { glass, stuff } from "../worlds/bunkship/stuff.ts";
import { Bits } from "./word/bits.ts";
import { BOOT, CAPE, DOME, HEAD, PARTS, buildZorp, dome } from "./zorp/body.ts";
import { CALM, pose, type Pose } from "./zorp/pose.ts";

const HELD = 1 / 12, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 12); };
const AWAY = new Set(["carried", "flying", "jailed"]), SNAP = new Set(["leap", "hops", "thud", "fall", "stun", "hurt", "rise"]), HARD = new Set<string>(["swirl"]);
bossSize.zorp = { shade: 0.85, high: 2.6, wide: 0.7 };
export const zorpStats = { calls: 0, triangles: 0 };

export const view: BossView = {
  slim: { back: 3, lean: 0.4 },
  // The lamp above him, he below it, and the lever before him.
  stage: { at: [0, 2.9, -0.4], headings: [0, 0.12, -0.12], keep: [[0, 0, -3], [0, 0, 3.6], [1.6, 0, 3.9]], climb: 0.02, fit: [9.5, 8.6], go: 0.8, back: 1.1, until: 5.2 },
  /** Lamps, levers and he are to be seen together, so the camera looks toward the jail in the whole fight, and does not turn. */
  sheet(b, hero, upright) {
    if (AWAY.has(b.act) || b.act === "dizzy") return null; const lamp = b.act === "bask" || b.act === "walk" || b.act === "rise" || b.act === "fall" || b.act === "stun";
    const z = Math.max(hero.z, b.pos[2]) - 1.4, hidden = soft((b.pos[2] - hero.z) / 2) * soft(1.6 - Math.abs(b.pos[0] - hero.x)); return { turn: 0, back: upright ? 6.4 : 2.4, climb: 0.02 + 0.3 * hidden, at: [hero.x * 0.5 + b.pos[0] * (upright ? 0.5 : lamp ? 0.4 : 0.3), Math.max(-7, z)], lean: 1, most: 9 };
  },
};

function want(b: Boss, time: number, way: number, speed: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur || 1)), o: Pose = { ...CALM, tilt: 0.03 * sin(time * 2.1), squash: 0.03 * sin(time * 3.6) }, step = clamp(speed / 2.5), s = sin(way * 2.7), heavy = b.x.boots > 0; if ((time * 0.29) % 1 > 0.96) o.lid = 0.95;
  /** Without gravity: arms and legs drift away, and he looks up in surprise. */
  const adrift = (much: number) => Object.assign(o, { a0: 0.55 * much + 0.10 * sin(time * 2.2), a1: 0.60 * much - 0.10 * sin(time * 2.2 + 1), out: 0.6 * much, l0: 0.45 * sin(time * 1.9) * much, l1: -0.45 * sin(time * 1.9) * much, fly: 1.1 * much, tilt: 0.16 * sin(time * 1.7) * much, lean: -0.10 * much, glow: 0.9 });
  switch (b.act) {
    case "enter": if (b.pos[1] > 0.05) { adrift(0.8); Object.assign(o, { jaw: 0.6, up: 0.6, lid: 0, lean: 0.14, fly: 1.2 }); } else Object.assign(o, { squash: 0.5 * (1 - spring(k)), a0: 0.4, a1: 0.4 }); break;
    case "roam": case "walk": case "free":
      Object.assign(o, { l0: s * (heavy ? 0.62 : 0.5) * step, l1: -s * (heavy ? 0.62 : 0.5) * step, a0: 0.10, a1: 0.10, f0: -s * 0.35 * step, f1: s * 0.35 * step, tilt: (heavy ? 0.13 : 0.07) * s * step, squash: 0.06 * Math.abs(Math.cos(way * 2.7)) * step, fly: 0.10 + 0.32 * step, slant: 0.35, gx: 0.3 * sin(time * 1.1) });
      if (b.act === "walk") Object.assign(o, { gy: 0.6, up: 0.4, slant: 0, nod: -0.14, jaw: 0.12, glow: 0.5 }); if (b.act === "free") Object.assign(o, { turn: 0.5 * sin(t * 22) * (1 - k), tilt: 0.12 * sin(t * 22) * (1 - k), slant: 0.6, lid: 0.35, f0: 0.4, f1: 0.4 }); break;
    // Proud and warm: hands on his hips, chin up, eyes half shut, and he sways.
    case "bask": Object.assign(o, { a0: 0.13, a1: 0.13, out: 0.5, f0: 0.10, f1: 0.10, nod: -0.24 + 0.04 * sin(time * 2.4), tilt: 0.10 * sin(time * 2.4), lid: 0.48 + 0.12 * sin(time * 0.9), up: 0.6, slant: -0.25, gy: 0.4, glow: 0.8 + 0.2 * sin(time * 4), squash: 0.05 * sin(time * 4.8), fly: 0.12 }); if (t > 1.1 && (t * 0.45) % 1 < 0.4) Object.assign(o, { a0: 0.62, a1: 0.62, out: 0.35, f0: 0.15, f1: 0.15, jaw: 0.18 }); break;
    case "drift": adrift(clamp(b.x.g * 1.4)); Object.assign(o, { jaw: 0.75, lid: 0.55, up: 0.6, slant: -0.3 }); break;
    // Up he goes. At first he does not notice.
    case "rise": adrift(soft(k * 1.6)); Object.assign(o, { lid: k < 0.22 ? 0.5 : 0, pupil: k < 0.3 ? 1 : 0.72, up: 0.9, slant: -0.7, gy: k > 0.55 ? 0.95 : -0.8, nod: k > 0.55 ? -0.30 : 0.30, jaw: k < 0.22 ? 0 : 0.35 + 0.5 * k }); break;
    case "fall": adrift(0.9); Object.assign(o, { a0: 0.95, a1: 0.95, fly: 1.4, squash: k < 0.3 ? 0.35 : -0.12, lid: 0.96, jaw: 0.9, slant: -0.6, nod: 0.2 }); break;
    case "stun": Object.assign(o, { swirl: 1, a0: 0.10, a1: 0.10, out: 0.45, f0: 0.35 + 0.12 * sin(time * 3), f1: 0.35 - 0.12 * sin(time * 3), tilt: 0.18 * sin(time * 2.6), nod: 0.14 * sin(time * 2.1), turn: 0.16 * sin(time * 1.7), squash: 0.30 * (1 - spring(t * 1.2)) + 0.12, jaw: 0.28 + 0.10 * sin(time * 5), slant: -0.5, up: 0.3, lid: 0.05, glow: 0.4 + 0.4 * sin(time * 11) }); break;
    case "hurt": Object.assign(o, { a0: 0.8, a1: 0.8, out: 0.8, lid: k < 0.25 ? 0.96 : 0, pupil: 0.6, up: 0.8, slant: -0.6, jaw: 0.95, squash: 0.4 * (1 - spring(k * 1.3)), fly: 0.9, glow: 1 }); break;
    // The warning: down he goes, his arms back, and he looks at the one he means.
    case "crouch": case "coil": { const g = soft(k / 0.4), pump = b.act === "coil" ? 0.14 * Math.abs(sin(t * 5)) : 0; Object.assign(o, { squash: 0.85 * g - pump + 0.03 * sin(time * 40) * k, lean: 0.24 * g, f0: -0.75 * g, f1: -0.75 * g, out: 0.5, slant: 0.85, lid: 0.28, gy: 0.3, up: 0, jaw: 0.10, glow: 0.5 + 0.5 * sin(time * 14), nod: -0.2 * g }); break; }
    case "leap": case "hops": Object.assign(o, { squash: -0.25, a0: 0.75, a1: 0.75, out: 0.5, l0: 0.5, l1: -0.3, fly: 1.15, jaw: 0.8, up: 0.5, slant: 0.2, lid: 0, gy: -0.6, lean: b.act === "leap" ? 0.20 * (1 - 2 * k) + 0.05 : 0.15 }); break;
    case "thud": Object.assign(o, { squash: 0.8 * (1 - spring(k * 1.2)), a0: 0.2, a1: 0.2, out: 0.8, lid: k < 0.25 ? 0.9 : 0.1, jaw: 0.3, slant: 0.3, fly: 0.7 * (1 - k) }); break;
    case "dizzy": Object.assign(o, { swirl: 1, a0: 0.04, a1: 0.04, out: 0.3, tilt: 0.26 * sin(time * 2.4), nod: 0.2 * sin(time * 1.9), jaw: 0.25 + 0.1 * sin(time * 3), slant: -0.5, lid: 0.08, squash: 0.10, l0: 0.2 * sin(time * 2.4), glow: 0.4 + 0.4 * sin(time * 9) }); break;
    case "carried": case "flying": Object.assign(o, { swirl: 1, a0: 0.7 + 0.2 * sin(time * 15), a1: 0.7 - 0.2 * sin(time * 15), out: 0.5, l0: 0.5 * sin(time * 13), l1: -0.5 * sin(time * 13), jaw: 0.7, slant: -0.5, fly: 0.7 }); break;
    // Sorry. He pulls his blanket around him.
    case "jailed": Object.assign(o, { a0: 0.06, a1: 0.06, f0: 0.62, f1: 0.62, out: -0.35, slant: -0.8, up: 0.3, gy: -0.3, gx: 0.4 * sin(time * 0.9), pupil: 1.18, sad: 1, nod: 0.12, fly: -0.05, glow: 0.4 }); break;
  }
  if (b.act !== "rise" && b.act !== "drift" && b.x.g > 0.05 && b.act === "bask" && heavy) Object.assign(o, { a0: 0.5, a1: 0.5, jaw: 0.7, lid: 0.6, fly: 0.9 * b.x.g }); return o;
}

export function createZorp(): ScenePart {
  const root = new Group(), stand = createStand({ tall: 2.2, small: 0.8, jail: { side: -1.05, size: 0.95 } }), now: Pose = { ...CALM }, back = new Matrix4(); root.name = "zorp";
  let body: Mesh | null = null, shell: Mesh | null = null, part: Matrix4[] = [], lit: number[] = [], cape: Vector4, bits: Bits | null = null, act = "", fired = 0, low = false;
  const once = (bit: number, when: boolean) => (when && !(fired & bit) ? ((fired |= bit), true) : false);
  function stars(b: Boss, x: number, y: number, z: number): void {
    if (!bits) return; const n = (v: number) => Math.round(v * (low ? 0.6 : 1));
    if (b.act === "fall" && once(1, true)) bits.burst(1, x, y + 2.5, z, n(20), 5, 3, 0.15, 1.2, 4); if (b.act === "thud" && once(1, true)) bits.burst(1, x, 0.3, z, n(12), 4.5, 2.5, 0.11, 0.9, 4); if (b.act === "hurt" && once(1, true)) bits.burst(1, x, y + 1.2, z, n(18), 5, 5, 0.14, 1.2, 4); if (b.act === "bask" && !b.x.boots && b.stage === 3 && b.t < 0.3 && once(2, true)) bits.burst(1, x, 0.4, z, n(12), 4, 4, 0.12, 0.9, 4);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildZorp(low), stuff({ parts: PARTS, cape: CAPE, figure: true })); const u = (body.material as ShaderMaterial).uniforms; part = u.uPart.value as Matrix4[]; lit = u.uLit.value as number[]; cape = u.uCape.value as Vector4; shell = new Mesh(dome(low), glass()); body.name = "zorp"; shell.name = "zorp glass"; shell.renderOrder = 5;
      for (const m of [body, shell]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } bits = new Bits(low ? 22 : 36, ["#ffe27a", "#8ff0df", "#ffb0d8", "#fff6d8"], false, 0.3); root.add(bits.mesh); zorpStats.calls = 3; zorpStats.triangles = body.geometry.index!.count / 3 + shell.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !shell || !bits) return; bits.frame(dt); const k = b ? clamp(b.t / Math.max(0.01, b.dur)) : 0; stand.lift = 0; stand.turn = b?.act === "hurt" ? Math.PI * 4 * soft(k * 1.1) : b?.act === "rise" ? 0.35 * sin(b.t * 2.4) * soft(k * 2) : 0;
      body.visible = shell.visible = stand.frame(state, "zorp", dt, alpha, time); if (!b || !body.visible) { act = ""; return; } const fresh = b.act !== act, first = act === ""; if (fresh) { fired = 0; act = b.act; }
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; stars(b, b.pos[0], b.pos[1], b.pos[2]);
      if (stand.beat || fresh) { const goal = want(b, time, stand.way, stand.speed), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; const boots = b.parts?.[BOOTS]; pose(part, lit, cape, now, { time, feet: boots?.act === "on" ? "boot" : boots && (boots.act === "fly" || boots.act === "lies") ? "sock" : "shoe" }); }
      else cape.y = time;
      // His boots, after somebody has kicked them off: they tumble through the air and lie there, one beside the other.
      const boots = b.parts?.[BOOTS]; if (boots && (boots.act === "fly" || boots.act === "lies")) { back.copy(stand.matrix).invert(); const f = boots.act === "fly" ? clamp(boots.t / Math.max(0.01, boots.dur)) : 1; for (const i of [0, 1]) part[BOOT + i].copy(back).multiply(spot(boots.pos[0] + (i ? 0.75 : 0), Math.max(0, boots.pos[1]) + (i ? 0.5 * sin(Math.PI * f) : 0), boots.pos[2] + (i ? 0.5 : 0), 0.5 + i * 1.3, b.size, f < 1 ? f * 9 : 0, f < 1 ? f * 4 : i ? 1.45 : 0)); if (f >= 1) { part[BOOT + 1].premultiply(stand.matrix); part[BOOT + 1].elements[13] += 0.28; part[BOOT + 1].premultiply(back); } }
      else if (boots?.act !== "on") for (const i of [0, 1]) part[BOOT + i].makeScale(0, 0, 0);
      shell.matrix.copy(stand.matrix).multiply(part[HEAD]).multiply(spot(DOME[0], 0.09, 0)); shell.matrixWorldNeedsUpdate = true;
    },
    clear() { for (const m of [body, shell]) { m?.geometry.dispose(); (m?.material as ShaderMaterial | undefined)?.dispose(); } bits?.dispose(); root.clear(); body = shell = null; bits = null; act = ""; },
  };
}
