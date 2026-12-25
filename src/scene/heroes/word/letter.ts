/** The letter that he throws: it tumbles head over heels, drops of ink hop behind it, and at the end it bursts like in a comic. One draw call. */
import { Vector4, type BufferGeometry } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import type { Model } from "../../cast/pack.ts";
import { drop, Kiln, linear, Muzzle, OVER, spot, step12, thing } from "../shared/body.ts";
import type { HeroPart } from "../types.ts";

const INK = linear("#23212b"), BLUE = linear("#25b4d6"), CREAM = linear("#f8efd8"), MIDDLE = 0.765, TALL = 0.26;
/** Kinds of points: 0 to 3 the letters, 4 drops of ink, 5 the star of the burst. */
function shapes(model: Model, tier: Tier): BufferGeometry {
  const low = tier === "low", k = new Kiln(), g = low ? model.far : model.near, pos = g.getAttribute("position"), nor = g.getAttribute("normal"), part = g.getAttribute("aPart"), bone = g.getAttribute("aBones"), index = g.index!;
  for (let l = 0; l < 4; l++) {
    // The front half of the letter from his chest, and once more as its back.
    const b = model.bones.findIndex((x) => x.name === `f${l}`), at = model.bones[b].pos;
    for (const back of [1, -1]) {
      const seen = new Map<number, number>(), put = (i: number) => { let n = seen.get(i); if (n === undefined) { n = k.point((pos.getX(i) - at[0]) / TALL, (pos.getY(i) - MIDDLE) / TALL, ((pos.getZ(i) - at[2]) * back * 1.7) / TALL, nor.getX(i), nor.getY(i), nor.getZ(i) * back, part.getX(i) === 2 ? INK : BLUE, l, 0); seen.set(i, n); } return n; };
      for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); if (bone.getX(a) !== b) continue; const [p, q, r] = [put(a), put(index.getX(i + 1)), put(index.getX(i + 2))]; if (back > 0) k.tri(p, q, r); else k.tri(p, r, q); }
    }
  }
  for (let i = 0; i < 9; i += low ? 3 : 1) k.add(drop(tier), i % 3 === 1 ? BLUE : INK, 4, i);
  // The star of the burst: three layers, each smaller and nearer to the camera.
  for (const [size, color, z, turn] of [[1.12, INK, 0, 0], [1, BLUE, 0.05, 0], [0.66, CREAM, 0.1, 0.2]] as const) {
    const n = low ? 16 : 22, m = k.point(0, 0, z + 0.03, 0, 0, 1, color, 5, 0), ring = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + turn, r = size * (i % 2 ? 0.62 : 0.94 + 0.12 * Math.sin(i * 2.4)); return k.point(Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.8, color, 5, 0); });
    for (let i = 0; i < n; i++) k.tri(m, ring[i], ring[(i + 1) % n]);
  }
  return k.fire();
}
/** uAt: middle on the ground, radius. uGo: direction x, z, letter, turn of the tumble. uEnd: 0 to 1 of the burst (below 0 before it), step of time, 0 to 1 of the start. */
const RUN = /* glsl */ `
  float kind = aTag.x, burst = uEnd.x; vec3 ahead = vec3(uGo.x, 0., uGo.y), side = vec3(-uGo.y, 0., uGo.x), c = vec3(uAt.x, 0., uAt.z); float R = uAt.w, high = overHead(vec3(uAt.x, uAt.y, uAt.z), R); p = vec3(0., -9., 0.); n = vec3(0., 1., 0.);
  if (kind < 3.5) {
    if (abs(kind - uGo.z) < .5) {
      float a = uGo.w, big = R * uEnd.z * (burst < 0. ? 1. : (1. + .5 * burst) * (1. - smoothstep(.25, .6, burst))), hop = abs(sin(a)) * .30 * R * uEnd.w; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a)); vec3 q = position, w = normal; q.yz = m * q.yz; w.yz = m * w.yz;
      p = c + (side * q.x + vec3(0., 1., 0.) * q.y - ahead * q.z) * big + vec3(0., high + hop, 0.); n = side * w.x + vec3(0., 1., 0.) * w.y - ahead * w.z; glow = .06;
    }
  } else if (kind < 4.5) {
    float i = aTag.y, s1 = fract(sin(i * 12.9) * 43.7), s2 = fract(sin(i * 7.3) * 91.3);
    if (burst < 0.) { float t = fract(uEnd.y * 2.4 + i / 9.), far = t * 1.6 * R; vec3 o = c - ahead * (.35 * R + far) + side * (s1 - .5) * 1.5 * R + vec3(0., .1 + 1.3 * R * sin(3.14159 * min(t * 1.2, 1.)) * (.4 + .6 * s2), 0.); p = o + position * (.12 + .09 * s2) * R * (1. - t) * uEnd.z; }
    else { float a = i / 9. * 6.283 + s1, t = burst; p = c + (side * cos(a) + vec3(0., 1., 0.) * (sin(a) * .8 + .5)) * R * (.7 + 1.5 * sqrt(t)) + vec3(0., high - 1.6 * t * t, 0.) + position * (.16 + .10 * s2) * R * (1. - smoothstep(.4, 1., t)); }
    n = normal; gloss = .8;
  } else if (burst >= 0.) {
    vec3 o = c + vec3(0., high, 0.), see = normalize(cameraPosition - o), x = normalize(cross(vec3(0., 1., 0.), see)), y = cross(see, x); float grow = 1. - (1. - min(burst * 3., 1.)) * (1. - min(burst * 3., 1.)), size = R * 1.55 * (.45 + .75 * grow) * (1. - smoothstep(.62, 1., burst)), a = .25 * uEnd.y; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a)); vec2 q = m * position.xy;
    p = o + (x * q.x + y * q.y) * size + see * (position.z * size - .1); n = normalize(x * normal.x + y * normal.y + see * normal.z); glow = .18;
  }`;

export function createLetter(model: Model): HeroPart {
  const uAt = { value: new Vector4(0, 0, 0, 0.01) }, uGo = { value: new Vector4(0, -1, 0, 0) }, uEnd = { value: new Vector4(-1, 0, 1, 0) }, uHead = { value: new Vector4(0, 0, 0, 0) }, muzzle = new Muzzle(), top = [0, 0, 0];
  const mesh = thing("word letter", shapes(model, "low"), clay({ vertexColors: true, grain: "uv", grainScale: 1.2, rim: 1.6, gloss: 0.45, uniforms: { uAt, uGo, uEnd, uHead }, vertexHead: "attribute vec2 aTag; uniform vec4 uAt, uGo, uEnd;" + OVER, vertexMain: RUN }));
  let last = -1;
  return {
    root: mesh, async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(model, tier); } mesh.visible = true; },
    frame(m, shots, _state, dt, time) {
      const s = shots[0]; mesh.visible = !!s; if (!s) return; const fast = Math.hypot(s.vel[0], s.vel[2]), rolls = s.act === "roll"; if (m) { spot(m, "head", 0, 1.43, 0, top); if (s.id !== last) uHead.value.set(top[0], top[1], top[2], 1); const k = 1 - Math.exp(-9 * dt); uHead.value.x = top[0]; uHead.value.z = top[2]; uHead.value.y += (top[1] - uHead.value.y) * k; } else uHead.value.w = 0;
      last = s.id; const at = muzzle.at(s, 0.16, (out) => { if (!m) return false; const b = model.bones.find((x) => x.name === `r${s.id % 4}`)!.pos; spot(m, `r${s.id % 4}`, b[0], b[1], b[2], out); out[1] -= s.r * 0.92; return true; }); uAt.value.set(at[0], at[1] + s.r * 0.92, at[2], s.r);
      if (rolls) { const x = fast > 0.1 ? s.vel[0] / fast : Math.sin(s.heading), z = fast > 0.1 ? s.vel[2] / fast : -Math.cos(s.heading); uGo.value.set(x, z, s.id % 4, -Math.max(0, s.t - 0.06) * 9.4); } else uGo.value.z = s.id % 4;
      uEnd.value.set(rolls ? -1 : Math.min(1, step12(s.t) / Math.max(0.01, s.dur) + 0.1), step12(time), rolls ? Math.min(1, 0.28 + s.t * 5) : 1, Math.min(1, s.t * 5));
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
