import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"bookworm",world:"bookshelf",surface:"cloth",pitch:295,bright:2133,
  voice:{pitch:177,size:1.13,breath:.21,rough:.09},
  instruments:["reedpipe","celesta"],key:5,bpm:103,meter:3,swing:.51,beat:"2.3.1.",
  warnings:[],motion:["slide"],open:["rise"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land", slide:"move", lock:"click", pull:"drift", wrong:{effect:"impact",voice:"what"},
    page:"turn",wake:"gleam",step:"tap",lamp:"gleam",rise:{effect:"feature",notes:[77,84]},teach:"tap",end:"change"},
  waves:{slide:"move",caught:"click"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"slide"},{what:"wrong"},{what:"pull"},{what:"page"},{what:"lock"},
    {what:"step"},{what:"lamp"},{what:"rise",act:"rise"}]},
};
