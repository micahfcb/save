/** Cutaway cabinets, bound cartons and winding drums at the edge of the shop. */
import { BoxGeometry, PlaneGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type V = readonly [number, number, number];
type Box = (at: V, size: V, color: string, turn?: V, glow?: number) => void;
const NAVY = "#273f54", BLUE = "#4f7490", DECK = "#779697", EDGE = "#a8b5a5";
const INK = "#344c53", YELLOW = "#d49a57", LAMP = "#ffc47c", PAPER = "#e6ca90";
const CORAL = "#c76161", WINE = "#8b4753", TAPE = "#d7a766";
const AXIS = [Math.PI / 2, 0, 0] as const;

function cabinet(p: Piece[], b: Box, nut: BufferGeometry, bone: number, width: number, h: number, d: number, low: boolean): void {
  const z = d * .5;
  b([0, h / 2, 0], [width, h, d], NAVY);
  b([0, .114, z], [width, .217, .064], INK);
  b([0, h - .164, z], [width, .249, .119], BLUE);
  b([0, h - .235, z + .065], [width * .905, .036, .082], YELLOW);
  b([0, h - .349, z + .074], [width * .68, .030, .044], LAMP, [0, 0, 0], .17);
  const panel = width * .405;
  for (const s of [-1, 1]) {
    const x = s * width * .224;
    b([x, h * .473, z + .032], [panel, h * .655, .097], BLUE);
    b([x, h * .482, z + .088], [panel * .85, h * .592, .019], s < 0 ? DECK : INK);
    b([x, h * .766, z + .104], [panel * .843, .023, .019], EDGE);
    b([x, h * .200, z + .104], [panel * .842, .023, .023], YELLOW);
    b([x - s * panel * .410, h * .480, z + .106], [.028, h * .569, .032], EDGE);
    if (!low) for (const dx of [-.36, .36]) for (const f of [.226, .742]) {
      p.push({ shape: nut, at: [x + panel * dx, h * f, z + .12], size: [.045, .027, .045], turn: AXIS, color: YELLOW, bone });
    }
    if (s < 0) {
      b([x, h * .505, z + .11], [panel * .682, .075, .037], PAPER);
      b([x, h * .596, z + .109], [panel * .682, .027, .032], EDGE);
      for (let i = 0; i < (low ? 7 : 12); i++) {
        const dx = (i - (low ? 3 : 5.5)) * panel * (low ? .090 : .054);
        b([x + dx, h * .649 + Math.sin(i * 2.2) * .013, z + .111], [.022, .220, .020], INK, [0, 0, -.49 + .025 * Math.cos(i)]);
      }
      b([x - .377, h * .377, z + .109], [.021, .693, .019], INK);
      b([x + .110, h * .362, z + .109], [panel * .454, .023, .027], INK);
      b([x + .221, h * .411, z + .125], [.148, .181, .026], LAMP, [0, 0, 0], .18);
    } else {
      const ring = new TorusGeometry(.257, .038, low ? 3 : 5, low ? 8 : 23);
      for (const [dx, f] of [[-.275, .61], [.252, .46], [-.196, .325]]) {
        p.push({ shape: ring, at: [x + dx, h * f, z + .126], color: YELLOW, bone });
        p.push({ shape: nut, at: [x + dx, h * f, z + .145], size: [.096, .044, .096], turn: AXIS, color: DECK, bone });
      }
      b([x - .026, h * .535, z + .107], [.849, .057, .021], BLUE, [0, 0, -.557]);
      b([x + .040, h * .385, z + .105], [.718, .044, .023], BLUE, [0, 0, .891]);
      b([x, h * .687, z + .106], [panel * .621, .037, .026], YELLOW);
      for (let i = 0; i < 5; i++) {
        b([x + (i - 2) * panel * .106, h * .720, z + .126], [.074, .049, .034], i === 2 ? LAMP : PAPER, [0, 0, 0], i === 2 ? .21 : 0);
      }
    }
  }
  // Exterior service doors still show the cutaway language from the back.
  b([0, h * .465, -z - .020], [width * .827, h * .608, .059], COBALT);
  b([0, h * .665, -z - .055], [width * .727, .061, .028], EDGE);
  b([0, h * .325, -z - .055], [width * .727, .049, .028], YELLOW);
  b([0, h * .495, -z - .059], [width * .438, h * .168, .049], BLUE);
  for (let i = 0; i < (low ? 7 : 13); i++) {
    const dx = (i - (low ? 3 : 6)) * width * (low ? .046 : .026);
    b([dx, h * .491, -z - .085], [.025, h * .115, .015],
      i % 2 ? INK : NAVY, [0, 0, .52]);
  }
  for (const side of [-1, 1]) {
    b([side * (width * .5 + .007), h * .508, 0], [.022, h * .554, d * .598], BLUE);
    b([side * (width * .5 + .020), h * .698, 0], [.027, .042, d * .612], EDGE);
    b([side * (width * .5 + .021), h * .314, 0], [.028, .054, d * .614], YELLOW);
  }
  const ledges = [h * .143, h * .825];
  for (const y of ledges) {
    b([0, y, z + .047], [width * .931, .082, .069], COBALT);
    for (const s of [-1, 1]) {
      b([s * width * .409, y, z + .085], [width * .09, .088, .017], TAPE);
    }
  }
}
const COBALT = "#314e6b";

function cartons(b: Box, width: number, h: number, d: number, low: boolean): void {
  const z = d * .5, palette = ["#b37952", "#c89463", "#d3a16b"];
  b([0, h * .057, 0], [width, h * .107, d], NAVY);
  for (let row = 0; row < 3; row++) {
    const y = h * (row + .85) * .288, sizeX = width * (1 - .073 * row);
    b([0, y, 0], [sizeX, h * .279, d * (1 - .052 * row)], palette[row]);
    const front = z * (1 - .052 * row) + .008;
    b([row % 2 ? -.31 : .328, y, front], [.215, h * .282, .035], row === 2 ? CORAL : PAPER);
    b([row % 2 ? -.31 : .328, y + h * .144, 0], [.214, .018, d * (1 - .052 * row)], row === 2 ? CORAL : PAPER);
    b([0, y - h * .131, front], [sizeX * .96, .024, .024], "#986648");
    b([-sizeX * .278, y + h * .043, front + .018], [.359, h * .112, .009], PAPER);
    for (let i = 0; i < (low ? 3 : 6); i++) {
      b([-sizeX * .278 + (i - (low ? 1 : 2.5)) * .036, y + h * .051, front + .025],
        [.014, h * .058, .008], row === 2 ? WINE : INK, [0, 0, -.25 + .089 * Math.sin(i)]);
    }
    for (let i = 0; i < 5; i++) {
      b([sizeX * .328 + i * .044, y - h * .095, front + .009], [.013, h * .067, .008], "#985a4e", [0, 0, -.792]);
    }
  }
}

function winding(p: Piece[], b: Box, drum: BufferGeometry, bone: number, radius: number, h: number, low: boolean, red: boolean): void {
  const color = red ? CORAL : BLUE, edge = red ? "#ef9b75" : "#8ab7ad";
  p.push({ shape: drum, at: [0, h * .088, 0], size: [radius, h * .178, radius], color: NAVY, bone });
  p.push({ shape: drum, at: [0, h * .507, 0], size: [radius * .76, h * .703, radius * .76], color, bone });
  p.push({ shape: drum, at: [0, h * .831, 0], size: [radius * .976, h * .123, radius * .976], color: YELLOW, bone });
  p.push({ shape: drum, at: [0, h * .913, 0], size: [radius * .596, h * .132, radius * .596], color: NAVY, bone });
  p.push({ shape: drum, at: [0, h * .971, 0], size: [radius * .227, h * .053, radius * .227], color: LAMP, bone });
  const band = new TorusGeometry(radius * .762, .028, low ? 3 : 4, low ? 10 : 28);
  for (const f of low ? [.232, .576] : [.177, .249, .327, .401, .486, .566, .643, .718]) {
    p.push({ shape: band, at: [0, h * f, 0], turn: AXIS, color: edge, bone });
  }
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * i / 4;
    const x = radius * Math.cos(a) * .783, z = radius * Math.sin(a) * .783;
    b([x, h * .906, z], [.079, .056, .251], INK, [0, -a + Math.PI / 2, 0]);
    b([x, h * .123, z], [.061, .151, .181], BLUE, [0, -a + Math.PI / 2, 0]);
  }
}

export function packingFixtures(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], box = new BoxGeometry(), nut = new CylinderGeometry(1, 1, 1, 6);
  // Thin labels and trim have just one exposed face on the phone.
  const front = new PlaneGeometry(), back = new PlaneGeometry().rotateY(Math.PI);
  const drum = new CylinderGeometry(1, 1, 1, low ? 10 : 28);
  for (const [bone, s] of spec.solids.entries()) {
    const put: Box = (at, size, color, turn, glow) => {
      if (low && size[2] <= .125 && Math.abs(at[2]) > .2 && !turn?.[1] && !turn?.[0]) {
        const sign = Math.sign(at[2]);
        p.push({ shape: sign > 0 ? front : back, at: [at[0], at[1], at[2] + sign * size[2] * .5], size, color, turn, glow, bone });
      } else p.push({ shape: box, at, size, color, turn, glow, bone });
    };
    if (s.shape.kind === "round") winding(p, put, drum, bone, s.shape.r, s.h, low, bone % 2 === 0);
    else if (s.look === "wall") cabinet(p, put, nut, bone, s.shape.w, s.h, s.shape.d, low);
    else cartons(put, s.shape.w, s.h, s.shape.d, low);
  }
  return fixtures(spec, p, .32, .27);
}
