/**
 * The four drum pads. Each has a word: its color, its picture on the skin, and the same picture on a sign that always turns to the camera, with a ring of lamps around it.
 * In the waves they are things of the level (state.idea) that sound once and then rest. At the boss they are his parts: they light up when he sings, stay lit after a right answer, and get up on four short legs to change places.
 * This is the only place that reads where a drum is. The floor takes its light from the same values.
 */
import { Color, Mesh, Vector3, Vector4, type Texture } from "three";
import type { GameEvent, GameState } from "../../../contract.ts";
import { CORNERS, PADS, PAD_R } from "../../../worlds/songland.ts";
import { fireSurface, glaze } from "./glaze.ts";
import { flower, wordDetail, PINE, WOOD } from "./paint.ts";
import { Kiln, KIND, WORDS, dye, put, round, scaled } from "./kiln.ts";

/** uPad: x, z, how high it hops, how it leans. uPadLight: x light of the lamps 0 to 1, y how far the skin is pressed, z and w the ring that runs out: radius and strength. uPadMood: x rested 0 to 1, y wrong 0 to 1, z a wink of the sign. uHush: how dark the floor is while he sings, 0 to 1. */
export type DrumLight = { uPad: { value: Vector4[] }; uPadLight: { value: Vector4[] }; uPadColor: { value: Vector3[] }; uPadMood: { value: Vector4[] }; uHush: { value: number } };
export const drumLight = (): DrumLight => ({ uPad: { value: CORNERS.map(([x, , z]) => new Vector4(x, z, 0, 0)) }, uPadLight: { value: PADS.map(() => new Vector4()) }, uPadColor: { value: WORDS.map((w) => new Vector3(...dye(w.color))) }, uPadMood: { value: PADS.map(() => new Vector4(1, 0, 0, 0)) }, uHush: { value: 0 } });

const CREAM = "#f8efdb", GOLD = "#e0a92e";
/** `free` of a point: 0 body, 1 skin, 2 sign, 3 to 6 a leg, 10 and more a lamp of the sign. */
const SIGN_Y = 2.5, LAMPS = 10;
function buildDrums(low: boolean) {
  const on = new Kiln().simplify(low), n = low ? 20 : 40, R = PAD_R;
  WORDS.forEach((word, i) => {
    const at = { bone: i }; on.place();
    on.wheel([0, 0, 0], [[R - 0.12, 0.02], [R + 0.04, 0.05], [R + 0.08, 0.13], [R + 0.03, 0.2], [R - 0.06, 0.22], [R - 0.13, 0.18], [R - 0.15, 0.1]], { ...at, color: CREAM, over: word.dark }, n, (k) => (k > 0.55 && k < 0.8 ? 0.8 : 0));
    for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * Math.PI * 2; on.ball([Math.sin(a) * (R + 0.05), 0.14, Math.cos(a) * (R + 0.05)], [0.12, 0.1, 0.12], { ...at, color: GOLD, kind: KIND.gold }, low ? 6 : 8, low ? 3 : 5); }
    on.wheel([0, 0, 0], [[R - 0.13, 0.13], [R * 0.5, 0.15], [0.001, 0.155]], { ...at, color: word.color, free: 1, kind: KIND.glow }, n);
    // The picture lies in the middle with its feet to the south, and it is raised.
    on.place(put(0, 0.155, 0, 0, 1, -Math.PI / 2)); on.cut(scaled(word.cut, 1.75), 0.1, { ...at, color: CREAM, free: 1, kind: KIND.picture }, 0.03, false);
    wordDetail(on,i,1.75,.05,{...at,color:word.dark,free:1},true);
    on.place();
    // Its sign stands outside, away from the roads.
    on.roll([[0, 0.05, 0], [0, 0.9, 0], [0, SIGN_Y - 0.7, 0]], (k) => 0.085 - 0.02 * k, { ...at, color: WOOD, free: 2 }, 3, 8); on.ball([0, 0.1, 0], [0.26, 0.14, 0.26], { ...at, color: word.dark, free: 2 }, 10, 5);
    on.place(put(0, SIGN_Y, 0)); on.cut(flower(1.035,10,.112),.176,{...at,color:word.dark,free:2},.034);
    on.cut(round(.902,low ? 20 : 32), .22, {...at,color:PINE,free:2},.038,false); on.cut(round(0.74, low ? 16 : 30), 0.27, { ...at, color: word.color, free: 2, kind: KIND.glow }, 0.03, false); on.cut(scaled(word.cut, 1.12), 0.36, { ...at, color: CREAM, free: 2, kind: KIND.picture }, 0.04, false);
    wordDetail(on,i,1.12,.18,{...at,color:word.dark,free:2},true);
    for (let k = 0; k < LAMPS; k++) { const a = (k / LAMPS) * Math.PI * 2; on.ball([Math.sin(a) * 0.83, Math.cos(a) * 0.83, 0.12], [0.075, 0.075, 0.06], { ...at, color: "#fff3cf", over: word.color, free: 10 + k, kind: KIND.glow }, low ? 5 : 6, low ? 3 : 4); }
    on.place(); for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * Math.PI * 2, x = Math.sin(a) * R * 0.72, z = Math.cos(a) * R * 0.72; on.ball([x, -0.2, z], [0.13, 0.3, 0.13], { ...at, color: word.dark, free: 3 + k }, low ? 6 : 8, low ? 3 : 5); on.ball([x, -0.5, z + 0.08], [0.24, 0.13, 0.32], { ...at, color: CREAM, free: 3 + k }, low ? 7 : 10, low ? 4 : 6); }
  });
  return on.done();
}
const HEAD = "uniform vec4 uPad[4], uPadLight[4], uPadMood[4]; uniform float uHush; varying vec2 vPad;";
const MAIN = /* glsl */ `
  int pad = int(aHow.x + .5); float piece = aHow.z; vec4 pa = uPad[pad], pl = uPadLight[pad], pm = uPadMood[pad]; vPad = vec2(aHow.x, piece); float up = pa.z;
  if (piece > .5 && piece < 1.5) p.y -= pl.y * .09 * (1. - dot(p.xz, p.xz) / ${(PAD_R * PAD_R).toFixed(2)});
  if (piece > 2.5 && piece < 9.5) { float leg = piece - 3., swing = sin(uTime * 17. + leg * 3.1416 + float(pad)) * up; p.y = up > .02 ? p.y + max(swing, 0.) * .16 : -.3; p.z += swing * .2; }
  if ((piece > 1.5 && piece < 2.5) || piece > 9.5) {
    vec2 to = normalize(cameraPosition.xz - pa.xy); float grow = 1. + (.16 + .22 * uHush) * pl.x + .06 * pm.z * sin(uTime * 9.), tilt = sin(uTime * 24.) * pm.y * .22 + sin(uTime * 17.) * up * .12; if (p.y > 1.) { p.xy = vec2(p.x, p.y - ${SIGN_Y.toFixed(1)}) * grow + vec2(0., ${SIGN_Y.toFixed(1)}); p.z *= grow; }
    float ct = cos(tilt), st = sin(tilt); p.xy = vec2(p.x * ct - p.y * st, p.x * st + p.y * ct); n.xy = vec2(n.x * ct - n.y * st, n.x * st + n.y * ct);
    p.xz = vec2(p.x * to.y + p.z * to.x, p.z * to.y - p.x * to.x); n.xz = vec2(n.x * to.y + n.z * to.x, n.z * to.y - n.x * to.x); p.x += (pa.x > 0. ? 1. : -1.) * ${(PAD_R + 0.55).toFixed(2)};
  }
  float lean = sin(uTime * 17. + float(pad)) * up * .07; p.y += up * (.42 + .1 * abs(sin(uTime * 17.))) + p.x * lean; p.xz += pa.xy;`;
const SURFACE = /* glsl */ `
  int pad = int(vPad.x + .5); vec4 pl = uPadLight[pad], pm = uPadMood[pad]; float on = pl.x;
  if (kind == ${KIND.glow} && vPad.y > 9.5) { float each = smoothstep(0., 1., on * 1.6 - .3 * fract((vPad.y - 10.) * .37)); col = mix(mix(two, vec3(1.), .25) * .75, one, each); glow = one * each * 2.6; }
  else if (kind == ${KIND.glow}) { float gray = dot(col, vec3(.3, .5, .2)); col = mix(mix(vec3(gray), col, .35) * .62, col, pm.x); glow = one * on * (1.15 + .8 * uHush + .25 * sin(uTime * 14.)); wet = 1.5; }
  else if (kind == ${KIND.picture}) { glow = vec3(1., .96, .86) * on * (.8 + uHush); col *= mix(.72, 1., pm.x); }
  col = mix(col, vec3(.05, .06, .12), pm.y * .55 * step(vPad.y, 1.5)); col *= 1. - .45 * uHush * (1. - on);`;
type Clock = { ring: number; press: number };
export function createDrums(surface: Texture, light: DrumLight, low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, events: readonly GameEvent[]): void; dispose(): void } {
  const g = buildDrums(low), m = glaze(surface, { name: "drums", uniforms: light, head: HEAD, headF: HEAD, main: MAIN, surface: SURFACE, tile: 1.3 }), mesh = new Mesh(g, m), clock: Clock[] = PADS.map(() => ({ ring: 9, press: 0 })), pads = light.uPad.value, lamps = light.uPadLight.value, moods = light.uPadMood.value;
  mesh.name = "drums"; mesh.frustumCulled = false;
  return {
    mesh,
    frame(dt, state, events) {
      const song = state.boss?.id === "lacabaca" ? state.boss : null, idea = song ? null : state.idea, parts = (song ?? idea)?.parts, soft = 1 - Math.exp(-dt * 16);
      for (const e of events) {
        // A tone, sung or played, runs out over the floor.
        if (e.type !== "boss" || (e.what !== "tone" && e.what !== "right")) continue;
        for (let i = 0; i < 4; i++) if (Math.hypot(pads[i].x - e.pos[0], pads[i].y - e.pos[2]) < 1) { clock[i].ring = 0; clock[i].press = 1; }
      }
      light.uHush.value += ((song?.act === "sing" ? 1 : 0) - light.uHush.value) * (1 - Math.exp(-dt * 5));
      for (let i = 0; i < 4; i++) {
        const part = parts?.[i], c = clock[i], up = part?.act === "hop" ? Math.min(1, part.t * 6, Math.max(0, (part.dur - part.t) * 7)) : 0, at = part ? part.pos : CORNERS[i], left = idea?.x[`left${i}`] ?? 1;
        pads[i].set(at[0], at[2], up, 0); c.ring += dt; c.press *= Math.exp(-dt * 7);
        const bright = part?.act === "sing" || part?.act === "good" ? 1 : 0, rested = song ? (song.act === "sing" && !bright ? 0.1 : 1) : left < 1 ? 0.2 + 0.4 * left : 1, l = lamps[i];
        l.x += (bright - l.x) * soft; if (l.x < 0.004) l.x = 0; l.y = c.press; const k = c.ring / 0.7; l.z = 1.6 + 2.9 * (1 - (1 - Math.min(1, k)) ** 2); l.w = k < 1 ? 1 - k : 0;
        const mood = moods[i]; mood.x += (rested - mood.x) * soft; mood.y += ((part?.act === "bad" ? 1 : 0) - mood.y) * soft; mood.z = song ? song.x.ear : left < 1 ? 0 : 1;
      }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
