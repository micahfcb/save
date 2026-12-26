/** His power to see: a rainbow of trembling strings rolls out before him, gets wider and sweeps the crooks along. At its end it goes up in notes. One draw call, never red or orange. */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import type { HeroPart } from "../types.ts";

/** Strings behind each other, steps of a string, and notes. */
const STRINGS = 5, STEPS = 22, NOTES = 9;
export function createSound(): HeroPart {
  const g = new BufferGeometry(), p: number[] = [], d: number[] = [], index: number[] = [], put = (x: number, y: number, z: number, lane: number, kind: number) => { p.push(x, y, z); d.push(lane, kind); return d.length / 2 - 1; };
  // A string is a flat band that stands up. x: along it, -1 to 1. y: lower or upper edge.
  for (let s = 0; s < STRINGS; s++) for (let i = 0; i <= STEPS; i++) { const a = put((i / STEPS) * 2 - 1, 0, 0, s, 0), b = put((i / STEPS) * 2 - 1, 1, 0, s, 0); if (i) index.push(a - 2, a, b, a - 2, b, b - 2); }
  // A note is a head, a stem and a flag, in the plane of the picture.
  for (let k = 0; k < NOTES; k++) { const mid = put(0, 0, 0, k, 1); for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI * 2, q = put(Math.cos(a) * 0.21, Math.sin(a) * 0.15 + Math.cos(a) * 0.04, 0, k, 1); if (i) index.push(mid, q - 1, q); } const quad = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => { const a = put(x0, y0, 0, k, 1); put(x1, y1, 0, k, 1); put(x2, y2, 0, k, 1); put(x3, y3, 0, k, 1); index.push(a, a + 1, a + 2, a, a + 2, a + 3); }; quad(0.13, 0, 0.21, 0, 0.21, 0.72, 0.13, 0.72); quad(0.13, 0.72, 0.13, 0.5, 0.46, 0.32, 0.46, 0.5); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aData", new BufferAttribute(new Float32Array(d), 2)); g.setIndex(index);
  const uShot = { value: new Vector4() }, uWay = { value: new Vector4() }, m = new ShaderMaterial({ name: "chord", transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, uniforms: { ...look, uShot, uWay }, vertexShader: /* glsl */ `${SHADE}
    attribute vec2 aData; uniform vec4 uShot, uWay; varying vec3 vW, vC; varying vec2 vQ; varying float vA;
    vec3 tone(float i) { return i < .5 ? vec3(.03, .70, .66) : i < 1.5 ? vec3(.06, .26, .95) : i < 2.5 ? vec3(.36, .12, .90) : i < 3.5 ? vec3(.90, .16, .52) : vec3(.95, .86, .58); }
    void main() {
      vec2 ahead = vec2(sin(uShot.w), -cos(uShot.w)), side = vec2(-ahead.y, ahead.x); float r = uShot.z, heap = uWay.x, t = uWay.y; vec3 q; vQ = vec2(position.x, position.y);
      if (aData.y < .5) { float a = position.x, lane = aData.x, on = clamp(t * 9. - lane * .7, 0., 1.), high = (.62 + .15 * lane) * on * (1. - .35 * a * a), shake = sin(a * 9.4 + uTime * (38. + lane * 7.)) * .10 * (1. - a * a), back = -.42 * lane - a * a * r * .42 + shake;
        q = vec3(uShot.x, 0., uShot.y); q.xz += side * a * r * (1. - .05 * lane) + ahead * (back + .5); q.y = .10 + position.y * (.42 + .02 * lane) + high * (.30 + .28 * lane) * 1.1 + heap * 1.2; vC = tone(lane); vA = on * (1. - heap); vQ.x = a; }
      else { float i = aData.x, a = i * 2.4, far = .5 + 2.1 * sqrt(heap); vec3 c = vec3(uShot.x + sin(a) * far * .75, .5 + 2.6 * heap - 1.6 * heap * heap + .5 * mod(i, 3.) * heap, uShot.y + cos(a) * far * .6); float s = heap > 0. ? (1.15 + .4 * mod(i, 2.)) * smoothstep(0., .12, heap) : 0.; vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float w = sin(uTime * 7. + i) * .3; vec2 o = mat2(cos(w), sin(w), -sin(w), cos(w)) * position.xy * s; q = c + right * o.x + up * o.y; vC = tone(mod(i, 5.)); vA = 1. - smoothstep(.65, 1., heap); vQ = vec2(9.); }
      vW = q; gl_Position = vA <= 0. ? vec4(0., 0., 2., 1.) : projectionMatrix * viewMatrix * vec4(q, 1.);
    }`, fragmentShader: /* glsl */ `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW, vC; varying vec2 vQ; varying float vA;
    void main() { float k = 1., edge = 0.; if (vQ.x < 5.) { float y = abs(vQ.y - .5) * 2.; edge = smoothstep(.55, .72, y); k = (1. - smoothstep(.86, 1., y)) * (1. - smoothstep(.82, 1., abs(vQ.x))); } vec3 c = mix(vC, vec3(.02, .02, .10), edge * .85); k *= vA * .95; gl_FragColor = shadeBlend(vec4(c * k, k), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "chord"; mesh.frustumCulled = false; mesh.renderOrder = 4;
  return {
    root: mesh, async prepare() { mesh.visible = true; uWay.value.set(0, 0, 0, 0); },
    frame(_m, shots) { const s = shots.find((x) => x.act === "chord" || x.act === "heap"); mesh.visible = !!s; if (!s) return; uShot.value.set(s.pos[0], s.pos[2], s.r, s.heading); uWay.value.set(s.act === "heap" ? Math.min(1, s.t / s.dur) : 0, s.act === "heap" ? 9 : s.t, 0, 0); },
    clear() { g.dispose(); m.dispose(); },
  };
}
