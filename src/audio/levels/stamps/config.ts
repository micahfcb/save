import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"stamps",world:"postoffice",surface:"bamboo",pitch:516,bright:3860,
  voice:{pitch:189,size:1.03,breath:.12,rough:.18},
  instruments:["reedpipe","celesta"],key:1,bpm:112,meter:4,swing:.51,beat:"2.121..1",
  warnings:[],motion:["turn","route"],open:["unpack"],
  power:{start:"move",land:"tap",hit:"impact"},
  events:{delivery:"move",pick:"click",route:"drift",wrong:"fail",return:"move",deliver:{effect:"gleam",notes:b=>[63+2*(b?.x.rounds??0)]},
    turn:"turn",heavy:"impact",box:"land",unpack:{effect:"feature",voice:"what"},full:"change",end:"change"},
  waves:{mail:"tap",caught:"gleam"},
  demo:{brief:"pick",sequence:[{what:"pick"},{what:"route"},{what:"deliver"},{what:"turn"},{what:"heavy"},{what:"box"},{what:"unpack",act:"unpack"}]},
};
