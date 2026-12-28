/** Craggy cocoa, whipped-cream boulders and familiar sandwich wafers. */
import { Mesh } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { bakeryMaterial } from "./surfaces.ts";

export const tint=(c:string,k=0):Style=>({c,k});
const TAU=2*Math.PI, DARK="#5f302a", TOAST="#a76b4b", MILK="#ffe1ad", JAM="#a86171";
const strata=["#5b3440","#723b3c","#884735","#734340","#9b5d49","#7b4445","#b16d4c","#a4614d","#ac704c"];
const cream=["#efcba9","#f8d5a5","#f5d5b8","#e9b58e"];
const points=(n:number,f:(a:number)=>V3)=>Array.from({length:n},(_,i)=>f(TAU*i/n));

function cliff(f:Forge,x:number,z:number,yaw:number,w:number,d:number,h:number,seed:number,low:boolean,distant=false){
  f.place(spot(x,distant?-1.10:-.035,z,yaw));
  const cols=low?10:19,rows=low?7:10;
  const profile=[1.03,.95,.98,.83,.84,.67,.67,.46,.24,.012];
  const colors=distant?["#654244","#77484c","#88534f","#995e52","#a96958","#bb7e60"]:strata;
  const hull:V3[][]=[], cap=.14+.23*(.5+.5*Math.sin(seed*2.42));
  for(let j=0;j<rows;j++){
    const k=j/(rows-1),step=Math.round(k*(profile.length-1)), r=profile[step]+cap*k**4;
    hull.push(Array.from({length:cols},(_,i):V3=>{
      const angle=TAU*i/cols, c=Math.cos(angle),s=-Math.sin(angle);
      const crumble=(Math.sin(i*2.7+seed)*.12+Math.sin(i*1.3+j*.45)*.12)*r;
      const basalt=1+crumble-.022*Math.cos(j*2.8+(i%2)*3);
      const neck=Math.sin(k*1.4+seed)*(.16+w*.055);
      const high=k*h+Math.sin(angle*2.1+seed)*k*(.31+k*.40)+.11*Math.cos(i+k*7.3+seed)*k;
      return [c*w*.5*r*basalt+neck,high,s*d*.5*r*basalt + .24*Math.sin(k*3.+seed)*k];
    }));
  }
  const top=hull.at(-1)!;
  hull.push(top.map(([x0,y0,z0])=>[x0*.62,y0+.10,z0*.66]),top.map(()=>[0,h+.20,0]));
  f.net(hull,(j)=>tint(colors[Math.min(colors.length-1,Math.floor(j*(colors.length-1)/(rows-1)))]),true);
  const n=distant?0:low?3:7;
  for(let i=0;i<n;i++){
    const a=(i+.3)*TAU/n,k=.24+(i%5)*.115,c=i%2?"#70423a":"#4d2b2d";
    const r=(profile[Math.round(k*(profile.length-1))]+cap*k**4)*.408;
    f.egg([w*Math.cos(a)*r,k*h,d*Math.sin(a)*r],[.27+i%2*.09,.22,.17],tint(c),low?6:10,5,.54);
  }
}

function meringue(f:Forge,s:Solid,i:number,low:boolean){
  const [x,,z]=s.pos;
  f.place(spot(x,0,z,-s.turn));
  const spread=1.42, tall=s.h,pip=low?14:28, rows=low?8:18;
  const grid:V3[][]=[];
  for(let j=0;j<rows;j++){
    const k=j/(rows-1),r=spread*(1-k)**.66*(.93+.10*Math.sin(k*2.7));
    grid.push(Array.from({length:pip},(_,i):V3=>{
      const a=TAU*i/pip,co=Math.cos(a),si=-Math.sin(a), scallop=1+.12*Math.sin(a*8+k*5);
      return [co*r*scallop + k*k*.40, k*tall+.09*Math.sin(a*8+k*5)*(1-k),si*r*scallop*.80];
    }));
  }
  f.net(grid,(j,k)=>tint(cream[Math.floor((k+(i%2)*4)/2)%cream.length],1),true);
  f.egg([.42,tall-.07,0],[.21,.30,.19],tint("#fff0c6",1),low?8:13,7);
  for(const s of [-1,1])f.egg([s*.78,.16,.69],[.45,.25,.48],tint(cream[i%cream.length],1),low?7:11,7,.72);
}

function sandwich(f:Forge,x:number,z:number,yaw:number,y:number,scale:number,low:boolean,withJam:boolean){
  f.place(spot(x,y,z,yaw,scale));
  const n=low?10:28;
  const sheet=[[.10,.01],[1.23,.02],[1.37,.064],[1.42,.119],[1.39,.20],[1.29,.245],[1.23,.256],[.05,.263]] as const;
  f.lathe(sheet,n,(i)=>tint(i===2?TOAST:i%2?"#885349":DARK));
  f.lathe([[.09,.24],[1.18,.25],[1.26,.32],[1.27,.45],[1.19,.52],[.1,.55]],n,(i)=>tint(withJam&&i===2?JAM:MILK,1));
  f.place(spot(x,y+.49*scale,z,yaw+.06,scale));
  f.lathe(sheet,n,(i)=>tint(i===2?"#b77858":i%2?"#8d5143":"#6c3d34"));
  for(let i=0;i<(low?6:14);i++){
    const a=i*TAU/(low?6:14);
    f.egg([Math.sin(a)*1.02,.263,Math.cos(a)*1.02],[.11,.026,.115],tint(i%2?"#b67b5c":"#754738"),low?6:7,low?3:4,.55);
  }
  f.tube(points(n,a=>[Math.sin(a)*.66,.267,Math.cos(a)*.66]),.031,5,tint(TOAST),true);
}

function rim(f:Forge,low:boolean){
  const n=low?56:110;
  f.place();
  f.lathe([[18.2,-1.30],[22.41,-1.24],[23.89,-.92],[24.22,-.60],[24.01,-.201],[23.62,-.012]],n,(i)=>tint(["#603c41","#5c322d","#8f5043","#a0604f","#b47858"][i]));
  f.tube(points(n,a=>[23.91*Math.sin(a),-.43+.060*Math.cos(a*11),23.91*Math.cos(a)]),.052,6,tint("#b57d64"),true);
}

export function createCanyon(spec:WorldSpec,low:boolean){
  const bank=new Forge(.55,low),f=new Forge(.27,low);
  rim(bank,low);
  for(const [i,s] of spec.solids.entries()){
    const [x,,z]=s.pos;
    if(s.look==="cocoa")cliff(bank,x,z,-s.turn,4.0,2.15,s.h,i,low);
    if(s.look==="creamrock")meringue(f,s,i,low);
    if(s.look==="waferrock"){
      sandwich(f,x,z,i*.62,0,1.03,low,i%2===0);
      sandwich(f,x+.09,z-.041,i*.77,.75,.96,low,i%2!==0);
    }
  }
  for(let i=0;i<(low?11:21);i++){
    const a=(i+.23)*TAU/(low?11:21),r=26.5+(i%4)*4.65;
    cliff(bank,Math.sin(a)*r,Math.cos(a)*r,a+.34,7.9+(i%4)*2.3,5.3+i%4,5.3+(i%6)*1.08,1.67*i,low,true);
  }
  for(const s of [-1,1]){
    for(let i=0;i<(low?3:4);i++)sandwich(f,s*(13.96+i*.8),-11.3-i*1.7,1.2+s*i*.28,0,.67+i*.10,low,i%2===0);
    for(let i=0;i<5;i++){
      const z=-10.12+i*4.2,x=s*(10.8+1.48*Math.sin(z*.284)-Math.cos(z*.2)*1.52);
      f.place(spot(x,0,z,s*.41));
      f.lathe([[.03,.008],[.57,.021],[.68,.061],[.64,.11],[.59,.155],[.08,.18]],low?10:17,(j)=>tint(j<3?"#a5654e":"#c88a63"));
    }
  }
  for(let i=0;i<(low?32:84);i++){
    const a=(i+.1)*2.399964,r=7.7+(i%24)*.64,x=Math.sin(a)*r,z=Math.cos(a)*r,scale=.11+(i%9)*.038;
    f.place(spot(x,0,z,a));
    f.egg([0,.036,0],[scale*1.8,scale*.64,scale*1.21],tint([TOAST,DARK,"#bd8666","#996947",MILK][i%5],i%5===4?1:0),8,5,.59);
  }
  const material=bakeryMaterial(),cliffs=new Mesh(bank.done(),material),details=new Mesh(f.done(),material);
  cliffs.name="cocoa hoodoos and canyon ledges";details.name="meringue and sandwich wafers";
  drawSectors(cliffs);drawSectors(details);
  return {cliffs,details,dispose(){cliffs.geometry.dispose();details.geometry.dispose();material.dispose();}};
}
