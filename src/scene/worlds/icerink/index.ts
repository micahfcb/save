import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { pines } from "./pines.ts";

const ground = `
      vec3 c=mix(vec3(.084,.244,.385),vec3(.194,.519,.72),noise2d(p*.174));
      float scraped=abs(sin(.28*p.y+.65)*11.+p.x);
      float sheen=sin(p.x*.4+p.y*.15+1.4*noise2d(p*.23));
      c+=vec3(.052,.089,.122)*smoothstep(.42,.89,sheen);
      c+=.064*(1.-smoothstep(.038,.159,scraped));
      float scar=abs(sin(p.x*2.4+sin(p.y*.18+1.7)*14.));
      c+=.041*(1.-smoothstep(.032,.15,scar))*smoothstep(.4,.74,noise2d(p*.48));
      // Inlaid cobalt marks trace the run-up to the wall. The polished
      // entrance stays open on either end of the second block.
      float runway=(1.-smoothstep(8.21,8.52,abs(p.x)))*(1.-smoothstep(1.22,1.28,abs(p.y)));
      c=mix(c,vec3(.027,.115,.31),.42*runway);
      float head=abs(fract((p.x+.28*abs(p.y))*0.55)-.5);
      c=mix(c,vec3(.782,.93,1.),.72*runway*step(.409,head)*step(abs(p.y),.64));
      float line=abs(r-19.453);
      c=mix(c,vec3(.98,.89,.713),1.-smoothstep(.07,.159,line));
      c=mix(c,vec3(.51,.678,.846),smoothstep(21.5,22.2,r+noise2d(p*.48)*.74));
`;
const horizon = `
      vec3 c=mix(vec3(.112,.229,.384),vec3(.014,.022,.113),smoothstep(-.14,.36,uv.y));
      float ribbon=uv.y-.044-.062*sin(uv.x*7.+sin(uv.x*3.));
      float curtain=(.49+.32*noise2d(vec2(uv.x*127.,uv.y*3.))+.19*sin(uv.x*43.));
      vec3 polar=mix(vec3(.026,.78,.465),vec3(.35,.12,.75),smoothstep(0.,.18,ribbon));
      c+=polar*curtain*smoothstep(-.019,.009,ribbon)*(1.-smoothstep(.009,.23,ribbon));
      vec2 star=uv*vec2(50.134,53.);
      c+=smoothstep(.942,.967,hash2d(floor(star)))*(1.-smoothstep(.012,.15,length(fract(star)-.5)));
      float peak=-.136+.122*noise2d(vec2(uv.x*8.,.13))+.043*noise2d(vec2(uv.x*27.,1.));
      float frost=1.-smoothstep(.017,.028,peak-uv.y+.021*noise2d(uv*67.));
      c=mix(c,mix(vec3(.072,.146,.293),vec3(.506,.768,.88),frost),1.-smoothstep(peak-.002,peak+.004,uv.y));
`;
export const createWorld=arena({
  name:"Ice Rink",landscape:()=>panorama("Ice Rink",ground,horizon),furniture:pines,glow:0.203,
  light(){
    look.uKey.value.set(-0.26,0.77,-0.37).normalize();look.uKeyColor.value.setRGB(1.142,1.146,1.295);
    look.uFillUp.value.setRGB(0.471,0.614,0.843);look.uFillDown.value.setRGB(0.305,0.524,0.633);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(0.493,1.63,1.54);
    look.uHazeColor.value.setRGB(0.223,0.394,0.593);look.uHazeKey.value.setRGB(0.62,0.88,0.93);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#72cddf");look.uSkyHigh.value.set("#354999");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
