/** The three balls out of his mouth: each spins and draws a paper streamer, and where it lands it bursts into confetti of grass and chalk. One draw call. */
import { IcosahedronGeometry, Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import { Kiln, linear, Muzzle, OVER, spot, step12, thing } from "../shared/body.ts";
import type { HeroPart } from "../types.ts";

const MOST = 3, CREAM = linear("#fbf4e2"), GRASS = linear("#59b050"), NAVY = linear("#2a56b8"), SKY = linear("#a9cdf4");
/** Kinds of points: 0 ball, 1 streamer (x across, y along), 2 confetti, 3 ring of the burst. */
function shapes(tier: Tier) {
  const k = new Kiln();
  for (let n = 0; n < MOST; n++) {
    k.add(new IcosahedronGeometry(1, tier === "low" ? 2 : 4), CREAM, 0, n);
    for (const back of [1, -1]) { let last: number[] = []; for (let i = 0; i <= 8; i++) { const now = [-1, 1].map((x) => k.point(x, i / 8, back * 0.01, 0, back, 0, i % 4 < 2 ? SKY : CREAM, 1, n)); if (i) { const [a, b] = last, [c, d] = now; if (back > 0) { k.tri(a, b, c); k.tri(b, d, c); } else { k.tri(a, c, b); k.tri(b, c, d); } } last = now; } }
    for (let i = 0; i < 14; i++) { const c = [GRASS, CREAM, NAVY, GRASS, SKY][i % 5], q = [[-1, -0.7], [1, -0.7], [1, 0.7], [-1, 0.7]].map(([x, y]) => k.point(x + i * 10, y, 0, 0, 0, 1, c, 2, n)); k.tri(q[0], q[1], q[2]); k.tri(q[0], q[2], q[3]); k.tri(q[0], q[2], q[1]); k.tri(q[0], q[3], q[2]); }
    const m = 18, two = Array.from({ length: m }, (_, i) => { const a = (i / m) * Math.PI * 2; return [0, 1].map((r) => k.point(Math.cos(a), Math.sin(a), r, 0, 0, 1, CREAM, 3, n)); }); for (let i = 0; i < m; i++) { const [a, b] = two[i], [c, d] = two[(i + 1) % m]; k.tri(a, b, c); k.tri(b, d, c); }
  }
  return k.fire();
}
/** uBall: middle and size of each ball. uWay: direction x, z, 0 to 1 of the burst (below 0 before it), how long the streamer is. */
const RUN = /* glsl */ `
  int which = int(aTag.y + .5); vec4 B = uBall[which]; B.y = overHead(B.xyz, B.w); vec4 W = uWay[which]; float kind = aTag.x, burst = W.z, seed = aTag.y * 1.7; p = vec3(0., -9., 0.); n = vec3(0., 1., 0.); vBall = vec4(position, kind < .5 ? 1. : 0.);
  if (B.w > 0.) {
    vec3 ahead = vec3(W.x, 0., W.y), side = vec3(-W.y, 0., W.x), up = vec3(0., 1., 0.);
    if (kind < .5) {
      if (burst < .35) { float a = -uSpin * 1.6 + seed, s = B.w * (burst < 0. ? 1. : 1. + burst * 1.2); vec3 q = position, w = normal; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a)); q.yz = m * q.yz; w.yz = m * w.yz; float reach = burst < 0. ? 1.18 : .8; p = B.xyz + (side * q.x + up * q.y - ahead * q.z * reach) * s; n = side * w.x + up * w.y - ahead * w.z; gloss = .55; }
    } else if (kind < 1.5) {
      if (burst < .3) { float t = position.y, wave = sin(t * 9. - uSpin * 1.4 + seed) * .16 * t; p = B.xyz - ahead * (B.w * .8 + t * W.w) + up * (wave + position.z) + (side * .55 + up * .83) * position.x * B.w * .55 * (1. - t * .85) + side * .10 * sin(t * 7. - uSpin) * t; n = normalize(up * .55 - side * .83) * sign(normal.y); glow = .25; }
    } else if (kind < 2.5) {
      if (burst >= 0.) {
        float i = floor((position.x + 5.) / 10.), s1 = fract(sin(i * 12.9 + seed) * 43.7), s2 = fract(sin(i * 7.3 + seed) * 91.3), a = i / 14. * 6.283 + s1, t = burst, spin = 9. * t * (s1 + .6); vec2 q = vec2(position.x - i * 10., position.y);
        vec3 e1 = vec3(cos(spin), sin(spin) * .5, sin(spin)), e2 = normalize(vec3(-sin(spin) * .6, 1., cos(spin) * .5)); p = B.xyz + (vec3(cos(a), .55 + .8 * s2, sin(a)) * 1.9 * sqrt(t) - vec3(0., 1.3 * t * t, 0.)) * (.6 + .7 * s1) + (e1 * q.x + e2 * q.y) * .17 * (1. - smoothstep(.6, 1., t)); n = normalize(cross(e1, e2)); glow = .10;
      }
    } else if (burst >= 0.) { vec3 see = normalize(cameraPosition - B.xyz), x = normalize(cross(up, see)), y = cross(see, x); float t = burst, r = B.w * (1.2 + 3.2 * sqrt(t)) + position.z * .11 * (1. - t); p = B.xyz + (x * position.x + y * position.y) * r; n = see; glow = .25; }
  }`;
/** Dark patches where the corners of a twelve-sided die are. */
const PATCH = /* glsl */ `
  if (vBall.w > .5) { vec3 q = normalize(vBall.xyz), a = abs(q); float d = max(max(dot(a, vec3(0., .5257, .8507)), dot(a, vec3(.5257, .8507, 0.))), dot(a, vec3(.8507, 0., .5257))), w = fwidth(d) + .004; base = mix(base, vec3(.028, .075, .26), smoothstep(.930 - w, .930 + w, d)); }`;

export function createBalls(): HeroPart {
  const uBall = { value: Array.from({ length: MOST }, () => new Vector4(0, 0, 0, 0.001)) }, uWay = { value: Array.from({ length: MOST }, () => new Vector4(0, -1, -1, 0)) }, uSpin = { value: 0 }, uHead = { value: new Vector4(0, 0, 0, 0) }, muzzle = new Muzzle(), top = [0, 0, 0];
  const mesh = thing("pitch balls", shapes("low"), clay({ vertexColors: true, grain: "uv", grainScale: 1, rim: 1.4, gloss: 0.3, uniforms: { uBall, uWay, uSpin, uHead }, vertexHead: `attribute vec2 aTag; uniform vec4 uBall[${MOST}], uWay[${MOST}]; uniform float uSpin; varying vec4 vBall;${OVER}`, vertexMain: RUN, fragmentHead: "varying vec4 vBall;", fragmentColor: PATCH }));
  return {
    root: mesh,
    async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(tier); } mesh.visible = true; },
    frame(m, shots, _state, _dt, time) {
      mesh.visible = shots.length > 0; if (!shots.length) return; uSpin.value = time * 14; if (m) { spot(m, "head", 0, 1.46, 0, top); uHead.value.set(top[0], top[1], top[2], 1); } else uHead.value.w = 0;
      for (let i = 0; i < MOST; i++) {
        const s = shots[i], b = uBall.value[i], w = uWay.value[i]; if (!s) { b.w = 0; continue; } const flies = s.act === "ball", fast = Math.hypot(s.vel[0], s.vel[2]);
        // They leave the goal small, and are as big as a real ball after a moment.
        const at = muzzle.at(s, 0.2, (out) => { if (!m) return false; spot(m, "goal", 0, 0.765, 0.06, out); return true; }); b.set(at[0], at[1], at[2], flies ? s.r * (0.42 + 0.28 * Math.min(1, s.t * 9)) : s.r * 0.7); w.set(fast > 0.1 ? s.vel[0] / fast : Math.sin(s.heading), fast > 0.1 ? s.vel[2] / fast : -Math.cos(s.heading), flies ? -1 : Math.min(1, step12(s.t) / Math.max(0.01, s.dur) + 0.12), Math.min(1.5, s.t * 13));
      }
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
