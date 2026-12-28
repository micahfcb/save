/** An enamel instrument case with planet cabochons and Quasar's brass astrolabe. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Path, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const INK = "#223c51", BRONZE = "#a56c39", BRASS = "#dcaa65", CREAM = "#f2e5c8";
const RUBY = "#be4f6e", BLUE = "#467ab1", JADE = "#51845e", GOLD = "#f3ce79";
const W = OPEN.w / 2, H = OPEN.h / 2;

function astrolabe(): BufferGeometry {
  const edge = new Shape();
  for (let i = 0; i < 50; i++) {
    const a = i * Math.PI * 2 / 50, r = 0.245 + 0.185 * (0.5 + 0.5 * Math.cos(a * 5));
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i === 0) edge.moveTo(x, y); else edge.lineTo(x, y);
  }
  edge.closePath();
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5, hole = new Path();
    hole.absarc(Math.sin(a) * .324, Math.cos(a) * .324, .033, 0, Math.PI * 2, true);
    edge.holes.push(hole);
  }
  return new ExtrudeGeometry(edge, { depth: .055, bevelEnabled: false, curveSegments: 4 });
}

export function frame(): BufferGeometry {
  const pieces: Piece[] = [], block = new BoxGeometry(1, 1, 1), glass = new SphereGeometry(1, 11, 7), lens = new SphereGeometry(1, 8, 5);
  const put = (shape: BufferGeometry, color: string, at: Piece["at"], size?: Piece["size"], turn?: Piece["turn"], glow?: number) => pieces.push({ shape, color, at, size, turn, glow });
  for (const s of [-1, 1]) {
    put(block, INK, [0, s * (H + .16), .12], [OPEN.w + .65, .32, .19]);
    put(block, INK, [s * (W + .16), 0, .12], [.32, OPEN.h, .19]);
    for (const [inset, color, width] of [[.018, GOLD, .044], [.10, BRONZE, .03], [.292, BRASS, .044]] as const) {
      put(block, color, [0, s * (H + inset), .23], [OPEN.w + 2 * inset, width, .04]);
      put(block, color, [s * (W + inset), 0, .23], [width, OPEN.h + 2 * inset, .04]);
    }
    for (let i = -8; i <= 8; i++) {
      const x = i * .169;
      put(block, i % 4 === 0 ? CREAM : BRASS, [x, s * (H + .173), .234], [.012, i % 4 === 0 ? .096 : .046, .022]);
    }
    for (let i = -5; i <= 5; i++) {
      const y = i * .162;
      put(block, i % 3 === 0 ? CREAM : BRASS, [s * (W + .175), y, .234], [i % 3 === 0 ? .096 : .048, .012, .022]);
    }
    for (const y of [-1, 1]) {
      put(lens, BRASS, [s * (W + .166), y * (H + .164), .258], [.09, .09, .043]);
      put(block, BRONZE, [s * (W + .166), y * (H + .164), .302], [.092, .015, .012], [0, 0, y * -.42]);
    }
  }

  const cabochon = (x: number, y: number, color: string, band: string, r: number, tilt: number) => {
    put(new TorusGeometry(r * .97, .025, 4, 16), BRASS, [x, y, .283]);
    put(glass, color, [x, y, .314], [r, r, r * .59]);
    put(new TorusGeometry(r * .86, .015, 4, 14), band, [x, y + r * .16, .385], [1, .30, .70], [0, 0, tilt]);
  };
  cabochon(-W - .17, H - .33, RUBY, CREAM, .168, .52);
  cabochon(W + .17, H - .28, BLUE, CREAM, .177, -.36);
  cabochon(W + .17, -.49, JADE, GOLD, .157, .35);
  cabochon(-W - .17, -.52, JADE, GOLD, .134, -.62);

  // Quasar's star and lamp sit inside a small armillary ring.
  const y = H + .36;
  put(new TorusGeometry(.426, .022, 5, 34), BRONZE, [0, y, .281], [1.03, .61, .9], [0, 0, .42]);
  put(new TorusGeometry(.414, .015, 4, 28), GOLD, [0, y, .301], [1.01, .64, .7], [0, 0, -.48]);
  put(astrolabe(), BRASS, [0, y, .318], .82);
  for (const s of [-1, 1]) {
    put(lens, RUBY, [s * .103, y + .011, .401], [.091, .084, .021], undefined, .035);
    put(new TorusGeometry(.090, .013, 4, 14), GOLD, [s * .103, y + .011, .421]);
    put(lens, CREAM, [s * .103 - .019, y + .046, .427], [.025, .01, .009]);
  }
  put(new TorusGeometry(.075, .015, 4, 12, Math.PI), BRONZE, [0, y - .094, .405], 1, [0, 0, Math.PI]);
  const step = new CylinderGeometry(.061, .083, .088, 10);
  put(step, RUBY, [0, y + .286, .344], .74);
  put(step, CREAM, [0, y + .337, .344], [.67, .47, .67]);
  put(lens, GOLD, [0, y + .386, .344], [.032, .046, .032], undefined, .27);
  put(new ConeGeometry(.046, .035, 11), INK, [0, y + .433, .344]);

  // Low relief topiary beneath the portrait opening.
  const hedge = new SphereGeometry(1, 6, 4);
  for (let i = -6; i <= 6; i++) {
    const r = .128 + .018 * Math.cos(i * 1.4);
    put(hedge, i % 2 ? JADE : "#698d58", [i * .193, -H - .222, .262], [r, r * .73, r * .52]);
    if (i % 2 === 0) put(lens, i % 3 === 0 ? RUBY : CREAM, [i * .193, -H - .193, .333], [.026, .026, .014]);
  }
  return frameOf(pieces);
}
