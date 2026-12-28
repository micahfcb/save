import type { BossSigns } from "./types.ts";

export const keeper:BossSigns={
  actionIcon:b=>["dizzy","carried","flying","jailed"].includes(b.act)?undefined:"ball",
  hints:{
    "cup-bank":{line:"Kick off the board!",sign:"bank",hand:s=>s.ball.state==="ready"?"action":null,arrow:"marker",low:true,high:1,done:["bank"]},
    "cup-line":{line:"Line up the pass!",sign:"gate",hand:"stick",arrow:"marker",low:true,high:1.2,done:["line","pass"]},
    "cup-set":{line:"Stop on the line!",sign:"set",high:1.4,low:true,part:s=>s.boss?.x.settle??0,done:["pass"]},
    "cup-pass":{line:"Switch to pass!",sign:"pass",hand:"swap",high:2,done:["pass"]},
    "cup-shoot":{line:"Shoot!",hand:"action",high:1.25,done:["kick","goal"]},
    "cup-rebound":{line:"Get the rebound!",hand:"stick",low:true,arrow:"marker",high:1.3,done:["recover"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:b=>!b.x.armed,
  seek:b=>b.x.m0?{after:.15,hot:true}:null,
  tips:{punt:[{line:"Keep moving!",pic:"marker",sign:"away"},{line:"Pass through the gate!",pic:"marker",sign:"gate"}]},
  power:"keeper-power",powerFilm:[],pictures:["keeper-1"],
};
