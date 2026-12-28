/** A stitched patch sits on a backing that matches both contour and print. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { swatch } from "../../bosses/patch/model.ts";
import { jointed, matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany } from "../../bricks/many.ts";

export function createPads(low:boolean){
  const mesh=new Group(),rig=jointed(16,{gloss:.13,rim:.2}),m=rig.bones;
  const fabric=Array.from({length:4},(_,i)=>createMany(swatch(!low,i),matte({gloss:.1}),3));
  const box=new BoxGeometry(),ball=new SphereGeometry(1,low?5:9,low?3:7),rod=new CylinderGeometry(.044,.044,.57,7);
  const hoop=new TorusGeometry(.66,.07,low?3:5,low?10:21),scale=new Vector3(),p:Piece[]=[];
  // The cream seam on the floor frames the hole. A row of tufts flattens
  // behind the player to show exactly where the loose folds remain.
  p.push({bone:0,shape:box,at:[0,0,0],size:[3.6,.085,3.5],color:"#5a3c69"});
  for(const side of [-1,1])for(let i=-4;i<=4;i++){
    p.push({bone:0,shape:box,at:[1.63*side,.056,.35*i],size:[.065,.05,.208],color:"#fff3bc"});
    p.push({bone:0,shape:box,at:[.35*i,.056,1.58*side],size:[.208,.05,.065],color:"#fff3bc"});
  }
  p.push({bone:1,shape:ball,at:[0,.79,0],size:.22,color:"#ea4b48"});
  p.push({bone:1,shape:rod,at:[0,.35,0],color:"#fff0e0"});
  const bossOnly=p.reduce((n,o)=>n+(o.shape.index?.count??o.shape.getAttribute("position").count),0);
  for(let j=2;j<7;j++){
    p.push({bone:j,shape:ball,at:[0,.025,0],size:[.28,.23,.72],color:"#f7c581"});
    p.push({bone:j,shape:box,at:[0,.241,0],size:[.063,.064,.79],color:"#78455d"});
  }
  const ringStart=p.reduce((n,o)=>n+(o.shape.index?.count??o.shape.getAttribute("position").count),0);
  const ringSize=hoop.index!.count;
  for(let j=7;j<16;j++)p.push({bone:j,shape:hoop,turn:[Math.PI/2,0,0],color:j===7?"#fcbd32":"#fff5e0",glow:.47});
  const quilt=new Mesh(piecesOf(p),rig.material);
  quilt.frustumCulled=false;
  mesh.add(quilt,...fabric.map(a=>a.mesh));
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="patch";
    const parts=(live?b.parts:s.idea?.parts)??[];
    mesh.visible=parts.length>0&&(!live||!["sleep","dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    for(const bone of m)bone.makeScale(0,0,0).setPosition(0,-40,0);
    let fold=2,mark=7;
    for(const part of parts){
      if(part.act==="off")continue;
      const [x,y,z]=part.pos;
      if(part.id.startsWith("hole"))m[0].makeRotationY(-part.heading).setPosition(x,y,z);
      if(part.id==="pin")m[1].makeRotationZ(.28).setPosition(x,y,z);
      if(part.id==="fold"&&fold<7)
        m[fold++].makeRotationY(-part.heading).scale(scale.set(1,(part.act==="ironed"||part.act==="flat")?.13:1,1)).setPosition(x,y,z);
      if((part.id==="guide"||part.id==="pad")&&mark<16){
        const k=1.12+.13*Math.sin(time*5);
        m[mark++].makeScale(k,k,k).setPosition(x,y+.116,z);
      }
    }
    // Skip the backing and pin during waves, plus all unused marker rings.
    const start=live?0:bossOnly;
    quilt.geometry.setDrawRange(start,ringStart+(mark-7)*ringSize-start);
    fabric.forEach((group,i)=>{
      const list=parts.filter(p=>p.act!=="off"&&(p.id==="swatch"+i||p.id==="hole"+i));
      group.mesh.count=Math.min(list.length,3);
      group.show(list,(p,a)=>{
        const hole=p.id.startsWith("hole");
        a.makeScale(...(hole?[1.7,.25,1.7]:p.act==="pinned"?[1.67,1,1.67]:[1.4,1,1.4]) as [number,number,number]).setPosition(0,hole?.052:.09,0);
      });
    });
  }
  return {mesh,show,dispose(){
    quilt.geometry.dispose();rig.material.dispose();
    for(const f of fabric)f.dispose();
    mesh.clear();
  }};
}
