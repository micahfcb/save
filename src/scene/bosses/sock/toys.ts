/** What flies out of the mouth of the sock, or into it: a ball of yarn (only in the entrance) and a giant button. Each is one mesh, size 0 when it is not there. */
import { BufferAttribute, type BufferGeometry, Euler, ExtrudeGeometry, IcosahedronGeometry, Mesh, Path, type ShaderMaterial, Shape, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clay } from "../../cast/clay.ts";

/** Half of the ball of yarn and half of the button, in metres. */
export const YARN = 0.5, BUTTON = 0.52;
const bare = (g: BufferGeometry): BufferGeometry => { const o = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(o.attributes)) if (k !== "position" && k !== "normal") o.deleteAttribute(k); return o; };
const joined = (list: BufferGeometry[]): BufferGeometry => { const g = mergeGeometries(list.map(bare))!; g.setAttribute("uv", new BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2)); for (const l of list) l.dispose(); return g; };

/** Windings in all directions around a core. */
function yarn(low: boolean): BufferGeometry {
  const list: BufferGeometry[] = [new IcosahedronGeometry(YARN * 0.9, low ? 1 : 2)], rings = low ? 8 : 16;
  for (let i = 0; i < rings; i++) for (const side of low ? [0] : [-0.5, 0.5]) { const off = side * 0.14, g = new TorusGeometry(Math.sqrt((YARN * 0.94) ** 2 - off * off), 0.07, low ? 4 : 5, low ? 16 : 22); g.translate(0, 0, off); const a = i * 2.4; g.applyQuaternion(new Mesh().quaternion.setFromEuler(new Euler(a, i * 1.3, a * 0.6))); list.push(g); }
  return joined(list);
}
/** Four holes and a thick edge. Its axis is x. It spins like a disc with the face to the hero, because an edge is hard to see from the front. */
function button(low: boolean): BufferGeometry {
  const disc = new Shape(), n = low ? 12 : 18; disc.absarc(0, 0, BUTTON * 0.86, 0, Math.PI * 2, false); for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const h = new Path(); h.absarc(x * 0.13, y * 0.13, 0.068, 0, Math.PI * 2, true); disc.holes.push(h); }
  const plate = new ExtrudeGeometry(disc, { depth: 0.10, bevelEnabled: false, curveSegments: n }); plate.translate(0, 0, -0.05); return joined([plate, new TorusGeometry(BUTTON * 0.86, 0.10, low ? 6 : 8, n * 2)]).rotateY(Math.PI / 2);
}

export class Toys {
  readonly yarn: Mesh; readonly button: Mesh; private mats: ShaderMaterial[]; private rolled = 0; private was = [0, 0];
  constructor(low: boolean) {
    // Yellow, because the ball must be seen on blue denim at midnight and on the pink rim at sunset. The loss picture shows the same color.
    this.mats = [clay({ color: "#ffd020", grain: "box", grainScale: 0.5, gloss: 0.05, rim: 0.7 }), clay({ color: "#e8503f", grain: "box", grainScale: 0.4, gloss: 0.75, rim: 0.5 })];
    this.yarn = new Mesh(yarn(low), this.mats[0]); this.button = new Mesh(button(low), this.mats[1]); this.yarn.name = "yarn"; this.button.name = "button"; for (const m of [this.yarn, this.button]) { m.frustumCulled = false; m.rotation.order = "YXZ"; } this.hide();
  }
  hide(): void { for (const m of [this.yarn, this.button]) { m.scale.setScalar(0.001); m.position.y = -9; } this.rolled = 0; }
  /** Rolls as far as it moves. Turning jumps twelve times a second, like everything here. */
  show(what: "yarn" | "button", x: number, y: number, z: number, heading: number, size: number, fresh: boolean): void {
    const m = this[what]; if (!fresh) this.rolled += Math.hypot(x - this.was[0], z - this.was[1]) / YARN; this.was[0] = x; this.was[1] = z; m.scale.setScalar(size); m.position.set(x, y, z); m.rotation.set(Math.floor(this.rolled / 0.35) * 0.35, Math.PI - heading + (what === "button" ? 1.25 : 0), 0);
  }
  /** Leaves out what is not there now. */
  trim(): void { for (const m of [this.yarn, this.button]) m.visible = m.position.y > -8; }
  get calls(): number { return (this.yarn.visible ? 1 : 0) + (this.button.visible ? 1 : 0); }
  get triangles(): number { return [this.yarn, this.button].reduce((n, m) => n + (m.visible ? m.geometry.getAttribute("position").count / 3 : 0), 0); }
  dispose(): void { for (const m of [this.yarn, this.button]) m.geometry.dispose(); for (const m of this.mats) m.dispose(); }
}
