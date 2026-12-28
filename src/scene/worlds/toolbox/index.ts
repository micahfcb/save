/** Blueprint paper and raised steel study pieces in a red toolbox. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { machineShop } from "./machine-shop.ts";

const blueprint= /* glsl */ `
  float px=max(.016,length(fwidth(p))*.34);
  float grain=noise2d(p*3.2)*.60+.40*noise2d(p*10.2);
  float wash=noise2d(p*.172)*.64+.36*noise2d(p*.52+.38);
  float pool=exp(-pow((p.x+7.9)/12.9,2.)-pow((p.y-4.3)/16.2,2.));
  vec3 c=mix(vec3(.032,.084,.173),vec3(.052,.155,.267),wash*.77+.08);
  c+=vec3(.014,.046,.068)*pool;
  c*=.908+.178*grain;

  vec2 u=abs(fract(p*.5+.50)-.50)*2.;
  vec2 v=abs(fract((p+1.)*.125+.50)-.50)*8.;
  float mild=1. - smoothstep(.021,.055+px*.39,min(u.x,u.y));
  float major=1. - smoothstep(.026,.077+px*.46,min(v.x,v.y));
  float margin=smoothstep(10.4,18.4,r);
  c+=vec3(.026,.055,.067)*mild*(.36+.34*margin);
  c+=vec3(.047,.086,.101)*major*(.36+.39*margin);

  // An enlarged plan of a nut and a section through the thread sit outside the play area.
  vec2 q=p-vec2(-15.6,2.10);
  float a=atan(q.x,q.y);
  float hex=length(q)*cos(mod(a+.5235988,1.0471976)-.5235988);
  float ring=min(abs(length(q)-1.53),abs(length(q)-2.15));
  float nut=min(abs(hex-2.718),ring);
  float left=1. - smoothstep(.022,.067+px*.47,nut);
  float cross=(1. - smoothstep(.016,.047+px*.32,min(abs(q.x),abs(q.y))))*(1. - smoothstep(3.27,3.49,length(q)));
  vec2 d=p-vec2(15.27,1.14);
  float latch=max(abs(d.x)*.73,abs(d.y)*.296);
  float frame=1. - smoothstep(.023,.067+px*.42,abs(latch-1.01));
  float helix=abs(fract((d.x*.31+d.y*.69)+.5)-.5);
  float score=(1. - smoothstep(.015,.052+px*.22,helix))*(1. - smoothstep(.77,.958,latch));
  float dims=(1. - smoothstep(.018,.059+px*.24,min(abs(abs(q.x)-3.77)+max(0.,abs(q.y)-3.3),abs(abs(d.x)-2.05)+max(0.,abs(d.y)-3.9))));
  c+=vec3(.09,.17,.185)*(.90*left+.25*cross+.71*frame+.47*score+.31*dims);

  float border=1. - smoothstep(.027,.086+px*.39,abs(r-21.41));
  c=mix(c,vec3(.205,.364,.450),border*.71);
  float trim=smoothstep(21.73,22.04,r);
  vec3 paint=mix(vec3(.197,.056,.086),vec3(.325,.097,.115),wash);
  float flange=1. - smoothstep(.041,.170+px*.43,abs(r-22.35));
  paint=mix(paint,vec3(.454,.168,.164),flange*.65);
  c=mix(c,paint,trim);
`;

const workroom= /* glsl */ `
  float a=uv.x,h=uv.y;
  float lamp=exp(-pow(sin((a+.77)*.5)*5.68,2.)-pow((h-.280)*3.97,2.));
  float blue=exp(-pow(sin((a-1.10)*.5)*6.08,2.)-pow((h-.264)*3.61,2.));
  vec3 c=mix(vec3(.183,.265,.361),vec3(.073,.132,.257),smoothstep(.031,.76,h));
  c+=vec3(.188,.162,.104)*lamp+vec3(.077,.132,.210)*blue;
  float rib=floor(a*2.78+.43);
  float pane=max(-.39,min(.39,fract(a*2.78+.43)-.50));
  float grain=noise2d(vec2(a*11.5,h*97.));
  float panel=smoothstep(.394,.481,abs(fract(a*2.78+.43)-.50));
  float ledge=.198+.036*sin(a*2.0-.39)+.048*hash2d(vec2(rib,1.4));
  float below=1. - smoothstep(ledge-.007,ledge+.030,h);
  vec3 painted=mix(vec3(.117,.184,.298),vec3(.258,.348,.443),grain*.56+.18*lamp);
  c=mix(c,painted,below*.82);
  c=mix(c,vec3(.071,.095,.167),panel*below*.88);
  float ruled=(1. - smoothstep(.006,.016,abs(h-ledge+.011)))*.57;
  c=mix(c,vec3(.401,.470,.492),ruled);
  float warm=1. - smoothstep(.017,.030,abs(h-.481-.014*sin(4.0*a)));
  c+=vec3(.292,.161,.087)*warm*lamp*.54;
  float finegrain=noise2d(vec2(a*103.3,h*154.6));
  c*=.944+.108*finegrain+.027*pane;
`;

export const createWorld=arena({
  name:"Tool Box",landscape:()=>panorama("Tool Box",blueprint,workroom),furniture:machineShop,glow:.14,
  light(){
    look.uKey.value.set(-.452,.742,.492).normalize();
    look.uKeyColor.value.setRGB(1.19,1.16,1.044);
    look.uFillUp.value.setRGB(.36,.44,.65);
    look.uFillDown.value.setRGB(.207,.242,.331);
    look.uFront.value.setRGB(.34,.38,.434);
    look.uRimColor.value.setRGB(1.09,1.32,1.51);
    look.uHazeColor.value.setRGB(.248,.381,.504);
    look.uHazeKey.value.setRGB(.463,.498,.539);
    look.uHaze.value.set(.0042,28,.41);
    look.uSkyLow.value.setRGB(.31,.43,.51);
    look.uSkyHigh.value.setRGB(.10,.20,.36);
    look.uShadeTint.value.setRGB(.924,.974,1.071);
    look.uLightTint.value.setRGB(1.02,1.047,1.057);
    look.uGrade.value.set(1.081,1.048,.16,1);
    look.uShadeInk.value.set(.036,.053,.101,.106);
  },
});
