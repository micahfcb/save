/** Pairs in a wooden memory game. Each lid flips to expose a carved emblem. */
import { CylinderGeometry, ExtrudeGeometry, Group, Matrix4, Shape, TorusGeometry, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { cap, CAP_SEAT, nut } from "../../bosses/nutty/model.ts";
import { createMany } from "../../bricks/many.ts";
import { piecesOf, matte, type Piece } from "../../bricks/pieces.ts";

function badge(id:number,low:boolean){
  const sky=["#267e8b","#316145","#a23828","#4f4084"][id],ink=["#fcfbed","#b4ef66","#ffcf46","#ffc5e0"][id];
  const disc=new CylinderGeometry(.595,.6,.113,low?14:26);
  const pieces:Piece[]=[{shape:disc,color:sky},{shape:new TorusGeometry(.553,.034,4,low?14:24),turn:[Math.PI/2,0,0],color:"#ffc878",at:[0,.074,0]}];
  const shape=new Shape();
  if(id===0){
    shape.moveTo(-.46,-.18);shape.lineTo(-.15,.23);shape.lineTo(.06,.06);shape.lineTo(.223,.36);
    shape.lineTo(.461,-.18);shape.closePath();
  }
  if(id===1){
    shape.moveTo(0,.46);
    for(const [x,y] of [[.32,.07],[.17,.07],[.4,-.22],[.064,-.22],[.064,-.41],[-.064,-.41],[-.064,-.22],[-.4,-.22],[-.17,.07],[-.32,.07]])shape.lineTo(x,y);
    shape.closePath();
  }
  if(id===2){
    for(let i=0;i<16;i++){
      const r=i%2?.27:.46,a=i*Math.PI/8;
      const x=r*Math.sin(a),y=r*Math.cos(a);
      if(i)shape.lineTo(x,y);else shape.moveTo(x,y);
    }
    shape.closePath();
  }
  if(id===3){
    shape.moveTo(.21,.39);
    shape.bezierCurveTo(-.45,.55,-.62,-.36,-.025,-.409);
    shape.quadraticCurveTo(.24,-.43,.40,-.24);
    shape.bezierCurveTo(-.12,-.28,-.192,.25,.21,.39);
  }
  pieces.push({shape:new ExtrudeGeometry(shape,{depth:.032,bevelEnabled:false,curveSegments:low?5:9}),at:[0,.076,.026],turn:[-Math.PI/2,0,0],color:ink,glow:.35});
  return piecesOf(pieces);
}

export function createPads(low:boolean){
  const mesh=new Group(),turn=new Matrix4(),scale=new Vector3();
  const tops=createMany(cap(!low),matte({gloss:.2}),8);
  const bases=createMany(nut(!low,false),matte({gloss:.18}),8);
  const rings=createMany(piecesOf([{shape:new TorusGeometry(.93,.061,4,16),turn:[-Math.PI/2,0,0],color:"#fbb849",glow:.55}]),matte(),9);
  const faces=Array.from({length:4},(_,i)=>createMany(badge(i,low),matte({gloss:.21}),2));
  mesh.add(tops.mesh,bases.mesh,rings.mesh,...faces.map(f=>f.mesh));
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="nutty";
    const parts=(live?b.parts:s.idea?.parts)??[];
    mesh.visible=parts.length>0&&(!live||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    const nuts=parts.filter(p=>p.id.startsWith("nut")&&p.act!=="off");
    bases.mesh.count=tops.mesh.count=Math.min(nuts.length,8);
    bases.show(nuts,(p,a)=>a.makeScale(1,1,1));
    tops.show(nuts,(p,a)=>{
      const open=["open","match","peek"].includes(p.act);
      const f=open?Math.min(1,p.t*5):p.act==="close"?Math.max(0,1-p.t*5):0;
      a.makeRotationY(p.heading).multiply(turn.makeRotationX(-1.7*f)).setPosition(0,CAP_SEAT+.59*Math.sin(f*Math.PI*.71),-1.08*f);
    });
    faces.forEach((f,i)=>{
      const open=nuts.filter(p=>p.id==="nut"+i&&["open","match","peek","close"].includes(p.act));
      f.mesh.count=Math.min(2,open.length);
      f.show(open,(p,a)=>{
        const k=p.act==="close"?Math.max(.001,1-p.t*5):Math.min(1,.12+p.t*5);
        a.makeRotationY(p.heading).multiply(turn.makeRotationX(.73*k)).scale(scale.setScalar(k*1.32)).setPosition(0,CAP_SEAT+.61*k,.43*k);
      });
    });
    const marks=parts.filter(p=>(p.id==="guide"||p.id==="pad")&&p.act!=="off");
    rings.mesh.count=Math.min(marks.length,9);
    rings.show(marks,(p,a)=>a.makeScale(1,1,1).setPosition(0,.11+.018*Math.sin(4*time),0));
  }
  return {mesh,show,dispose(){
    for(const f of [bases,tops,rings,...faces])f.dispose();
    mesh.clear();
  }};
}
