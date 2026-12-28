import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"emptyframe",world:"masterpiece",surface:"paint",pitch:476,bright:3310,
  voice:{pitch:184,size:1.08,breath:.17,rough:.08},
  instruments:["harmonica","vibes"],key:0,bpm:110,meter:4,swing:.54,beat:"2.112.11",
  warnings:[],motion:["rewind","press"],open:["paint","cry"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{shadow:"move",light:"gleam",loop:"tap",color:"change",plate:"click",press:"turn",texture:"land",
    paint:{effect:"feature",voice:"aha"},cry:{effect:"gleam",voice:"tada"},full:"change",end:"change"},
  waves:{shadow:"move",light:"gleam",caught:"gleam"},
  demo:{brief:"shadow",sequence:[{what:"shadow"},{what:"light"},{what:"loop"},{what:"color"},{what:"press"},{what:"paint",act:"paint"},{what:"cry",act:"cry"}]},
};
