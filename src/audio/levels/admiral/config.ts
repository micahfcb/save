import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"admiral",world:"ducktub",surface:"water",pitch:371,bright:3280,
  voice:{pitch:193,size:1.12,breath:.14,rough:.24},
  instruments:["kazoo","vibes"],key:5,bpm:101,meter:4,swing:.61,beat:"2.11..12",
  warnings:[],motion:["sail","fill"],open:["drain","deflate"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",tap:{effect:"click",notes:b=>[b?.parts?.[0]?.act==="open"?74:62]},
    water:"drift",board:{effect:"tap",voice:"aha"},gate:{effect:"gleam",notes:[65,72]},plug:"turn",
    drain:{effect:"feature",voice:"what"},deflate:{effect:"change",voice:"woozy"},miss:"fail",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"tap"},{what:"water",act:"fill"},{what:"board",act:"sail"},{what:"gate"},{what:"plug"},{what:"drain",act:"drain"},{what:"deflate",act:"deflate"},{what:"full"}]},
};
