import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"windy",world:"minigolf",surface:"cloth",pitch:367,bright:3190,
  voice:{pitch:181,size:1.11,breath:.23,rough:.08},
  instruments:["reedpipe","vibes"],key:2,bpm:99,meter:4,swing:.58,beat:"21..1.11",
  warnings:[],motion:["roll","roof"],open:["score"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",putt:"click",sail:"turn",lift:"move",bridge:"tap",roof:{effect:"change",voice:"what"},
    door:"click",goal:{effect:"feature",voice:"tada"},miss:"fail",return:"drift",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"putt"},{what:"sail",act:"roll"},{what:"lift"},{what:"bridge"},{what:"miss"},{what:"return"},{what:"roof",act:"roof"},{what:"door"},{what:"goal"},{what:"full"}]},
};
