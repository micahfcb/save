/** A movable theatre. Each handle, its silk cord and the wooden joint share a colour. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, OctahedronGeometry, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { draw, face, J, JOINT, JOINTS } from "../../bosses/strings/model.ts";
import { bend, liftHat, pose, tug, type Pose } from "../../bosses/strings/poses.ts";

const silk=["#64e6fc","#ff797d","#ffcc4f"],gold="#ffc45a",dark="#361742",light="#fff0ba";
const end=[[ -.228,.42,.12 ],[0,1.4,.41],[.49,.6,.11]];
const link=[J.legR,J.body,J.armL];
export function control(){
  const p:Piece[]=[];
  for(const angle of [-.7,.7])p.push({shape:new BoxGeometry(1.92,.245,.26),turn:[0,0,angle],color:"#9b4535"});
  for(const s of [-1,1]) for(const t of [-1,1])p.push({shape:new SphereGeometry(.154,8,5),at:[.64*s,.54*t,0],color:gold});
  p.push({shape:new OctahedronGeometry(.326),at:[0,0,.13],color:silk[0],glow:.22});
  return piecesOf(p);
}
export function createPads(){
  const mesh=new Group(),p:Piece[]=[],rig=jointed(24,{gloss:.23,rim:.6}),bones=rig.bones;
  const box=new BoxGeometry(),bar=new CylinderGeometry(1,1,1,10),round=new SphereGeometry(1,8,5);
  for(let i=0;i<5;i++){
    const color=silk[i%3];
    p.push({bone:i,shape:bar,turn:[0,0,Math.PI/2],size:[.169,1.67,.169],color:dark},
      {bone:i,shape:bar,turn:[0,0,Math.PI/2],size:[.184,1.18,.184],color,glow:.21},
      {bone:i,shape:new TorusGeometry(.33,.083,6,16),at:[0,.27,0],color:gold},
      {bone:i,shape:new TorusGeometry(.978,.044,4,25),at:[0,-.738,0],turn:[-Math.PI/2,0,0],color,glow:.26});
    for(const s of [-1,1])p.push({bone:i,shape:round,at:[s*.78,0,0],size:.225,color:gold});
    // The short practice cords share their visible length with the wave rules.
    p.push({bone:17+i,shape:bar,size:[.042,1,.042],turn:[Math.PI/2,0,0],color,glow:.16},
      {bone:17+i,shape:round,size:[.13,.13,.035],at:[0,0,-.5],color:light});
    if(i>2)continue;
    p.push({bone:5+i,shape:bar,size:[.047,1,.047],color,glow:.42},
      {bone:8+i,shape:round,size:.125,color,glow:.31},
      {bone:11+i,shape:new TorusGeometry(1.13,.088,5,21),turn:[-Math.PI/2,0,0],color:light,glow:.29});
  }
  for(let side=0;side<2;side++){
    const bone=14+side;
    for(let i=-4;i<=4;i++){
      const x=i*.7;
      p.push({bone,shape:bar,at:[x,2.6,0],size:[.432,5.2,.32],color:i%2?"#ac164a":"#ce2c43"},
        {bone,shape:bar,at:[x,.22,0],size:[.436,.164,.328],color:gold},
        {bone,shape:round,at:[x,4.94,.19],size:[.49,.64,.36],color:"#93122a"});
    }
  }
  p.push({bone:16,shape:box,at:[0,.98,0],size:[2.65,3.03,.17],color:gold},
    {bone:16,shape:box,at:[0,.98,.1],size:[2.47,2.87,.14],color:dark},
    {bone:16,shape:box,at:[0,-.53,0],size:[2.92,.18,.52],color:"#ab643a"});
  for(const s of [-1,1])p.push({bone:16,shape:new OctahedronGeometry(.232),at:[s*1.222,2.399,0],color:gold});
  const props=new Mesh(piecesOf(p),rig.material),chassis=jointed(JOINTS,{gloss:.12}),doll=new Mesh(draw(false),chassis.material);
  const eyes=face(false),target:Pose=JOINT.map(()=>[0,0,0]);
  mesh.add(props,doll); props.frustumCulled=doll.frustumCulled=false;
  const up=new Vector3(0,1,0),a=new Vector3(),b=new Vector3(),dir=new Vector3(),size=new Vector3(),q=new Quaternion();
  function show(state:GameState,time:number,body:Matrix4,joints:Matrix4[]){
    const boss=state.boss,parts=boss?boss.parts:state.idea?.parts;
    mesh.visible=!!parts?.length && (!boss || !["dizzy","carried","flying","jailed"].includes(boss.act));
    if(!mesh.visible||!parts)return;
    for(const m of bones)m.makeScale(0,0,0);
    doll.visible=false;
    for(let i=0;i<Math.min(parts.length,boss?3:5);i++){
      const h=parts[i],j=boss?.x["joint"+i]??i;
      if(!h||h.act==="off"||h.act==="used")continue;
      a.fromArray(h.pos);
      if(!boss)a.y=Math.max(.78,a.y);
      bones[j].makeRotationZ(.044*Math.sin(4*time+i)).setPosition(a);
      if(!boss){
        const active=h.act==="pulling", length=active?4.9:3.6;
        bones[17+i].makeScale(1,active?1.71:.78,length).setPosition(a.x,active?.84:.13,a.z-length/2);
        if(state.idea?.x.on===i)bones[j].makeScale(1.15,1.15,1.15).setPosition(a.x,1.02,a.z);
        continue;
      }
      if(j>2)continue;
      b.fromArray(end[j]).applyMatrix4(joints[link[j]]).applyMatrix4(body);
      bones[8+j].makeTranslation(b.x,b.y,b.z);
      if(h.act!=="idle"||parts[6]?.act==="handle"&&Math.abs(parts[6].pos[0]-a.x)<.3){
        bones[11+j].makeScale(1+.07*Math.sin(time*6),1,1).setPosition(a.x,.092,a.z);
      }
      a.y+=.42;
      dir.subVectors(b,a);
      size.set(1,dir.length(),1);
      bones[5+j].compose(a.lerp(b,.5),q.setFromUnitVectors(up,dir.normalize()),size);
    }
    if(!boss)return;
    const card=parts[3];
    if(card&&card.act!=="off"){
      const [x,y,z]=card.pos,goal=boss.x.target??0;
      bones[16].makeTranslation(x,y-.39,z);
      doll.visible=true;doll.position.set(x+.34,y-.49,z+.63);doll.scale.setScalar(.71);doll.rotation.y=goal===2?-.19:-.86;
      const o=pose("idle",0,0,0,0,0);
      tug(o,goal===0?1:0,goal===1?1:0,goal===2?1:0);
      bend(chassis.bones,target,o,1);liftHat(chassis.bones,goal===2?1:0);
      eyes.frame(chassis.bones,chassis.bones[J.head],"glad",1,[0,0],1);
    }
    for(let i=0;i<2;i++){
      const part=parts[i+4];
      if(!part||part.act==="off")continue;
      const k=boss.x.curtain??0;
      bones[14+i].makeScale(.28+.765*k,1,1).setPosition(part.pos[0]*(1-.564*k),0,part.pos[2]);
    }
  }
  return {mesh,show,dispose(){for(const m of [props,doll]){m.geometry.dispose();m.material.dispose();}mesh.clear();}};
}
