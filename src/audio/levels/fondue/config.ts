import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"fondue",world:"chocoriver",surface:"bakery",pitch:391,bright:2640,
  voice:{pitch:167,size:1.19,breath:.09,rough:.23},
  instruments:["harmonica","bowlchime"],key:1,bpm:91,meter:4,swing:.59,beat:"21..1.1.",
  warnings:[],motion:["float","gate","drain"],open:["grounded"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{land:"land",push:{effect:"move",gap:.65},wedge:"click",seal:{effect:"gleam",notes:b=>[63+2*(b?.x.closed??0)]},
    melt:{effect:"fail",voice:"uhoh"},return:"tap",warn:"turn",gate:"change",drain:{effect:"drift",voice:"what"},
    ground:"feature",grounded:"land",full:"change",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"float",sequence:[{what:"land"},{what:"push"},{what:"wedge"},{what:"seal"},{what:"melt"},{what:"return"},{what:"warn"},{what:"gate",act:"gate"},{what:"drain",act:"drain"},{what:"ground",act:"grounded"}]},
};
