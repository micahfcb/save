import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"sneaky", world:"cluetown", surface:"paint", pitch:251, bright:2175,
  voice:{pitch:221,size:.89,breath:.36,rough:.16},
  instruments:["harmonica","vibes"],key:2,bpm:99,meter:4,swing:.62,beat:"1.3..2.4",
  warnings:[],motion:["trace"],open:["peek"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land", clue:"gleam", trace:"click", review:"tap", wrong:{effect:"impact",voice:"what"},
    clear:"drift", peek:{effect:"feature",notes:[69,76]}, found:"turn", teach:"tap", end:"change"},
  waves:{light:"gleam",caught:"click"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"clue"},{what:"trace"},{what:"trace"},
    {what:"wrong"},{what:"clear"},{what:"peek",act:"peek"},{what:"found"}]},
};
