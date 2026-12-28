import type { ReactiveLevel } from "../reactive.ts";
const table:ReactiveLevel["waves"]={
  ready:"tap",light:{effect:"gleam",notes:[64,71]},arm:"click",flip:"turn",
  bank:{effect:"impact",notes:[76]},rim:"land",return:"drift",sink:{effect:"feature",notes:[71,76,80]},
  multiball:{effect:"change",notes:[67,74,67,74]},warn:"tap",bump:"impact",caught:"click",
};
export const config:ReactiveLevel={
  id:"tilt",world:"pinball",surface:"spring",pitch:393,bright:2220,
  voice:{pitch:231,size:.85,breath:.09,rough:.18},
  instruments:["horn","prism"],key:2,bpm:119,swing:.54,beat:"6.2.53.4",
  warnings:[{name:"pop",marks:["m0"],seconds:1.6,steps:3,ring:true}],
  open:["sink","jackpot"],motion:["feed","shot","return"],
  power:{start:"turn",hit:"impact",land:"click"},
  events:{...table,jackpot:{effect:"feature",voice:"tada",notes:[64,68,71,76,83,88],hush:.6},teach:"click",full:{voice:"woozy"},end:"gleam"},
  waves:table,
  demo:{brief:"ready",sequence:[{what:"light"},{what:"arm"},{what:"flip",act:"shot"},{what:"rim",act:"rim"},
    {what:"return",act:"return"},{what:"warn",act:"ready",warning:"pop"},{what:"bump"},{what:"multiball"},
    {what:"arm"},{what:"flip",act:"shot"},{what:"bank"},{what:"sink",act:"sink"},{what:"jackpot",act:"jackpot"}]},
};
