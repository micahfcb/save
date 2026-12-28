/** One glass bender for the rooftop signs and the smaller tubes on Zap.
 * Keep bends round in the sign plane. A tube never closes on itself:
 * the two ends turn back to meet their sockets behind the enamel. */
import { Vector3 } from "three";
import type { V3 } from "../../contract.ts";
import type { Sewing, Style } from "../worlds/felt/shape.ts";

const point = ([x,y,z]: V3) => new Vector3(x,y,z);
const xyz = (v: Vector3): V3 => [v.x, v.y, v.z];

export function bendGlass(points: V3[], r: number, closed: boolean, low: boolean): V3[] {
  let p = points.map(point).filter((v,i,a) => i === 0 || v.distanceToSquared(a[i-1]) > 1e-8);
  if (p.length < 2) return points;
  if (closed) {
    // Put the electrodes in a straight run, never at a sharp bend.
    let first = 0, longest = 0;
    for (let i = 0; i < p.length; i++) {
      const len = p[i].distanceTo(p[(i+1) % p.length]);
      if (len > longest) { first = i; longest = len; }
    }
    const k = Math.min(.39, 1.78*r/longest);
    const a = p[first], b = p[(first + 1) % p.length];
    p = [a.clone().lerp(b,.5+k), ...p.slice(first+1), ...p.slice(0,first+1), a.clone().lerp(b,.5-k)];
  }
  const path: V3[] = [xyz(p[0])];
  for (let i = 1; i < p.length-1; i++) {
    const v = p[i], a = p[i-1], b = p[i+1], left = v.distanceTo(a), right = v.distanceTo(b);
    const dot = v.clone().sub(a).normalize().dot(b.clone().sub(v).normalize());
    if (dot > .8 || Math.min(left,right) < .87*r) { path.push(xyz(v)); continue; }
    const length = Math.min(.38*left,.38*right,1.82*r);
    const x = v.clone().lerp(a,length/left), y = v.clone().lerp(b,length/right);
    path.push(xyz(x));
    if (!low) path.push(xyz(v.clone().multiplyScalar(.5).addScaledVector(x,.25).addScaledVector(y,.25)));
    path.push(xyz(y));
  }
  path.push(xyz(p[p.length-1]));
  return path;
}

/** Sweep the tube with a fixed normal to the sign. Unlike a rope this
 * keeps a reflection unbroken even through a tight hairpin bend.
 * The meter records distance to the two electrodes, measured in tube radii. */
export function glass(on: Sewing, path: V3[], radius: number, sides: number, style: Style) {
  const p = path.map(point), up = new Vector3(0,0,1);
  const s: Vector3[] = [], t: Vector3[] = [], run = [0];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0,i-1)], b = p[Math.min(p.length-1,i+1)];
    const tangent = b.clone().sub(a).normalize();
    s.push(new Vector3().crossVectors(up, tangent).normalize());
    t.push(new Vector3().crossVectors(tangent, s[i]).normalize());
    if (i) run.push(run[i-1] + p[i].distanceTo(p[i-1]));
  }
  const total = run[run.length-1];
  if (total < .001) return;
  const sample = (i: number, angle: number) => p[i].clone()
    .addScaledVector(s[i], Math.cos(angle)*radius)
    .addScaledVector(t[i], Math.sin(angle)*radius);
  on.surface(sides, p.length-1, (u,v) => {
    const a = u * Math.PI * 2, row = v * (p.length-1);
    const i = Math.min(p.length-2,Math.floor(row)), k = row-i;
    const d = run[i] + k * (run[i+1] - run[i]);
    return { p: xyz(sample(i,a).lerp(sample(i+1,a),k)), m: [d / radius, (total - d) / radius] };
  }, style, [0,0,0], true);
}
