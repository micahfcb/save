import type { BossSigns } from "./types.ts";

const focus = (sign:string,line:string): BossSigns["hints"][string] => ({
  sign,line,low:true,high:1.6,arrow:"marker",hand:"stick",
  part:s => (s.boss ?? s.idea)?.x.fill ?? 0,
});
export const wolfie:BossSigns = {
  hints:{
    lamp:focus("lamp","Stand in the light!"),
    double:focus("double","Join your shadows!"),
    curtain:focus("curtain","Stay in the light!"),
  },
  marks:{of:3,at:b=>b.stage}, deaf:b=>b.act!=="dizzy",
  seek:b=>b.act==="warn"?{after:.1,hot:true}:{after:1},
  tips:{swipe:[{pic:"marker",line:"Grow your shadow!",sign:"lamp"},{pic:"marker",line:"Dodge the paw!",sign:"away"}]},
  power:"wolfie-power",powerFilm:[],pictures:["wolfie-1"],
};
