/** Ninja Star is folded, hand-printed paper. The same folds make his soft stars. */
import { BufferAttribute, BufferGeometry, CapsuleGeometry, SphereGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, ribbon: 7, ribbonTip: 8 } as const;
export const JOINT = [
  [0, .55, 0], [0, 1.34, 0], [.43, 1.15, .01], [-.43, 1.15, .01],
  [.26, .46, .01], [-.26, .46, .01], [0, 1.02, -.27], [-.45, 1.79, -.15], [-.88, 1.81, -.26],
] as const;
export const TALL = 2.36;
export const JOINTS = JOINT.length + FACE;

const BLACK = "#24263e", INDIGO = "#3e466b", BLUE = "#657296", PLUM = "#57364c";
const RED = "#b03c3c", FIRE = "#e76c50", GILT = "#e9b96d", GOLD = "#f6d198", CREAM = "#ffe6b0";
const PAPER = "#e8aa77", PINK = "#d7917c";
type V = readonly [number, number, number];

function panel(p: readonly V[], twoSided = false): BufferGeometry {
  const g = new BufferGeometry(), ids: number[] = [];
  for (let i = 1; i < p.length - 1; i++) {
    ids.push(0, i, i + 1);
    if (twoSided) ids.push(p.length, p.length + i + 1, p.length + i);
  }
  const points = twoSided ? [...p, ...p] : p;
  g.setAttribute("position", new BufferAttribute(new Float32Array(points.flat()), 3));
  g.setIndex(ids);
  g.computeVertexNormals();
  return g;
}

const origin: V = [0, 0, .142];
const tip: V = [.63, 1, .018], bevel: V = [.65, .835, .025], root: V = [.235, .435, .048];
const pinch: V = [-.19, .51, -.003], ridge: V = [.365, .534, .118];
const edge: readonly V[] = [origin, root, bevel, tip, pinch];

// Place ink on the paper facet so the cut shapes stay flush as the star turns.
function ink(points: readonly (readonly [number, number])[], lift = .003): BufferGeometry {
  return panel(points.map(([u, v]): V => [
    u * tip[0] + v * pinch[0], u * tip[1] + v * pinch[1],
    (1 - u - v) * origin[2] + u * tip[2] + v * pinch[2] + lift,
  ]));
}

function foldPieces(fine: boolean, across: number, at: V, bone?: number): Piece[] {
  const lowEdge = edge.map(([x, y, z]): V => [x, y, -z * .83 - .008]);
  const rim = edge.slice(1).map((front, i): BufferGeometry | undefined =>
    i === 3 ? undefined : panel([front, lowEdge[i + 1], lowEdge[i + 2], edge[i + 2]]));
  const flutes = [
    panel([origin, ridge, root]), panel([root, ridge, bevel]),
    panel([ridge, bevel, tip]), panel([origin, ridge, tip, pinch]),
  ];
  const paperBack = panel([...lowEdge].reverse());
  const backFold = panel([[-.075, .278, -.139], [.538, .861, -.036], [.226, .511, -.106]]);
  const stamp = ink([[.304,.174],[.48,.075],[.648,.174],[.48,.281]]);
  const inset = ink([[.434,.175],[.483,.141],[.540,.175],[.483,.205]], .005);
  const border = ink([[.698,.277],[.275,.698],[.258,.657],[.674,.256]]);
  const tick = ink([[.64,.141],[.786,.081],[.808,.096],[.662,.155]]);
  const knot = panel([[.153, .12, .153], [-.12, .153, .153], [-.153, -.12, .153], [.12, -.153, .153]]);
  const stampCenter = panel([[0, .106, .158], [-.093, 0, .158], [0, -.106, .158], [.093, 0, .158]]);
  const foldedBack = panel([[.12, -.153, -.143], [-.153, -.12, -.143], [-.12, .153, -.143], [.153, .12, -.143]]);
  const p: Piece[] = [];
  for (let i = 0; i < 4; i++) {
    const positions = { at, size: across, turn: [0, 0, i * Math.PI / 2] as const, bone };
    const warm = i % 2 === 0;
    const dark = warm ? PLUM : INDIGO;
    p.push(
      { shape: flutes[0], color: warm ? RED : BLACK, ...positions },
      { shape: flutes[1], color: warm ? "#ba734c" : FIRE, ...positions },
      { shape: flutes[2], color: warm ? GILT : GOLD, ...positions },
      { shape: flutes[3], color: warm ? "#cb8951" : "#b9564c", ...positions },
      { shape: paperBack, color: warm ? "#9e655d" : "#735272", ...positions },
      { shape: backFold, color: warm ? GILT : BLUE, ...positions },
      { shape: border, color: dark, ...positions },
      { shape: stamp, color: warm ? PLUM : GOLD, ...positions },
      { shape: inset, color: warm ? CREAM : RED, ...positions },
    );
    if (fine || warm) p.push({ shape: tick, color: warm ? RED : CREAM, ...positions });
    for (const shape of rim) if (shape) p.push({ shape, color: warm ? "#b4764c" : dark, ...positions });
  }
  p.push(
    { shape: knot, at, size: across, color: PLUM, bone },
    { shape: stampCenter, at, size: across, color: GILT, bone },
    { shape: foldedBack, at, size: across, color: INDIGO, bone },
  );
  return p;
}

/** A two-unit pinwheel, centered at zero in XY. Printed face +Z, back −Z. */
export const star = (fine: boolean): BufferGeometry => piecesOf(foldPieces(fine, 1, [0, 0, 0]));

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.472, .364], eye: .169, apart: .210, long: .96,
  skin: INDIGO, white: "#fff0c7", dark: BLACK, brow: "#463447",
  mouth: { down: .225, wide: .147, out: .020, color: "#773147" }, fine,
});

export function draw(fine: boolean, hero = false): BufferGeometry {
  const p = foldPieces(fine, .938, [0, 1.414, 0], J.head);
  const pad = new SphereGeometry(1, fine ? 16 : 8, fine ? 10 : 4);
  const sock = new CapsuleGeometry(.11, .21, 2, fine ? 8 : 5);
  const shin = new CapsuleGeometry(.099, .435, 2, fine ? 8 : 5);
  const faceCut = panel([[-.42, 1.46, .233], [-.35, 1.23, .273], [-.19, 1.125, .329],
    [.19, 1.125, .329], [.355, 1.26, .262], [.423, 1.48, .229], [.272, 1.65, .244], [-.26, 1.66, .257]]);
  const mask = panel([[-.396, 1.50, .254], [-.236, 1.36, .350], [0, 1.391, .398],
    [.25, 1.36, .345], [.400, 1.50, .239], [.266, 1.635, .320], [-.274, 1.631, .319]]);
  const band = panel([[-.46, 1.77, .127], [-.36, 1.669, .337], [.32, 1.698, .335],
    [.42, 1.769, .185], [.333, 1.846, .287], [-.27, 1.826, .299]]);
  const selvage = panel([[-.333, 1.752, .351], [.245, 1.774, .354],
    [.313, 1.792, .317], [-.328, 1.769, .343]]);
  const near = panel([[-.457, 1.792, -.121], [-.643, 1.721, -.206], [-.984, 1.781, -.230],
    [-.872, 1.937, -.265], [-.648, 1.926, -.205]], true);
  const far = panel([[-.448, 1.798, -.142], [-.563, 1.681, -.21], [-.837, 1.523, -.303],
    [-.875, 1.657, -.349], [-.628, 1.862, -.237]], true);
  const end = panel([[-.984, 1.78, -.235], [-1.443, 1.732, -.295], [-1.325, 1.849, -.338],
    [-1.466, 1.911, -.348], [-.871, 1.939, -.269]], true);
  const end2 = panel([[-.837, 1.523, -.306], [-1.283, 1.321, -.437], [-1.191, 1.449, -.469],
    [-1.326, 1.482, -.484], [-.874, 1.658, -.353]], true);
  const tag = panel([[-.115, 0, 0], [0, -.114, 0], [.115, 0, 0], [0, .114, 0]]);
  const wrap = panel([[-.286, .968, .181], [-.279, .825, .246], [.225, .691, .221],
    [.285, .799, .198], [.055, .924, .284]]);
  const binding = panel([[-.279, .846, .253], [.213, .710, .242], [.230, .728, .242], [-.281, .876, .253]]);
  p.push(
    { shape: pad, at: [0, .872, .051], size: [.347, .456, .225], color: BLACK, bone: J.body },
    { shape: wrap, at: [0, 0, .020], color: INDIGO, bone: J.body },
    { shape: binding, at: [0, 0, .023], color: BLUE, bone: J.body },
    { shape: pad, at: [0, .646, .180], size: [.317, .075, .116], color: RED, bone: J.body },
    { shape: tag, at: [0, .647, .298], size: .60, color: GILT, bone: J.body },
    { shape: pad, at: [0, 1.388, .126], size: [.46, .36, .100], color: BLACK, bone: J.head },
    { shape: faceCut, color: PAPER, bone: J.head },
    { shape: mask, color: INDIGO, bone: J.head },
    { shape: pad, at: [0, 1.236, .322], size: [.241, .114, .046], color: PAPER, bone: J.head },
    { shape: pad, at: [0, 1.754, .066], size: [.48, .115, .218], color: RED, bone: J.head },
    { shape: band, color: FIRE, bone: J.head },
    { shape: selvage, color: GOLD, bone: J.head },
    { shape: pad, at: [-.474, 1.788, -.124], size: [.119, .104, .078], color: RED, bone: J.ribbon },
    { shape: near, color: RED, bone: J.ribbon },
    { shape: far, color: PLUM, bone: J.ribbon },
    { shape: end, color: FIRE, bone: J.ribbonTip },
    { shape: end2, color: RED, bone: J.ribbonTip },
    { shape: tag, at: [0, 1.791, .360], size: .29, color: GOLD, bone: J.head },
  );
  // Thin indigo tabi and mitten hands leave the pinwheel silhouette readable.
  for (const s of [-1, 1]) {
    const arm = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR;
    p.push(
      { shape: sock, at: [s * .49, 1.02, .025], turn: [.13, 0, s * .42], color: INDIGO, bone: arm },
      { shape: pad, at: [s * .566, .86, .064], size: [.125, .143, .103], color: PAPER, bone: arm },
      { shape: shin, at: [s * .246, .425, .069], turn: [-.09, 0, s * .11], color: BLACK, bone: leg },
      { shape: pad, at: [s * .259, .152, .132], size: [.154, .105, .218], color: INDIGO, bone: leg },
      { shape: pad, at: [s * .249, .280, .117], size: [.093, .044, .094], color: RED, bone: leg },
      { shape: pad, at: [s * .322, 1.313, .326], size: [.058, .023, .018], color: PINK, bone: J.head },
    );
  }
  p.push(...face(fine).pieces);
  if (hero) {
    const pennant = panel([[-.341, 1.18, -.259], [0, 1.288, -.275], [.341, 1.18, -.259],
      [.334, .698, -.266], [0, .748, -.29], [-.334, .698, -.266]]);
    p.push(
      { shape: pennant, color: RED, bone: J.cape },
      { shape: pennant, size: [.88, .86, 1], at: [0, .143, -.013], color: INDIGO, bone: J.cape },
      ...foldPieces(false, .194, [0, .993, -.353], J.cape).map(piece => ({ ...piece, turn: [0, Math.PI, piece.turn?.[2] ?? 0] as const })),
    );
  }
  return piecesOf(p);
}
