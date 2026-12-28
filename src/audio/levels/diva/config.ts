import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"diva",world:"choirhill",surface:"cloth",pitch:465,bright:3230,
  voice:{pitch:266,size:.97,breath:.14,rough:.13},
  instruments:["croon","celesta"],key:2,bpm:102,meter:4,swing:.53,beat:"2..1.11.",
  warnings:[],motion:["conduct","flare"],open:["surrender"],
  power:{start:"drift",land:"gleam",hit:"turn"},
  events:{listen:{effect:"tap",gap:1},surrender:{effect:"change",voice:"what"},land:"land",peek:"tap",join:{effect:"gleam",notes:[72]},perch:{effect:"click",notes:b=>[64+(b?.x.perched??0)]},
    warn:"turn",spook:{effect:"fail",voice:"uhoh"},beat:"tap",sing:{effect:"feature",voice:"aha"},curtain:"change",full:"change",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"listen",sequence:[{what:"land"},{what:"peek"},{what:"join"},{what:"perch"},{what:"warn"},{what:"spook"},{what:"beat",act:"conduct"},{what:"sing",act:"sing"},{what:"curtain"}]},
};
