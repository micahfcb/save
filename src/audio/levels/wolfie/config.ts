import type { ReactiveLevel } from "../reactive.ts";
const light:ReactiveLevel["waves"]={
  ready:"tap",grow:"move",join:{effect:"gleam",notes:[69,76]},curtain:"drift",
  open:"turn",caught:"feature",
};
export const config:ReactiveLevel={
  id:"wolfie",world:"shadowstage",surface:"cloth",pitch:290,bright:1590,
  voice:{pitch:307,size:.94,breath:.31,rough:.11},
  instruments:["croon","celesta"],key:1,bpm:90,meter:3,swing:.61,beat:"5.32.3",
  warnings:[{name:"paw",marks:["m0"],seconds:1.6,steps:4,ring:true}],
  open:["trap"],motion:["prowl","flinch","flee"],
  power:{start:"move",land:"turn",hit:"tap"},
  events:{...light,swipe:"impact",scare:{voice:"uhoh"},flee:"turn",trap:"land",teach:"click",full:{voice:"woozy"},end:"gleam"},
  waves:light,
  demo:{brief:"prowl",sequence:[{what:"grow"},{what:"curtain"},{what:"open"},{what:"join"},
    {what:"warn",act:"warn",warning:"paw"},{what:"swipe",act:"swipe"},{what:"scare",act:"flinch"},
    {what:"flee",act:"flee"},{what:"trap",act:"trap"}]},
};
