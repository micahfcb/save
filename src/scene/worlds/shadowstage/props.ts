/** Wing flats, brass lanterns, old reels and the track under the moving lamp. */
import { Mesh } from "three";
import type { V3,WorldSpec } from "../../../contract.ts";
import { LENSES } from "../../../worlds/shadowstage.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { stuff } from "../stage/stuff.ts";
import { style } from "./stage.ts";

const TAU=2*Math.PI, BLACK="#302636", BRASS="#ba8851", GOLD="#d0aa68", PLUM="#6f3059", BURGUNDY="#5f253c";
const circle=(n:number,path:(a:number)=>V3):V3[]=>Array.from({length:n},(_,i)=>path(i*TAU/n));

function reel(f:Forge,x:number,z:number,yaw:number,low:boolean){
  f.place(spot(x,0,z,yaw));
  const n=low?15:25;
  f.lathe([[.04,.03],[1.30,.04],[1.37,.10],[1.37,.26],[1.26,.31],[1.07,.34],[1.07,1.00],[1.25,1.04],[1.36,1.11],[1.36,1.33],[1.29,1.41],[.11,1.42]],n,(j)=>style(j===5?"#56435c":"#79616e",j===5?13:2));
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    f.egg([Math.sin(a)*.81,1.417,Math.cos(a)*.81],[.24,.04,.24],style(BLACK),low?8:14,6,.7);
  }
  f.egg([0,1.45,0],[.26,.091,.26],style(BRASS,2),low?8:14,6);
  for(let j=0;j<3;j++)f.tube(circle(n,a=>[Math.sin(a)*1.073,.46+j*.145,Math.cos(a)*1.073]),.018,5,style("#a27a69",2),true);
}

function wing(f:Forge,x:number,z:number,yaw:number,low:boolean,drape=false){
  f.place(spot(x,0,z,yaw));
  const w=drape?3.12:3.67,h=drape?3.10:4.44,d=drape?1.61:.71;
  f.brick([0,h*.50,0],[w,h,d],.17,style(drape?PLUM:BURGUNDY,1));
  for(const k of [-1,1]){
    f.brick([k*w*.50,h*.49,d*.05],[.19,h+.13,d+.23],.061,style(BLACK));
    f.brick([k*w*.51,h*.52,d*.57],[.072,h-.18,.18],.035,style(BRASS,2));
  }
  f.brick([0,h,d*.11],[w+.29,.25,d+.41],.064,style(BLACK));
  const cols=low?24:40, rows:V3[][]=[];
  for(let j=0;j<6;j++){
    const k=j/5;
    rows.push(Array.from({length:cols},(_,i):V3=>{
      const a=i/(cols-1),deep=d*.54+.19*Math.cos(a*TAU*7+.21*k)+.027*Math.sin(a*TAU*3+k*4);
      return [(a-.5)*w*.956,k*h,deep];
    }));
  }
  f.net(rows,(_j,i)=>style(i%4===1?"#8d3556":i%4===2?"#692946":PLUM,1));
  f.tube([[-w*.46,.61,d*.79],[-w*.2,.69,d*.72],[0,.74,d*.76],[w*.3,.82,d*.70],[w*.44,.87,d*.80]],.034,6,style(GOLD,2));
}

function footlamp(f:Forge,x:number,z:number,low:boolean){
  f.place(spot(x,0,z));
  f.lathe([[.02,.02],[.36,.025],[.38,.11],[.21,.15],[.22,.25],[.14,.39],[.01,.44]],low?9:14,(i)=>style(i===4?"#f3a162":BRASS,i===4?4:2));
  f.egg([0,.36,.04],[.129,.113,.097],style("#ffd58a",4),8,5);
}

export function createProps(spec:WorldSpec,low:boolean){
  const f=new Forge(.28,low);
  for(const [i,s] of spec.solids.entries()){
    if(s.look==="reel")reel(f,s.pos[0],s.pos[2],i*.66,low);
    if(s.look==="wing"||s.look==="drape")wing(f,s.pos[0],s.pos[2],-s.turn,low,s.look==="drape");
  }
  for(const side of [-1,1]){
    wing(f,side*15.9,-18.66,-.22*side,low);
    wing(f,side*20.88,-13.4,-.56*side,low,true);
    wing(f,side*23.4,-3.48,-1.19*side,low);
    for(let i=0;i<4;i++)footlamp(f,side*(2.4+i*2.13),-10.97,low);
    for(let i=0;i<3;i++)footlamp(f,side*(9.3+i*1.2),-8.6+i*4.8,low);
  }
  f.place();
  const z=LENSES[0][2], x=LENSES[0][0];
  f.brick([x,.035,z],[12.32,.072,.64],.034,style("#543642"));
  for(const s of [-1,1])f.tube([[x-6.11,.084,z+s*.245],[x+6.11,.084,z+s*.245]],.031,6,style(GOLD,2));
  for(let i=0;i<17;i++)f.brick([x+(i-8)*.731,.061,z],[.092,.053,.51],.019,style("#8b6263",2));
  for(const b of [-1,1])f.brick([x+6.08*b,.13,z],[.29,.28,.91],.054,style(BLACK));
  const mesh=new Mesh(f.done(),stuff({far:true,double:true}));
  mesh.name="shadow theater wings, footlights and projection rail";
  drawSectors(mesh);
  return {mesh,dispose(){mesh.geometry.dispose();mesh.material.dispose();}};
}

export function lampFixture(low:boolean){
  const f=new Forge(0,low), n=low?12:23;
  f.lathe([[.04,.006],[.59,.016],[.69,.054],[.71,.12],[.59,.19],[.37,.22],[.15,.25],[.12,.70]],n,(j)=>style(j%2?BRASS:BLACK,2));
  for(const s of [-1,1]){
    f.brick([s*.41,.20,.22],[.27,.24,.52],.069,style(BLACK));
    f.tube([[s*.28,.34,.17],[s*.42,.61,.14],[s*.45,1.22,-.095]],.078,low?5:8,style(GOLD,2));
    f.egg([s*.49,1.23,-.10],[.10,.109,.11],style(BRASS,2),8,5);
  }
  f.place(spot(0,1.22,.52,0,1,Math.PI*.5));
  f.lathe([[.37,-.58],[.42,-.54],[.51,-.43],[.49,-.32],[.45,.02],[.36,.26],[.26,.42],[.03,.50]],n,(j)=>style(j===0||j===2?GOLD:j<4?BRASS:"#785747",2));
  f.place();
  for(const s of [-1,1]){
    f.brick([s*.246,1.22,.866],[.15,.32,.079],.038,style(BLACK));
    for(let j=0;j<5;j++)f.brick([s*.246,1.14+j*.041,.924],[.099,.016,.08],.008,style(GOLD,2));
  }
  f.tube([[-.18,1.55,.17],[-.16,1.75,.22],[.16,1.75,.22],[.19,1.54,.17]],.041,7,style(BRASS,2));
  return f.done();
}
