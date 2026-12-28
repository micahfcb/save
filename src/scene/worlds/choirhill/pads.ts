/** Felt songbirds. Their crests repeat at a larger scale on the matching stools. */
import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, Group, Matrix4, OctahedronGeometry, RingGeometry, SphereGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany, type Many } from "../../bricks/many.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";

const INK="#341537", GOLD="#ffd464", IVORY="#fff6d7", DYES=["#ed426a","#18d4d8","#ffb525"];
const flat=[-Math.PI/2,0,0] as const;
function crest(i:number,y:number,z:number,k:number):Piece[]{
  // Diamond, fork and fan. The same silhouette works in monochrome.
  const color=DYES[i];
  const diamond=new OctahedronGeometry(1);
  return Array.from({length:i+1},(_,j)=>{
    const offset=j-i/2;
    return {shape:diamond,color,at:[offset*.19*k,y-(i===2?.05:0)*Math.abs(offset)*k,z],
      size:[(i===0?.20:.105)*k,(i===1?.27:.23)*k,.095*k],
      turn:[.54,0,-offset*.50],glow:.46};
  });
}
function bird(i:number,low:boolean){
  const ell=new SphereGeometry(1,low?6:11,low?4:7);
  const pieces:Piece[]=[
    {shape:ell,size:[.38,.38,.31],color:DYES[i]},
    {shape:ell,at:[0,.02,.13],size:[.313,.34,.255],color:IVORY},
    {shape:new ConeGeometry(.1,.21,4),at:[0,0,.428],turn:[Math.PI/2,0,0],color:"#ee6340"},
    ...crest(i,.48,.08,1),
  ];
  for(const side of [-1,1]){
    pieces.push({shape:ell,at:[.13*side,.126,.36],size:[.052,.072,.046],color:INK},
      {shape:ell,at:[.354*side,-.042,0],size:[.105,.235,.179],turn:[-.5,0,.44*side],color:INK});
  }
  return pieces;
}
function stool(i:number):Piece[]{
  const disk=new CylinderGeometry(1,1,1,14);
  return [{shape:disk,at:[0,.092,0],size:[1.46,.18,.92],color:GOLD},
    {shape:disk,at:[0,.195,0],size:[1.37,.072,.84],color:INK},
    ...crest(i,.54,.85,1.93)];
}

function bush():Piece[]{
  const leaves:Piece[]=[];
  for(let j=-2;j<=2;++j){
    leaves.push({shape:new OctahedronGeometry(1),at:[.285*j,.29-.06*Math.abs(j),0],
      size:[.293,.52,.35],turn:[.22,0,-j*.55],color:j%2?"#167665":"#5ad294"});
  }
  return leaves;
}
function stage(){
  const fold=new CylinderGeometry(.47,.52,5.5,8), trim=new BoxGeometry();
  const scene:Piece[]=[];
  for(let j=-4;j<=4;j++)scene.push({shape:fold,at:[j*.72,2.76,.13*Math.cos(j*Math.PI)],
    color:j%2?"#831440":"#c7284d"});
  for(const y of [.24,.42])scene.push({shape:trim,at:[0,y,.62],size:[6.55,.093,.08],color:GOLD});
  return scene;
}

export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], scale=new Vector3();
  function display(p:Piece[],count:number){
    const batch=createMany(piecesOf(p),matte({gloss:.08,rim:.52}),count);
    mesh.add(batch.mesh);all.push(batch);return batch;
  }
  const groups=DYES.map((_,i)=>({birds:display(bird(i,low),8),seat:display(stool(i),1)}));
  const shrubs=display(bush(),8),curtain=display(stage(),2);
  const steps=display([
    {shape:new CylinderGeometry(1.22,1.24,.09,20),color:"#812959"},
    {shape:new RingGeometry(.94,1.11,24),at:[0,.06,0],turn:flat,color:IVORY,glow:.61},
    {shape:new BoxGeometry(.13,.085,1.23),at:[0,.08,0],turn:[0,-.38,0],color:IVORY},
    {shape:new CircleGeometry(.32,10),at:[-.27,.126,.48],turn:flat,color:IVORY},
    {shape:new BoxGeometry(.48,.085,.29),at:[.43,.083,-.48],color:IVORY},
  ],2);
  const rings=display([{shape:new RingGeometry(.91,1,48),turn:flat,color:"#ffffff",glow:.74}],4);
  const wings=[{pos:[-3.25,0,-11.5] as [number,number,number]},{pos:[3.25,0,-11.5] as [number,number,number]}];
  function show(s:GameState,t:number){
    const b=s.boss?.id==="diva"?s.boss:null;
    const parts=(b?b.parts:s.idea?.parts)?.filter(p=>p.act!=="off"&&p.act!=="hidden")??[];
    mesh.visible=!!b?.parts?.length||parts.length>0;
    if(!mesh.visible)return;
    const byId=(id:string)=>parts.filter(p=>p.id===id);
    function draw(out:Many,list:typeof parts,pose:(p:typeof parts[number],m:Matrix4,j:number)=>Matrix4){
      out.mesh.count=Math.min(list.length,out.mesh.instanceMatrix.count);
      out.show(list,pose);
    }
    curtain.mesh.count=b?.parts?.length?2:0;
    curtain.show(wings,(_,m,i)=>m.makeTranslation((i?1:-1)*6.24*(b?.x.curtain??0),0,0));
    draw(shrubs,parts.filter(p=>p.id.startsWith("leaf")),(p,m,j)=>{
      const live=p.act==="rustle",w=Math.sin(j*1.83+t*12);
      return m.makeRotationZ(live?.22*w:0).scale(scale.set(1,live?1+.12*w:.36,1));
    });
    groups.forEach(({birds,seat},i)=>{
      draw(seat,byId("perch"+i),(p,m)=>m.makeRotationY(Math.PI).scale(scale.set(1,p.act==="wait"?1.11+.15*Math.sin(t*6):1,1)));
      draw(birds,byId("bird"+i),(p,m,j)=>{
        const song=p.act==="sing", walk=p.act==="follow"||p.act==="spooked";
        const beat=Math.sin(t*(walk?13:7)+j*.72),k=song?1.28+.18*beat:1;
        // Keep the crest and face visible even as a bird runs towards the footlights.
        return m.makeRotationY(-Math.PI*.12*Math.sin(p.heading)+p.heading)
          .scale(scale.set(k,k*(1+.08*beat),k))
          .setPosition(0,(song?.28:walk?.19:.076)*Math.abs(beat),0);
      });
    });
    draw(steps,byId("beat"),(p,m,i)=>{
      const next=p.act==="next";
      steps.color(i,next?"#fffcc3":"#64cbb9");
      return m.makeScale(1,1,1).setPosition(0,next?.07+.05*Math.sin(6*t):.05,0);
    });
    draw(rings,parts.filter(p=>p.id==="guide"||p.id==="pulse"),(p,m,i)=>{
      const shock=p.id==="pulse";
      const r=shock?Math.max(.055,p.dur):1.09+.15*Math.sin(t*5);
      rings.color(i,shock?(p.act==="warn"?"#ff9038":"#ff4563"):"#fffab1");
      return m.makeScale(r,1,r).setPosition(0,shock?.04:.23,0);
    });
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

