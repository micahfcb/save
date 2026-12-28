/** The grip, spanner, and arrows share the simulation's pivot and travel. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, OctahedronGeometry, RingGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";

const flat=[-Math.PI/2,0,0] as const;
const BLUE="#142f57",ICE="#c4f5fb",STEEL="#5f9fb7",ORANGE="#ff712d",GOLD="#ffc545",MINT="#5ffddc";
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44,one=new Vector3();
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const tool=part("Ratchet",[
    {shape:new TorusGeometry(.93,.18,6,12),turn:flat,color:STEEL},
    {shape:new RingGeometry(.78,1.08,12),at:[0,.13,0],turn:flat,color:ICE},
    {shape:cube,size:[.47,.18,3.55],at:[0,0,2.65],color:STEEL},
    {shape:cube,size:[.32,.03,2.94],at:[0,.097,2.42],color:BLUE},
    ...[1.37,1.91,2.45,2.99].map(z=>({shape:cube,size:[.13,.037,.18] as const,at:[0,.11,z] as const,color:ICE})),
  ]);
  const handle=part("Rubber grip",[
    {shape:new CylinderGeometry(.49,.36,.25,10),color:BLUE},
    {shape:new CylinderGeometry(.29,.31,.69,9),color:ORANGE,at:[0,.42,0]},
    ...[.23,.34,.45,.56,.67].map(y=>({shape:new CylinderGeometry(.326,.326,.064,9),at:[0,y,0] as const,color:GOLD})),
    {shape:new CylinderGeometry(.41,.39,.14,10),color:ICE,at:[0,.82,0]},
    {shape:new CylinderGeometry(.21,.21,.06,6),color:BLUE,at:[0,.91,0]},
  ]);
  const arrow=part("Thread direction",[-1,1].flatMap<Piece>(s=>[
    {shape:cube,size:[.25,.05,.77],turn:[0,-s*.82,0],at:[.22*s,0,0],color:BLUE},
    {shape:cube,size:[.18,.053,.66],turn:[0,-s*.82,0],at:[.22*s,.02,0],color:ICE,glow:.54}
  ]),6);
  const socket=part("Bench",[
    {shape:new CylinderGeometry(1.13,1.26,.2,6),color:BLUE},
    {shape:new RingGeometry(.83,1.12,6),turn:flat,at:[0,.11,0],color:STEEL},
    {shape:new RingGeometry(.76,.86,n),turn:flat,at:[0,.12,0],color:GOLD},
  ]);
  const ring=part("Split washer",[
    {shape:new TorusGeometry(1.01,.24,low?5:10,n,Math.PI*1.91),turn:flat,color:GOLD},
    {shape:new RingGeometry(.88,1.14,n,1,0,6),turn:flat,at:[0,.22,0],color:"#fff1bd"},
  ]);
  const oil=part("Oil can",[
    {shape:new CylinderGeometry(.34,.4,.58,10),color:ORANGE},
    {shape:new CylinderGeometry(.35,.36,.09,10),at:[0,.29,0],color:ICE},
    {shape:new CylinderGeometry(.13,.18,.34,8),at:[0,.46,0],color:BLUE},
    {shape:new CylinderGeometry(.05,.11,.74,7),turn:[0,0,-1.03],at:[.44,.6,0],color:GOLD},
    {shape:new TorusGeometry(.26,.058,5,10),at:[-.39,.1,0],color:BLUE},
    {shape:new OctahedronGeometry(.21),at:[0,.03,.36],size:[.72,1,.33],color:MINT,glow:.34},
  ]);
  const hole=part("Oil cup",[
    {shape:new CylinderGeometry(.57,.65,.19,10),color:BLUE},
    {shape:new RingGeometry(.38,.53,10),turn:flat,at:[0,.11,0],color:ORANGE},
    {shape:new OctahedronGeometry(.3),at:[0,.24,0],size:[.66,1.22,.66],color:MINT,glow:.3},
  ]);
  const seat=part("Recess",[{shape:new RingGeometry(1.18,1.38,n),turn:flat,color:MINT,glow:.44}]);
  // When the last lock pops, the ratchet scatters its golden teeth.
  const spark=part("Flying teeth",[
    {shape:new OctahedronGeometry(.24),size:[.53,2,.53],color:GOLD,glow:.5},
    {shape:new OctahedronGeometry(.24),size:[1.2,.5,.51],color:ICE,glow:.45},
  ],12);
  const teeth=Array.from({length:12},()=>({pos:[0,0,0] as [number,number,number]}));
  function show(s:GameState,t:number){
    const b=s.boss?.id==="bolt"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off"&&v.act!=="spent");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }
    const flight=b?.act==="pop"?Math.min(1,b.t/b.dur):1;
    spark.mesh.visible=flight<1;
    if(spark.mesh.visible&&b)spark.show(teeth,(_,m,i)=>{
      const a=i*2.4,r=1+flight*(3+i%4),h=1.21+flight*(9+i%5)-12*flight*flight;
      return m.makeRotationZ(a+flight*7).scale(one.setScalar(Math.min(1,(1-flight)*3)))
        .setPosition(b.pos[0]+Math.sin(a)*r,Math.max(.15,h),b.pos[2]+Math.cos(a)*r);
    });
    draw(socket,"thread");
    draw(tool,"spanner",(v,m)=>m.makeRotationY(Math.PI).scale(one.set(1,1,v.dur/4.55)));
    draw(handle,"grip");
    draw(arrow,"arrow",(v,m,i)=>{
      const k=1.15+.17*Math.cos(t*5-i*(v.act==="ccw"?-1:1)*1.047);
      return m.makeRotationY(Math.PI).scale(one.setScalar(k));
    });
    draw(oil,"oil",(v,m)=>m.makeRotationZ(v.act==="pour"?-1.45:0).scale(one.setScalar(1.36)).setPosition(0,v.act==="loose"?.07*Math.sin(t*4):0,0));
    draw(hole,"port");draw(seat,"washer-seat");
    draw(ring,"washer",(v,m)=>m.makeRotationY(v.act==="held"?t*2:0).setPosition(0,v.act==="loose"?.12+.08*Math.sin(t*4):.08,0));
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

