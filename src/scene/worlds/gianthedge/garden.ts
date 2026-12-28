/** Giant damp leaves, terracotta, mushrooms and tiny ladybirds around the loose soil. */
import { Mesh } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { gardenMaterial } from "./surfaces.ts";

const TAU=Math.PI*2;
const LEAVES=["#477a3d","#609044","#70a34d","#558448","#78a055","#8eac66"];
export const ink=(c:string,m=0,k=0):Style=>({c,m,k});
export const ring=(n:number,at:(a:number)=>V3):V3[]=>Array.from({length:n},(_,i)=>at(i*TAU/n));
export const span=(n:number,at:(k:number)=>V3):V3[]=>Array.from({length:n+1},(_,i)=>at(i/n));

export function blade(f:Forge,high:number,width:number,bend:number,lean:number,color:string,low:boolean,move=0) {
  const n=low?8:13;
  const at=(t:number,u:number):V3=>{
    const w=(.032+Math.sin(t*Math.PI)**.65*.97) * width;
    return [u*w+Math.sin(t*5.1)*.12, high*t-bend*t*t*t+Math.cos(t*5.3)*u*w*.14,lean*t*t+.045*u*u];
  };
  f.net(Array.from({length:n+1},(_,i)=>[-1,-.48,0,.48,1].map(u=>at(i/n,u))),(i,j)=>ink(j===2 ? "#94b85b" : color,move*(i/n)**1.5));
}

function hedge(f:Forge,s:Solid,i:number,low:boolean) {
  const [x,,z]=s.pos, pose=spot(x,0,z,-s.turn);
  const shades=["#5d8840","#6c9c48","#759c42","#80a44c"];
  f.place(pose).brick([0,2.02,0],[3.65,4.05,1.25],.43,ink(shades[i%4]));
  for(let j=0;j<(low?10:20);j++){
    const a=j*2.39996, col=shades[(j+i)%shades.length], radius=.25+j%4*.09;
    const u=Math.sin(a)*1.58,v=.45+(j*.43)%3.23, depth=.56+Math.cos(a)*.34;
    f.egg([u,v,depth],[radius*1.24,radius*.96,radius],ink(col),low?7:10,low?5:6,.77,.78);
  }
  for(let j=0;j<7;j++){
    const u=(j-3)*.55, v=3.84+Math.sin(j*1.8+i)*.26;
    f.egg([u,v,Math.cos(j)*.25],[.67,.52,.72],ink(shades[(i+j)%4]),low?8:13,low?6:9,.82,.85);
  }
}

function pot(f:Forge,s:Solid,i:number,low:boolean){
  const [x,,z]=s.pos, base=spot(x,0,z,-s.turn), n=low?15:27;
  f.place(base).lathe([[.05,.10],[.94,.12],[1.07,.30],[1.28,1.74],[1.45,1.87],[1.45,2.14],[1.34,2.27],[1.11,2.19],[1.06,1.94]],n,(j)=>ink(j>3?"#dd9b68":"#c88157"));
  f.egg([0,2.05,0],[1.10,.14,1.06],ink("#694633"),n,6);
  for(const y of [.34,1.88,2.13]){
    const r=y<1?.98:1.41;
    f.tube(ring(n,a=>[Math.sin(a)*r,y,Math.cos(a)*r]),.045,5,ink("#e5a679"),true);
  }
  for(let j=0;j<5;j++){
    f.place(base.clone().multiply(spot(Math.cos(j)*.42,2.04,Math.sin(j)*.38,j*1.26+i)));
    blade(f,1.61+j%3*.21,.42,.33,.95,LEAVES[(j+i)%LEAVES.length],low);
  }
}

function mushroom(f:Forge,s:Solid,i:number,low:boolean){
  const [x,,z]=s.pos,n=low?19:32, red=["#db8065","#c98287","#d96c64","#dc8b77"][i%4];
  f.place(spot(x,0,z,i*.73));
  f.lathe([[.06,.02],[.59,.055],[.65,.22],[.48,.43],[.40,.83],[.56,.93]],n,ink("#ead2a1"));
  f.lathe([[.15,.77],[.77,.80],[1.22,.87],[1.46,1.03],[1.36,1.24],[1.09,1.47],[.72,1.63],[.26,1.69],[.012,1.70]],n,(j)=>ink(j<3?"#f4c6a4":red));
  for(let j=0;j<7;j++){
    const a=j*2.39996,r=.37+j*.112;
    f.egg([Math.sin(a)*r,1.67-.42*r*r,Math.cos(a)*r],[.17+j%3*.023,.037,.14+j%2*.04],ink("#fff0c9"),low?7:11,6,.74);
  }
}

function ladybird(f:Forge,x:number,z:number,yaw:number,lo:boolean){
  f.place(spot(x,.12,z,yaw));
  f.egg([0,.21,0],[.43,.33,.53],ink("#cf5546"),lo?12:19,lo?8:12);
  f.egg([0,.17,.53],[.27,.19,.20],ink("#422d2a"),lo?10:15,7);
  f.tube([[0,.43,.34],[0,.55,.0],[0,.48,-.36]],.028,5,ink("#693836"));
  for(const s of [-1,1]){
    for(const [u,y,v,r] of [[.19,.47,.17,.071],[.34,.34,-.03,.073],[.18,.42,-.30,.078]]) f.egg([s*u,y,v],[r,.024,r],ink("#4a302b"),lo?6:9,5);
    f.tube([[s*.14,.27,.57],[s*.23,.40,.68],[s*.29,.47,.73]],.027,5,ink("#5c4430"));
    f.egg([s*.12,.21,.681],[.032,.03,.032],ink("#fff2d3"),6,4);
  }
}

function fence(f:Forge,low:boolean){
  for(let i=0;i<22;i++){
    const x=(i-10.5)*2.76, y=5.7+Math.sin(i*.93)*.16, z=-28.4+Math.sin(i*.32)*.8;
    const frame=spot(x,0,z,0,1,0,.035*Math.sin(i));
    f.place(frame).brick([0,y*.48,0],[2.63,y*.98,.4],.12,ink(i%2?"#cdb18b":"#c4a980"));
    f.egg([0,y*.96,0],[1.28,.51,.19],ink(i%2?"#cdb18b":"#c4a980"),low?8:13,7,.67,.66);
    f.egg([.86,3.91,.231],[.078,.078,.037],ink("#846849"),6,5);
    if(!low) f.tube([[-.69,.61,.215],[-.56,2.16,.215],[-.66,3.55,.215],[-.59,5.06,.215]],.028,4,ink("#bea680"));
  }
  for(const y of [1.09,3.63])f.place().brick([0,y,-28.11],[60.7,.39,.43],.08,ink("#aa895b"));
}


function hollyhock(f:Forge,x:number,z:number,i:number,low:boolean) {
  const high=5.5+(i%3)*.58, color=i%2?"#bd889a":"#ad91b9", cup=i%2?"#e5b0af":"#d1b2c4";
  f.place(spot(x,0,z,i*.30));
  f.tube([[0,0,0],[.13,2.35,.23],[.27,high-.84,.17],[-.06,high,0]],(k)=>.135-.071*k,low?6:9,ink("#598451"));
  for(let j=0;j<4;j++){
    const side=j%2?1:-1,y=high-1.50+j*.52,u=side*(.29+(j%3)*.11);
    f.egg([u,y,.15],[.42,.37,.27],ink(color),low?8:13,low?6:9);
    for(let k=0;k<5;k++){
      const a=k*TAU/5;
      f.egg([u+Math.sin(a)*.28,y+Math.cos(a)*.28,.254],[.245,.236,.122],ink(cup),low?6:10,low?5:7,.78);
    }
    f.egg([u,y,.39],[.139,.135,.055],ink("#e4ba64"),8,6);
  }
}

export function createGarden(spec:WorldSpec,low:boolean){
  const f=new Forge(.75,low), moving=new Forge(.58,low);
  spec.solids.forEach((s,i)=>{
    if(s.look==="hedge")hedge(f,s,i,low);
    if(s.look==="pot")pot(f,s,i,low);
    if(s.look==="mushroom")mushroom(f,s,i,low);
  });
  fence(f,low);
  for(let i=0;i<25;i++){
    const a=i*TAU/25,r=23.5+(i%4)*1.72,x=Math.sin(a)*r,z=Math.cos(a)*r;
    f.place(spot(x,-.7,z,a));
    f.egg([0,2.2,0],[3.7,2.8+(i%4)*.56,2.1],ink(LEAVES[i%LEAVES.length]),low?11:18,low?7:11,.74,.76);
    for(let j=0;j<(low?3:5);j++){
      const face=a+.54*j, xx=x+Math.cos(a)*(j-1.9)*.81, zz=z-Math.sin(a)*(j-1.9)*.85;
      moving.place(spot(xx,0,zz,face,j%2?.87:1.05,0,(-1+j*.42)*.17));
      blade(moving,5.5+(i+j)%4*.67,.49+(.14*j)%1,.58,1.44,LEAVES[(i+j)%LEAVES.length],low,1);
    }
  }
  for(let i=0;i<34;i++){
    const a=i*2.39996,r=12.1+(i*.69)%9.5,x=Math.sin(a)*r,z=Math.cos(a)*r;
    const n=low?2:3;
    for(let j=0;j<n;j++){
      moving.place(spot(x+j*.22,0,z,a+j*1.75));
      blade(moving,.51+i%5*.13,.12+j*.032,.04,.35,LEAVES[(i+j)%LEAVES.length],low,.35);
    }
    f.place(spot(x-.23,.12,z+.20,a));
    f.egg([0,0,0],[.31,.16,.24],ink(i%2?"#bf9e7d":"#b8ac8b"),6,5,.73);
  }
  for(const [i,[x,z]] of [[-10.6,5.8],[9.1,9.2],[-9.4,-4.1],[11.4,-7.1],[-13,-10],[14,-10]].entries()){
    const direction=i*2.21;
    ladybird(f,x,z,direction,low);
    f.place(spot(x-.86,0,z-.34,direction));
    f.egg([0,.26,0],[.25,.32,.24],ink("#bde7b0",0,3),low?9:15,low?7:11);
  }
  for(const [i,[x,z]] of [[-18,-22.7],[-11.4,-21.5],[10.9,-22.1],[17.1,-24.6]].entries())hollyhock(f,x,z,i,low);
  const props=new Mesh(f.done(),gardenMaterial()), blades=new Mesh(moving.done(),gardenMaterial(true));
  props.name="garden clay and hedges";blades.name="garden waving leaves";
  drawSectors(props); drawSectors(blades);
  return {props,blades,dispose(){props.geometry.dispose();props.material.dispose();blades.geometry.dispose();blades.material.dispose();}};
}
