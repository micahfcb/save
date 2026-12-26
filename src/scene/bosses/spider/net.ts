/** The net of the hero spider: a round web of soft teal cords, as his cape, with lime knots at its edge. It flies open, and falls over those whom it has caught. One draw call. */
import { DoubleSide, Mesh, ShaderMaterial, Vector4, type Object3D } from "three";
import type { V3 } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";

const RAYS = 9;
function shape(fine: boolean) {
  const on = new Sewing(), cord: Style = { is: 0, dye: dye("#3fd0c0") }, knot: Style = { is: 1, dye: dye("#a8f25a") }, at = (a: number, r: number): V3 => [Math.cos(a) * r, 0, Math.sin(a) * r];
  for (let i = 0; i < RAYS; i++) on.tube(Array.from({ length: fine ? 7 : 5 }, (_, k) => at(i / RAYS * Math.PI * 2, 0.04 + 0.96 * k / (fine ? 6 : 4))), 0.046, 5, cord);
  // Between the rays the cords hang through, as in every web.
  for (const r of [0.28, 0.52, 0.76, 1]) { const n = RAYS * (fine ? 4 : 3); on.tube(Array.from({ length: n }, (_, k) => { const u = (k / n * RAYS) % 1; return at(k / n * Math.PI * 2, r * (1 - 0.10 * Math.sin(u * Math.PI))); }), 0.04, 5, cord, true); }
  for (let i = 0; i < RAYS; i++) { const [x, , z] = at(i / RAYS * Math.PI * 2, 1); on.surface(8, 5, (u, v) => { const a = u * Math.PI * 2, h = (v - 0.5) * Math.PI; return { p: [x + Math.cos(a) * Math.cos(h) * 0.115, Math.sin(h) * 0.115, z + Math.sin(a) * Math.cos(h) * 0.115], m: [0, 0] }; }, knot, [x, 0, z]); }
  return on.done();
}
/** uNet: middle and radius. uHow: x heading, y 1 falls over them as a dome, z how much is there, w time. */
export function createNet(fine: boolean): { mesh: Mesh<ReturnType<typeof shape>, ShaderMaterial>; uNet: Vector4; uHow: Vector4; dispose(): void } {
  const uNet = new Vector4(0, -9, 0, 0.001), uHow = new Vector4(0, 0, 1, 0), m = new ShaderMaterial({ name: "net of the spider", side: DoubleSide, uniforms: { ...look, uNet: { value: uNet }, uHow: { value: uHow } }, vertexShader: /* glsl */ `
    attribute vec2 aKind; attribute vec4 aTint; uniform vec4 uNet, uHow; varying vec3 vW, vN, vTint; varying float vKnot;
    void main() {
      float r = length(position.xz), flap = sin(uHow.w * 17. + r * 5. + atan(position.x, position.z) * 2.), c = cos(uHow.x), s = sin(uHow.x); vec3 to = vec3(s, 0., -c), side = vec3(c, 0., s);
      float spin = uHow.w * 5. * (1. - uHow.y), cs = cos(spin), sn = sin(spin); vec2 q = mat2(cs, sn, -sn, cs) * position.xz;
      // It flies like an open umbrella, its edge behind.
      vec3 fly = (side * q.x + vec3(0., 1., 0.) * q.y) * uNet.w - to * r * r * uNet.w * (.35 + .08 * flap) + vec3(0., .55, 0.) + to * position.y;
      vec3 lie = vec3(q.x, 0., q.y) * uNet.w * (.55 + .45 * r) + vec3(0., (1. - r * r) * 1.25 + .05 + position.y, 0.);
      vec3 p = mix(fly, lie, uHow.y) * mix(.02, 1., uHow.z); vW = uNet.xyz + p; vN = normalize(mix(-to, vec3(q.x, .8, q.y), uHow.y) + normal * .8); vTint = aTint.rgb; vKnot = aKind.x; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
    }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW, vN, vTint; varying float vKnot;
    void main() { vec3 n = normalize(vN); vec3 c = vTint * (shadeLight(vW, n) * .7 + .30 + vKnot * .75); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(shape(fine), m); mesh.name = "net"; mesh.frustumCulled = false; return { mesh, uNet, uHow, dispose() { mesh.geometry.dispose(); m.dispose(); } };
}
/** For the picture on the button: the open net seen from the front, with him behind it or alone. */
export function netPicture(): Object3D { const net = createNet(true); net.uNet.set(0, 0, 0, 1); net.uHow.set(Math.PI, 0, 1, 0.3); return net.mesh; }
