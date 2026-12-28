/** Quiet ground and a rain-washed forest built from dry-brushed and palette-knife color. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { undergrowth } from "./undergrowth.ts";

const floorPaint= /* glsl */ `
  float px=max(.021,length(fwidth(p))*.36);
  vec2 knife=vec2(p.x*.93+p.y*.36,p.y*.93-p.x*.36);
  vec2 bristles=knife*vec2(1.6,9.2);
  float dry=noise2d(bristles);
  float pressure=noise2d(bristles+vec2(.15,.39))-noise2d(bristles-vec2(.08,.51));
  float canvas=noise2d(p*15.9);
  float wash=.53*noise2d(p*.42)+.47*noise2d(p*1.37);
  vec3 c=mix(vec3(.137,.190,.122),vec3(.247,.279,.158),wash*.65+.14);
  c += vec3(.056,.057,.022)*max(0.,pressure)*(1. - smoothstep(.027,.135,px));
  c*=.952+.092*canvas;
  vec2 groundDapple=vec2(.75,.93)*p+vec2(-2.1,4.6);
  float breaks=noise2d(groundDapple*.58+noise2d(groundDapple*.133)*1.42);
  float sun=smoothstep(.45,.74,breaks)*(.512+.35*noise2d(knife*.13));
  sun*=.16+.84*exp(-pow((p.x+3.7)/10.6,2.)-pow((p.y+4.7)/12.1,2.));
  c += vec3(.214,.170,.038)*sun;

  float edge=smoothstep(10.9,15.1,length(p*vec2(.92,1.)));
  float pools=smoothstep(.53,.77,noise2d(knife*vec2(1.3,.49)));
  vec3 leaves=mix(vec3(.101,.220,.170),vec3(.219,.322,.165),wash);
  leaves=mix(leaves,vec3(.105,.221,.231),pools*.64);
  float stroke=smoothstep(.53,.77,dry);
  leaves+=vec3(.146,.132,.042)*stroke*.57;
  c=mix(c,leaves,edge*.73);
  float glimmer=(1. - smoothstep(.028,.084+px*.33,abs(fract(knife.y*2.9 + .27*sin(knife.x*3.8))-.50)));
  c=mix(c,vec3(.438,.492,.269),glimmer*stroke*edge*.22);
`;

const woodPaint= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec2 w=vec2(a*.94+h*.33,h*.94-a*.33);
  float stipple=noise2d(w*vec2(51.,183.));
  float brush=noise2d(w*vec2(27.,72.))+ .38*noise2d(w*vec2(44.,126.));
  float knife=noise2d(w*vec2(30.,104.)+vec2(.21,.39))-noise2d(w*vec2(30.,104.)-vec2(.03,.44));
  float veil=noise2d(vec2(a*12.3,h*21.1));
  float clearing=exp(-pow(sin((a+.75)*.5)*4.2,2.)-pow((h-.296)*5.2,2.));
  vec3 c=mix(vec3(.133,.273,.215),vec3(.075,.182,.139),smoothstep(.08,.66,h));
  c+=vec3(.269,.234,.099)*clearing;

  float limit=.142+.052*sin(a*4.9+.94)+.042*cos(a*9.2+.22);
  float mid=.053+.028*cos(a*8.9+.42)+.022*sin(a*13.1);
  float farLayer=1. - smoothstep(-.011,.009,h-limit);
  float midLayer=1. - smoothstep(-.008,.009,h-mid);
  vec3 far=mix(vec3(.133,.310,.264),vec3(.323,.443,.325),veil*.79+.07);
  c=mix(c,far,farLayer*.82);
  vec3 close=mix(vec3(.080,.235,.178),vec3(.205,.342,.211),veil*.62+.07);
  c=mix(c,close,midLayer*.94);

  // Near trunks have irregular cuts and faint reflected light across their wet bark.
  float stalk=a*4.12+.16*sin(h*6.2)-.037*sin(h*17.);
  float id=floor(stalk+.5);
  float dis=abs(fract(stalk+.5)-.5);
  float width=.071+.053*hash2d(vec2(id,.27));
  float t=1. - smoothstep(width*.76,width*1.13,dis);
  float height=.39+.24*hash2d(vec2(id,.94));
  float trunk=t*(1. - smoothstep(height,height+.08,h));
  float arms=abs(fract(stalk+3.59*(h-.205)+.5)-.5);
  trunk=max(trunk,(1. - smoothstep(.051,.070,arms))*smoothstep(.203,.24,h)*(1. - smoothstep(.40,.45,h))*.79);
  float bark=noise2d(vec2(a*86.4+sin(h*31.)*.42,h*8.2));
  vec3 umber=mix(vec3(.058,.113,.106),vec3(.190,.243,.166),bark*.63+.05);
  c=mix(c,umber,trunk*.91);
  float rim=(1. - smoothstep(.005,.017,abs(dis-width*.72)))*trunk;
  c=mix(c,vec3(.327,.377,.202),rim*.39);

  vec2 stroke=vec2(w.x*22.4,w.y*40.7);
  vec2 cell=floor(stroke+.5);
  vec2 paper=fract(stroke+.5)-.5 + vec2(.21*(hash2d(cell+.49)-.5),.24*(hash2d(cell+.90)-.5));
  paper.x+=paper.y*.65;
  float daub=(1. - smoothstep(.19,.38,length(paper*vec2(.64,1.79))))*smoothstep(.51,.90,hash2d(cell+.13));
  float top=.198+.065*sin(a*5.1+.66)+.071*sin(a*8.1);
  float canopy=smoothstep(-.023,.079,h-top);
  vec3 green=mix(vec3(.036,.140,.102),vec3(.145,.286,.162),brush*.67);
  green+=vec3(.185,.193,.039)*daub*(.34+.66*clearing);
  c=mix(c,green,canopy*.81);
  c+=vec3(.104,.115,.048)*max(0.,knife)*(.59+.41*clearing);
  c*=.927+.133*stipple;

  float mist=(1. - smoothstep(.002,.059,abs(h-.070-.025*sin(a*5.0))))*.18;
  c=mix(c,vec3(.381,.509,.411),mist*clearing);
`;

export const createWorld=arena({
  name:"Wild Wood",
  landscape:()=>panorama("Wild Wood",floorPaint,woodPaint),
  furniture:undergrowth,
  glow:.11,
  light(){
    look.uKey.value.set(-.47,.82,.33).normalize();
    look.uKeyColor.value.setRGB(1.16,1.10,.80);
    look.uFillUp.value.setRGB(.39,.52,.58);
    look.uFillDown.value.setRGB(.23,.33,.25);
    look.uFront.value.setRGB(.34,.41,.47);
    look.uRimColor.value.setRGB(.93,1.11,.89);
    look.uHazeColor.value.setRGB(.36,.55,.48);
    look.uHazeKey.value.setRGB(.58,.62,.38);
    look.uHaze.value.set(.007,25,.42);
    look.uSkyLow.value.setRGB(.44,.62,.50);
    look.uSkyHigh.value.setRGB(.19,.35,.29);
    look.uShadeTint.value.setRGB(.91,1.02,1.08);
    look.uLightTint.value.setRGB(1.05,1.06,.91);
    look.uGrade.value.set(1.016,1.019,.12,1);
    look.uShadeInk.value.set(.035,.061,.069,.085);
  },
});
