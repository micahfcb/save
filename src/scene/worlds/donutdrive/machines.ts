/**
 * The three machines, and the old donut of the waves. All of it is one mesh with moving parts, one draw call, and a second one for sprinkles that fall.
 *   glaze     a pink pot on a mint gate. When he stands in it, glaze pours over him.
 *   sprinkle  a glass ball full of sprinkles on a butter-yellow gate, and it shakes.
 *   box       the striped box of the shop. The lid comes down, it hops, a ribbon ties itself, POP.
 * Over each of them hangs its picture: how a donut looks when it has been there. The one that he needs now hops and shines, and one, two or three lamps on it say which turn it has. Rules: sim/bosses/dough.ts.
 */
import { Group, Mesh, type Matrix4, type ShaderMaterial } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { AT, BOX, GLAZE as POUR, ORDER, SLOTS, SPRINKLE, wantedOf } from "../../../sim/bosses/dough-machine.ts";
import { Bits } from "../../bosses/word/bits.ts";
import { shadeUnder } from "../../kit.ts";
import { Forge, donut, spot, type Style } from "./forge.ts";
import { BLUE, BUTTER, CHOCO, CREAM, GOLD, MINT, PINK, SPRINKLES, STEEL } from "./light.ts";
import { BOARD, CHROME, ENAMEL, FLOW, GLAZE, JAR, LAMP, PLAIN, STRIPES, stuff } from "./stuff.ts";

const BASE = 1, DOOR = 4, SIGN = 6, FALL = 9, POOL = 10, LID = 11, TIE = 12, GLOBE = 13, OLD = 14, DOTS = 15, PARTS = 24, TAU = Math.PI * 2, soft = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const steel: Style = { c: STEEL, k: CHROME };
type P2 = [number, number];
const round = (r: number, n: number): P2[] => Array.from({ length: n }, (_, k) => [Math.cos((k / n) * TAU) * r, Math.sin((k / n) * TAU) * r]);

function gate(f: Forge, i: number, c: string, low: boolean): void {
  const b = BASE + i, st = (o: Style): Style => ({ ...o, b }), n = low ? 14 : 26; f.place();
  f.brick([0, 0.10, 0], [4.1, 0.2, 2.5], 0.08, st(steel)).brick([0, 0.21, 0], [2.7, 0.06, 2.2], 0.02, st({ c: "#a9b4bb", k: CHROME }));
  for (const s of [1, -1]) { f.brick([s * 1.72, 1.85, 0], [0.62, 3.4, 1.7], 0.24, st({ c, k: ENAMEL })).brick([s * 1.72, 0.42, 0], [0.74, 0.34, 1.84], 0.1, st(steel)); f.tube([[s * 1.72, 0.7, 0.88], [s * 1.72, 3.1, 0.88]], 0.05, 6, st(steel)); }
  f.brick([0, 3.86, 0], [4.3, 0.92, 1.95], 0.34, st({ c, k: ENAMEL })).brick([0, 3.44, 0], [4.36, 0.12, 2.02], 0.05, st(steel)).brick([0, 3.36, 0.1], [2.5, 0.16, 0.6], 0.05, st(steel));
  // The shutter: it hangs from its upper edge.
  f.brick([0, -1.58, 0], [2.86, 3.16, 0.12], 0.03, { c: i === POUR ? "#ff9cc2" : "#f3b93a", k: STRIPES, b: DOOR + i, m: 0.42 }).brick([0, -3.12, 0], [2.92, 0.16, 0.2], 0.05, { ...steel, b: DOOR + i });
  // The lamps that count.
  for (let k = 0; k <= i; k++) f.egg([(k - i / 2) * 0.46, 3.90, 0.98], [0.16, 0.16, 0.10], { c: GOLD, k: LAMP, b: DOTS + i * 3 + k }, low ? 9 : 14, 6);
  void n;
}
function sign(f: Forge, i: number, low: boolean): void {
  const b = SIGN + i, n = low ? 16 : 30; f.place(spot(0, 0, 0)).press(round(0.98, n), 0.12, { c: CHOCO, k: ENAMEL, b }, { c: CHOCO, k: ENAMEL, b }, true).place(spot(0, 0, 0.12)).press(round(0.86, n), 0.05, { c: "#fff8e6", k: ENAMEL, b }); f.place().tube([[0, -0.9, 0.05], [0, -1.5, 0.05]], 0.07, 6, { ...steel, b });
  if (i !== BOX) { donut(f, spot(0, 0, 0.30, 0, 0.74, 0), 3, PINK, low, { bone: b, sprinkles: i === SPRINKLE ? (low ? 16 : 30) : 0 }); return; }
  f.place(spot(0, -0.04, 0.30, 0.0)).brick([0, -0.12, 0], [0.98, 0.72, 0.3], 0.05, { c: PINK, k: STRIPES, b, m: 0.28 }).brick([0, -0.12, 0], [0.16, 0.75, 0.34], 0.02, { c: BLUE, k: ENAMEL, b }); for (const s of [1, -1]) f.place(spot(s * 0.20, 0.36, 0.32, 0, 1, 0, s * -0.35)).egg([0, 0, 0], [0.22, 0.13, 0.08], { c: "#5b98ee", k: ENAMEL, b }, 10, 6); f.place(spot(0, 0.30, 0.38)).egg([0, 0, 0], [0.09, 0.09, 0.08], { c: BLUE, k: ENAMEL, b }, 8, 5);
}
export function buildMachines(low: boolean) {
  const f = new Forge(0, low), n = low ? 16 : 30; gate(f, POUR, MINT, low); gate(f, SPRINKLE, BUTTER, low); for (const i of [0, 1, 2]) sign(f, i, low);
  // The pot, full to the edge, and what has run over it.
  f.place(spot(0, 4.2, -0.1)).lathe([[0.95, 0], [1.35, 0.18], [1.45, 0.62], [1.52, 0.66], [1.50, 0.76], [1.36, 0.74]], n, { ...steel, b: BASE + POUR }).lathe([[1.40, 0.70], [1.1, 0.84], [0.5, 0.92], [0, 0.94]], n, { c: PINK, k: GLAZE, b: BASE + POUR }); for (let k = 0; k < 7; k++) { const a = -1.15 + k * 0.38, l = 0.18 + 0.34 * Math.abs(Math.sin(k * 2.3)); f.place(spot(Math.sin(a) * 1.50, 4.94, -0.1 + Math.cos(a) * 1.50, a)).egg([0, -l * 0.4, 0], [0.17, l, 0.09], { c: PINK, k: GLAZE, b: BASE + POUR }, 9, 7); }
  // What pours: a tongue on his head, a curtain behind him, and the puddle.
  const flow: Style = { c: PINK, k: FLOW, b: FALL }, wave = (k: number, w: number) => w * (1 - 0.18 * k) * (1 + 0.05 * Math.sin(k * 9)); f.place(); for (const [w, z, long, deep] of [[0.62, 0.12, 0.9, 0.24], [1.28, -0.74, 3.1, 0.10]] as const) f.net(Array.from({ length: 7 }, (_, j) => { const k = 1 - j / 6; return Array.from({ length: low ? 10 : 18 }, (_, i): V3 => { const a = (i / (low ? 10 : 18)) * TAU; return [Math.sin(a) * wave(k, w), -long * k, z + Math.cos(a) * deep * (1 - 0.3 * k)]; }); }), flow, true);
  f.place().lathe([[1.25, 0], [1.2, 0.07], [0.8, 0.10], [0, 0.11]], n, { c: PINK, k: GLAZE, b: POOL });
  // The glass ball with the sprinkles in it.
  f.place().lathe([[0.62, 0], [0.72, 0.14], [0.66, 0.26]], n, { ...steel, b: GLOBE }).lathe(Array.from({ length: low ? 8 : 13 }, (_, k): P2 => { const a = -1.12 + (k / (low ? 7 : 12)) * 2.3; return [Math.cos(a) * 1.22, 1.32 + Math.sin(a) * 1.20]; }), n, { c: "#ffffff", k: JAR, b: GLOBE }).lathe([[0.56, 2.36], [0.60, 2.44], [0.58, 2.56], [0.2, 2.66], [0.18, 2.84], [0, 2.88]], n, { c: "#ff9cc2", k: ENAMEL, b: GLOBE });
  // The box: the lower half stands, the upper half is the lid and hangs on the edge at the back.
  const b = BASE + BOX, paper: Style = { c: PINK, k: STRIPES, b, m: 0.44 }, inner: Style = { c: CREAM, k: BOARD, b }; f.place().brick([0, 0.06, 0], [3.2, 0.12, 2.6], 0.03, inner); for (const s of [1, -1]) { f.brick([s * 1.58, 0.62, 0], [0.09, 1.2, 2.66], 0.02, { c: "#ff9cc2", k: BOARD, b }).brick([0, 0.62, s * 1.30], [3.2, 1.2, 0.09], 0.02, paper); }
  // Baking paper with a wavy edge looks out of it.
  f.net([0, 1].map((j) => Array.from({ length: low ? 24 : 44 }, (_, k): V3 => { const a = (k / (low ? 24 : 44)) * TAU, q = 1 + (j ? 0.03 : 0), x = Math.sin(a), z = Math.cos(a); return [Math.sign(x) * Math.abs(x) ** 0.35 * 1.46 * q, j ? 1.26 + (k % 2 ? 0.10 : 0) : 0.2, Math.sign(z) * Math.abs(z) ** 0.35 * 1.18 * q]; })), { c: "#fffaf0", k: BOARD, b }, true, true);
  const lid: Style = { c: PINK, k: STRIPES, b: LID, m: 0.44 }; f.place().brick([0, 1.62, 1.34], [3.36, 0.1, 2.78], 0.03, { c: "#ff9cc2", k: BOARD, b: LID }); for (const s of [1, -1]) f.brick([s * 1.65, 0.82, 1.34], [0.08, 1.62, 2.78], 0.02, { c: "#ff9cc2", k: BOARD, b: LID }).brick([0, 0.82, 1.34 + s * 1.36], [3.36, 1.62, 0.08], 0.02, lid);
  donut(f, spot(0, 0.86, 2.80, 0, 0.62), 5, PINK, low, { bone: LID, sprinkles: 10 });
  // The ribbon of the box.
  const silk: Style = { c: BLUE, k: ENAMEL, b: TIE }; f.place().brick([0, 1.44, 0], [0.34, 2.96, 2.96], 0.04, silk).brick([0, 1.44, 0], [3.52, 2.96, 0.34], 0.04, silk); for (const s of [1, -1]) f.place(spot(s * 0.44, 3.22, 0, 0, 1, 0, s * 0.35)).egg([0, 0, 0], [0.46, 0.26, 0.2], { c: "#5b98ee", k: ENAMEL, b: TIE }, 12, 7); f.place().egg([0, 3.06, 0], [0.18, 0.18, 0.2], silk, 9, 6);
  // The old donut of the waves. It has a bite, and chocolate that is not young any more.
  donut(f, spot(0, 0, 0, 0, 1.07), 8, CHOCO, low, { bone: OLD, stripes: CREAM }); return f.done();
}
export type Machines = { root: Group; /** For the floor: how bright each lane is, 0 to 1, and whether it is the right one. */ lanes: { aim: number[]; want: number[] }; shot: { x: number; z: number; way: number; far: number; on: number; good: number }; frame(dt: number, state: GameState, events: GameEvent[], time: number): void; dispose(): void };
export function createMachines(low: boolean): Machines {
  const root = new Group(), g = buildMachines(low), m = stuff({ parts: PARTS }) as ShaderMaterial, mesh = new Mesh(g, m), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[], bits = new Bits(low ? 26 : 60, SPRINKLES, false, 0.4), door = [0, 0], shine = [0, 0, 0], lanes = { aim: [0, 0, 0], want: [0, 0, 0] }, shot = { x: 0, z: 0, way: 0, far: 0, on: 0, good: 0 }; let pour = 0, lid = 0, tie = 0, roll = 0, drop = 0, lx = 0, lz = 0, late = 0;
  mesh.name = "machines"; mesh.frustumCulled = false; root.add(mesh, bits.mesh);
  return {
    root, lanes, shot,
    frame(dt, state, _events, time) {
      const boss = state.boss?.id === "dough" ? state.boss : null, all = boss?.parts, stage = boss?.stage ?? 1, fight = !!boss && state.phase === "boss", want = boss && !boss.x.show && ["stand", "rev", "aimhop", "out", "coat", "refuse", "bonk", "tumble", "roll", "whirl", "dash", "hop", "untie"].includes(boss.act) ? wantedOf(boss) : boss?.x.show && !boss.x.step ? POUR : -1, ease = (r: number) => 1 - Math.exp(-r * dt); bits.frame(dt); late = want >= 0 ? late + dt : 0;
      for (const i of [POUR, SPRINKLE, BOX]) {
        const home = SLOTS[AT[0][i]], p = all?.[i], x = p?.pos[0] ?? home[0], z = p?.pos[2] ?? home[2], act = p?.act ?? "open", work = act === "work", no = act === "refuse", k = p && p.dur ? Math.min(1, p.t / p.dur) : 0, jig = (work ? 0.035 : no ? 0.05 * (1 - k) : 0) * Math.sin(time * 47), hop = i === BOX && work && k > 0.32 ? 0.22 * Math.abs(Math.sin((k - 0.32) * 26)) * (1 - k) : act === "move" ? 0.5 * Math.sin(k * Math.PI) : 0;
        const base = part[BASE + i].copy(spot(x + jig, hop, z, 0, 1, 0, i === BOX && work ? jig * 1.4 : 0)); shine[i] += ((want === i ? 1 : 0) - shine[i]) * ease(6);
        // The picture over it. The one that is next hops.
        const high = i === BOX ? 3.95 : i === POUR ? 6.35 : 8.1, next = shine[i], at = i === BOX ? spot(0, high, -1.62) : spot(0, high, 0.55); part[SIGN + i].copy(base).multiply(at).multiply(spot(0, 0.22 * next * Math.abs(Math.sin(time * 4.2)), 0, 0.14 * Math.sin(time * 2.1) * next, (i === BOX ? 1.05 : 1) * (0.86 + 0.24 * next), 0.16)); lit[SIGN + i] = 0.16 * next;
        // One, two, three. In the first stage the box is the second one.
        const turn = ORDER[stage - 1].indexOf(i), done = boss ? turn >= 0 && turn < boss.x.step : false; for (let d = 0; d < 3; d++) { const q = DOTS + i * 3 + d; if (q < PARTS) { part[q].copy(base); lit[q] = act === "off" ? 0 : done ? 0.55 : next * (0.35 + 0.3 * Math.sin(time * 6)); } }
        if (i < 2) { const shut = act === "shut" || act === "off" ? 1 : 0; door[i] += (shut - door[i]) * ease(shut ? 16 : 9); part[DOOR + i].copy(base).multiply(spot(0, 3.44, 0.86, 0, [1, 0.05 + 0.95 * door[i], 1])); }
        else { const down = act === "shut" ? 0.8 : work ? soft(k / 0.16) * (1 - soft((k - 0.90) / 0.08)) : no ? 0.5 * Math.sin(k * Math.PI) : 0; lid += (down - lid) * ease(26); part[LID].copy(base).multiply(spot(0, 1.22, -1.34, 0, 1, -1.92 * (1 - lid))); tie += ((work && k > 0.42 && k < 0.9 ? 1 : 0) - tie) * ease(18); part[TIE].copy(base).multiply(spot(0, 0, 0, 0, tie < 0.01 ? 0 : [tie, 0.4 + 0.6 * tie, tie])); }
        if (i === POUR) { pour += ((work || no ? 1 : 0) - pour) * ease(work ? 9 : 5); part[FALL].copy(base).multiply(spot(0, 3.40, 0, 0, pour < 0.01 ? 0 : [0.3 + 0.7 * pour, Math.min(1, pour * 1.1), 0.4 + 0.6 * pour])); part[POOL].copy(base).multiply(spot(0, 0.22, 0, 0, pour < 0.01 ? 0 : [pour, 1, pour * 0.86])); }
        if (i === SPRINKLE) { const s = work || no ? 1 : 0; part[GLOBE].copy(base).multiply(spot(0, 4.28, 0, s * 0.5 * Math.sin(time * 19), [1 + s * 0.03 * Math.sin(time * 40), 1, 1], 0, s * 0.05 * Math.sin(time * 33))); if (s) { drop += dt * (low ? 26 : 60); while (drop > 1) { drop--; const a = Math.random() * 2.2 - 1.1, q = Math.random(); bits.throw(1, x + a, 3.3, z + q * 0.9 - 0.3, (Math.random() - 0.5) * (no ? 5 : 1.6), no ? 1 : -2.5, (Math.random() - 0.3) * (no ? 5 : 1.6), 0.13, 0.9 + q * 0.5, Math.floor(Math.random() * 6)); } } }
        const slot = SLOTS.findIndex((s) => Math.hypot(s[0] - x, s[2] - z) < 1.5); if (slot >= 0) { const a = boss && boss.x.aim === i ? 1 : 0, w = next; lanes.aim[slot] += (a - lanes.aim[slot]) * ease(12); lanes.want[slot] += (w - lanes.want[slot]) * ease(8); }
        shadeUnder([x, 0, z], 2.3, 0.7);
      }
      // The old donut rolls round its own middle, and falls over at the end.
      const bun = !boss ? state.idea?.parts?.[0] : undefined; shot.on += ((bun && state.idea!.x.aim > 0 ? 1 : 0) - shot.on) * ease(12);
      if (!bun || bun.id !== "bun") { part[OLD].makeScale(0, 0, 0); return; }
      const [x, , z] = bun.pos, way = Math.hypot(x - lx, z - lz); if (way < 1) roll += way / 1.05; lx = x; lz = z; const rolling = bun.act === "roll", side = Math.PI - bun.heading + Math.PI / 2, yaw = Math.cos(side) >= 0 ? side : side + Math.PI, dir = Math.cos(side) >= 0 ? 1 : -1, k = bun.dur ? Math.min(1, bun.t / bun.dur) : 0, fall = bun.act === "tumble" ? Math.sin(k * Math.PI) * 1.2 : 0;
      part[OLD].copy(spot(x, 1.03 - fall * 0.45 + (rolling ? 0.05 * Math.abs(Math.sin(roll * 3)) : 0), z, yaw + (bun.act === "spin" ? k * TAU * 3 : 0), 1, fall, 0.04 * Math.sin(time * 2.2) * (rolling ? 0 : 1))).multiply(spot(0, 0, 0, 0, 1, 0, dir * roll)); lit[OLD] = 0; shadeUnder([x, 0, z], 1.1, 1);
      if (state.idea!.x.aim > 0) { shot.x = x; shot.z = z; shot.way = state.idea!.x.way; shot.far = state.idea!.x.far; } shot.good += ((state.idea!.x.aim > 1 ? 1 : 0) - shot.good) * ease(10); void fight;
    },
    dispose() { g.dispose(); m.dispose(); bits.dispose(); },
  };
}
