/** The Sunday newspaper. A lamplit mystery printed with two inks on faded paper. */
import {look} from "../../kit.ts";
import {arena} from "../arena.ts";
import {panorama} from "../panorama.ts";
import {newsstands} from "./street.ts";

const print=`
 float edge=smoothstep(10.,15.,r);
 vec2 line=vec2(p.x+.41*floor(p.y),p.y);
 vec2 flag=abs(fract(line*vec2(.55,1.))-.5);
 float cut=smoothstep(.461,.496,max(flag.x,flag.y));
 float grain=hash2d(floor(p*97.));
 float shade=.84+.077*grain+.042*noise2d(p*4.);
 vec3 c=mix(vec3(.42,.316,.207),vec3(.119,.162,.155),edge)*shade;
 c*=1.-(.11+.41*edge)*cut;
 vec2 cell=p*vec2(.109,.113);
 vec2 strip=abs(fract(cell)-.5);
 float fold=smoothstep(.487,.5,max(strip.x,strip.y));
 c+=vec3(.045,.038,.031)*fold;
 float mark=abs(r-11.42);
 c=mix(c,vec3(.056,.041,.04),1.-smoothstep(.035,.097,abs(mark-.17)));
 float a=atan(p.y,p.x);
 c*=1.-.35*step(.5,fract(a*19.1))*step(mark,.132);
 c+=vec3(.28,.161,.018)*(1.-smoothstep(0.,3.62,length(vec2(abs(p.x)-12.7,abs(p.y)-6.1))));
`;
const sky=`
 vec3 paper=vec3(.569,.483,.354),ink=vec3(.019,.046,.061);
 vec3 c=mix(paper,ink,smoothstep(-.21,.31,uv.y));
 vec2 moon=(uv-vec2(.713,.169))*vec2(.984,1.);
 c=mix(c,vec3(.989,.742,.317),1.-smoothstep(.068,.07,length(moon)));
 for(int i=0;i<2;i++){
   float d=float(i);
   vec2 q=vec2(uv.x*(7.003+d*3.8197),uv.y);
   float col=floor(q.x),xx=abs(fract(q.x)-.5);
   float h=hash2d(vec2(col,4.14+d))*.207-.049-.115*d;
   float top=h-xx*.083;
   float chimney=step(.32,xx)*step(xx,.394)*.077;
   vec3 wall=mix(vec3(.07,.122,.131),ink,d);
   vec2 pane=vec2(q.x*4.,q.y*25.);
   float lit=step(.742,hash2d(floor(pane)))*step(q.y,h-.063);
   vec2 v=abs(fract(pane)-.5);
   wall+=vec3(.725,.391,.079)*step(v.x,.236)*step(v.y,.29)*lit;
   c=mix(c,wall,1.-smoothstep(top+chimney,top+chimney+.002,q.y));
 }
 float halfTone=length(fract(uv*171.)-.5);
 c*=.72+.28*smoothstep(.124,.23,halfTone);
`;
export const createWorld=arena({
 name:"Clue Town",landscape:()=>panorama("Clue Town",print,sky),furniture:newsstands,glow:.15,
 light(){
   look.uKey.value.set(-.55,.81,.11).normalize();look.uKeyColor.value.setRGB(1.19,.982,.663);
   look.uFillUp.value.setRGB(.425,.535,.58);look.uFillDown.value.setRGB(.32,.255,.144);
   look.uFront.value.setRGB(.36,.33,.234);look.uRimColor.value.setRGB(1.37,1.04,.57);
   look.uHazeColor.value.setRGB(.088,.151,.174);look.uHazeKey.value.setRGB(.644,.496,.164);
   look.uHaze.value.set(.013,23,.54);look.uSkyLow.value.set("#8c9a88");look.uSkyHigh.value.set("#112b38");
   look.uShadeTint.value.setRGB(.62,.78,.89);look.uLightTint.value.setRGB(1.06,1,.86);
   look.uGrade.value.set(.844,1.13,.21,1);look.uShadeInk.value.set(.039,.084,.106,.16);
 },
});
