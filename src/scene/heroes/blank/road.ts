/** The road of wet paint that his power rolls out: four bands side by side, each with its shape, a black outline round it and a big paint roller at its front. It dries away at the end. */
import { BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import type { PowerShot } from "../../../contract.ts";
import { ROAD } from "../../../sim/powers/blank.ts";
import { SHADE, look } from "../../kit.ts";

const ROLL = 0.42;
export type Roads = { mesh: Mesh; show(shots: readonly PowerShot[], time: number): void; dispose(): void };
export function createRoads(): Roads {
  const p: number[] = [], n: number[] = [], own: number[] = [], index: number[] = [], rows = 28;
  // own.y 0: the road, own.x how far along. 1: the roller. 2: its handle.
  for (let i = 0; i <= rows; i++) for (const side of [-1, 1]) { p.push(side * (ROAD.wide + 0.14), 0.07, 0); n.push(0, 1, 0); own.push(i / rows, 0); }
  for (let i = 0; i < rows; i++) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  const add = (g: BufferGeometry, kind: number) => { const at = g.getAttribute("position"), nn = g.getAttribute("normal"), first = p.length / 3; for (let i = 0; i < at.count; i++) { p.push(at.getX(i), at.getY(i), at.getZ(i)); n.push(nn.getX(i), nn.getY(i), nn.getZ(i)); own.push(0, kind); } for (let i = 0; i < g.index!.count; i++) index.push(first + g.index!.getX(i)); g.dispose(); };
  add(new CylinderGeometry(ROLL, ROLL, ROAD.wide * 2, 18).rotateZ(Math.PI / 2), 1);
  add(new CylinderGeometry(0.07, 0.07, 1.5, 8).translate(0, 0.75, 0).rotateX(-0.9), 2);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3)); g.setAttribute("aOwn", new BufferAttribute(new Float32Array(own), 2)); g.setIndex(index);
  /** Where it begins, its heading; its length, how much of it is still there, seconds, how large the roller is. */
  const lane = new Vector4(), now = new Vector4(0, 1, 0, 0), m = new ShaderMaterial({ name: "paint road", side: DoubleSide, uniforms: { ...look, uLane: { value: lane }, uNow: { value: now } }, vertexShader: `attribute vec2 aOwn; uniform vec4 uLane, uNow; varying vec3 vW, vN; varying vec2 vM; varying float vKind;
    void main() { float s = sin(uLane.w), c = cos(uLane.w); vec3 q, nn = normal; vKind = aOwn.y;
      if (aOwn.y < .5) { float along = aOwn.x * uNow.x; q = vec3(position.x, .05 + .02 * sin(along * 2.), along); vM = vec2(position.x, along); }
      else { float a = aOwn.y < 1.5 ? uNow.x / ${ROLL.toFixed(2)} : 0., sa = sin(a), ca = cos(a); q = position; vM = vec2(position.x, atan(position.y, position.z));
        q = vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca) * uNow.w; nn = vec3(nn.x, nn.y * ca - nn.z * sa, nn.y * sa + nn.z * ca); q += vec3(0., ${ROLL.toFixed(2)} * uNow.w, uNow.x); }
      vec2 w = vec2(q.x * c + q.z * s, q.x * s - q.z * c); vW = vec3(uLane.x + w.x, uLane.y + q.y, uLane.z + w.y); vN = vec3(nn.x * c + nn.z * s, nn.y, nn.x * s - nn.z * c); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    uniform vec4 uNow; varying vec3 vW, vN; varying vec2 vM; varying float vKind;
    vec3 band(float i) { return i < .5 ? vec3(1., .045, .075) : i < 1.5 ? vec3(1., .58, .006) : i < 2.5 ? vec3(.012, .25, 1.) : vec3(.028, .52, .07); }
    /** Heart, star, drop, leaf: 1 inside. q: about -1 to 1. */
    float sign4(float i, vec2 q) { float d;
      if (i < .5) { q.x = abs(q.x); d = q.y > .1 ? length(q - vec2(.38, .22)) - .44 : dot(q - vec2(0., -.78), normalize(vec2(.8, -.62))); }
      else if (i < 1.5) { float a = atan(q.x, q.y), k = abs(fract(a / 1.2566 + .5) - .5) * 2.; d = length(q) - mix(.85, .4, k); }
      else if (i < 2.5) d = q.y < .0 ? length(q - vec2(0., -.2)) - .52 : max(abs(q.x) - .5 * (1. - q.y / .85), q.y - .85);
      else d = max(length(q - vec2(.45, -.45)), length(q + vec2(.45, -.45))) - .95;
      float w = max(fwidth(d), .02); return 1. - smoothstep(-w, w, d); }
    void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW), ink = vec3(.028, .022, .05), col; if (dot(n, v) < 0.) n = -n;
      float light = clamp(dot(n, uKey) * .62 + .5, 0., 1.), wide = ${ROAD.wide.toFixed(2)}, x = vM.x + (vKind < .5 ? .07 * sin(vM.y * 2.3) + .03 * sin(vM.y * 6.1) : 0.), k = (x + wide) / (wide * .5), i = clamp(floor(k), 0., 3.);
      if (vKind > 1.5) col = ink;
      else {
        col = band(i) * (.75 + .35 * light);
        if (vKind < .5) {
          // Stripes of the brush, one shape after the other, and it dries from its beginning.
          col *= .9 + .14 * sin(x * 40. + sin(vM.y * 1.3)); float cell = (vM.y + i * .35) / 1.4; vec2 q = vec2(fract(k) - .5, fract(cell) - .5) * vec2(2.46, 3.6); col = mix(col, vec3(1., .98, .94), sign4(i, q) * .92);
          col += .3 * pow(max(dot(n, normalize(uKey + v)), 0.), 40.);
          float edge = wide - abs(x), front = uNow.x - vM.y, gone = (1. - uNow.y) * (uNow.x + 1.) - .5 - vM.y + .25 * sin(vM.x * 9.); if (edge < -.09 || gone > 0.) discard; col = mix(col, ink, max(1. - smoothstep(.0, .03, edge), max(1. - smoothstep(.06, .1, front), 1. - smoothstep(.06, .1, vM.y))));
        } else { float end = wide - abs(vM.x); col = mix(col, ink, 1. - smoothstep(.05, .08, end)); col += .25 * smoothstep(.9, .97, dot(n, normalize(uKey + v))); }
      }
      gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "paint road"; mesh.frustumCulled = false;
  return {
    mesh,
    show(shots, time) {
      const s = shots[0]; mesh.visible = !!s; if (!s) return; const wet = s.act === "wet";
      lane.set(s.pos[0], s.pos[1], s.pos[2], s.heading); now.set(Math.max(0.05, s.r), wet ? Math.min(1, Math.max(0, (s.dur - s.t) / 0.45)) : 1, time, wet ? Math.max(0, 1 - s.t / 0.25) : Math.min(1, s.t / 0.12));
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
