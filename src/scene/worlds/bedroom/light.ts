/** Night in the bedroom. A torch lies on the rug at the right and shines under the bed. The moon comes through the blinds on the left and lies in stripes on the floor. */
import type { V3 } from "../../../contract.ts";
import { bedroom } from "../../../worlds/bedroom.ts";

const long = Math.hypot(0.74, 0.60, 0.40);
/** Toward the torch, as the figures see it: from the right, a little before them. */
export const KEY: V3 = [0.74 / long, 0.60 / long, 0.40 / long];
const torch = bedroom.solids.find((s) => s.id === "torch")!;
/** The glass of the torch on the ground, the way of its light, and how high it is. */
export const BEAM = { x: torch.pos[0] + Math.sin(torch.turn) * 2.9, z: torch.pos[2] - Math.cos(torch.turn) * 2.9, dx: Math.sin(torch.turn), dz: -Math.cos(torch.turn), high: 1.25, wide: 0.50 };
/** The bed: the wood along its front, the underside of its slats, and its far end. */
export const BED = { front: -3.5, back: -27, half: 13, under: 6.7, top: 8.9 };
export const n1 = (v: number) => v.toFixed(3);
/** Warm light of the torch, 0 to 1.3, before shades. A bright middle, and the ring that every torch has. */
export const LIGHT = /* glsl */ `
float beamAt(vec2 p) {
  vec2 o = p - vec2(${n1(BEAM.x - BEAM.dx * 3)}, ${n1(BEAM.z - BEAM.dz * 3)}); float along = dot(o, vec2(${n1(BEAM.dx)}, ${n1(BEAM.dz)})), side = dot(o, vec2(${n1(-BEAM.dz)}, ${n1(BEAM.dx)})), a = abs(side) / max(along, .01) / ${n1(BEAM.wide)};
  if (along < 0.) return 0.;
  float ring = exp(-pow((a - .82) * 9., 2.)) * .20, core = 1. - smoothstep(.55, 1.02, a);
  return (core * (.80 + .45 * exp(-a * a * 7.)) + ring) * smoothstep(1.6, 4.6, along) * (1. - .55 * smoothstep(16., 40., along));
}
/** The moon between the slats of the blinds: slanted bars in a field that is wider at its far end. */
float moonAt(vec2 p) {
  vec2 o = p - vec2(-16.5, 8.); float u = dot(o, vec2(.93, -.37)), v = dot(o, vec2(.37, .93));
  float bars = smoothstep(.18, .42, abs(fract(u / 2.15) - .5) * 2. * (1. - .0 * v)); float gap = smoothstep(.0, .35, abs(v + .2));
  return bars * gap * smoothstep(-9.5, -7.5, v) * (1. - smoothstep(7.5, 9.5, v)) * smoothstep(-12., -10., u) * (1. - smoothstep(9., 11.5, u));
}`;
