import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { theatre } from "./arch.ts";
import { wings } from "./wings.ts";

const ground = `
      float dy=fract(p.y*.664);
      float veneer=sin(p.y*19.+1.8*noise2d(p*vec2(.19,.99)));
      float board=hash2d(vec2(floor(p.y*.664),2.61));
      vec3 c=mix(vec3(.211,.071,.049),vec3(.537,.227,.102),.36+.081*veneer+.25*board);
      c*=.83+.17*smoothstep(.012,.046,min(dy,1.-dy));
      float pool=length(vec2(p.x,p.y*1.36));
      c=mix(c,vec3(.019,.033,.081)+.006*noise2d(p*1.36),1.-smoothstep(11.88,12.,pool));
      float hem=abs(pool-11.51);
      c=mix(c,vec3(.76,.39,.091),1.-smoothstep(.034,.091,abs(hem-.18)));
      float light=(1.-smoothstep(2.2,4.1,length(p-vec2(.0,-3.35))));
      float foot=(1.-smoothstep(4.,7.5,length(p-vec2(.0,6.1))));
      c*=.59+.31*foot+.21*light+.15*(1.-smoothstep(9.,18.,r));
      c+=vec3(.165,.088,.035)*light;
      float az=atan(p.y*1.36,p.x);
      float marks=length(vec2((fract(az*6.3662)-.5)*1.72,(pool-10.95)*.85));
      c+=vec3(.86,.44,.099)*(1.-smoothstep(.076,.154,marks));
      c+=vec3(.12,.05,.012)*(1.-smoothstep(.044,.095,abs(pool-10.56)));
`;
const horizon = `
      float wave=uv.x*11.;
      float pleat=.52+.37*cos(68.*uv.x+.33*sin(wave+uv.y))+.104*cos(133.*uv.x);
      float loop=.068-.062*cos(wave);
      float border=uv.y-loop;
      vec3 c=mix(vec3(.03,.012,.071),vec3(.156,.041,.139),pleat);
      vec2 speck=uv*vec2(31.831,32.);
      float twinkle=length((fract(speck)-.5)*vec2(1.,.93));
      c+=vec3(.97,.663,.22)*smoothstep(.87,.92,hash2d(floor(speck)))*(1.-smoothstep(.044,.161,twinkle));
      c=mix(c,vec3(.497,.043,.076)*(.34+.72*pleat),smoothstep(-.004,.002,border));
      c=mix(c,vec3(.87,.464,.126)*(.68+.33*pleat),1.-smoothstep(.003,.007,abs(border-.012)));
      float fringe=uv.y-loop+.019;
      c=mix(c,vec3(.79,.325,.101),(1.-smoothstep(.009,.021,abs(fringe)))*step(.31,fract(uv.x*94.)));
`;
export const createWorld=arena({
  name:"Puppet Stage",landscape:low=>theatre(low,ground,horizon),furniture:wings,glow:0.198,
  light(){
    look.uKey.value.set(0.11,0.98,-0.365).normalize();look.uKeyColor.value.setRGB(1.39,1.244,1.021);
    look.uFillUp.value.setRGB(0.618,0.546,0.724);look.uFillDown.value.setRGB(0.44,0.253,0.348);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(1.5,1.183,0.912);
    look.uHazeColor.value.setRGB(0.288,0.149,0.208);look.uHazeKey.value.setRGB(0.897,0.421,0.241);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#762f49");look.uSkyHigh.value.set("#3b1d59");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
