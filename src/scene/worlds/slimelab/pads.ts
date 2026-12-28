import { BoxGeometry,CylinderGeometry,RingGeometry,SphereGeometry,TorusGeometry,OctahedronGeometry, Group, Matrix4, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";

const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44,one=new Vector3();
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const INK="#232052",FOAM="#fffde3",MINT="#59efb4",GOLD="#fadb64",CORAL="#ff5f72";
  const vialColors=["#ff4d62","#4eb1fa","#ffd344"];
  const lab=part("Bubbling cauldron",[
    {shape:new CylinderGeometry(1.27,1.15,.86,n),at:[0,.43,0],color:INK},
    {shape:new CylinderGeometry(1.27,1.26,.25,n),at:[0,.33,0],color:MINT},
    {shape:new TorusGeometry(1.29,.128,6,n),turn:flat,at:[0,.87,0],color:FOAM},
    {shape:new TorusGeometry(1.16,.088,5,n),turn:flat,at:[0,.085,0],color:GOLD},
  ]);
  // Every liquid has a stamp. The cauldron and door use the same stamps as its two flasks.
  const sphere=new SphereGeometry(1,low?9:16,low?6:11);
  function symbol(i:number,x:number,y:number,z:number,s:number):Piece[]{
    const at=[x,y,z] as const;
    if(i===0)return [{shape:new TorusGeometry(.28*s,.092*s,low?4:7,12),at,color:FOAM,glow:.34}];
    if(i===1)return [{shape:cube,size:[.54*s,.54*s,.076],at,turn:[0,0,.7854],color:FOAM,glow:.31}];
    return [0,1.5708].map<Piece>(a=>({shape:cube,size:[.22*s,.78*s,.086],at,turn:[0,0,a],color:FOAM,glow:.33}));
  }
  const flasks=vialColors.map((color,i)=>part("Printed flask",[
    {shape:new CylinderGeometry(.35,.71,1.05,9),color,at:[0,-.12,0]},
    {shape:new CylinderGeometry(.32,.32,.56,9),color:MINT,at:[0,.65,0]},
    {shape:new CylinderGeometry(.36,.36,.118,9),color:INK,at:[0,.96,0]},
    {shape:new CylinderGeometry(.23,.21,.24,9),color:GOLD,at:[0,1.04,0]},
    {shape:new TorusGeometry(.701,.061,5,12),turn:flat,at:[0,-.61,0],color:FOAM},
    {shape:sphere,at:[0,-.17,.56],size:[.52,.53,.16],color:INK},
    ...symbol(i,0,-.17,.73,1),
    {shape:cube,size:[.089,.82,.085],at:[-.36,.03,.32],turn:[0,0,-.24],color:FOAM,glow:.61},
  ]));
  const recipes=[[0,1],[1,2],[0,2]];
  const mixtures=["#b45bf6","#4ee580","#ff8b37"];
  const doors=recipes.map(([a,b],i)=>part("Two-part lock",[
    {shape:cube,size:[3.24,3.38,.66],at:[0,1.69,0],color:INK},
    {shape:cube,size:[2.98,3.22,.43],at:[0,1.61,.21],color:mixtures[i]},
    {shape:cube,size:[2.68,1.32,.31],at:[0,1.87,.42],color:INK},
    {shape:new TorusGeometry(.56,.06,4,16),at:[-.69,1.87,.605],color:vialColors[a]},
    {shape:new TorusGeometry(.56,.06,4,16),at:[.69,1.87,.605],color:vialColors[b]},
    ...symbol(a,-.69,1.87,.626,1.12),...symbol(b,.69,1.87,.626,1.12),
    ...[-1,1].map<Piece>(s=>({shape:new CylinderGeometry(.12,.12,3.19,7),at:[1.5*s,1.6,.46],color:FOAM})),
    {shape:sphere,size:[.52,.36,.21],at:[0,3.29,.21],color:mixtures[i]},
  ]));
  const liquid=part("Foamy mixture",[
    {shape:new CylinderGeometry(1.15,1,.32,n),color:"#ffffff",glow:.23},
    ...[-1,1,0].map<Piece>((s,i)=>({shape:sphere,size:[.22,.19,.22],at:[s*.57,.13,.31*Math.sin(i*4)],color:"#fefffa",glow:.26})),
  ]);

  const drops=vialColors.map(c=>part("Airborne ink",[{shape:sphere,size:.135,color:c,glow:.26}],9));
  const halo=part("Recipe",[
    {shape:new RingGeometry(1.64,1.83,n),turn:flat,color:GOLD,glow:.4},
    {shape:new RingGeometry(1.88,1.97,n),turn:flat,color:FOAM,glow:.35},
  ]);
  function show(s:GameState,t:number){
    const b=s.boss?.id==="gloop"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }

    draw(lab,"mixer");
    draw(halo,"door"+(b?.x.door??-1),(v,m)=>m.makeScale(1+.05*Math.sin(t*5),1,.73).setPosition(0,.033,0));
    for(let i=0;i<3;i++){
      draw(drops[i],"drop"+i);
      draw(flasks[i],"flask"+i,(v,m)=>{
        const fill=b?.x["fill"+i]??(v.act==="empty"?0:1);
        flasks[i].color(0,fill<.01?"#9daccb":"#ffffff");
        const k=v.act==="empty"?.78:1;
        return m.makeRotationZ(v.act==="pour"||v.act==="spill"?v.dur:.046*Math.sin(t*4+i)).scale(one.setScalar(k)).setPosition(0,(k-1)*.63,0);
      });
      draw(doors[i],"door"+i,(v,m)=>m.makeScale(1,v.act==="open"?Math.max(.01,1-2*v.t):1,1));
    }
    draw(liquid,"mix",(v,m)=>{
      const x=b?.x??s.idea?.x;
      const ink=vialColors[[1,2,4].indexOf(x?.mask??0)];
      liquid.color(0,mixtures[x?.mix??-1]??ink??MINT);
      return m.makeScale(1,.39+.68*v.dur+.15*Math.sin(t*9),1);
    });
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

