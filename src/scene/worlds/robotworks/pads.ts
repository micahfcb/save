/** The chalk footprints show the parcel route. Painted chevrons travel with the rollers. */
import { BoxGeometry, CylinderGeometry, Group, Matrix4, SphereGeometry, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

export function createPads(low:boolean){
  const mesh=new Group(),block=new BoxGeometry(),temp=new Matrix4(),size=new Vector3();
  const post=new CylinderGeometry(1,1,1,low?7:12);
  const orb=new SphereGeometry(1,low?7:12,low?4:8);
  const make=(pieces:Piece[],count:number)=>createMany(piecesOf(pieces),matte({gloss:.38}),count);
  const belts=make([
    {shape:block,size:[1.92,.081,1],color:"#47627f"},
    ...[-1,1].map(sign=>({shape:block,size:[.085,.115,1] as const,at:[sign*.911,0,0] as const,color:"#ffcf80"})),
  ],16);
  const arrows=make([-1,1].map(i=>({shape:block,at:[i*.23,0,0],
    turn:[0,i*.51,0],size:[.57,.03,.078],color:"#a2f6fb",glow:.25})),64);
  const levers=make([
    {shape:post,at:[0,.061,0],size:[.574,.17,.574],color:"#37475a"},
    {shape:post,at:[0,.48,.19],size:[.091,.76,.091],turn:[.54,0,0],color:"#dee6dd"},
    {shape:orb,at:[0,.88,.43],size:[.347,.337,.347],color:"#ffb443"},
    {shape:block,at:[0,.91,.72],size:[.129,.12,.13],color:"#fff1c1"},
  ],4);
  const feet=make([
    {shape:orb,at:[0,.105,0],size:[.16,.024,.21],color:"#ffe781",glow:.41},
    {shape:orb,at:[0,.105,-.286],size:[.125,.024,.075],color:"#ffe781",glow:.41}
  ],12);
  const cartons=make([
    {shape:block,size:[1.12,1,1.05],color:"#d48b48"},
    {shape:block,size:[.219,1.024,1.081],color:"#fad697"},
    {shape:block,at:[.3,.51,.24],size:[.26,.019,.38],color:"#fff6d8"},
    {shape:block,at:[.3,.528,.29],size:[.193,.019,.055],color:"#594338"},
  ],4);
  const crates=make([
    {shape:block,at:[0,.033,0],size:[2.63,.099,2.5],color:"#6e4c3b"},
    {shape:block,at:[0,.392,1.19],size:[2.63,.72,.13],color:"#e8aa63"},
    {shape:block,at:[0,.56,-1.19],size:[2.63,1.1,.13],color:"#efc27e"},
    ...[-1,1].map(side=>({shape:block,at:[1.25*side,.47,0] as const,size:[.13,.94,2.5] as const,color:"#c18046"})),
  ],1);
  const loop=new TorusGeometry(.37,.073,4,low?10:18);
  const bows=make([
    ...[-1,1].map(side=>({shape:loop,at:[.34*side,.19,0] as const,turn:[0,0,side*.64] as const,
      size:[1.03,.57,1] as const,color:"#e9486a"})),
    {shape:orb,size:[.212,.211,.17],color:"#f14a64"},
    {shape:block,size:[.203,.58,.086],at:[0,-.23,0],color:"#ba2454"},
  ],2);
  const rings=make([{shape:loop,turn:[Math.PI/2,0,0],color:"#ffdb5b",glow:.47}],6);
  const bins=make([
    {shape:post,size:[.91,.143,.91],at:[0,.058,0],color:"#22314a"},
    {shape:loop,turn:[Math.PI/2,0,0],size:[2.04,2.04,1],at:[0,.167,0],color:"#9da6b2"}
  ],6);
  const all=[belts,arrows,levers,feet,cartons,crates,bows,rings,bins];
  mesh.add(...all.map(o=>o.mesh));
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="bella";
    const parts=((live?b.parts:s.idea?.parts)??[]).filter(p=>p.act!=="off");
    mesh.visible=parts.length>0&&(!live||!["carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const of=(id:string)=>parts.filter(p=>p.id===id);
    const lanes=parts.filter(p=>p.id==="belt"||p.id==="cross");
    const marks=lanes.flatMap(p=>p.act==="idle"?[]:Array.from({length:4},(_,i)=>{
      const z=((p.t/Math.max(.1,p.dur)+i/4)%1-.5)*p.dur;
      return {...p,z};
    }));
    const boxes=of("box"),pull=of("lever"),stamps=of("foot"),test=of("parcel");
    const spools=of("ribbon").filter(p=>p.act!=="fed");
    spools.push(...boxes.filter(p=>p.act==="closed"));
    const guides=of("guide"),trays=[...of("bin"),...of("dock")];
    const row=[lanes,marks,pull,stamps,test,boxes,spools,guides,trays];
    all.forEach((o,i)=>o.mesh.count=row[i].length);
    belts.show(lanes,(p,m,i)=>{
      belts.color(i,p.act==="idle"?"#a1819c":"#ffffff");
      return m.makeRotationY(Math.PI).scale(size.set(1,1,p.dur));
    });
    arrows.show(marks,(p,m)=>m.makeRotationY(Math.PI).setPosition(0,.061,-p.z));
    levers.show(pull,(_p,m)=>m.makeRotationY(Math.PI));
    feet.show(stamps,(_p,m,i)=>m.makeRotationY(Math.PI).setPosition(i%2?.118:-.118,0,0));
    cartons.show(test,(p,m)=>m.makeRotationZ(p.act==="reject"?.24*Math.sin(time*17):0));
    crates.show(boxes,(_p,m)=>m.identity());
    bows.show(spools,(p,m)=>{
      const tied=p.id==="box",k=tied&&live?Math.max(.001,b.x.bow):.81;
      m.makeRotationY(p.heading).multiply(temp.makeRotationZ(tied?0:.14*Math.sin(time*6)))
        .scale(size.setScalar(k)).setPosition(0,tied?.66:.09,tied?1.31:0);
    });
    rings.show(guides,(p,m)=>m.makeScale(2,1,2).setPosition(0,.225,0));
    bins.show(trays,(_p,m)=>m.identity());
  }
  return {mesh,show,dispose(){for(const item of all)item.dispose();mesh.clear();}};
}
