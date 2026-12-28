/** The glowing tubes: glass that shines by itself, a soft halo in the plane of each sign, and both again upside down in the wet roof. */
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Matrix4, Mesh, ShaderMaterial, Vector3, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { drawSectors } from "../../home/ring.ts";
import { bendGlass, glass } from "../../zap/glass.ts";
import { Sewing } from "../felt/shape.ts";
import { WET } from "./floor.ts";
import type { Sign } from "./signs.ts";

const place = (s: Sign) => new Matrix4().makeRotationY(s.turn).multiply(new Matrix4().makeRotationX(s.lean ?? 0)).setPosition(...s.at);
/** Half the width of the halo in meters, at both sides of the tube. */
const HALO = 0.54;

// Preserve the index of each sign. Fractional parts stagger the three
// rain strokes and the arrows on the springboards.
const code = (number: number, chase = 0) => number + .125 * chase;

function buildTubes(signs: readonly Sign[], low: boolean): BufferGeometry {
  const on = new Sewing();
  signs.forEach((s, i) => {
    on.place(place(s), false);
    for (const l of s.lines) {
      const path = l.points.filter((_, k) => !low || l.points.length < 17 || k % 2 === 0 || k === l.points.length - 1);
      const r = (s.blank ? .046 + s.size*.036 : .054) * (l.thick ?? 1);
      const line = bendGlass(path.map(([x,y]) => [x*s.size,y*s.size,s.blank ? .26 : .14]),r,!!l.closed,low);
      glass(on, line, r, low ? 4 : 6, { is:s.group, dye:l.color, extra:code(i,l.chase) });
    }
  });
  return on.done();
}
/** A strip along each tube. aTint.w goes from -1 to 1 across it. */
function buildHalo(signs: readonly Sign[]): BufferGeometry {
  const p: number[] = [], t: number[] = [], k: number[] = [], index: number[] = [], v = new Vector3();
  signs.forEach((s, number) => {
    const at = place(s);
    for (const l of s.lines) {
      const n = l.points.length, wide = HALO * (0.55 + s.size * 0.22) * (l.thick ?? 1), line = l.points.map(([x, y]) => [x * s.size, y * s.size]), count = l.closed ? n + 1 : n, first = p.length / 3;
      for (let i = 0; i < count; i++) {
        const q = line[i % n], a = l.closed ? line[(i + n - 1) % n] : line[Math.max(0, i - 1)], b = l.closed ? line[(i + 1) % n] : line[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
        for (const side of [-1, 1]) { v.set(q[0] - (dy / d) * wide * side, q[1] + (dx / d) * wide * side, 0.1).applyMatrix4(at); p.push(v.x, v.y, v.z); t.push(...l.color, side); k.push(s.group, code(number,l.chase)); }
        if (i) { const f = first + i * 2; index.push(f - 2, f - 1, f + 1, f - 2, f + 1, f); }
      }
    }
  });
  const g = new BufferGeometry(), set = (name: string, data: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set("position", p, 3); set("aTint", t, 4); set("aKind", k, 2); g.setIndex(index); g.computeBoundingSphere(); return g;
}

const POWER = /* glsl */ `
uniform vec4 uPower; attribute vec2 aKind;
/** The light that a sign has: with its bulb, and a slow tremble in some of them, never a flash. */
float powerOf() { float on = aKind.x < .5 ? uPower.x : aKind.x < 1.5 ? uPower.y : aKind.x < 2.5 ? uPower.z : uPower.w;
  float s = fract(floor(aKind.y)*.618);
  float chase = fract(aKind.y)*8.;
  float pulse = .5+.5*cos(2.0944*(chase-uTime*2.18));
  float flick = 1.-.09*step(.6,s)*(.5+.5*sin(uTime*(1.7+s*2.)+s*40.));
  return on * flick * mix(1.,.21+.87*pulse,step(.5,chase));
}`;
const mirrored = /* glsl */ `
/** Where the ray to the mirrored thing meets the roof, and how wet it is there. */
float mirrorAt(vec3 p) { vec3 d = p - cameraPosition; float k = cameraPosition.y / max(cameraPosition.y - p.y, .01); vec2 q = cameraPosition.xz + d.xz * k; float w = wetAt(q, k); return w * step(length(q), ROOF_R); }`;

export type Neon = { meshes: Mesh[]; /** How much light each quarter of the town has, 0 to 1. */ power: { x: number; y: number; z: number; w: number }; dispose(): void };
/** `near`: signs that lie in the wet roof too. */
export function createNeon(signs: readonly Sign[], plan: Texture, power: Neon["power"], low: boolean): Neon {
  const uniforms = { ...look, uPower: { value: power }, uPlan: { value: plan } }, made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; };
  const tube = (mirror: boolean) => keep(new ShaderMaterial({
    name: `neon tubes ${mirror}`, uniforms, side: mirror ? BackSide : 0, ...(mirror && { blending: AdditiveBlending, depthTest: false, depthWrite: false }),
    vertexShader: `${SHADE}\n${POWER}\nattribute vec4 aTint; attribute vec2 aMeter; varying vec2 vM; varying vec3 vW, vN, vC; varying float vOn; void main() { vM = aMeter; vW = position; vN = normal; vC = aTint.rgb; vOn = powerOf(); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${mirror ? WET + mirrored : ""}\nvarying vec2 vM; varying vec3 vW, vN, vC; varying float vOn;
    void main() { ${mirror ? "" : "shadeSee(vW);"} float f = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
      float dist = min(vM.x,vM.y);
      float cap = 1.-smoothstep(.6,1.3,dist);
      float cuff = 1.-smoothstep(.16,.34,abs(dist-.98));
      vec3 lit = vC * (.73 + 1.21*f) + vec3(.64) * smoothstep(.58, 1., f), dark = vec3(.055, .06, .10) + vC * .035 + vec3(.10) * pow(f, 12.);
      vec3 c = mix(dark, lit, vOn);
      c = mix(c,vec3(.015,.014,.051)+.071*f,cap);
      c = mix(c,vec3(.29,.21,.082)*(.34+.75*f),cuff); ${mirror ? "c = lit * vOn * mirrorAt(vW) * .62;" : ""}
      gl_FragColor = vec4(${mirror ? "shadeGrade(c)" : "shadeFinish(c, vec3(mix(vW, cameraPosition, .55)))"}, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  const halo = (mirror: boolean) => keep(new ShaderMaterial({
    name: `neon halo ${mirror}`, uniforms, side: 2, blending: AdditiveBlending, depthWrite: false, transparent: !mirror, depthTest: !mirror,
    vertexShader: `${SHADE}\n${POWER}\nattribute vec4 aTint; varying vec3 vW; varying vec4 vC; varying float vOn; void main() { vW = position; vC = aTint; vOn = powerOf(); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${mirror ? WET + mirrored : ""}\nvarying vec3 vW; varying vec4 vC; varying float vOn;
    void main() { if (vOn < .02) discard; float d = abs(vC.w), a = (1. - d); a = a * a * (.35 + .65 * a) * smoothstep(.0, .10, d) + a * a * .25; vec3 c = vC.rgb * a * vOn * ${mirror ? ".62 * mirrorAt(vW)" : ".28"};
      #ifdef TONE_MAPPING
      c *= ${mirror ? ".7" : ".52"};
      #endif
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  const tubes = keep(buildTubes(signs,low)), strips = keep(buildHalo(signs)), meshes: Mesh[] = [], add = (g: BufferGeometry, m: ShaderMaterial, order: number, name: string) => { const mesh = new Mesh(g, m); mesh.name = name; mesh.renderOrder = order; drawSectors(mesh); meshes.push(mesh); };
  // The mirror needs its own copies, because each mesh cuts its index to what is in view.
  const under = (g: BufferGeometry) => { const c = g.clone(); for (const name of ["position", "normal"]) { const a = c.getAttribute(name); if (a) for (let i = 0; i < a.count; i++) a.setY(i, -a.getY(i)); } return keep(c); };
  add(under(strips), halo(true), -2, "neon halo in the wet roof"); if (!low) add(under(tubes), tube(true), -1.5, "neon in the wet roof");
  add(tubes, tube(false), 0, "neon"); add(strips, halo(false), 3, "neon halo");
  return { meshes, power, dispose() { for (const x of made) x.dispose(); } };
}
