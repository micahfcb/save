/** A rehearsed twirl gives way to a tug and a flying sugar skirt. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose=[number,number,number][] & {skirt?:number};
const {sin,cos,PI}=Math;
const clip=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{const p=clip(x);return p*p*(3-2*p);};

export function pose(act:string,t:number,k:number,way:number,fast:number,time:number,skirt?:number,angle=0):Pose{
  const out:Pose=JOINT.map(()=>[0,0,0]);
  const [body,head,left,right,near,far,cape,pinafore]=out;
  const step=sin(way*3.67)*fast, sway=sin(time*2.55);
  body[0]=.026*cos(time*2.2)+.055*fast;
  body[2]=.054*sway+.075*step;
  head[1]=.058*sin(time*1.83);
  head[2]=-.05*sway;
  left[0]=-.31-.45*step;right[0]=-.30+.45*step;
  left[2]=.69;right[2]=-.67;
  near[0]=.47*step;far[0]=-.47*step;
  cape[0]=-.24-.18*fast;
  pinafore[1]=angle;
  pinafore[2]=-.042*sway;

  switch(act){
    case "enter":
    case "cheer": {
      const rise=sin(PI*k);
      body[1]=.25*rise;
      left[2]=.89+.62*rise;right[2]=-.80-.59*rise;
      head[0]=-.061*rise;
      near[1]=-.22*rise;far[1]=.23*rise;
      break;
    }
    case "find":
      body[1]=-.11;
      head[1]=.21;
      right[0]=-.81;right[2]=-.55;
      left[2]=.37;
      break;
    case "walk":
      body[2]+=.055*sin(t*3.59);
      left[2]=1.06;right[2]=-.91;
      near[1]=-.10;far[1]=.14;
      break;
    case "recover":
    case "miss":
      body[0]=.15;
      body[2]=.19*sin(t*7.7);
      head[2]=-.17*sin(t*7.7+.67);
      left[2]=1.28;right[2]=-1.17;
      near[0]=.14;far[0]=-.11;
      break;
    case "ready":
      body[0]=.128;
      body[2]=-.067;
      head[0]=.161;
      left[0]=-.823;right[0]=-.791;
      left[2]=.41;right[2]=-.37;
      break;
    case "tug":
      body[0]=-.22;
      head[0]=.078;
      left[0]=-1.09;right[0]=-1.19;
      left[2]=.22;right[2]=-.22;
      pinafore[2]=.12*sin(t*8.4);
      break;
    case "unwind":
      body[0]=-.16*sin(PI*k);
      body[2]=-.175*sin(t*6.7);
      head[0]=-.061;
      left[2]=1.42;right[2]=-1.33;
      left[0]=-.49;right[0]=-.39;
      near[0]=-.27*sin(PI*k);
      pinafore[1]+=t*6.1;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[0]=.127*cos(t*4.1);
      body[2]=.23*sin(t*3.77);
      head[2]=-.167*sin(t*3.77+.41);
      left[2]=.96;right[2]=-.88;
      near[0]=.087;far[0]=-.091;
      break;
    case "sorry":
    case "jailed":
      body[0]=.139;
      head[0]=.263;
      left[2]=.17;right[2]=-.16;
      left[0]=right[0]=-.62;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0]=right[0]=-1.54;
      left[2]=.42;right[2]=-.41;
      break;
    case "carry":
    case "catchAndSlam":
      left[0]=right[0]=-2.46;
      break;
    case "kick": {
      const kick=sin(PI*Math.min(1,t/.24));
      far[0]=-1.25*kick;body[0]=.21*kick;
      left[2]+= .51*kick;right[2]-=.41*kick;
      break;
    }
  }
  const release=act==="unwind"?ease(k):act==="dizzy"?1:0;
  out.skirt=clip(skirt??release);
  return out;
}

const r=new Matrix4(),p=new Matrix4(),lift=new Matrix4();
export function bend(bones:Matrix4[],now:Pose,to:Pose,blend:number):void{
  now.forEach((turn,i)=>{
    for(let a=0;a<3;a++){
      const delta=to[i][a]-turn[a];
      turn[a]+=(i===J.skirt&&a===1?Math.atan2(sin(delta),cos(delta)):delta)*blend;
    }
    const [x,y,z]=JOINT[i];
    bones[i].makeTranslation(x,y,z).multiply(r.makeRotationY(turn[1]))
      .multiply(r.makeRotationZ(turn[2])).multiply(r.makeRotationX(turn[0]))
      .multiply(p.makeTranslation(-x,-y,-z));
    if(i!==J.body&&i!==J.legL&&i!==J.legR)bones[i].premultiply(bones[J.body]);
  });
  const prev=now.skirt??0,u=prev+((to.skirt??0)-prev)*blend;
  now.skirt=u;
  if(u<=1e-4)return;
  const scale=Math.max(.001,1-u*1.04);
  const [,height]=JOINT[J.skirt];
  lift.makeScale(scale,scale,scale);
  lift.setPosition(.79*u,height*(1-scale)+.99*Math.sin(u*PI),-.37*u);
  bones[J.skirt].premultiply(lift);
}
