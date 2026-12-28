import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"gloop",world:"slimelab",surface:"water",pitch:455,bright:3550,
  voice:{pitch:212,size:.94,breath:.17,rough:.17},
  instruments:["croon","prism"],key:3,bpm:108,meter:4,swing:.56,beat:"2.112.1.",
  warnings:[],motion:["pour","send"],open:["burst"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{take:"click",pour:"drift",drop:"tap",mix:"gleam",wrong:"fail",return:"move",warn:"change",spill:"impact",
    door:"turn",eye:{effect:"gleam",notes:b=>[64+2*(b?.x.rounds??0)]},burst:{effect:"feature",voice:"aha"},full:"change",end:"change"},
  waves:{take:"click",pour:"drift",drop:"tap",mix:"change",caught:"gleam"},
  demo:{brief:"take",sequence:[{what:"take"},{what:"pour"},{what:"drop"},{what:"mix"},{what:"door"},{what:"eye"},{what:"burst",act:"burst"}]},
};
