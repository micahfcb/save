/** Strawberry soda colours and a chrome-edged linoleum dance floor. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { booths } from "./booths.ts";

const floor=`
  vec2 q=vec2(p.x+p.y,p.y-p.x)*.32;
  vec2 tile=floor(q);
  float square=mod(tile.x+tile.y,2.);
  vec2 d=abs(fract(q)-.5);
  float edge=smoothstep(.482,.498,max(d.x,d.y));
  float rug=length(vec2(p.x*.94,p.y*1.18));
  float gloss=pow(max(0.,cos(p.x*.78+.13*p.y)),28.);
  vec3 c=mix(vec3(.027,.039,.097),vec3(.438,.577,.45),square);
  c=mix(c,vec3(.069,.17,.183)+square*.034,1.-smoothstep(11.3,11.51,rug));
  c*=1.-.22*edge;
  c+=vec3(.68,.103,.132)*(1.-smoothstep(.17,.23,abs(rug-11.5)));
  c+=vec3(.92,.87,.56)*(1.-smoothstep(.04,.075,abs(rug-11.1)));
  c+=gloss*vec3(.028,.018,.047);
  c*=.97-.57*smoothstep(14.,26.,r);
`;
const skyline=`
  vec3 c=mix(vec3(.75,.185,.233),vec3(.03,.091,.185),smoothstep(-.23,.39,uv.y));
  vec2 strip=vec2(uv.x*8.91268,uv.y);
  float x=floor(strip.x),h=hash2d(vec2(x,.213))*.246;
  float lamp=hash2d(floor(strip*vec2(4.,38.)));
  vec2 hole=abs(fract(strip*vec2(4.,38.))-.5);
  float lit=step(.61,lamp)*step(max(hole.x,hole.y),.249);
  c=mix(c,vec3(.045,.029,.103)+lit*vec3(.8,.423,.15),1.-smoothstep(h-.11,h-.106,uv.y));
  float pane=abs(fract(strip.x*.5)-.5);
  c=mix(c,vec3(.042,.026,.084),smoothstep(.464,.484,pane));
  float beam=abs(uv.y-.211);
  c=mix(c,vec3(.291,.023,.036),1.-smoothstep(.036,.039,beam));
  c+=vec3(.83,.41,.19)*(1.-smoothstep(.002,.009,abs(beam-.021)));
  c+=vec3(.24,.082,.07)*exp(-beam*19.);
`;
export const createWorld=arena({
  name:"Shake Bar",landscape:()=>panorama("Shake Bar",floor,skyline),furniture:booths,glow:.26,
  light(){
    look.uKey.value.set(.21,.91,-.36).normalize(); look.uKeyColor.value.setRGB(1.31,1.04,.874);
    look.uFillUp.value.setRGB(.452,.712,.782);look.uFillDown.value.setRGB(.466,.238,.33);
    look.uFront.value.setRGB(.48,.411,.421);look.uRimColor.value.setRGB(1.68,.58,.77);
    look.uHazeColor.value.setRGB(.221,.137,.211);look.uHazeKey.value.setRGB(.947,.382,.247);
    look.uHaze.value.set(.016,21,.47);look.uSkyLow.value.set("#ff999c");look.uSkyHigh.value.set("#272451");
    look.uShadeTint.value.setRGB(.79,.78,1.06);look.uLightTint.value.setRGB(.99,1,1.04);
    look.uGrade.value.set(1.08,1.07,.24,1);look.uShadeInk.value.set(.137,.06,.19,0);
  },
});
