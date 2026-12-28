/** A gallery in charcoal and gesso. The returning pigments warm the boards and light the alcoves. */
import type { GameState } from "../../../contract.ts";
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { exhibits } from "./exhibits.ts";

const boards= /* glsl */ `
  float grain=noise2d(p*vec2(8.2,4.6))*.65+noise2d(p*vec2(12.2,.49))*.35;
  float board=floor((p.x+.05)/.86);
  float m=noise2d(vec2(board*.69,4.3));
  float width=max(.018,length(fwidth(p))*.39);
  float seam=1. - smoothstep(.011,.065+width*.18,abs(fract(p.x/.86+.066)-.5));
  float ends=1. - smoothstep(.012,.050+width*.12,abs(fract(p.y/4.43+m*1.97)-.5));
  vec2 wash=(p+vec2(.7,2.5))/vec2(13.7,16.6);
  float lane=exp(-dot(wash,wash));
  vec3 grey=mix(vec3(.089,.087,.092),vec3(.149,.140,.137),.18+.40*lane+.20*m);
  vec3 wood=mix(vec3(.163,.111,.080),vec3(.236,.163,.109),.33+.41*lane+.11*m);
  vec3 c=mix(grey,wood,uPigment*.56);
  c*=(.933+.136*grain)*(1. - seam*.107 - ends*.052);
  float edge=max(abs(p.x)*.989,abs(p.y)*.977);
  float border=smoothstep(15.8,16.05,edge);
  float metal=1. - smoothstep(.020,.068+width*.15,abs(edge-15.83));
  float hem=1. - smoothstep(.014,.062+width*.12,abs(edge-16.13));
  float harring=abs(fract((p.x+p.y*sign(p.x*p.y))*.65)-.5);
  vec3 stone=vec3(.073,.072,.079)*(.907+.133*grain+.064*smoothstep(.43,.49,harring));
  c=mix(c,stone,border*.87);
  c=mix(c,mix(vec3(.178,.170,.155),vec3(.210,.155,.101),uPigment),metal*.69+hem*.38);
  c=mix(c,vec3(.039,.041,.054),smoothstep(22.8,25.6,r));
`;

const bays= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec2 q=vec2(a*2.54,h),b=vec2(fract(q.x+.5)-.5,h);
  float column=abs(abs(b.x)-.398);
  vec2 shadow=vec2(b.x*2.18,(h-.18)*4.4);
  float sm=exp(-dot(shadow,shadow));
  float arch=abs(length(vec2(b.x,(max(h,.164)-.164)*2.05))-.300);
  float plaster=noise2d(vec2(a*22.,h*69.));
  vec3 fog=mix(vec3(.082,.081,.091),vec3(.101,.100,.107),plaster);
  vec3 c=fog+vec3(.047,.038,.028)*sm;
  c=mix(c,vec3(.063,.067,.073),smoothstep(.284,.351,h));
  c=mix(c,vec3(.136,.129,.119),1.-smoothstep(.007,.025,arch));
  c=mix(c,vec3(.127,.123,.117),1.-smoothstep(.003,.040,column));
  float mould=1. - smoothstep(.005,.016,abs(h-.047));
  float lower=1. - smoothstep(.007,.023,abs(h-.011));
  c+=vec3(.061,.054,.042)*(mould+.35*lower);
  vec2 glow=vec2((h-.233)*32.2,b.x*11.9);
  float lamp=exp(-dot(glow,glow));
  c+=mix(vec3(.082,.067,.054),vec3(.145,.094,.036),uPigment)*lamp;
  float alcove=sm*(1. - smoothstep(.278,.328,arch));
  c=mix(c,c+vec3(-.022,.023,.024),uPigment*alcove*.64);
`;

function gallery(){
  const plot=panorama("The Masterpiece",boards,bays),pigment={value:0};
  for(const mesh of [plot.floor,plot.sky]){
    const m=mesh.material;
    m.uniforms={...m.uniforms,uPigment:pigment};
    m.fragmentShader="uniform float uPigment;\n"+m.fragmentShader;
  }
  return {...plot,frame(_dt:number,_time:number,state:GameState){
    pigment.value=state.boss?.x.mural??0;
  }};
}

export const createWorld=arena({
  name:"The Masterpiece",landscape:gallery,furniture:exhibits,glow:.13,
  light(){
    look.uKey.value.set(-.421,.771,.488).normalize();
    look.uKeyColor.value.setRGB(1.15,1.087,.994);
    look.uFillUp.value.setRGB(.429,.434,.466);
    look.uFillDown.value.setRGB(.271,.262,.270);
    look.uFront.value.setRGB(.371,.369,.386);
    look.uRimColor.value.setRGB(1.081,1.040,1.111);
    look.uHazeColor.value.setRGB(.288,.290,.315);
    look.uHazeKey.value.setRGB(.355,.313,.281);
    look.uHaze.value.set(.0039,30,.375);
    look.uSkyLow.value.setRGB(.308,.302,.315);
    look.uSkyHigh.value.setRGB(.220,.221,.250);
    look.uShadeTint.value.setRGB(.975,.968,1.034);
    look.uLightTint.value.setRGB(1.055,1.029,.974);
    look.uGrade.value.set(1.052,1.034,.114,1);
    look.uShadeInk.value.set(.046,.045,.051,.044);
  },
});
