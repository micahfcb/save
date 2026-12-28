/** The boss is a silver pinball at his real collision radius. Eyes and mouth stay readable on a rolling shell. */
import {
  BufferGeometry, CapsuleGeometry, ExtrudeGeometry, Matrix4, Mesh, TorusGeometry, Shape, ShapeGeometry, SphereGeometry,
} from "three";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { chromeMaterial, METAL } from "./chrome.ts";

export const RADIUS = 0.68, TALL = RADIUS * 2;
export const SILVER = "#bac6d2", BLUE = "#30475b", CYAN = "#62e1dd", MAGENTA = "#dc5895", GOLD = "#f6c873";
const DARK = "#322941", ALLOY = "#9aafc3", IVORY = "#fff4e3", VELVET = "#5963a4";
export const J = { shell: 0, head: 1, body: 2, armL: 3, armR: 4, cape: 5, mask: 6, smile: 7 } as const;
export const JOINT = [
  [0, RADIUS, 0], [0, RADIUS, 0], [0, RADIUS, 0], [0.54, 0.60, 0.04], [-0.54, 0.60, 0.04],
  [0, 0.91, -0.51], [0, 0.81, 0.62], [0, 0.45, 0.69],
] as const;
export const JOINTS = JOINT.length + FACE;
const PI = Math.PI, EYE_Y = .823, EYE_Z = .620, EYE_X = .233, MOUTH_Y = .408, MOUTH_Z = .683;

function star(): ShapeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.43 : 1, x = r * Math.cos(a), y = r * Math.sin(a);
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}

function cape(): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-.28,.37);
  s.bezierCurveTo(-.30,.17,-.48,-.04,-.68,-.30);
  s.quadraticCurveTo(-.26,-.23,0,-.35);
  s.quadraticCurveTo(.26,-.24,.68,-.30);
  s.bezierCurveTo(.49,-.08,.32,.15,.28,.37);
  s.quadraticCurveTo(0,.25,-.28,.37);
  return new ExtrudeGeometry(s, { depth: .015, bevelEnabled: false, curveSegments: 13 });
}

export function face(fine = true) {
  const f = createFace({
    first: JOINT.length, at: [0, EYE_Y, EYE_Z], eye: 0.201, apart: EYE_X, long: 1.13,
    skin: ALLOY, white: IVORY, dark: DARK, brow: "#495770",
    mouth: { down: EYE_Y - MOUTH_Y, wide: .286, out: MOUTH_Z - EYE_Z, color: "#422740" }, fine,
  });
  const unit = new Matrix4(), scale = new Matrix4();
  const ball = new SphereGeometry(1, fine ? 17 : 10, fine ? 11 : 6);
  const accents: Piece[] = [
    { shape: ball, at: [0, .087, .068], size: [.171, .039, .041], color: IVORY, glow: .09, bone: J.smile },
    { shape: ball, at: [0, -.086, .066], size: [.140, .047, .025], color: "#e7788a", bone: J.smile },
  ];
  return {
    pieces: [...f.pieces, ...accents],
    frame(bones: Matrix4[], head: Matrix4, mood: MoodName, tick: number, look: readonly [number, number] = [0, 0], quick = 0.6) {
      f.frame(bones, head, mood, tick, look, quick);
      const open = f.now.open, visible = Math.max(.0008, Math.min(1, (open - .21) * 5.8));
      const width = f.now.wide * (.55 + .45 * open), height = open * .80;
      bones[J.smile].copy(head).multiply(unit.makeTranslation(0, MOUTH_Y, MOUTH_Z))
        .multiply(scale.makeScale(visible * width, visible * height, visible));
    },
  };
}

function makePieces(fine: boolean, hero: boolean): Piece[] {
  const n = fine ? 32 : 18, orb = new SphereGeometry(1, fine ? 16 : 10, fine ? 11 : 7);
  const p: Piece[] = [
    { shape: new SphereGeometry(RADIUS, n * 2, Math.floor(n * 1.25)), at: [0, RADIUS, 0],
      bone: J.shell, color: SILVER, glow: METAL },
    { shape: orb, at: [0, .645, .682], size: [.091,.067,.074], bone: J.head, color: "#acc5d2", glow: METAL },
    { shape: orb, at: [0, .420, .575], size: [.318,.165,.092], bone: J.head, color: "#adbdcc", glow: METAL },
  ];
  for (const s of [-1,1]) p.push(
    { shape: orb, at: [s*EYE_X,.823,.568], size: [.222,.237,.108], turn: [0,s*0.20,-s*.11],
      bone: J.head, color: "#7f9bb1", glow: METAL },
    { shape: orb, at: [s*.408,.617,.557], size: [.102,.057,.040], turn: [0,s*.31,-s*.17],
      bone: J.head, color: "#8ec6cc", glow: .31 },
    { shape: orb, at: [s*.463,.625,.536], size: [.044,.037,.028], turn: [0,s*.32,0],
      bone: J.head, color: "#d6a4c2", glow: .20 },
  );
  // Spring-loaded flipper badges sit on the stationary axle. The silver
  // shell still rolls underneath, at the exact radius used by the table.
  for (const side of [-1, 1]) {
    const wing = new Shape();
    wing.moveTo(0, -.10);
    wing.lineTo(side * .24, -.015);
    wing.lineTo(side * .37, .17);
    wing.lineTo(side * .23, .14);
    wing.lineTo(side * .41, .37);
    wing.lineTo(side * .05, .26);
    wing.lineTo(0, .16);
    wing.closePath();
    const fin = new ExtrudeGeometry(wing, { depth: .055, bevelSize: .014, bevelThickness: .015, bevelSegments: 1 });
    const bone = J.head, turn = [0, side * .48, 0] as const;
    p.push(
      { shape: fin, at: [side*.565,.805,.155], turn, bone, color: DARK },
      { shape: fin, at: [side*.612,.814,.213], turn, bone, size: [.84,.81,.55], color: "#ffa526", glow:.17 },
      { shape: fin, at: [side*.64,.836,.249], turn, bone, size: [.62,.57,.33], color: "#e43162", glow:.12 },
      { shape: orb, at: [side*.611,.80,.211], turn, bone, size: [.176,.18,.139], color: DARK },
      { shape: new TorusGeometry(.133,.029,6,n), at: [side*.654,.80,.304], turn, bone, color: CYAN, glow:.48 },
      { shape: star(), at: [side*.69,.80,.35], turn, bone, size: [.094,.094,1], color: GOLD, glow:.43 },
    );
  }
  p.push(...face(fine).pieces);
  if (hero) {
    const cloth = cape();
    p.push(
      { shape: cloth, at: [0,.55,-.533], turn: [0,PI,0], bone: J.cape, color: VELVET },
      { shape: star(), at: [0,.55,-.556], size: [.148,.148,1], turn: [0,PI,0], bone: J.cape, color: GOLD },
      { shape: orb, at: [0,.246,.571], size: [.112,.112,.026], bone: J.body, color: VELVET },
      { shape: star(), at: [0,.246,.602], size: [.083,.083,1], bone: J.body, color: GOLD, glow: .11 },
    );
    for (const s of [-1,1]) {
      const arm = s > 0 ? J.armL : J.armR;
      p.push(
        { shape: new CapsuleGeometry(.064,.124,4,fine ? 13 : 8), at: [s*.627,.553,.115],
          turn: [0.49,0,s*.62], bone: arm, color: "#8399ce", glow: METAL },
        { shape: orb, at: [s*.724,.49,.172], size: [.086,.09,.087], bone: arm, color: "#6385ae", glow: METAL },
        { shape: orb, at: [s*.701,.507,.22], size: [.050,.052,.042], bone: arm, color: "#a3d6e5", glow: METAL },
        { shape: orb, at: [s*.300,.919,.658], size: [.205,.095,.065], turn: [0,s*.21,-s*.2], bone: J.mask, color: VELVET },
        { shape: orb, at: [s*.431,.800,.638], size: [.086,.130,.052], turn: [0,s*.18,-s*.21], bone: J.mask, color: VELVET },
      );
    }
  }
  return p;
}

export function draw(fine: boolean, hero = false, chrome = false): BufferGeometry {
  const p = makePieces(fine, hero);
  return piecesOf(chrome ? p : p.map(piece => piece.glow === METAL ? { ...piece, glow: 0 } : piece));
}

export function createTiltRig(fine: boolean, hero = false) {
  const bones = Array.from({ length: JOINTS }, () => new Matrix4());
  const material = chromeMaterial(bones, true), root = new Mesh(draw(fine, hero, true), material);
  root.name = hero ? "Tilt hero, silver chrome" : "Tilt, silver chrome";
  root.matrixAutoUpdate = false;
  root.frustumCulled = false;
  return {
    root, bones, face: face(fine),
    pulse(amount: number) { material.uniforms.uPulse.value = Math.max(0, Math.min(1, amount)); },
    clear() { root.geometry.dispose(); material.dispose(); },
  };
}
