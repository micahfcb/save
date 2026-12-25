/** Lava, made by hand: one ribbon of crumpled foil and glossy paint over warm lamps, with a dark skin at its edges. It creeps down the steps of the volcano. */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Mesh, ShaderMaterial, Vector3, type Texture } from "three";
import type { V3 } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";

const VERTEX = /* glsl */ `${SHADE}
attribute vec2 aMeter; varying vec3 vW, vN; varying vec2 vFlow;
void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = normal; vFlow = aMeter; gl_Position = projectionMatrix * viewMatrix * q; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uGrain; varying vec3 vW, vN; varying vec2 vFlow;
void main() {
  // vFlow.x is -1 to 1 across, vFlow.y meters along. The middle runs faster than the edges. The folds of the foil move with it, slowly.
  float side = abs(vFlow.x), run = vFlow.y - uTime * .16; vec2 p = vec2(vFlow.x * .22, run * .075);
  vec4 a = texture2D(uGrain, p), g = texture2D(uGrain, p * vec2(1.7, 2.6) + a.rr * .12);
  float heat = .98 - side * 1.05 + (a.r - .5) * 1.5 + (g.r - .5) * .7, skin = 1. - smoothstep(.16, .34, heat);
  vec3 col = mix(vec3(.62, .035, .005), vec3(1.5, .24, .010), smoothstep(.25, .62, heat)); col = mix(col, vec3(2.7, 1.15, .13), smoothstep(.66, 1.15, heat)); col = mix(col, vec3(.085, .022, .022), skin * .92);
  vec3 n = normalize(vN), x = dFdx(vW), y = dFdy(vW), view = normalize(cameraPosition - vW); float h = g.a * .16 + a.a * .22 + skin * .05; vec3 u = cross(y, n), v = cross(n, x); float k = dot(x, u); n = normalize(abs(k) * n - sign(k) * (dFdx(h) * u + dFdy(h) * v));
  vec3 r = reflect(-view, n); col *= .82 + .3 * g.a; col += uKeyColor * (smoothstep(.90, .96, dot(r, uKey)) * .55 + .06 * smoothstep(.2, .9, r.y));
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** A stream along a line of places, with its half width at each of them. The middle stands higher than the edges. */
export type Stream = { at: V3; half: number }[];
export function createLava(streams: Stream[], grain: Texture): { mesh: Mesh; dispose(): void } {
  const place: number[] = [], normal: number[] = [], meter: number[] = [], index: number[] = [], ACROSS = 8, FINE = 4, Y = new Vector3(0, 1, 0);
  for (const line of streams) {
    const curve = new CatmullRomCurve3(line.map((q) => new Vector3(...q.at)), false, "centripetal"), rows = (line.length - 1) * FINE, at = new Vector3(), along = new Vector3(), side = new Vector3(), up = new Vector3(), last = new Vector3(); let run = 0;
    for (let i = 0; i <= rows; i++) {
      const k = i / rows, f = Math.min(line.length - 2, Math.floor(i / FINE)), t = i / FINE - f, soft = t * t * (3 - 2 * t), left = rows - i;
      curve.getPoint(k, at); curve.getTangent(k, along); side.crossVectors(along, Y).normalize(); up.crossVectors(side, along).normalize(); if (i) run += at.distanceTo(last); last.copy(at);
      // The end is round.
      const half = (line[f].half * (1 - soft) + line[f + 1].half * soft) * Math.sqrt(Math.min(1, (left + 0.05) / FINE)), thick = Math.min(0.42, half * 0.45);
      for (let j = 0; j <= ACROSS; j++) {
        const q = j / ACROSS * 2 - 1, w = half * (1 + 0.10 * Math.sin(run * 1.9 + (q > 0 ? 1 : 4)) * Math.abs(q)), lift = thick * Math.sqrt(1 - Math.abs(q) ** 2.6), lean = q * Math.abs(q) * 1.3;
        for (const c of ["x", "y", "z"] as const) { place.push(at[c] + side[c] * w * q + up[c] * lift); normal.push(side[c] * lean + up[c] * Math.sqrt(1.02 - q * q)); } meter.push(q, run);
        if (i && j) { const z = place.length / 3 - 1, o = ACROSS + 1; index.push(z - o - 1, z - o, z, z - o - 1, z, z - 1); }
      }
    }
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(place), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3)); g.setAttribute("aMeter", new BufferAttribute(new Float32Array(meter), 2)); g.setIndex(index); g.computeBoundingSphere();
  const m = new ShaderMaterial({ name: "lava", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGrain: { value: grain } } }), mesh = new Mesh(g, m); mesh.name = "lava"; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
