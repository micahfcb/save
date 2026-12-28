/** How somebody sits on the giant swing. The world draws rope and tire with it, and the boss himself, so they always fit. */
import { Matrix4, Vector3 } from "three";
import type { Boss, V3 } from "../../../contract.ts";
import { BAR, HOOKS } from "../../../sim/bosses/swinger-swing.ts";

const up = new Vector3(), fore = new Vector3(), aside = new Vector3();
/** He looks where he flies, but always a little to the camera, which looks along -z. So his face is seen from both ends. */
export function yawOf(b: Boss): number {
  const a = Math.PI - b.heading;
  // While the swing reverses, his gaze crosses the front of the arc.
  if (b.act === "hang" || b.act === "swoosh" || b.act === "enter" || b.act === "look" || b.act === "round" || b.act === "over" || b.act === "climb") return .61 * Math.sin(a);
  return a - Math.sin(a);
}
/** Up is along the rope of hook i, and the front looks along yaw as far as that allows. The origin is the seat. */
export function seat(out: Matrix4, i: number, p: V3, yaw: number): Matrix4 {
  up.set(HOOKS[i] - p[0], BAR.high - p[1], BAR.z - p[2]).normalize(); fore.set(Math.sin(yaw), 0, Math.cos(yaw)); fore.addScaledVector(up, -fore.dot(up)).normalize(); aside.crossVectors(up, fore); return out.makeBasis(aside, up, fore).setPosition(p[0], p[1], p[2]);
}


/** Both the tire and its rider turn over as the rope winds up. */
export function inverted(b:Boss):number {
  if(b.act==="knot") return 1;
  if(b.act!=="over" && b.act!=="hit") return 0;
  const k=b.t/Math.max(.01,b.dur);
  const t=Math.min(1,Math.max(0,b.act==="over"?(k-.79)/.21:(.85-k)/.4));
  return t*t*(3-2*t);
}
