import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { reeds } from "./reeds.ts";

const ground = `
      float wash=noise2d(p*vec2(.29,.47));
      float fibre=noise2d(p*vec2(2.,7.));
      float bank=r+.85*wash+.178*fibre;
      vec3 c=mix(vec3(.024,.179,.257),vec3(.117,.408,.449),.29+.58*wash+.115*fibre);
      float broken=noise2d(p*vec2(.77,1.33));
      float fleck=abs(sin(p.y*8.+5.*wash+.26*fibre));
      c+=vec3(.22,.33,.28)*smoothstep(.59,.82,broken)*(1.-smoothstep(.09,.31,fleck));
      float ripple=abs(sin(bank*4.));
      c+=.147*smoothstep(16.,20.,bank)*(1.-smoothstep(.13,.28,ripple));
      c=mix(c,vec3(.94,.823,.583),smoothstep(20.77,20.91,bank));
      c=mix(c,vec3(.527,.643,.273)*(.84+.27*wash),smoothstep(21.08,21.29,bank));
`;
const horizon = `
      // Ink washes in three layers, with dry paper showing through the edges.
      float paper=noise2d(uv*vec2(113.,293.));
      vec3 c=mix(vec3(.99,.893,.675),vec3(.319,.711,.886),smoothstep(.036,.57,uv.y));
      float haze=noise2d(uv*vec2(2.29,12.));
      c=mix(c,vec3(.97,.94,.795),.64*smoothstep(.38,.7,haze));
      float sun=length(uv-vec2(-.53,.295));
      c=mix(c,vec3(1.,.563,.33),1.-smoothstep(.113,.121,sun+.011*paper));
      for(int i=0;i<3;i++){
        float k=float(i);
        float h=.017+(.34-.082*k)*noise2d(vec2(uv.x*(2.+k),k*6.2));
        h+=.008*paper+.017*noise2d(uv*23.);
        c=mix(c,vec3(.39-.116*k,.652-.113*k,.65-.152*k),1.-smoothstep(h-.014,h+.001,uv.y));
      }
      float reed=fract(uv.x*35.65);
      float stalk=.028+.12*hash2d(vec2(floor(uv.x*35.65),.35));
      float hazeReed=(1.-smoothstep(.005,.11,abs(reed-.5)))*(1.-smoothstep(stalk-.01,stalk,uv.y));
      c=mix(c,vec3(.113,.293,.228),.49*hazeReed);
      c*=.93+.12*paper;
`;
export const createWorld=arena({
  name:"Fishing Pond",landscape:()=>panorama("Fishing Pond",ground,horizon),furniture:reeds,glow:0.16,
  light(){
    look.uKey.value.set(-0.71,0.84,0.31).normalize();look.uKeyColor.value.setRGB(1.25,1.145,0.921);
    look.uFillUp.value.setRGB(0.65,0.747,0.792);look.uFillDown.value.setRGB(0.38,0.59,0.57);
    look.uFront.value.setRGB(.56,.46,.5);look.uRimColor.value.setRGB(1.35,1.29,0.92);
    look.uHazeColor.value.setRGB(0.62,0.75,0.72);look.uHazeKey.value.setRGB(0.92,0.81,0.53);
    look.uHaze.value.set(.014,23,.52);look.uSkyLow.value.set("#ffe7be");look.uSkyHigh.value.set("#77d4dd");
    look.uShadeTint.value.setRGB(.86,.87,1.14);look.uLightTint.value.setRGB(.98,1,1.06);
    look.uGrade.value.set(1.08,1.04,.22,1);look.uShadeInk.value.set(.12,.04,.13,0);
  },
});
