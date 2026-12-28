import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"queenbee",world:"honeyhive",surface:"bakery",pitch:365,bright:2110,
  voice:{pitch:328,size:.88,breath:.32,rough:.13},
  instruments:["horn","bowlchime"],key:5,bpm:110,meter:3,swing:.56,beat:"4..2.3",
  warnings:[],motion:["walk"],open:["stuck"],
  power:{start:"turn",hit:"click",land:"drift"},
  events:{
    land:"land",fill:{effect:"click",notes:b=>[65+Math.min(7,b?.x.filled||0)]},
    warn:{effect:"turn",voice:"aha"},block:{effect:"gleam",notes:[72,77]},wipe:{effect:"drift",voice:"haha"},
    complete:{effect:"feature",notes:[65,72,77]},stuck:{voice:"what"},teach:"tap",end:"change",caught:"click"
  },waves:{fill:{effect:"click",notes:[77]},caught:"click"},
  demo:{brief:"walk",sequence:[{what:"land"},{what:"fill"},{what:"warn",act:"strike"},{what:"wipe"},
    {what:"fill",act:"walk"},{what:"warn",act:"strike"},{what:"block"},{what:"complete"},{what:"stuck",act:"stuck"}]},
};
