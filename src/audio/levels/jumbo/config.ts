import type { ReactiveLevel } from "../reactive.ts";
const lamps: ReactiveLevel["waves"] = {
  ready: "click", light: {effect:"gleam", notes:b => [67+2*(b?.x.lit ?? 0)]},
  wrong:"fail", false:{effect:"click",pitch:.6}, out:"drift", caught:"feature",
};
export const config: ReactiveLevel = {
  id:"jumbo", world:"cloudport", surface:"spring", pitch:358, bright:2130,
  voice:{pitch:194,size:1.34,breath:.27,rough:.13},
  instruments:["horn","planetbell"], key:0, bpm:98, swing:.52, beat:"5..26.4.",
  warnings:[{name:"wind",marks:["m0"],seconds:1.6,steps:4,ring:false}],
  open:["land","taxi"], motion:["loop","approach","takeoff"],
  bossBed:b => ["loop","approach","land","takeoff"].includes(b.act) ?
    {gain:.35, rate:.71+.09*Math.min(6,Math.max(0,b.pos[1]))} : 0,
  power:{ start:"turn", land:"impact", hit:"tap" },
  events:{
    ...lamps, gust:"move", approach:{voice:"aha"}, land:{effect:"land",notes:[67,74]},
    taxi:"tap", takeoff:"turn", teach:"click", full:{voice:"woozy"}, end:"gleam",
  },
  waves:lamps,
  demo:{brief:"loop",sequence:[{what:"light"},{what:"warn",act:"aim",warning:"wind"},{what:"gust",act:"gust"},
    {what:"out"},{what:"light"},{what:"approach",act:"approach"},{what:"land",act:"land"},{what:"taxi",act:"taxi"}]},
};
