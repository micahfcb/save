/** Her power in the picture: a ring of hearts and stars that grows around her, and a band of light on the ground below it. While she glides she draws a trail of sparkle. Three draw calls while it runs. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Mesh, RingGeometry, ShaderMaterial, Vector4 } from "three";
import { Bits } from "../../bosses/word/bits.ts";
import { SHADE, look } from "../../kit.ts";
import { Kiln } from "../../worlds/songland/kiln.ts";
import type { HeroPart } from "../types.ts";

const MANY = 18;
const star = (r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, q = i % 2 ? r * 0.52 : r; return [Math.sin(a) * q, Math.cos(a) * q]; });
export const heart = (r: number, many = 18): [number, number][] => Array.from({ length: many }, (_, i) => { const a = i / many * Math.PI * 2; return [r * 1.05 * Math.sin(a) ** 3, r * (0.85 * Math.cos(a) - 0.33 * Math.cos(2 * a) - 0.13 * Math.cos(3 * a) - 0.05 * Math.cos(4 * a) + 0.08)]; });
function bandOf(low: boolean): BufferGeometry {
  const at: number[] = [], nn: number[] = [], who: number[] = [], index: number[] = [];
  for (let k = 0; k < MANY; k++) { const g = new Kiln().cut(k % 2 ? heart(1, low ? 12 : 20) : star(1), 0.5, { color: "#ffffff" }, 0.14).done(), p = g.getAttribute("position"), n = g.getAttribute("normal"), first = at.length / 3; for (let j = 0; j < p.count; j++) { at.push(p.getX(j), p.getY(j), p.getZ(j)); nn.push(n.getX(j), n.getY(j), n.getZ(j)); who.push(k); } for (let j = 0; j < g.index!.count; j++) index.push(first + g.index!.getX(j)); g.dispose(); }
  const out = new BufferGeometry(); out.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); out.setAttribute("normal", new BufferAttribute(new Float32Array(nn), 3)); out.setAttribute("aWho", new BufferAttribute(new Float32Array(who), 1)); out.setIndex(index); return out;
}
export function createRing(): HeroPart {
  const root = new Group(), uRing = { value: new Vector4(0, 0, 0, 0) }; root.name = "sparkle ring"; let band: Mesh | null = null, ground: Mesh | null = null, bits: Bits | null = null, low = false, known = -1, open = false, dust = 0, seen = 0, count = 0;
  return {
    root,
    async prepare(tier) {
      known = -1; if (band) return; low = tier === "low"; const uniforms = { ...look, uRing };
      band = new Mesh(bandOf(low), new ShaderMaterial({ name: "sparkle ring", uniforms, vertexShader: `${SHADE}
        uniform vec4 uRing; attribute float aWho; varying vec3 vN, vW; varying float vWho;
        void main() { float a = aWho / ${MANY.toFixed(1)} * 6.28318 + uTime * 1.5, s = .36 * uRing.w * (.8 + .4 * mod(aWho, 3.) * .5); vec3 mid = vec3(uRing.x + sin(a) * uRing.z, .75 + .22 * sin(a * 3. + uTime * 4.), uRing.y + cos(a) * uRing.z), z = normalize(vec3(cameraPosition.x - mid.x, 1.5, cameraPosition.z - mid.z)), x = normalize(cross(vec3(0., 1., 0.), z)), y = cross(z, x); float t = .35 * sin(uTime * 3. + aWho); vec3 q = position * s; q.xy = mat2(cos(t), sin(t), -sin(t), cos(t)) * q.xy; vW = mid + x * q.x + y * q.y + z * q.z; vN = x * normal.x + y * normal.y + z * normal.z; vWho = aWho; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
        ${SHADE}
        varying vec3 vN, vW; varying float vWho;
        void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = mod(vWho, 2.) > .5 ? vec3(1., .22, .50) : mod(vWho, 4.) < .5 ? vec3(1., .72, .22) : vec3(1., .86, .92); col = col * (.55 + .5 * shadeLight(vW, n).g) + pow(max(dot(reflect(-v, n), uKey), 0.), 24.) * .8; gl_FragColor = vec4(shadeFinish(col, vW), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); band.name = "sparkle ring"; band.frustumCulled = false;
      ground = new Mesh(new RingGeometry(0.62, 1, 48, 1), new ShaderMaterial({ name: "sparkle ground", uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: `${SHADE}
        uniform vec4 uRing; varying vec3 vW; varying float vR; void main() { vR = length(position.xy); vW = vec3(uRing.x + position.x * uRing.z, .06, uRing.y - position.y * uRing.z); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
        ${SHADE}
        uniform vec4 uRing; varying vec3 vW; varying float vR; void main() { float k = smoothstep(.62, .97, vR) * (1. - smoothstep(.97, 1., vR)) * uRing.w; gl_FragColor = vec4(shadeGrade(vec3(1.1, .55, .78) * k * .8), 0.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); ground.name = "sparkle ground"; ground.frustumCulled = false; ground.renderOrder = 3; bits = new Bits(low ? 26 : 50, ["#ff7ab8", "#ffd36a", "#ffffff", "#ffc4dc"], false, 0.9); root.add(band, ground, bits.mesh);
    },
    frame(_m, shots, _state, dt) {
      if (!band || !ground || !bits) return; bits.frame(dt); const s = shots[0]; seen = Math.max(0, seen - dt); if (!s) { known = -1; band.visible = ground.visible = false; uRing.value.w = 0; bits.mesh.visible = seen > 0; return; }
      bits.mesh.visible = true; seen = 1.2; if (s.id !== known) { known = s.id; open = false; dust = 0; }
      const ring = s.act === "ring", k = Math.min(1, s.t / Math.max(0.01, s.dur)); band.visible = ground.visible = true;
      if (!ring) { dust += dt * (low ? 26 : 44); for (; dust > 1; dust--) { const a = ++count * 2.4; bits.throw(0, s.pos[0] + Math.sin(a) * 0.6, 0.3 + (count % 5) * 0.18, s.pos[2] + Math.cos(a) * 0.6, Math.sin(a) * 1.2, 1.8, Math.cos(a) * 1.2, 0.07, 0.6, count % 4); } }
      else if (!open) { open = true; bits.burst(0, s.pos[0], 0.9, s.pos[2], low ? 12 : 24, 6, 4, 0.10, 0.9, 4); }
      uRing.value.set(s.pos[0], s.pos[2], ring ? s.r : 0.9, ring ? Math.min(1, (1 - k) * 3.5) : 0.55);
    },
    clear() { for (const x of [band, ground]) if (x) { x.geometry.dispose(); (x.material as ShaderMaterial).dispose(); } bits?.dispose(); root.clear(); band = ground = null; bits = null; },
  };
}
