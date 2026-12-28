import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"launchy",world:"rocketyard",surface:"paint",pitch:427,bright:2380,
  voice:{pitch:201,size:1.01,breath:.29,rough:.14},
  instruments:["trumpets","vibes"],key:4,bpm:119,swing:.5,beat:"1.5.34.2",
  warnings:[{name:"vent",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  motion:["ascent","chute"],open:["stack","ignite","touchdown"],
  power:{start:"turn",land:"impact",hit:"gleam"},
  events:{
    land:"land",lift:"move",drop:"tap",wrong:{effect:"turn",voice:"what",gap:.48},
    stack:{effect:"land",notes:[64,71]},latch:{effect:"click",notes:[71,76],voice:"aha"},
    warn:"tap",vent:"impact",tick:{effect:"click",notes:[69],hush:.15},
    zero:{effect:"gleam",notes:[81,85],hush:.36},early:{effect:"tap",gain:.59},
    ignite:{effect:"impact",hush:.45},launch:{effect:"feature",notes:[64,68,71,76,83],voice:"tada",hush:.5},
    chute:"drift",touchdown:{effect:"land",voice:"woozy"},full:"gleam",teach:"tap",end:"change",
  },
  waves:{caught:"click"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"lift"},{what:"wrong"},{what:"drop"},{what:"lift"},{what:"stack"},
    {what:"warn",act:"warn",warning:"vent"},{what:"vent"},{what:"latch"},{what:"tick"},{what:"early"},{what:"tick"},
    {what:"tick"},{what:"zero"},{what:"ignite"},{what:"launch"},{what:"chute"},{what:"touchdown"}]},
};
