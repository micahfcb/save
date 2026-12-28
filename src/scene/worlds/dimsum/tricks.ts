/** The things of the trick: three vents in the floor with a picture each, their brass lids, the three baskets, the big lid, and the steam. Two draw calls. */
import { BufferAttribute, DoubleSide, Euler, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Quaternion, ShaderMaterial, Vector3, Vector4, type BufferGeometry } from "three";
import type { GameState, V3 } from "../../../contract.ts";
import { VENTS } from "../../../worlds/dimsum.ts";
import { crown } from "../../bosses/bao/crown.ts";
import { SHADE, look } from "../../shade.ts";
import { shadeUnder } from "../../kit.ts";
import { Sewing, dye } from "../felt/shape.ts";
import { KITCHEN } from "./light.ts";
import { BAMBOO, BRASS, COOK } from "./stuff.ts";
import { basket, dome, of, torus } from "./things.ts";

/** Bones: vents 0 to 2, their lids 3 to 5, baskets 6 to 8, the big lid 9. PICTURE: -1 to 1, on cream. ENAMEL: the color of the picture. */
const BONES = 10, PICTURE = 20, ENAMEL = 21, CLOTH = 22;
const GOLD = [1, 0.68, 0.26], WHITE = dye("#f7eeda");
/** How large the baskets are, and how much smaller while somebody carries one. */
export const BASKET = { r: 1.36, h: 0.82 }, CARRIED = 0.7;

/** Which bone a surface hangs on is written into `extra` as bone + kind of picture / 10. */
export function buildTricks(fine: number, only?: number): BufferGeometry {
  const on = new Sewing(), sides = Math.max(14, Math.round(32 * fine)), one = new Matrix4(), parts: { from: number; bone: number }[] = []; let bone = 0; const begin = (n: number) => { bone = n; parts.push({ from: on.mark(), bone: n }); };
  const disc = (r: number, y: number, n: number, up = 0) => on.surface(sides, 1, (u, v) => { const a = u * Math.PI * 2; return { p: [Math.sin(a) * r * v, y + up * (1 - v * v), Math.cos(a) * r * v], m: [Math.sin(a) * v, -Math.cos(a) * v] }; }, of(PICTURE, WHITE, n), [0, y - 9, 0]);
  const wants = (n: number) => only === undefined || only === n; on.place(one, false);
  for (let i = 0; i < 3; i++) {
    if (wants(i)) { begin(i); on.lathe([[1.92, 0], [1.9, 0.1], [1.72, 0.17], [1.56, 0.14], [1.54, 0.05]], sides, (k) => (k === 1 ? of(ENAMEL, WHITE, i + 1) : of(BRASS, GOLD))); disc(1.55, 0.05, i + 1); }
    if (wants(3 + i)) { begin(3 + i); on.lathe([[1.5, 0], [1.52, 0.1], [1.4, 0.2], [1.16, 0.30]], sides, of(BRASS, GOLD)); disc(1.16, 0.30, i + 1, 0.06); on.lathe([[0.08, 0.34], [0.07, 0.44], [0.14, 0.48], [0.14, 0.56], [0, 0.6]], 10, of(BRASS, GOLD)); }
    if (wants(6 + i)) {
      begin(6 + i); basket(on, BASKET.r, 0, BASKET.h, sides, false); on.lathe([[BASKET.r * 1.045, BASKET.h * 0.3], [BASKET.r * 1.045, BASKET.h * 0.7]], sides, of(ENAMEL, WHITE, i + 1)); disc(BASKET.r * 0.93, BASKET.h * 0.42, i + 1, 0.05); torus(on, [0, BASKET.h * 0.44, 0], BASKET.r * 0.89, 0.05, of(CLOTH, WHITE), sides, 4);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, r = BASKET.r * 1.06, c = Math.cos(a), s = Math.sin(a); on.surface(10, 1, (u, v) => { const b = u * Math.PI * 2, x = Math.sin(b) * 0.3 * v, y = BASKET.h * 0.5 + Math.cos(b) * 0.3 * v; return { p: [s * r + c * x, y, c * r - s * x], m: [Math.sin(b) * v, Math.cos(b) * v] }; }, of(PICTURE, WHITE, i + 1), [0, 0.4, 0]); }
    }
  }
  if (wants(9)) { begin(9); dome(on, BASKET.r, 0, 0.92, sides); }
  const g = on.done(), index = g.index!, n = g.getAttribute("position").count, own = new Float32Array(n); parts.push({ from: index.count, bone }); for (let k = 0; k + 1 < parts.length; k++) for (let q = parts[k].from; q < parts[k + 1].from; q++) own[index.getX(q)] = only === undefined ? parts[k].bone : 0; g.setAttribute("aBone", new BufferAttribute(own, 1)); return g;
}
export const trickUniforms = () => ({ uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, /** How much each of them shines: 1 it is called, 2 the button would take it. */ uCall: { value: new Array<number>(BONES).fill(0) } });
export const trickSkin = (own: ReturnType<typeof trickUniforms>) => new ShaderMaterial({ name: "steamer", side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: `attribute vec2 aMeter, aKind; attribute vec4 aTint; attribute float aBone; uniform mat4 uBone[${BONES}]; uniform float uCall[${BONES}]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint; varying float vCall;
  void main() { int k = int(aBone + .5); vec4 w = uBone[k] * vec4(position, 1.); vW = w.xyz; vN = mat3(uBone[k]) * normal; vM = aMeter; vKind = aKind; vTint = aTint; vCall = uCall[k]; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `#define SHADE_FRAGMENT
  ${SHADE}
  ${KITCHEN}
  ${COOK}
  varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint; varying float vCall;
  void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; float is = vKind.x + .5; if (dot(n, v) < 0.) n = -n; vec3 ink = emblemInk(vKind.y); float beat = .5 + .5 * sin(uTime * 5.);
    if (is < 1.) { vec4 b = vKind.y > .5 ? vec4(vTint.rgb * (.78 + .3 * cloud(vec2(vM.x * .6, vM.y * 16.))), 1.) : plaited(vM, vTint.rgb, .24); col = b.rgb * shadeLight(vW, n) + uKeyColor * b.rgb * pow(max(dot(n, normalize(uKey + v)), 0.), 20.) * .35 + kitchenAt(reflect(-v, n), 1.) * .16 * fres(n, v); }
    else if (is < 7.) col = brass(vW, n, v, vTint.rgb);
    else if (is < 21.) { float px = fwidth(vM.x) + fwidth(vM.y) * .5 + .005; vec2 e = emblem(vM * 1.10, vKind.y, px); vec3 c = mix(vTint.rgb, ink, e.x); c = mix(c, vTint.rgb, e.y * e.x); float rim = length(vM); c = mix(c, ink, smoothstep(.88 - px, .88 + px, rim)); col = steamed(vW, n, v, c) + mix(ink * 1.3, vTint.rgb * .35, .35 * (1. - e.x)) * min(vCall, 1.) * (.18 + .3 * beat); }
    else if (is < 22.) col = glossy(vW, n, v, ink, .8) + ink * min(vCall, 1.) * (.25 + .5 * beat);
    else col = steamed(vW, n, v, vTint.rgb);
    // What the button would take now has a bright edge.
    float e = 1. - max(dot(n, v), 0.); col += vec3(1., .9, .55) * clamp(vCall - 1., 0., 1.) * (.10 + .75 * e * e) * (.7 + .3 * beat);
    gl_FragColor = vec4(shadeFinish(col, vW), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });

/** Soft puffs that rise out of up to `places` spots. `uFrom` x, z, how strong (0 none, 1 a vent, 3 a whole column), and its height above the ground. */
export function createSteam(places: number, each: number): { mesh: Mesh; from: Vector4[]; dispose(): void } {
  const many = places * each, g = new InstancedBufferGeometry(), own = new Float32Array(many * 4), rolls = (i: number, k: number) => { const x = Math.sin((i + 1) * k) * 43758.5; return x - Math.floor(x); }; for (let i = 0; i < many; i++) own.set([i % places, (Math.floor(i / places) + rolls(i, 3.1) * 0.4) / each, rolls(i, 12.9), rolls(i, 78.2)], i * 4);
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aOwn", new InstancedBufferAttribute(own, 4)); g.instanceCount = many; const from = Array.from({ length: places }, () => new Vector4());
  const m = new ShaderMaterial({ name: "steam", transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...look, uFrom: { value: from } }, vertexShader: `${SHADE}
    attribute vec4 aOwn; uniform vec4 uFrom[${places}]; varying vec3 vW; varying vec2 vAt; varying float vA; void main() { vec4 f = uFrom[int(aOwn.x + .5)]; float s = min(f.z, 3.), k = fract(aOwn.y + uTime * mix(.34, .9, clamp(s - 1., 0., 1.))), a = aOwn.z * 6.28; float wide = mix(.75, 1.7, clamp((s - 1.) * .6, 0., 1.));
      vec3 at = vec3(f.x + sin(a) * wide * (.35 + .4 * k) + sin(uTime * .9 + aOwn.w * 9.) * .22 * k, f.w + .15 + k * mix(2.5, 4.4, clamp(s - 1., 0., 1.)), f.y + cos(a) * wide * (.35 + .4 * k)); vW = at; vAt = position.xy; vec4 p = viewMatrix * vec4(at, 1.); float big = (.42 + .75 * k) * (.75 + .5 * aOwn.w) * (.8 + .22 * s) * step(.02, s); vA = min(s, 1.) * smoothstep(0., .14, k) * (1. - k) * mix(.52, .66, clamp(s - 1., 0., 1.)) * smoothstep(3., 6., -p.z); p.xy += position.xy * big; gl_Position = projectionMatrix * p; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW; varying vec2 vAt; varying float vA; void main() { float r = length(vAt); float a = vA * (1. - smoothstep(.15, 1., r)); vec3 c = mix(vec3(.62, .66, .74), vec3(1.08, .98, .86), .5 + .5 * dot(normalize(vec3(vAt, .6)), normalize(vec3(-.4, .75, .5)))); gl_FragColor = shadeBlend(vec4(c * a, a), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "steam"; mesh.frustumCulled = false; mesh.renderOrder = 4; return { mesh, from, dispose() { g.dispose(); m.dispose(); } };
}

const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
export function createTricks(low: boolean): { meshes: Mesh[]; frame(dt: number, state: GameState, time: number): void; dispose(): void } {
  const own = trickUniforms(), g = buildTricks(low ? 0.5 : 1), m = trickSkin(own), mesh = new Mesh(g, m), steam = createSteam(3, low ? 5 : 11), bone = own.uBone.value, call = own.uCall.value, q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), big = new Vector3(), strong = [0, 0, 0], hush = [1, 1, 1], turned = [0, 0, 0, 0], was: string[] = ["", "", "", ""], size = [1, 1, 1, 1]; mesh.name = "steamer"; mesh.frustumCulled = false;
  const set = (n: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number) => { bone[n].compose(at.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), big.setScalar(Math.max(1e-4, s))); };
  return {
    meshes: [mesh, steam.mesh],
    frame(dt, state, time) {
      const b = state.boss?.id === "bao" ? state.boss : null, idea = state.boss ? undefined : state.idea?.parts, soon = (k: number) => 1 - Math.exp(-k * dt);
      VENTS.forEach((p, i) => {
        const v = b ? b.x[`v${i + 1}`] : 0, w = idea?.[i], limp = !!b && LIMP.has(b.act), open = !limp && v === 1; set(i, p[0], 0, p[2], 0, 0, 0, 1);
        // The brass lid: it rattles, flies up on the steam, or lies there. In the fight it is gone as long as the vent is needed.
        let ly = 0.1, rx = 0, rz = 0, want = 0; if (w) { if (w.act === "ready") { const r = Math.max(0, Math.sin(time * 2.1 + i * 2)) ** 2; ly += 0.07 * r * Math.abs(Math.sin(time * 27 + i)); rx = 0.05 * r * Math.sin(time * 31 + i); rz = 0.05 * r * Math.cos(time * 23 + i); want = 0.6; } else if (w.act === "puff") { const k = Math.min(1, w.t / w.dur); ly += 5.2 * Math.sin(k * Math.PI) ** 0.7; rx = w.t * 9; rz = Math.sin(w.t * 7) * 0.4; want = k < 0.85 ? 3 : 0.5; } } else want = open ? 1 : v === 2 && !limp ? 0.45 : 0;
        hush[i] += ((b && v > 0 ? 0 : 1) - hush[i]) * soon(9); if (!b) hush[i] = 1; set(3 + i, p[0], ly, p[2], rx, 0, rz, hush[i] < 0.02 ? 0 : hush[i]); call[i] = open ? 1 : 0; call[3 + i] = w?.act === "ready" ? (state.grabTarget === -2 - i ? 2 : 0.6) : 0;
        strong[i] += (want - strong[i]) * soon(want > strong[i] ? 9 : 5); const sits = b?.x.seat === i + 1; steam.from[i].set(p[0], p[2], sits && b.act !== "steam" ? strong[i] * 0.6 : strong[i], v === 2 ? 0.7 : 0.05);
      });
      for (let i = 0; i < 4; i++) {
        const n = 6 + i, p = b?.parts?.[i]; if (!p || p.act === "none") { set(n, 0, -30, 0, 0, 0, 0, 0); call[n] = 0; continue; }
        const held = p.act === "held" || p.act === "brought" || p.act === "puff"; if (p.act !== was[i]) { if (p.act === "off" || p.act === "pop") turned[i] = 0; was[i] = p.act; } size[i] += ((held ? CARRIED : 1) - size[i]) * soon(12);
        let [x, y, z] = p.pos, rx = 0, ry = 0, rz = 0; if (held) { rx = 0.09 * Math.sin(time * 5.1 + i); rz = 0.09 * Math.cos(time * 4.3 + i); if (p.act === "puff") { rx += Math.sin(p.t * 24) * 0.25; rz += Math.cos(p.t * 21) * 0.25; } } else if (p.act === "off") { ry = p.t * 10; rx = Math.sin(p.t / p.dur * Math.PI) * 0.8; }
        // On its vent it settles with a small bounce.
        else if (p.act === "on" && i < 3) { y = 0.12 + 0.35 * Math.exp(-p.t * 9) * Math.abs(Math.cos(p.t * 16)); const s = b!.act === "steam" && b!.x.seat === i + 1 ? 1 : 0; rx = s * 0.035 * Math.sin(time * 41); rz = s * 0.035 * Math.cos(time * 37); }
        if (i === 3 && p.act === "on") { x = crown.x; y = crown.y; z = crown.z; ry = crown.yaw; rz = crown.tip; const s = b!.act === "steam" ? 1 : 0; rx = s * 0.06 * Math.sin(time * 39); rz += s * 0.06 * Math.cos(time * 33); }
        set(n, x, y, z, rx, ry, rz, size[i]); const lies = p.act === "lies"; call[n] = state.grabTarget === -2 - i && lies ? 2 : 0; if (y < 1.5 && (lies || p.act === "pop" || p.act === "off")) shadeUnder([x, y, z] as V3, 1.55 * size[i], 0.9);
      }
    },
    dispose() { g.dispose(); m.dispose(); steam.dispose(); },
  };
}
