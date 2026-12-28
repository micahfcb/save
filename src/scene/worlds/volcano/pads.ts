/** Tufted cushions, a pair of gold piped sockets and two corks.
 * Cushion seams stay on the rim while the centre gives under a foot. */
import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

const velvet="#362047", gold="#ffbd45", thread="#fffac9";
function cushion(low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(), cotton=new SphereGeometry(1,low?10:14,low?6:8), tuft=low?new SphereGeometry(1,6,4):cotton;
  p.push({shape:cotton,at:[0,.032,0],size:[1.618,.375,1.626],color:"#ecffff"},
    {shape:new TorusGeometry(1.564,.093,4,low?15:22),turn:[Math.PI/2,0,0],at:[0,.037,0],color:velvet},
    {shape:new CylinderGeometry(.214,.257,.089,8),at:[0,.409,0],color:gold});
  for(let i=0;i<16;i++){
    const t=i*Math.PI/8;
    p.push({shape:box,at:[1.323*Math.sin(t),.269,1.323*Math.cos(t)],size:[.27,.057,.066],turn:[0,t,0],color:thread});
  }
  for(const s of [-1,1])for(const q of [-1,1]){
    p.push({shape:tuft,at:[s*1.021,.064,q*1.021],size:[.316,.235,.307],color:"#ecffff"});
  }
  return piecesOf(p);
}
function cork(low:boolean){
  const ball=new SphereGeometry(1,low?9:14,low?7:11),speck=low?new SphereGeometry(1,5,3):ball,p:Piece[]=[
    {shape:ball,color:velvet,size:.807},
    {shape:ball,color:"#d49e5e",size:.755,at:[.032,.068,.036]},
    {shape:new TorusGeometry(.761,.079,4,16),color:gold,turn:[0,0,.638]},
    {shape:new TorusGeometry(.792,.047,4,16),color:thread,turn:[0,0,-.934]},
  ];
  for(let i=0;i<15;i++){
    const t=i*2.398,y=-.632+i*.094,r=Math.sqrt(.585-y*y);
    p.push({shape:speck,at:[Math.sin(t)*r+.032,y+.061,r*Math.cos(t)+.039],size:[.097,.06,.088],color:"#9e552d"});
  }
  return piecesOf(p);
}
export function createPads(low=false){
  const mesh=new Group(),box=new BoxGeometry();
  const pillows=createMany(cushion(low),matte(),8);
  const stones=createMany(cork(low),matte(),2);
  const vents=createMany(piecesOf([
    {shape:new CylinderGeometry(.806,.989,.872,14),at:[0,-.439,0],color:velvet},
    {shape:new TorusGeometry(.767,.147,6,16),turn:[Math.PI/2,0,0],color:gold,glow:.167},
    {shape:new TorusGeometry(.596,.054,4,16),turn:[Math.PI/2,0,0],color:thread,glow:.21},
  ]),matte(),2);
  const where=createMany(piecesOf([
    {shape:new TorusGeometry(1,.081,5,21),turn:[1.57,0,0],color:thread,glow:.387},
    ...[-1,1].map(s=>({shape:box,at:[s*.223,.06,0] as const,size:[.217,.119,.867] as const,turn:[0,s*.727,0] as const,color:velvet})),
  ]),matte(),1);
  const all=[pillows,stones,vents,where];for(const m of all)mesh.add(m.mesh);
  pillows.color(0,thread);vents.color(0,thread);
  return {mesh,show(s:GameState,t:number){
    const parts=s.boss?.parts,wave=s.phase==="wave";
    pillows.show(wave?s.idea?.parts:parts,(p,m,i)=>{
      if(p.id!=="pillow")return false;
      const k=Math.min(1,p.t/Math.max(.01,p.dur));
      const h=p.act==="sink"?Math.max(.061,1-k):p.act==="rise"?.08+.92*k:p.act==="squash"?.52:1;
      pillows.color(i,p.act==="sink"?"#d16e6f":p.act==="squash"?"#cbf36b":i%2?"#58d6d6":"#70bcff");
      const r=wave?.896:1;
      return m.makeScale(r,h,r).setPosition(0,.12*(h-1),0);
    });
    stones.show(parts?.slice(8,10),(p,m)=>p.act==="off"?false:m.makeRotationX(p.act==="roll"?-10*p.t:0));
    vents.show(parts?.slice(10,12),(p,m,i)=>{
      if(p.act==="off")return false;
      const k=p.act==="breathe"?1+.084*Math.sin(18*t):1;
      vents.color(i,p.act==="closed"?"#85ffbc":p.act==="breathe"?"#ff865e":"#ffffff");
      return m.makeScale(k,1,k);
    });
    where.show(parts?.slice(12,13),(p,m)=>{
      if(p.act==="off")return false;
      const r=(p.act==="roll"?1.14:.79)+.094*Math.sin(t*7);
      return m.makeScale(r,1,r).setPosition(0,.549,0);
    });
  },dispose(){for(const m of all)m.dispose();mesh.clear();}};
}
