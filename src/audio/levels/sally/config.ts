import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"sally",world:"junglevine",surface:"cloth",pitch:391,bright:3420,
  voice:{pitch:262,size:.88,breath:.29,rough:.11},
  instruments:["harmonica","thimble"],key:7,bpm:114,meter:4,swing:.61,beat:"2.1.1..2",
  warnings:[],motion:["follow"],open:["bite"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",thread:{effect:"tap",hush:.34},loop:{effect:"gleam",notes:[69,76]},
    snag:{effect:"click",voice:"uhoh"},slack:"turn",bite:{effect:"feature",voice:"what"},full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"thread"},{what:"loop"},{what:"snag"},{what:"slack"},{what:"bite",act:"bite"},{what:"full"}]},
};
