import { BoxGeometry,CylinderGeometry,RingGeometry,SphereGeometry,TorusGeometry, Group, Matrix4, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";
import { letter } from "../../bosses/stamps/model.ts";
const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44,one=new Vector3(),tilt=new Matrix4();
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const BLUE="#293e56",TEAL="#167c7b",PAPER="#ffebbc",RED="#cf342e",GOLD="#f7b956";
  const notes=createMany(low?piecesOf([
    {shape:cube,size:[1.18,.76,.10],color:PAPER},
    {shape:cube,size:[.24,.22,.022],at:[.34,.18,.06],color:TEAL},
    {shape:cube,size:[.65,.04,.023],at:[-.12,-.10,.06],color:BLUE},
    {shape:cube,size:[.53,.04,.024],at:[-.18,-.22,.06],color:BLUE},
  ]):letter(true),matte(),3);
  mesh.add(notes.mesh);all.push(notes);
  // The parcel and its door are cut from the same plate. Read by outline, even without colour.
  const disc=new CylinderGeometry(1,1,.069,low?10:18);
  function emblem(i:number,y:number,z:number,k:number):Piece[]{
    const out:Piece[]=[];
    const print=(x:number,h:number,w:number,d:number,angle:number,color:string,round=false)=>{
      out.push({shape:round?disc:cube,at:[x*k,y+h*k,z],turn:round?[Math.PI/2,0,0]:[0,0,angle],
        size:round?[w*k,1,d*k]:[w*k,d*k,.061],color,glow:.08});
    };
    if(i===0){
      print(-.22,.05,.23,.23,0,RED,true);print(.22,.05,.23,.23,0,RED,true);
      print(0,-.08,.56,.56,Math.PI/4,RED);
    }else if(i===1){
      print(0,.03,.39,.39,0,TEAL,true);
      for(const s of [-1,1]){
        print(.36*s,-.02,.22,.41,.47*s,TEAL);
        print(.21*s,.35,.12,.21,-.37*s,TEAL);
      }
      print(0,-.42,.12,.19,0,TEAL);
    }else{
      for(const a of [0,Math.PI/4,Math.PI/2,-Math.PI/4])print(0,0,.23,.88,a,BLUE);
      print(0,0,.25,.25,0,BLUE,true);
    }
    return out;
  }
  const parcels=[0,1,2].map(i=>part("Twine and kraft paper",[
    {shape:cube,size:[1.52,1.19,1.26],color:"#ae6133"},
    {shape:cube,size:[1.6,.24,1.32],at:[0,.525,0],color:"#d59557"},
    {shape:cube,size:[.083,1.29,1.34],at:[-.42,.026,0],color:PAPER},
    {shape:cube,size:[1.62,.077,1.34],at:[0,.23,0],color:PAPER},
    {shape:cube,size:[.88,.84,.06],at:[.17,.04,.68],turn:[0,0,-.088],color:PAPER},
    {shape:cube,size:[1.03,.05,1.04],at:[.14,.68,0],color:PAPER},
    ...emblem(i,0,0,.97).map<Piece>(p=>({...p,at:[p.at![0]+.14,.734,-p.at![1]],turn:[(p.turn?.[0]??0)-Math.PI/2,0,p.turn?.[2]??0]})),
    ...emblem(i,.05,.754,.72).map<Piece>(p=>({...p,at:[p.at![0]+.16,p.at![1],p.at![2]]})),
  ]));
  const doors=[0,1,2].map(i=>part("Pigeonhole",[
    {shape:cube,size:[2.63,2.82,.65],at:[0,1.41,0],color:BLUE},
    {shape:cube,size:[2.44,2.54,.14],at:[0,1.43,.38],color:"#984639"},
    {shape:cube,size:[2.12,1.1,.12],at:[0,.75,.459],color:"#3a2334"},
    {shape:cube,size:[2.46,.11,1.42],at:[0,.15,.39],color:GOLD},
    {shape:cube,size:[1.22,1.19,.068],at:[0,2,.48],color:PAPER},
    ...emblem(i,2,.553,1.08),
    {shape:cube,size:[1.22,1.19,.068],at:[0,2,-.37],color:PAPER},
    ...emblem(i,2,-.44,1.08),
  ]));

  const rack=part("Sorting carousel",[
    {shape:new CylinderGeometry(4.14,4.25,.17,n),color:BLUE},
    {shape:new RingGeometry(3.84,4.15,n),turn:flat,at:[0,.101,0],color:PAPER},
    {shape:new RingGeometry(3.49,3.74,n),turn:flat,at:[0,.11,0],color:RED},
    {shape:new CylinderGeometry(.56,.58,.29,12),at:[0,.17,0],color:GOLD},
    ...[0,1,2,3,4,5].map<Piece>(i=>{
      const a=i*Math.PI/3;
      return {shape:cube,at:[Math.sin(a)*1.92,.12,Math.cos(a)*1.92],size:[.075,.025,2.88],turn:[0,a,0],color:PAPER};
    }),
  ]);
  // Double strand over the floor, with a light and a dark edge for contrast.
  const strings=[RED,TEAL,BLUE].map(color=>part("Address thread",[
    {shape:cube,size:[.205,.033,1.014],color:PAPER},
    {shape:cube,size:[.127,.051,1],color},
    {shape:cube,size:[.172,.061,.12],color:GOLD,at:[0,.01,-.2]},
    {shape:cube,size:[.172,.061,.12],color:GOLD,at:[0,.01,.23]},
  ],6));

  function show(s:GameState,t:number){
    const b=s.boss?.id==="stamps"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }

    draw(rack,"rack",(v,m)=>m.makeScale(1,.47,1).setPosition(0,-.084,0));
    for(let i=0;i<3;i++){
      draw(strings[i],"string"+i,(v,m)=>m.makeScale(v.act==="held"?1.34:1,1,v.dur).setPosition(0,.12,0));
      draw(parcels[i],"parcel"+i,(v,m)=>{
        const k=v.act==="accept"?Math.max(.07,1-v.t*2):1;
        return m.makeRotationY(Math.PI).scale(one.setScalar(k));
      });
      draw(doors[i],"door"+i,(v,m)=>m.makeRotationY(Math.PI));
    }
    draw(notes,"letter",(v,m)=>m.makeRotationY(Math.PI).multiply(tilt.makeRotationX(-1.01+.15*Math.cos(5*t))).setPosition(0,.12,0));
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

