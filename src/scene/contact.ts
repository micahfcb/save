/**
 * Soft shade on the ground under everything that moves. It tells the player where a flying hero is, so it never gets faint.
 * Below each thing lies a dark round place, and a weaker long one points away from the moon. One draw call for all.
 */
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, ShaderMaterial, type Object3D } from "three";
import type { BossId, GameState } from "../contract.ts";
import { BODY } from "./cast/looks.ts";
import { SHADE, look, shades, shadeUnder } from "./kit.ts";
import { bossSize } from "./size.ts";

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aAt; attribute float aPower; varying vec2 vAt; varying float vR, vPower, vHigh; varying vec3 vW;
void main() {
  vec2 way = -normalize(uKey.xz), side = vec2(-way.y, way.x); vR = aAt.z; vHigh = aAt.w; vPower = aPower;
  float tail = vHigh * .9 + 2.2 * vR; vAt = vec2(mix(-2.9 * vR, tail + 2.9 * vR, position.x), (position.y * 2. - 1.) * 2.9 * vR);
  vec2 p = aAt.xy + way * vAt.x + side * vAt.y; vW = vec3(p.x, .025, p.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uShadeInk; varying vec2 vAt; varying float vR, vPower, vHigh; varying vec3 vW;
void main() {
  float d = length(vAt) / vR, core = (1. - smoothstep(.25, 1.12, d)), from = vHigh * .5, to = vHigh * .9 + 1.5 * vR;
  float t = length(vec2(vAt.x - clamp(vAt.x, from, to), vAt.y)) / vR, tail = (1. - smoothstep(.3, 1.1, t)) * .5;
  // A wide weak veil calms the stones around him, so that he stands out from them.
  float veil = (1. - smoothstep(.7, 2.8, d)) * .34;
  float a = max(max(core * mix(.92, .80, clamp(vHigh * .4, 0., 1.)), tail), veil) * vPower; if (a < .01) discard;
  if (uShadeInk.w > .5) {
    // Printed: a small round patch of dots straight below him, and a short thin one away from the lamp. Never solid black, so that a warning stays stronger.
    vec2 q = mat2(.7986, .6018, -.6018, .7986) * vW.xz / .15; float size = max(length(dFdx(q)), length(dFdy(q))), wide = clamp(size, .02, .5), dense = max(.72 * (1. - smoothstep(.55, 1.25, d)), .30 * (1. - smoothstep(.2, .8, t)));
    a = mix(smoothstep(-wide, wide, dense - (.5 - .25 * (cos(6.2832 * q.x) + cos(6.2832 * q.y)))), dense, smoothstep(.28, .6, size)) * smoothstep(0., .06, dense) * .94 * vPower;
  }
  #ifndef TONE_MAPPING
  // The wide-range picture is blended before the tone curve. There a bright floor would shine through, so it needs more to look the same.
  a = 1. - pow(1. - a, 2.2);
  #endif
  gl_FragColor = shadeBlend(vec4(uShadeInk.rgb * a, a), vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Contact = { root: Object3D; frame(state: GameState | null, alpha: number): void; dispose(): void };
/** Half the width of the shade of each kind of unit. */
const WIDTH: Record<string, number> = { lamine: 0.62, sprinkle: 0.56, pal: 0.52, sneak: 0.5, shield: 0.62, dasher: 0.46, grabber: 0.68 };

export function createContact(): Contact {
  const most = shades.list.length, g = new InstancedBufferGeometry(), at = new InstancedBufferAttribute(new Float32Array(most * 4), 4), power = new InstancedBufferAttribute(new Float32Array(most), 1);
  at.setUsage(DynamicDrawUsage); power.setUsage(DynamicDrawUsage);
  g.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aAt", at); g.setAttribute("aPower", power);
  const m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...look }, transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new Mesh(g, m); mesh.name = "contact"; mesh.frustumCulled = false; mesh.renderOrder = 1;
  return {
    root: mesh,
    frame(state) {
      if (state) {
        for (const u of state.units) if (u.act !== "jailed" && u.carriedBy === undefined) shadeUnder(u.pos, (WIDTH[u.kind] ?? BODY[u.kind as BossId].wide ?? 0.6) * (u.act === "squashed" || u.act === "flat" ? 1.35 : 1));
        if (state.ball.state !== "ready") shadeUnder(state.ball.pos, 0.3); for (const b of state.bombs) shadeUnder(b.pos, 0.28);
        if (state.boss && state.boss.act !== "jailed") shadeUnder(state.boss.pos, (bossSize[state.boss.id]?.shade ?? 1.7) * state.boss.size, 0.9);
      }
      for (let i = 0; i < shades.n; i++) { const s = shades.list[i]; at.setXYZW(i, s.x, s.z, s.r, s.high); power.setX(i, s.power); }
      g.instanceCount = shades.n; at.needsUpdate = power.needsUpdate = true; shades.n = 0;
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
