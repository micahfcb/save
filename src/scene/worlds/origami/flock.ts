/** One flock of cranes on a slow way around the arena. They beat their wings in the shader, one after the other, so that only one matrix changes in each picture. */
import { Color, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Vector3, type ShaderMaterial } from "three";
import { Folder, dye, type Paper } from "./fold.ts";
import { crane } from "./models.ts";

/** Meters from the middle, seconds for one round, and where on the round they are when the level begins: left of the jail. */
const FAR = 27, ROUND = 110, BEGIN = -0.62;
/** Places in the flock: behind the first one, to the outside, up, all in meters, then the size. */
const PLACES = [[0, 0, 0, 1.7], [4.2, 2.4, 0.8, 1.5], [4.6, -2.6, -0.3, 1.55], [8.9, 4.6, 1.5, 1.45], [9.4, -4.2, 0.3, 1.4], [13.8, 5.6, 1.9, 1.35], [14.6, -4.8, 0.9, 1.4]] as const;
const WHITE: Paper = { dye: dye("#eeeaf0"), line: 1.4 }, ROSE = new Color().setRGB(0.95, 0.42, 0.55), PLAIN = new Color(1, 1, 1);

export function createFlock(material: ShaderMaterial): { mesh: Mesh; frame(time: number): void; dispose(): void } {
  const on = new Folder(); on.place(new Matrix4()); crane(on, 0, WHITE, { ...WHITE, layers: 2.2 }); const one = on.done(), g = new InstancedBufferGeometry(); g.index = one.index; for (const [name, a] of Object.entries(one.attributes)) g.setAttribute(name, a);
  const at = new Float32Array(PLACES.length * 4), look = new Float32Array(PLACES.length * 4), p = new Vector3();
  PLACES.forEach(([behind, out, up, size], i) => { const r = FAR + out, a = behind / FAR; p.set(-Math.sin(a) * r, 8.8 + up, -Math.cos(a) * r); at.set([p.x, p.y, p.z, size], i * 4); const c = i % 3 === 1 ? ROSE : PLAIN; look.set([c.r, c.g, c.b, i * 1.7], i * 4); });
  g.setAttribute("aBird", new InstancedBufferAttribute(at, 4)); g.setAttribute("aLook", new InstancedBufferAttribute(look, 4)); g.instanceCount = PLACES.length;
  const mesh = new Mesh(g, material); mesh.name = "flock"; mesh.frustumCulled = false;
  return { mesh, frame(time) { mesh.rotation.y = -(BEGIN + time / ROUND * Math.PI * 2); }, dispose() { g.dispose(); one.dispose(); } };
}
