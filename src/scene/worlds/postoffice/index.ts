/** Layers of torn stationery and postal ink around the sorting floor. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { stationery } from "./stationery.ts";

const pastedPaper= /* glsl */ `
  float px=max(.016,length(fwidth(p))*.31);
  vec2 weave=vec2(p.x*.848-p.y*.53,p.x*.53+p.y*.848);
  float wash=noise2d(p*.178)*.54+.46*noise2d(p*.448+.36);
  float pulp=noise2d(weave*vec2(14.2,3.7));
  float lint=noise2d(weave*vec2(6.2,16.8));
  float close=1. - smoothstep(.022,.108,px);
  vec3 c=mix(vec3(.187,.117,.085),vec3(.296,.206,.139),wash*.81+.11);
  float lamp=exp(-pow((p.x+8.2)/14.6,2.)-pow((p.y+5.1)/12.3,2.));
  c+=vec3(.065,.041,.023)*lamp;
  c*=.940+close*(.103*pulp+.060*lint);
  float outer=smoothstep(9.9,15.4,r);

  // The paper overlaps like a cut-and-paste print. Only the outer scraps show hard seams.
  float chop=noise2d(vec2(weave.x*1.238,.19))*.44+noise2d(vec2(weave.x*3.87,2.07))*.12;
  float rip=weave.y-9.1-.532*sin(weave.x*.61)-chop;
  float edge=1. - smoothstep(.029,.139+px*.31,abs(rip));
  float cover=smoothstep(.038,.164,rip)*outer;
  vec3 bluePaper=mix(vec3(.109,.171,.202),vec3(.202,.272,.279),wash);
  c=mix(c,bluePaper,cover*.91);
  c=mix(c,vec3(.407,.332,.235),edge*outer*.54);
  float leftTear=abs(p.x)-11.4-.382*cos(p.y*.65)-noise2d(p*.67)*.23;
  float left=outer*smoothstep(.023,.183,leftTear)*smoothstep(1.38,3.8,p.y);
  vec3 warmPaper=mix(vec3(.367,.237,.179),vec3(.451,.327,.221),wash);
  c=mix(c,warmPaper,left*.62);

  // Cancellation rings and streaks survive in the pulp as broken, faded impressions.
  vec2 q=vec2((abs(p.x)-15.6)*.995,(p.y+2.75)*.924);
  float d=length(q);
  float arcs=min(abs(d-1.94),abs(d-2.24));
  float scruff=noise2d(p*3.32+.85);
  float mark=(1. - smoothstep(.037,.123+px*.22,arcs))*smoothstep(.31,.53,scruff)*(1. - smoothstep(2.7,3.4,d));
  float wave=.040+.161*sin(p.x*2.32+q.y*.39);
  float streak=(1. - smoothstep(.019,.089+px*.24,abs(fract((q.y+wave)*1.693+.50)-.50)));
  streak*=smoothstep(.55,.88,q.x)*(1. - smoothstep(2.79,3.29,q.x))*(1. - smoothstep(.80,1.08,abs(q.y)));
  c=mix(c,vec3(.095,.101,.127),outer*(mark*.69+streak*.43));

  float band=1. - smoothstep(.312,.407,abs(r-21.65));
  float a=atan(p.x,p.y);
  float segment=sin(a*57.+r*3.95);
  vec3 air=mix(vec3(.087,.175,.226),vec3(.421,.139,.130),smoothstep(-.11,.14,segment));
  c=mix(c,air,band*.92);
  float liner=1. - smoothstep(.045,.121+px*.42,abs(r-21.17));
  c=mix(c,vec3(.546,.419,.289),liner*.66);
  float frame=smoothstep(22.14,22.70,r);
  c=mix(c,vec3(.139,.101,.097)+vec3(.174,.109,.074)*wash,frame);
`;

const envelopeWall= /* glsl */ `
  float a=uv.x,h=uv.y;
  float lamp=exp(-pow(sin((a+.89)*.5)*5.7,2.)-pow((h-.288)*4.61,2.));
  float shade=exp(-pow(sin((a-.96)*.5)*4.37,2.)-pow((h-.335)*4.58,2.));
  vec3 c=mix(vec3(.258,.284,.274),vec3(.149,.172,.234),smoothstep(.043,.83,h));
  c+=vec3(.277,.194,.107)*lamp + vec3(.060,.113,.119)*shade;
  float grain=noise2d(vec2(a*34.6,h*106.));
  float fibers=noise2d(vec2(a*91.9,h*83.3));
  float high=.302+.078*sin(a*3.34-.45)+.059*cos(a*5.61+.36)+.023*sin(a*11.15);
  float torn=.125+.045*sin(a*4.40+.77)+.036*sin(a*6.80-.57)+.016*cos(a*15.3);
  float lower=.047+.037*cos(a*4.07-.45)+.028*sin(a*9.34+.15)+.011*cos(a*17.7);
  high+=.031*(grain-.50);
  torn+=.025*(grain-.50);
  vec3 kraft=mix(vec3(.318,.232,.163),vec3(.524,.397,.254),grain*.54+.17*lamp);
  vec3 printed=mix(vec3(.173,.216,.237),vec3(.295,.330,.327),grain*.51+.16*shade);
  vec3 back=mix(vec3(.206,.126,.128),vec3(.369,.233,.178),grain*.59+.16*lamp);
  c=mix(c,kraft,1. - smoothstep(high-.006,high+.015,h));
  c=mix(c,printed,1. - smoothstep(torn-.006,torn+.015,h));
  c=mix(c,back,1. - smoothstep(lower-.006,lower+.017,h));
  float welt=(1. - smoothstep(.001,.013,abs(h-high+.009)))*.45;
  c=mix(c,vec3(.642,.512,.351),welt);
  vec2 ab=vec2(a*2.21,h*2.99),tile=fract(ab+.5)-.5;
  float envelope=abs(tile.y+.42*abs(tile.x));
  float fold=(1. - smoothstep(.009,.029,envelope))*(1. - smoothstep(.334,.457,abs(tile.x)));
  c=mix(c,vec3(.585,.454,.317),fold*(1. - smoothstep(high-.028,high+.026,h))*.16);
  vec2 seal=vec2((fract(a*.41+.29)-.50)*1.19,h-.312);
  float rr=length(seal);
  float ring=1. - smoothstep(.002,.0085,min(abs(rr-.109),abs(rr-.135)));
  float bars=1. - smoothstep(.003,.008,abs(fract((seal.y+.022*sin(44.*seal.x))*33.)-.50)/33.);
  bars*=smoothstep(.040,.077,seal.x)*(1. - smoothstep(.199,.25,seal.x))*(1. - smoothstep(.043,.063,abs(seal.y)));
  float printedMark=(ring*.60+bars*.38)*smoothstep(.29,.69,grain);
  c=mix(c,vec3(.129,.116,.158),printedMark*.54);
  float ink=max(0.,pow(noise2d(vec2(a*4.2,h*32.7)),3.1)-.28);
  c=mix(c,vec3(.136,.111,.157),ink*.93);
  c*=.944+.115*fibers;
`;

export const createWorld=arena({
  name:"Post Office",landscape:()=>panorama("Post Office",pastedPaper,envelopeWall),furniture:stationery,glow:.091,
  light(){
    look.uKey.value.set(-.48,.731,.48).normalize();
    look.uKeyColor.value.setRGB(1.187,1.064,.878);
    look.uFillUp.value.setRGB(.442,.459,.545);
    look.uFillDown.value.setRGB(.280,.246,.243);
    look.uFront.value.setRGB(.358,.359,.342);
    look.uRimColor.value.setRGB(1.21,1.04,.84);
    look.uHazeColor.value.setRGB(.426,.361,.350);
    look.uHazeKey.value.setRGB(.617,.479,.367);
    look.uHaze.value.set(.0041,26,.40);
    look.uSkyLow.value.setRGB(.43,.34,.29);
    look.uSkyHigh.value.setRGB(.24,.25,.33);
    look.uShadeTint.value.setRGB(.986,.979,1.041);
    look.uLightTint.value.setRGB(1.063,1.020,.943);
    look.uGrade.value.set(1.072,1.045,.158,1);
    look.uShadeInk.value.set(.065,.044,.060,.096);
  },
});
