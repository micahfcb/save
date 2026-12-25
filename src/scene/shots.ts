/**
 * Two fixed views of the jail. `sorry`: at the end of a wave the jailed ones come out, say sorry and change, and the camera is close.
 * `won`: a poster of the end of the level. The heroes cheer to us, the team stands beside them, and the boss sits behind the bars. When he joins the team, he comes out and becomes a hero (joining.ts).
 * The rules go on as always. Only the drawn state has everybody at the places of the picture, so nothing can stand in front.
 */
import { Vector3, type PerspectiveCamera } from "three";
import type { GameEvent, GameState, Unit, V3, WorldSpec } from "../contract.ts";
import { newcomer } from "./heroes/index.ts";
import { joining } from "./joining.ts";
import { calm } from "./kit.ts";
import { look } from "./shade.ts";

/** Places at the jail: `out` in front of its door, `right` as seen by someone who looks at the door. */
type At = (right: number, out: number, up?: number) => V3;
function before(jail: WorldSpec["jail"]): At {
  const nx = Math.sin(jail.turn), nz = -Math.cos(jail.turn), x = jail.pos[0] + nx * jail.d / 2, z = jail.pos[2] + nz * jail.d / 2;
  return (right, out, up = 0) => [x + nx * out + nz * right, up, z + nz * out - nx * right];
}

/** Where everybody stands in the poster: [right, out, up]. First the heroes with a name, then the pals, who fill the free places, from the middle to the edge. */
const WIDE = [[-1.6, 3.3], [1.6, 3.3], [3.1, 2.4], [-3.1, 2.4], [4.4, 2.5], [-4.4, 2.5], [3.9, 1], [-3.9, 1], [5.6, 2.7], [-5.6, 2.7], [5.2, 1.1], [-5.2, 1.1], [6.8, 2.8], [-6.8, 2.8], [6.5, 1.2], [-6.5, 1.2]];
/** On an upright screen there is no room at the sides, so the third to the fifth hero fly behind the others, and no pal is in the picture. */
const NARROW = [[-1, 3.3], [1, 3.3], [1.15, 2.2, 1.7], [-1.15, 2.2, 1.7], [0, 1.8, 2.4]];
/** Meters from the middle to the edge that the picture must show, for up to two, four and more heroes with a name. */
const ROOM = [1.6, 3.4, 5];
/** The new hero lands in the middle, and comes from inside the door. */
const MIDDLE = [0, 3.8, 0], DOOR = [0, 0.2, 0.1];
/** The boss: [right, out, up, size]. That is for the ghost: he presses his face through the bars above the panel of the door, beside the lock. The pitch finds his own place (bosses/pitch.ts). */
const BOSS = [1.4, -0.98, 0.2, 1.25];
/** The letters of the word: how far apart, how far out and how high. They press themselves through the bars, so that no bar cuts the word. bosses/word.ts brings them 1.1 m closer and half a meter up. The padlock makes room (home/index.ts). */
const LETTERS = [1.22, -1.70, 0.86];

/** A free warm light. The worlds use 0 to 3 for their lanterns and 5 for the lamp in the jail. */
const LAMP = 4;
/** Seconds until the dust of the open door settles. So long the camera stays with the hero. */
const DUST = 0.7;
const aim = new Vector3(), eye = new Vector3();
export function createShots() {
  let kind: "won" | "sorry" | null = null, t = 0;
  const self = {
    /** What happens in this picture beside the events of the rules. */
    events: [] as GameEvent[],
    /** Puts the camera in place and returns the state to draw. null: the camera stays behind the hero. */
    frame(dt: number, state: GameState, spec: WorldSpec, camera: PerspectiveCamera): GameState | null {
      const next = state.phase === "won" ? "won" : state.sorry && state.sorry.t > DUST ? "sorry" : null; if (next !== kind) { kind = next; t = -dt; look.uSpot.value[LAMP].w = 0; } const was = t; t += dt; self.events.length = 0;
      if (!kind) return null;
      const at = before(spec.jail), half = Math.tan(camera.fov * Math.PI / 360), wide = half * camera.aspect, near = calm() ? 0 : 1 - Math.exp(-t * 1.6);
      let seen: GameState;
      if (kind === "won") {
        const broad = camera.aspect > 1, named = state.units.filter((u) => u.side === "hero" && u.kind !== "pal").length, room = broad ? ROOM[named > 4 ? 2 : named > 2 ? 1 : 0] : ROOM[0], far = Math.max(4, room / wide) - near * 0.35, out = WIDE[0][1];
        eye.fromArray(at(0, out + far, 1.35)); aim.fromArray(at(0, out, 0.86)); seen = poster(state, at, spec.jail.turn, broad);
        const id = newcomer(state.setup, spec.boss); if (id) {
          const j = joining(t, was, id, seen.boss, at(DOOR[0], DOOR[1], DOOR[2]), at(MIDDLE[0], MIDDLE[1], MIDDLE[2]), spec.jail.turn); self.events.push(...j.events);
          seen.boss = j.boss; seen.jail = { ...seen.jail, door: j.door }; if (j.hero) seen.units.push(j.hero);
        }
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
  return self;
}

function poster(state: GameState, at: At, facing: number, wide: boolean): GameState {
  const team = state.units.filter((u) => u.side === "hero").sort((a, b) => Number(a.kind === "pal") - Number(b.kind === "pal")), places = wide ? WIDE : NARROW, units: Unit[] = [];
  // Everybody turns a little to the middle.
  team.forEach((u, i) => { const spot = places[i]; if (spot && (wide || u.kind !== "pal")) units.push({ ...u, pos: at(spot[0], spot[1], spot[2]), vel: [0, 0, 0], heading: facing + spot[0] * 0.06, act: "cheer" }); });
  const b = state.boss, [right, out, up, size] = BOSS, parts = b?.parts?.map((p, i, all) => ({ ...p, pos: at((i - (all.length - 1) / 2) * LETTERS[0], LETTERS[1], LETTERS[2]), heading: facing }));
  return { ...state, units, patches: [], warnings: [], ball: { ...state.ball, pos: at(places[0][0] * 0.35, places[0][1] + 0.35, 0), vel: [0, 0, 0], state: "ready" }, jail: { ...state.jail, door: 0 }, boss: b && { ...b, pos: at(right, out, up), size: b.size * size, heading: facing, ...(parts && { parts }) } };
}

/** Whoever stands between the eye and the rows waits behind the camera. */
function clearView(state: GameState, x: number, z: number, half: number): GameState {
  const s = state.sorry!, dx = eye.x - s.at[0], dz = eye.z - s.at[2], long = Math.hypot(dx, dz);
  const inWay = (p: V3) => { const px = p[0] - s.at[0], pz = p[2] - s.at[2], along = px * x + pz * z; return along > 0.6 && along < long + 1 && Math.abs(px * z - pz * x) < half; };
  const behind = (p: V3): V3 => [p[0] + x * (long + 3), p[1], p[2] + z * (long + 3)];
  return { ...state, units: state.units.map((u) => (!s.units.includes(u.id) && inWay(u.pos) ? { ...u, pos: behind(u.pos) } : u)), ball: inWay(state.ball.pos) ? { ...state.ball, pos: behind(state.ball.pos) } : state.ball };
}
