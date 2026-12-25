/** One material for all glass, stones and lead of the glass sea. Glass lets the light through: it is brightest against the light, and the waves above move in it. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { GameEvent, Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { TILES, WATER } from "./tiles.ts";

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SPONGES]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying vec2 vKind;
void main() {
  vW = position;
  // uSwing: middle of a sponge (x, z), how much it is pressed now, and its height. It gets flat and wide, and swings back.
  if (aKind.x < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .22 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${TILES}
${WATER}
uniform sampler2D uGlass; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying vec2 vKind;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n;
  if (vKind.x > .5) {
    vec4 pane = texture2D(uGlass, vM); if (pane.a < .5) discard; float lead = 1. - smoothstep(.02, .10, max(pane.r, max(pane.g, pane.b))), net = waterNet(vW.xy * .8 + vW.z * .6);
    vec3 glass = pane.rgb * vTint.rgb; float against = .55 + .45 * max(dot(-v, uKey), 0.);
    col = glass * (uFillUp * .5 + uFront * .15 + uKeyColor * against * (.42 + .75 * net) + vKind.y * .12); col = mix(col, vec3(.05, .07, .12) * shadeLight(vW, n), lead) + skyMirror(reflect(-v, n), .35) * mix(.03, .10, lead);
  } else {
    vec2 dx = dFdx(vM), dy = dFdy(vM), px = max(abs(dx) + abs(dy), vec2(1e-4)); Stone s = wallStone(vM, floor(vTint.b * 40.)); float far = smoothstep(.3, 1., max(px.x / LEN, px.y / ROW)), stone = stoneCover(s, px), a = s.id;
    vec3 own = vTint.rgb * (.76 + .48 * fract(a * 57.3)) * mix(vec3(.92, 1.02, 1.06), vec3(1.07, 1., .9), fract(a * 91.7)); own *= 1. + .12 * streaks(s); own = mix(own, vec3(.80, .93, .88), step(.92, a) * .5); own = mix(own, vTint.rgb, far);
    vec3 t = normalize(cross(vec3(0., 1., .001), n)), u = cross(n, t); vec2 lean = stoneLean(s) * (1. - far) * stone * 1.6; n = normalize(n - t * lean.x - u * lean.y);
    col = mix(vec3(.30, .36, .38), own, stone) * (shadeLight(vW, n) + uKeyColor * waterNet(vW.xz + vW.y * .5) * .22 * max(n.y + .3, 0.)) + stone * skyMirror(reflect(-v, n), .3) * .08;
  }
  // The great window is the lamp of this world: no haze lies over it.
  col *= vTint.a; gl_FragColor = vec4(vKind.y > .5 ? shadeGrade(col) : shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (glass: Texture, sponges: readonly Solid[]) => new ShaderMaterial({ name: "glass and stones", defines: { SPONGES: Math.max(1, sponges.length) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGlass: { value: glass }, uSwing: { value: sponges.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });

/** Lets a sponge swing when a crook, a hero or the ball bounces off it. */
export function createSwing(material: ShaderMaterial): (dt: number, events: GameEvent[]) => void {
  const all = material.uniforms.uSwing.value as Vector4[], since = all.map(() => 9);
  return (dt, events) => {
    for (const e of events) if (e.type === "bounce" || e.type === "ballBounce") { const i = all.reduce((best, s, k) => (Math.hypot(s.x - e.pos[0], s.y - e.pos[2]) < Math.hypot(all[best].x - e.pos[0], all[best].y - e.pos[2]) ? k : best), 0); if (Math.hypot(all[i].x - e.pos[0], all[i].y - e.pos[2]) < 3) since[i] = 0; }
    all.forEach((s, i) => { since[i] += dt; s.z = Math.exp(-since[i] * 4) * Math.cos(since[i] * 19) * Math.min(1, since[i] * 14); });
  };
}
