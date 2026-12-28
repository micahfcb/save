import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"yawn",world:"pajamaparty",surface:"cloth",pitch:387,bright:2100,
  voice:{pitch:153,size:1.17,breath:.41,rough:.21},
  instruments:["croon","celesta"],key:2,bpm:87,swing:.56,beat:"3..12.5.",
  warnings:[{name:"puff",marks:["m0"],ring:true,seconds:1.65,steps:3}],
  motion:["tug","ruffle"],open:["tuck","snore"],
  power:{start:"drift",land:"tap",hit:"gleam"},
  events:{
    land:"land",tug:{effect:"drift",gain:.75},tuck:{effect:"gleam",notes:[69,66],hush:.2},
    ruffle:{effect:"turn",voice:"what",gap:.58},squeak:{effect:"tap",notes:[81,83],gap:.31},
    warn:"tap",puff:"impact",lamp:{effect:"click",hush:.64},
    snore:{effect:"feature",notes:[66,62,57],voice:"woozy",hush:.7},full:"drift",teach:"tap",end:"gleam",
  },
  waves:{caught:"drift"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"tug"},{what:"ruffle"},{what:"tug"},{what:"tuck"},
    {what:"warn",act:"warn",warning:"puff"},{what:"puff"},{what:"squeak"},{what:"lamp"},{what:"snore"}]},
};
