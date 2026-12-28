/**
 * The spotlight, the same in the waves and with Madame Glitz (sim/bosses/glitz-light.ts says what its acts mean): the pool on the floor, twelve stars around it, and a soft beam from above.
 * It is told by its shape and not by its color alone: a scalloped edge, a big star in the middle of the first light and a heart in the second one, and stars that stand up and grow when they come on.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, ShaderMaterial, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { LIGHT } from "../../../worlds/glitterhall.ts";
import { SHADE, look } from "../../kit.ts";
import { Kiln, put } from "../songland/kiln.ts";

export const STARS = 12;
type Part = { id: string; pos: number[]; act: string; t: number };
export const starLine = (r: number, inner = 0.5, points = 5): [number, number][] => Array.from({ length: points * 2 }, (_, i) => { const a = i / (points * 2) * Math.PI * 2, q = i % 2 ? r * inner : r; return [Math.sin(a) * q, Math.cos(a) * q]; });

/** uPool: middle x and z, how bright, how many stars are on (0 to 12, with parts). uRing: middle, how wide, how bright. */
export const pools = { uPool: { value: [new Vector4(), new Vector4()] }, uRing: { value: new Vector4() } };
export const POOL = /* glsl */ `
uniform vec4 uPool[2]; uniform vec4 uRing;
float starAt(vec2 p, float r) { float a = atan(p.x, -p.y), k = 6.28318 / 5.; a = abs(mod(a + k * .5, k) - k * .5); vec2 q = length(p) * vec2(cos(a), sin(a)), u = vec2(r, 0.), w = r * .5 * vec2(cos(k * .5), sin(k * .5)), e = w - u; return dot(q - u, normalize(vec2(e.y, -e.x))); }
float heartAt(vec2 p, float r) { p = vec2(abs(p.x), -p.y) / r; p.y += .55; return ((p.y + p.x > 1. ? length(p - vec2(.25, .75)) - .3536 : sqrt(min(dot(p - vec2(0., 1.), p - vec2(0., 1.)), dot(p - .5 * max(p.x + p.y, 0.), p - .5 * max(p.x + p.y, 0.)))) * sign(p.x - p.y))) * r; }`;

function starsOf(fine: boolean): BufferGeometry { const on = new Kiln(); on.place(put(0, 0, 0)).cut(starLine(1, 0.52), 0.5, { color: "#ffffff" }, fine ? 0.16 : 0.12); const g = on.done(); return g; }
/** 24 stars in one mesh. */
function crownOf(fine: boolean): BufferGeometry {
  const one = starsOf(fine), p = one.getAttribute("position"), n = one.getAttribute("normal"), i = one.index!, many = p.count, out = new BufferGeometry(), at = new Float32Array(many * 24 * 3), nn = new Float32Array(many * 24 * 3), who = new Float32Array(many * 24), index = new Uint16Array(i.count * 24);
  for (let k = 0; k < 24; k++) { for (let j = 0; j < many; j++) { at.set([p.getX(j), p.getY(j), p.getZ(j)], (k * many + j) * 3); nn.set([n.getX(j), n.getY(j), n.getZ(j)], (k * many + j) * 3); who[k * many + j] = k; } for (let j = 0; j < i.count; j++) index[k * i.count + j] = i.getX(j) + k * many; }
  out.setAttribute("position", new BufferAttribute(at, 3)); out.setAttribute("normal", new BufferAttribute(nn, 3)); out.setAttribute("aWho", new BufferAttribute(who, 1)); out.setIndex(new BufferAttribute(index, 1)); one.dispose(); return out;
}
function beamOf(): BufferGeometry {
  const around = 28, p: number[] = [], who: number[] = [], f: number[] = []; for (let k = 0; k < 2; k++) { const first = p.length / 3; for (let j = 0; j <= 1; j++) for (let i = 0; i <= around; i++) { const a = i / around * Math.PI * 2; p.push(Math.sin(a), j, Math.cos(a)); who.push(k); } for (let i = 0; i < around; i++) { const a = first + i, b = a + around + 1; f.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aWho", new BufferAttribute(new Float32Array(who), 1)); g.setIndex(f); return g;
}

export function createSpot(low: boolean) {
  const root = new Group(), crown = crownOf(!low), beam = beamOf(), uniforms = { ...look, ...pools };
  const stars = new Mesh(crown, new ShaderMaterial({ name: "spot stars", uniforms, vertexShader: `${SHADE}
    uniform vec4 uPool[2]; attribute float aWho; varying vec3 vN, vW, vP; varying float vOn;
    void main() {
      vec4 pool = uPool[aWho < 11.5 ? 0 : 1]; float i = mod(aWho, 12.), a = i / 12. * 6.28318, on = clamp(pool.w - i, 0., 1.), pop = on * (1. + .9 * sin(on * 3.14159)); vOn = on; vP = position;
      vec3 mid = vec3(pool.x + sin(a) * ${(LIGHT + 0.16).toFixed(2)}, 0., pool.y - cos(a) * ${(LIGHT + 0.16).toFixed(2)}); float size = mix(.17, .40, pop) * smoothstep(0., .5, pool.z);
      // Off: it lies on the floor. On: it stands up, looks at the child, and turns slowly to and fro.
      vec3 eye = vec3(cameraPosition.x - mid.x, 0., cameraPosition.z - mid.z); eye = normalize(eye); float sway = .30 * sin(uTime * 1.3 + i * 1.7); vec3 z = normalize(mix(vec3(0., 1., .001), eye + vec3(eye.z, 0., -eye.x) * sway + vec3(0., .25, 0.), on)), x = normalize(cross(mix(vec3(0., 0., -1.), vec3(0., 1., 0.), on), z)), y = cross(z, x);
      vec3 q = position * size; vW = mid + vec3(0., .05 + on * (.40 + .05 * sin(uTime * 1.6 + i)), 0.) + x * q.x + y * q.y + z * q.z; vN = x * normal.x + y * normal.y + z * normal.z;
      gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
    }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vN, vW, vP; varying float vOn;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float rim = 1. - smoothstep(.10, .15, vP.z); vec3 light = shadeLight(vW, n), off = vec3(.30, .16, .36), on = mix(vec3(1.3, .60, .05), vec3(1.6, 1.0, .25), 1. - smoothstep(0., .6, length(vP.xy)));
      vec3 col = mix(off * light * 1.4, on * (.62 + .30 * light.g) + pow(max(dot(reflect(-v, n), uKey), 0.), 20.) * .7, smoothstep(.05, .4, vOn)); col = mix(col, vec3(.42, .10, .16), rim * vOn * .75);
      gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); stars.frustumCulled = false; stars.name = "spot stars";
  const cone = new Mesh(beam, new ShaderMaterial({ name: "beam", uniforms, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, vertexShader: `${SHADE}
    uniform vec4 uPool[2]; attribute float aWho; varying vec3 vW, vN; varying float vUp, vOn;
    void main() { vec4 pool = uPool[aWho < .5 ? 0 : 1]; float r = mix(${LIGHT.toFixed(2)}, .5, position.y); vec2 mid = mix(pool.xy, pool.xy * .3 + vec2(0., -3.), position.y); vUp = position.y; vOn = pool.z; vN = normalize(vec3(position.x, .13, position.z)); vW = vec3(mid.x + position.x * r, position.y * 17., mid.y + position.z * r); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); if (pool.z < .01) gl_Position = vec4(2., 2., 2., 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW, vN; varying float vUp, vOn;
    void main() {
      vec3 v = normalize(cameraPosition - vW); float side = abs(dot(normalize(vN), v)), a = smoothstep(.02, .75, side) * .085 * mix(1., .55, vUp) * (1. - smoothstep(.75, 1., vUp)) * vOn * smoothstep(2., 6., distance(vW, cameraPosition));
      gl_FragColor = vec4(shadeGrade(vec3(1.5, 1.05, 1.0) * a), 0.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); cone.frustumCulled = false; cone.renderOrder = 6; cone.name = "beam";
  root.add(stars, cone); const shown = [0, 0], full = [0, 0]; let ring = -1;
  return {
    root,
    frame(dt: number, state: GameState): void {
      const boss = state.boss?.id === "glitz" ? state.boss : null, idea = boss ? null : state.idea, poster = state.phase === "won" || (state.sorry?.t ?? 0) > 0.7, parts = (boss ?? idea)?.parts as Part[] | undefined, cur = boss?.x.cur ?? 0, fill = (boss ?? idea)?.x.fill ?? 0;
      for (const i of [0, 1]) {
        const p = parts?.[i]?.id === "light" ? parts[i] : undefined, on = !!p && !poster && p.act !== "off" && p.act !== "dim", pool = pools.uPool.value[i];
        // It comes on in half a second and goes out as softly.
        shown[i] = Math.max(0, Math.min(1, shown[i] + (on ? dt / 0.45 : -dt / 0.5))); if (p && p.act !== "off") { pool.x = p.pos[0]; pool.y = p.pos[2]; }
        const want = on && i === cur ? fill * STARS : on ? 0 : full[i]; full[i] = want < full[i] ? Math.max(want, full[i] - dt * 16) : Math.min(want, full[i] + dt * 7); if (shown[i] <= 0) full[i] = 0;
        const k = shown[i] * shown[i] * (3 - 2 * shown[i]); pool.z = k; pool.w = full[i]; look.uSpot.value[i].set(pool.x, 3.4, pool.y, k); look.uSpotLook.value[i].set(0.95, 0.74, 0.72, 3.3);
      }
      const r = idea?.x.ring ?? -1; ring = r >= 0 && !poster ? r * 16 : -1; pools.uRing.value.set(pools.uPool.value[0].x, pools.uPool.value[0].y, Math.max(0, ring), ring >= 0 ? Math.min(1, (13.5 - ring) / 4) : 0);
    },
    dispose() { crown.dispose(); beam.dispose(); (stars.material as ShaderMaterial).dispose(); (cone.material as ShaderMaterial).dispose(); for (const i of [0, 1]) { pools.uPool.value[i].set(0, 0, 0, 0); look.uSpot.value[i].w = 0; } pools.uRing.value.set(0, 0, 0, 0); },
  };
}
