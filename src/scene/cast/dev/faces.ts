/**
 * The pictures of a later boss for the interface, taken of his real models. His file `bosses/<boss>/portraits.ts` says how he is seen: `export const portraits: Portraits`.
 * In the console of index.html: `await go("faces", "plop")` takes all, `await go("faces", "plop", "dizzy")` one, `await go("proof", "plop")` puts them side by side into the folder PICTURES.
 * The game never loads this file.
 */
import { Group, type Object3D } from "three";
import type { Act, Boss, BossId, GameState, LevelSetup, ScenePart, V3, WorldId } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { BODY, bodyOf } from "../looks.ts";
import { makeBoss } from "../../parts.ts";
import { studio } from "./portraits.ts";
import { aim, fresh, runTo, send, shoot, space, state, tick, unit } from "./stage.ts";

type Eye = { /** The camera and where it looks. He stands at 0, 0, 0 and looks toward +z. */ from: V3; to: V3; fov?: number };
export type Face = Eye & { act: string; /** Second of the act. */ t: number; stage?: number; dur?: number; size?: number; x?: Record<string, number>; parts?: Boss["parts"] };
export type Portraits = {
  /** The four faces beside his marks: whole, a little worse, bad, and dizzy. */
  faces: Record<"1" | "2" | "3" | "dizzy", Face>;
  /** As a hero, and with the mask: middle and height of the picture as shares of his own height, and the turn of the camera. */
  hero?: { mid: number; high: number; turn?: number; t?: number };
  turned?: { mid: number; high: number; turn?: number; t?: number };
  /** Small things for his signs, his film and his power: they go to `public/pictures/ui/<name>.webp`. */
  things?: Record<string, Eye & { make(): Object3D | Promise<Object3D> }>;
};
const files = import.meta.glob<{ portraits: Portraits }>("../../bosses/*/portraits.ts"), SIZE = 256;
const worldOf = (boss: BossId): WorldId => (Object.keys(WORLDS) as WorldId[]).find((w) => WORLDS[w]!.boss === boss)!;

/** Drawn large, then made small in one good step, so that the edges are clean. */
async function save(path: string): Promise<string> {
  const from = shoot(SIZE * 3, SIZE * 3, true), c = document.createElement("canvas"); c.width = c.height = SIZE; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, SIZE, SIZE); return send(c, `${path}.webp`, "image/webp", 0.9);
}
export const jobs = {
  async faces(boss: BossId, only = "") {
    const file = files[`../../bosses/${boss}/portraits.ts`]; if (!file) return `No src/scene/bosses/${boss}/portraits.ts`;
    const { portraits: all } = await file(), back = studio(), out: string[] = [], setup = { world: worldOf(boss), round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup, wish = (name: string) => !only || name === only;
    try {
      for (const [name, f] of Object.entries(all.faces)) {
        if (!wish(name)) continue; const part = (await makeBoss(boss)) as ScenePart; await fresh(() => []); await part.prepare(setup, WORLDS[setup.world]!, "high"); space.add(part.root as Object3D);
        const b: Boss = { id: boss, pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage: f.stage ?? 1, act: "still", t: 0, dur: 1, size: 1, solid: 1, x: { ...f.x }, parts: f.parts ?? [] }, s: GameState = { ...state([]), setup, phase: "boss", boss: b };
        let clock = 0; const run = () => { tick(s); part.frame(1 / 60, s, [], 1, (clock += 1 / 60)); };
        for (let i = 0; i < 40; i++) { b.t = i / 60; run(); } Object.assign(b, { act: f.act, dur: f.dur ?? 1, size: f.size ?? 1 }); for (let i = 0; i <= f.t * 60; i++) { b.t = i / 60; run(); }
        aim(f.from, f.to, f.fov ?? 14); out.push(await save(`portrait/${boss}-${name}`)); space.remove(part.root as Object3D); part.clear();
      }
      for (const [name, p, act] of [["hero", all.hero, "idle"], ["turned", all.turned, "turned"]] as [string, Portraits["hero"], Act][]) {
        if (!p || !wish(name)) continue; await fresh(undefined, ["lamine", boss]); const u = unit(3, "hero", boss, [0, 0, 0], Math.PI, act), tall = BODY[bodyOf(u)].tall; runTo(state([u], { active: 99 }), p.t ?? 0.5);
        const fov = 20, far = (tall * p.high) / 2 / Math.tan((fov * Math.PI) / 360), a = p.turn ?? 0.5; aim([Math.sin(a) * far, tall * p.mid + far * 0.1, Math.cos(a) * far], [0, tall * p.mid, 0], fov); out.push(await save(`portrait/hero-${boss}${name === "turned" ? "-turned" : ""}`));
      }
      for (const [name, thing] of Object.entries(all.things ?? {})) {
        if (!wish(name)) continue; await fresh(() => []); const root = new Group(); root.add(await thing.make()); space.add(root); tick(state([])); aim(thing.from, thing.to, thing.fov ?? 14); out.push(await save(`ui/${name}`)); space.remove(root);
      }
      return out;
    } finally { back(); }
  },
  async proof(boss: BossId) {
    const { portraits: all } = await files[`../../bosses/${boss}/portraits.ts`](), names = [...["1", "2", "3", "dizzy"].map((m) => `cast/${boss}-${m}`), `cast/hero-${boss}`, `cast/hero-${boss}-turned`, ...Object.keys(all.things ?? {}).map((n) => `ui/${n}`)], S = 200, cols = 4;
    const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * S; c.height = Math.ceil(names.length / cols) * S; g.fillStyle = "#efe2c4"; g.fillRect(0, 0, c.width, c.height); g.font = "13px sans-serif"; let i = 0;
    for (const n of names) { const x = (i % cols) * S, y = Math.floor(i++ / cols) * S, /* A hidden tab may never decode an <img>. */ load = fetch(`/pictures/${n}.webp?${performance.now()}`).then((r) => r.blob()).then((b) => createImageBitmap(b)); await load.then((img) => g.drawImage(img, x, y, S, S), () => { g.fillStyle = "#c33"; g.fillText("missing", x + 60, y + 100); }); g.fillStyle = "#333"; g.fillText(n, x + 6, y + S - 6); }
    return send(c, `sheet/${boss}-pictures.jpg`, "image/jpeg", 0.9);
  },
};
