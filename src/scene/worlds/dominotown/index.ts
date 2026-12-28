/** Ivory towers above the green cloth of a small tabletop city. */
import { Mesh } from "three";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { buildings, skyline } from "./town.ts";

const baize= /* glsl */ `
  float px=max(.015,length(fwidth(p))*.38);
  vec2 fiber=vec2(p.x*.895+p.y*.446,p.y*.895-p.x*.446);
  float dense=noise2d(fiber*vec2(3.8,18.3));
  float nap=noise2d(fiber*vec2(15.7,7.1));
  float thread=1. - smoothstep(.018,.126,px);
  float wash=noise2d(p*.178)*.56+.44*noise2d(p*.569+.24);
  float glow=exp(-pow((p.x+5.7)/10.3,2.)-pow((p.y+5.9)/15.8,2.));
  vec3 c=mix(vec3(.032,.107,.086),vec3(.075,.190,.121),wash*.71+.15);
  c*=.945+thread*(.102*dense+.056*nap);
  c+=vec3(.074,.066,.023)*glow;

  // The city streets are sewn into the outer cloth, beyond the domino run.
  float quilt=smoothstep(11.8,18.2,r);
  vec2 d=abs(fract(fiber*vec2(.296,.348)+.5)-.5);
  float stitch=1. - smoothstep(.015,.052+px*.16,min(d.x,d.y));
  float edge=1. - smoothstep(.033,.088+px*.43,abs(r-20.96));
  c=mix(c,vec3(.094,.174,.120)+vec3(.041,.050,.020)*wash,quilt*.54);
  c+=vec3(.051,.042,.025)*quilt*stitch*.50;
  c=mix(c,vec3(.327,.283,.154),edge*.77);
  float side=smoothstep(21.26,21.58,r);
  float grain=noise2d(vec2(atan(p.y,p.x)*16.3,r*1.53));
  vec3 walnut=mix(vec3(.139,.070,.056),vec3(.257,.128,.089),grain);
  float chamfer=1. - smoothstep(.082,.236+px*.24,abs(r-22.17));
  walnut=mix(walnut,vec3(.399,.258,.123),chamfer*.65);
  c=mix(c,walnut,side);
  float board=smoothstep(23.07,23.65,r);
  vec3 wood=mix(vec3(.102,.094,.082),vec3(.163,.142,.109),wash);
  c=mix(c,wood,board);
`;

const paintedSky= /* glsl */ `
  float a=uv.x,h=uv.y;
  float light=exp(-pow(sin((a+.88)*.5)*5.5,2.)-pow((h-.307)*3.85,2.));
  float cool=exp(-pow(sin((a-.82)*.5)*5.4,2.)-pow((h-.341)*4.49,2.));
  vec3 c=mix(vec3(.226,.274,.215),vec3(.069,.153,.153),smoothstep(.021,.78,h));
  c+=vec3(.376,.267,.117)*light+vec3(.063,.119,.112)*cool;
  float az=a*.92;
  float depth1=.089+.045*sin(a*3.07+.66)+.017*cos(a*8.91-.67);
  float depth2=.039+.021*cos(a*3.94-.23)+.019*sin(a*9.7+.75);
  float dust=noise2d(vec2(a*27.3,h*149.2));
  vec3 far=mix(vec3(.175,.223,.185),vec3(.328,.326,.239),dust*.49+.25*light);
  vec3 near=mix(vec3(.087,.159,.152),vec3(.212,.258,.194),dust*.52+.19*light);
  c=mix(c,far,1. - smoothstep(depth1-.007,depth1+.012,h));
  c=mix(c,near,1. - smoothstep(depth2-.008,depth2+.012,h));
  float cloud=noise2d(vec2(az*9.3,h*21.4));
  float high=exp(-pow((h-.453-.051*sin(a*2.3-.4))/.075,2.));
  c=mix(c,vec3(.482,.462,.323),smoothstep(.49,.76,cloud)*high*(.29+.14*light));
  c*=.959+.082*dust;
`;

function landscape(low:boolean){
  const land=panorama("Domino Town",baize,paintedSky);
  const town=new Mesh(piecesOf(skyline(low)),matte({gloss:.17,rim:.38}));
  town.name="ivory skyline";
  land.floor.add(town);
  return {...land,dispose(){town.geometry.dispose();town.material.dispose();land.dispose();}};
}

export const createWorld=arena({
  name:"Domino Town",landscape,furniture:buildings,glow:.12,
  light(){
    look.uKey.value.set(-.477,.737,.481).normalize();
    look.uKeyColor.value.setRGB(1.22,1.097,.872);
    look.uFillUp.value.setRGB(.358,.493,.504);
    look.uFillDown.value.setRGB(.25,.28,.24);
    look.uFront.value.setRGB(.359,.374,.338);
    look.uRimColor.value.setRGB(1.35,1.19,.84);
    look.uHazeColor.value.setRGB(.311,.404,.348);
    look.uHazeKey.value.setRGB(.623,.546,.364);
    look.uHaze.value.set(.0043,27,.39);
    look.uSkyLow.value.setRGB(.442,.473,.350);
    look.uSkyHigh.value.setRGB(.138,.257,.250);
    look.uShadeTint.value.setRGB(.949,1.019,.994);
    look.uLightTint.value.setRGB(1.067,1.036,.944);
    look.uGrade.value.set(1.052,1.042,.167,1);
    look.uShadeInk.value.set(.051,.062,.041,.103);
  },
});
