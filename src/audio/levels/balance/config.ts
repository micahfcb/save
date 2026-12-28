import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"balance",world:"circus",surface:"cloth",pitch:439,bright:3370,
  voice:{pitch:265,size:.84,breath:.14,rough:.19},
  instruments:["trumpets","vibes"],key:4,bpm:122,meter:4,swing:.56,beat:"21.112.1",
  warnings:[],motion:["roll"],open:["flip"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{tilt:"turn",weight:"impact",tip:"click",roll:"move",fall:"drift",return:"fail",
    land:{effect:"land",notes:b=>[68+2*(b?.x.rounds??0)]},flip:{effect:"feature",voice:"aha"},full:"change",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"tilt",sequence:[{what:"tilt"},{what:"weight"},{what:"tip"},{what:"roll"},{what:"fall"},{what:"land"},{what:"flip",act:"flip"}]},
};
