import type { ReactiveLevel } from "../reactive.ts";
export const config:ReactiveLevel={
  id:"frank",world:"grillpark",surface:"bakery",pitch:389,bright:2210,
  voice:{pitch:147,size:1.16,breath:.21,rough:.29},
  instruments:["kazoo","thimble"],key:5,bpm:108,swing:.59,beat:"1.23.4.2",
  warnings:[{name:"sneeze",marks:["m0"],ring:true,seconds:1.8,steps:3}],
  motion:["slide","return"],open:["squirt","fit"],
  power:{start:"move",land:"click",hit:"turn"},
  events:{
    land:"land",squirt:{effect:"move",notes:[65,72]},launch:{effect:"turn",voice:"tada"},
    misfit:{effect:"fail",voice:"what",notes:[70,66,65]},bump:{effect:"impact",voice:"uhoh"},
    "roll-onion":{effect:"drift",notes:[65,69,72]},fit:{effect:"feature",notes:[72,77,81],voice:"aha",hush:.24},
    warn:"tap",sneeze:"impact",full:"gleam",end:"change",caught:"click",
  },waves:{caught:"click"},
  demo:{brief:"wait",sequence:[{what:"land"},{what:"squirt"},{what:"launch"},{what:"misfit"},{what:"warn",act:"warn",warning:"sneeze"},
    {what:"sneeze"},{what:"squirt"},{what:"bump"},{what:"roll-onion"},{what:"launch"},{what:"fit"}]},
};
