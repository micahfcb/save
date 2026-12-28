import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"pepperoni",world:"pizzakitchen",surface:"bakery",pitch:354,bright:2510,
  voice:{pitch:164,size:1.04,breath:.22,rough:.21},
  instruments:["reedpipe","celesta"],key:1,bpm:122,swing:.57,beat:"5.2..41.",
  warnings:[],motion:["turn"],open:["serve"],
  bossBed:b=>b.act==="cut"?{gain:.32+b.x.cut*.17,rate:.72+b.x.cut*.68}:0,
  power:{start:"turn",land:"click",hit:"impact"},
  events:{land:"land",align:{effect:"click",notes:[61,68]},cut:{effect:"turn",notes:[73]},
    slice:{effect:"feature",voice:"ohno",notes:[73,77,80]},olive:{effect:"impact",voice:"what"},
    teach:"move",end:"change",caught:"click"},
  waves:{olive:"move",caught:"click"},
  demo:{brief:"turn",sequence:[{what:"land"},{what:"align",act:"cut"},{what:"olive"},{what:"cut"},
    {what:"align",act:"cut"},{what:"cut"},{what:"slice",act:"serve"}]},
};
