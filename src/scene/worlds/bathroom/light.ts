/** A steamy morning. The sun comes in low through the window high on the wall behind the jail, so all wet things shine toward the camera. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(-0.34, 0.8, -0.5);
/** Toward the sun. */
export const KEY: V3 = [-0.34 / long, 0.8 / long, -0.5 / long];
/** The window: its middle, half its width and half its height. */
export const WINDOW = { x: -7, y: 21, z: -40.6, w: 10.5, h: 8.5 };
/** Walls of the room: so far from the middle to the back, to the sides and to the front. */
export const ROOM = { back: -41, side: 50, front: 52, high: 40 };
/** The sun through the four panes on the floor: middle, half size, and how it leans. */
export const PATCH = { x: 1.5, z: 3.5, w: 7.2, d: 8.6, lean: 0.34 };

/** What a wet surface sees: a pale room, dark toward the floor, and in it the bright window. `soft`: 0 a mirror, 1 damp. */
export const BATH = /* glsl */ `
vec3 bathAt(vec3 p, vec3 d, float soft) {
  vec3 room = mix(uSkyLow * .55, uSkyHigh, smoothstep(-.1, .7, d.y));
  float t = (${WINDOW.z.toFixed(1)} - p.z) / min(d.z, -.02); vec2 at = p.xy + d.xy * t; vec2 q = abs(at - vec2(${WINDOW.x.toFixed(1)}, ${WINDOW.y.toFixed(1)})) - vec2(${WINDOW.w.toFixed(1)}, ${WINDOW.h.toFixed(1)});
  float e = .25 + soft * 7., in1 = (1. - smoothstep(-e, e, q.x)) * (1. - smoothstep(-e, e, q.y)), bars = 1. - .75 * (1. - soft) * max(1. - smoothstep(.25, .6, abs(at.x - ${WINDOW.x.toFixed(1)})), 1. - smoothstep(.25, .6, abs(at.y - ${WINDOW.y.toFixed(1)})));
  return room + step(d.z, -.02) * in1 * bars * vec3(1.9, 1.62, 1.25) * mix(1., .35, soft);
}`;
