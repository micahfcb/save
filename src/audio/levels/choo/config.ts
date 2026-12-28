import type { ReactiveLevel } from "../reactive.ts";
const track:ReactiveLevel["waves"]={
  ready:"tap",take:"click",place:"land",laid:{effect:"gleam",notes:[62,69]},wrong:"fail",
  run:"move",brake:"drift",back:"turn",pillow:"feature",caught:"impact",
};
export const config:ReactiveLevel={
  id:"choo",world:"trainroom",surface:"bamboo",pitch:404,bright:2230,
  voice:{pitch:165,size:1.24,breath:.36,rough:.15},
  instruments:["harmonica","celesta"],key:1,bpm:118,swing:.54,beat:"62.362.4",
  warnings:[{name:"steam",marks:["m0"],seconds:1.6,steps:4,ring:true}],
  open:["pillow"],motion:["run","back"],
  power:{start:"move",land:"impact",hit:"click"},
  events:{...track,puff:"impact",pillow:{voice:"what",effect:"feature"},teach:"click",full:{voice:"woozy"},end:"gleam"},
  waves:track,
  demo:{brief:"run",sequence:[{what:"take"},{what:"place"},{what:"laid"},
    {what:"brake",act:"brake"},{what:"back",act:"back"},
    {what:"warn",act:"steam",warning:"steam"},{what:"puff",act:"puff"},{what:"pillow",act:"pillow"}]},
};
