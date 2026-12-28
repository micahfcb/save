/** Sir Straightline before the roll, on the move, and soaked by the fountain. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { powerPortrait } from "./slide.ts";
export const portraits:Portraits={
  faces:{
    1:{act:"think",t:.43,dur:1,from:[1.92,2.89,8.55],to:[0,2.08,.08],fov:19.8,x:{side:1}},
    2:{act:"slide",t:.38,dur:.78,stage:2,from:[-2.12,2.61,8.47],to:[-.02,2.07,.08],fov:19.7,x:{speed:.8,side:-1}},
    3:{act:"splash",t:.24,dur:.81,stage:3,from:[1.65,2.84,8.64],to:[.02,2.12,.08],fov:20.1,x:{wet:1,side:1}},
    dizzy:{act:"dizzy",t:.59,dur:9,from:[-1.69,2.62,8.47],to:[0,2.07,.07],fov:20.5,x:{wet:.69}},
  },
  hero:{mid:.55,high:1.23,turn:.51,t:.44},
  turned:{mid:.55,high:1.25,turn:-.47,t:.48},
  things:{"rook-power":{make:powerPortrait,from:[3.76,2.87,7.43],to:[.06,1.21,-.54],fov:24.5}},
};
