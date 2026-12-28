/** The floor: large jade tiles with painted clouds, and a round mat of bamboo in the middle. Worked out for every pixel, so it is sharp everywhere. */
import { CanvasTexture, CircleGeometry, LinearFilter, Mesh, ShaderMaterial } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { KEY, KITCHEN } from "./light.ts";
import { COOK } from "./stuff.ts";

/** Half the plan in meters. */
const HALF = 32;
/** Shade below everything that stands, and a soft shadow away from the lanterns. */
function paintShade(spec: WorldSpec, side: number): CanvasTexture {
  const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = side; g.fillStyle = "#fff"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF);
  const dx = -KEY[0] / KEY[1], dz = -KEY[2] / KEY[1]; g.lineCap = "round";
  const cast = (x: number, z: number, r: number, h: number, deep: number) => { for (let i = 0; i < 4; i++) { g.filter = `blur(${(side / 520) * (1 + i * 2)}px)`; g.strokeStyle = `rgba(0,0,0,${deep * 0.34})`; g.lineWidth = r * (2.1 - i * 0.1); g.beginPath(); g.moveTo(x, z); g.lineTo(x + dx * h * (1 - i * 0.2), z + dz * h * (1 - i * 0.2)); g.stroke(); } };
  for (const s of spec.solids) cast(s.pos[0], s.pos[2], s.shape.kind === "round" ? s.shape.r : 1, s.h, 1);
  const j = spec.jail; for (const k of [-0.36, -0.12, 0.12, 0.36]) cast(j.pos[0] + k * j.w, j.pos[2] + j.d * 0.2, 1.3, 2.4, 0.6); g.filter = `blur(${side / 90}px)`; g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(j.pos[0] - j.w / 2 - 0.3, j.pos[2] - j.d / 2 - 0.3, j.w + 0.6, j.d + 1.4);
  const t = new CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = LinearFilter; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${KITCHEN}
${COOK}
uniform sampler2D uUnder; varying vec3 vW;
float line(float d, float w, float px) { return 1. - smoothstep(w - px, w + px, abs(d)); }
/** A curl of cloud on a tile: a round head and a tail. */
float curl(vec2 q, float px) { float r = length(q - vec2(-.12, .06)), a = atan(q.y - .06, q.x + .12); float spiral = abs(fract(r * 4.6 - a / 6.28319) - .5) / 4.6; float d = step(r, .36) * (1. - smoothstep(.028 - px, .028 + px, spiral)); float tail = line(length(q - vec2(.10, .55)) - .84, .028, px) * step(q.y, -.10) * step(-.25, q.x) * step(q.x, .42); return max(d, tail); }
void main() {
  vec2 p = vW.xz; float r = length(p), away = distance(vW, cameraPosition); vec3 v = (cameraPosition - vW) / away; float px = length(fwidth(p)) * .7 + 1e-4, near = 1. - smoothstep(18., 48., away);
  // Tiles, each one a little other. Every third one has a cloud.
  vec2 q = p / 2.3 + vec2(.5); vec2 id = floor(q), f = fract(q) - .5; float w = px / 2.3, k = roll(id + 7.); float joint = max(line(.5 - abs(f.x), .018, w), line(.5 - abs(f.y), .018, w)); float corner = abs(f.x) + abs(f.y);
  vec3 jade = mix(vec3(.020, .120, .118), vec3(.036, .172, .150), k) * (.88 + .22 * cloud(p * 1.7)); jade = mix(jade, vec3(.07, .27, .22), step(.93, corner) * .7);
  float turn = floor(roll(id) * 4.) * 1.5708; vec2 g = vec2(f.x * cos(turn) - f.y * sin(turn), f.x * sin(turn) + f.y * cos(turn)); jade = mix(jade, vec3(.11, .33, .27), curl(g * 1.25, w * 1.4) * step(.62, roll(id + 19.)) * .75); vec3 col = mix(jade, vec3(.30, .27, .19), joint * .75); float gloss = 1. - joint; vec3 n = vec3((roll(id + 3.) - .5) * .03, 1., (roll(id + 5.) - .5) * .03);
  // Two brass lines and a band with waves around the arena.
  float band = r - 20.6; if (abs(band) < 1.3) { float a = atan(p.x, p.y) * 24.; vec2 c = vec2(fract(a) - .5, (band + 1.05) / 2.1); float wave = .5 + .5 * sin(length(c) * 34.); col = mix(vec3(.05, .15, .28), vec3(.62, .60, .48), step(.5, wave) * step(length(c), .92) * .8); } col = mix(col, vec3(.80, .54, .20), max(line(abs(band) - 1.2, .09, px), 0.));
  // The mat: rings of plaited bamboo, darker toward its edge.
  float mat = 1. - smoothstep(11.6 - px, 11.6 + px, r); if (mat > 0.) { float a = atan(p.x, p.y); vec4 b = plaited(p + vec2(0., .2), vec3(.50, .325, .150), .62); float ring = line(r - 11.2, .34, px) + line(r - 7.9, .10, px) + line(r - 3.0, .10, px) + line(r - 2.7, .05, px); vec3 m = b.rgb * (.78 + .25 * cloud(p * .5)); m = mix(m, vec3(.30, .125, .085) * (.85 + .3 * step(.5, fract(a * 28.))), clamp(ring, 0., 1.) * .92);
    // A large flower of darker straw in the middle.
    float pet = r - (1.35 + .95 * pow(abs(cos(a * 2.5)), .6)); m = mix(m, vec3(.36, .165, .085) * (.7 + .45 * b.w), line(pet, .09, px) * .8); col = mix(col, m, mat); gloss *= 1. - mat * .85; n = normalize(mix(n, vec3(0., 1., 0.), mat)); }
  col = mix(col, col * vec3(.55, .5, .5), smoothstep(22., 30., r));
  float lit = texture2D(uUnder, p / ${(HALF * 2).toFixed(1)} + .5).r; lit *= .55 + .45 * smoothstep(11.55, 12.0, r) + mat * .45 * (1. - 0.); vec3 light = uFillUp * (.45 + .55 * lit) + uFront * .5 + spotLight(vW, n) + uKeyColor * max(dot(n, uKey), 0.) * lit; 
  // Warm pools below the lanterns at the sides.
  light += vec3(.55, .24, .10) * smoothstep(12., 21., r) * (.45 + .35 * sin(atan(p.x, p.y) * 7. + 1.)) * lit;
  vec3 c = col * light; vec3 m = normalize(n + vec3((cloud(p * 3.) - .5) * .05 * near, 0., (cloud(p * 3. + 9.) - .5) * .05 * near)); c += kitchenAt(reflect(-v, m), .12) * (.035 + .55 * fres(m, v)) * gloss * (.4 + .6 * lit);
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(spec: WorldSpec, side: number): { mesh: Mesh; dispose(): void } {
  const under = paintShade(spec, side), g = new CircleGeometry(46, 40).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "kitchen floor", uniforms: { ...look, uUnder: { value: under } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, dispose() { g.dispose(); m.dispose(); under.dispose(); } };
}
