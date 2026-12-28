/** A hand-painted wooden carousel pony. It faces local +Z and rests at y=0. */
import { BufferAttribute, BufferGeometry, Color, Vector3 } from "three";

type V = readonly [number, number, number];
type Ring = { at: V; u: number; v: number };
type Hue = (row: number, segment: number) => string;
const CREAM = "#f2deac", WHITE = "#fff0cc", SHADE = "#d19a67", HOOVES = "#634865";
const GOLD = "#d2a35b", BRASS = "#f2c473", RED = "#9e475f", CORAL = "#d06c78";
const TEAL = "#477a7c", PALE = "#82afa0", INK = "#343048";
const TAU = Math.PI * 2;

export function pony(fine: boolean): BufferGeometry {
  const position: number[] = [], normal: number[] = [], tint: number[] = [], piece: number[] = [], ind: number[] = [];
  const av = new Vector3(), bv = new Vector3(), cv = new Vector3(), n = new Vector3(), c = new Color();
  const triangle = (a: V, b: V, d: V, color: string) => {
    av.set(...a); bv.set(...b); cv.set(...d);
    n.subVectors(bv, av).cross(cv.sub(av)).normalize();
    c.set(color);
    for (const v of [a, b, d]) {
      ind.push(position.length / 3);
      position.push(...v);
      normal.push(n.x, n.y, n.z);
      tint.push(c.r, c.g, c.b);
      piece.push(0, 0);
    }
  };
  const loft = (rings: Ring[], segments: number, axis: "z" | "down", color: Hue) => {
    const cross = (r: Ring, i: number): V => {
      const a = TAU * i / segments, [x, y, z] = r.at;
      if (axis === "z") return [x + r.u * Math.sin(a), y + r.v * Math.cos(a), z];
      return [x + r.u * Math.sin(a), y, z + r.v * Math.cos(a)];
    };
    const end = rings.length - 1;
    const reversed = axis === "z" && rings[0].at[2] > rings[end].at[2];
    const sides = (a: V, b: V, d: V, color: string) => reversed ? triangle(a, d, b, color) : triangle(a, b, d, color);
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < segments; i++) {
      const a = cross(rings[j], i), b = cross(rings[j], (i + 1) % segments);
      const d = cross(rings[j + 1], i), e = cross(rings[j + 1], (i + 1) % segments);
      sides(a, d, e, color(j, i));
      sides(a, e, b, color(j, i));
    }
    for (let i = 1; i + 1 < segments; i++) {
      sides(cross(rings[0], 0), cross(rings[0], i), cross(rings[0], i + 1), color(0, i));
      sides(cross(rings[end], 0), cross(rings[end], i + 1), cross(rings[end], i), color(end, i));
    }
  };
  const ring = (x: number, y: number, z: number, u: number, v: number): Ring => ({ at: [x, y, z], u, v });

  const body = [
    ring(0, .757, -.641, .108, .111), ring(0, .749, -.432, .224, .226),
    ring(0, .786, -.184, .276, .242), ring(0, .821, .211, .279, .237),
    ring(0, .867, .454, .167, .160),
  ];
  loft(body, fine ? 10 : 6, "z", (row, seg) => {
    const long = fine ? 10 : 6, wrap = Math.min(seg, long - 1 - seg);
    if (row === 2 && wrap === 0) return RED;
    if (row === 2 && wrap === 1) return TEAL;
    if (row === 1 && wrap === 0) return GOLD;
    return wrap < long * .27 ? WHITE : wrap < long * .36 ? CREAM : SHADE;
  });
  const neck = [
    ring(0, .884, .186, .156, .232), ring(0, 1.037, .321, .158, .276),
    ring(0, 1.208, .474, .143, .202), ring(0, 1.211, .602, .126, .150),
    ring(0, 1.122, .714, .111, .116), ring(0, 1.088, .818, .081, .071),
  ];
  loft(neck, fine ? 9 : 5, "z", (row, seg) => row === 4 ? GOLD : seg === 0 || seg === (fine ? 8 : 4) ? WHITE : CREAM);
  for (const side of [-1, 1]) {
    const x = side * .174;
    for (const front of [false, true]) {
      const z = front ? .303 : -.450;
      const y = front === (side > 0) ? .166 : .139;
      loft([
        ring(x, .716, z, .097, .111), ring(x + side * .017, y, z - (front ? -.032 : .024), .055, .059),
        ring(x + side * .019, 0, z + (front ? .073 : -.017), .064, .090),
      ], fine ? 6 : 4, "down", (row) => row === 0 ? front ? CREAM : SHADE : HOOVES);
    }
    const x0 = side * .089;
    const earBase: V = [x0, 1.340, .523], tip: V = [side * .125, 1.500, .540];
    const a: V = [x0 + side * .050, 1.357, .490], b: V = [x0 - side * .050, 1.342, .526], d: V = [x0, 1.351, .597];
    triangle(earBase, a, d, CREAM);
    triangle(a, tip, d, WHITE);
    triangle(d, tip, b, SHADE);
    triangle(tip, a, b, CREAM);
    const eyeX = side * .125, eyeZ = .640, eyeY = 1.229;
    const eye: [V, V, V] = [[eyeX, eyeY + .027, eyeZ - .011], [eyeX, eyeY - .019, eyeZ - .033], [eyeX, eyeY - .024, eyeZ + .016]];
    if (side < 0) triangle(...eye, INK);
    else triangle(eye[0], eye[2], eye[1], INK);
    const x1 = side * .307, y0 = .849;
    const cloth: [V, V, V, V] = [[x1, 1.002, -.338], [x1, 1.002, .118], [side * .281, .783, .116], [side * .279, .761, -.294]];
    if (side < 0) {
      triangle(cloth[0], cloth[2], cloth[1], PALE);
      triangle(cloth[0], cloth[3], cloth[2], TEAL);
      triangle([x1, y0, -.125], [x1, y0 + .074, -.195], [x1, y0 + .074, -.062], BRASS);
    } else {
      triangle(cloth[0], cloth[1], cloth[2], PALE);
      triangle(cloth[0], cloth[2], cloth[3], TEAL);
      triangle([x1, y0, -.125], [x1, y0 + .074, -.062], [x1, y0 + .074, -.195], BRASS);
    }
    const seamA: V = [0, 1.044, -.320], seamB: V = [0, 1.042, .108];
    const checkA: V = [side * .113, 1.202, .644], checkB: V = [side * .112, 1.204, .682];
    const checkC: V = [side * .115, 1.075, .703], checkD: V = [side * .116, 1.068, .662];
    if (side > 0) {
      triangle(seamA, seamB, cloth[1], RED);
      triangle(seamA, cloth[1], cloth[0], CORAL);
      triangle(checkA, checkB, checkC, BRASS);
      triangle(checkA, checkC, checkD, BRASS);
    } else {
      triangle(seamA, cloth[1], seamB, RED);
      triangle(seamA, cloth[0], cloth[1], CORAL);
      triangle(checkA, checkC, checkB, BRASS);
      triangle(checkA, checkD, checkC, BRASS);
    }
    if (fine) {
      const x2 = side * .313;
      const stripe = (a: V, b: V, t: number, color: string) => {
        const ay: V = [a[0], a[1] - t, a[2]], by: V = [b[0], b[1] - t, b[2]];
        if (side < 0) { triangle(a, by, b, color); triangle(a, ay, by, color); }
        else { triangle(a, b, by, color); triangle(a, by, ay, color); }
      };
      stripe([x2, .914, -.297], [x2, .914, .092], .016, GOLD);
      stripe([x2, .886, -.274], [x2, .886, .082], .012, CORAL);
      stripe([side * .131, 1.288, .590], [side * .128, 1.098, .642], .026, RED);
      const shine: [V, V, V] = [[side * .128, eyeY + .011, eyeZ - .001], [side * .128, eyeY + .002, eyeZ + .007], [side * .128, eyeY - .007, eyeZ + .004]];
      if (side < 0) triangle(...shine, WHITE);
      else triangle(shine[0], shine[2], shine[1], WHITE);
    }
  }
  loft([
    ring(0, .795, -.597, .066, .067), ring(.046, .658, -.792, .077, .099), ring(.061, .541, -.908, .034, .054),
  ], fine ? 6 : 4, "z", (row) => row === 0 ? HOOVES : RED);
  for (const side of [-1, 1]) {
    const a: V = [side * .103, 1.378, .455], b: V = [side * .099, 1.216, .320];
    const d: V = [side * .116, 1.101, .224], e: V = [side * .134, 1.283, .300];
    if (side > 0) {
      triangle(a, b, e, HOOVES);
      triangle(b, d, e, RED);
    } else {
      triangle(a, e, b, HOOVES);
      triangle(b, e, d, RED);
    }
  }

  const mesh = new BufferGeometry();
  mesh.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  mesh.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  mesh.setAttribute("color", new BufferAttribute(new Float32Array(tint), 3));
  mesh.setAttribute("aPiece", new BufferAttribute(new Float32Array(piece), 2));
  mesh.setIndex(ind);
  return mesh;
}
