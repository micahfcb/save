import type { Boss, GameState, V3 } from "../../../contract.ts";
import { layOut, makeParts, toyX } from "../../../sim/rattle.ts";
import { CLAMS, REEF } from "../../../worlds/rattlereef.ts";

type Make = (at: V3, heading: number) => GameState;
const clone = (p: V3): V3 => [...p];

function wave(make: Make): GameState {
  const state = make([0,.9,8.4],0), draw = { x: { ...toyX(), near:1, ok:1 }, parts: makeParts() };
  layOut(draw, REEF[0]);
  state.idea = draw;
  return state;
}
function meet(make: Make, stage: 1 | 2 | 3, act: string, t: number): GameState {
  const state = wave(make);
  const draw = { x: { ...toyX(), near:1, ok:1 }, parts: makeParts() };
  layOut(draw,REEF[stage-1]);
  const hoop = draw.parts[1], miss = act === "patrol" || act === "listen";
  draw.parts.push({ id:"toy-2", pos:[4.7,0,1.1], act:stage===3?"lies":"hidden", t:0, dur:0, heading:0 });
  CLAMS.forEach((pos,i) => draw.parts.push({ id:`clam-${i+1}`, pos:clone(pos), act:stage===1?"hidden":act==="listen"&&i===0?"rattle":"sleep", t, dur:1.4, heading:0 }));
  if (!miss) {
    draw.parts[0].pos = [hoop.pos[0] + Math.sin(hoop.heading)*1.18,.65,hoop.pos[2] - Math.cos(hoop.heading)*1.18];
    draw.parts[0].act = act === "stuck" ? "held" : "net";
    draw.parts[0].t = .5;
  }
  if (act === "stuck") hoop.act = "full";
  const p: V3 = act === "stuck" || act === "thread" ? [hoop.pos[0] + Math.sin(hoop.heading)*.85,0,hoop.pos[2]-Math.cos(hoop.heading)*.85] : [-5.2,0,-5.9];
  state.phase = "boss";
  state.idea = null;
  state.units = state.units.filter((u) => u.side === "hero");
  state.units[1].pos = [2.9,.9,5];
  state.boss = { id:"rattle", stage, act, t, dur:act==="thread"?.48:5.5, heading:miss?3.04:hoop.heading, pos:p, vel:[0,0,0], size:1, solid:act==="stuck"?1:0, x: { ...draw.x, dark:stage===3?1:0, clam:3 }, parts:draw.parts } as Boss;
  return state;
}

export const scenes: Record<string,(make:Make)=>GameState> = {
  photo(make) {
    const state = wave(make);
    state.jail.door = state.jail.inside = 0;
    return state;
  },
  reefAim: wave,
  reefNet: (make) => meet(make,1,"stuck",.39),
  reefClam: (make) => meet(make,2,"listen",.51),
  reefNight: (make) => meet(make,3,"thread",.32),
};
