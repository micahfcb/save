import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"cockle",world:"sleepyfarm",surface:"bamboo",pitch:407,bright:3150,
  voice:{pitch:268,size:.91,breath:.22,rough:.28},
  instruments:["kazoo","bowlchime"],key:2,bpm:112,meter:4,swing:.58,beat:"2.1.4..3",
  warnings:[],motion:["herd"],open:["strut"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",herd:{effect:"tap",hush:.46},crow:{effect:"turn",voice:"aha"},call:"move",
    pen:"gleam",gate:"click",strut:{effect:"feature",notes:[69,74]},teach:"tap",end:"change"},
  waves:{herd:"tap",caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"herd"},{what:"pen"},{what:"crow"},{what:"call"},{what:"gate"},{what:"strut",act:"strut"}]},
};
