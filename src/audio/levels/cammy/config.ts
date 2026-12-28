import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"cammy",world:"nightzoo",surface:"cloth",pitch:576,bright:4700,
  voice:{pitch:267,size:.85,breath:.13,rough:.07},
  instruments:["celesta","prism"],key:2,bpm:119,meter:4,swing:.56,beat:"2.1..211",
  warnings:[],motion:["seek","reveal"],open:["pin"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{teach:"click",lamp:"turn",blend:"drift",reveal:"gleam",double:"change",pin:{effect:"feature",voice:"aha"},full:"change",end:"change"},
  waves:{lamp:"turn",caught:"gleam"},
  demo:{brief:"lamp",sequence:[{what:"lamp"},{what:"blend"},{what:"lamp"},{what:"reveal",act:"reveal"},{what:"double"},{what:"pin",act:"pin"}]},
};
