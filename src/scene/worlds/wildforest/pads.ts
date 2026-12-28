/** Safe steps, leaf umbrellas and ribbons carried sideways on the wind. */
import { CatmullRomCurve3, CylinderGeometry, Group, Matrix4, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { egg,sprig } from "../../bosses/rusty/model.ts";

function canopy(low:boolean){
  const p:Piece[]=[];
  const lobe=new SphereGeometry(1,low?8:15,low?4:8);
  const stem=new CylinderGeometry(.048,.062,1,low?5:9);
  p.push({shape:stem,at:[-.86,.95,-.56],size:[1,2.16,1],turn:[0,0,-.38],color:"#43662f"});
  for(let i=0;i<5;i++){
    const a=i*1.256, k=i%2?.93:1;
    p.push({shape:lobe,at:[k*.48*Math.sin(a)-.36,1.98,k*.48*Math.cos(a)-.65],
      turn:[0,a,0],size:[.57,.11,k*.94],color:i%2?"#51aa52":"#73bd46"});
    p.push({shape:stem,at:[.57*Math.sin(a)-.36,2.092,.57*Math.cos(a)-.65],
      turn:[Math.PI/2,0,-a],size:[.37,1.12,.37],color:"#dbe572"});
  }
  return piecesOf(p);
}

export function createPads(low:boolean){
  const mesh=new Group(),tilt=new Matrix4(),scale=new Vector3();
  const stones=createMany(piecesOf([
    {shape:new CylinderGeometry(.96,1.1,.19,low?9:17),color:"#555c5a",at:[0,.07,0]},
    {shape:new CylinderGeometry(.79,.83,.073,low?9:17),color:"#acb8a0",at:[.034,.17,0]},
    {shape:new SphereGeometry(1,7,4),color:"#7da336",at:[-.51,.192,.44],size:[.42,.088,.31]},
  ]),matte(),5);
  const eggs=createMany(egg(!low),matte({gloss:.32}),4);
  const leaves=createMany(canopy(low),matte(),3);
  const highlights=createMany(piecesOf([{shape:new TorusGeometry(1,.056,4,low?15:24),turn:[Math.PI/2,0,0],color:"#ffda67",glow:.59}]),matte(),6);
  const streak=new CatmullRomCurve3([[-1.75,0,0],[-.2,.12,0],[.94,.04,0],[1.2,.31,0],[.93,.53,0],[.82,.37,0]].map(v=>new Vector3(...v)));
  const breeze=createMany(piecesOf([{shape:new TubeGeometry(streak,low?16:32,.044,4),color:"#b5f9ff",glow:.6}]),matte(),4);
  const moss=createMany(sprig(!low),matte(),3);
  const all=[stones,eggs,leaves,highlights,breeze,moss];
  mesh.add(...all.map(o=>o.mesh));
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="rusty";
    const parts=((live?b.parts:s.idea?.parts)??[]).filter(p=>p.act!=="off");
    mesh.visible=!!parts.length;
    if(!mesh.visible)return;
    const of=(id:string)=>parts.filter(p=>p.id===id);
    const disks=of("stone"),fruit=of("egg"),umbrellas=of("leaf");
    const rings=parts.filter(p=>p.id==="guide"||p.id==="stone"&&p.act==="crossed");
    const air=of("wind").flatMap(w=>[w,w,w,w]);
    const beds=of("moss");
    all.forEach((o,i)=>o.mesh.count=[disks,fruit,umbrellas,rings,air,beds][i].length);
    moss.show(beds,(p,m)=>{
      const k=p.act==="live"?1+Math.min(1,p.t*4):.75;
      m.makeScale(k,.72,k);
    });
    stones.show(disks);
    eggs.show(fruit,(p,m)=>{
      const angle=p.act==="roll"?-p.t*8:Math.sin(time*3)*.05;
      m.makeRotationX(angle).multiply(tilt.makeRotationZ(.076)).setPosition(0,Math.max(.46-p.pos[1],0)-.46*Math.cos(angle),-.46*Math.sin(angle));
    });
    leaves.show(umbrellas,(p,m)=>m.makeRotationY(p.heading).multiply(tilt.makeRotationZ(.049*Math.sin(time*3))));
    highlights.show(rings,(p,m)=>{
      const step=p.id==="stone";
      const k=step?.88:1+.09*Math.cos(time*5);
      m.makeScale(k,1,k).setPosition(0,.253,0);
      highlights.color(rings.indexOf(p),step?"#7dffb6":"#ffe688");
    });
    breeze.show(air,(p,m,i)=>{
      const fast=p.act==="gust";
      const u=(time*(fast?1.8:.57)+i*.29)%1;
      m.makeRotationY(p.heading).scale(scale.setScalar(.1+Math.sin(Math.PI*u)*(fast?1.15:.62)))
        .setPosition((i-1.5)*.77,.42+i*.32,-(u-.5)*8);
    });
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}
