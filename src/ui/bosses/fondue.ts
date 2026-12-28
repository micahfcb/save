import type { BossSigns } from "./types.ts";

export const fondue:BossSigns={
  hints:{
    "fondue-wave":{line:"Find a marshmallow!",hand:"stick",arrow:"marker",high:1.07,done:["caught"]},
    "fondue-line":{line:"Stand behind it!",hand:"stick",arrow:"marker",high:1.23,done:["push"]},
    "fondue-push":{line:"Push it in!",hand:"stick",arrow:"marker",high:1.12,done:["wedge"]},
    "fondue-recover":{line:"Try the next one!",hand:"stick",arrow:"marker",high:1.14,done:["push"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"fondue-power",powerFilm:[],pictures:["fondue-1"],
};
