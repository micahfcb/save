/** A striped ribbon with a reflective rim. The breaks have a dark zigzag cut.
 * Every segment uses the collision strip's length, tangent and moving centre. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

function ribbon(broken:boolean){
  const tile=new BoxGeometry(1,1,1);
  const p:Piece[]=[
    {shape:tile,size:[1.64,.068,1],color:"#fff0e2"},
    {shape:tile,size:[1.19,.082,1],color:"#ffffff",glow:.16},
  ];
  for(const side of [-1,1]){
    p.push({shape:tile,at:[side*.739,.018,0],size:[.058,.085,1],color:"#fffad5",glow:.41});
    p.push({shape:tile,at:[side*.133,.047,0],size:[.35,.026,.060],turn:[0,.58*side,0],color:"#763554",glow:.14});
  }
  if(broken)for(let j=0;j<6;j++){
    p.push({shape:tile,at:[(j-2.5)*.27,.078,0],size:[.34,.036,.058],turn:[0,j%2?.56:-.56,0],color:"#411e4b"});
  }
  return piecesOf(p);
}

export function createPads(low:boolean){
  const mesh=new Group(),scale=new Vector3();
  const candy=()=>matte({gloss:.78,rim:.55});
  const strips=createMany(ribbon(false),candy(),28);
  const cracks=createMany(ribbon(true),candy(),28);
  const bead=new SphereGeometry(1,low?7:12,low?4:8);
  const prints=createMany(piecesOf([
    {shape:bead,at:[0,.065,0],size:[.122,.04,.173],color:"#237675"},
    {shape:bead,at:[0,.065,.245],size:[.085,.04,.077],color:"#237675"},
  ]),matte(),12);
  const handle=createMany(piecesOf([
    {shape:new CylinderGeometry(.142,.146,1.08,low?8:16),at:[0,.437,0],color:"#fff2db"},
    {shape:bead,at:[0,1.07,0],size:[.24,.25,.24],color:"#e84173"},
    {shape:new TorusGeometry(.22,.042,5,14),at:[0,.84,0],turn:[Math.PI/2,0,0],color:"#ffdc60"},
  ]),candy(),1);
  const rings=createMany(piecesOf([
    {shape:new TorusGeometry(.68,.062,4,low?14:27),turn:[Math.PI/2,0,0],color:"#ffcf44",glow:.64}
  ]),matte(),6);
  const all=[strips,cracks,prints,handle,rings];
  mesh.add(...all.map(o=>o.mesh));
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="lolly";
    const p=((live?b.parts:s.idea?.parts)??[]).filter(p=>p.act!=="off");
    mesh.visible=p.length>0&&(!live||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const of=(id:string)=>p.filter(t=>t.id===id);
    const tiles=p.filter(t=>t.id==="stripe"||t.id==="fork");
    const safe=tiles.filter(t=>t.act!=="cracked"), brittle=tiles.filter(t=>t.act==="cracked");
    const feet=of("foot"),pole=of("stick"),guides=[...of("guide"),...of("pad")];
    all.forEach((o,i)=>o.mesh.count=[safe,brittle,feet,pole,guides][i].length);
    function place(q:typeof p[number],m:Matrix4){
      return m.makeRotationY(Math.PI).scale(scale.set(1,1,q.dur));
    }
    strips.show(safe,(q,m,i)=>{
      strips.color(i,q.act==="lit"?"#96ebed":tiles.indexOf(q)%2?"#ffacba":"#ff6d93");
      return place(q,m);
    });
    cracks.show(brittle,place);
    prints.show(feet,(_,m)=>m.makeRotationY(Math.PI));
    handle.show(pole,(q,m)=>m.makeRotationZ(q.act==="loose"?.13*Math.sin(time*8):0));
    rings.show(guides,(q,m)=>m.makeScale(1,1,1).setPosition(0,.19,0));
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}
