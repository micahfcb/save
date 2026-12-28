import type { ReactiveLevel } from "../reactive.ts";
const ice:ReactiveLevel["waves"]={land:"land",slide:"drift",chill:"impact",caught:"click"};
export const config:ReactiveLevel={
  id:"scoop",world:"sundae",surface:"glass",pitch:464,bright:2850,
  voice:{pitch:161,size:1.24,breath:.22,rough:.16},
  instruments:["reedpipe","tumbler"],meter:3,key:2,bpm:111,swing:.59,beat:"6.32.3",
  warnings:[{name:"freeze",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  open:["melt"],motion:["drip","settle"],
  power:{start:"move",land:"land",hit:"drift"},
  events:{...ice,mirror:"turn",glint:{effect:"gleam",notes:b=>[60,64,67,72].slice(0,1+(b?.stage??1))},
    melt:{effect:"feature",voice:"ohno",notes:[74,69,62]},drip:{effect:"tap",pitch:.83,gap:.22},settle:"land",
    "cloud-in":"drift",shadow:"click","cloud-out":"gleam",sneak:"move",flip:"turn",warn:"tap",full:{voice:"woozy"},teach:"click",end:"gleam"},
  waves:ice,
  demo:{brief:"land",sequence:[{what:"mirror"},{what:"glint"},{what:"cloud-in"},{what:"shadow"},
    {what:"cloud-out"},{what:"sneak"},{what:"flip"},{what:"warn",warning:"freeze"},{what:"chill"},
    {what:"mirror"},{what:"glint"},{what:"melt",act:"melt"},{what:"drip"},{what:"settle",act:"settle"}]},
};
