import type { BossSigns } from "./types.ts";
export const bookworm:BossSigns={
  hints:{
    "book-wave":{line:"Push a book!",hand:"stick",arrow:"marker",high:.87,done:["slide","caught"]},
    "book-size":{line:"Push thinnest first!",hand:"stick",done:["slide","wake","lock"]},
    "book-gap":{line:"Find the bookmark!",hand:"stick",arrow:"marker",high:1.92,done:["page"]},
    "book-pull":{line:"Pull it back!",hand:"stick",arrow:"marker",high:1.05,done:["pull"]},
    "book-climb":{line:"Climb the books!",hand:"stick",arrow:"marker",high:2.72,done:["step","lamp"]},
    "book-lamp":{line:"Light the lamp!",hand:"stick",arrow:"marker",high:2.13,done:["lamp","rise"]},
  },
  marks:{of:3,at:b=>b.stage}, deaf:b=>b.act!=="dizzy", seek:()=>null,
  tips:{}, power:"bookworm-power",powerFilm:[],pictures:["bookworm-1"],
};
