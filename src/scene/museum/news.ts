/**
 * New pictures come: the two children fly in on a big paper plane, with the pictures as parcels on its string. One circle through the room, close past the camera, and then
 * each parcel flies to its place on the wall. A press opens them. Whoever wants less motion finds the parcels on the wall at once.
 * Everything follows from the second, so a press can go on at any time. The times and the way are in news-times.ts, the shapes in news-shapes.ts.
 */
import { Euler, Group, InstancedMesh, Matrix4, Quaternion, Vector3, type BufferGeometry, type Material } from "three";
import type { Unit, V3 } from "../../contract.ts";
import { calm } from "../kit.ts";
import { DEEP, MIDDLE } from "./canvas.ts";
import { createConfetti } from "./confetti.ts";
import { ENDING } from "./ending-times.ts";
import { paperPlane, PARCEL, parcelBow, parcelHalf, string } from "./news-shapes.ts";
import { behind, flyAt, HOP, leaves, NEWS as T, passes, poseAt, wayFor } from "./news-times.ts";

const clamp = (x: number) => Math.max(0, Math.min(1, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Size of a parcel on the string. */
const SMALL = 0.3;
/** Out of the wall: the parcel lies on it. */
const WALL = DEEP - 0.12;
/** Where the children stand on the plane: beside its middle, above it, and behind it. */
const SEATS: V3[] = [[0, 0.02, 0], [0, 0.06, 1.05]];

export type News = {
  root: Group;
  /** The plane, the string and the parcels at second `t`. `age`: seconds since the parcels were opened, below 0 not yet. */
  frame(t: number, age: number, tall: boolean): void;
  /** Puts the children on the plane, or on their way to the floor. False: they stand there and cheer. */
  ride(i: number, u: Unit, t: number, dt: number, tall: boolean): boolean;
  dispose(): void;
};

/** `from`: x of the first new picture. `places`: how far right of it each of them hangs, in meters. Only those that a camera can see. */
export function createNews(clay: Material, from: number, places: number[]): News {
  const root = new Group(), still = calm(), many = places.length, tows = Math.min(T.tow, many), meshes: InstancedMesh[] = [], confetti = createConfetti(); root.add(confetti.mesh);
  const add = (g: BufferGeometry, n: number) => { const m = new InstancedMesh(g, clay, n); m.frustumCulled = false; meshes.push(m); root.add(m); return m; };
  const plane = add(paperPlane(), 1), halves = add(parcelHalf(), many * 2), bows = add(parcelBow(), many), strings = add(string(), tows);
  const m = new Matrix4(), part = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), w = new Vector3(), size = new Vector3();
  const place = (p: V3, x: number, y: number, z: number, big: number | Vector3) => m.compose(v.set(...p), q.setFromEuler(e.set(x, y, z, "YXZ")), typeof big === "number" ? size.setScalar(big) : big);
  /** On the string it swings after the plane. */
  const onString = (i: number, t: number, tall: boolean): V3 => { const p = flyAt(t - behind(i), wayFor(tall)); return [from + p[0], p[1] - 0.55 + 0.12 * Math.sin(t * 5 + i * 1.8), p[2]]; };
  const planeAt = (t: number, tall: boolean) => { const p = flyAt(t, wayFor(tall)), k = poseAt(t, wayFor(tall)); return place([from + p[0], p[1] + 0.06 * Math.sin(t * 4), p[2]], k.pitch, -k.heading, -k.lean, 1); };

  return {
    root,
    frame(t, age, tall) {
      const way = wayFor(tall); plane.count = still ? 0 : 1; plane.setMatrixAt(0, planeAt(t, tall)); plane.instanceMatrix.needsUpdate = true;
      let threads = 0; const tail = w.set(0, -0.3, 1.7).applyMatrix4(m).toArray() as V3; let last = tail;
      places.forEach((x, i) => {
        const off = leaves(i, x, way), k = still ? 1 : clamp((t - off) / T.fall), wall: V3 = [from + x, MIDDLE, WALL]; let at = wall, big = 1, turn = 0, tilt = 0;
        if (k < 1) {
          const p = i < tows ? onString(i, Math.min(t, off), tall) : wall, go = k * k * (3 - 2 * k); at = [p[0] + (wall[0] - p[0]) * go, p[1] + (wall[1] - p[1]) * go + Math.sin(Math.PI * k) * 0.5, p[2] + (wall[2] - p[2]) * k * k]; big = (i < tows ? SMALL : 0.001) + (1 - (i < tows ? SMALL : 0.001)) * go;
          turn = 0.35 * Math.sin(t * 4.2 + i) * (1 - k); tilt = 0.16 * Math.sin(t * 5.5 + i * 2) * (1 - k);
          if (k === 0 && i < tows) { const top: V3 = [at[0], at[1] + 0.35, at[2]]; m.lookAt(v.set(...top), w.set(...last), root.up).setPosition(...last); const long = v.distanceTo(w); m.scale(size.set(1, 1, long)); strings.setMatrixAt(threads++, m); last = top; }
        }
        // It lands like something soft, and later something in it wants out.
        const since = still ? 9 : t - off - T.fall, dent = since > 0 ? 0.14 * Math.exp(-since * 6) * Math.cos(since * 19) : 0, beat = (since + i * 0.23) % 0.95, knock = !still && age < 0 && since > 0.5 ? Math.sin(clamp(beat / 0.42) * Math.PI) : 0;
        tilt += knock * 0.035 * Math.sin(beat * 46); const squash = size.set(big * (1 + dent), big * (1 - dent), big * (1 - dent * 0.6 + knock * 0.08)).clone(), base = place(at, 0, turn, tilt, squash).clone();
        // The paper goes to both sides, and the bow up.
        const open = age < 0 ? 0 : clamp((age - i * 0.09) / T.open), gone = still ? 1 - soft(age / 0.3) : 1 - soft((open - 0.62) / 0.38), a = still ? 0 : open;
        [1, -1].forEach((s, h) => { part.compose(v.set(s * a * 2.3, 0.7 * a - 3.1 * a * a, 0.9 * Math.sin(Math.PI * Math.min(1, a * 1.2))), q.setFromEuler(e.set(0, s * 1.1 * a, (s < 0 ? Math.PI : 0) - s * 0.8 * a)), w.setScalar(Math.max(0.001, gone))); halves.setMatrixAt(i * 2 + h, part.premultiply(base)); });
        part.compose(v.set(0, 2.2 * a - 1.2 * a * a, PARCEL.depth + 0.02 + 1.1 * a), q.setFromEuler(e.set(-0.5 * a, 0, 2.6 * a)), w.setScalar(Math.max(0.001, gone * (1 + 0.5 * a * (1 - a))))); bows.setMatrixAt(i, part.premultiply(base));
      });
      strings.count = still ? 0 : threads; const wrapped = age < T.open + many * 0.09; halves.visible = bows.visible = wrapped; for (const x of [halves, bows, strings]) x.instanceMatrix.needsUpdate = true;
      confetti.frame(age < 0 || still ? -1 : ENDING.confetti + age, from, tall ? 2.4 : 3.4);
    },
    ride(i, u, t, dt, tall) {
      const way = wayFor(tall), [x, y, z] = HOP.at[i], off = passes(x, way), end = off + HOP.long, before: V3 = [...u.pos];
      if (still || t >= end) return false;
      const seat = (s: number): V3 => w.set(...SEATS[i]).applyMatrix4(planeAt(s, tall)).toArray() as V3, heading = poseAt(t, way).heading;
      if (t <= off) { u.pos = seat(t); u.heading = heading; u.act = "idle"; }
      else { const k = (t - off) / HOP.long, p = seat(off); u.pos = [p[0] + (from + x - p[0]) * k, p[1] + (y - p[1]) * k + Math.sin(Math.PI * k) * 0.9, p[2] + (z - p[2]) * k]; u.heading = Math.PI / 2 + (Math.PI / 2) * k; u.act = "move"; }
      u.vel = dt > 0 ? [(u.pos[0] - before[0]) / dt, 0, (u.pos[2] - before[2]) / dt] : [0, 0, 0]; u.t += dt; return true;
    },
    dispose() { for (const x of meshes) { x.geometry.dispose(); x.dispose(); } confetti.dispose(); root.clear(); },
  };
}
