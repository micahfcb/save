/** The basketballs of the level, all in one draw call: three blue ones (one may be golden) and the large orange one of the boss. Also the ball of his hero version, which flies in every world. */
import { InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { SHADE, look } from "../../shade.ts";
import { DUSK } from "./light.ts";
import { STREET } from "./stuff.ts";

export const BLUE = 0, GOLD = 1, ORANGE = 2;
/** Radius in meters. */
export const SMALL = 0.47, LARGE = 0.86;
export type Balls = { mesh: InstancedMesh; /** Ball i lies there with this radius (0: not there). It turns by itself as it moves. */ show(i: number, p: V3, r: number, kind: number, glow?: number, flat?: number): void; done(): void; dispose(): void };
export function createBalls(many: number, low: boolean): Balls {
  const g = new SphereGeometry(1, low ? 18 : 28, low ? 11 : 18), own = new Float32Array(many * 2); g.setAttribute("aBall", new InstancedBufferAttribute(own, 2));
  const m = new ShaderMaterial({ name: "basketballs", uniforms: { ...look }, vertexShader: `attribute vec2 aBall; varying vec3 vW, vN, vP; varying vec2 vB; void main() { vP = position; vB = aBall; vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${DUSK}
    ${STREET}
    varying vec3 vW, vN, vP; varying vec2 vB; void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), p = normalize(vP); float px = length(fwidth(p)) + .004, bend = abs(length(p.xz - vec2(0., 1.28 * sign(p.z))) - .92);
      float seam = min(min(abs(p.x), abs(p.y)), bend * .8); seam = 1. - smoothstep(.042 - px * .4, .042 + px, seam); vec3 col, dark;
      // The hero's balls are blue and cream, so they look like friends. His own is as orange as every danger.
      if (vB.x < .5) { col = p.x * p.y > 0. ? vec3(.008, .34, 1.) : vec3(.90, .87, .80); dark = vec3(.006,.008,.095); } else if (vB.x < 1.5) { col = vec3(1., .66, .10); dark = vec3(.22,.044,.01); } else { col = vec3(1., .18, .013); dark = vec3(.029,.005,.036); }
      vec2 d = vec2(atan(p.x, p.z) * 9., p.y * 10.); float dots = smoothstep(.45, .2, length(fract(d) - .5)) * (1. - smoothstep(.02, .06, px)); float hatch = length(fract(vec2(p.x-p.y,p.x+p.y)*5.)-.5);
      float halftone = (1.-smoothstep(.18,.30,hatch)) * (1.-smoothstep(.04,.13,px)) * smoothstep(.10,.44,p.z);
      vec3 c = mix(col * (.93 + .12 * dots - .48 * halftone), dark, seam); float shine = vB.x > .5 && vB.x < 1.5 ? 1. : 0.;
      vec3 o = rubbered(vW, n, v, c) + uKeyColor * pow(1. - max(dot(n, v), 0.), 3.) * .25; o += duskAt(reflect(-v, n), .3) * vec3(1., .7, .2) * shine * .58 + c * vB.y * (.30 + .22 * sin(uTime * 6.));
      float f = dot(v,n);
      o *= .74+.26*smoothstep(.26,.38,n.y+.58);
      o = mix(vec3(1.1,1.1,.95),o,.26+.74*smoothstep(.01,.055,abs(dot(n,normalize(vec3(-.55,.72,.35))) - .95)));
      o = mix(vec3(.006,.004,.022),o,smoothstep(.26,.36,f));
      gl_FragColor = vec4(shadeFinish(o, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new InstancedMesh(g, m, many), turn = Array.from({ length: many }, () => new Quaternion().setFromAxisAngle(new Vector3(0.4, 0.8, 0.45).normalize(), 0.7)), was = Array.from({ length: many }, () => new Vector3(0, -99, 0)), m4 = new Matrix4(), q = new Quaternion(), axis = new Vector3(), at = new Vector3(), size = new Vector3(); mesh.name = "basketballs"; mesh.frustumCulled = false;
  return {
    mesh,
    show(i, p, r, kind, glow = 0, flat = 0) {
      at.set(p[0], p[1] + r * (1 - flat), p[2]); axis.subVectors(at, was[i]); const go = Math.hypot(axis.x, axis.z), up = Math.abs(axis.y); if (go + up < 3 && go + up > 1e-4 && r > 0) { q.setFromAxisAngle(size.set(axis.z + up * 0.3, 0.2 * up, -axis.x + 1e-5).normalize(), (go + up * 0.25) / Math.max(0.2, r)); turn[i].premultiply(q).normalize(); }
      was[i].copy(at); own[i * 2] = kind; own[i * 2 + 1] = glow; const s = Math.max(0.0001, r); m4.compose(at, turn[i], size.set(s, s, s)); if (flat) { const e = m4.elements; for (const k of [1, 5, 9]) e[k] *= 1 - flat; } mesh.setMatrixAt(i, m4);
    },
    done() { mesh.instanceMatrix.needsUpdate = true; g.attributes.aBall.needsUpdate = true; },
    dispose() { g.dispose(); m.dispose(); mesh.dispose(); },
  };
}
