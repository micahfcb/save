/** The wall of the tower far behind everything, and the light in the air: beams from the panes of the dial with dust that floats in them. */
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Mesh, ShaderMaterial, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { DIAL, KEY, WALL } from "./light.ts";

const WALLS = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uGrain; varying vec3 vP;
float hash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  float a = atan(vP.x, vP.z), h = vP.y; vec2 m = vec2(a * ${WALL.r.toFixed(1)}, h); vec3 c;
  if (h > ${(WALL.h - 0.1).toFixed(1)}) c = vec3(.010, .026, .032);
  else {
    // Large old bricks, a row in between is shifted.
    vec2 b = vec2(m.x / 1.45, m.y / .62); b.x += .5 * mod(floor(b.y), 2.); vec2 id = floor(b), f = abs(fract(b) - .5), px = fwidth(b); float gap = max(smoothstep(.465 - px.x, .475 + px.x, f.x), smoothstep(.43 - px.y, .455 + px.y, f.y)), one = hash(id); vec4 g = texture2D(uGrain, m / 5.);
    c = mix(vec3(.017, .062, .070), vec3(.034, .098, .096), one) * (.72 + .55 * g.g); c = mix(c, vec3(.085, .060, .038), step(.90, hash(id + 5.)) * .7); c *= 1. - .62 * gap;
    // Light from the great dial runs along the wall, the lamps make warm pools, and above it gets dark.
    float dial = length(vec2(abs(a) > 1.57 ? (3.14159 - abs(a)) * ${WALL.r.toFixed(1)} : 60., h - ${DIAL.y.toFixed(1)})); c *= .85 + 2.6 * exp(-max(dial - ${DIAL.r.toFixed(1)}, 0.) * .20) * vec3(1.35, 1.05, .70); float post = abs(fract(a * ${(9 / Math.PI).toFixed(4)} * .5 + .25) - .5) * ${(4 * Math.PI * WALL.r / 18).toFixed(2)}; c += c * vec3(3.4, 1.9, .75) * exp(-(post * post + (h - 3.4) * (h - 3.4)) * .10) * 1.1;
    c *= mix(1., .30, smoothstep(12., 30., h));
    // Small arched windows, high on the wall.
    float w = (fract(a * ${(18 / (Math.PI * 2)).toFixed(4)}) - .5) * ${(Math.PI * 2 * WALL.r / 18).toFixed(3)}, top = 17.2 + sqrt(max(0., 1.35 - w * w)) * step(abs(w), 1.16), wide = 1.16; float in1 = step(abs(w), wide) * step(14.2, h) * step(h, top), bars = max(step(abs(w), .07), max(step(abs(h - 15.6), .07), step(abs(h - 17.1), .07)));
    float rim = step(abs(w), wide + .3) * step(13.9, h) * step(h, 17.2 + sqrt(max(0., 2.13 - w * w))); c = mix(c, vec3(.030, .060, .060), rim * (1. - in1)); vec3 day = mix(vec3(1.5, 1.22, .72), vec3(.75, 1.05, 1.02), smoothstep(14., 18.4, h)); c = mix(c, mix(day, vec3(.02, .04, .042), bars), in1);
    c += vec3(.40, .33, .17) * exp(-(w * w * .5 + (h - 16.) * (h - 16.) * .12)) * .30;
  }
  gl_FragColor = vec4(shadeGrade(mix(c, uHazeColor, .10)), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createWall(grain: Texture): { mesh: Mesh; dispose(): void } {
  const g = new CylinderGeometry(WALL.r, WALL.r, WALL.h + 2, 48, 1).translate(0, WALL.h / 2 - 1, 0), m = new ShaderMaterial({ name: "tower wall", side: BackSide, uniforms: { ...look, uGrain: { value: grain } }, vertexShader: "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: WALLS }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}

/** Beams and dust in one mesh, pure light. A beam starts at a pane of the dial and runs down toward the floor. */
export function createBeams(many: number): { mesh: Mesh; dispose(): void } {
  const p: number[] = [], k: number[] = [], index: number[] = []; let seed = 31; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + 0.3, r = i % 3 === 0 ? 2.2 : 5.6, x = Math.cos(a) * r, y = DIAL.y + Math.sin(a) * r, z = DIAL.z + 1, w = 1.0 + roll() * 1.0, long = 27, first = p.length / 3;
    for (const e of [0, 1]) for (const s of [-1, 1]) { const grow = 1 + e * 0.9; p.push(x - KEY[0] * long * e + s * w * grow * 0.8, y - KEY[1] * long * e * 0.55 + s * w * grow * 0.55, z - KEY[2] * long * e * 1.5); k.push(s, e, 0, roll()); } index.push(first, first + 1, first + 3, first, first + 3, first + 2);
  }
  for (let i = 0; i < many; i++) { const x = (roll() - 0.5) * 34, y = 0.6 + roll() * 9, z = -24 + roll() * 36, first = p.length / 3, one = roll(); for (const [s, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, z); k.push(s, e, 1 + roll() * 0.001, one); } index.push(first, first + 1, first + 2, first, first + 2, first + 3); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aKind", new BufferAttribute(new Float32Array(k), 4)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "beams and dust", side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...look }, vertexShader: /* glsl */ `
    attribute vec4 aKind; uniform float uTime; varying vec4 vK; varying vec3 vP;
    void main() { vK = aKind; vec3 p = position; if (aKind.z > .5) { float t = uTime * .13 + aKind.w * 40.; p += vec3(sin(t * 1.3 + aKind.w * 9.) * 1.1, mod(aKind.w * 9. - uTime * .10, 9.) - 4.5, cos(t) * 1.1); p.y = mod(p.y, 9.5) + .3; vec4 v = viewMatrix * vec4(p, 1.); float s = .022 + .030 * fract(aKind.w * 7.); v.xy += aKind.xy * max(s, -v.z * .0011); vP = p; gl_Position = projectionMatrix * v; } else { vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); } }`, fragmentShader: /* glsl */ `
    uniform float uTime; varying vec4 vK; varying vec3 vP;
    void main() { float k; if (vK.z > .5) { k = (1. - smoothstep(.2, 1., length(vK.xy))) * (.55 + .45 * sin(uTime * .9 + vK.w * 60.)) * .85; } else { float s = 1. - vK.x * vK.x; k = s * s * (1. - vK.y) * smoothstep(0., .06, vK.y) * (.070 + .02 * sin(uTime * .3 + vK.w * 20.)) * smoothstep(3., 9., distance(vP, cameraPosition)); } gl_FragColor = vec4(vec3(1., .80, .46) * k, 1.); 
    #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(g, m); mesh.name = "beams"; mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
