/** End grain, dark bark, and rubbed autumn colors. The broad deck stays clear for the memory game. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { joinery } from "./joinery.ts";

const endgrain = /* glsl */ `
  float pixel=max(.016,length(fwidth(p))*.34);
  vec2 centre=vec2(-4.2,-3.5);
  vec2 wood=(p-centre)*vec2(.92,1.07);
  float r0=length(wood), a=atan(wood.y,wood.x);
  float split=noise2d(p*.18)*.65+.35*noise2d(p*.58);
  float ring=fract(r0*.93+.24*sin(a*8.2+r0*.31)+.11*cos(a*13.7-r0*.71)+split*.58);
  float sap=smoothstep(.61,.78,ring)*(1. - smoothstep(.86,.986,ring));
  float seam=1. - smoothstep(.020,.078+pixel*.16,min(ring,1.-ring));
  float fibers=noise2d(vec2(p.x*15.0,p.y*2.4));
  float paper=noise2d(p*.74)*.55+fibers*.45;
  vec3 c=mix(vec3(.316,.128,.056),vec3(.490,.262,.115),paper*.58+.18);
  c=mix(c,vec3(.232,.094,.050),seam*.43);
  c=mix(c,vec3(.507,.260,.129),sap*.24);
  float outboard=smoothstep(11.7,15.6,length(p));
  float inner=1. - outboard;
  c=mix(c,vec3(.454,.235,.110)*( .94+.09*paper),inner*.51);

  // Short curved gouges outside the play lane catch the light like end-grain cuts.
  vec2 tool=vec2(a*r0*.68,r0)+vec2(.071*sin(r0),0);
  vec2 cut=abs(fract(tool*vec2(1.39,2.58)+.5)-.5);
  float marks=(1.-smoothstep(.24,.43,cut.x))*(1.-smoothstep(.020,.041+pixel*.16,abs(cut.y-.10)));
  marks*=smoothstep(.37,.60,hash2d(floor(tool*vec2(1.39,2.58)+.5)));
  c=mix(c,vec3(.557,.301,.165),outboard*marks*.49);
  float lip=smoothstep(19.94,21.31,length(p));
  float bark=noise2d(vec2(a*45.9,r0*.84));
  c=mix(c,mix(vec3(.145,.067,.040),vec3(.228,.093,.046),bark),lip*.69);
  c+=vec3(.089,.048,.018)*exp(-pow((p.x+6.0)/8.9,2.)-pow((p.y+7.)/10.1,2.));
`;

const fall = /* glsl */ `
  float a=uv.x,h=uv.y;
  float speck=noise2d(vec2(a*138.,h*129.)), gouge=noise2d(vec2(a*19.,h*39.1));
  vec3 c=mix(vec3(.534,.272,.128),vec3(.165,.103,.130),smoothstep(.01,.62,h));
  float lantern=exp(-pow(sin((a+.83)*.5)*5.4,2.)-pow((h-.243)*4.7,2.));
  c+=vec3(.232,.139,.055)*lantern;
  float arc=h-.144-.091*sin(a*4.2+.91)-.050*sin(a*8.7-.43);
  vec3 crowns=mix(vec3(.367,.111,.072),vec3(.563,.226,.091),gouge);
  c=mix(c,crowns,1.-smoothstep(-.014,.017,arc));
  float arcNear=h-.063-.073*sin(a*5.5-.210)-.033*sin(a*10.3+.01);
  vec3 leaves=mix(vec3(.369,.133,.073),vec3(.473,.186,.073),gouge);
  c=mix(c,leaves,1.-smoothstep(-.015,.009,arcNear));

  // Two offsets of the mask trace carved trunk profiles and shadow grooves.
  float row=a*4.48+.106*sin(h*8.2)+.036*cos(h*17.1);
  float id=floor(row+.5);
  float width=.073+.071*hash2d(vec2(id,1.8));
  float side=abs(fract(row+.5)-.5);
  float edge=1.-smoothstep(width*.84,width*1.15,side);
  float upper=.31+.22*hash2d(vec2(id,2.12));
  float tall=1.-smoothstep(upper,upper+.055,h);
  float bark=noise2d(vec2(a*82.1+2.3*sin(h*8.1),h*15.2));
  vec3 trunk=mix(vec3(.158,.081,.083),vec3(.323,.125,.070),bark*.68+.12);
  float arm=abs(fract(row+4.28*(h-.23)+.50)-.50);
  float bough=(1.-smoothstep(.052,.081,arm))*smoothstep(.231,.259,h)*(1.-smoothstep(.369,.400,h));
  c=mix(c,trunk,max(edge*tall,bough)*.88);
  float bevel=1.-smoothstep(.006,.014,abs(side-width*.62));
  c=mix(c,vec3(.442,.218,.116),bevel*edge*tall*lantern*.59);
  float row2=a*3.01+.29+.085*cos(h*7.2);
  float side2=abs(fract(row2+.5)-.5);
  float silhouette=(1.-smoothstep(.070,.108,side2))*(1.-smoothstep(.38,.76,h));
  c=mix(c,vec3(.098,.057,.068),silhouette*.65);
  float overhead=.414+.065*sin(a*5.5-.3)+.073*cos(a*8.1);
  float ceiling=smoothstep(-.018,.013,h-overhead);
  vec3 evergreen=mix(vec3(.093,.115,.105),vec3(.205,.158,.090),gouge);
  c=mix(c,evergreen,.65*ceiling);

  vec2 print=vec2(a*24.0,h*31.0);
  vec2 seed=floor(print+.5);
  vec2 leaf=fract(print+.5)-.5+vec2(.25*(hash2d(seed)-.5),.25*(hash2d(seed+.28)-.5));
  leaf.x+=.47*leaf.y;
  float leafmark=(1.-smoothstep(.086,.135,length(leaf*vec2(.78,1.38)))) * smoothstep(.83,.92,hash2d(seed+1.2));
  leafmark*=smoothstep(.051,.153,h)*(1.-smoothstep(.30,.54,h));
  c=mix(c,vec3(.622,.280,.086),leafmark*.57);
  c*=.932+.13*speck;
`;

export const createWorld=arena({
  name:"Tree House",
  landscape:()=>panorama("Tree House",endgrain,fall),
  furniture:joinery,
  glow:.16,
  light(){
    look.uKey.value.set(-.43,.79,.46).normalize();
    look.uKeyColor.value.setRGB(1.26,.97,.77);
    look.uFillUp.value.setRGB(.44,.46,.59);
    look.uFillDown.value.setRGB(.32,.20,.19);
    look.uFront.value.setRGB(.42,.34,.36);
    look.uRimColor.value.setRGB(1.16,.82,.63);
    look.uHazeColor.value.setRGB(.43,.26,.21);
    look.uHazeKey.value.setRGB(.74,.47,.28);
    look.uHaze.value.set(.005,29,.41);
    look.uSkyLow.value.setRGB(.58,.34,.19);
    look.uSkyHigh.value.setRGB(.25,.15,.17);
    look.uShadeTint.value.setRGB(.94,.88,1.04);
    look.uLightTint.value.setRGB(1.08,1.01,.93);
    look.uGrade.value.set(1.032,1.055,.15,1);
    look.uShadeInk.value.set(.072,.031,.039,.10);
  },
});
