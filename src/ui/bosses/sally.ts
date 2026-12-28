import type { BossSigns } from "./types.ts";
export const sally:BossSigns={
  hints:{
    "sally-wave":{line:"Lead them here!",hand:"stick",arrow:"marker",high:.82,done:["caught"]},
    "sally-guide":{line:"Loop the tree!",hand:"stick",arrow:"marker",high:.75,done:["thread","loop"]},
    "sally-slack":{line:"Stop for a moment!",high:1.63,done:["slack"]},
    "sally-close":{line:"Meet the tail!",hand:"stick",arrow:"marker",high:1.05,done:["bite"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"sally-power",powerFilm:[],pictures:["sally-1"],
};
