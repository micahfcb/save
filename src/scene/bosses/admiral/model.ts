/** A hollow enamel squeeze toy. The beak faces +Z. The molded soles rest at y=0. */
import { BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point = readonly [number, number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6 } as const;
export const JOINT = [[0,.24,-.14], [0,1.37,.47], [.79,.91,-.33], [-.79,.91,-.33], [.37,.13,.38], [-.37,.13,.38], [0,1.55,-1.51]] as const;
export const TALL = 2.73;
export const JOINTS = JOINT.length + FACE;

const YOLK = "#ffc84e", HONEY = "#eda83f", SHELL = "#ffe172", SEAM = "#d79032";
const BILL = "#f4893d", LOWER = "#d65b35", CORAL = "#c6473b";
const NAVY = "#253e53", INK = "#263341", BLUE = "#42687b", GOLD = "#efb944";
const IVORY = "#fff0c7", BRASS = "#b87834", TAU = Math.PI * 2;
const tube = (p: Point[], r: number, n: number, sides: number) => new TubeGeometry(new CatmullRomCurve3(p.map(at => new Vector3(...at))), n, r, sides);
const extrude = (s: Shape, depth: number, fine: boolean, bevel = 0) => new ExtrudeGeometry(s, {
  depth, curveSegments: fine ? 9 : 5, bevelEnabled: bevel > 0,
  bevelThickness: bevel, bevelSize: bevel, bevelSegments: fine ? 2 : 1,
});

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.773, .962], eye: .159, apart: .223, long: 1.06,
  skin: YOLK, white: "#fff9df", dark: INK, brow: NAVY,
  // The molded beak carries the mouth line. Hide the generic mouth inside his head.
  mouth: { down: .37, out: -.49, wide: .12, color: LOWER }, fine,
});

function beak(fine: boolean, lower: boolean): BufferGeometry {
  const base = lower ? [
    [.865, .335, 1.350, .106, .061], [1.04, .399, 1.324, .090, .049], [1.22, .346, 1.314, .076, .043],
    [1.379, .239, 1.302, .059, .033], [1.449, .015, 1.300, .007, .005],
  ] : [
    [.839, .325, 1.407, .043, .158], [1.014, .432, 1.387, .047, .185], [1.239, .397, 1.374, .029, .122],
    [1.434, .282, 1.359, .022, .071], [1.516, .139, 1.344, .015, .039], [1.551, .006, 1.335, .006, .006],
  ];
  const n = fine ? 22 : 13, rows = (base.length - 1) * (fine ? 3 : 2);
  const p: number[] = [], ix: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const u = (base.length - 1) * j / rows, i = Math.min(base.length - 2, Math.floor(u)), k = u - i;
    const [z, w, y, down, up] = base[i].map((a, col) => a + (base[i + 1][col] - a) * k);
    for (let l = 0; l < n; l++) {
      const a = TAU * l / n, d = Math.sin(a), x = Math.cos(a);
      p.push(w * x, y + d * (d >= 0 ? up : down) + .017 * x * x, z);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + (i + 1) % n;
    ix.push(a, b, a + n, b, b + n, a + n);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}

/** Gold anchor printed on the hat. Small colored relief makes its stem legible in profile. */
function anchor(p: Piece[], x: number, y: number, z: number, fine: boolean) {
  const ring = new TorusGeometry(.045, .010, 5, fine ? 12 : 8);
  p.push({ shape: ring, at: [x, y + .127, z], color: IVORY, bone: J.head });
  p.push({ shape: tube([[x,y+.088,z], [x,y-.055,z], [x,y-.126,z]], .016, 5, 5), color: GOLD, bone: J.head });
  p.push({ shape: tube([[x-.069,y+.04,z], [x,y+.04,z], [x+.069,y+.04,z]], .013, 4, 5), color: GOLD, bone: J.head });
  p.push({
    shape: tube([[x-.115,y-.037,z], [x-.079,y-.107,z], [x,y-.126,z], [x+.079,y-.107,z], [x+.115,y-.037,z]], .015, fine ? 14 : 8, 5),
    color: GOLD, bone: J.head,
  });
}

function bicorne(p: Piece[], ball: BufferGeometry, fine: boolean) {
  const crown = new Shape();
  crown.moveTo(-.86, .100);
  crown.quadraticCurveTo(-.98, .258, -.91, .543);
  crown.quadraticCurveTo(-.731, .382, -.535, .316);
  crown.quadraticCurveTo(-.395, .612, -.074, .651);
  crown.quadraticCurveTo(.306, .667, .511, .321);
  crown.quadraticCurveTo(.707, .412, .910, .549);
  crown.quadraticCurveTo(.943, .258, .812, .074);
  crown.quadraticCurveTo(.56, -.128, .004, -.103);
  crown.quadraticCurveTo(-.61, -.106, -.86, .100);
  p.push({ shape: ball, at: [.008,2.187,.329], size: [.612,.459,.573], color: NAVY, bone: J.head, turn: [.10,0,-.065] });
  p.push({ shape: extrude(crown,.143,fine,.022), at: [-.031,2.047,.653], turn: [.112,0,-.068], color: NAVY, bone: J.head });
  const braid: Point[] = [[-.925,2.589,.865], [-.915,2.393,.861], [-.788,2.190,.843], [-.488,2.018,.824], [-.041,1.988,.820],
    [.44,1.981,.816], [.721,2.086,.828], [.861,2.268,.852], [.898,2.538,.869]];
  p.push({ shape: tube(braid,.022,fine ? 27 : 16,5), color: GOLD, bone: J.head });
  const button = new CylinderGeometry(1,1,1,fine ? 20 : 12);
  p.push({ shape: button, at: [-.051,2.311,.856], size: [.172,.044,.172], turn: [Math.PI/2,0,0], color: BLUE, bone: J.head });
  p.push({ shape: new TorusGeometry(.168,.013,5,fine ? 22 : 13), at: [-.051,2.31,.887], color: BRASS, bone: J.head });
  anchor(p,-.051,2.309,.902,fine);
  for (const sign of [-1,1]) {
    p.push({ shape: ball, at: [sign*.701,2.197,.849], size: [.061,.061,.022], color: GOLD, bone: J.head });
    p.push({ shape: ball, at: [sign*.697,2.217,.863], size: [.025,.017,.008], color: IVORY, bone: J.head });
  }
}

function whistle(p: Piece[], fine: boolean) {
  const brass = new CylinderGeometry(1,1,1,fine ? 15 : 8);
  const ring = new TorusGeometry(.075,.018,6,fine ? 12 : 8);
  const reed = new Shape();
  reed.moveTo(-.112,-.038); reed.lineTo(.106,-.038); reed.quadraticCurveTo(.154,-.038,.154,.009);
  reed.lineTo(.143,.061); reed.lineTo(-.082,.067); reed.quadraticCurveTo(-.121,.067,-.112,-.038);
  p.push({ shape: tube([[-.36,1.445,.738], [-.39,1.244,.946], [-.218,1.006,1.008], [.035,.922,1.084], [.302,1.034,1.117], [.421,1.234,1.038], [.432,1.462,.735]], .021, fine ? 20 : 13, 5), color: NAVY, bone: J.body });
  p.push({ shape: ring, at: [.30,1.031,1.103], turn: [.03,0,-.29], color: BRASS, bone: J.body });
  p.push({ shape: brass, at: [.316,.942,1.122], size: [.123,.081,.123], turn: [Math.PI/2,0,-.24], color: BRASS, bone: J.body });
  p.push({ shape: extrude(reed,.072,fine,.012), at: [.386,.968,1.16], turn: [0,0,-.315], color: GOLD, bone: J.body });
  p.push({ shape: new TorusGeometry(.074,.015,5,12), at: [.317,.944,1.177], color: IVORY, bone: J.body });
}

function cape(p: Piece[], fine: boolean) {
  const pennant = new Shape();
  pennant.moveTo(-.42,.568); pennant.quadraticCurveTo(-.59,.23,-.60,-.556);
  pennant.quadraticCurveTo(-.17,-.633,.002,-.537); pennant.quadraticCurveTo(.36,-.65,.59,-.502);
  pennant.quadraticCurveTo(.52,.31,.408,.565); pennant.quadraticCurveTo(0,.485,-.42,.568);
  p.push({ shape: extrude(pennant,.019,fine,.024), at: [0,.934,-1.59], turn: [.12,0,0], color: BLUE, bone: J.cape });
  for (const s of [-1, 1]) {
    p.push({ shape: tube([[s*.413,1.48,-1.551], [s*.50,1.158,-1.570], [s*.543,.731,-1.632], [s*.565,.405,-1.661]], .015, 12, 5), color: IVORY, bone: J.cape });
  }
  const star = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? .114 : .245;
    if (!i) star.moveTo(0,r); else star.lineTo(Math.sin(a)*r,Math.cos(a)*r);
  }
  star.closePath();
  p.push({ shape: extrude(star,.018,fine,.008), at: [0,.918,-1.62], turn: [.12,Math.PI,0], color: GOLD, bone: J.cape });
}

/** The round bath-toy body, separately hinged flippers and an embossed waterline seam. */
export function draw(fine: boolean, hero = false): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 22 : 13, fine ? 14 : 9);
  const detail = new SphereGeometry(1, fine ? 12 : 8, fine ? 8 : 5);
  const rim = new CylinderGeometry(1,1,1,fine ? 17 : 10);
  const p: Piece[] = [
    { shape: ball, at: [0,.722,-.249], size: [1.006,.682,1.221], color: YOLK, bone: J.body },
    { shape: ball, at: [0,.781,.459], size: [.741,.519,.566], color: SHELL, bone: J.body },
    { shape: ball, at: [.027,1.053,-1.085], size: [.508,.332,.515], turn: [-.47,0,0], color: HONEY, bone: J.body },
    { shape: ball, at: [0,1.320,.421], size: [.565,.543,.543], color: YOLK, bone: J.body },
    { shape: ball, at: [0,1.615,.508], size: [.607,.584,.572], color: YOLK, bone: J.head },
    { shape: beak(fine,false), color: BILL, bone: J.head },
    { shape: beak(fine,true), color: LOWER, bone: J.head },
  ];
  const seam = Array.from({length: 22}, (_, i): Point => {
    const a = TAU * i / 22;
    return [1.006 * Math.sin(a), .654 + .04 * Math.cos(a), -.249 + 1.222 * Math.cos(a)];
  });
  p.push({ shape: new TubeGeometry(new CatmullRomCurve3(seam.map(v => new Vector3(...v)), true), fine ? 32 : 21, .012, 5, true), color: SEAM, bone: J.body });
  for (const sign of [-1, 1]) {
    const wing = sign > 0 ? J.armL : J.armR;
    const foot = sign > 0 ? J.legL : J.legR;
    p.push({ shape: ball, at: [sign*.846,.896,-.356], size: [.281,.365,.748], color: HONEY, bone: wing, turn: [-.17,sign*-.17,sign*.26] });
    p.push({ shape: detail, at: [sign*1.038,.927,-.328], size: [.105,.216,.509], color: YOLK, bone: wing, turn: [.09,0,sign*.14] });
    for (const pos of [-.64,-.31]) {
      p.push({ shape: tube([[sign*.967,1.107,pos+.16], [sign*1.073,1.015,pos], [sign*1.061,.881,pos-.15]], .012, fine ? 9 : 6, 4), color: SEAM, bone: wing });
    }
    p.push({ shape: detail, at: [sign*.376,.100,.463], size: [.240,.100,.338], color: BILL, bone: foot, turn: [0,sign*.16,0] });
    p.push({ shape: detail, at: [sign*.398,.097,.669], size: [.142,.087,.141], color: BILL, bone: foot });
    p.push({ shape: detail, at: [sign*.179,1.536,1.062], size: [.054,.015,.066], color: "#985633", bone: J.head, turn: [-.45,sign*.18,0] });
    p.push({
      shape: tube([[sign*.043,1.341,1.548], [sign*.203,1.351,1.458], [sign*.32,1.361,1.283], [sign*.410,1.398,1.077]], .013, fine ? 11 : 7, 4),
      color: "#923d30", bone: J.head,
    });
    p.push({ shape: detail, at: [sign*.439,1.590,.932], size: [.096,.041,.026], color: CORAL, bone: J.head, turn: [0,sign*.61,sign*.19] });
  }

  // The squeeze valve is a shallow two-part stopper embedded in the molded tail.
  p.push({ shape: rim, at: [0,.792,-1.478], size: [.151,.077,.151], turn: [Math.PI/2,0,0], color: HONEY, bone: J.body });
  p.push({ shape: rim, at: [0,.792,-1.532], size: [.122,.061,.122], turn: [Math.PI/2,0,0], color: BRASS, bone: J.body });
  p.push({ shape: new TorusGeometry(.088,.010,5,fine ? 14 : 8), at: [0,.792,-1.566], color: IVORY, bone: J.body });
  p.push({ shape: detail, at: [0,.792,-1.569], size: [.035,.035,.013], color: INK, bone: J.body });
  bicorne(p,ball,fine);
  whistle(p,fine);
  if (hero) cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** A footless float toy for the field and power. Its beak faces +Z and its bottom is y 0. */
export function duckling(fine: boolean): BufferGeometry {
  const ball = new SphereGeometry(1,fine ? 18 : 8,fine ? 12 : 5);
  const eye = new SphereGeometry(1,fine ? 10 : 6,fine ? 7 : 3);
  const p: Piece[] = [
    { shape: ball, at: [0,.278,-.102], size: [.496,.278,.567], color: YOLK },
    { shape: ball, at: [0,.408,-.481], size: [.272,.176,.249], turn: [-.31,0,0], color: HONEY },
    { shape: ball, at: [0,.628,.159], size: [.324,.300,.326], color: SHELL },
    { shape: ball, at: [0,.533,.411], size: [.239,.087,.261], color: BILL, turn: [.11,0,0] },
    { shape: ball, at: [0,.480,.424], size: [.214,.049,.233], color: LOWER, turn: [.03,0,0] },
  ];
  for (const s of [-1,1]) {
    p.push({ shape: ball, at: [s*.429,.356,-.108], size: [.106,.150,.339], turn: [-.16,s*-.21,s*.17], color: HONEY });
    p.push({ shape: eye, at: [s*.197,.698,.402], size: [.066,.078,.039], turn: [0,s*.55,0], color: INK });
    p.push({ shape: eye, at: [s*.194-.016,.723,.431], size: [.018,.018,.012], color: IVORY });
  }
  const g = piecesOf(p);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  g.translate(-(min.x + max.x) / 2,-min.y,-(min.z + max.z) / 2);
  g.scale(1.08 / (max.x - min.x), .93 / (max.y - min.y), 1.35 / (max.z - min.z));
  return g;
}
