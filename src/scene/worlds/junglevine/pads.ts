/** Crooked jungle trunks, pointed leaves, and the break in a ring where the scarf crosses. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, Quaternion, OctahedronGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createTrail } from "../../bosses/sally/trail.ts";

const leaf="#168a7b",pool="#123554",rust="#953e46",sun="#ffd264",lime="#abe288",pink="#ea597b",ivory="#fff1ca";
export function createPads(low:boolean) {
  const mesh=new Group(),trail=createTrail(!low);
  const rig=jointed(15,{rim:.32,gloss:.13}),bones=rig.bones,p:Piece[]=[];
  const gem=new OctahedronGeometry(),bark=new CylinderGeometry(.31,.51,2.21,low?7:11);
  const ring=new TorusGeometry(1,.052,4,low?18:32);
  for(const i of [0,1]){
    const f=i?1:-1;
    p.push({shape:bark,bone:i,at:[.078*f,1.105,0],turn:[0,0,-.08*f],color:pool});
    for(let j=0;j<5;j++){
      const a=j*2*Math.PI/5;
      p.push({shape:gem,bone:i,at:[.389*Math.sin(a),.16,.389*Math.cos(a)],color:j%2?rust:pool,
        size:[.196,.24,.534],turn:[0,a,0]});
      p.push({shape:gem,bone:i,at:[.15*f+.44*Math.sin(a),2.16+.128*(j%2),.44*Math.cos(a)],
        color:j%2?leaf:lime,size:[.31,.126,.746],turn:[.32,a,-.27]});
    }
    for(let j=0;j<4;j++){
      p.push({shape:gem,bone:i,at:[.082*f,.523+j*.358,.43-.028*j],color:j%2?sun:ivory,
        size:[.19,.125,.056],turn:[0,0,(j%2?.45:-.45)*f]});
    }
    p.push({shape:ring,bone:i,at:[0,.077,0],turn:[-Math.PI/2,0,0],color:ivory,size:1.076,glow:.31});
    for(let j=0;j<3;j++){
      p.push({shape:gem,bone:i+2,at:[.16*f+Math.sin(j*2.094)*.21,2.44,Math.cos(j*2.094)*.22],color:pink,
        size:[.196,.128,.31],turn:[-.36,j*2.094,0],glow:.28});
    }
    p.push({shape:gem,bone:i+2,at:[.16*f,2.55,0],size:.214,color:sun,glow:.6});
  }
  const dash=new BoxGeometry();
  for(let i=4;i<11;i++){
    const tint=i===4?sun:i===5?pink:ivory;
    if(i>=6)for(let j=0;j<5;j++){
      const a=1.25664*j;
      p.push({shape:gem,bone:i,at:[Math.sin(a),.04,Math.cos(a)],size:[.22,.117,.265],turn:[0,a-.625,0],color:j%2?lime:leaf});
    }
    p.push({shape:ring,bone:i,color:tint,turn:[-Math.PI/2,0,0],glow:.52});
    if(i===4)for(const f of [-1,1]){
      p.push({shape:dash,bone:i,color:tint,size:[.185,.063,.718],at:[.204*f,.01,-.035],turn:[0,-.71*f,0],glow:.61});
    }
  }
  for(const f of [-1,1]){
    p.push({shape:dash,bone:11,at:[.205*f,0,0],size:[.235,.93,.118],color:sun,glow:.81});
  }
  // Loose stitches travel around the current trunk. Walking either way picks that direction.
  for(let j=0;j<18;j++){
    const a=j*Math.PI/9;
    p.push({shape:dash,bone:12,color:j%3?ivory:sun,at:[3.6*Math.cos(a),.04,3.6*Math.sin(a)],
      size:[.087,.028,j%3?.221:.422],turn:[0,-a,0],glow:.26});
  }
  // The snag lifts the scarf on a forked branch, then tips down as it slips off.
  p.push({shape:dash,bone:13,size:[.152,.171,1],color:pool});
  for(const f of [-1,1])p.push({shape:gem,bone:14,at:[f*.153,.134,0],size:[.099,.322,.117],turn:[0,0,-.58*f],color:lime});
  const scale=new Vector3(),rise=new Vector3(),axis=new Vector3(0,0,1),q=new Quaternion();
  const grove=new Mesh(piecesOf(p),rig.material);
  grove.frustumCulled=false;
  mesh.add(grove,trail.group);
  function show(s:GameState,time:number){
    const b=s.boss;
    for(const m of bones)m.makeScale(0,0,0).setPosition(0,-40,0);
    trail.group.visible=false;
    if(!b||b.id!=="sally"){
      mesh.visible=!!s.idea;
      s.idea?.parts.slice(0,5).forEach((p,i)=>{
        if(p.act==="spent")return;
        const armed=p.act==="wrap",k=armed?1.18+.114*Math.cos(p.t*9):1.12;
        bones[i+6].makeRotationY(armed?p.t*4:0).scale(scale.setScalar(k)).setPosition(p.pos[0],armed?.32:.081,p.pos[2]);
      });
      return;
    }
    mesh.visible=!!b.parts&&b.parts.length>=3&&["enter","follow","snag","bite"].includes(b.act);
    if(!mesh.visible||!b.parts)return;
    for(const i of [0,1]){
      const t=b.parts[i];
      if(t.act==="off")continue;
      bones[i].makeTranslation(...t.pos);
      if(t.act==="loop"||t.act==="snag")bones[i+2].makeRotationY(.22*Math.sin(5*time)).setPosition(...t.pos);
    }
    const aim=b.parts[2];
    if(b.act==="follow"&&aim.act==="waypoint"){
      const tree=b.parts[b.x.tree];
      bones[12].makeRotationY(-time*.52*b.x.dir).setPosition(...tree.pos);
    }
    if(aim.act!=="off"){
      const t=aim.pos,k=.842+.089*Math.cos(time*5);
      if(aim.act==="slack"){
        bones[11].makeTranslation(t[0]+1.22,2.29+.091*Math.sin(time*5),t[2]);
      }else{
        const u=s.units.find(q=>q.id===s.active)?.pos??b.pos;
        const heading=Math.atan2(t[0]-u[0],t[2]-u[2]);
        bones[4].makeRotationY(heading).scale(scale.setScalar(k)).setPosition(t[0],.114,t[2]);
      }
    }
    const points=b.parts.slice(3).filter(p=>p.act!=="off");
    if(points.length){
      trail.group.visible=true;
      trail.show(b.pos,points,time);
      const end=points[points.length-1].pos;
      if(b.x.raised>.01){
        const start=b.parts[b.x.tree].pos;
        rise.set(end[0]-start[0],end[1]-1.76,end[2]-start[2]);
        const length=rise.length();
        q.setFromUnitVectors(axis,rise.normalize());
        bones[13].makeRotationFromQuaternion(q).scale(scale.set(1,1,length))
          .setPosition((end[0]+start[0])/2,.76+end[1]/2,(end[2]+start[2])/2);
        bones[14].makeTranslation(end[0],end[1]-.135,end[2]);
      }
      const k=.647+.154*Math.sin(5*time);
      bones[5].makeScale(k,k,k).setPosition(end[0],Math.max(.132,end[1]+.053),end[2]);
    }
  }
  return {mesh,show,dispose(){trail.dispose();grove.geometry.dispose();rig.material.dispose();mesh.clear();}};
}

