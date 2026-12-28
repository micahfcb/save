import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"dom",world:"dominotown",surface:"bamboo",pitch:492,bright:3750,
  voice:{pitch:163,size:1.14,breath:.11,rough:.13},
  instruments:["harmonica","vibes"],key:0,bpm:124,meter:4,swing:.51,beat:"2.1.2111",
  warnings:[],motion:["chain","turn"],open:["bow"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{teach:"gleam",clear:"impact",take:"click",place:"land",start:"impact",topple:"tap",turn:"turn",pivot:"gleam",
    miss:"fail",reset:"change",bow:{effect:"feature",voice:"aha"},full:"change",end:"change"},
  waves:{start:"impact",topple:"tap",caught:"gleam"},
  demo:{brief:"take",sequence:[{what:"take"},{what:"place"},{what:"start"},{what:"topple"},{what:"turn"},{what:"pivot"},{what:"bow",act:"bow"}]},
};
