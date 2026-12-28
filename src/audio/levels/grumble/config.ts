import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"grumble",world:"volcano",surface:"cloth",pitch:213,bright:1667,
  voice:{pitch:155,size:1.38,breath:.43,rough:.168},
  instruments:["horn","celesta"],key:2,bpm:98,swing:.56,beat:"1.25.4..",
  warnings:[],motion:["roll"],open:["plug"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{hop:"move",land:"land",squash:"click",sink:"drift",rescue:"turn",
    roll:"move",plug:{effect:"feature",notes:[74,81]},breathe:{voice:"uhoh",effect:"tap"},
    sneeze:{voice:"ohno",effect:"impact"},teach:"tap",end:"change",caught:"click"},
  waves:{hop:"move",caught:"click"},
  demo:{brief:"hop",sequence:[{what:"hop"},{what:"land"},{what:"squash"},{what:"sink"},
    {what:"breathe",act:"breathe"},{what:"sneeze",act:"sneeze"},{what:"rescue"},{what:"roll"},{what:"plug",act:"plug"}]},
};
