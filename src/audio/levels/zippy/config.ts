import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"zippy",world:"zipperland",surface:"cloth",pitch:421,bright:2380,
  voice:{pitch:226,size:.94,breath:.36,rough:.33},
  instruments:["harmonica","thimble"],key:4,bpm:115,swing:.56,beat:"7.456.23",
  warnings:[{name:"nip",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  open:["shut","lock"],motion:["glide","reopen"],
  power:{start:"move",land:"click",hit:"impact"},
  events:{
    land:"land",latch:"click",glide:{effect:"turn",gap:.15},jam:{effect:"tap",voice:"what"},
    free:{effect:"change",notes:[69,76]},reopen:"drift",shut:{effect:"gleam",notes:[64,71]},lock:{effect:"feature",notes:[71,76,80],voice:"ohno",hush:.35},
    warn:"tap",nip:"impact",full:{voice:"woozy"},teach:"tap",end:"gleam",
  },
  waves:{caught:"click"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"latch"},{what:"glide"},{what:"glide"},{what:"jam"},
    {what:"warn",act:"warn",warning:"nip"},{what:"nip"},{what:"free"},{what:"glide"},{what:"reopen"},
    {what:"latch"},{what:"glide"},{what:"shut"},{what:"lock"}]},
};
