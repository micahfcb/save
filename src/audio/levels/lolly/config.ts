import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"lolly",world:"lollylane",surface:"glass",pitch:431,bright:3230,
  voice:{pitch:267,size:.85,breath:.19,rough:.13},
  instruments:["harmonica","prism"],key:2,bpm:114,meter:3,swing:.52,beat:"2.11.1",
  warnings:[],motion:["walk","tug"],open:["unwind"],
  power:{start:"turn",land:"drift",hit:"impact"},
  events:{land:"land",ride:"move",foot:{effect:"tap",notes:b=>[64+2*((b?.x.step??0)%4)]},gap:"drift",
    slip:{effect:"fail",voice:"uhoh"},center:{effect:"gleam",voice:"aha"},grip:"click",
    unwind:{effect:"feature",voice:"tada"},miss:"fail",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam",ride:"move"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"ride"},{what:"foot",act:"walk"},{what:"gap"},{what:"slip"},{what:"center"},{what:"grip",act:"tug"},{what:"miss"},{what:"unwind"},{what:"full"}]},
};
