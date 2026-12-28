import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"bella",world:"robotworks",surface:"spring",pitch:284,bright:2930,
  voice:{pitch:256,size:.93,breath:.1,rough:.25},
  instruments:["trumpets","thimble"],key:0,bpm:116,meter:4,swing:.5,beat:"2..112.1",
  warnings:[],motion:["ride","test"],open:["bow"],
  power:{start:"move",land:"turn",hit:"impact"},
  events:{land:"land",lever:"click",parcel:"move",reject:{effect:"fail",voice:"what"},
    pass:"gleam",ribbon:"tap",feed:"turn",seat:"land",bow:{effect:"feature",voice:"tada"},full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam",lever:"click"},
  demo:{brief:"wait",sequence:[{what:"parcel",act:"test"},{what:"reject"},{what:"lever"},{what:"pass"},{what:"ribbon"},{what:"feed"},{what:"seat",act:"ride"},{what:"bow"},{what:"full"}]},
};
