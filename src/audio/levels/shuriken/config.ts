import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"shuriken",world:"stardojo",surface:"bamboo",pitch:487,bright:3770,
  voice:{pitch:286,size:.81,breath:.33,rough:.08},
  instruments:["reedpipe","bowlchime"],key:2,bpm:121,meter:4,swing:.51,beat:"2.11..1.",
  warnings:[],motion:["aim"],open:["pin"],
  power:{start:"move",land:"gleam",hit:"impact"},
  events:{land:"land",throw:"turn",hide:{effect:"click",voice:"uhoh"},turn:"click",kick:"tap",bank:{effect:"gleam",notes:b=>[69+5*(b?.x.banked??0)]},
    pin:{effect:"feature",notes:b=>[74,76+2*(b?.x.pins??0)]},miss:{effect:"fail",voice:"uhoh"},full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"throw",act:"throw"},{what:"turn"},{what:"kick"},{what:"bank"},{what:"miss"},{what:"pin",act:"pin"},{what:"full"}]},
};
