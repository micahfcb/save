import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { wax } from "./wax.ts";

const ground = `
      // A quiet wax surface beneath the puzzle. Only the rim has permanent cells.
      vec2 grid=p*.388;
      vec2 rep=vec2(1.,1.73205);
      vec2 a=mod(grid,rep)-.5*rep,b=mod(grid+.5*rep,rep)-.5*rep;
      vec2 q=dot(a,a)<dot(b,b)?a:b;
      float edge=max(abs(q.x),dot(abs(q),vec2(.5,.866025)));
      float wax=noise2d(p*.35);
      vec3 c=mix(vec3(.42,.216,.073),vec3(.78,.445,.105),wax*.6);
      vec3 comb=mix(vec3(.29,.074,.028),vec3(.81,.317,.026),hash2d(floor((grid-q)*2.+.1)));
      comb=mix(comb,vec3(.66,.363,.092),smoothstep(.387,.481,edge));
      c=mix(c,comb,.63*smoothstep(13.,16.,r));
      c+=.12*(1.-smoothstep(.036,.21,abs(r-20.86)));
`;
const horizon = `
      vec3 c=mix(vec3(.973,.528,.121),vec3(.447,.124,.036),smoothstep(-.17,.35,uv.y));
      vec2 h=uv*vec2(8.91267,8.5);
      vec2 repeatCell=vec2(1.,1.73205);
      vec2 a=mod(h,repeatCell)-.5*repeatCell;
      vec2 b=mod(h+.5*repeatCell,repeatCell)-.5*repeatCell;
      vec2 q=dot(a,a)<dot(b,b)?a:b;
      float edge=max(abs(q.x),dot(abs(q),vec2(.5,.866025)));
      float seed=hash2d(floor((h-q)*2.+.1));
      c*=.55+.37*seed;
      c=mix(c,vec3(.98,.684,.196),smoothstep(.43,.48,edge));
      c+=vec3(.95,.836,.27)*smoothstep(.81,.93,seed)*(1.-smoothstep(.36,.49,edge));
      c+=vec3(.54,.35,.124)*exp(-9.*abs(uv.y-.105));
`;
export const createWorld=arena({
  name:"Honey Hive",landscape:()=>panorama("Honey Hive",ground,horizon),furniture:wax,glow:0.21,
  light(){
    look.uKey.value.set(-0.5,0.86,-0.33).normalize();look.uKeyColor.value.setRGB(1.31,1.11,0.81);
    look.uFillUp.value.setRGB(0.61,0.62,0.79);look.uFillDown.value.setRGB(0.56,0.32,0.272);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(1.22,1,0.84);
    look.uHazeColor.value.setRGB(0.68,0.4,0.135);look.uHazeKey.value.setRGB(0.95,0.724,0.32);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#ffd474");look.uSkyHigh.value.set("#a25219");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
