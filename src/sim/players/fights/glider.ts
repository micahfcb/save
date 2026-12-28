import { BOARDS, FANS } from "../../../worlds/papersky.ts";
import type { Fight } from "../fights.ts";

/**
 * He kicks the fan until its wind blows to the board, waits until the captain flies through it, and kicks him when his nose sticks in the board.
 * He reads from the props what a child sees: where the wind blows (`left` of the board: it blows there now). Until he has understood he kicks whatever is near.
 */
export const glider: Fight = (k) => {
  const { s, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("stuck", b.act === "stuck", style.react * (k.knows ? 0.5 : 1))) {
    shootAt(b.pos, s.target === -1, "crease");
    return;
  }
  if (["stuck", "hit", "crumple", "blown"].includes(b.act)) return;
  // Each fan that turns is looked at until its wind has grown.
  const i = [0, 1].find((n) => (s.props[n].cool ?? 0) > 0.9 && !blowsRight(s.props[n].on, b.x.board, n));
  const board = BOARDS[b.x.board].pos;
  const told = noticed("sign", s.hint === "fan", k.knows ? style.react : style.react * 2);
  if (i === undefined) {
    noticed("wrong", false);
    // Now he only waits near the board.
    if (dist(board) > 9) goTo([board[0] * 0.6, 0, board[2] + 6], 1.5);
    return;
  }
  if (!noticed("wrong", k.knows || told, style.react) && !told) {
    if (!k.knows) shootAt(b.pos, s.target !== null, "vain");
    return;
  }
  // One click after the other: he looks where it blows now.
  const turning = s.props[i].left <= 0;
  if (noticed("still", !turning, style.react * 0.6)) shootAt(FANS[i].pos, s.target === -2 - i, "fan");
};
const blowsRight = (on: number, board: number, fan: number) => {
  const want = BOARDS[board].want[fan];
  return want < 0 || Math.abs((((on - want) % 4) + 4) % 4) < 0.01;
};
