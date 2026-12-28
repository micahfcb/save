/** Hot and cold taps, a steerable toy sailboat and a plug on a beaded chain. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, OctahedronGeometry, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed, matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany } from "../../bricks/many.ts";
import { duckling } from "../../bosses/admiral/model.ts";
import { makeWater } from "./water.ts";

const red="#ec3921",blue="#1174c0",navy="#182c4c",enamel="#fff8d9",gold="#ffb933",brass="#ae6534";
export function createPads(low:boolean){
  const mesh=new Group(),water=makeWater(low),fleet=createMany(duckling(!low),matte({rim:.3,gloss:.51}),6);
  const rig=jointed(28,{gloss:.41,rim:.28}),m=rig.bones,p:Piece[]=[];
  const box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,low?8:18);
  const bead=new SphereGeometry(1,low?4:8,low?3:6),gem=new OctahedronGeometry();
  const ring=new TorusGeometry(1,.118,low?4:6,low?14:24);
  const add=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape:Piece["shape"]=box,glow=0)=>
    p.push({bone,shape,at:[x,y,z],size:[w,h,d],color,glow});
  for(const i of [0,1]){
    const paint=i===0?red:blue;
    add(i,0,.091,0,1.165,.182,1.165,navy,disc);
    add(i,0,.24,0,1.03,.21,1.03,enamel,disc);
    add(i,0,.517,0,.351,.536,.351,brass,disc);
    add(i,0,.703,0,.271,.36,.271,gold,disc);
    const n=i+2;
    add(n,0,0,0,1.68,.187,.221,paint);
    add(n,0,0,0,.222,.191,1.68,paint);
    for(const f of [-1,1]){
      add(n,f*.78,0,0,.252,.218,.251,paint,bead);
      add(n,0,0,f*.78,.252,.218,.251,paint,bead);
    }
    add(n,0,.089,0,.223,.185,.223,enamel,disc);
    if(i===0)add(n,0,.231,0,.138,.214,.138,red,gem);
    else add(n,0,.182,0,.221,.106,.221,blue,bead);
  }
  // Waves only use taps. Skip the boat, plug, rings and foam on the GPU.
  const tapCount=p.reduce((n,o)=>n+(o.shape.index?.count??o.shape.getAttribute("position").count),0);
  // Sloop, with gently overlapping sails and a swallowtail flag.
  add(4,0,.149,0,.747,.371,1.27,red,disc);
  add(4,0,.326,0,.736,.135,1.241,navy,disc);
  add(4,0,.429,0,.652,.089,1.12,enamel,disc);
  add(4,0,1.1,0,.068,1.78,.068,brass,disc);
  for(let j=0;j<7;j++){
    const w=.761-.092*j;
    add(4,-.035-w/2,.639+.16*j,0,w,.164,.068,j===2?gold:enamel);
    add(4,.035+w*.341,.639+.123*j,.079,w*.686,.128,.07,j===3?enamel:blue);
  }
  add(4,.258,1.829,0,.516,.215,.056,red);
  add(5,0,.043,0,.791,.142,.791,navy,disc);
  add(5,0,.186,0,.682,.161,.682,gold,disc);
  add(6,0,.217,0,.559,.41,.559,red,disc);
  add(6,0,.589,0,.298,.3,.29,brass,ring);
  for(let i=7;i<16;i++)add(i,0,0,0,.082,.089,.077,enamel,bead);
  for(let i=16;i<25;i++){
    p.push({shape:ring,bone:i,turn:[-Math.PI/2,0,0],color:i===16?gold:enamel,glow:.62});
  }
  for(let i=25;i<28;i++){
    add(i,0,0,0,.67,.39,.61,"#e8faff",bead);
    add(i,.44,.12,.13,.39,.34,.42,"#cbeaff",bead);
    add(i,-.36,.24,-.08,.37,.37,.39,enamel,bead);
  }
  const bath=new Mesh(piecesOf(p),rig.material);
  bath.frustumCulled=false;
  mesh.add(bath,water.mesh,fleet.mesh);
  const size=new Vector3();
  function show(s:GameState,time:number){
    const b=s.boss,active=b?.id==="admiral"&&!!b.parts;
    const parts=(active?b.parts:s.idea?.parts)??[];
    mesh.visible=parts.length>0&&(!active||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    for(const a of m)a.makeScale(0,0,0).setPosition(0,-40,0);
    const plug=parts.find(p=>p.id==="plug");
    const level=active?b.x.water:0;
    bath.geometry.setDrawRange(0,active?Infinity:tapCount);
    water.mesh.visible=active;
    if(active)water.show(time,level||0,b.act==="drain"?1:0,plug?.pos[0]??0,plug?.pos[2]??0);
    let tap=0,mark=16,foam=25;
    for(const p of parts){
      if(p.act==="off")continue;
      const [x,y,z]=p.pos;
      if(p.id==="tap"&&tap<2){
        m[tap].makeTranslation(x,y,z);
        m[tap+2].makeRotationY(p.act==="open"?time*3.2:.42).setPosition(x,y+.886,z);
        tap++;
      }
      if(p.id==="boat")m[4].makeRotationY(Math.PI-p.heading).setPosition(x,y+.025*Math.cos(time*4),z);
      if(p.id==="plug"){
        m[5].makeTranslation(x,.047,z);
        m[6].makeTranslation(x,y,z);
        for(let j=0;j<9;j++){
          const f=(j+1)*.1;
          m[j+7].makeTranslation(x+.26*Math.sin(f*Math.PI),.17+(y+.59)*f,z+.12);
        }
      }
      if(p.act==="foam"&&foam<28){m[foam++].makeTranslation(x,y+.09+Math.sin(4*time+x)*.045,z);continue;}
      if((p.id==="guide"||p.id==="pad")&&mark<25){
        const k=.91+.084*Math.sin(time*5);
        m[mark++].makeScale(k,k,k).setPosition(x,y+.112,z);
      }
    }
    const flock=parts.filter(p=>p.id==="duck"&&p.act!=="off");
    fleet.mesh.visible=flock.length>0;fleet.mesh.count=Math.min(6,flock.length);
    fleet.show(flock,(_p,a,i)=>{
      a.makeRotationY(Math.PI).scale(size.setScalar(.84)).setPosition(0,.042*Math.sin(time*6+i),0);
    });
  }
  return {mesh,show,dispose(){bath.geometry.dispose();rig.material.dispose();fleet.dispose();water.dispose();mesh.clear();}};
}

