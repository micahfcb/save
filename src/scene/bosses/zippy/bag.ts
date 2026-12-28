/** The zip bag Zippy sends after crooks. The opening hinges along its back edge. */
import { BoxGeometry, Matrix4, Mesh, SphereGeometry, TorusGeometry } from "three";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { FABRIC } from "./model.ts";

const DENIM = "#4b58a6", EDGE = "#2d366c", SOFT = "#8c83cf";

export function makeBag(fine = true) {
  const ball = new SphereGeometry(1, fine ? 27 : 15, fine ? 17 : 10), bead = new SphereGeometry(1, 8, 5);
  const rim = new TorusGeometry(1, 0.081, 9, fine ? 40 : 24), block = new BoxGeometry(1, 1, 1);
  const bits: Piece[] = [
    { shape: ball, at: [0, 0.343, 0], size: [0.755, 0.363, 0.619], color: DENIM },
    { shape: ball, at: [0, 0.572, 0], size: [0.681, 0.12, 0.542], color: "#29254f" },
    { shape: rim, at: [0, 0.62, 0], size: [0.672, 0.545, 0.415], turn: [-Math.PI / 2, 0, 0], color: EDGE },
    { shape: ball, at: [0, 0.668, 0], size: [0.709, 0.077, 0.578], color: SOFT, bone: 1 },
    { shape: ball, at: [0, 0.628, 0], size: [0.65, 0.037, 0.515], color: "#bc5384", bone: 1 },
    { shape: rim, at: [0, 0.661, 0], size: [0.685, 0.559, 0.45], turn: [-Math.PI / 2, 0, 0], color: "#57548e", bone: 1 },
    { shape: ball, at: [0, 0.351, 0.529], size: [0.294, 0.19, 0.125], color: "#e8748c" },
    { shape: ball, at: [0, 0.36, 0.625], size: [0.148, 0.125, 0.033], color: "#ffc267" },
    { shape: block, at: [0, 0, 0], size: [0.145, 0.129, 0.18], color: "#f08b43", bone: 2 },
    { shape: new TorusGeometry(1, 0.24, 7, 15), at: [0, -0.015, 0.127], size: [0.095, 0.066, 0.071], turn: [-0.33, 0, 0], color: FABRIC.glint, bone: 2, glow: 0.11 },
  ];
  for (let i = 0; i < (fine ? 26 : 18); i++) {
    const a = i * Math.PI / (fine ? 13 : 9), x = Math.sin(a), z = Math.cos(a);
    const turn = [0, a, 0] as const;
    bits.push(
      { shape: block, at: [0.682 * x, 0.65, 0.557 * z], size: [0.065, 0.034, 0.085], turn, color: "#d99b65" },
      { shape: block, at: [0.685 * x, 0.683, 0.56 * z], size: [0.067, 0.032, 0.087], turn, color: FABRIC.glint, bone: 1 },
      { shape: bead, at: [0.276 * x, 0.357 + 0.168 * z, 0.56], size: [0.012, 0.022, 0.012], turn: [0, 0, a], color: "#ffb9bb" },
    );
  }
  const bones = jointed(3, { rim: 0.74, gloss: 0.37, tight: 15 });
  const mesh = new Mesh(piecesOf(bits), bones.material), m = new Matrix4();
  mesh.name = "Zippy's zip bag";
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  const frame = (open: number, progress: number, pulse = 0) => {
    bones.bones[0].makeScale(1 + 0.075 * pulse, 1 - 0.1 * pulse, 1 + 0.05 * pulse);
    bones.bones[1].makeTranslation(0, 0.63, -0.476).multiply(m.makeRotationX(-1.61 * open))
      .multiply(m.makeTranslation(0, -0.63, 0.476)).premultiply(bones.bones[0]);
    const a = (1 - progress) * Math.PI * 0.85;
    bones.bones[2].makeTranslation(0.693 * Math.sin(a), 0.69, 0.589 * Math.cos(a))
      .multiply(m.makeRotationY(a)).premultiply(bones.bones[1]);
  };
  frame(0.85, 0.18);
  return { mesh, frame, dispose() { mesh.geometry.dispose(); mesh.material.dispose(); } };
}
