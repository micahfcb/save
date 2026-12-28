/** The displayed board and the actual slide use the same square-by-square route. */
import { ROOK_ORIGIN, ROOK_PITCH } from "../../worlds/chessgarden.ts";

export const ROOK_STARTS = [11, 16, 21] as const;
export const FOUNTAINS = [[14], [8], [6, 13]] as const;
export const KNIGHT = [12, 19] as const;
export const HEDGE = [7, 9] as const;
export const DIRECTIONS = [[1, 0], [0, -1], [-1, 0], [0, 1]] as const;
const col = (i: number) => i % 5;
const row = (i: number) => Math.floor(i / 5);
const inside = (i: number) => i >= 0 && i < 5;
const fountainAt = (stage: number, i: number) => (FOUNTAINS[stage - 1] as readonly number[]).indexOf(i);

export type Board = { stage: number; cell: number; mode: number; splashed: number };
export type Route = { cells: number[]; hit: number; blocked: boolean };
export type Choice = { kind: "toggle" } | { kind: "line"; dir: number };
export const blockAt = ({ stage, mode }: Board): number => stage === 1 ? -1 : (stage === 2 ? KNIGHT : HEDGE)[mode];
export const cleared = (stage: number, splashed: number) => splashed === (stage === 3 ? 3 : 1);

export function rookCell(x: number, z: number): number {
  const c = Math.round((x - ROOK_ORIGIN[0]) / ROOK_PITCH) + 2;
  const r = Math.round((z - ROOK_ORIGIN[2]) / ROOK_PITCH) + 2;
  return inside(c) && inside(r) ? r * 5 + c : -1;
}
export function rookDirection(cell: number, pick: number): number {
  if (pick < 0 || pick === cell) return -1;
  if (row(pick) === row(cell)) return col(pick) > col(cell) ? 0 : 2;
  if (col(pick) === col(cell)) return row(pick) < row(cell) ? 1 : 3;
  return -1;
}
export function rookRoute(board: Board, dir: number): Route {
  const [dc, dr] = DIRECTIONS[dir], cells: number[] = [];
  const blockedBy = blockAt(board);
  for (let c = col(board.cell) + dc, r = row(board.cell) + dr; inside(c) && inside(r); c += dc, r += dr) {
    const i = r * 5 + c;
    if (i === blockedBy) return { cells, hit: -1, blocked: true };
    cells.push(i);
    const f = fountainAt(board.stage, i);
    if (f >= 0 && (board.splashed & (1 << f)) === 0) return { cells, hit: f, blocked: false };
  }
  return { cells, hit: -1, blocked: false };
}
export function otherBlocker(board: Board): number {
  return blockAt({ ...board, mode: 1 - board.mode });
}
const key = (b: Board) => b.stage * 250 + b.splashed * 50 + b.mode * 25 + b.cell;
const plans = new Map<number, Choice | null>();

/** A hint seeks a route through every remaining fountain. The player still chooses each move. */
export function rookHint(board: Board): Choice | null {
  const initial = key(board);
  if (plans.has(initial)) return plans.get(initial)!;
  const queue: { b: Board; first?: Choice }[] = [{ b: board }], visited = new Set([initial]);
  let found: Choice | null = null;
  function add(b: Board, move: Choice): void {
    const id = key(b);
    if (visited.has(id)) return;
    visited.add(id);
    queue.push({ b, first: move });
  }
  for (let i = 0; i < queue.length; i++) {
    const { b, first } = queue[i];
    if (cleared(b.stage, b.splashed)) {
      found = first ?? null;
      break;
    }
    const paths = DIRECTIONS.map((_, dir) => ({ dir, r: rookRoute(b, dir) })).filter(({ r }) => r.cells.length);
    for (const { dir, r } of paths) {
      if (r.hit < 0) continue;
      const cell = r.cells[r.cells.length - 1], splashed = b.splashed | (1 << r.hit);
      add({ ...b, cell, splashed }, first ?? { kind: "line", dir });
    }
    if (b.stage !== 1 && otherBlocker(b) !== b.cell) add({ ...b, mode: 1 - b.mode }, first ?? { kind: "toggle" });
    for (const { dir, r } of paths) {
      if (r.hit >= 0) continue;
      const cell = r.cells[r.cells.length - 1];
      add({ ...b, cell }, first ?? { kind: "line", dir });
    }
  }
  plans.set(initial, found);
  return found;
}
