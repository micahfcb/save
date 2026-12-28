/** Night in a lacquered box. A big paper moon hangs in front on the right, and warm lanterns do the rest. */
import { Vector3, Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import type { WorldSpec } from "../../../contract.ts";

const long = Math.hypot(0.5, 0.8, 0.42);
/** Toward the paper moon. */
export const KEY: V3 = [0.5 / long, 0.8 / long, 0.42 / long];
/** The lanterns that light what is near them: x, height, z, and how strong. Two at each stall, two at the gate of the jail. */
export const lampsOf = (spec: WorldSpec): Vector4[] => [
  ...spec.solids.filter((s) => s.look === "stall").map((s) => { const v = new Vector3(0, 0, 3.1).applyAxisAngle(new Vector3(0, 1, 0), -s.turn); return new Vector4(s.pos[0] + v.x, 3.4, s.pos[2] + v.z, 1); }),
  new Vector4(-6.4, 4.6, -13.4, 0.9), new Vector4(6.4, 4.6, -13.4, 0.9),
];
export const LAMPS = 6;
