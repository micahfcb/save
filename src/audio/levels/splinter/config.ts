import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"splinter",world:"sawdust",surface:"bamboo",pitch:382,bright:2160,
  voice:{pitch:184,size:1.1,breath:.27,rough:.29},
  instruments:["harmonica","thimble"],key:4,bpm:104,swing:.59,beat:"1.54..2.",
  warnings:[{name:"clack",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  motion:["mount","lift","shift"],open:["straight","seat"],
  power:{start:"move",land:"land",hit:"impact"},
  events:{
    land:"land",mount:"tap",lift:{effect:"turn",notes:[62,66]},shift:"drift",
    stomp:{effect:"land",gap:.14},straight:{effect:"click",voice:"what",notes:[69]},
    seat:{effect:"feature",notes:[66,69,74],hush:.29,voice:"aha"},
    warn:"tap",clack:"impact",full:{voice:"woozy"},teach:"tap",end:"gleam",
  },
  waves:{caught:"click"},
  demo:{brief:"ready",sequence:[{what:"land"},{what:"mount"},{what:"lift"},{what:"stomp"},{what:"straight"},
    {what:"warn",act:"warn",warning:"clack"},{what:"clack"},{what:"shift"},{what:"lift"},{what:"stomp"},{what:"seat"}]},
};
