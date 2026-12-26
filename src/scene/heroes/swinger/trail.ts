/**
 * What his power needs: a rope that hangs down from the sky with a tire below it, and the round track in the air behind him: a ribbon of blue and cream that fades from its old end. Two draw calls.
 * The rope is fixed high over the middle of his circle, so everybody sees that he swings.
 */
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DynamicDrawUsage, Group, Mesh, ShaderMaterial, TorusGeometry, Vector3 } from "three";
import { SHADE, look } from "../../kit.ts";
import type { HeroPart } from "../types.ts";

const MANY = 40, LIFE = 0.55, GAP = 0.3, HIGH = 9, LAND = 0.25;
export function createTrail(): HeroPart {
  const root = new Group(); root.name = "swing";
  const g = new BufferGeometry(), pos = new Float32Array(MANY * 6), data = new Float32Array(MANY * 6), at = new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage), more = new BufferAttribute(data, 3).setUsage(DynamicDrawUsage), index: number[] = []; for (let i = 0; i < MANY - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  g.setAttribute("position", at); g.setAttribute("aData", more); g.setIndex(index);
  const m = new ShaderMaterial({ name: "swing-way", transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, uniforms: { ...look }, vertexShader: "attribute vec3 aData; varying vec3 vData, vW; void main() { vData = aData; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vData, vW; void main() { if (vData.z <= 0.) discard; float side = abs(vData.x), age = vData.z, wide = .3 + .7 * age; if (side > wide) discard; float a = fract(vData.y * .55 + vData.x * .35), w = fwidth(vData.y) * .55 + .01, twist = smoothstep(.0, w, a) * (1. - smoothstep(.5, .5 + w, a));
      vec3 c = mix(vec3(1., .95, .80), vec3(.08, .46, .86), twist); c = mix(c, vec3(.03, .10, .22), smoothstep(wide - .16, wide - .10, side)); float k = smoothstep(0., .4, age) * .92; gl_FragColor = shadeBlend(vec4(c * (.8 + .3 * age) * k, k), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), way = new Mesh(g, m); way.name = "swing-way"; way.frustumCulled = false; way.renderOrder = 3;
  // The rope is 1 long along y and starts at its lower end. The tire hangs there, at half its height he holds the rope. `aKind`: 0 rope, 1 tire.
  const rope = new CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, 0.5, 0), tire = new TorusGeometry(0.40, 0.145, 7, 16), own = new BufferGeometry(), list = [rope, tire.rotateX(Math.PI / 2)], p: number[] = [], q: number[] = [], kind: number[] = [], tri: number[] = [];
  list.forEach((s, k) => { const a = s.getAttribute("position"), b = s.getAttribute("normal"), from = p.length / 3; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); q.push(b.getX(i), b.getY(i), b.getZ(i)); kind.push(k); } const ix = s.index!; for (let i = 0; i < ix.count; i++) tri.push(ix.getX(i) + from); s.dispose(); });
  own.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); own.setAttribute("normal", new BufferAttribute(new Float32Array(q), 3)); own.setAttribute("aKind", new BufferAttribute(new Float32Array(kind), 1)); own.setIndex(tri);
  const low = new Vector3(), high = new Vector3(), stuff = new ShaderMaterial({ name: "swing-rope", uniforms: { ...look, uLow: { value: low }, uHigh: { value: high }, uRope: { value: new Color("#d8b27a") } }, vertexShader: /* glsl */ `${SHADE}
    attribute float aKind; uniform vec3 uLow, uHigh; varying vec3 vW, vN; varying vec3 vR;
    void main() { vec3 up = normalize(uHigh - uLow), x = normalize(cross(up, vec3(.2, .1, .97))), z = cross(x, up); vec3 p = aKind > .5 ? uLow + x * position.x + up * position.y + z * position.z : mix(uLow, uHigh, position.y) + (x * position.x + z * position.z) * .055;
      vR = vec3(atan(position.x, position.z), aKind > .5 ? position.y : position.y * length(uHigh - uLow), aKind); vW = p; vN = x * normal.x + up * normal.y + z * normal.z; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: /* glsl */ `
    #define SHADE_FRAGMENT
    ${SHADE}
    uniform vec3 uRope; varying vec3 vW, vN, vR; void main() { vec3 n = normalize(vN), c; if (vR.z > .5) c = mix(vec3(.045, .045, .055), vec3(.86, .52, .06), smoothstep(.045, .06, abs(vR.y))); else { float a = vR.x / 6.2832 * 2. + vR.y * 5., k = abs(fract(a) - .5); c = uRope * (1. - .55 * smoothstep(.25, .5, k)); }
      gl_FragColor = vec4(shadeFinish(c * shadeLight(vW, n), vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), hang = new Mesh(own, stuff); hang.name = "swing-rope"; hang.frustumCulled = false; root.add(hang, way);
  const old: { x: number; z: number; far: number; born: number }[] = []; let far = 0, was = 0;
  return {
    root, async prepare() { hang.visible = way.visible = true; low.set(0, -40, 0); high.set(0, -39, 0); old.length = 0; far = 0; data.fill(0); more.needsUpdate = true; },
    frame(_m, shots, _state, _dt, time) {
      const s = shots[0], end = old[old.length - 1]; hang.visible = !!s;
      if (s) { const up = s.act === "land" ? Math.min(1, s.t / LAND) : 0, come = s.act === "land" ? 0 : Math.max(0, 1 - s.t / 0.12), away = up * up * 9 + come * 5; low.set(s.pos[0], 0.42 + away, s.pos[2]); high.set(s.act === "land" ? s.pos[0] : s.vel[0], HIGH + away, s.act === "land" ? s.pos[2] : s.vel[2]); }
      if (s?.act === "swing") { const d = end && s.id === was ? Math.hypot(s.pos[0] - end.x, s.pos[2] - end.z) : 0; if (s.id !== was) { old.length = 0; was = s.id; } if (!old.length || d > GAP) { far += d; old.push({ x: s.pos[0], z: s.pos[2], far, born: time }); if (old.length > MANY) old.shift(); } }
      while (old.length && time - old[0].born > LIFE) old.shift(); way.visible = old.length > 1; if (!way.visible) return;
      for (let i = 0; i < MANY; i++) {
        const k = Math.min(i, old.length - 1), c = old[k], a = old[Math.max(0, k - 1)], b = old[Math.min(old.length - 1, k + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, age = 1 - (time - c.born) / LIFE;
        for (const e of [0, 1]) { const sign = e ? 1 : -1, o = (i * 2 + e) * 3; pos[o] = c.x - (dz / l) * 0.5 * sign; pos[o + 1] = 0.42 + 0.14 * sign; pos[o + 2] = c.z + (dx / l) * 0.5 * sign; data[o] = sign; data[o + 1] = c.far; data[o + 2] = age; }
      }
      at.needsUpdate = more.needsUpdate = true;
    },
    clear() { g.dispose(); m.dispose(); own.dispose(); stuff.dispose(); },
  };
}
