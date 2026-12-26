/** How somebody sits on the giant swing. The world draws rope and tire with it, and the boss himself, so they always fit. */
import { Matrix4, Vector3 } from "three";
import type { Boss, V3 } from "../../../contract.ts";
import { BAR, HOOKS } from "../../../sim/bosses/swinger-swing.ts";

const up = new Vector3(), fore = new Vector3(), aside = new Vector3();
/** He looks where he flies, but always a little to the camera, which looks along -z. So his face is seen from both ends. */
export function yawOf(b: Boss): number { const a = Math.PI - b.heading; return a - 1.0 * Math.sin(a); }
/** Up is along the rope of hook i, and the front looks along yaw as far as that allows. The origin is the seat. */
export function seat(out: Matrix4, i: number, p: V3, yaw: number): Matrix4 {
  up.set(HOOKS[i] - p[0], BAR.high - p[1], BAR.z - p[2]).normalize(); fore.set(Math.sin(yaw), 0, Math.cos(yaw)); fore.addScaledVector(up, -fore.dot(up)).normalize(); aside.crossVectors(up, fore); return out.makeBasis(aside, up, fore).setPosition(p[0], p[1], p[2]);
}
