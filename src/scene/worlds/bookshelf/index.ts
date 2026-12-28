/** The arena is a gilt leather cover. Three gallery floors climb out of the page. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { stacks } from "./stacks.ts";

const leather=`
  float r2=pow(pow(abs(p.x),4.)+pow(abs(p.y),4.),.25);
  float edge=smoothstep(11.,15.,r2);
  float fleck=noise2d(p*25.);
  vec3 c=mix(vec3(.142,.285,.213),vec3(.126,.033,.026),edge);
  c*=.82+.28*fleck+.083*noise2d(p);
  vec3 foil=vec3(.90,.49,.093)*(.79+.21*fleck);
  float band=min(abs(r2-12.6),abs(r2-13.05));
  float knot=abs(r2-12.82)+.14*sin(atan(p.y,p.x)*80.);
  float gold=max(1.-smoothstep(.035,.072,band),1.-smoothstep(.02,.074,abs(knot)));
  c=mix(c,foil,gold);
  float plank=abs(fract(p.x*.37)-.5);
  c=mix(c,vec3(.152,.066,.036)*(.84+.25*noise2d(p*vec2(9.,.7))-.53*smoothstep(.477,.498,plank)),smoothstep(15.,15.08,r2));
  c+=vec3(.08,.055,.021)*(1.-smoothstep(0.,6.,length(p-vec2(0.,-6.))));
`;

const library=`
  vec3 c=vec3(.055,.024,.032);
  vec2 g=vec2(uv.x*9.5493,uv.y*3.9+.665);
  vec2 a=fract(g);
  vec2 cell=floor(g);
  float arch=length((a-vec2(.5,.65))*vec2(1.05,1.35));
  float window=step(.74,hash2d(cell))*step(abs(a.x-.5),.35)*step(.13,a.y)*max(step(a.y,.65),step(arch,.368));
  float spine=floor(a.x*11.);
  float h=hash2d(cell+vec2(spine,.47));
  float inBook=step(.09,a.y)*step(a.y,.48+h*.37)*step(.06,fract(a.x*11.));
  vec3 dye=mix(vec3(.015,.097,.092),vec3(.271,.049,.036),h);
  c=mix(c,dye+vec3(.285,.151,.036)*step(abs(a.y-.223),.024),inBook);
  c=mix(c,vec3(.986,.549,.116)*(.64+.34*a.y)*step(.021,abs(a.x-.5))*step(.017,abs(a.y-.63)),window);
  float edge=max(step(.456,abs(a.x-.5)),step(a.y,.091));
  c=mix(c,vec3(.172,.059,.017),edge);
  c+=vec3(.43,.203,.062)*step(abs(a.y-.078),.008);
  c=mix(c,vec3(.037,.019,.06),smoothstep(.18,.74,uv.y));
  c+=vec3(.137,.075,.037)*exp(-abs(uv.y)*7.);
`;
export const createWorld=arena({
 name:"Bookshelf Town", landscape:()=>panorama("Bookshelf Town",leather,library), furniture:stacks,glow:.24,
 light(){
   look.uKey.value.set(-.38,.91,-.17).normalize();look.uKeyColor.value.setRGB(1.25,1.001,.695);
   look.uFillUp.value.setRGB(.455,.381,.518);look.uFillDown.value.setRGB(.321,.182,.136);
   look.uFront.value.setRGB(.38,.329,.285);look.uRimColor.value.setRGB(1.49,1.124,.42);
   look.uHazeColor.value.setRGB(.173,.061,.038);look.uHazeKey.value.setRGB(.884,.485,.121);
   look.uHaze.value.set(.017,23,.49);look.uSkyLow.value.set("#c48655");look.uSkyHigh.value.set("#22132c");
   look.uShadeTint.value.setRGB(.712,.726,.926);look.uLightTint.value.setRGB(1.05,1,.89);
   look.uGrade.value.set(1.025,1.082,.17,1);look.uShadeInk.value.set(.104,.041,.052,.12);
 },
});
