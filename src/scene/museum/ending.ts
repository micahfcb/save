/**
 * The party of a room, once, when its ten pictures are won. The camera flies along them, every picture begins to shine, and its hero
 * leaps out and flies along. In front of the empty frame behind the tenth everybody squeezes together for a photo, and the photo hangs in that frame.
 * Whoever wants less motion sees the same as still views with soft fades between them.
 * Everything follows from the second `t`, so a press can go to the photo at any time. The times are in ending-times.ts, the places in ending-places.ts.
 */
import { BufferAttribute, BufferGeometry, Color, Mesh, PerspectiveCamera, ShaderMaterial, Vector3, type Object3D } from "three";
import { STEP, type BossId, type GameState, type LevelSetup, type ScenePart, type Tier, type Unit, type V3, type WorldId } from "../../contract.ts";
import { WORLDS } from "../../worlds/index.ts";
import { photo } from "../cast/photo.ts";
import { calm } from "../kit.ts";
import { makeCast } from "../parts.ts";
import { createConfetti } from "./confetti.ts";
import { CHILD_ENDS, CHILD_TURNS, flight, FREE, HOLD, LEAD, LEAD_TALL, PAL_ENDS, PAL_LOOKS, PAL_TURNS, placesFor, QUIET } from "./ending-places.ts";
import { ENDING as T, landAt, leapAt, shineAt } from "./ending-times.ts";

const clamp = (x: number) => Math.max(0, Math.min(1, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, part = (t: number, from: number, long: number) => clamp((t - from) / long);
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** So much wider the group stands before it squeezes together. */
const LOOSE = 1.2;
/** The least way of the camera from the wall, on the way and before the group. */
const FAR = 10.6, CLOSE = 9.5, /** So far out of the wall the group stands. */ OUT = 2.6;
/** The still views of the calm ending: the picture in the middle of each, and the seconds when one fades into the next. The fourth is the group, the fifth the photo. */
const STILLS = [1, 4, 8], CUTS = [shineAt(3) - 0.05, shineAt(6) - 0.05, T.gather - 0.1, T.aside + 0.55], FADE = 0.28;
/** The flash is a short and gentle brightening, because a white screen hurts the eyes in a dark room. */
const FLASH = { much: 0.1, calm: 0.05, rise: 0.08, fall: 0.6 }, BRIGHT = new Color(1.6, 1.45, 1.2), DARK = new Color(0.006, 0.006, 0.014);

export type Ending = {
  /** Its heroes are drawn from here, beside those of the museum. */
  root: Object3D[];
  /** Where the camera stands and looks at second `t`. Call it before `frame`. */
  view(t: number, aspect: number, flat: number, eye: Vector3, aim: Vector3): void;
  /** How bright picture `i` is, 0 to 1, how much it gleams just now, and how long ago its hero leaped out (below 0: not yet, or never). */
  lit(i: number, t: number): number; gleam(i: number, t: number): number; leaped(i: number, t: number): number;
  /** The state that the shades on the ground follow too. */
  state: GameState;
  frame(dt: number, t: number, time: number): void;
  /** Takes the photo: everybody holds still, and `draw` draws the room with this camera. What it draws last is the photo. */
  pose(time: number, draw: (lens: PerspectiveCamera) => void): void;
  dispose(): void;
};

/** `worlds`: the pictures of the room, the first one hangs at `from`. `space`: meters from picture to picture. */
export async function createEnding(tier: Tier, worlds: WorldId[], from: number, space: number, finale = false): Promise<Ending> {
  const heroes: BossId[] = worlds.map((w) => WORLDS[w]!.boss), { broad: BROAD, tall: TALL } = placesFor(heroes), /** Where the photo will hang. */ last = from + worlds.length * space, still = calm(), cast: ScenePart = await makeCast();
  const setup: LevelSetup = { world: worlds[0], round: 1, seed: 1, pals: PAL_LOOKS.length, losses: 0, help: 0, team: ["lamine", "sprinkle", ...heroes] };
  await cast.prepare(setup, WORLDS[setup.world]!, tier);
  const unit = (id: number, kind: Unit["kind"], look = 0): Unit => ({ id, side: "hero", kind, pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, act: "idle", t: 0, dur: 0, look });
  const children = [unit(1, "lamine"), unit(2, "sprinkle")], bosses = heroes.map((k, i) => unit(10 + i, k)), pals = PAL_LOOKS.map((look, i) => unit(90 + i, "pal", look));
  /** Whoever flies ahead lands first, so nobody flies through another one. */
  const right = (id: BossId) => (BROAD.heroes[id] ?? FREE)[0], turn = heroes.map((id, i) => heroes.filter((x, k) => right(x) > right(id) || (right(x) === right(id) && k < i)).length);
  // `won`: all of them look into the camera.
  const state: GameState = { setup, phase: "won", time: 0, phaseT: 0, wave: 1, waves: 1, units: [], active: 1, partner: 2, ball: { pos: [0, 0, 0], vel: [0, 0, 0], state: "ready", back: 1 }, bombs: [], patches: [], bombBack: 1, aim: null, button: "none", target: null, warnings: [], props: [], boss: null, jail: { inside: 0, door: 0 }, left: 0, score: { stars: 0, tricks: 0, turned: 0, caught: 0 }, hint: null, events: [] };

  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const veil = new ShaderMaterial({ vertexShader: "void main() { gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "uniform float uMuch; uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, uMuch); }", uniforms: { uMuch: { value: 0 }, uInk: { value: BRIGHT } }, transparent: true, depthTest: false, depthWrite: false });
  const front = new Mesh(g, veil), confetti = createConfetti(); front.name = "veil"; front.frustumCulled = false; front.renderOrder = 99;
  const lens = new PerspectiveCamera(34, 1.6, 0.1, 60); { const wide = Math.max(4.55 * 1.6, BROAD.side * 2 + 0.7, (BROAD.top + 0.5) * 1.6), middle = Math.max(1.62, BROAD.top / 2 + 0.05); lens.position.set(last, middle + 0.13, 2 + wide / 1.6 / 2 / Math.tan(17 * Math.PI / 180)); lens.lookAt(last, middle, 2); } lens.updateMatrixWorld();
  /** Meters that the view shows on the way and of the group, and how high it looks at the group. */
  const VIEW = { broad: { room: 9, group: Math.max(8, BROAD.side * 2 + 1.5), high: Math.max(1.9, BROAD.top / 2 + 0.05) }, tall: { room: 6.6, group: Math.max(5.1, TALL.side * 2 - 0.4), high: Math.max(2.45, TALL.top / 2) } };
  let tall = false, places = BROAD;

  /** The middle of the view on its way along the hall. It passes a picture just after its hero has leaped out. Slow at both ends, steady between. */
  const along = (t: number) => { const begin = shineAt(0) + 0.1, k = part(t, begin, shineAt(worlds.length) + 0.6 - begin), e = 0.14, v = 1 / (1 - e); return from + (last - from) * (k < e ? v * k * k / (2 * e) : k > 1 - e ? 1 - v * (1 - k) ** 2 / (2 * e) : v * (k - e / 2)); };
  const flying = (slot: V3, i: number, t: number): V3 => [along(t) + slot[0], slot[1] + 0.12 * Math.sin(t * 2.6 + i * 1.7), slot[2]];
  const atPhoto = (p: V3): V3 => [last + p[0], p[1], p[2]];
  /** His place in the group: before and after they squeeze together, and after they stepped aside. */
  function inGroup(spot: V3, t: number, away: V3): V3 {
    const k = part(t, T.squeeze, T.close), wide = LOOSE + (1 - LOOSE) * soft(k), at: V3 = [last + spot[0] * wide, spot[1] + (still ? 0 : Math.sin(Math.PI * k) * 0.16), spot[2]], go = still ? Number(t >= CUTS[3]) : soft(part(t, T.aside, T.still - T.aside)); return go ? mix(at, away, go) : at;
  }
  function put(u: Unit, pos: V3, heading: number, act: Unit["act"], dt: number): void {
    u.vel = dt > 0 ? [(pos[0] - u.pos[0]) / dt, (pos[1] - u.pos[1]) / dt, (pos[2] - u.pos[2]) / dt] : [0, 0, 0]; u.pos = pos; u.heading = heading; if (u.act !== act) { u.act = act; u.t = 0; } else u.t += dt; state.units.push(u);
  }
  /** Facing us, turned a little to the middle. After the photo everybody looks at the wall. */
  const facing = (x: number, t: number, end = -x * 0.13) => { const from = Math.PI + x * 0.05; return from + (end - from) * (still ? Number(t >= CUTS[3]) : soft(part(t, T.aside, 0.5))); };
  const happy = (t: number, i: number, quiet = false): Unit["act"] => (!quiet && t > T.cheer + (i % 3) * 0.1 && t < T.aside ? "cheer" : !still && t >= T.aside && t < T.still ? "move" : "idle");
  /** Along the hall they look where they fly, a little to us. */
  const AHEAD = 1.95;
  function stand(t: number, dt: number): void {
    state.units.length = 0; if (still && t < CUTS[2]) return;
    children.forEach((u, i) => { const k = still ? 1 : soft(part(t, T.children + i * 0.08, T.way)), at = mix(flying((tall ? LEAD_TALL : LEAD)[i], i, t), inGroup(places.children[i], t, atPhoto(CHILD_ENDS[i])), k); put(u, at, k < 1 ? AHEAD + (Math.PI - AHEAD) * k : facing(places.children[i][0], t, CHILD_TURNS[i]), k < 1 ? "move" : happy(t, 0), dt); });
    bosses.forEach((u, i) => {
      if (!still && t < leapAt(i)) return; const id = heroes[i], spot = places.heroes[id] ?? FREE, k = still ? 1 : part(t, leapAt(i), T.air), join = still ? 1 : soft(part(t, landAt(turn[i]) - T.way, T.way));
      let at = flying(flight(BROAD, id, tall), i, t); if (k < 1) { at = mix([from + i * space, 1.1, -1.1], at, k); at[1] += Math.sin(Math.PI * k) * 0.9; }
      if (join > 0) { at = mix(at, inGroup(spot, t, [last + spot[0] * 0.8 + (Math.sign(spot[0]) || 1) * 5.2, 0.2 + spot[1] * 0.5, spot[2] - 0.6]), join); at[1] += Math.sin(Math.PI * join) * 0.3; }
      put(u, at, k < 0.6 ? Math.PI : join < 1 ? AHEAD + (Math.PI - AHEAD) * join : facing(spot[0], t), k < 1 ? "swapIn" : join < 1 ? "move" : happy(t, i, QUIET.includes(id)), dt);
    });
    pals.forEach((u, i) => { const k = still ? 1 : part(t, T.pals + i * T.pal, 0.35); if (!k) return; const at = inGroup(places.pals[i], t, atPhoto(PAL_ENDS[i])); at[1] += (k - 1) * 1.3 + Math.sin(Math.PI * k) * 0.45; put(u, at, facing(places.pals[i][0], t, PAL_TURNS[i]), happy(t, i), dt); });
  }
  /** What lies over the whole view: the flash, and the soft fades of the calm ending. */
  function cover(t: number): void {
    const fade = still ? Math.max(1 - soft(t / FADE), ...CUTS.map((c) => 1 - soft(Math.abs(t - c) / FADE))) : 0, bright = t < T.flash ? 0 : (still ? FLASH.calm : FLASH.much) * soft((t - T.flash) / FLASH.rise) * (1 - soft(part(t, T.flash + FLASH.rise, FLASH.fall)));
    veil.uniforms.uMuch.value = Math.max(fade, bright); veil.uniforms.uInk.value = fade > bright ? DARK : BRIGHT; front.visible = fade > 0 || bright > 0;
  }

  return {
    root: [cast.root as Object3D, front, confetti.mesh], state,
    view(t, aspect, flat, eye, aim) {
      tall = aspect < 1; places = tall ? TALL : BROAD; const size = tall ? VIEW.tall : VIEW.broad, group = Math.max(CLOSE, OUT + size.group / flat / aspect);
      // Come closer to the final print so all the faces around its border can be seen.
      const photoFar = Math.max(finale ? 2.7 : 4.7, (finale ? 3.9 : 6.6) / aspect) / flat + 0.2;
      if (still) {
        const n = CUTS.filter((c) => t >= c).length;
        if (n < 3) { eye.set(from + STILLS[n] * space, 2.25, Math.min(20, (2 * space + 3.6) / flat / aspect)); aim.set(eye.x, 2.1, 0); }
        else if (n === 3) { eye.set(last, 2.25, group); aim.set(last, size.high, 0); } else { eye.set(last, 2, photoFar); aim.set(last, 1.95, 0); }
        return;
      }
      const there = soft(part(t, T.gather - 0.7, 1.5)), way = Math.max(FAR, size.room / flat / aspect), x = along(t), run = soft(part(t, 0.7, 0.9)) * (1 - soft(part(t, T.gather - 0.9, 1.1))) * (tall ? 0.5 : 1), near = soft(part(t, T.squeeze - 0.4, 1.6)) * 0.4;
      // While it flies it looks a little ahead. In the end it stands where the gallery looks at a picture.
      eye.set(x - 1.6 * run, 2.25, way + (group - way) * there + 0.2 - near); aim.set(x + 1.5 * run, 2 + (size.high - 2) * there, 0);
      const k = soft(part(t, T.aside + 0.1, T.still - T.aside)); eye.z += (photoFar - eye.z) * k; eye.y += (2 - eye.y) * k; aim.y += (1.95 - aim.y) * k;
    },
    lit: (i, t) => 0.16 + 0.84 * soft(part(t, shineAt(i), 0.3)),
    gleam: (i, t) => soft(part(t, shineAt(i), 0.22)) * (1 - soft(part(t, shineAt(i) + 0.45, 0.9)) * 0.75),
    leaped: (i, t) => (still ? -1 : t - leapAt(i)),
    frame(dt, t, time) { photo.on = t >= T.cheer && t < T.aside; state.time += dt; stand(t, dt); cast.frame(dt, state, [], 1, time); cover(t); confetti.frame(still ? -1 : t, last, tall ? 2.6 : 4.4); },
    pose(time, draw) {
      photo.on = true; places = BROAD; front.visible = confetti.mesh.visible = false; const short = STEP * 3;
      // The first drawing tells the heroes where the camera is, so that they look into it.
      for (let i = 0; i <= 12; i++) { state.time += short; stand(T.flash - 0.001, short); for (const u of state.units) u.t = HOLD[u.kind] ?? 0; cast.frame(short, state, [], 1, time + i * short); if (i === 0) draw(lens); } draw(lens);
    },
    dispose() { photo.on = false; cast.clear(); confetti.dispose(); g.dispose(); veil.dispose(); },
  };
}
