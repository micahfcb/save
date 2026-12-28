import { BackSide, BoxGeometry, Color, CylinderGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { ellipse, loop, star, TAU, Wires } from "./wires.ts";

type Point = readonly [number, number];
const INKS = ["#ee91db", "#67d8d5", "#b9a0fd", "#77bdeb", "#f3b583", "#acd89c"].map((c) => new Color(c));
const RAIL = new Color("#66b9db");
const WARM = new Color("#ffd1b3");
const interval = (n: number, at: (k: number) => V3) => Array.from({ length: n + 1 }, (_, i) => at(i / n));

/** One continuous contour, with smaller pen marks for the details of each standing doodle. */
const DOODLES: readonly (readonly (readonly Point[])[])[] = [
  [
    [[-.3, .25], [-.36, .52], [-.25, .77], [0, 1], [.25, .77], [.36, .52], [.3, .25], [-.3, .25]],
    [[-.3, .4], [-.6, .29], [-.68, .14], [-.25, .25]], [[.3, .4], [.6, .29], [.68, .14], [.25, .25]],
    [[-.17, .24], [-.19, .10], [-.08, .19], [0, .03], [.08, .19], [.19, .10], [.17, .24]],
  ],
  [
    [[-.64, .26], [-.7, .46], [-.53, .61], [-.38, .66], [-.52, .9], [-.46, 1], [-.26, .92], [-.11, .67], [.15, .65], [.26, .93], [.41, .97], [.53, .9], [.39, .56], [.56, .43], [.57, .28], [.36, .1], [.03, .05], [-.37, .1], [-.64, .26]],
    [[-.35, .37], [-.29, .38]], [[.16, .35], [.23, .34]], [[-.14, .25], [-.08, .21], [-.02, .25]],
    [[-.54, .24], [-.79, .29]], [[.47, .22], [.72, .29]],
  ],
  [
    [[-.74, .43], [-.5, .67], [-.14, .74], [.24, .69], [.45, .54], [.76, .72], [.70, .27], [.45, .43], [.24, .28], [-.14, .2], [-.53, .28], [-.74, .43]],
    [[-.43, .43], [-.38, .49], [-.32, .43], [-.38, .37], [-.43, .43]], [[-.03, .70], [.13, .87], [.34, .68]], [[.03, .22], [.19, .12], [.32, .26]],
  ],
  [
    [[-.6, .07], [-.34, .12], [-.28, .34], [-.31, .51], [-.19, .72], [.06, .8], [.36, .71], [.51, .52], [.45, .3], [.23, .19], [.04, .2], [-.07, .35], [-.04, .49], [.11, .57], [.22, .48], [.17, .37], [.07, .37]],
    [[-.59, .07], [.43, .07], [.74, .22], [.75, .38], [.62, .46], [.5, .31]], [[.63, .45], [.61, .61]], [[.71, .44], [.82, .58]],
  ],
  [
    [[-.07, .08], [-.15, .29], [-.06, .56]], [[-.12, .26], [-.52, .38], [-.65, .55], [-.25, .48], [-.12, .29]], [[-.09, .18], [.23, .35], [.54, .36], [.49, .24], [.21, .21], [-.09, .18]],
    [[-.06, .55], [-.26, .45], [-.42, .53], [-.42, .64], [-.24, .7], [-.39, .87], [-.23, .95], [-.08, .81], [.07, .96], [.22, .91], [.19, .75], [.42, .80], [.50, .67], [.28, .60], [.33, .45], [.14, .43], [-.06, .55]],
  ],
  [
    [[-.6, .37], [-.75, .5], [-.58, .66], [-.27, .68], [-.04, .93], [.10, .73], [.64, .70], [.82, .54], [.58, .38], [.19, .34], [.20, .18], [-.01, .19], [-.29, .37], [-.6, .37]],
    [[-.62, .55], [.63, .54]], [[-.19, .52], [-.18, .63]], [[.18, .51], [.19, .62]],
  ],
];

function local(s: Solid) {
  const c = Math.cos(s.turn), n = Math.sin(s.turn);
  return (x: number, y: number, z: number): V3 => [s.pos[0] + c * x - n * z, y, s.pos[2] + n * x + c * z];
}

function wall(w: Wires, s: Solid, art: number, low: boolean): void {
  if (s.shape.kind !== "box") return;
  const { w: width, d } = s.shape, place = local(s), n = INKS[art % INKS.length];
  const at = (x: number, y: number, z: number) => place(x * width * .59, .27 + y * (s.h - .41), z);
  for (const stroke of DOODLES[art % DOODLES.length]) {
    w.path(stroke.map(([x, y]) => at(x, y, d * .27)), n, .17, .83);
    if (!low) w.path(stroke.map(([x, y]) => at(x, y, -d * .31)), n, .09, .26);
  }
  const stand = [[-.85, .075], [-.72, .12], [.72, .12], [.85, .075]] as const;
  w.path(stand.map(([x, y]) => at(x, y, .51)), RAIL, .10, .47, true);
  for (const side of [-1, 1]) {
    w.line(at(side * .69, .08, .48), at(side * .45, .23, 0), n, .06, .27);
    w.path(star(4, (x, y) => at(side * .75 + x * .15, .79 + y * .11, .35)), n, .1, .74, true);
  }
  if (art === 0) w.path(loop(13, (a) => at(Math.cos(a) * .135, .62 + Math.sin(a) * .105, .41)), WARM, .13, .76, true);
}

function caps(w: Wires, s: Solid, color: Color, low: boolean): void {
  const at = local(s);
  for (let i = 0; i < 3; i++) {
    const h = i * .85 + .35, dx = i % 2 ? .08 : -.08, a = .42 + i * .03;
    const rings = [h - .22, h + .24].map((y) => loop(low ? 10 : 15, (t) => at(dx + Math.cos(t) * 1.40, y + Math.cos(t) * .12, Math.sin(t) * .73)));
    for (const ring of rings) w.path(ring, color, .11, a, true);
    for (let i = 0; i < rings[0].length; i += 2) w.line(rings[0][i], rings[1][i], color, .075, a);
  }
}

function coil(w: Wires, s: Solid, color: Color, low: boolean): void {
  if (s.shape.kind !== "round") return;
  const [x, , z] = s.pos, r = s.shape.r;
  w.path(interval(low ? 42 : 66, (k) => { const a = k * TAU * 3.7; return [x + Math.cos(a) * r, .13 + k * (s.h - .22), z + Math.sin(a) * r]; }), color, .13, .67);
  w.path(ellipse(x, s.h - .03, z, r, r, low ? 12 : 24), color, .13, .45, true);
  w.path(ellipse(x, s.h + .015, z, r * .64, r * .64, low ? 10 : 20), RAIL, .08, .45, true);
}

export function createScenery(spec: WorldSpec, low: boolean) {
  const sheet = new Wires(1900), feet: Piece[] = [];
  let walls = 0;
  spec.solids.forEach((s, i) => {
    const [x, , z] = s.pos, color = INKS[i % INKS.length];
    if (s.look === "wall") wall(sheet, s, walls++, low);
    if (s.look === "block") caps(sheet, s, color, low);
    if (s.look === "drum") coil(sheet, s, color, low);
    if (s.shape.kind === "box") {
      feet.push({ shape: new BoxGeometry(s.shape.w * .97, .23, s.shape.d), at: [x, .11, z], turn: [0, -s.turn, 0], color: "#2a2545" });
    } else feet.push({ shape: new CylinderGeometry(s.shape.r * .90, s.shape.r, s.h, low ? 10 : 18), at: [x, s.h / 2, z], color: "#252441" });
  });
  // A wire proscenium behind the clay jail, and clips along the edge of the page.
  for (const side of [-1, 1]) {
    const x = side * 5.2;
    sheet.path([[x, .1, -17.3], [x, 6.8, -17.3], [side * 3.9, 8.3, -17.3], [0, 8.3, -17.3]], RAIL, .15, .59);
    sheet.path([[x + side * .27, .1, -17.4], [x + side * .27, 6.96, -17.4], [side * 3.9, 8.61, -17.4], [0, 8.61, -17.4]], INKS[2], .12, .43);
    sheet.path(star(5, (u, v) => [side * 7.1 + u, 4.7 + v, -17.9], .71), INKS[side === 1 ? 2 : 1], .13, .63, true);
  }
  for (let i = 0; i < 20; i++) {
    const a = (i + .5) * TAU / 20, c = Math.cos(a), n = Math.sin(a), x = c * 20.9, z = n * 20.9;
    if (z < -17 && Math.abs(x) < 6) continue;
    sheet.path([[x + n * .36, .032, z - c * .36], [x, .055, z], [x - n * .36, .032, z + c * .36]], INKS[i % 3], .095, .4);
  }
  const objects = new Mesh(piecesOf(feet), matte({ gloss: .22, see: true }));
  for (const piece of feet) piece.shape.dispose();
  objects.name = "penland props";
  sheet.mesh.name = "penland wire doodles";
  sheet.done();
  return { objects, ribbons: sheet.mesh, dispose() { objects.geometry.dispose(); objects.material.dispose(); sheet.dispose(); } };
}

export function createBackdrop(low: boolean) {
  const geometry = new SphereGeometry(92, 27, 15), material = new ShaderMaterial({ side: BackSide, depthWrite: false,
    vertexShader: "varying vec3 vPoint; void main() { vPoint=position; gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `
      varying vec3 vPoint;
      void main() {
        vec3 p=normalize(vPoint);
        float w=exp(-pow((p.y-.07)*7.,2.));
        float cloud=pow(max(0.,dot(p,normalize(vec3(-.32,.22,-1.)))),15.);
        vec3 color=vec3(.003,.004,.012)+w*vec3(.016,.012,.04)+cloud*vec3(.031,.017,.069);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(geometry, material), strokes = new Wires(970);
  mesh.name = "penland violet backdrop";
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  const count = low ? 29 : 44;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, y = 3.4 + ((i * 13) % 23) * .72, radius = 26 + (i * 7) % 8, x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    const k = .12 + (i % 4) * .06, up = (u: number, v: number): V3 => [x - Math.sin(a) * u, y + v, z + Math.cos(a) * u];
    strokes.path(star(i % 3 ? 4 : 5, up, k), INKS[i % INKS.length], .13, .4 + (i % 3) * .12, true);
    if (i % 4 === 0) strokes.line(up(-.7, -.46), up(-.31, -.22), INKS[i % INKS.length], .08, .38);
  }
  // Stray lines from a sketch earlier in the night.
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + .22, x = Math.cos(a) * 30.0, z = Math.sin(a) * 30.0;
    const sketch = (k: number, d = 0): V3 => [x - Math.sin(a) * (k * 11 - 5.5), 9.3 + Math.sin(k * 6.5 + i) * 1.9 + d, z + Math.cos(a) * (k * 11 - 5.5)];
    strokes.path(interval(low ? 12 : 22, (k) => sketch(k)), INKS[i % 3], .11, .31);
    if (!low) strokes.path(interval(20, (k) => sketch(k, -.28 + k * .1)), INKS[(i + 1) % 3], .08, .24);
  }
  strokes.mesh.name = "penland stray ink";
  strokes.done();
  return { sky: mesh, ink: strokes.mesh, dispose() { geometry.dispose(); material.dispose(); strokes.dispose(); } };
}
