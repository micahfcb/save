import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"grain",world:"ricepaddy",surface:"bamboo",pitch:442,bright:3050,
  voice:{pitch:232,size:.93,breath:.15,rough:.17},
  instruments:["croon","bowlchime"],key:0,bpm:98,meter:4,swing:.53,beat:"2..1.11.",
  warnings:[],motion:["lead","fold"],open:["rolled"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{land:"land",grain:{effect:"click",notes:b=>[67+2*(b?.x.grains??0)]},center:{effect:"gleam",voice:"aha"},
    grip:"tap",fold:"turn",miss:{effect:"fail",voice:"uhoh"},tuck:"click",rolled:{effect:"feature",voice:"what"},full:"change",teach:"tap",end:"change"},
  waves:{caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"grain"},{what:"center"},{what:"grip"},{what:"fold"},{what:"miss"},{what:"tuck"},{what:"rolled",act:"rolled"},{what:"full"}]},
};
