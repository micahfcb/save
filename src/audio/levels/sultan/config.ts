import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"sultan",world:"sandbeach",surface:"water",pitch:516,bright:3720,
  voice:{pitch:179,size:1.1,breath:.19,rough:.17},
  instruments:["reedpipe","vibes"],key:5,bpm:104,meter:4,swing:.57,beat:"2.11.21.",
  warnings:[],motion:["dig","wave"],open:["wash"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{bucket:"click",fill:"drift",print:"land",spade:"click",cut:"tap",crab:"turn",warn:{effect:"change",voice:"uhoh"},wave:"move",
    swept:"fail",wash:{effect:"feature",voice:"aha"},return:"drift",full:"change",end:"change"},
  waves:{fill:"drift",print:"land",wave:"move",caught:"gleam"},
  demo:{brief:"bucket",sequence:[{what:"bucket"},{what:"fill"},{what:"print"},{what:"spade"},{what:"cut"},{what:"warn",act:"warn"},{what:"wave",act:"wave"},{what:"wash",act:"wash"}]},
};
