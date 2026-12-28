import type { ReactiveLevel } from "../reactive.ts";
const sand:ReactiveLevel["waves"]={
  ready:"tap",read:"turn",clue:{effect:"gleam",notes:[62,69]},
  move:"drift",dig:"land",empty:"tap",false:"fail",sneeze:"impact",found:"feature",caught:"click",
};
export const config:ReactiveLevel={
  id:"pincer",world:"treasurecove",surface:"water",pitch:367,bright:2030,
  voice:{pitch:187,size:1.22,breath:.18,rough:.38},
  instruments:["reedpipe","celesta"],key:-1,bpm:103,swing:.63,beat:"5.3.624.",
  warnings:[{name:"cutlass",marks:["m0"],seconds:1.6,steps:3,ring:false}],
  open:["found"],motion:["pace","move"],
  power:{start:"move",land:"click",hit:"impact"},
  events:{...sand,swing:"turn",found:{voice:"what",effect:"feature"},teach:"click",full:{voice:"woozy"},end:"gleam"},
  waves:sand,
  demo:{brief:"pace",sequence:[{what:"read"},{what:"clue"},{what:"dig"},{what:"empty"},{what:"move",act:"move"},
    {what:"warn",act:"warn",warning:"cutlass"},{what:"swing",act:"swing"},
    {what:"dig"},{what:"false",act:"sneeze"},{what:"sneeze"},{what:"found",act:"found"}]},
};
