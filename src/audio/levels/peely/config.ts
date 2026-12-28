import type { ReactiveLevel } from "../reactive.ts";
const film: ReactiveLevel["waves"] = {
  land:"tap", latch:"click", stretch:{effect:"drift",gap:.26},
  peel:{effect:"feature",notes:[64,67,76]}, restick:"land", caught:"impact",
};
export const config: ReactiveLevel = {
  id:"peely",world:"stickerbook",surface:"cloth",pitch:371,bright:2140,
  voice:{pitch:228,size:.86,breath:.26,rough:.16},
  instruments:["croon","thimble"],key:1,bpm:108,swing:.58,beat:"3.5.62.4",
  warnings:[{name:"snap",marks:["m0"],seconds:1.6,steps:3,ring:true}],
  open:["peel-off"],motion:["pulling"],
  power:{start:"turn",land:"click",hit:"land"},
  events:{...film, warn:"tap",snap:"impact",peel:{effect:"feature",voice:"what",notes:[62,67,74]},
    teach:"gleam",full:{voice:"woozy"},end:"gleam"},
  waves:film,
  demo:{brief:"land",sequence:[{what:"land"},{what:"warn",warning:"snap"},{what:"snap"},
    {what:"latch"},{what:"stretch",act:"pulling"},{what:"peel",act:"peel-off"},{what:"restick"}]},
};
