/** The small powered claw tracks the real contact point of the captured crook. */
import { Group,Mesh,SphereGeometry,TorusGeometry,Vector3 } from "three";
import type { PowerShot } from "../../../contract.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { clawMaterial,draw,drawToy,face,J,JOINT,toyMaterial,TOY_GRIP } from "./model.ts";
import { bend,cableSocket,moodOf,pose,type Pose } from "./poses.ts";

const SIZE=.62;
function glint(fine:boolean){
  const led=new SphereGeometry(1,fine?12:8,fine?8:5);
  const loop=new TorusGeometry(.323,.022,7,fine?25:16);
  const p:Piece[]=[{shape:loop,turn:[Math.PI*.5,0,0],color:"#82fff4",glow:.49}];
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    p.push({shape:led,at:[Math.sin(a)*.324,0,Math.cos(a)*.324],size:[.044,.054,.044],
      color:i%2===0?"#ffe38a":"#8bf4f8",glow:.7});
  }
  return new Mesh(piecesOf(p),matte({rim:.65,gloss:.43}));
}

export function createClawShot(fine:boolean){
  const root=new Group(),rig=clawMaterial(),part=new Mesh(draw(fine),rig.material),looks=face(fine),halo=glint(fine);
  const now:Pose=JOINT.map(()=>[0,0,0]),socket=new Vector3();
  let prev="";
  root.name="Grabby power claw";
  part.frustumCulled=false;
  root.add(part,halo);
  root.visible=false;
  return {
    root,
    frame(s:PowerShot|undefined,time:number,quiet=false){
      root.visible=!!s;
      if(!s){prev="";return;}
      const k=Math.min(1,s.t/Math.max(.01,s.dur)),fade=s.act==="fade"?1-k:1;
      const scale=SIZE*(s.act==="reach"?.74+.26*k:.18+.82*fade);
      root.position.set(...s.pos);root.rotation.y=Math.PI-s.heading;root.scale.setScalar(scale);
      const closed=s.act==="hoist"||s.act==="pinch"&&k>.6;
      const strain=s.act==="hoist"?Math.sin(k*Math.PI)*.29:0;
      bend(rig.bones,now,pose(s.act,s.t,k,0,0,time,{strain,quiet}),prev===s.act?.66:1);
      looks.frame(rig.bones,rig.bones[J.head],moodOf(s.act,k),Math.floor(time*12),[0,closed?-.5:0],.74);
      cableSocket(rig.bones,socket);
      halo.position.set(socket.x,socket.y+.17,socket.z);
      halo.rotation.y=quiet?0:time*(closed?6:3);
      halo.scale.setScalar((.84+.18*fade)*(1+.2*strain));
      prev=s.act;
    },
    clear(){
      part.geometry.dispose();rig.material.dispose();halo.geometry.dispose();halo.material.dispose();root.clear();
    },
  };
}

export function powerPortrait(){
  const root=new Group(),rig=clawMaterial(),claw=new Mesh(draw(true),rig.material),looks=face();
  const toy=new Mesh(drawToy(true,false,1),toyMaterial()),halo=glint(true),now:Pose=JOINT.map(()=>[0,0,0]);
  bend(rig.bones,now,pose("hoist",.24,.58,0,0,.7,{grip:1,strain:.18,quiet:true}),1);
  looks.frame(rig.bones,rig.bones[J.head],"proud",30,[0,-.5],1);
  claw.position.y=.66;
  halo.position.set(0,.66+2.70,0);
  toy.position.set(0,.66+.162-TOY_GRIP.light,.052);
  root.add(claw,toy,halo);
  return root;
}
