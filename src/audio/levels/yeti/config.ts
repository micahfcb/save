import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"yeti",world:"icerink",surface:"glass",pitch:473,bright:3140,
  voice:{pitch:121,size:1.53,breath:.47,rough:.14},
  instruments:["croon","celesta"],key:0,bpm:94,meter:3,swing:.51,beat:"2..3.4",
  warnings:[],motion:["skate"],open:["crash"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",line:"click",slide:"move",park:{effect:"gleam",notes:[72,79]},
    miss:{effect:"drift",voice:"what"},reset:"turn",skate:"turn",
    crash:{effect:"feature",voice:"ohno",notes:[72,76,83]},teach:"tap",end:"change",caught:"click"},
  waves:{slide:"move",caught:"click"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"line"},{what:"slide"},{what:"miss"},{what:"reset"},
    {what:"slide"},{what:"park"},{what:"skate",act:"skate"},{what:"crash",act:"crash"}]},
};
