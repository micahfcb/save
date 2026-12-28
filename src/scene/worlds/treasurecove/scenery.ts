/** Sunlit cove rocks, rope-wrapped barrels and wind-bent palms. */
import { Mesh } from "three";
import type { V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { coveMaterial } from "./surfaces.ts";

export const tint=(c:string,k=0):Style=>({c,k});
const TAU=Math.PI*2,WOOD="#a07053",GOLD="#d8af71",ROPE="#ead0a3";
const round=(n:number,f:(a:number)=>V3):V3[]=>Array.from({length:n},(_,i)=>f(i*TAU/n));

export function palm(f:Forge,x:number,y:number,z:number,size:number,yaw:number,low:boolean){
  f.place(spot(x,y,z,yaw,size));
  const trunk:V3[]=[[-.25,.015,0],[-.17,.57,-.02],[-.05,1.17,-.01],[.08,1.74,.045],[.25,2.26,.12],[.45,2.82,.21],[.62,3.08,.25]];
  f.tube(trunk,t=>.19-.088*t,low?7:10,tint("#ad7a58"));
  for(let i=1;i<trunk.length-1;i+=low?2:1){
    const [tx,h,tz]=trunk[i],r=.218-.014*i;
    f.tube(round(low?7:13,a=>[tx+Math.sin(a)*r,h+.035*Math.sin(a),tz+Math.cos(a)*r]),.023,5,tint("#8f624d"),true);
  }
  const leaves=low?5:8, points=low?6:11;
  for(let i=0;i<leaves;i++){
    const a=i*TAU/leaves+.21,dx=Math.sin(a),dz=Math.cos(a),sideX=dz,sideZ=-dx,width=.22+(i%3)*.049,reach=1.42+(i%4)*.17;
    const frond:V3[][]=[];
    for(let j=0;j<points;j++){
      const k=j/(points-1),arc=Math.sin(k*Math.PI),deep=.42*arc-k*k*.65+i%2*.08,span=width*arc*(j%2===0?1.08:.72);
      const u=.62+dx*reach*k,v=.25+dz*reach*k;
      frond.push([[u-sideX*span,3.08+deep-.035,v-sideZ*span],[u,3.12+deep,v],[u+sideX*span,3.08+deep-.035,v+sideZ*span]]);
    }
    f.net(frond,(_n,k)=>tint(k===1?"#9ccc69":i%2?"#4f9b6d":"#77b669",1));
  }
  for(let i=0;i<3;i++)f.egg([.44+i*.18,2.93+(i%2)*.10,.37-(i%2)*.16],[.129,.143,.13],tint("#9a694e"),low?7:11,7);
}

export function rock(f:Forge,x:number,y:number,z:number,w:number,d:number,h:number,seed:number,yaw:number,low:boolean,violet=false){
  f.place(spot(x,y,z,yaw));
  const layers=low?6:8, cols=low?10:16, base=violet?["#696781","#8883a5","#9d96b4","#b3a6be"]:["#668081","#91a8a5","#b0bdb0","#d0c8ae"];
  const loft:V3[][]=[];
  for(let j=0;j<layers;j++){
    const t=j/(layers-1),r=1-.45*t-.50*t**5;
    loft.push(Array.from({length:cols},(_,i):V3=>{
      const a=i*TAU/cols,noise=.18*Math.sin(a*3+seed)+.14*Math.cos(a*5+j*.39+seed);
      const k=r*(1+noise);
      return [Math.cos(a)*k*w*.50+.22*t*Math.cos(seed),h*t+.30*Math.sin(a*2+seed)*t,-Math.sin(a)*k*d*.50+.28*t*Math.sin(seed)];
    }));
  }
  loft.push(loft[layers-1].map(()=>[.10,h+.13,.08]));
  f.net(loft,(j,i)=>tint(base[Math.min(3,Math.floor(j*4/layers)+(i%6===2?1:0))],1),true);
}

function barrel(f:Forge,x:number,z:number,i:number,low:boolean){
  f.place(spot(x,0,z,.45*i));
  const n=low?13:23;
  f.lathe([[.04,.01],[1.06,.016],[1.26,.06],[1.40,.38],[1.42,.91],[1.30,1.29],[1.16,1.43],[.04,1.44]],n,(j)=>tint(j===3?"#ad7951":"#bd8e5d"));
  for(const h of [.24,1.09]){
    const r=h<.4?1.334:1.378;
    f.tube(round(n,a=>[r*Math.sin(a),h,r*Math.cos(a)]),.060,7,tint("#737f7a",2),true);
    f.tube(round(n,a=>[r*Math.sin(a),h+.08,r*Math.cos(a)]),.022,5,tint(GOLD,2),true);
  }
  for(let k=0;k<n;k+=2){
    const a=k*TAU/n,d=Math.sin(a),c=Math.cos(a);
    f.tube([[d*1.275,.174,c*1.275],[d*1.404,.711,c*1.404],[d*1.255,1.31,c*1.255]],.016,5,tint(WOOD));
  }
  f.egg([0,1.447,0],[.16,.058,.16],tint("#906a53"),9,5);
}

export function mooring(f:Forge,x:number,z:number,low:boolean){
  f.place(spot(x,0,z));
  f.lathe([[.06,.018],[.26,.026],[.23,.12],[.17,.15],[.17,1.19],[.21,1.27],[.19,1.36],[.10,1.38]],low?8:14,(i)=>tint(i===4?"#c89661":WOOD));
  for(let k=0;k<4;k++)f.tube(round(low?10:16,a=>[.188*Math.sin(a),1.07+k*.044+Math.sin(a)*.018,.188*Math.cos(a)]),.029,5,tint(ROPE),true);
}

function span(f:Forge,x:number,z:number,width:number,yaw:number,low:boolean) {
  f.place();
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const d of [-1,1])mooring(f,x+d*width*.5*c,z+d*width*.5*s,low);
  f.place(spot(x,0,z,-yaw));
  f.tube(Array.from({length:8},(_,i):V3=>[(i/7-.5)*width,1.14-.48*Math.sin(i*Math.PI/7),0]),.046,low?6:9,tint(ROPE));
}

export function createScenery(spec:WorldSpec,low:boolean){
  const forms=new Forge(.5,low),details=new Forge(.29,low);
  for(const [i,s] of spec.solids.entries()){
    const [x,,z]=s.pos;
    if(s.look==="cove-rock"){
      rock(forms,x,0,z,4.84,2.65,s.h,i,-s.turn,low);
      rock(forms,x+Math.sign(x)*1.6,0,z-.46,2.5,2.17,s.h*.61,i+.8,-s.turn+.23,low);
    }
    if(s.look==="rope-rock"){
      rock(forms,x,0,z,3.58,2.68,s.h,i,-s.turn,low);
      span(details,x+Math.sign(x)*-.59,z-.42,3.5,-s.turn,low);
    }
    if(s.look==="barrel")barrel(details,x,z,i,low);
  }
  for(let i=0;i<(low?12:18);i++){
    const a=(i+.24)*TAU/(low?12:18),r=27.1+(i%5)*2.75;
    rock(forms,Math.sin(a)*r,-.06,Math.cos(a)*r,7.5+i%4*2.21,4.4+i%3*1.39,4.1+i%5*1.32,i*.9,a,low);
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)palm(details,s*(14.3+i*.91),0,-12.1+i*5.26,.56+i%3*.24,i*1.17+s,low);
    for(let i=0;i<2;i++)span(details,s*(10.49+i*3.71),-10.18+i*13.8,3.75,.11+s*.37,low);
  }
  for(let i=0;i<(low?37:70);i++){
    const a=(i+.52)*2.3999,r=10.1+(i%19)*.61,x=Math.sin(a)*r,z=Math.cos(a)*r,k=.07+(i%8)*.024;
    details.place(spot(x,0,z,a)).egg([0,.025,0],[k*1.89,k*.49,k*1.23],tint(["#d5b18c","#cbb3a7","#9b9f93","#efcf9c"][i%4],1),8,5,.63);
  }
  const mat=coveMaterial(),banks=new Mesh(forms.done(),mat),props=new Mesh(details.done(),mat);
  banks.name="rocky cove and shallow offshore reefs";props.name="palm fronds, tied barrels and rope posts";
  drawSectors(banks);drawSectors(props);
  return {banks,props,dispose(){banks.geometry.dispose();props.geometry.dispose();mat.dispose();}};
}
