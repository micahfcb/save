import type { BossSigns } from "./types.ts";
export const strings:BossSigns={
  hints:{
    "strings-wave":{line:"Stop, then pull!",hand:"stick",arrow:"marker",high:1.1,done:["pull","caught"]},
    "strings-handle":{line:"Find the string!",hand:"stick",arrow:"marker",high:1.22,done:["grip"]},
    "strings-pull":{line:"Walk back!",hand:"stick",arrow:"marker",high:.58,done:["match"]},
    "strings-release":{line:"Stand still!",high:1.75,done:["pose"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"strings-power",powerFilm:[],pictures:["strings-1"],
};
