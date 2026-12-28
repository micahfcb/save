import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"bolt",world:"toolbox",surface:"glass",pitch:426,bright:4260,
  voice:{pitch:152,size:1.19,breath:.08,rough:.29},
  instruments:["harmonica","bowlchime"],key:2,bpm:114,meter:4,swing:.55,beat:"2.1.21.1",
  warnings:[],motion:["turn","rise"],open:["pop"],
  power:{start:"turn",land:"click",hit:"impact"},
  events:{grip:"click",turn:{effect:"turn",notes:b=>[58+2*(b?.x.rounds??0)]},slip:"fail",
    oil:"move",pour:"drift",lube:"gleam",washer:"tap",seat:"land",rise:"drift",reverse:"change",
    pop:{effect:"feature",voice:"what"},full:"change",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"grip",sequence:[{what:"grip"},{what:"turn"},{what:"oil"},{what:"pour"},{what:"lube"},{what:"washer"},{what:"seat"},{what:"rise"},{what:"pop",act:"pop"}]},
};
