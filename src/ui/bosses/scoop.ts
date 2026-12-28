import type { BossSigns } from "./types.ts";

const turn=(line:string):BossSigns["hints"][string]=>({
  line,sign:"turn",arrow:"marker",high:2.25,
  hand:s=>(s.grabTarget??0)<=-2?"grab":"stick",done:["mirror"],
});
export const scoop:BossSigns={
  hints:{
    "mirror-turn":turn("Turn the mirror!"),
    "mirror-next":turn("Follow the beam!"),
    "mirror-cloud":{line:"Wait for sunlight!",sign:"cloud",high:2,done:["cloud-out"]},
    "mirror-ice":{line:"Lead them onto ice!",sign:"ice",low:true,arrow:"marker",high:.8,hand:"stick",done:["slide"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.12,hot:true}:null,
  tips:{chill:[{pic:"marker",line:"Dodge the frost!",sign:"away"},{pic:"marker",line:"Melt each scoop!",sign:"melt"}]},
  power:"scoop-power",powerFilm:[],pictures:["scoop-1"],
};
