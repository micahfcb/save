import { Group, Matrix4, Mesh } from "three";
import type { GameState } from "../../../contract.ts";
import { HANGS } from "../../../worlds/tapestry.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { Sewing } from "../../worlds/felt/shape.ts";
import { createHangings } from "../../worlds/tapestry/hangings.ts";
import { stuff } from "../../worlds/tapestry/stuff.ts";
import { GOLD, IVORY, put, stand, tassel } from "../../worlds/tapestry/things.ts";
import { drawWeave } from "../../worlds/tapestry/weave.ts";
import { crestCloth, crestUniforms } from "./cloth.ts";
import { Feathers } from "./feathers.ts";
import { want } from "./moves.ts";
import { createRig } from "./rig.ts";
import { buildCrest } from "./shape.ts";

const weave = () => drawWeave(4), turnsTo = 3;
/** One banner that looks at the camera, down or rolled up, and King Stripes before it. */
function scene(act: "hid" | "found") {
  const root = new Group(), cloth = weave(), hangs = createHangings(cloth, true), on = new Sewing(), own = crestUniforms(), rig = createRig(own), at = new Matrix4(), up = act === "found"; stand(on, { ...HANGS[turnsTo], pos: [0, 0, -0.75], heading: Math.PI }, 24);
  hangs.frame(0.05, { props: HANGS.map((_, i) => ({ id: `banner-${i}`, on: i === turnsTo && !up ? 0 : 1, left: 0 })), hint: null } as unknown as GameState, 1); const u = hangs.mesh.material as unknown as { uniforms: Record<string, { value: { set(...n: number[]): void }[] }> }; HANGS.forEach((_, i) => { u.uniforms.uHang.value[i].set(i === turnsTo ? 0 : 900, -0.75, 0, 1); u.uniforms.uSide.value[i].set(1, 0, 2.0, 0); });
  Object.assign(rig.now, want({ act, t: up ? 0.8 : 0.2, dur: 5, x: { clue: 1, laugh: 0 } } as never, 0.35, false)); for (let i = 0; i < 40; i++) rig.frame(1 / 60, at, 1, 1 + i / 60, 3); own.uAt.value.set(0, -0.75, turnsTo, 0); own.uVeil.value.set(up ? 0 : 1, 0.5, 0, 0.16); own.uMood.value.w = up ? 0 : 1;
  const him = new Mesh(buildCrest(true), crestCloth(own, cloth)); him.frustumCulled = false; root.add(new Mesh(on.done(), stuff(cloth, [])), hangs.mesh, him); return root;
}
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: 0.5, from: [4, 4.4, 21], to: [0, 2.98, 0.2], fov: 6.6 },
    2: { act: "found", t: 1.2, dur: 5.5, stage: 2, x: { left: 2, at: -1 }, from: [2, 4.4, 21], to: [0, 3.05, 0.2], fov: 6.9 },
    3: { act: "crouch", t: 0.6, dur: 1.6, stage: 3, x: { left: 1, at: -1 }, from: [-3, 4.2, 21], to: [0, 2.85, 0.4], fov: 6.6 },
    dizzy: { act: "dizzy", t: 1, dur: 7, stage: 3, x: { left: 0, at: -1 }, from: [2, 4.4, 21], to: [0, 2.68, 0.2], fov: 6.6 },
  },
  hero: { mid: 0.80, high: 0.80, turn: 0.2 }, turned: { mid: 0.80, high: 0.80, turn: 0.2 },
  things: {
    "crest-hid": { make: () => scene("hid"), from: [0, 5.2, 24], to: [0, 2.35, -0.4], fov: 12.2 },
    "crest-found": { make: () => scene("found"), from: [0, 5.2, 24], to: [0, 2.35, -0.4], fov: 12.2 },
    "crest-cord": { make: () => { const on = new Sewing(); on.place(put(0, 0, 0), false).tube([[0, 0, 0], [0, 0.6, 0], [0, 1.2, 0]], 0.05, 8, { is: 2, dye: GOLD }); tassel(on, put(0, 0, 0), 1.4, GOLD, 24, IVORY); return new Mesh(on.done(), stuff(weave(), [])); }, from: [0, 0.8, 12], to: [0, -0.1, 0], fov: 13 },
    "crest-gust": { make: () => { const f = new Feathers(4, 26); f.wind(0, 0, 0, 1.3, 1, 0.4); return f.mesh; }, from: [0, 3.4, 12], to: [0, 1.0, 0], fov: 14 },
  },
};
