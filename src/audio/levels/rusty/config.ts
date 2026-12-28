import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"rusty",world:"wildforest",surface:"bamboo",pitch:328,bright:2740,
  voice:{pitch:146,size:1.24,breath:.24,rough:.22},
  instruments:["harmonica","bowlchime"],key:2,bpm:86,meter:3,swing:.56,beat:"2..11.",
  warnings:[],motion:["carry","bow"],open:["offer","surrender"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{land:"land",lift:"click",stone:{effect:"tap",notes:b=>[64+2*(b?.x.stone??0)]},gust:"drift",
    shelter:"gleam",slip:{effect:"fail",voice:"uhoh"},bow:"turn",offer:"click",roll:"move",
    return:{effect:"gleam",voice:"aha"},surrender:{effect:"feature",voice:"tada"},full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam",sprout:"drift"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"lift"},{what:"stone",act:"carry"},{what:"gust"},{what:"shelter"},{what:"slip"},{what:"bow",act:"bow"},{what:"offer"},{what:"roll"},{what:"return"},{what:"surrender"},{what:"full"}]},
};
