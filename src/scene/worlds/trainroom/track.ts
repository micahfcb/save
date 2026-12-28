/** The route and each removable section are built from the same sampled simulation line. */
import { Group,Matrix4,Mesh,Vector3,type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { GAP,GAP_HALF,GAP_MILES,TRACK_END,onTrack } from "../../../sim/trackwork.ts";
import { GAUGE } from "../../bosses/choo/model.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { ink } from "./scenery.ts";
import { toyMaterial } from "./surfaces.ts";

const FASTENERS="#686963", RAIL_TOP="#b5bfc0", RAIL_BASE="#727f82";
export const SHAPE_COLORS=["#78b9bd","#e1b36d","#d16d69"] as const;
const WOOD=["#b18b67","#88664f","#a67d58"];

export const trackAt=(mile:number)=>{
  const point:{pos:V3;heading:number}={pos:[0,0,0],heading:0};
  onTrack(point,mile);
  return point;
};

function build(f:Forge,start:number,end:number,low:boolean,index=-1,local=new Matrix4()){
  const segments=Math.max(3,Math.ceil((end-start)/(low?.55:.27)));
  const across:V3[][]=[];
  const rails:[V3[],V3[]]=[[],[]],feet:[V3[],V3[]]=[[],[]];
  const v=new Vector3();
  const localAt=(x:number,y:number,z:number):V3=>v.set(x,y,z).applyMatrix4(local).toArray();
  for(let j=0;j<=segments;j++){
    const at=trackAt(start+(end-start)*j/segments),[x,y,z]=at.pos, c=Math.cos(at.heading),s=Math.sin(at.heading);
    across.push([-1.03,-.76,.76,1.03].map(a=>localAt(x+c*a,y+.036-Math.abs(a)*.017,z+s*a)));
    for(const [i,side] of [-1,1].entries()){
      const shift=side*GAUGE*.5;
      feet[i].push(localAt(x+c*shift,y+.064,z+s*shift));
      rails[i].push(localAt(x+c*shift,y+.108,z+s*shift));
    }
  }
  f.place();
  f.net(across,(j,i)=>ink((i===0||i===3)?(index<0?"#8d7b64":SHAPE_COLORS[index]):"#918063",1));
  const sleepers=Math.max(2,Math.ceil((end-start)/.49));
  for(let i=0;i<sleepers;i++){
    const mile=start+(i+.50)*(end-start)/sleepers,{pos:[x,y,z],heading}=trackAt(mile);
    f.place(local.clone().multiply(spot(x,y,z,Math.PI-heading)));
    const wood=index<0?WOOD[i%WOOD.length]:SHAPE_COLORS[index];
    f.brick([0,.054,0],[1.90,.092,.226],.027,ink(wood),ink(wood));
    if(!low||i%2===0){
      for(const s of [-1,1])f.brick([s*GAUGE/2,.094,.015],[.232,.036,.159],.010,ink(FASTENERS,2));
    }
    if(y>.20 && (i%2===0||index===2)){
      for(const s of [-1,1]){
        f.brick([s*.86,-y*.50,0],[.114,y+.045,.16],.022,ink(index===2?"#a25c54":"#896249"));
        if(!low)f.tube([[s*.78,-y+.044,-.21],[s*.79,-.028,.16]],.032,5,ink("#ac7d5e"));
      }
    }
  }
  f.place();
  for(const [i,rail] of rails.entries()){
    f.tube(feet[i],.062,low?5:7,ink(RAIL_BASE,2));
    f.tube(rail,.048,low?5:7,ink(RAIL_TOP,2));
  }
}

export function createTrack(low:boolean){
  const fixed=new Forge(.0,low);
  const cuts=[0,...GAP_MILES.flatMap(m=>[m-GAP_HALF,m+GAP_HALF]),TRACK_END];
  for(let i=0;i<cuts.length-1;i+=2)build(fixed,cuts[i],cuts[i+1],low);
  const material=toyMaterial(false), base=new Mesh(fixed.done(),material),root=new Group();
  base.name="fixed rails, ties and bridge approaches";
  root.name="working toy railway";
  root.add(base);
  const parts=GAP_MILES.map((mile,i)=>{
    const at=trackAt(mile),world=spot(...at.pos,Math.PI-at.heading);
    const f=new Forge(0,low);
    build(f,mile-GAP_HALF,mile+GAP_HALF,low,i,world.clone().invert());
    const geometry=f.done(),installed=new Mesh(geometry,material);
    installed.name=`replaceable flanged track ${i+1}`;
    installed.matrix.copy(world);
    installed.matrixAutoUpdate=false;
    root.add(installed);
    return {geometry,installed};
  });
  return {
    root,material,pieces:parts.map(p=>p.geometry) satisfies BufferGeometry[],
    frame(partsState:readonly {act:string}[]|undefined){
      for(const [i,part] of parts.entries())part.installed.visible=partsState?.[GAP+i]?.act!=="open";
    },
    dispose(){
      base.geometry.dispose();material.dispose();
      for(const part of parts)part.geometry.dispose();
      root.clear();
    },
  };
}
