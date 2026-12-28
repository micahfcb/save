import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { oven } from "./oven.ts";

const ground = `
      vec2 paver=(p+vec2(.57,1.31))*.261;
      vec2 uv=abs(fract(paver)-.5);
      float joint=max(uv.x,uv.y);
      float fleck=noise2d(p*1.82);
      vec3 ceramic=mix(vec3(.012,.086,.104),vec3(.032,.165,.142),.48*hash2d(floor(paver))+.41*fleck);
      vec3 c=mix(ceramic,vec3(.159,.166,.15),smoothstep(.481,.5,joint));
      float grain=hash2d(floor(p*20.));
      c*=.92+.16*grain;
      float band=abs(r-20.31);
      float badge=length(p-vec2(0.,1.));
      c=mix(c,vec3(.901,.702,.42),.72*(1.-smoothstep(.03,.085,abs(badge-6.17))));
      c=mix(c,vec3(.96,.641,.245),.71*step(.3,sin(atan(p.x,p.y-1.)*36.))*(1.-smoothstep(.08,.15,abs(badge-6.54))));
      c=mix(c,mix(vec3(.82,.224,.147),vec3(.989,.868,.59),mod(floor(atan(p.x,p.y)*31.831),2.)),1.-smoothstep(.74,.81,band));
      c=mix(c,vec3(.99,.74,.237),1.-smoothstep(.039,.093,abs(band-.83)));
`;
const horizon = `
      vec2 block=vec2(uv.x*11.141,uv.y*19.);
      block.x+=.5*mod(floor(block.y),2.);
      vec2 edge=abs(fract(block)-.5);
      float mortar=max(smoothstep(.46,.49,edge.x),smoothstep(.42,.47,edge.y));
      vec3 brick=mix(vec3(.39,.134,.065),vec3(.42,.198,.097),hash2d(floor(block)));
      vec3 c=mix(brick,vec3(.597,.373,.26),mortar);
      float window=length(vec2((fract(uv.x*1.90986)-.5)*.524,max(uv.y+.084,0.)));
      c=mix(c,vec3(.184,.127,.146),1.-smoothstep(.162,.166,window));
      c=mix(c,mix(vec3(1.,.743,.377),vec3(.239,.651,.812),smoothstep(-.101,.083,uv.y)),1.-smoothstep(.14,.145,window));
      float pane=abs((fract(uv.x*1.90986)-.5)*.524);
      c=mix(c,vec3(.232,.116,.086),(1.-smoothstep(.004,.008,min(abs(uv.y+.032),pane)))*(1.-smoothstep(.137,.151,window)));
      float valance=fract(uv.x*19.0986);
      // A printed sunburst through the arched shop windows.
      vec2 printUV=vec2((fract(uv.x*1.90986)-.5)*.524,uv.y+.096);
      float rays=step(.12,sin(17.*atan(printUV.y,printUV.x)));
      c=mix(c,vec3(1.,.681,.168),.42*rays*(1.-smoothstep(.135,.142,window)));
      float hem=.175-.026*sqrt(max(0.,1.-4.*(valance-.5)*(valance-.5)));
      c=mix(c,vec3(.037,.136,.114),smoothstep(hem-.017,hem-.015,uv.y));
      c=mix(c,vec3(.984,.655,.163),smoothstep(hem-.01,hem-.008,uv.y));
      c=mix(c,mix(vec3(.83,.137,.082),vec3(.97,.84,.57),mod(floor(uv.x*19.0986),2.)),smoothstep(hem-.002,hem+.002,uv.y));
`;
export const createWorld=arena({
  name:"Pizza Kitchen",landscape:()=>panorama("Pizza Kitchen",ground,horizon),furniture:oven,glow:0.198,
  light(){
    look.uKey.value.set(0.35,0.78,-0.51).normalize();look.uKeyColor.value.setRGB(1.284,1.188,0.866);
    look.uFillUp.value.setRGB(0.63,0.73,0.78);look.uFillDown.value.setRGB(0.32,0.41,0.357);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(1.35,1.11,0.76);
    look.uHazeColor.value.setRGB(0.47,0.322,0.196);look.uHazeKey.value.setRGB(1,0.746,0.422);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#ffb755");look.uSkyHigh.value.set("#a7cbd4");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
