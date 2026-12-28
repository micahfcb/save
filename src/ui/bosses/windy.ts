import type { BossSigns } from "./types.ts";

export const windy:BossSigns={
  hints:{
    "windy-wave":{line:"Use the spinner!",hand:"stick",arrow:"marker",high:.85,done:["caught"]},
    "windy-tee":{line:"Stand behind it!",hand:"stick",arrow:"marker",high:.82,done:["putt"]},
    "windy-wait":{line:"Watch the flower!",arrow:"marker",high:1.23,done:["putt"]},
    "windy-putt":{line:"Kick now!",hand:"action",arrow:"marker",high:1.03,done:["putt"]},
  },
  marks:{of:3,at:b=>b.x.putts??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"windy-power",powerFilm:[],pictures:["windy-1"],
};
