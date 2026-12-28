import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"wobble",world:"jellycastle",surface:"spring",pitch:416,bright:2290,
  voice:{pitch:171,size:1.14,breath:.3,rough:.25},
  instruments:["croon","vibes"],key:3,bpm:108,swing:.50,beat:"5..24..2",
  warnings:[{name:"splash",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  open:["launch","crown"],motion:["hop","launch"],
  power:{start:"tap",land:"move",hit:"impact"},
  events:{
    land:"land",hop:"drift",cue:{effect:"click",notes:[67]},bounce:{effect:"gleam",notes:[67,72]},
    low:"tap",echo:{effect:"change",notes:[79],gap:.4},launch:{effect:"move",notes:[72,76,79]},
    crown:{effect:"feature",voice:"ohno",hush:.4,notes:[79,84]},warn:"tap",splash:"impact",full:{voice:"woozy"},teach:"tap",end:"gleam",
  },
  waves:{spring:"move"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"hop"},{what:"cue"},{what:"low"},{what:"warn",act:"warn",warning:"splash"},
    {what:"splash"},{what:"hop"},{what:"cue"},{what:"bounce"},{what:"echo"},{what:"hop"},{what:"cue"},{what:"bounce"},
    {what:"hop"},{what:"cue"},{what:"bounce"},{what:"launch",act:"launch"},{what:"crown",act:"crown"}]},
};
