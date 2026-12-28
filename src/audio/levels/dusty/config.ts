import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"dusty",world:"rovervalley",surface:"paint",pitch:412,bright:2340,
  voice:{pitch:194,size:1.07,breath:.21,rough:.26},
  instruments:["horn","planetbell"],key:3,bpm:113,swing:.5,beat:"5.2.754.",
  warnings:[{name:"dust",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  motion:["turn","drive","back"],open:["step","park"],
  power:{start:"move",land:"click",hit:"impact"},
  events:{
    land:"land",order:"click",turn:"turn",drive:"move",step:{effect:"gleam",notes:[64,69]},
    wrong:{effect:"tap",voice:"what"},back:"drift",crater:"land",warn:"tap",dust:"impact",
    park:{effect:"feature",notes:[69,76,81],voice:"aha",hush:.33},full:{voice:"woozy"},teach:"tap",end:"gleam",
  },
  waves:{caught:"click"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"order"},{what:"turn"},{what:"drive"},{what:"step"},
    {what:"order"},{what:"drive"},{what:"crater"},{what:"wrong"},{what:"back"},{what:"warn",act:"warn",warning:"dust"},
    {what:"dust"},{what:"order"},{what:"turn"},{what:"drive"},{what:"park"}]},
};
