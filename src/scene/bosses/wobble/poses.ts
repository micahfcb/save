/** The jelly and its fittings share a traveling bounce. The crown can follow an exact landing point. */
import { Matrix4 } from "three";
import type { V3 } from "../../../contract.ts";
import type { MoodName } from "../../bricks/face.ts";
import { gelPoint, STILL, type Gel } from "./gel.ts";
import { BODY_HEIGHT,CROWN_Y,J,JOINT } from "./model.ts";

type Turn=[number,number,number];
export type Bounce={squash?:number;wave?:number;crown?:V3;mask?:boolean};
export type Pose=Turn[] & {gel?:Gel;crown?:V3;mask?:number};
const {PI,sin,cos}=Math;
const clamp=(v:number,min=0,max=1)=>Math.max(min,Math.min(max,v));
const smooth=(v:number)=>{const k=clamp(v);return k*k*(3-2*k);};

export function moodOf(act:string,k=0):MoodName {
  switch(act){
    case "ready":
    case "idle":return "smug";
    case "enter":return "proud";
    case "warn":
    case "windup":return "angry";
    case "hop":
    case "bounce":
    case "echo":
    case "copy":return k<.62?"shout":"proud";
    case "land":
    case "splash":
    case "squash":
    case "squashed":
    case "crown":
    case "crown-hit":
    case "bonk":return "scared";
    case "hit":
    case "wobble":
    case "dizzy":
    case "flying":return "dizzy";
    case "carried":return "scared";
    case "jailed":
    case "sorry":return "sad";
    case "cheer":
    case "swapIn":return "proud";
    case "turned":return "smug";
    default:return "glad";
  }
}

export function pulseOf(act:string,t:number,k:number):number {
  if(act==="land"||act==="squash"||act==="bounce"||act==="echo"||act==="splash")return .58*Math.exp(-t*6.4);
  if(act==="crown"||act==="crown-hit"||act==="bonk"||act==="hit")return .62*sin(PI*clamp(k));
  return 0;
}

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,bounce?:Bounce):Pose {
  const o:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,crown,left,right,cape]=o;
  const run=sin(way*4.8)*fast, beat=sin(time*4.5);
  const g:Gel={squash:1+.031*beat+.02*run,wave:.062+.11*fast,phase:time*(6.1+fast*3.1)};
  o.gel=g;
  o.crown=bounce?.crown;
  o.mask=Number(bounce?.mask??act==="turned");
  head[2]=.063*sin(time*3.65)-.083*run;
  head[1]=.105*sin(time*2.39);
  crown[2]=-.09*beat+.11*run;
  crown[0]=.054*cos(time*3.4);
  left[2]=.13+.34*run;
  right[2]=-.13+.34*run;
  cape[0]=.17+.56*fast+.074*sin(time*6.8);

  switch(act){
    case "enter":{
      const hello=sin(PI*k);
      head[2]=-.17*hello;
      left[2]=1.10*hello;
      right[2]=-.45*hello;
      g.wave=.10+.14*hello;
      break;
    }
    case "warn":
    case "windup":{
      const breath=smooth(k);
      head[0]=.15*breath;
      head[2]=-.093*breath;
      crown[0]=.10*breath;
      g.squash=1-.21*breath;
      g.wave=.14+.18*breath;
      g.phase=t*13.2;
      left[2]=.69*breath;
      right[2]=-.69*breath;
      break;
    }
    case "hop":
    case "bounce":
    case "echo":
    case "copy":{
      const jump=sin(PI*k), launch=sin(PI*clamp(k*1.8));
      g.squash=1+.18*jump-.22*sin(PI*clamp((k-.48)*1.95));
      g.wave=.27+.16*launch;
      g.phase=t*15.5;
      crown[0]=-.18*launch;
      crown[2]=.30*jump*cos(t*7.1);
      head[0]=-.19*jump;
      left[2]=1.12*jump;
      right[2]=-1.14*jump;
      break;
    }
    case "land":
    case "splash":
    case "squash":
    case "squashed":{
      const settle=Math.exp(-t*4.2), spring=sin(t*17.3)*settle;
      g.squash=1-.25*settle+.13*spring;
      g.wave=.21+.18*settle;
      g.phase=t*17.3;
      crown[2]=.34*spring;
      crown[0]=.19*settle;
      head[2]=-.24*spring;
      left[2]=.40+.62*settle;
      right[2]=-.44-.62*settle;
      break;
    }
    case "crown":
    case "crown-hit":
    case "bonk":
    case "hit":{
      const squidge=sin(PI*clamp(k*1.52));
      g.squash=1-.30*squidge;
      g.wave=.18+.42*squidge;
      g.phase=t*18.2;
      crown[0]=.29*squidge;
      crown[2]=-.42*squidge;
      head[2]=.31*squidge;
      head[0]=.137*squidge;
      left[2]=.87*squidge;
      right[2]=-.84*squidge;
      break;
    }
    case "wobble":
    case "dizzy":
      g.squash=.91+.08*cos(t*6.2);
      g.wave=.48;
      g.phase=t*10.4;
      head[2]=.25*sin(t*6);
      crown[2]=-.43*sin(t*7.3);
      crown[1]=.20*cos(t*5.7);
      left[2]=.60;
      right[2]=-.65;
      break;
    case "carried":
    case "flying":
      g.wave=.22;
      g.phase=t*13.1;
      head[2]=.20*sin(t*12.4);
      left[2]=1.26+.31*sin(t*15.8);
      right[2]=-1.27+.31*sin(t*15.8);
      crown[2]=.27*cos(t*11.4);
      break;
    case "jailed":
    case "sorry":
      g.squash=.84+.046*beat;
      g.wave=.15;
      head[0]=.26;
      head[2]=-.21;
      crown[2]=.24;
      break;
    case "kick":
      left[0]=-1.12*sin(PI*clamp(t/.23));
      g.squash=.91+.17*sin(PI*clamp(t/.26));
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0]=right[0]=-1.28;
      g.wave=.32;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.10;
      break;
    case "cheer":
    case "swapIn":
      left[2]=.97+.33*sin(t*12);
      right[2]=-.97+.33*sin(t*12);
      g.squash=1+.12*sin(t*10);
      g.wave=.32;
      crown[2]=.21*sin(t*9);
      break;
  }
  if(bounce?.squash!==undefined)g.squash=clamp(bounce.squash,.54,1.50);
  if(bounce?.wave!==undefined)g.wave=Math.max(g.wave,bounce.wave);
  if(bounce?.crown)g.cap=clamp((bounce.crown[1]-(CROWN_Y-BODY_HEIGHT))/BODY_HEIGHT,.54,1.50);
  return o;
}

const rot=new Matrix4(), pivot=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,target:Pose,soft:number):Gel {
  const g0=now.gel??target.gel??STILL, g1=target.gel??STILL;
  const g=now.gel={squash:g0.squash+(g1.squash-g0.squash)*soft,wave:g0.wave+(g1.wave-g0.wave)*soft,phase:g1.phase,cap:g1.cap};
  const s=now.mask=(now.mask??0)+((target.mask??0)-(now.mask??0))*soft;
  for(const [i,raw] of JOINT.entries()){
    const [x,y,z]=raw, turn=now[i],to=target[i];
    for(const a of [0,1,2])turn[a]+=(to[a]-turn[a])*soft;
    const [xx,yy,zz]=i===J.crown&&target.crown?target.crown:gelPoint(raw,g,BODY_HEIGHT);
    const b=bones[i].makeTranslation(xx,yy,zz)
      .multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]));
    if(i===J.head)b.multiply(rot.makeScale(1+(1-g.squash)*.18,.74+.26*g.squash,1));
    if(i===J.mask){
      const f=Math.max(.0006,s);
      b.multiply(rot.makeScale(f,f,f));
    }
    b.multiply(pivot.makeTranslation(-x,-y,-z));
  }
  return g;
}
