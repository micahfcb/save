import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"giantfoot",world:"beanstalk",surface:"cloth",pitch:273,bright:2370,
  voice:{pitch:155,size:1.32,breath:.13,rough:.26},
  instruments:["trumpets","thimble"],key:7,bpm:108,meter:4,swing:.53,beat:"2..1.21.",
  warnings:[],motion:["tug","bow"],open:["tied"],
  power:{start:"move",land:"impact",hit:"impact"},
  events:{land:"land",grip:"click",thread:{effect:"gleam",notes:[62,69]},hop:"move",stomp:"impact",
    cross:{effect:"turn",voice:"aha"},loop:{effect:"tap",notes:b=>[67+2*(b?.x.bow??0)]},tied:{effect:"feature",voice:"uhoh"},
    miss:"fail",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"grip",act:"tug"},{what:"thread"},{what:"hop"},{what:"stomp"},{what:"cross"},{what:"loop",act:"bow"},{what:"miss"},{what:"tied",act:"tied"},{what:"full"}]},
};
