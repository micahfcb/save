/** Black scratchboard, etched foliage and a quiet clearing for the moving lamps. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { zooPlants } from "./plants.ts";

const scratchboard= /* glsl */ `
  float px=max(.016,length(fwidth(p))*.34);
  float grain=noise2d(p*vec2(12.7,14.9));
  float sheet=noise2d(p*.19)*.65+.35*noise2d(p*.61);
  float pencil=1. - smoothstep(.021,.096,px);
  vec3 c=mix(vec3(.026,.029,.061),vec3(.050,.050,.094),sheet*.76+.1);
  c*=.946+.13*grain*pencil;
  float lamp=exp(-pow((p.x+10.1)/13.1,2.)-pow((p.y-9.7)/15.3,2.));
  c+=vec3(.066,.038,.017)*lamp*.54;

  // Scratched leaves stay out beyond the lamps and their unmarked pinning panel.
  float edge=smoothstep(12.9,18.7,r);
  vec2 turn=vec2(p.x*.874+p.y*.486,p.y*.874-p.x*.486);
  float rough=noise2d(turn*.48+.061);
  vec3 paper=mix(vec3(.043,.072,.088),vec3(.060,.073,.119),rough);
  c=mix(c,paper,edge*.71);
  float etch=(1. - smoothstep(.026,.108+px*.32,abs(fract((turn.x*.804+turn.y*.811)*1.17)-.50)));
  float fleck=(1. - smoothstep(.045,.136,abs(fract(turn.y*1.21+rough*.56)-.50)));
  float hatch=etch*fleck*smoothstep(.50,.79,rough);
  c+=vec3(.035,.079,.079)*hatch*edge*.52;
  vec2 q=turn*vec2(.46,.66),blade=fract(q+.5)-.5;
  float twist=(hash2d(floor(q+.5))-.5)*.25;
  float leaf=abs(abs(blade.x)-(.276-abs(blade.y)*.46)+.021*sin(blade.y*8.4+twist));
  float border=(1. - smoothstep(.013,.045+px*.12,leaf))*(1. - smoothstep(.29,.40,abs(blade.y)));
  c=mix(c,vec3(.072,.117,.129),border*edge*.56*smoothstep(.41,.65,rough));
  float thread=1. - smoothstep(.018,.080+px*.27,abs(r-21.58));
  float speck=smoothstep(.43,.65,noise2d(p*1.4));
  c=mix(c,vec3(.143,.113,.115),thread*(.38+.32*speck));
  float beyond=smoothstep(22.30,22.87,r);
  c=mix(c,vec3(.026,.037,.059)+vec3(.025,.045,.048)*sheet,beyond);
`;

const cutTrees= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.110,.082,.159),vec3(.026,.043,.082),smoothstep(.036,.84,h));
  float warm=exp(-pow(sin((a+.79)*.5)*5.25,2.)-pow((h-.253)*5.0,2.));
  float cool=exp(-pow(sin((a-.911)*.5)*5.9,2.)-pow((h-.305)*4.7,2.));
  c+=vec3(.166,.070,.064)*warm+vec3(.049,.100,.112)*cool;

  float canopy=.241+.050*cos(a*5.6-.16)+.056*sin(a*8.8+.43)+.018*sin(a*21.1);
  float near=.108+.042*cos(a*5.1+.79)+.041*sin(a*9.9-.43)+.018*cos(a*16.7);
  float grain=noise2d(vec2(a*41.9,h*115.));
  canopy+=.026*(grain-.5);
  near+=.018*(grain-.5);
  vec3 far=mix(vec3(.042,.080,.104),vec3(.085,.118,.145),grain*.55+.22*cool);
  vec3 leaves=mix(vec3(.030,.050,.088),vec3(.060,.088,.116),grain*.69);
  c=mix(c,far,1. - smoothstep(canopy-.008,canopy+.021,h));
  c=mix(c,leaves,1. - smoothstep(near-.007,near+.013,h));
  float line=1. - smoothstep(.002,.009,abs(h-canopy+.006));
  float cut=smoothstep(.41,.73,noise2d(vec2(a*37.8,h*25.5)));
  c=mix(c,vec3(.097,.176,.169),line*cut*.52);
  float branch=(1. - smoothstep(.008,.028,abs(fract(a*3.74-h*.25+.013*sin(h*42.))-.50)));
  c=mix(c,vec3(.088,.106,.145),branch*(1.-smoothstep(near-.014,near+.025,h))*.34);

  // Small warm lamps behind the leaves sit well below the spotlight colors.
  vec2 uv2=vec2(a*6.32,h*8.94);
  vec2 g=fract(uv2+.5)-.5;
  float seed=hash2d(floor(uv2+.5));
  float lamp=exp(-dot(g,g)*128.)*smoothstep(.64,.81,seed)*(1. - smoothstep(.114,.252,h));
  c+=vec3(.266,.153,.075)*lamp;
  c*=.935+.122*grain;
`;

export const createWorld=arena({
  name:"Night Zoo",landscape:()=>panorama("Night Zoo",scratchboard,cutTrees),furniture:zooPlants,glow:.17,
  light(){
    look.uKey.value.set(-.42,.74,.525).normalize();
    look.uKeyColor.value.setRGB(1.10,.99,.88);
    look.uFillUp.value.setRGB(.40,.426,.620);
    look.uFillDown.value.setRGB(.222,.206,.318);
    look.uFront.value.setRGB(.39,.40,.49);
    look.uRimColor.value.setRGB(.99,1.36,1.32);
    look.uHazeColor.value.setRGB(.208,.235,.353);
    look.uHazeKey.value.setRGB(.443,.341,.320);
    look.uHaze.value.set(.0043,28,.411);
    look.uSkyLow.value.setRGB(.251,.226,.340);
    look.uSkyHigh.value.setRGB(.106,.147,.215);
    look.uShadeTint.value.setRGB(.961,.952,1.101);
    look.uLightTint.value.setRGB(1.080,1.025,.955);
    look.uGrade.value.set(1.070,1.068,.15,1);
    look.uShadeInk.value.set(.040,.030,.067,.08);
  },
});
