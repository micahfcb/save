/** Counter-rotating enamel platforms. Each horse, gate and bridge uses its own sim pose. */
import {BoxGeometry,CylinderGeometry,Group,Matrix4,OctahedronGeometry,RingGeometry,TorusGeometry,Vector3} from "three";
import {pony,palace} from "../../bosses/merry/model.ts";
import type {GameState} from "../../../contract.ts";
import {matte,piecesOf,type Piece} from "../../bricks/pieces.ts";
import {createMany,type Many} from "../../bricks/many.ts";

const GOLD="#ffc551",IVORY="#fff2bf",INK="#392849",PINK="#ca3e66",TEAL="#19939b";
const flat=[-Math.PI/2,0,0] as const;
function track(radius:number,width:number,low:boolean,color:string){
  const n=low?40:80,r=radius,half=width*.5;
  const p:Piece[]=[
    {shape:new RingGeometry(r-half,r+half,n),turn:flat,color},
    {shape:new RingGeometry(r-half,r-half+.105,n),turn:flat,at:[0,.017,0],color:GOLD,glow:.39},
    {shape:new RingGeometry(r+half-.105,r+half,n),turn:flat,at:[0,.017,0],color:GOLD,glow:.39},
    {shape:new CylinderGeometry(r+half,r+half,.18,n,1,true),at:[0,-.098,0],color:INK},
  ];
  const tile=new BoxGeometry();
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12;
    p.push({shape:tile,at:[r*Math.sin(a),.023,r*Math.cos(a)],turn:[0,a+Math.PI/4,0],size:j%2?[.173,.043,.173]:[.31,.05,.31],color:IVORY,glow:.24});
  }
  return piecesOf(p);
}

export function createPads(low:boolean){
  const mesh=new Group(),all:Many[]=[],scale=new Vector3(),box=new BoxGeometry();
  const wood=new CylinderGeometry(1,1,1,low?7:12),gem=new OctahedronGeometry(1);
  function display(geometry:ReturnType<typeof piecesOf>,count:number){
    const batch=createMany(geometry,matte({gloss:.42,rim:.48}),count);
    all.push(batch); mesh.add(batch.mesh); return batch;
  }
  const rings=[display(track(8.3,1.85,low,TEAL),1),display(track(5.65,1.65,low,PINK),1),display(track(3.1,1.45,low,"#694187"),1)];
  const canopy=display(palace(!low),1);
  const horses=display(pony(!low),9);
  const poles=display(piecesOf([
    {shape:wood,size:[.05,2.37,.05],at:[0,.74,0],color:GOLD},
    {shape:gem,size:.146,at:[0,1.92,0],color:IVORY,glow:.33},
  ]),9);
  const arch=display(piecesOf([-1,1].flatMap((s):Piece[]=>[
    {shape:wood,size:[.09,1.03,.09],at:[s*.79,.514,0],color:GOLD},
    {shape:gem,size:.205,at:[s*.79,1.12,0],color:IVORY,glow:.63},
  ])),6);
  const bar=display(piecesOf([
    {shape:box,size:[1.53,.18,.124],color:"#f76d7b"},
    {shape:box,size:[.62,.048,.15],color:IVORY},
  ]),6);
  const bridge=display(piecesOf([
    {shape:box,size:[1.42,.101,1],color:"#7cebc9",glow:.21},
    ...[-1,1].map(s=>({shape:box,at:[s*.64,.065,0] as const,size:[.11,.054,1] as const,color:IVORY})),
    ...[-.33,0,.33].map(z=>({shape:box,at:[0,.055,z] as const,size:[1.12,.024,.035] as const,color:"#26867e"})),
  ]),4);
  const pedestal=display(piecesOf([
    {shape:new CylinderGeometry(1.65,1.67,.21,24),at:[0,-.11,0],color:GOLD},
    {shape:new CylinderGeometry(1.49,1.5,.04,24),color:"#8b214b"},
  ]),1);
  const key=display(piecesOf([
    {shape:wood,size:[.096,.96,.096],at:[0,.48,0],color:GOLD},
    ...[-1,1].map(s=>({shape:new TorusGeometry(.31,.091,5,14),at:[s*.31,.992,0] as const,color:GOLD,glow:.34})),
    {shape:gem,size:.18,at:[0,.94,0],color:"#fffdea",glow:.57},
  ]),1);
  const aura=display(piecesOf([{shape:new RingGeometry(.77,.92,22),turn:flat,color:IVORY,glow:.71}]),8);
  function show(s:GameState,t:number){
    const b=s.boss?.id==="merry"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const of=(id:string)=>p.filter(v=>v.id===id);
    function draw(batch:Many,list:typeof p,place:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }
    rings.forEach((group,i)=>draw(group,of("ring"+i),(v,m)=>{
      const ratio=v.dur/[8.3,5.65,3.1][i];
      return m.makeScale(ratio,1,ratio);
    }));
    const seats=p.filter(v=>v.id.startsWith("saddle"));
    draw(horses,seats,(v,m,i)=>{
      // The player's feet rest just above the deck when seated.
      const k=v.act==="ridden"?.46:.83;
      horses.color(i,v.act==="busy"?"#74688e":"#ffffff");
      return m.makeRotationY(Math.PI).scale(scale.setScalar(k)).setPosition(0,-.45+(k>.5?.047*(1+Math.sin(t*4+i)):0),0);
    });
    draw(poles,seats.filter(v=>v.act!=="ridden"),(_,m)=>m.identity());
    const gates=p.filter(v=>v.id.startsWith("gate")||v.id==="hubgate");
    draw(arch,gates,(v,m,i)=>{
      arch.color(i,v.act==="open"?"#bfffd5":"#ffd5cb");
      return m.identity();
    });
    draw(bar,gates.filter(v=>v.act==="closed"),(_,m)=>m.makeTranslation(0,.57,0));
    draw(bridge,of("bridge"),(v,m)=>m.makeScale(1,1,v.dur).setPosition(0,.066,0));
    draw(pedestal,of("hub"),(_,m)=>m.identity());
    draw(canopy,of("palace"),(v,m)=>m.makeRotationY(v.heading).setPosition(0,.175+4.5*(b?.x.palace??0),0));
    draw(key,of("key"),(v,m)=>m.makeScale(.9,.9,.9).setPosition(0,.04,0));
    const spots=p.filter(v=>v.id==="guide"||v.id==="entry"||v.act==="empty"||v.act==="open"&&v.id.startsWith("gate"));
    draw(aura,spots,(v,m,i)=>{
      const k=v.id==="guide"?1.03+.14*Math.sin(6*t):.86;
      aura.color(i,v.act==="open"?"#7cffe7":v.act==="empty"?"#ffe58e":"#ffffff");
      return m.makeScale(k,1,k).setPosition(0,v.act==="empty"?-.37:.17,0);
    });
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

