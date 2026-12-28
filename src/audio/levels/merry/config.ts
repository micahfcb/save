import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"merry",world:"carousel",surface:"spring",pitch:476,bright:3460,
  voice:{pitch:249,size:.89,breath:.14,rough:.11},
  instruments:["reedpipe","thimble"],key:3,bpm:116,meter:4,swing:.52,beat:"2.11.1.1",
  warnings:[],motion:["ride","transfer"],open:["spring"],
  power:{start:"move",land:"tap",hit:"impact"},
  events:{board:"land",open:{effect:"gleam",notes:b=>[68+2*(b?.x.ring??0)]},transfer:"turn",
    ride:"move",land:"tap",key:{effect:"click",voice:"aha"},spring:{effect:"feature",voice:"what"},
    full:"change",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"board",sequence:[{what:"board"},{what:"ride"},{what:"open"},{what:"transfer"},{what:"land"},{what:"key"},{what:"spring",act:"spring"},{what:"full"}]},
};
