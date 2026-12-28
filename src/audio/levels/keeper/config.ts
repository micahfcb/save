import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"keeper",world:"cupnight",surface:"cloth",pitch:419,bright:2360,
  voice:{pitch:183,size:1.10,breath:.21,rough:.33},
  instruments:["horn","celesta"],key:1,bpm:118,swing:.56,beat:"62.363.4",
  warnings:[{name:"punt",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  open:["open","goal"],motion:["gather","dive"],
  power:{start:"move",land:"tap",hit:"impact"},
  events:{
    land:"land",line:{effect:"click",gap:.45},pass:"move",miss:"tap",gate:{effect:"gleam",notes:[65,72]},
    receive:"land",gather:"drift",fake:"turn",dive:"move",open:{effect:"gleam",notes:[72,77]},
    kick:"impact",save:{effect:"land",voice:"haha"},rebound:"tap",recover:"click",
    warn:"tap",punt:"impact",goal:{effect:"feature",voice:"ohno",notes:[65,69,72,77],hush:.4},
    full:{voice:"woozy"},teach:"click",end:"gleam",
  },
  waves:{bank:"turn"},
  demo:{brief:"ready",sequence:[{what:"line"},{what:"pass"},{what:"gate"},{what:"receive"},{what:"fake",act:"fake"},
    {what:"kick"},{what:"save",act:"save"},{what:"rebound"},{what:"recover"},
    {what:"warn",act:"warn",warning:"punt"},{what:"punt"},{what:"line"},{what:"pass"},
    {what:"gate"},{what:"gather",act:"gather"},{what:"dive",act:"dive"},{what:"open",act:"open"},{what:"kick"},{what:"goal",act:"goal"}]},
};
