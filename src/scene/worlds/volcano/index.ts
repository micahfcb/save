import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { basalt } from "./basalt.ts";

const ground = `
      // Silk ripples, knotted seams and a dark basalt hem.
      vec2 cloth=p*vec2(.665,.79);
      float noiseA=noise2d(cloth*.374);
      float noiseB=noise2d(cloth*.74);
      float fold=sin(cloth.x+sin(cloth.y*.54)+3.8*noiseA);
      vec3 c=mix(vec3(.414,.049,.059),vec3(.829,.142,.034),.3+.315*fold+.31*noiseB);
      c+=vec3(.156,.113,.018)*smoothstep(.61,.986,fold);
      // Diamond quilting and a broken bias seam at either bank.
      vec2 bias=vec2(p.x+p.y,p.x-p.y)*.28;
      vec2 thread=abs(fract(bias)-.5);
      float bound=min(thread.x,thread.y);
      c*=.816+.201*smoothstep(.002,.108,bound);
      c+=.193*step(bound,.009)*step(.34,fract(9.*(thread.x+thread.y)));
      float ash=smoothstep(20.14,20.42,r+noiseB);
      c=mix(c,vec3(.077,.084,.149)*(.62+.69*noiseA),ash);
      float stitch=sin(atan(p.y,p.x)*91.);
      c+=vec3(.713,.39,.104)*(1.-smoothstep(.027,.089,abs(r-20.406)))*smoothstep(.07,.21,stitch);
`;
const horizon = `
      // A patchwork sunset. The embroidered sun sits just above the silk ridges.
      float az=uv.x,h=uv.y;
      float grain=noise2d(uv*vec2(160.,107.))-.5;
      vec3 c=mix(vec3(.98,.382,.104),vec3(.115,.042,.192),smoothstep(-.125,.44,h));
      vec2 sun=vec2(az+.34,h-.173);
      float r=length(sun);
      c+=vec3(.46,.193,.014)*exp(-r*6.);
      c=mix(c,vec3(1.,.764,.245),1.-smoothstep(.097,.102,r));
      float t=atan(sun.y,sun.x+.0001);
      float thread=1.-smoothstep(.002,.004,abs(r-.087));
      c=mix(c,vec3(.813,.26,.029),thread*smoothstep(-.45,.1,cos(t*27.)));
      // Scalloped indigo panels are finished in running stitch.
      float edge=.28+.055*sin(az*6.+1.)+.021*cos(az*17.);
      float cloth=smoothstep(edge-.004,edge,h);
      c=mix(c,vec3(.137,.055,.221)+.017*sin(az*44.),cloth);
      c+=vec3(.47,.19,.04)*(1.-smoothstep(.002,.005,abs(h-edge-.016)))*smoothstep(-.2,.45,sin(az*107.));
      c+=.046*grain;
      for(int i=0;i<2;i++){
        float k=float(i);
        float x=uv.x*(1.59155+k*.795775)+k*.437;
        float flank=abs(fract(x)-.5);
        float ridge=clamp(.5-flank,0.,.417);
        float y=-.206-.06*k+ridge*(.669-.105*k)+.019*noise2d(uv*31.);
        vec3 rock=mix(vec3(.24,.101,.193),vec3(.084,.064,.137),k);
        rock+=.041*step(.5,fract(x));
        c=mix(c,rock,1.-smoothstep(y-.001,y+.006,uv.y));
        float seam=1.-smoothstep(.001,.004,abs(uv.y-y+.013));
        c+=vec3(.51,.193,.091)*seam*smoothstep(-.21,.21,sin(uv.x*143.));
        c+=vec3(1.,.263,.011)*exp(-40.*abs(uv.y-y))*smoothstep(.354,.413,ridge);
      }
`;
export const createWorld=arena({
  name:"Hot Lava Hill",landscape:()=>panorama("Hot Lava Hill",ground,horizon),furniture:basalt,glow:0.235,
  light(){
    look.uKey.value.set(0.37,0.71,-0.64).normalize();look.uKeyColor.value.setRGB(1.34,1.18,1.017);
    look.uFillUp.value.setRGB(0.57,0.57,0.834);look.uFillDown.value.setRGB(0.58,0.21,0.13);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(1.55,0.926,0.46);
    look.uHazeColor.value.setRGB(0.514,0.203,0.225);look.uHazeKey.value.setRGB(0.869,0.548,0.313);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#ee7230");look.uSkyHigh.value.set("#542c66");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
