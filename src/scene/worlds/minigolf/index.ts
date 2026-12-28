/** A tabletop railway park, with turf cut from felt and tracks beyond the golf course. */
import { PlaneGeometry, BoxGeometry, Mesh, RingGeometry } from "three";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { engine, railroad } from "./railroad.ts";

const felt= /* glsl */ `
  float px=max(.017,length(fwidth(p))*.29);
  float broad=noise2d(p*.21)*.59+.41*noise2d(p*.73+.41);
  vec3 lawn=mix(vec3(.129,.218,.099),vec3(.251,.335,.174),broad*.79);
  float stand=smoothstep(11.4,16.2,r);
  float f=noise2d(p*vec2(6.6,19.2));
  float thread=(1. - smoothstep(.022,.082,px));
  lawn*=.885+.18*broad+(f-.51)*.163*thread;
  lawn*=.948+.080*noise2d(p*vec2(2.3,12.7));
  float tufts=noise2d((p+vec2(broad*.3,0.))*vec2(3.3,8.2));
  lawn+=vec3(.029,.040,.019)*smoothstep(.57,.86,tufts)*stand;

  float sun=exp(-pow((p.x+7.30)/13.,2.)-pow((p.y+13.)/18.,2.));
  float shadow=exp(-pow((p.x-7.9)/7.7,2.)-pow((p.y-8.1)/14.,2.));
  lawn+=vec3(.077,.066,.021)*sun - vec3(.043,.051,.015)*shadow;
  float cut=length(p*vec2(.99,1.01))+.128*sin(p.x*.7)+.073*cos(p.y*1.45);
  vec3 rough=mix(vec3(.166,.254,.112),vec3(.296,.336,.151),broad);
  rough*=.93+.12*f*thread;
  vec3 c=mix(lawn,rough,smoothstep(15.3,20.9,cut)*.72);
  float join=1. - smoothstep(.026,.077+px*.34,abs(cut-19.34));
  c=mix(c,vec3(.112,.177,.086),join*.25);

  float platform=smoothstep(23.12,23.41,r);
  vec3 outer=mix(vec3(.192,.118,.074),vec3(.288,.191,.106),noise2d(p*vec2(.36,2.0)));
  float brim=exp(-pow((r-23.52)/.30,2.));
  c=mix(c,outer+vec3(.106,.067,.031)*brim,platform);
  float dune=smoothstep(24.21,25.14,r);
  vec3 verge=mix(vec3(.218,.293,.129),vec3(.307,.368,.191),broad);
  c=mix(c,verge,dune);
`;

const paintedHills= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.608,.655,.472),vec3(.212,.422,.541),smoothstep(.015,.81,h));
  float lamp=exp(-pow(sin((a+.79)*.50)*7.5,2.)-pow((h-.280)*5.8,2.));
  c+=vec3(.245,.193,.078)*lamp;
  float disk=length(vec2(atan(sin(a+.790),cos(a+.790))*.965,h-.282));
  c=mix(c,vec3(.966,.798,.472),(1. - smoothstep(.041,.055,disk))*.88);
  float cloud=noise2d(vec2(a*4.9,h*27.3));
  float ribbon=exp(-pow((h-.281-.044*sin(a*2.7))/.057,2.));
  float feather=smoothstep(.580,.764,cloud)*ribbon;
  c=mix(c,vec3(.846,.810,.635),.67*feather);

  // Hand-cut felt overlaps the painted background in three separate sheets.
  float distant=.111+.026*cos(5.*a+.44)+.017*sin(9.*a-.33)+.009*sin(17.*a);
  float middle=.073+.022*cos(4.*a-.65)+.016*sin(7.*a+.44)+.011*sin(12.*a-.6);
  float near=.035+.019*sin(5.*a-.80)+.012*cos(9.*a+.42)+.007*sin(16.*a);
  float mottle=noise2d(vec2(a*11.7,h*128.));
  vec3 farFelt=mix(vec3(.357,.455,.344),vec3(.458,.536,.389),mottle*.63);
  vec3 midFelt=mix(vec3(.238,.369,.266),vec3(.303,.442,.293),mottle*.64);
  vec3 nearFelt=mix(vec3(.159,.317,.207),vec3(.217,.379,.225),mottle*.83);
  c=mix(c,farFelt,1. - smoothstep(distant-.003,distant+.011,h));
  c=mix(c,midFelt,1. - smoothstep(middle-.003,middle+.008,h));
  c=mix(c,nearFelt,1. - smoothstep(near-.003,near+.006,h));
  float seam=(1. - smoothstep(.0019,.0078,abs(h-middle+.005)))*.23;
  c=mix(c,vec3(.455,.483,.325),seam);
  float grit=noise2d(vec2(a*97.7,h*127.6));
  c*=.958+.088*grit;
`;

function landscape(low:boolean){
  const land=panorama("Mini Golf",felt,paintedHills);
  const rails:Piece[]=[], flat=[-Math.PI/2,0,0] as const;
  const ties=low?new PlaneGeometry(.176,.961).rotateX(-Math.PI/2):new BoxGeometry(.176,.060,.961);
  rails.push({shape:new RingGeometry(22.350,23.390,low?72:128),at:[0,.033,0],turn:flat,color:"#a18161"});
  const n=low?84:144;
  for(let i=0;i<n;i++){
    const a=Math.PI*2*i/n;
    rails.push({shape:ties,at:[22.876*Math.sin(a),.061,22.876*Math.cos(a)],turn:[0,a,0],color:i%3===0?"#7d573e":"#775342"});
  }
  for(const r of [22.62,23.13]){
    rails.push({shape:new RingGeometry(r-.061,r+.061,low?72:128),at:[0,.104,0],turn:flat,color:"#695a4f"});
    rails.push({shape:new RingGeometry(r-.028,r+.028,low?72:128),at:[0,.107,0],turn:flat,color:"#c0af86"});
  }
  rails.push(...engine(low));
  const track=new Mesh(piecesOf(rails),matte({gloss:.26,rim:.34}));
  track.name="miniature railway";
  land.floor.add(track);
  return {...land,dispose(){track.geometry.dispose();track.material.dispose();land.dispose();}};
}

export const createWorld=arena({
  name:"Mini Golf",landscape,furniture:railroad,glow:.095,
  light(){
    look.uKey.value.set(-.47,.74,.45).normalize();
    look.uKeyColor.value.setRGB(1.18,1.06,.84);
    look.uFillUp.value.setRGB(.40,.49,.55);
    look.uFillDown.value.setRGB(.26,.28,.22);
    look.uFront.value.setRGB(.35,.36,.31);
    look.uRimColor.value.setRGB(1.21,1.02,.69);
    look.uHazeColor.value.setRGB(.47,.56,.47);
    look.uHazeKey.value.setRGB(.67,.60,.41);
    look.uHaze.value.set(.0038,30,.42);
    look.uSkyLow.value.setRGB(.68,.71,.53);
    look.uSkyHigh.value.setRGB(.24,.42,.51);
    look.uShadeTint.value.setRGB(.94,1.01,.97);
    look.uLightTint.value.setRGB(1.066,1.028,.94);
    look.uGrade.value.set(1.06,1.044,.155,1);
    look.uShadeInk.value.set(.057,.071,.035,.09);
  },
});
