import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"strings",world:"marionettes",surface:"bamboo",pitch:344,bright:2561,
  voice:{pitch:188,size:1.07,breath:.27,rough:.12},
  instruments:["reedpipe","thimble"],key:0,bpm:116,meter:3,swing:.53,beat:"2..1.4",
  warnings:[],motion:["pull"],open:["pose"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",grip:"click",pull:"move",join:"turn",release:"drift",match:"gleam",
    pose:{effect:"feature",notes:[72,79]},curtain:"turn",bows:{effect:"gleam",voice:"what"},
    teach:"tap",end:"change",caught:"click"},
  waves:{pull:"move",caught:"click",grip:"click"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"grip"},{what:"pull"},{what:"join"},
    {what:"match"},{what:"pose",act:"sit"},{what:"release"},{what:"curtain"},{what:"bows",act:"bows"}]},
};
