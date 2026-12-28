/** Padded hills with visible seams, a velvet backing and embroidered wildflowers. */
import { BoxGeometry, CircleGeometry, PlaneGeometry, ExtrudeGeometry, Mesh, Shape, SphereGeometry, type BufferGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";
import { createAway } from "../away.ts";

type V = readonly [number, number, number];
const INK = "#284653", TEAL = "#36696e", GREEN = "#4a8175", LIGHT = "#7a9b82";
const PETROL = "#24555b", BLUE = "#496885", MAUVE = "#765478", PLUM = "#5d3b61", ROSE = "#c57684";
const GOLD = "#d5ad68", BUFF = "#ecd49c";
const TAU = Math.PI * 2;

function thread(p: Piece[], box: BufferGeometry, a: V, b: V, color: string, bone: number, width: number): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  p.push({ shape: box, at: [(a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5],
    size: [width, Math.hypot(dx, dy, dz), width], turn: [Math.atan2(dz, Math.hypot(dx, dy)), 0, -Math.atan2(dx, dy)], color, bone });
}

function petals(p: Piece[], bead: BufferGeometry, box: BufferGeometry, bone: number, org: V, r: number, tint: string, stem: number): void {
  const [x, y, z] = org;
  if (stem) {
    thread(p, box, [x + stem * .28, y - stem, z - .024], [x + r * .29, y - .092, z], LIGHT, bone, .035);
    p.push({ shape: bead, at: [x + r * .76, y - stem * .67, z - .012], size: [r * .64, r * .26, .019], turn: [0, 0, .75], color: GREEN, bone });
  }
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5 + .19;
    p.push({ shape: bead, at: [x + r * .65 * Math.cos(a), y + r * .65 * Math.sin(a), z],
      size: [r * .73, r * .40, .028], turn: [0, 0, a], color: tint, bone });
  }
  p.push({ shape: bead, at: [x, y, z + .020], size: [r * .34, r * .38, .031], color: BUFF, bone, glow: .05 });
}

function hill(w: number, h: number, wiggle: number): Shape {
  const s = new Shape();
  s.moveTo(-w * .498, .086);
  s.quadraticCurveTo(-w * .514, h * .655, -w * .336, h * (.70 + wiggle));
  s.quadraticCurveTo(-w * .226, h * (.92 + wiggle), -w * .070, h * (.85 + wiggle));
  s.quadraticCurveTo(w * .129, h, w * .261, h * .81);
  s.quadraticCurveTo(w * .460, h * .743, w * .491, h * .426);
  s.lineTo(w * .497, .086);
  s.quadraticCurveTo(w * .253, .023, w * .039, .057);
  s.quadraticCurveTo(-w * .245, .028, -w * .498, .086);
  return s;
}
const pressed = (s: Shape, depth: number, bevel: number, low: boolean) => new ExtrudeGeometry(s, {
  depth, bevelEnabled: !low, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: low ? 3 : 8,
});

function clothScenery(p: Piece[], bead: BufferGeometry, box: BufferGeometry, bone: number, w: number, h0: number, d: number, low: boolean, wall: boolean): void {
  const h = h0 * .970, z = d * .5;
  const base = hill(w * .939, h * .998, -.12);
  const color = wall ? BLUE : TEAL;
  p.push({ shape: pressed(base, d * .83, .051, low), at: [0, 0, -d * .418], color: INK, bone });
  p.push({ shape: pressed(base, .081, .035, low), at: [0, 0, z * .778], color, bone });
  const left = hill(w * .574, h * .710, -.031);
  p.push({ shape: pressed(left, .072, .029, low), at: [-w * .181, .020, z * .889], color: TEAL, bone });
  const fore = hill(w * .647, h * .490, -.132);
  p.push({ shape: pressed(fore, .051, .020, low), at: [w * .135, .011, z * .946], color: wall ? GREEN : "#5f8a78", bone });
  const lower = hill(w * .809, h * .298, -.091);
  p.push({ shape: pressed(lower, .031, .018, low), at: [-w * .073, .025, z + .023], color: wall ? MAUVE : GREEN, bone });
  const stitchedZ = z + .075, stitch = low ? new PlaneGeometry() : box;
  for (const [lane, y0] of [[0, .30], [1, .46], [2, .63]] as const) {
    const many = low ? 9 : 14;
    for (let i = 0; i < many; i++) {
      const t = (i + .14) / many, f = .72 + .20 * Math.sin(lane * 1.14);
      const line = (u: number): V => [w * (u - .5) * f, h * (y0 + .076 * Math.sin(u * TAU + lane * 1.3)) + .045, stitchedZ - .016 * lane];
      thread(p, stitch, line(t), line(t + .54 / many), lane % 2 ? GOLD : LIGHT, bone, h0 > 4 ? .022 : .019);
    }
  }
  petals(p, bead, box, bone, [-w * .226, h * .417, stitchedZ + .058], .115 * h, wall ? ROSE : GOLD, h * .190);
  petals(p, bead, box, bone, [w * .269, h * .314, stitchedZ + .038], .072 * h, wall ? GOLD : ROSE, h * .083);
  for (const sign of [-1, 1]) {
    p.push({ shape: box, at: [sign * w * .421, h * .146, .00], size: [.041, h * .260, d * .722],
      color: color, turn: [0, 0, -.103 * sign], bone });
  }
}
function cushion(p: Piece[], bead: BufferGeometry, box: BufferGeometry, bone: number, r: number, h: number, low: boolean): void {
  const vertices = low ? 10 : 27, base = new SphereGeometry(1, vertices, low ? 5 : 8, 0, TAU, 0, Math.PI * .5);
  const y0 = .105, dy = h - y0, top = bone % 2 ? MAUVE : TEAL;
  p.push({ shape: base, at: [0, y0, 0], size: [r, dy, r], color: top, bone });
  const count = low ? 4 : 11;
  const line = (a: number, f: number): V => [r * Math.sin(f) * Math.sin(a), y0 + dy * Math.cos(f) + .019, r * Math.sin(f) * Math.cos(a)];
  for (let j = 0; j < 6; j++) {
    const a = j * TAU / 6 + .21;
    for (let i = 0; i < count; i++) {
      const f = .23 + i * (1.19 / count), k = a + Math.sin(f * 4) * .10;
      thread(p, box, line(k, f), line(k, f + .073), j % 2 ? LIGHT : GOLD, bone, .024);
    }
  }
  for (const s of [-1, 1]) {
    const x = s * .292 * r;
    p.push({ shape: bead, at: [x, h * .865, .230 * r], size: [.094, .054, .081], color: GOLD, bone });
    petals(p, bead, box, bone, [x, h * .701, .766 * r], .122, s > 0 ? GOLD : ROSE, 0);
  }
}

/** The open curtain reveals a fabric badge on each existing jail jamb. */
function proscenium(spec: WorldSpec, low: boolean) {
  const { w, d, turn, pos } = spec.jail;
  const pieces: Piece[] = [], seam = new BoxGeometry();
  const medallion = low ? new CircleGeometry(1, 7) : new SphereGeometry(1, 12, 8);
  const pennant = new Shape();
  pennant.moveTo(-.452, 3.914);
  pennant.lineTo(.452, 3.914);
  pennant.lineTo(.415, 1.392);
  pennant.quadraticCurveTo(.210, 1.589, 0, 1.312);
  pennant.quadraticCurveTo(-.210, 1.589, -.415, 1.392);
  pennant.closePath();
  const relief = pressed(pennant, .046, .019, low);
  const z = d * .5 + .272;
  for (const side of [-1, 1]) {
    const x = side * (w * .413);
    pieces.push({ shape: relief, at: [x, 0, z], color: side > 0 ? PLUM : PETROL });
    pieces.push({ shape: seam, at: [x, 3.952, z + .050], size: [1.002, .098, .098], color: GOLD });
    pieces.push({ shape: seam, at: [x, 3.742, z + .054], size: [.735, .033, .027], color: ROSE });
    pieces.push({ shape: seam, at: [x, 1.631, z + .057], size: [.748, .029, .024], color: GOLD });
    for (const a of [-1, 1]) for (let i = 0; i < 9; i++) {
      const y = 1.818 + i * .207;
      pieces.push({ shape: seam, at: [x + a * .365, y, z + .058], size: [.018, .110, .021],
        turn: [0, 0, a * .180], color: i % 2 ? GOLD : ROSE });
    }
    const y = 2.777;
    pieces.push({ shape: medallion, at: [x, y, z + .056], size: [.322, .413, .039], color: GOLD });
    pieces.push({ shape: medallion, at: [x, y, z + .093], size: [.266, .352, .036], color: PLUM });
    petals(pieces, medallion, seam, 0, [x, y, z + .145], .165, side > 0 ? ROSE : LIGHT, 0);
  }
  const m = new Mesh(piecesOf(pieces), matte({ rim: .31, gloss: .20 }));
  m.name = "embroidered proscenium badges";
  m.position.set(...pos);
  m.rotation.y = Math.PI - turn;
  return m;
}

export function hillFixtures(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], box = new BoxGeometry(), bead = low ? new CircleGeometry(1, 6) : new SphereGeometry(1, 11, 7);
  for (const [i, s] of spec.solids.entries()) {
    if (s.shape.kind === "round") cushion(p, bead, box, i, s.shape.r, s.h, low);
    else clothScenery(p, bead, box, i, s.shape.w, s.h, s.shape.d, low, s.look === "wall");
  }
  const set = fixtures(spec, p, .29, .19), badges = proscenium(spec, low);
  const { pos, turn, w, d, h } = spec.jail;
  const away = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => .9);
  set.mesh.add(badges);
  return {
    mesh: set.mesh,
    frame(dt: number, eye: Parameters<typeof set.frame>[1]) {
      set.frame(dt, eye);
      away.frame(dt, eye);
      badges.visible = away.gone[0] < .52;
    },
    dispose() {
      badges.geometry.dispose();
      badges.material.dispose();
      set.dispose();
    },
  };
}
