import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"grabby",world:"plushmountain",surface:"spring",pitch:424,bright:2390,
  voice:{pitch:221,size:.94,breath:.27,rough:.17},
  instruments:["harmonica","prism"],key:3,bpm:114,swing:.5,beat:"1..43.25",
  warnings:[{name:"drop",marks:["m0"],ring:true,seconds:1.6,steps:3}],
  motion:["track","lift","strain"],open:["snap","grip"],
  power:{start:"turn",land:"land",hit:"click"},
  events:{
    land:"land",lock:{effect:"click",hush:.19},drop:"move",grip:{effect:"click",notes:[75]},
    miss:{effect:"tap",voice:"what"},lift:"drift",toss:{effect:"turn",notes:[67,70,75]},
    strain:{effect:"move",notes:[66,65,63],voice:"uhoh"},
    snap:{effect:"feature",hush:.38,notes:[63,70,75,79],voice:"ohno"},
    reset:"change",full:"gleam",teach:"tap",end:"change",caught:"click",
  },waves:{caught:"click"},
  demo:{brief:"track",sequence:[{what:"land"},{what:"lock",act:"aim",warning:"drop"},{what:"drop"},
    {what:"miss"},{what:"reset"},{what:"lock"},{what:"drop"},{what:"grip"},{what:"lift"},{what:"toss"},
    {what:"lock"},{what:"drop"},{what:"grip"},{what:"strain"},{what:"snap"}]},
};
