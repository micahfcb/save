import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"drizzle",world:"cloudworks",surface:"water",pitch:517,bright:3520,
  voice:{pitch:287,size:.88,breath:.19,rough:.09},
  instruments:["reedpipe","celesta"],key:0,bpm:104,meter:4,swing:.52,beat:"2.111.1.",
  warnings:[],motion:["aim","trace"],open:["slide"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",grip:"click",aim:"turn",shine:"gleam",rain:"drift",
    band:{effect:"tap",notes:b=>[60+[0,2,4,5,7,9,11,12][b?.x.band??0]]},
    join:{effect:"change",voice:"aha"},slide:{effect:"feature",voice:"tada"},miss:"fail",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"grip",act:"aim"},{what:"aim"},{what:"shine"},{what:"rain"},{what:"band",act:"trace"},{what:"miss"},{what:"join"},{what:"slide",act:"slide"},{what:"full"}]},
};
