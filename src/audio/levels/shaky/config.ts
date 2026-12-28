import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"shaky",world:"shakebar",surface:"glass",pitch:417,bright:2421,
  voice:{pitch:219,size:.89,breath:.36,rough:.08},
  instruments:["trumpets","vibes"],key:2,bpm:129,swing:.62,beat:"2..1.4..",
  warnings:[],motion:["board"],open:["launch"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",pickup:"click",serve:"gleam",board:"move",seat:"turn",ready:{effect:"gleam",notes:[74,81]},
    hop:"tap",launch:{effect:"feature",voice:"ohno"},spill:"drift",teach:"tap",end:"change",caught:"click"},
  waves:{spill:"drift",pickup:"click",caught:"click"},
  demo:{brief:"queue",sequence:[{what:"land"},{what:"pickup"},{what:"serve"},{what:"board"},
    {what:"seat"},{what:"ready",act:"poised"},{what:"hop"},{what:"launch",act:"launch"},{what:"land"}]},
};
