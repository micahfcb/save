import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"nelly",world:"gogglebay",surface:"water",pitch:407,bright:2220,
  voice:{pitch:279,size:.82,breath:.4,rough:.17},
  instruments:["reedpipe","bowlchime"],key:2,bpm:99,swing:.54,beat:"6..45.3.",
  warnings:[{name:"splash",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  motion:["whirl","found"],open:["touch","off"],
  power:{start:"move",land:"tap",hit:"impact"},
  events:{
    land:"land",on:"click",fog:{effect:"drift",voice:"what"},wipe:"turn",found:{effect:"gleam",notes:[67,74]},
    off:{effect:"change",notes:[74,67]},bubble:{effect:"gleam",gap:.21,notes:[79]},bag:"tap",warn:"tap",
    splash:"impact",whirl:"move",calm:"land",touch:{effect:"feature",voice:"aha",notes:[69,72,79],hush:.37},
    full:{voice:"woozy"},teach:"tap",end:"gleam",
  },
  waves:{caught:"tap"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"on"},{what:"fog"},{what:"wipe"},{what:"found"},
    {what:"off"},{what:"bag"},{what:"bubble"},{what:"warn",act:"warn",warning:"splash"},{what:"splash"},
    {what:"whirl"},{what:"calm"},{what:"bubble"},{what:"touch"}]},
};
