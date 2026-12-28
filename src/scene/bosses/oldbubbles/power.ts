/** The loop travels on a loose line. It cinches at a crook's waist,
 * leaving a single taut length from the mouth until release. */
import { Color, CylinderGeometry, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import type { GameState, PowerShot } from "../../../contract.ts";
import { BODY, bodyOf } from "../../cast/looks.ts";
import { inkMaterial } from "./ink.ts";
import { piecesOf } from "../../bricks/pieces.ts";

const SECTIONS = 12, LOOP = 24, UP = new Vector3(0, 1, 0);
const silk = new Color("#ffe892"), gold = new Color("#ffb12f"), red = new Color("#f33942");

export function createLasso() {
  const thread = piecesOf([{ shape: new CylinderGeometry(1, 1, 1, 6), color: "#ffffff", glow: .14 }]);
  const mesh = new InstancedMesh(thread, inkMaterial(), SECTIONS + LOOP + 3);
  mesh.name = "Old Bubbles fishing line";
  mesh.frustumCulled = false;
  const change = new Matrix4(), tilt = new Quaternion();
  const to = new Vector3(), a = new Vector3(), b = new Vector3(), knot = new Vector3();
  const mid = new Vector3(), dir = new Vector3(), size = new Vector3();
  function segment(radius: number, pigment: Color) {
    const length = dir.subVectors(b, a).length();
    if (length < .0001) return;
    mid.addVectors(a, b).multiplyScalar(.5);
    tilt.setFromUnitVectors(UP, dir.normalize());
    size.set(radius, length + radius * .6, radius);
    mesh.setMatrixAt(mesh.count, change.compose(mid, tilt, size));
    mesh.setColorAt(mesh.count++, pigment);
  }
  function warm() {
    mesh.count = 1;
    mesh.visible = true;
    mesh.setMatrixAt(0, change.makeScale(.001, .001, .001));
    mesh.setColorAt(0, gold);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }
  warm();
  return {
    mesh, warm,
    show(s: PowerShot | undefined, state: GameState, start: Vector3) {
      mesh.visible = !!s;
      if (!s) return;
      const id = s.units?.[0];
      const grabbed = id === undefined ? undefined : state.units.find(u => u.id === id);
      const height = (grabbed && BODY[bodyOf(grabbed)]?.tall) || 1.1;
      const pull = s.act === "pull", burst = s.act === "burst";
      const age = Math.max(0, Math.min(1, s.t / Math.max(.01, s.dur)));
      const fade = burst ? 1 - age : 1;
      to.fromArray((pull && grabbed) ? grabbed.pos : s.pos);
      to.y += pull ? .422 * height : .55 + .148 * Math.sin(Math.PI * age);
      const angle = Math.atan2(start.z - to.z, start.x - to.x);
      const radius = pull ? .27 + .101 * height : Math.max(.54, s.r) * (burst ? 1 + age * .72 : 1);
      const incline = pull ? .07 : .43;
      function ring(i: number, v: Vector3) {
        const t = i * Math.PI * 2 / LOOP;
        return v.set(to.x + Math.cos(angle + t) * radius,
          to.y + incline * radius * Math.sin(t), to.z + Math.sin(angle + t) * radius);
      }
      ring(0, knot);
      mesh.count = 0;
      a.copy(start);
      for (let i = 1; i <= SECTIONS && !burst; i++) {
        const t = i / SECTIONS;
        b.lerpVectors(start, knot, t);
        b.y += Math.sin(t * Math.PI) * (pull ? -.03 : .43 * Math.min(1, start.distanceTo(knot)));
        segment(pull ? .042 : .034, i % 3 ? silk : gold);
        a.copy(b);
      }
      a.copy(knot);
      for (let i = 1; i <= LOOP; i++) {
        ring(i, b);
        segment(.067 * fade, i % 4 === 0 ? gold : silk);
        a.copy(b);
      }
      // A striped float travels with the knot, matching the power button.
      a.copy(knot); a.y -= .144;
      for (let i = 0; i < 3; i++) {
        b.copy(a); b.y += .096;
        segment((i === 1 ? .131 : .088) * fade, i === 1 ? silk : red);
        a.copy(b);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    },
    dispose() { mesh.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
