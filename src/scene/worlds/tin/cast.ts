/** The long shade that the lamp throws from the walls of card. It is flat on the ground and follows a wall while it folds up. The shade of everything that stands still is painted in the ground. */
import { BufferAttribute, BufferGeometry, Matrix4, ShaderMaterial, type InstancedMesh } from "three";
import { SHADE, look } from "../../kit.ts";
import { movingMesh, type Moving } from "../../home/moving.ts";

/** How far the soft edge reaches out, as a part of the wall. */
const OUT = 0.12;
export function createCast(things: Moving[], w: number, h: number): { mesh: InstancedMesh; /** `size` makes the shade of one wall smaller. */ update(size: (i: number) => Matrix4): void; dispose(): void } {
  const k = w / 2 * (1 + OUT), top = h * (1 + OUT), g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-k, 0, 0, k, 0, 0, k, top, 0, -k, top, 0]), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array([-1 - OUT, 0, 1 + OUT, 0, 1 + OUT, 1 + OUT, -1 - OUT, 1 + OUT]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new ShaderMaterial({
    name: "cast", transparent: true, depthWrite: false, side: 2, uniforms: { ...look },
    vertexShader: `${SHADE}
      varying vec2 vUv; varying vec3 vW; void main() { vec4 q = modelMatrix * instanceMatrix * vec4(position, 1.); float high = max(q.y, 0.); vW = vec3(q.x - uKey.x / uKey.y * high, .035, q.z - uKey.z / uKey.y * high); vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: `
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec2 vUv; varying vec3 vW; void main() { float soft = .02 + .10 * vUv.y, k = (1. - smoothstep(1. - soft, 1. + soft, abs(vUv.x))) * (1. - smoothstep(1. - soft, 1. + soft, vUv.y)); gl_FragColor = vec4(.045, .022, .060, k * .62);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const { mesh, update } = movingMesh(things, g, m); mesh.name = "cast"; mesh.renderOrder = 1; const at = new Matrix4();
  return { mesh, update(size) { update(); things.forEach((t, i) => mesh.setMatrixAt(i, at.copy(t.at).multiply(size(i)))); }, dispose() { mesh.dispose(); g.dispose(); m.dispose(); } };
}
