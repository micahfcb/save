/**
 * The figure of the Block Boss, for the boss, the hero and the portraits. Meters. The head stands on y 0 of its joint and looks toward +z, his left is +x.
 * A tower is drawn as three blocks, each in three coats: painted, loose (gold with a target) and glued (the same, and the glue has run out). Only one coat of each has a size.
 */
import { Matrix4, type BufferGeometry } from "three";
import { BLOCK } from "../../../sim/bosses/tower.ts";
import { BARE, DECAL, put, roof, Woodshop, half } from "../../worlds/blocks/wood.ts";

export const J = { block: 0, loose: 3, glued: 6, head: 9, armL: 10, armR: 11, legL: 12, legR: 13, browL: 14, browR: 15, cape: 16 } as const;
export const JOINTS = 17;
/** Shoulders on the head, hips on the ground. */
export const SHOULDER = [0.93, 0.5, 0.02] as const, HIP = 0.36;
/** Paint. Nothing on him is red or orange: these are the colors of a danger. */
export const COLOR = { head: "#f2dcb0", roof: "#3b62c8", blocks: ["#2fae9f", "#7a5cd0", "#e58fb8"], loose: "#ffc91f", limb: "#d9a86a", hand: "#3b62c8", foot: "#3b62c8", ink: "#2b2140", nose: "#e58fb8", cape: "#7a5cd0" };
const HEAD = { w: 1.7, h: BLOCK.head, d: 1.5 };

export function draw(fine: boolean, hero = false): BufferGeometry {
  const on = new Woodshop(), n = fine ? 18 : 10, w = BLOCK.half * 2;
  const middle = put(0, 0, 0);
  // The blocks, each around its middle.
  const signs = [DECAL.plane, DECAL.star, DECAL.moon];
  for (let i = 0; i < (hero ? 1 : 3); i++) on.at(middle).block(w, BLOCK.high, w, { color: COLOR.blocks[hero ? 0 : i], bone: J.block + i, decal: hero ? DECAL.none : signs[i], worn: 0.5 }, 0.07);
  if (hero) on.at(put(0, 0.02, 0)).block(w * 0.98, BLOCK.high * 0.62, w + 0.06, { color: COLOR.loose, bone: J.block, decal: DECAL.star, on: 1, worn: 0.2 }, 0.05);
  else for (const [coat, decal] of [[J.loose, DECAL.target], [J.glued, DECAL.glue]] as const) for (let i = 0; i < 3; i++) on.at(middle).block(w * 0.97, BLOCK.high * 0.94, w * 1.02, { color: COLOR.loose, bone: coat + i, decal, on: coat === J.loose ? 1 : 15, worn: 0.25 }, 0.07);
  // The head: a block with his face, a blue roof, and a chimney.
  on.at(put(0, HEAD.h / 2, 0)).block(HEAD.w, HEAD.h, HEAD.d, { color: COLOR.head, bone: J.head, decal: DECAL.face, on: 1, worn: 0.15 }, 0.1);
  on.at(put(0, HEAD.h + 0.01, 0)).sawn(roof(HEAD.w * 1.16, 0.72), HEAD.d * 1.1, { color: COLOR.roof, bone: J.head, worn: 0.25 }, false, 0.06);
  on.at(put(0.42, HEAD.h + 0.55, -0.1)).block(0.26, 0.6, 0.26, { color: COLOR.blocks[2], bone: J.head, worn: 0.5 }, 0.04);
  on.at(put(0, 0.56, HEAD.d / 2 + 0.1)).ball(0.17, 0.15, 0.16, { color: COLOR.nose, bone: J.head }, n);
  for (const s of [1, -1]) {
    // An arm hangs down from its shoulder: a peg, a stick and a ball. The joint is the shoulder.
    const arm = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR;
    on.at(put(0, 0, 0, 0, 0, Math.PI / 2)).round(0.17, 0.16, { color: COLOR.roof, bone: arm }, n, 0.03); on.at(put(0.05 * s, -0.36, 0)).round(0.09, 0.66, { color: COLOR.limb, is: BARE, bone: arm }, fine ? 12 : 7, 0.02); on.at(put(0.05 * s, -0.76, 0)).ball(0.2, 0.22, 0.2, { color: COLOR.hand, bone: arm }, n);
    on.at(put(0.05 * s - 0.17 * s, -0.7, 0.08)).ball(0.08, 0.1, 0.09, { color: COLOR.hand, bone: arm }, fine ? 10 : 6);
    // A shoe is half a disc.
    on.at(put(0, 0, 0.14)).sawn(half(0.34, fine ? 12 : 7).map(([x, y]) => [x, y * 0.9] as const), 0.44, { color: COLOR.foot, bone: leg, worn: 0.6 }, (i) => i > 0 && i < (fine ? 12 : 7), 0.05);
    on.at(put(0, 0, 0)).block(0.42, 0.11, 0.1, { color: COLOR.ink, bone: s > 0 ? J.browL : J.browR, worn: 0.1 }, 0.03);
  }
  if (hero) { on.at(put(0, -0.62, -0.06, 0, 0.1)).block(1.5, 1.3, 0.07, { color: COLOR.cape, bone: J.cape, decal: DECAL.star, on: 2, worn: 0.1 }, 0.03); on.at(put(0, 0.02, 0, 0, 0, Math.PI / 2)).round(0.07, 1.3, { color: COLOR.loose, bone: J.cape }, 8, 0.02); }
  return on.done();
}
export const joints = () => Array.from({ length: JOINTS }, () => new Matrix4().makeScale(0, 0, 0));
