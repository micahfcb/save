import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial } from "three";
import type { V3 } from "../../../contract.ts";

const vertex = `
  attribute vec3 direction;
  attribute vec3 ink;
  attribute vec3 stroke;
  varying vec3 vInk;
  varying vec2 vStroke;
  void main() {
    vec3 p = (modelViewMatrix * vec4(position, 1.)).xyz;
    vec3 tangent = normalize(mat3(modelViewMatrix) * direction);
    vec3 side = cross(tangent, normalize(p));
    side /= max(.001, length(side));
    gl_Position = projectionMatrix * vec4(p + side * stroke.x, 1.);
    vInk = ink;
    vStroke = vec2(sign(stroke.x), stroke.y * exp(-max(0., -p.z - 30.) * .009));
  }
`;
const fragment = `
  varying vec3 vInk;
  varying vec2 vStroke;
  void main() {
    float x = abs(vStroke.x);
    float core = 1. - smoothstep(.09, .28, x);
    float halo = (1. - smoothstep(.05, 1., x)) * .32;
    gl_FragColor = vec4(vInk + core * .15, (core * .8 + halo) * vStroke.y);
    #include <colorspace_fragment>
  }
`;

/** Draws outlined tubes with one camera-facing ribbon per segment. Lines share one material and buffer. */
export class Wires {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;
  private positions: Float32Array;
  private directions: Float32Array;
  private inks: Float32Array;
  private strokes: Float32Array;
  private count = 0;
  private capacity: number;

  constructor(capacity: number, dynamic = false) {
    this.capacity = capacity;
    const geometry = new BufferGeometry(), n = capacity * 4 * 3;
    this.positions = new Float32Array(n);
    this.directions = new Float32Array(n);
    this.inks = new Float32Array(n);
    this.strokes = new Float32Array(n);
    const attribute = (name: string, array: Float32Array) => {
      const value = new BufferAttribute(array, 3);
      if (dynamic) value.setUsage(DynamicDrawUsage);
      geometry.setAttribute(name, value);
    };
    attribute("position", this.positions);
    attribute("direction", this.directions);
    attribute("ink", this.inks);
    attribute("stroke", this.strokes);
    const indices = new Uint16Array(capacity * 6);
    for (let i = 0; i < capacity; i++) {
      const j = i * 4;
      indices.set([j, j + 2, j + 1, j + 1, j + 2, j + 3], i * 6);
    }
    geometry.setIndex(new BufferAttribute(indices, 1));
    const material = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, forceSinglePass: true, toneMapped: false });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = dynamic ? 4 : 2;
  }

  clear(): void { this.count = 0; }

  line(a: V3, b: V3, color: Color, width: number, alpha = 1): void {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    if (this.count >= this.capacity || alpha <= 0.01 || dx * dx + dy * dy + dz * dz < 1e-8) return;
    let i = this.count++ * 12;
    for (let corner = 0; corner < 4; corner++) {
      const p = corner < 2 ? a : b;
      this.positions[i] = p[0]; this.positions[i + 1] = p[1]; this.positions[i + 2] = p[2];
      this.directions[i] = dx; this.directions[i + 1] = dy; this.directions[i + 2] = dz;
      this.inks[i] = color.r; this.inks[i + 1] = color.g; this.inks[i + 2] = color.b;
      this.strokes[i] = corner % 2 ? width : -width; this.strokes[i + 1] = alpha;
      i += 3;
    }
  }

  path(points: readonly V3[], color: Color, width: number, alpha = 1, closed = false): void {
    for (let i = 1; i < points.length; i++) this.line(points[i - 1], points[i], color, width, alpha);
    if (closed && points.length > 2) this.line(points[points.length - 1], points[0], color, width, alpha);
  }

  done(): void {
    const g = this.mesh.geometry;
    g.setDrawRange(0, this.count * 6);
    this.mesh.visible = this.count > 0;
    for (const key of ["position", "direction", "ink", "stroke"]) {
      const attribute = g.getAttribute(key) as BufferAttribute;
      attribute.clearUpdateRanges();
      if (this.count) attribute.addUpdateRange(0, this.count * 12);
      attribute.needsUpdate = true;
    }
  }

  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

export const TAU = Math.PI * 2;
export const loop = (count: number, at: (angle: number) => V3): V3[] => Array.from({ length: count }, (_, i) => at(i * TAU / count));
export const ellipse = (x: number, y: number, z: number, rx: number, rz: number, n = 28): V3[] => loop(n, (a) => [x + Math.cos(a) * rx, y, z + Math.sin(a) * rz]);
export const star = (n: number, last: (x: number, y: number) => V3, size = 1): V3[] => loop(n * 2, (a) => { const r = (Math.round(a * n / Math.PI) % 2 ? .44 : 1) * size; return last(Math.sin(a) * r, Math.cos(a) * r); });
