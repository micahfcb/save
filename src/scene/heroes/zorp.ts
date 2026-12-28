/**
 * Zorp as a hero: the same small alien in his helmet, with a blue checked blanket and the gold star of the team. He is made of the shapes of the boss (../bosses/zorp), so nothing is downloaded.
 * His power: a glowing ring slides over the floor, and whoever stands in it has no weight any more. `state.powers`, one shot: `ring`, `rise` (they float up, the ring lies below them), `drop`. Two draw calls.
 */
import { Group, Matrix4, Mesh, Vector3, type ShaderMaterial, type Vector4 } from "three";
import { CAPE, DOME, HEAD, HERO_PARTS, RING, buildZorp, dome } from "../bosses/zorp/body.ts";
import { CALM, pose, type Pose } from "../bosses/zorp/pose.ts";
import { SNAP, heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { spot } from "../worlds/bunkship/forge.ts";
import { glass, stuff } from "../worlds/bunkship/stuff.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.68, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, HARD = new Set<string>(["swirl"]);
function want(m: Moment, time: number, way: number): Pose {
  const s = sin(way * 2.9), run = clamp(m.speed / 5), o: Pose = { ...CALM, tilt: 0.03 * sin(time * 2.1), squash: 0.03 * sin(time * 3.6), fly: 0.08 + 0.55 * run }; if (m.tick % 41 < 2) o.lid = 0.95;
  if (m.shot && m.shot.act !== "drop" && !["squashed", "carried", "flying"].includes(m.act)) return Object.assign(o, { a0: 0.85, a1: 0.35, f0: 0.3, f1: 0.5, out: 0.2, jaw: 0.6, up: 0.6, gy: 0.5, glow: 1, nod: -0.15, fly: 0.7, squash: -0.08 });
  switch (m.act) {
    case "move": Object.assign(o, { l0: s * 0.75 * run, l1: -s * 0.75 * run, f0: -s * 0.6 * run, f1: s * 0.6 * run, lean: 0.14 * run, squash: 0.08 * Math.abs(s) * run, jaw: 0.08 }); break;
    case "kick": Object.assign(o, { l0: 1.1 * soft(m.t / 0.1) * (1 - soft((m.t - 0.22) / 0.2)), a0: 0.4, a1: 0.5, lean: -0.12, slant: 0.4, jaw: 0.4, fly: 0.7 }); break;
    case "grab": Object.assign(o, { f0: 0.75, f1: 0.75, lean: 0.35, squash: 0.3, gy: -0.6 }); break;
    case "carry": case "catchAndSlam": Object.assign(o, { a0: 0.92, a1: 0.92, out: 0.05, l0: s * 0.6 * run, l1: -s * 0.6 * run, gy: 0.5, up: 0.4, jaw: 0.12 }); break;
    case "spin": Object.assign(o, { f0: 1.0, f1: 1.0, out: -0.1, lean: -0.22, jaw: 0.6, up: 0.4, fly: 1.1 }); break;
    case "toss": Object.assign(o, { f0: 0.95, f1: 0.95, out: 0, lean: 0.3, jaw: 0.7, fly: 0.8 }); break;
    case "swapIn": case "cheer": { const w = 0.05 * (m.tick % 2 ? 1 : -1); Object.assign(o, { a0: 0.9 + w, a1: 0.9 - w, out: 0.3, jaw: 0.7, up: 0.6, slant: -0.2, squash: w * 1.5, glow: 1, fly: 0.5, tilt: 0.07 * sin(time * 7) }); break; }
    case "squashed": Object.assign(o, { swirl: 1, a0: 0.3, a1: 0.3, out: 0.9, jaw: 0.3, slant: -0.5 }); break;
    // He plays for the bad guys: gray, claws up, and he grins.
    case "turned": Object.assign(o, { a0: 0.55, a1: 0.55, f0: 0.5, f1: 0.5, lid: 0.36, slant: 0.9, jaw: 0.25, pupil: 0.7, l0: s * 0.6 * run, l1: -s * 0.6 * run, glow: 0 }); break;
    case "carried": case "flying": Object.assign(o, { swirl: 1, a0: 0.7, a1: 0.6, l0: 0.4 * sin(time * 13), l1: -0.4 * sin(time * 13), jaw: 0.7, slant: -0.5 }); break;
    case "sorry": Object.assign(o, { f0: 0.55, f1: 0.55, out: -0.3, slant: -0.8, up: 0.3, gy: -0.3, pupil: 1.15, sad: 1, nod: 0.14 }); break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) Object.assign(o, { slant: -0.5, sad: 1, jaw: o.jaw * 0.5 }); return o;
}
function createPart(): HeroPart {
  const root = new Group(), now: Pose = { ...CALM }, back = new Matrix4(), v = new Vector3(); root.name = "zorp hero";
  let body: Mesh | null = null, shell: Mesh | null = null, part: Matrix4[] = [], lit: number[] = [], bad: Vector4, cape: Vector4, act = "", way = 0, turned = 0;
  return {
    root,
    async prepare(tier) {
      act = ""; turned = 0; if (body) return; const low = tier === "low"; body = new Mesh(buildZorp(low, true), stuff({ parts: HERO_PARTS, cape: CAPE, figure: true, hero: true })); const u = (body.material as ShaderMaterial).uniforms; part = u.uPart.value as Matrix4[]; lit = u.uLit.value as number[]; cape = u.uCape.value as Vector4; bad = u.uBad.value as Vector4; shell = new Mesh(dome(true), glass()); shell.renderOrder = 5; body.name = "zorp hero"; shell.name = "zorp hero glass"; for (const m of [body, shell]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); }
    },
    frame(m, shots, state, dt, time) {
      if (!body || !shell) return; body.visible = shell.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", s = shots[0]; act = m.act; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) {
        const goal = want(m, time, way), aim = state.units.find((u) => u.id === state.target); if (aim && m.unit.id === state.active && !m.masked) { v.fromArray(aim.pos).applyMatrix4(back.copy(body.matrix).invert()); if (v.z > 0) goal.gx = clamp(v.x / v.z, -0.8, 0.8); }
        const soon = first || (fresh && SNAP.has(act)) ? 1 : 0.55; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; pose(part, lit, cape, now, { time, feet: "shoe" });
      } else cape.y = time;
      // The ring lies on the floor where the power is, not where he is.
      if (s && s.act !== "") { const k = clamp(s.t / s.dur), r = s.act === "ring" ? 0.35 + 0.35 * k : s.act === "rise" ? 0.7 + 0.3 * soft(k * 4) : 1 + 0.1 * k, size = (s.r ?? 2.9) * r, high = s.act === "drop" ? 1 - k : 1; part[RING].copy(back.copy(body.matrix).invert()).multiply(spot(s.pos[0], 0.02, s.pos[2], time * 2.4, [size, Math.max(0.02, high) * 1.6, size])); lit[RING] = 0.5 * high; } else part[RING].makeScale(0, 0, 0);
      shell.matrix.copy(body.matrix).multiply(part[HEAD]).multiply(spot(DOME[0], 0.09, 0)); shell.matrixWorldNeedsUpdate = true; turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); bad.x = turned; bad.y = m.cracked ? 1 : 0;
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.0 : 2.25) * SIZE; m.hand[2] = spins ? 0.95 * SIZE : 0; }
    },
    clear() { for (const m of [body, shell]) { m?.geometry.dispose(); (m?.material as ShaderMaterial | undefined)?.dispose(); } root.clear(); body = shell = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#58d8c0", second: "#f6ecd8", third: "#ff9a4d", trim: "#ffd23e", cape: "#4f8fe0", white: "#ffffff" };
export const hero: HeroFile = {
  id: "zorp", body: { tall: 1.55, top: 1.5, thick: 0.4, wide: 0.46, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#4b4668", amount: 0.7 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
