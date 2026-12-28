/** Cloth projections of his wolf disguise and his real mouse shape. Both stand from y=0 to y=1. */
import { Shape, ShapeGeometry } from "three";

export function shadowOutline(disguised: boolean): Shape {
  const s = new Shape();
  if (disguised) {
    s.moveTo(-0.14, 0);
    s.lineTo(-0.28, 0.026); s.lineTo(-0.31, 0.094); s.lineTo(-0.24, 0.252);
    s.lineTo(-0.224, 0.407); s.lineTo(-0.331, 0.348); s.lineTo(-0.380, 0.363);
    s.lineTo(-0.44, 0.291); s.lineTo(-0.423, 0.455); s.lineTo(-0.32, 0.524);
    s.lineTo(-0.217, 0.576); s.lineTo(-0.259, 0.701); s.lineTo(-0.288, 0.823);
    s.lineTo(-0.217, 1); s.lineTo(-0.102, 0.855); s.lineTo(0.026, 0.852);
    s.lineTo(0.148, 0.966); s.lineTo(0.166, 0.796); s.lineTo(0.244, 0.731);
    s.lineTo(0.417, 0.697); s.lineTo(0.35, 0.612); s.lineTo(0.254, 0.569);
    s.lineTo(0.205, 0.579); s.lineTo(0.225, 0.641); s.lineTo(0.118, 0.595);
    s.lineTo(0.201, 0.530); s.lineTo(0.319, 0.513); s.lineTo(0.376, 0.544);
    s.lineTo(0.431, 0.516); s.lineTo(0.413, 0.477); s.lineTo(0.466, 0.44);
    s.lineTo(0.42, 0.414); s.lineTo(0.307, 0.422); s.lineTo(0.182, 0.39);
    s.lineTo(0.166, 0.237); s.lineTo(0.244, 0.085); s.lineTo(0.207, 0.011);
    s.lineTo(0.069, 0); s.lineTo(0, 0.079); s.lineTo(-0.027, 0.194);
    s.lineTo(-0.085, 0.094); s.closePath();
    return s;
  }
  s.moveTo(-0.16, 0.013);
  s.quadraticCurveTo(-0.26, -0.002, -0.276, 0.056);
  s.quadraticCurveTo(-0.276, 0.092, -0.207, 0.106);
  s.quadraticCurveTo(-0.273, 0.308, -0.23, 0.422);
  s.bezierCurveTo(-0.378, 0.35, -0.57, 0.401, -0.545, 0.59);
  s.quadraticCurveTo(-0.535, 0.663, -0.479, 0.671);
  s.bezierCurveTo(-0.51, 0.629, -0.528, 0.571, -0.487, 0.51);
  s.quadraticCurveTo(-0.391, 0.418, -0.238, 0.489);
  s.quadraticCurveTo(-0.298, 0.63, -0.219, 0.719);
  s.bezierCurveTo(-0.374, 0.868, -0.212, 1.064, -0.072, 0.971);
  s.quadraticCurveTo(-0.008, 0.943, 0.008, 0.842);
  s.bezierCurveTo(0.061, 0.963, 0.204, 0.956, 0.263, 0.853);
  s.quadraticCurveTo(0.298, 0.781, 0.232, 0.729);
  s.quadraticCurveTo(0.288, 0.692, 0.436, 0.639);
  s.quadraticCurveTo(0.456, 0.599, 0.328, 0.570);
  s.quadraticCurveTo(0.225, 0.504, 0.174, 0.522);
  s.quadraticCurveTo(0.21, 0.422, 0.274, 0.371);
  s.quadraticCurveTo(0.311, 0.313, 0.24, 0.305);
  s.lineTo(0.174, 0.348);
  s.quadraticCurveTo(0.239, 0.22, 0.143, 0.093);
  s.quadraticCurveTo(0.239, 0.078, 0.231, 0.033);
  s.quadraticCurveTo(0.207, -0.006, 0.061, 0.008);
  s.lineTo(-0.025, 0.073); s.closePath();
  return s;
}

export const drawShadow = (disguised: boolean, fine = true) => new ShapeGeometry(shadowOutline(disguised), fine ? 14 : 8);
