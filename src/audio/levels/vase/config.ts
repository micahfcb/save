import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"vase",world:"potteryshed",surface:"glass",pitch:454,bright:3820,
  voice:{pitch:202,size:1.06,breath:.25,rough:.13},
  instruments:["reedpipe","tumbler"],key:5,bpm:102,meter:3,swing:.53,beat:"2.1.1.",
  warnings:[],motion:["pinch"],open:["match"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{land:"land",pinch:"turn",ready:{effect:"click",notes:[72]},match:{effect:"gleam",voice:"aha"},
    miss:{effect:"fail",voice:"what"},full:{effect:"feature",notes:[65,69,72]},teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"pinch"},{what:"ready"},{what:"miss"},{what:"match",act:"match"},{what:"full"}]},
};
