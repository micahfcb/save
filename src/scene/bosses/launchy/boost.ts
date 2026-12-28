/** Avatar thrust and landing rings follow the actual jump in the simulator. */
import { Group,Mesh,RingGeometry,SphereGeometry,Vector3 } from "three";
import type { PowerShot,V3 } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf } from "../../bricks/pieces.ts";
import { createFlightTrail,createPlume } from "./effects.ts";
import { draw,face,J,JOINTS,rocketMaterial,PAINT } from "./model.ts";

const FLAT=[-Math.PI/2,0,0] as const;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

export function boostPose(s:PowerShot){
  const progress=clamp(s.t/Math.max(.001,s.dur));
  const prime=s.act==="prime",boost=s.act==="boost",land=s.act==="land",fade=s.act==="fade";
  return {prime,boost,land,fade,progress,heat:prime ? .19+.12*progress : boost ? .71+.29*Math.sin(progress*Math.PI) : 0};
}

export function createHop(fine:boolean){
  const root=new Group(), flame=createPlume(fine), stream=createFlightTrail(fine);
  const waves=[0,1].map((i)=>new Mesh(piecesOf([
    {shape:new RingGeometry(i ? .82 : .91,i ? .85 : 1,fine?72:38),turn:FLAT,color:i?"#efac72":"#ffce77",glow:i ? .32 : .54},
  ]),matte({rim:.39,gloss:.28})));
  const n=fine?29:15, scale=new Vector3();
  const embers=createMany(piecesOf([{shape:new SphereGeometry(1,fine?11:8,7),size:[1,1,.82],color:"#ffe3bd",glow:.47}]),matte({rim:.5,gloss:.25}),n);
  const rays=Array.from({length:n},(_,i)=>({n:i,pos:[0,0,0] as V3}));
  for(let i=0;i<n;i++)embers.color(i,["#ffe197","#ffd597","#f6b1a0","#b3ebef"][i%4]);
  embers.mesh.name="Landing spark ring";
  embers.mesh.renderOrder=4;
  for(const w of waves){w.material.transparent=true;w.material.depthWrite=false;w.frustumCulled=false;w.renderOrder=2;}
  root.name="Launchy's short rocket hop";
  root.add(flame.root,stream.root,...waves,embers.mesh);
  return {
    root,
    frame(s:PowerShot|undefined,dt:number,time:number,reduced:boolean){
      const p=s&&boostPose(s), priming=!!p?.prime,jump=!!p?.boost,down=!!p?.land||!!p?.fade;
      const point=s?.pos;
      const yaw=Math.PI-(s?.heading??Math.PI);
      const intensity=s&&p?p.heat:0;
      flame.root.position.set(point?.[0]??0,point?Math.max(.12,point[1]+.09):0,point?.[2]??0);
      flame.root.rotation.set(jump?-.39:0,yaw,0);
      const size=jump?Math.min(.51,.17+(point?.[1]??0)*.23):.22;
      flame.root.scale.set(size,size,size);
      flame.frame(reduced?intensity*.42:intensity,time);
      stream.frame(point??[0,0,0],dt,time,jump&&!reduced);
      for(const [i,w] of waves.entries()){
        w.visible=!!s&&(down||priming);
        if(!s||!p||!w.visible)continue;
        const spread=priming ? .31+.18*p.progress : s.r*(i ? .76 : 1);
        w.position.set(s.pos[0],.04+i*.009,s.pos[2]);
        w.scale.setScalar(Math.max(.04,spread));
        w.material.opacity=priming ? .42*(1-p.progress*.39) : p.fade ? .24*(1-p.progress) : .57*(1-.6*p.progress);
      }
      embers.mesh.visible=!!s&&down&&!reduced;
      if(embers.mesh.visible&&s&&p){
        const phase=p.fade?1:p.progress, tail=p.fade?1-p.progress:1;
        for(const ray of rays){
          const a=ray.n*2.39996+yaw,d=s.r*(.52+.36*((ray.n%9)/8));
          ray.pos[0]=s.pos[0]+Math.sin(a)*d;
          ray.pos[1]=s.pos[1]+.12+Math.sin(phase*Math.PI)*(.23+(ray.n%7)*.069);
          ray.pos[2]=s.pos[2]+Math.cos(a)*d;
        }
        embers.show(rays,(r,m)=>{
          const a=r.n*2.39996,k=(.064+.031*(r.n%4))*(1-.61*phase)*tail;
          m.makeRotationZ(a).scale(scale.set(k,k*1.51,k));
        });
      }
    },
    clear(){
      flame.clear();stream.clear();embers.dispose();
      for(const w of waves){w.geometry.dispose();w.material.dispose();}
      root.clear();
    },
  };
}

export function powerPortrait(){
  const root=new Group(), model=new Group(), rig=rocketMaterial(), body=new Mesh(draw(true),rig.material), f=createPlume(true);
  for(let i=0;i<JOINTS;i++)rig.bones[i].identity();
  face(true).frame(rig.bones,rig.bones[J.head],"proud",11,[-.2,.3],1);
  const trim=new Mesh(piecesOf([
    {shape:new RingGeometry(.73,.8,52,1,0,1.08),turn:FLAT,color:PAINT.sky,glow:.25},
    {shape:new RingGeometry(.76,.81,52,1,2.23,3.11),turn:FLAT,color:PAINT.gold,glow:.34},
  ]),matte({rim:.54,gloss:.28}));
  f.root.position.set(0,.053,0);f.root.scale.setScalar(.54);f.frame(.97,.42);
  model.add(body,f.root);model.rotation.z=-.36;model.scale.setScalar(.73);model.position.set(-.05,.48,.03);
  trim.position.set(0,-.58,.04);
  root.add(model,trim);
  return root;
}
