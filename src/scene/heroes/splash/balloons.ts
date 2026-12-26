/** The water balloons of his power, and the splash where each bursts: a crown of drops and a ring on the ground. One draw call. */
import { Matrix4, Mesh, type ShaderMaterial } from "three";
import { balloon } from "../../bosses/splash/body.ts";
import { skin, pipe } from "../../worlds/pool/blow.ts";
import { JET, vinyl } from "../../worlds/pool/vinyl.ts";
import { Forge, spot } from "../../worlds/racetrack/forge.ts";
import type { HeroPart } from "../types.ts";

const MANY = 6, COLORS = ["#ff5347", "#2f86ea", "#35b552", "#ffc61f", "#ff7fb2", "#8f63dd"], T = Math.PI * 2;
export function createBalloons(): HeroPart {
  const f = new Forge(0, true); for (let i = 0; i < MANY; i++) { balloon(f, i, COLORS[i], true); f.place(); for (let k = 0; k < 9; k++) { const a = (k / 9) * T; skin(f, [[Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55], [Math.sin(a) * 0.85, 0.5, Math.cos(a) * 0.85], [Math.sin(a) * 1.0, 0.9, Math.cos(a) * 1.0]], (q) => 0.17 * (1 - q) + 0.01, (q) => 0.12 * (1 - q) + 0.01, 5, { c: "#5fd6f2", k: JET, b: MANY + i }); } pipe(f, Array.from({ length: 16 }, (_, k): [number, number, number] => { const a = (k / 16) * T; return [Math.sin(a), 0.05, Math.cos(a)]; }), 0.09, 5, { c: "#c8f6ff", k: JET, b: MANY + i }, true); }
  const g = f.done(), m = vinyl({ parts: MANY * 2 }), mesh = new Mesh(g, m), part = (m as ShaderMaterial).uniforms.uPart.value as Matrix4[], none = () => { for (const p of part) p.makeScale(0, 0, 0); }; mesh.name = "balloons"; mesh.frustumCulled = false; none();
  return {
    root: mesh, async prepare() { mesh.visible = true; none(); },
    frame(_m, shots, _state, _dt, time) {
      const mine = shots.filter((s) => s.act === "toss" || s.act === "burst"); mesh.visible = mine.length > 0; if (!mine.length) return; none();
      mine.slice(0, MANY).forEach((s, i) => { const c = s.id % MANY; if (s.act === "toss") { const w = 0.1 * Math.sin(time * 30 + i); part[c].copy(spot(s.pos[0], s.pos[1], s.pos[2], time * 4, [0.85 + w, 0.85 - w, 0.85 + w], time * 9 + i)); } else { const k = Math.min(1, s.t / Math.max(0.01, s.dur)), out = 1 - (1 - k) ** 3; part[MANY + c].copy(spot(s.pos[0], 0.02, s.pos[2], i, [0.5 + s.r * 0.75 * out, Math.max(0.001, Math.sin(Math.min(1, k * 1.05 + 0.12) * Math.PI) * 1.9), 0.5 + s.r * 0.75 * out])); } });
    },
    clear() { g.dispose(); m.dispose(); },
  };
}
