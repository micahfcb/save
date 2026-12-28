/** Wet sculpted sand and a calm sea beyond the playable beach. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { beachSculptures } from "./sculptures.ts";

const wetSand= /* glsl */ `
  float px=max(.018,length(fwidth(p))*.34);
  float below=1. - smoothstep(.020,.100,px);
  float fine=noise2d(p*vec2(13.7,12.4));
  float grain=noise2d(p*5.43+.29);
  float broad=noise2d(p*.240)*.58+.42*noise2d(p*.66);
  float lift=exp(-pow((p.x+6.31)/12.2,2.)-pow((p.y+1.03)/13.4,2.));
  vec3 sand=mix(vec3(.229,.147,.092),vec3(.366,.261,.151),broad*.79+.08);
  sand+=vec3(.088,.061,.022)*lift;
  sand*=.935+below*(.103*fine+.091*grain);
  float along=abs(sin(p.y*.782+.128*sin(p.x*.62)+.18*noise2d(p*.90)));
  float ripple=pow(along,18.)*noise2d(p*.32)*smoothstep(10.,16.6,r);
  sand=mix(sand,vec3(.418,.282,.157),ripple*.38);

  // A crescent borders both approaches. All permanent foam is outside the game disk.
  float side=smoothstep(-.16,.67,max(-p.x,p.y)/max(r,1.));
  float lip=22.9+(1.-side)*3.65+.43*sin(p.x*.27-p.y*.24)+.20*noise2d(p*.44);
  float beach=r-lip;
  float damp=smoothstep(-4.27,-.18,beach)*(.52+.35*side);
  vec3 wet=mix(vec3(.135,.104,.080),vec3(.228,.187,.131),broad);
  vec3 c=mix(sand,wet,damp);
  float freckles=smoothstep(.70,.86,fine)*smoothstep(.48,.81,grain);
  c=mix(c,vec3(.522,.413,.269),freckles*below*smoothstep(11.,19.1,r)*.51);
  vec3 blue=mix(vec3(.042,.207,.245),vec3(.099,.380,.340),exp(-max(0.,beach)/5.6));
  float sea=smoothstep(.020,.284,beach);
  c=mix(c,blue,sea);
  float water=sin(beach*2.63+.364*sin(p.x*.39+p.y*.41));
  float gleam=pow(max(0.,water),13.)*(.36+.64*noise2d(p*.49));
  c+=vec3(.113,.208,.172)*gleam*sea*.48;
  float lace=noise2d(p*vec2(1.87,1.63));
  float foam=1. - smoothstep(.074,.35,abs(beach-.23));
  float thin=1. - smoothstep(.027,.104,abs(beach-1.16-.22*sin(p.y*.86)));
  c=mix(c,vec3(.655,.767,.582),(foam*.69+thin*.27)*(.59+.41*lace));
`;

const horizon= /* glsl */ `
  float a=uv.x,h=uv.y;
  float key=exp(-pow(sin((a+.93)*.50)*5.5,2.)-pow((h-.27)*4.9,2.));
  vec3 c=mix(vec3(.620,.706,.602),vec3(.179,.430,.524),smoothstep(-.013,.82,h));
  c+=vec3(.214,.155,.070)*key;
  float sun=length(vec2(atan(sin(a+.93),cos(a+.93)),h-.281));
  c=mix(c,vec3(.948,.830,.536),(1. - smoothstep(.041,.057,sun))*.79);
  float surf=.021+.010*cos(a*8.50-.45)+.004*sin(a*21.);
  vec3 far=mix(vec3(.214,.422,.398),vec3(.381,.550,.462),key*.80);
  c=mix(c,far,1. - smoothstep(surf-.008,surf+.011,h));
  float mottle=noise2d(vec2(a*27.4,h*90.7));
  float low=.124+.035*cos(a*3.57-.38)+.028*sin(a*5.42+.47);
  float breeze=exp(-pow((h-low)/.032,2.))*smoothstep(.55,.79,noise2d(vec2(a*4.1,h*23.2)));
  c=mix(c,vec3(.723,.741,.591),breeze*.34);
  c*=.960+.080*mottle;
`;

export const createWorld=arena({
  name:"Sand Castle Beach",landscape:()=>panorama("Sand Castle Beach",wetSand,horizon),furniture:beachSculptures,glow:.10,
  light(){
    look.uKey.value.set(-.478,.747,.461).normalize();
    look.uKeyColor.value.setRGB(1.19,1.055,.854);
    look.uFillUp.value.setRGB(.398,.502,.570);
    look.uFillDown.value.setRGB(.274,.260,.228);
    look.uFront.value.setRGB(.331,.354,.353);
    look.uRimColor.value.setRGB(1.28,1.136,.83);
    look.uHazeColor.value.setRGB(.446,.536,.500);
    look.uHazeKey.value.setRGB(.679,.603,.451);
    look.uHaze.value.set(.004,27,.39);
    look.uSkyLow.value.setRGB(.68,.745,.618);
    look.uSkyHigh.value.setRGB(.239,.481,.545);
    look.uShadeTint.value.setRGB(.956,.990,1.033);
    look.uLightTint.value.setRGB(1.073,1.027,.947);
    look.uGrade.value.set(1.053,1.04,.139,1);
    look.uShadeInk.value.set(.06,.038,.052,.082);
  },
});
