/** Rover controls, track and docking bay share one draw call. */
import { BoxGeometry, CylinderGeometry, Mesh, Shape, ShapeGeometry, Vector3 } from "three";
import type { GameState, V3 } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";

const steel="#413752", ice="#c4ffff", sun="#ffcf42", pool="#087889", mint="#39eeb2";
const tiles=3, lights=8, pit=13, garage=14, plates=15, maxPlates=8;

export function course(low:boolean){
  const rig=jointed(plates+maxPlates,{gloss:.34,rim:.42});
  const box=new BoxGeometry(), round=new CylinderGeometry(1,1,1,low?18:32);
  const pointer=new Shape();
  pointer.moveTo(-.29,-.91);pointer.lineTo(.29,-.91);pointer.lineTo(.29,.06);pointer.lineTo(.83,.06);
  pointer.lineTo(0,1.01);pointer.lineTo(-.83,.06);pointer.lineTo(-.29,.06);pointer.closePath();
  const arrow=new ShapeGeometry(pointer).rotateX(-Math.PI/2);
  const p:Piece[]=[];
  for(let bone=0;bone<rig.bones.length;bone++){
    const slab=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0,yaw=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],turn:[0,yaw,0],color,glow});
    const disk=(y:number,r:number,h:number,color:string,glow=0)=>
      p.push({bone,shape:round,at:[0,y,0],size:[r,h,r],color,glow});
    if(bone<tiles){
      disk(-.07,1.53,.15,steel);disk(.012,1.43,.065,ice,.19);disk(.054,1.31,.055,pool);
      p.push({bone,shape:arrow,at:[0,.093,0],color:sun,glow:.44});
    }else if(bone<lights){
      slab(0,-.049,0,3.4,.11,3.4,steel);
      slab(0,.014,0,3.18,.03,3.18,"#727291");
      for(const d of [-1,1]){
        slab(0,.034,d*1.47,2.81,.02,.12,ice,.15);
        slab(d*1.47,.034,0,.12,.02,2.81,ice,.15);
        for(const f of [-1,1]) slab(d*.91,.036,f*.64,.34,.02,.86,steel);
      }
    }else if(bone<pit){
      for(const d of [-1,1]){
        slab(0,.07,d*1.47,3.19,.05,.24,mint,.42);
        slab(d*1.47,.07,0,.24,.05,3.19,mint,.42);
      }
    }else if(bone===pit){
      disk(-.03,1.58,.17,steel);disk(.063,1.13,.03,"#1f152c");
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        slab(Math.sin(a)*1.36,.1,Math.cos(a)*1.36,.49,.15,.43,i%2?steel:"#ff792f",.1,a);
      }
    }else if(bone===garage){
      for(const d of [-1,1]){
        slab(d*1.54,.73,-1.42,.25,1.49,.32,steel);
        slab(d*1.54,1.61,-1.42,.33,.39,.37,sun,.48);
      }
      for(let i=0;i<8;i++)for(let j=0;j<2;j++)
        slab((i-3.5)*.36,1.13+.36*j,-1.42,.36,.36,.12,(i+j)%2?steel:"#fffdef",.12);
      slab(0,.085,0,2.82,.06,2.82,sun,.18);
      slab(0,.123,0,2.44,.03,2.44,pool);
    }else{
      disk(.016,1.36,.14,steel);disk(.093,1.25,.06,sun,.22);disk(.14,.94,.04,pool);
      for(const d of [-1,1])slab(d*.26,.17,0,.29,.034,.84,ice,.26);
    }
  }
  const root=new Mesh(piecesOf(p),rig.material),scale=new Vector3();
  root.name="Driving board";root.frustumCulled=false;
  function place(i:number,pos:V3,heading=0,s=1,dy=0){
    rig.bones[i].makeRotationY(-heading).scale(scale.set(s,s,s)).setPosition(pos[0],pos[1]+dy,pos[2]);
    root.visible=true;
  }
  return {root,frame(s:GameState,time:number){
    root.visible=false;
    for(const m of rig.bones)m.makeTranslation(0,-120,0);
    for(const [i,q] of (s.idea?.parts??[]).entries()){
      if(i<maxPlates && q.act!=="off")place(plates+i,q.pos,0,1,q.act==="tripped"?-.14:0);
    }
    const b=s.boss;
    if(!b||b.id!=="dusty")return;
    for(const [i,q] of (b.parts??[]).entries()){
      if(q.act==="off")continue;
      if(i<tiles)place(i,q.pos,q.heading,1,q.act==="selected"?-.07:q.act==="ready"?.044*(1+Math.sin(time*5)):0);
      else if(i<lights){
        place(i,q.pos);
        if(q.act==="active"||q.act==="done")place(i+5,q.pos);
      }else if(i===8)place(pit,q.pos,0,1,q.act==="near"?.074*(1+Math.sin(time*16)):0);
      else if(i===9)place(garage,q.pos,q.heading+Math.PI);
    }
  },dispose(){root.geometry.dispose();root.material.dispose();}};
}
