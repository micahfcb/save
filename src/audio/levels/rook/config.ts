import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"rook",world:"chessgarden",surface:"glass",pitch:465,bright:2850,
  voice:{pitch:136,size:1.15,breath:.18,rough:.18},
  instruments:["horn","celesta"],key:2,bpm:99,swing:.52,beat:"1..4.3.2",
  warnings:[],motion:["slide"],open:["splash"],
  power:{start:"turn",land:"click",hit:"impact"},
  events:{
    land:"land",roll:"move",stop:{effect:"click",notes:[62]},
    splash:{effect:"feature",voice:"ohno",notes:[74,78,81,86],hush:.4},
    hop:{effect:"turn",notes:[66,73]},hedge:{effect:"drift",notes:[69,64]},
    reset:{effect:"turn",voice:"what"},full:"gleam",end:"change",caught:"click",
  },waves:{caught:"click"},
  demo:{brief:"think",sequence:[{what:"land"},{what:"roll"},{what:"stop"},{what:"hop"},{what:"roll"},
    {what:"splash"},{what:"hedge"},{what:"reset"},{what:"roll"},{what:"splash"}]},
};
