/**
 * Two fixed views of the jail. `sorry`: at the end of a wave the jailed ones come out, say sorry and change, and the camera is close.
 * `won`: a poster of the end of the level. Both heroes cheer to us, the team stands beside them, the boss sits behind the bars.
 * The rules go on as always. Only the drawn state has everybody at the places of the picture, so nothing can stand in front.
 */
import { Vector3, type PerspectiveCamera } from "three";
import type { GameState, Unit, V3, WorldSpec } from "../contract.ts";
import { calm } from "./kit.ts";
import { look } from "./shade.ts";

/** Places at the jail: `out` in front of its door, `right` as seen by someone who looks at the door. */
type At = (right: number, out: number, up?: number) => V3;
function before(jail: WorldSpec["jail"]): At {
  const nx = Math.sin(jail.turn), nz = -Math.cos(jail.turn), x = jail.pos[0] + nx * jail.d / 2, z = jail.pos[2] + nz * jail.d / 2;
  return (right, out, up = 0) => [x + nx * out + nz * right, up, z + nz * out - nx * right];
}

/** Where the heroes, the team and the boss are in the poster: [right, out]. The boss also has up and size. That is for the ghost: he presses his face through the bars above the panel of the door, beside the lock. The pitch finds his own place (bosses/pitch.ts). */
const HEROES = [[-1.6, 3.3], [1.6, 3.3]], NARROW = [[-0.8, 3.3], [0.8, 3.3]], BOSS = [1.4, -0.98, 0.2, 1.25];
/** The letters of the word: how far apart, how far out and how high. They press themselves through the bars, so that no bar cuts the word. bosses/word.ts brings them 1.1 m closer and half a meter up. The padlock makes room (home/index.ts). */
const LETTERS = [1.22, -1.70, 0.86];
/** The team in two rows at both sides, from the middle to the edge. */
const TEAM = [[3.2, 2.2], [4.4, 2.5], [3.9, 1], [5.6, 2.7], [5.2, 1.1], [6.8, 2.8], [6.5, 1.2]];

/** A free warm light. The worlds use 0 to 3 for their lanterns and 5 for the lamp in the jail. */
const LAMP = 4;
/** Seconds until the dust of the open door settles. So long the camera stays with the hero. */
const DUST = 0.7;
const aim = new Vector3(), eye = new Vector3();
export function createShots() {
  let kind: "won" | "sorry" | null = null, t = 0;
  return {
    /** Puts the camera in place and returns the state to draw. null: the camera stays behind the hero. */
    frame(dt: number, state: GameState, spec: WorldSpec, camera: PerspectiveCamera): GameState | null {
      const next = state.phase === "won" ? "won" : state.sorry && state.sorry.t > DUST ? "sorry" : null; if (next !== kind) { kind = next; t = 0; look.uSpot.value[LAMP].w = 0; } t += dt;
      if (!kind) return null;
      const at = before(spec.jail), half = Math.tan(camera.fov * Math.PI / 360), wide = half * camera.aspect, near = calm() ? 0 : 1 - Math.exp(-t * 1.6);
      let seen: GameState;
      if (kind === "won") {
        const far = Math.max(4, 1.6 / wide) - near * 0.35;
        eye.fromArray(at(0, HEROES[0][1] + far, 1.35)); aim.fromArray(at(0, HEROES[0][1], 0.86)); seen = poster(state, at, spec.jail.turn, camera.aspect > 1 ? HEROES : NARROW);
      } else {
        const s = state.sorry!, back = Math.max(2.9, (s.w / 2 + 0.45) / wide) - near * 0.4, x = Math.sin(s.heading), z = -Math.cos(s.heading);
        // On an upright screen the eye is so far away that it looks over the fountain.
        eye.set(s.at[0] + x * back, 1.8 + Math.max(0, back - 7) * 0.7, s.at[2] + z * back); aim.set(s.at[0], 0.8, s.at[2]); seen = clearView(state, x, z, s.w / 2 + 1);
      }
      // Warm light from the front, so that every face is bright.
      const lamp = Math.min(0.55, 2.4 / Math.hypot(eye.x - aim.x, eye.z - aim.z)); look.uSpot.value[LAMP].set(aim.x + (eye.x - aim.x) * lamp, 2.7, aim.z + (eye.z - aim.z) * lamp, 0.75); look.uSpotLook.value[LAMP].set(1.9, 1.35, 0.8, 4.4);
      camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld(); return seen;
    },
  };
}

function poster(state: GameState, at: At, facing: number, places: number[][]): GameState {
  let hero = 0, pal = 0; const units: Unit[] = [];
  for (const u of state.units) {
    if (u.side !== "hero") continue;
    const main = u.kind !== "pal", n = main ? hero++ : pal++, side = n % 2 ? 1 : -1, spot = main ? places[n] : TEAM[n >> 1]; if (!spot) continue;
    // The two sides of the team jump at different times. Everybody turns a little to the middle.
    const [right, out] = main ? spot : [spot[0] * side, spot[1]];
    units.push({ ...u, pos: at(right, out), vel: [0, 0, 0], heading: facing + right * 0.06, act: "cheer" });
  }
  const b = state.boss, [right, out, up, size] = BOSS, parts = b?.parts?.map((p, i, all) => ({ ...p, pos: at((i - (all.length - 1) / 2) * LETTERS[0], LETTERS[1], LETTERS[2]), heading: facing }));
  return { ...state, units, patches: [], warnings: [], ball: { ...state.ball, pos: at(places[0][0] * 0.35, HEROES[0][1] + 0.35, 0), vel: [0, 0, 0], state: "ready" }, jail: { ...state.jail, door: 0 }, boss: b && { ...b, pos: at(right, out, up), size: b.size * size, heading: facing, ...(parts && { parts }) } };
}

/** Whoever stands between the eye and the rows waits behind the camera. */
function clearView(state: GameState, x: number, z: number, half: number): GameState {
  const s = state.sorry!, dx = eye.x - s.at[0], dz = eye.z - s.at[2], long = Math.hypot(dx, dz);
  const inWay = (p: V3) => { const px = p[0] - s.at[0], pz = p[2] - s.at[2], along = px * x + pz * z; return along > 0.6 && along < long + 1 && Math.abs(px * z - pz * x) < half; };
  const behind = (p: V3): V3 => [p[0] + x * (long + 3), p[1], p[2] + z * (long + 3)];
  return { ...state, units: state.units.map((u) => (!s.units.includes(u.id) && inWay(u.pos) ? { ...u, pos: behind(u.pos) } : u)), ball: inWay(state.ball.pos) ? { ...state.ball, pos: behind(state.ball.pos) } : state.ball };
}
