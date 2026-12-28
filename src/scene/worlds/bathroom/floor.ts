import { fired, PORCELAIN } from "./porcelain.ts";
/** The wet floor: eight-sided tiles with small dots between them, in rings of color around the drains. Worked out for every pixel, so it is sharp everywhere. The sun lies on it through the four panes of the window. */
import { CanvasTexture, CircleGeometry, LinearFilter, Mesh, ShaderMaterial, Vector4 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { BOWL } from "../../../worlds/bathroom.ts";
import { SHADE, look } from "../../kit.ts";
import { BATH, PATCH } from "./light.ts";

/** Half the plan in meters. */
const HALF = 32;
/** Soft shade below everything that stands. */
function paintShade(spec: WorldSpec, side: number): CanvasTexture {
  const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = side; g.fillStyle = "#fff"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF);
  const spot = (x: number, z: number, r: number, deep: number) => { const s = g.createRadialGradient(x, z, r * 0.55, x, z, r * 1.75); s.addColorStop(0, `rgba(0,0,0,${deep})`); s.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = s; g.fillRect(x - r * 2, z - r * 2, r * 4, r * 4); };
  for (const s of spec.solids) { const r = s.shape.kind === "round" ? s.shape.r : 0; if (r) { spot(s.pos[0], s.pos[2] + 0.2, r, 0.7); spot(s.pos[0] + 0.7, s.pos[2] + 1.1, r * 1.1, 0.3); } else if (s.shape.kind === "box") for (const k of [-0.3, 0, 0.3]) spot(s.pos[0] + Math.cos(s.turn) * k * s.shape.w, s.pos[2] + Math.sin(s.turn) * k * s.shape.w + 0.2, s.shape.d * 0.55, 0.45); }
  const j = spec.jail; g.save(); g.translate(j.pos[0], j.pos[2]); g.filter = `blur(${side / 80}px)`; g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(-j.w / 2 - 0.3, -j.d / 2 - 0.3, j.w + 0.6, j.d + 1.6); g.restore();
  const t = new CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = LinearFilter; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
#define DRAINS 2
${SHADE}
${BATH}
${PORCELAIN}
uniform sampler2D uUnder; uniform vec4 uDrain[DRAINS]; varying vec3 vW;
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1., 0.)), f.x), mix(roll(i + vec2(0., 1.)), roll(i + 1.), f.x), f.y); }
void main() {
  vec2 p = vW.xz; float r = length(p), away = distance(vW, cameraPosition); vec3 v = (cameraPosition - vW) / away; float px = length(fwidth(p)) + 1e-4;
  vec2 d0 = p - uDrain[0].xy, d1 = p - uDrain[1].xy; float near = min(length(d0), length(d1)); vec2 to = length(d0) < length(d1) ? d0 : d1; if (near < ${BOWL.toFixed(1)}) discard;
  // Eight-sided tiles: a square cell with its corners cut off, and a small tile turned by 45 degrees in the gap.
  float S = 1.58; vec2 q = p / S, id = floor(q + .5), f = q - id; vec2 a = abs(f); float cut = .82 - (a.x + a.y), e = min(.5 - max(a.x, a.y), cut * .707) * S; bool dot4 = cut < 0.; if (dot4) { id = floor(q) + .5; e = -cut * .707 * S; f = q - id; }
  float id1 = roll(id + 7.), j = 1. - smoothstep(.022 - px * .7, .034 + px * .7, e); vec2 lean = (vec2(id1, fract(id1 * 9.1)) - .5) * .022 + f * (1. - smoothstep(0., .12, e)) * .265;
  vec3 ivory = mix(vec3(.73,.80,.86),vec3(.931,.85,.678),id1);
  vec3 col = ivory;
  if(dot4) {
    col = mix(cobalt,gilt,1.-smoothstep(.02,.043+px*.5,length(f)));
  } else {
    float fade = 1.-smoothstep(.08,.31,px);
    // Each blue corner is a brush pull directed towards the gold stud.
    float petal = 1.-smoothstep(.012,.052+.54*px,abs(a.x-a.y)*.77+.13*abs(.653-a.x-a.y));
    float tip = smoothstep(.51,.68,a.x+a.y);
    col = mix(col,cobalt,petal*tip*.71*fade);
    float rule = 1.-smoothstep(.009,.031+px*.58,abs(e-.091));
    col = mix(col,vec3(.113,.286,.655),.53*rule*fade);
    // Leave clear tiles between painted ones so the watery tricks read.
    float centre = mod(id.x+2.*id.y,5.);
    if (centre < .5 && near > 5.) {
      float rim = 1.-smoothstep(.38,.438+px*.45,length(f));
      col = mix(col,underglaze(f+.5,1.),.70*rim*fade);
    }
    col *= .96+.04*smoothstep(.04,.095,e);
  }
  // The border of the arena: a band of aqua between two brass lines.
  float band = smoothstep(19.55 - px, 19.6 + px, r) * (1. - smoothstep(21.55 - px, 21.6 + px, r)), out1 = smoothstep(21.6, 21.65 + px, r);
  float n8 = 88., an = atan(p.y, p.x) / 6.28319 * n8, wave = sin(an * 6.28319 / 2.) * .42; vec3 blue = mix(vec3(.10, .44, .50), vec3(.66, .84, .82), smoothstep(-.06, .06, r - 20.6 - wave)); col = mix(col, blue, band); col = mix(col, vec3(.34, .60, .62) * (.9 + .2 * id1), out1); j *= 1. - band; if (band > .5) { vec2 g = abs(fract(vec2(an, (r - 19.6) / .5)) - .5); j = max(smoothstep(.45, .48, g.x), smoothstep(.44, .48, g.y)) * (1. - smoothstep(.05, .16, px)); lean = vec2(0.); }
  if (band>.01) {
    vec2 tile=vec2(an*.5,(r-19.55)/2.05);
    col=mix(col,underglaze(tile,0.),band);
  }
  // Small stones around each drain, in turning arms of rose and white: they pull the eye in.
  float ring = (1. - smoothstep(4.35 - px, 4.4 + px, near)); if (ring > 0.) { float ra = atan(to.y, to.x), n = 46., k = (ra / 6.28319) * n, row = floor((near - 3.4) / .33), g1 = abs(fract(k + row * .5) - .5), g2 = abs(fract((near - 3.4) / .33) - .5), arm = step(.5, fract((floor(k + row * .5) + row * 1.) / 4. )); float rj = max(smoothstep(.43, .47, g1), smoothstep(.40, .46, g2)) * (1. - smoothstep(.04, .14, px)); col = mix(col, mix(vec3(.86, .84, .80), vec3(.80, .28, .42), arm) * (.92 + .16 * roll(vec2(floor(k + row * .5), row))), ring); j = mix(j, rj, ring); lean *= 1. - ring; }
  float lit = texture2D(uUnder, p / ${(HALF * 2).toFixed(1)} + .5).r; col = mix(col, vec3(.18, .28, .40), j * .8);
  // Puddles: there the floor is a mirror.
  float wetness = soft(p * .23 + 3.) * .65 + soft(p * .61) * .35; float pool = smoothstep(.50, .60, wetness) * (1. - smoothstep(20., 22., r) * .5), rim = pool * (1. - smoothstep(.60, .66, wetness)); lean *= 1. - pool; vec2 ripple = vec2(sin(p.y * 5. + uTime * 1.1 + sin(p.x * 3.)), cos(p.x * 4.6 - uTime * .9 + sin(p.y * 2.7))) * .006 * pool;
  vec3 n = normalize(vec3(-lean.x + ripple.x, 1., -lean.y + ripple.y)); col *= 1. - .16 * pool;
  // The sun through the four panes.
  vec2 s = p - vec2(${PATCH.x.toFixed(1)}, ${PATCH.z.toFixed(1)}); s.x += s.y * ${PATCH.lean.toFixed(2)}; vec2 b = abs(s) / vec2(${PATCH.w.toFixed(1)}, ${PATCH.d.toFixed(1)}); float sun = (1. - smoothstep(.93, 1.03, b.x)) * (1. - smoothstep(.93, 1.03, b.y)) * smoothstep(.02, .07, b.x) * smoothstep(.02, .06, b.y); float steam = .86 + .14 * soft(p * .5 + vec2(uTime * .12, uTime * .07));
  vec3 light = uFillUp * (.55 + .45 * lit) + uFront * .55 + spotLight(vW, n) + uKeyColor * n.y * (vec3(.10, .15, .19) + vec3(1.08, .98, .84) * sun * steam);
  vec3 c = col * light * mix(.38, 1., lit); float fr = 1. - max(dot(n, v), 0.); fr *= fr; fr *= fr; vec3 back = reflect(-v, n);
  c += bathAt(vW, back, mix(.42, .04, pool)) * mix(.027 + .155 * fr, .051 + .38 * fr, pool) * mix(.4, 1., lit) * (1. - j * .6) + rim * vec3(.05);
  float k = 0.;
  #ifdef MIRROR
    k = mix(.10 + .30 * fr, .42 + .40 * fr, pool) * (1. - j * .8) * (1. - .5 * sun * (1. - pool)) * mix(.75, 1., lit);
  #endif
  gl_FragColor = vec4(shadeFinish(c, vW), 1. - k);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(spec: WorldSpec, side: number, uDrain: { value: Vector4[] }, mirror: boolean): { mesh: Mesh; dispose(): void } {
  const under = paintShade(spec, side), g = new CircleGeometry(76, 48).rotateX(-Math.PI / 2), m = fired(new ShaderMaterial({ name: "bath tiles", transparent: mirror, defines: mirror ? { MIRROR: "" } : {}, uniforms: { ...look, uDrain, uUnder: { value: under } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT })), mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, dispose() { g.dispose(); m.dispose(); under.dispose(); } };
}
