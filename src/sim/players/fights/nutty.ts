import type { Fight } from "../fights.ts";

/** Remember only the woodcuts that were actually visible, and follow the moving nut, not its old square. */
export const nutty: Fight = ({ s, input, goTo, dist, noticed, style, memo }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("nutty-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  const parts = b.parts!.slice(0, b.x.need * 2);
  const label = (i: number, symbol: string) => `nutty-${b.stage}-${i}-${symbol}`;
  for (const [i, p] of parts.entries()) {
    if (["open", "match", "peek", "close"].includes(p.act)) memo[label(i, p.id)] = true;
  }
  if (!["remember", "peek"].includes(b.act)) {
    noticed("nutty-tap", false);
    memo["nutty-down"] = false;
    return;
  }
  const unknown = (i: number) => ["nut0", "nut1", "nut2", "nut3"].find((id) => memo[label(i, id)]);
  const options = parts.map((p, i) => ({ p, i, woodcut: unknown(i), d: dist(p.pos) }))
    .filter(({ p }) => p.act === "shut" || p.act === "peek").sort((a, c) => a.d - c.d);
  const first = b.x.first < 0 ? undefined : unknown(b.x.first);
  const take = first ? options.find((a) => a.woodcut === first) : options.find((a) => a.woodcut && options.some((c) => c.i !== a.i && a.woodcut === c.woodcut));
  const next = take ?? options.find((a) => !a.woodcut) ?? options[0];
  if (!next) return;
  const p = next.p.pos;
  const target = [p[0], 0, p[2] + 0.94] as [number, number, number];
  goTo(target, 0.31);
  const near = next.d < 1.35 && s.grabs === "grab";
  const ready = noticed("nutty-tap", near, Math.max(0.13, style.react * 0.39));
  input.grab = ready && !memo["nutty-down"];
  memo["nutty-down"] = !!input.grab;
};
