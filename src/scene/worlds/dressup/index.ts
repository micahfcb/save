import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { wardrobe } from "./wardrobe.ts";

const ground = `
      vec2 plank=vec2(p.x*.69,p.y*.097);
      plank.y+=.414*floor(plank.x);
      float knot=noise2d(p*vec2(1.86,.29));
      float grain=sin(plank.x*32.+5.16*knot+sin(p.y*.4));
      vec3 maple=mix(vec3(.43,.193,.083),vec3(.8,.454,.231),.26+.37*hash2d(floor(plank))+.23*knot+.033*grain);
      vec2 cut=abs(fract(plank)-.5);
      maple*=1.-.36*max(smoothstep(.477,.499,cut.x),smoothstep(.494,.5,cut.y));
      float band=abs(r-11.48);
      vec3 rug=mix(vec3(.09,.115,.262),vec3(.184,.193,.423),noise2d(p*.7));
      rug+=.14*(1.-smoothstep(.035,.106,abs(r-10.84)));
      vec3 c=mix(rug,maple,smoothstep(11.46,11.52,r));
      c=mix(c,vec3(.96,.64,.28),1.-smoothstep(.053,.115,band));
      // Hand-cut layers of tissue, a scalloped liner and a stitched edge.
      float angle=atan(p.y,p.x+.00001);
      float flute=cos(angle*36.);
      float edge=r+.24*flute;
      c=mix(c,vec3(.105,.03,.12),.65*(1.-smoothstep(.03,.21,abs(edge-10.3))));
      c=mix(c,vec3(.79,.19,.22),smoothstep(9.54,9.6,edge)*(1.-smoothstep(10.2,10.25,edge)));
      c=mix(c,vec3(1.,.64,.19),1.-smoothstep(.055,.12,abs(edge-10.04)));
      c=mix(c,vec3(.95,.62,.35),smoothstep(-.32,.06,cos(angle*92.))*(1.-smoothstep(.036,.096,abs(r-9.03))));
      c*=.90+.16*noise2d(p*vec2(4.,16.))+.08*step(.5,fract(angle*2.54648));
      float spot=length(vec2(p.x+.28*p.y,p.y*.87));
      c*=1.23-.39*smoothstep(5.,9.,spot);
`;
const horizon = `
      // A velvet cyclorama with parted scallops and warm footlights.
      float panel=uv.x*1.909859;
      float hem=.38-.116*cos(panel*6.283185);
      float fold=abs(fract(uv.x*15.+.07*uv.y)-.5)*2.;
      fold=.49*step(.48,fold)+.51*fold;
      vec3 c=mix(vec3(.083,.019,.067),vec3(.33,.036,.095),fold);
      c*=.51+.44*smoothstep(-.03,.29,uv.y);
      c=mix(c,vec3(.63,.067,.084)*(.63+.39*fold),smoothstep(hem-.006,hem,uv.y));
      c=mix(c,vec3(.97,.49,.11),1.-smoothstep(.004,.009,abs(hem-uv.y)));
      float bulb=length(vec2((fract(panel*7.)-.5)*.073,uv.y-.126));
      c+=vec3(.94,.52,.146)*(.67*exp(-bulb*26.)+1.1*(1.-smoothstep(.011,.016,bulb)));
`;
export const createWorld=arena({
  name:"Dress-Up Trunk",landscape:()=>panorama("Dress-Up Trunk",ground,horizon),furniture:wardrobe,glow:0.23,
  light(){
    look.uKey.value.set(0.5,0.82,-0.31).normalize();look.uKeyColor.value.setRGB(1.39,1.185,0.795);
    look.uFillUp.value.setRGB(0.47,0.47,0.72);look.uFillDown.value.setRGB(0.51,0.22,0.27);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(1.5,0.94,0.81);
    look.uHazeColor.value.setRGB(0.39,0.14,0.29);look.uHazeKey.value.setRGB(0.9,0.59,0.19);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#a74760");look.uSkyHigh.value.set("#562a45");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
