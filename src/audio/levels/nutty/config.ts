import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"nutty",world:"treehouse",surface:"bamboo",pitch:496,bright:3620,
  voice:{pitch:301,size:.79,breath:.21,rough:.16},
  instruments:["harmonica","thimble"],key:0,bpm:112,meter:3,swing:.58,beat:"21..1.",
  warnings:[],motion:["remember","hide"],open:["match","stash"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",open:"click",match:{effect:"gleam",notes:b=>[67+2*(b?.x.matched??0)]},miss:"fail",
    peek:{effect:"tap",voice:"aha"},swap:"turn",roll:"drift",hide:"move",stash:{effect:"feature",voice:"tada"},full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"open",act:"remember"},{what:"miss"},{what:"peek"},{what:"match"},{what:"swap",act:"hide"},{what:"roll"},{what:"stash"},{what:"full"}]},
};
