import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"patch",world:"quiltland",surface:"cloth",pitch:410,bright:2160,
  voice:{pitch:234,size:.92,breath:.29,rough:.06},
  instruments:["croon","celesta"],key:0,bpm:91,meter:3,swing:.51,beat:"2.1.1.",
  warnings:[],motion:["carry","turn","smooth"],open:["button","sleep"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",lift:"tap",pick:"tap",swap:"turn",turn:"click",place:"drift",pin:"click",
    smooth:{effect:"gleam",notes:[69,72]},button:{effect:"change",voice:"aha"},sleep:{effect:"feature",voice:"woozy"},
    miss:"fail",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam",spread:"drift"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"pick"},{what:"swap"},{what:"lift",act:"carry"},{what:"place"},{what:"pin"},{what:"smooth"},{what:"button"},{what:"sleep",act:"sleep"},{what:"full"}]},
};
