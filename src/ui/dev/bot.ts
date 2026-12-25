/**
 * For tests in the browser: a scripted player whose wishes become real touches on the glass, so the whole way is tested: finger, controls, rules, picture, display.
 *   const { bot } = await import("/src/ui/dev/bot.ts"); await bot.play("average", 20)
 * The clock is stepped by hand, so it also works in a hidden tab. `until` may stop it early.
 */
import type { GameState } from "../../contract.ts";
import { PLAYERS } from "../../sim/players/index.ts";
import { STICK } from "../../game/input.ts";
import { stageSize } from "../size.ts";

type Hook = { g: { loop: { frame(dt: number): void; run(on: boolean): void; running: boolean } | null; game: { state: GameState } | null; scene: { camera(): number } }; view(): { at: string } };
const hook = () => (window as unknown as { __save: Hook }).__save;
const send = (type: string, id: number, x: number, y: number) => {
  const s = stageSize(), cx = s.turned ? s.h - y : x, cy = s.turned ? x : y, at = document.elementFromPoint(cx, cy) ?? document.body;
  at.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", isPrimary: id === 50, clientX: cx, clientY: cy, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, bubbles: true, cancelable: true }));
};
const middle = (sel: string): [number, number] => { const r = document.querySelector(sel)!.getBoundingClientRect(), s = stageSize(), x = r.left + r.width / 2, y = r.top + r.height / 2; return s.turned ? [y, s.h - x] : [x, y]; };
const breathe = () => new Promise<void>((done) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); done(); }; c.port2.postMessage(0); });

const down = { stick: false, action: false, grab: false, swap: false };
let player: ((s: GameState, camera: number) => { move: [number, number]; action: boolean; grab?: boolean; swap: boolean }) | null = null, who = "", game: object | null = null;
export const log: { t: number; e: string }[] = [];

function touch(want: { move: [number, number]; action: boolean; grab?: boolean; swap: boolean }) {
  const { w, h } = stageSize(), u = parseFloat(getComputedStyle(document.querySelector(".stage")!).getPropertyValue("--u")), base: [number, number] = [w * 0.18, h * 0.68];
  const len = Math.hypot(...want.move), r = STICK.dead * u + (STICK.radius - STICK.dead) * u * Math.min(1, len) * 0.999;
  if (len > 0.02) {
    if (!down.stick) { send("pointerdown", 50, ...base); down.stick = true; }
    send("pointermove", 50, base[0] + (want.move[0] / len) * r, base[1] - (want.move[1] / len) * r);
  } else if (down.stick) { send("pointerup", 50, ...base); down.stick = false; }
  for (const [job, id] of [["action", 51], ["swap", 52], ["grab", 53]] as const) { const on = !!want[job]; if (on !== down[job]) { send(on ? "pointerdown" : "pointerup", id, ...middle(`[data-play="${job}"]`)); down[job] = on; } }
}
export const bot = {
  log,
  /** Plays for so many seconds of the game. Returns what stands then. */
  async play(style: string, seconds: number, until: (s: GameState) => boolean = () => false, hz = 60) {
    const { g } = hook();
    if (!g.loop || !g.game) return "no level";
    if (g.loop.running) g.loop.run(false);
    if (who !== style || game !== g.game) { player = PLAYERS[style](7); who = style; game = g.game; down.stick = down.action = down.grab = down.swap = false; log.length = 0; }
    const s = g.game.state, frames = Math.round(seconds * hz);
    for (let i = 0; i < frames && g.loop; i++) {
      if (s.phase !== "won" && s.phase !== "lost") touch(player!(s, g.scene.camera()));
      g.loop.frame(1 / hz);
      for (const e of s.events) log.push({ t: Math.round(s.time * 10) / 10, e: e.type + ("route" in e ? `:${e.route}` : "") });
      if (until(s)) break;
      if (i % 4 === 0) await breathe();
    }
    return bot.now();
  },
  now() { const s = hook().g.game?.state; return s ? { view: hook().view().at, phase: s.phase, t: +s.time.toFixed(1), wave: s.wave, left: s.left, button: s.button, grabs: s.grabs, hint: s.hint, stage: s.boss?.stage, boss: s.boss?.act, score: s.score } : { view: hook().view().at }; },
  /** Any view at once, for the picture sheet. */
  async show(name: string) {
    const w = hook() as unknown as { setView(v: unknown): void; g: { loop: { run(on: boolean): void } | null } };
    w.g.loop?.run(false);
    const joined = ["pal-1", "pal-2", "pal-3", "pal-4", "pal-1", "pal-2", "pal-3", "pal-4", "pal-1", "pal-2", "pal-3", "pal-4", "pal-1", "pal-2", "pal-3"];
    w.setView(name === "lost" ? { at: "lost", first: "lamine", tip: { pic: "lantern-lit", line: "Kick a lantern first!" } } : name === "won" ? { at: "won", first: "lamine", goals: [true, true, false], joined } : { at: name });
  },
  lift() { for (const [k, id] of [["stick", 50], ["action", 51], ["swap", 52], ["grab", 53]] as const) if (down[k]) { send("pointerup", id, 5, 5); down[k] = false; } },
};
