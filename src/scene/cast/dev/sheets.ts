/** Test sheets: the line-up, every act of every body, and short film strips. */
import type { Act, GameState, Unit } from "../../../contract.ts";
import { BODY, bodyOf, CROOKS } from "../looks.ts";
import { aim, fresh, runTo, sheet, state, unit } from "./stage.ts";

/** Everybody side by side, x to the right for a camera that looks along -z. */
function everybody(facing: number): Unit[] {
  const list: Unit[] = [], row = (z: number, items: [Unit["side"], Unit["kind"], number, Act?][], gap: number) => items.forEach(([side, kind, look, act], i) => list.push(unit(list.length + 1, side, kind, [(i - (items.length - 1) / 2) * gap, 0, z], facing, act ?? "idle", { look })));
  row(0, [["hero", "lamine", 0], ["hero", "sprinkle", 0], ["crook", "sneak", 0, "hunt"], ["crook", "shield", 1], ["crook", "dasher", 2], ["crook", "grabber", 0, "hunt"], ["hero", "pal", 0], ["hero", "pal", 1], ["hero", "pal", 2], ["hero", "pal", 3]], 1.12);
  return list;
}
const FAR = 99;
export const jobs = {
  async lineup(file = "lineup-1") {
    const s = sheet(1, 1680, 420);
    for (const [name, facing] of [["front", Math.PI], ["back", 0]] as const) { await fresh(); const st = state(everybody(facing), { active: FAR }); st.units.forEach((u) => { u.t = 0; }); runTo(st, 0.6); aim([0, 1.5, 17], [0, 0.78, 0], 11.2); s.add(name); }
    return s.send(file);
  },
  /** kind: a hero, a crook, or "pal-0" to "pal-3". */
  async close(kind: Unit["kind"], side: Unit["side"], look = 0, act: Act = "idle", t = 0.4, file = `close-${kind}`) {
    const s = sheet(4, 480, 560), probe = unit(1, side, kind, [0, 0, 0], 0, act, { look }), tall = BODY[bodyOf(probe)].tall;
    for (const [name, facing] of [["front", Math.PI], ["three quarter", Math.PI * 0.78], ["side", Math.PI / 2], ["back", 0]] as const) { await fresh(); const st = state([unit(1, side, kind, [0, 0, 0], facing, act, { look })], { active: FAR }); runTo(st, t); aim([0, tall * 0.8, tall * 4.4], [0, tall * 0.52, 0], 18); s.add(name); }
    return s.send(file);
  },
  /** One large look at one place. at: turn of the camera, height of the middle, height of the picture, all in metres and radians. */
  async zoom(kind: Unit["kind"], side: Unit["side"], look = 0, act: Act = "idle", t = 0.4, turn = Math.PI, mid = 0.95, high = 0.5, file = "zoom") {
    await fresh(); const s = sheet(1, 1100, 800); runTo(state([unit(1, side, kind, [0, 0, 0], Math.PI, act, { look })], { active: FAR }), t); const far = high / 2 / Math.tan(Math.PI / 18); aim([Math.sin(turn) * far, mid + far * 0.18, Math.cos(turn) * far], [0, mid, 0], 20); s.add(""); return s.send(file);
  },
  /** All acts of one body, from the camera of the game: behind and a little above. */
  async acts(kind: Unit["kind"], side: Unit["side"], look = 0, facing = 0.5, file = `acts-${kind}`) {
    const hero: [Act, number, number][] = [["idle", 0, 0.4], ["move", 0, 0.3], ["kick", 0.25, 0], ["kick", 0.25, 0.1], ["throwBomb", 0.3, 0], ["throwBomb", 0.3, 0.12], ["grab", 0.28, 0.05], ["carry", 0, 0.3], ["spin", 0, 0.9], ["toss", 0.3, 0.12], ["swapIn", 0.18, 0.1], ["catchAndSlam", 0.9, 0.09], ["catchAndSlam", 0.9, 0.4], ["catchAndSlam", 0.9, 0.67], ["catchAndSlam", 0.9, 0.77], ["cheer", 0.6, 0.2], ["squashed", 0.8, 0.3], ["squashed", 0.8, 0.58], ["turned", 0, 0.8], ["turned", 1.5, 1], ["turned", 0.32, 0.4]];
    const crook: [Act, number, number][] = [["idle", 0, 0.6], ["move", 0, 0.5], ["flee", 0, 0.5], ["hide", 0, 0.4], ["hunt", 0, 0.5], ["windup", 1.3, 0.2], ["windup", 1.3, 1.2], ["lunge", 0.32, 0.1], ["flat", 2, 0.5], ["flat", 2, 1.8], ["dizzy", 4, 0.05], ["dizzy", 4, 1.2], ["stuck", 3.5, 0.6], ["plop", 0.5, 0.1], ["jailed", 0, 0.7], ["jailed", 0, 0.7], ["jailed", 0, 0.7], ["sorry", 1.1, 0.5], ["sorry", 1.1, 0.8], ["cheer", 1.2, 0.2], ["flying", 0, 0.3]];
    const list = side === "hero" ? hero : crook, s = sheet(7, 260, 260); let i = 0;
    for (const [act, dur, t] of list) {
      await fresh(); const air = side === "hero" && act !== "squashed" && act !== "turned" ? 0.9 : act === "flying" ? 1.6 : 0, speed = act === "move" || act === "flee" || act === "hunt" ? 4 : act === "turned" && !dur ? 3 : 0, id = act === "jailed" ? 3 + (i++ % 3) : 3;
      const u = unit(id, side, kind, [0, air, 0], facing, act, { look, dur }), st: GameState = state([u], { active: FAR }); u.vel = [Math.sin(facing) * speed, 0, -Math.cos(facing) * speed];
      if (act === "carry" || act === "spin" || act === "grab" || act === "catchAndSlam") { const v = unit(9, "crook", "sneak", act === "grab" ? [Math.sin(facing) * 0.9, 0, -Math.cos(facing) * 0.9] : [0, 1.9, 0], facing, "carried", { carriedBy: id }); u.carries = 9; st.units.push(v); if (act === "spin") st.aim = { heading: facing, power: 1, path: [], lock: null }; }
      runTo(st, t, act === "turned" && dur === 0.32 ? 0 : 0.05); const x = u.pos[0], z = u.pos[2], wide = act === "spin" || act === "catchAndSlam" ? 1.35 : 1; aim([x + 1.6 * wide, air + 2.2 * wide, z + 6.2 * wide], [x, air + 0.75, z], 22); s.add(`${act} ${t}`);
    }
    return s.send(file);
  },
  /** Everybody lifted by everybody: does it touch the hands? */
  async lifts(act: Act = "carry", file = `lifts-${act}`) {
    const s = sheet(4, 360, 320);
    for (const kind of ["lamine", "sprinkle"] as const) for (const c of CROOKS) { await fresh(); const st = state([unit(1, "hero", kind, [0, 0.9, 0], 0.6, act, { carries: 2 }), unit(2, "crook", c, [0, 2.6, 0], 0.6, "carried", { carriedBy: 1 })], { aim: act === "spin" ? { heading: 0, power: 1, path: [], lock: null } : null }); runTo(st, 0.8); aim([1.6, 3.2, 7.2], [0, 1.9, 0], 26); s.add(`${kind} ${c}`); }
    return s.send(file);
  },
};
