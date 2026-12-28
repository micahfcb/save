import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"tenpin",world:"bowlingalley",surface:"spring",pitch:355,bright:3330,
  voice:{pitch:231,size:1.1,breath:.1,rough:.16},
  instruments:["trumpets","vibes"],key:7,bpm:126,meter:4,swing:.59,beat:"2.1..211",
  warnings:[],motion:["approach","roll"],open:["settle"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",ready:"tap",lift:"click",roll:"drift",bank:"impact",curve:"turn",split:"gleam",settle:"tap",
    pin:{effect:"tap",gap:.047,notes:[72,79]},mama:{effect:"feature",voice:"what"},
    clear:{effect:"change",voice:"tada"},miss:"fail",full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"ready"},{what:"lift",act:"approach"},{what:"roll"},{what:"bank"},{what:"pin"},{what:"curve"},{what:"split"},{what:"mama"},{what:"clear",act:"settle"},{what:"full"}]},
};
