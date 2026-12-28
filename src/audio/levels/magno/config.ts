import type { ReactiveLevel } from "../reactive.ts";
export const config: ReactiveLevel = {
  id:"magno",world:"magnetlab",surface:"spring",pitch:313,bright:3173,
  voice:{pitch:146,size:1.16,breath:.15,rough:.28},
  instruments:["nebulahorn","thimble"],key:3,bpm:115,meter:4,swing:.53,beat:"3..12.41",
  warnings:[],motion:["steer"],open:["snap"],
  power:{start:"move",land:"drift",hit:"impact"},
  events:{land:"land",stuck:{effect:"impact",hush:.65},pol:"click",push:"move",pull:"drift",reverse:"turn",
    snap:{effect:"feature",notes:[63,70]},spit:"gleam",teach:"tap",end:"change"},
  waves:{pol:"click",push:"move",pull:"drift",caught:"gleam"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"pol"},{what:"push"},{what:"stuck"},{what:"reverse"},{what:"pull"},{what:"snap",act:"snap"},{what:"spit"}]},
};
