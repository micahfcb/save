import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { prizes } from "./prizes.ts";

const ground = `
      vec2 q=vec2(p.x+p.y,p.y-p.x)*.125;
      float m=length(fract(q)-.5);
      float nap=noise2d(q*24.);
      vec3 c=mix(vec3(.18,.073,.32),vec3(.42,.209,.57),.58+.19*nap-.23*m);
      c+=.08*(1.-smoothstep(.04,.06,m));
      float lane=abs(r-20.);
      c=mix(c,vec3(.062,.21,.34),1.-smoothstep(.88,.94,lane));
      c=mix(c,vec3(.12,.82,.87),1.-smoothstep(.026,.114,abs(lane-.81)));
      float led=sin(atan(p.x,p.y)*64.);
      c+=vec3(1.,.18,.37)*(1.-smoothstep(.12,.36,lane))*smoothstep(.45,.74,led);
`;
const horizon = `
      float bay=uv.x*2.54648;
      float rib=abs(fract(bay+.5)-.5);
      vec3 c=mix(vec3(.153,.04,.31),vec3(.025,.086,.22),smoothstep(-.175,.19,uv.y));
      float pane=fract(bay+.43*uv.y);
      c+=vec3(.055,.11,.18)*smoothstep(.64,.67,pane)*(1.-smoothstep(.77,.8,pane));
      c=mix(c,vec3(.44,.11,.34),1.-smoothstep(.019,.025,rib));
      c=mix(c,vec3(.98,.52,.217),1.-smoothstep(.001,.006,abs(rib-.024)));
      float arch=-.031+.049*sin(rib*3.14159);
      c=mix(c,vec3(.074,.024,.11),1.-smoothstep(.016,.023,abs(uv.y-arch)));
      float rail=abs(uv.y+.108);
      c+=vec3(.16,.71,.72)*(exp(-rail*92.)+.41*(1.-smoothstep(.003,.005,rail)));
      float dotR=length(vec2((fract(bay*6.)-.5)*.066,uv.y-arch));
      vec3 lit=mix(vec3(1.,.39,.18),vec3(.2,.81,1.),mod(floor(bay*6.),2.));
      c+=lit*(exp(-dotR*64.)+1.-smoothstep(.009,.011,dotR));
`;
export const createWorld=arena({
  name:"Claw Machine",landscape:()=>panorama("Claw Machine",ground,horizon),furniture:prizes,glow:0.22,
  light(){
    look.uKey.value.set(-0.33,0.79,-0.52).normalize();look.uKeyColor.value.setRGB(1.27,1.08,0.92);
    look.uFillUp.value.setRGB(0.55,0.58,0.89);look.uFillDown.value.setRGB(0.49,0.26,0.51);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(0.4,1.51,1.76);
    look.uHazeColor.value.setRGB(0.31,0.142,0.41);look.uHazeKey.value.setRGB(0.9,0.23,0.42);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#b54497");look.uSkyHigh.value.set("#4c3192");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
