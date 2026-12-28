import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"oldbubbles",world:"fishpond",surface:"water",pitch:272,bright:1560,
  voice:{pitch:143,size:1.32,breath:.58,rough:.09},
  instruments:["croon","bowlchime"],key:3,bpm:78,meter:3,swing:.53,beat:"2.1..4",
  warnings:[],motion:["swim","leap"],open:["taut","leap"],
  bossBed:b=>b.act==="reel"?{gain:.2+b.x.tension*.43,rate:.65+b.x.tension*.95}:0,
  power:{start:"turn",hit:"click",land:"drift"},
  events:{
    cast:"move",loose:"tap",taut:{effect:"click",notes:[76,81]},leap:{effect:"feature",notes:[76,81]},
    slip:{effect:"drift",voice:"what"},reel:{effect:"gleam",voice:"aha"},net:"turn",
    full:{voice:"woozy"},end:"land",caught:"click"
  },waves:{caught:"click"},
  demo:{silent:["swim"],brief:"swim",sequence:[{what:"cast",act:"reel"},{what:"taut"},{what:"slip"},
    {what:"cast"},{what:"leap"},{what:"reel"},{what:"net"},{what:"full"}]},
};
