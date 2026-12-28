import type { ReactiveLevel } from "../reactive.ts";
const halves:ReactiveLevel["waves"]={
  ready:"click",brace:"land",wedge:"tap",grip:"click",yawn:"drift",
  arrow:"turn",wrong:"fail",turn:{effect:"gleam",notes:[67,74]},caught:"feature",
};
export const config:ReactiveLevel={
  id:"crumble",world:"cookiecanyon",surface:"bakery",pitch:310,bright:1780,
  voice:{pitch:253,size:1.15,breath:.16,rough:.21},
  instruments:["harmonica","vibes"],key:2,bpm:112,swing:.62,beat:"6.3.42.3",
  warnings:[{name:"crumb",marks:["m0"],seconds:1.6,steps:4,ring:true},
    {name:"milk",marks:["m0"],seconds:1.6,steps:3,ring:false,down:true}],
  open:["split"],motion:["yawn","creak"],
  power:{start:"turn",land:"impact",hit:"tap"},
  events:{...halves,splash:"impact",split:{voice:"what",effect:"feature"},teach:"click",full:{voice:"woozy"},end:"gleam"},
  waves:halves,
  demo:{brief:"idle",sequence:[{what:"brace"},{what:"grip"},{what:"yawn",act:"yawn"},
    {what:"warn",act:"warn",warning:"crumb"},{what:"splash",act:"splash"},
    {what:"warn",act:"warn",warning:"milk"},{what:"splash",act:"splash"},
    {what:"turn",act:"creak"},{what:"split",act:"split"}]},
};
