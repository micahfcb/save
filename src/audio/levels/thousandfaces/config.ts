import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"thousandfaces",world:"dressup",surface:"cloth",pitch:329,bright:1770,
  voice:{pitch:183,size:1.14,breath:.39,rough:.08},
  instruments:["croon","celesta"],meter:3,key:5,bpm:103,swing:.56,beat:"1.42.3",
  warnings:[],motion:["gust","hug"],open:["hug","laugh"],
  power:{start:"turn",hit:"gleam",land:"drift"},
  events:{
    dress:{effect:"click",notes:[72]},wrong:{effect:"tap",voice:"what"},
    match:{effect:"gleam",notes:[72,79],voice:"aha"},gust:"drift",fetch:"turn",
    hug:{effect:"feature",hush:.38,voice:"tada"},
    tickle:{effect:"change",notes:[65,69,72,77],voice:"haha"},teach:"tap",end:"land",caught:"turn"
  },waves:{caught:"turn"},
  demo:{silent:["wait","show"],brief:"show",sequence:[{what:"dress"},{what:"wrong"},{what:"dress"},{what:"match"},
    {what:"gust"},{what:"fetch"},{what:"hug",act:"hug"},{what:"tickle",act:"laugh"}]},
};
