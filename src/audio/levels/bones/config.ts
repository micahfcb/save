import type { ReactiveLevel } from "../reactive.ts";
const fossil:ReactiveLevel["waves"] = {
  take:"click", place:"move", fit:{effect:"gleam",notes:[65,72]},
  wrong:"fail", caught:"feature", ready:"tap",
};
export const config: ReactiveLevel = {
  id:"bones",world:"fossildig",surface:"bakery",pitch:440,bright:2600,
  voice:{pitch:232,size:1.13,breath:.22,rough:.22},
  instruments:["reedpipe","thimble"],key:1,bpm:113,swing:.63,beat:"5.3.42.2",
  warnings:[{name:"shake",marks:["m0"],seconds:1.6,steps:5,ring:true}],
  open:["trip"],motion:["backwalk","snatch","giggle"],
  power:{start:"turn",land:"click",hit:"tap"},
  events:{
    ...fossil, giggle:{voice:"haha"},steal:"turn",stash:"land",shake:"impact",
    backwalk:"move",trip:{effect:"land",voice:"what"},teach:"tap",full:{voice:"woozy"},end:"gleam",
  },
  waves:fossil,
  demo:{brief:"look",sequence:[{what:"take"},{what:"place"},{what:"fit"},{what:"giggle",act:"giggle"},
    {what:"warn",act:"rattle",warning:"shake"},{what:"shake",act:"shake"},{what:"backwalk",act:"backwalk"},{what:"trip",act:"trip"}]},
};
