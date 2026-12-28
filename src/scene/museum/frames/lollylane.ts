/** A sugar-glass frame with beveled corners and its own candy coil. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type At=[number,number,number];
const W=OPEN.w/2,H=OPEN.h/2;
const PLUM="#733854", BERRY="#a75171", CREAM="#f0c498", BRASS="#bd8871", ROSE="#d9899d";
export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),pip=new SphereGeometry(1,8,5);
  const panel=(at:At,size:At,color:string,glow=0)=>p.push({shape:box,at,size,color,glow});
  const thread=(q:At[],r:number,color:string,n=15,glow=0)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(q.map(v=>new Vector3(...v))),n,r,5),at:[0,0,0],color,glow,
  });
  const crystal=new Shape();
  crystal.moveTo(-.063,-.134);crystal.lineTo(.061,-.139);crystal.lineTo(.137,-.031);
  crystal.lineTo(.089,.106);crystal.lineTo(-.015,.148);crystal.lineTo(-.102,.079);crystal.lineTo(-.131,-.029);crystal.closePath();
  const shard=new ExtrudeGeometry(crystal,{depth:.040,bevelEnabled:true,bevelThickness:.013,bevelSize:.017,bevelSegments:1,curveSegments:1});
  for(const s of [-1,1]){
    panel([0,s*(H+.170),.17],[OPEN.w+.687,.349,.340],PLUM);
    panel([s*(W+.169),0,.17],[.347,OPEN.h,.340],PLUM);
    panel([0,s*(H+.175),.337],[OPEN.w+.638,.263,.039],BERRY);
    panel([s*(W+.176),0,.337],[.267,OPEN.h+.605,.039],BERRY);
    panel([0,s*(H+.033),.365],[OPEN.w+.109,.047,.055],CREAM);
    panel([s*(W+.032),0,.365],[.047,OPEN.h+.088,.055],CREAM);
    for(const row of [-1,1]){
      const x=s*(W+.171),y=row*(H+.176);
      p.push({shape:shard,at:[x,y,.387],turn:[0,0,s*row*.25],color:row>0?ROSE:BRASS,glow:.08});
      p.push({shape:pip,at:[x-.050*s,y+.059*row,.447],size:[.032,.049,.012],turn:[0,0,s*row*.25],color:CREAM,glow:.10});
    }
    for(const j of [.108,.203]){
      thread([[-1.48,s*(H+j),.366],[-1.04,s*(H+j+.016),.377],[0,s*(H+j-.009),.370],[1.01,s*(H+j+.016),.374],[1.49,s*(H+j),.369]],
        j<.15?.017:.012,j<.15?ROSE:BRASS,23,.08);
      thread([[s*(W+j),-.839,.369],[s*(W+j+.013),-.41,.373],[s*(W+j-.006),.358,.372],[s*(W+j),.836,.368]],
        j<.15?.019:.011,j<.15?ROSE:CREAM,19,.07);
    }
    for(const x of [s*.45,s*1.10]){
      p.push({shape:shard,at:[x,-H-.166,.374],size:.49,turn:[0,0,s*.68],color:ROSE,glow:.11});
    }
  }
  panel([0,-H-.174,.378],[.362,.273,.053],PLUM);
  p.push({shape:new CylinderGeometry(.112,.112,.029,18),at:[0,-H-.166,.416],turn:[Math.PI/2,0,0],color:ROSE});
  thread(Array.from({length:19},(_,i):At=>{
    const k=i/18,a=8.87*k+.9,r=.008+.083*k;
    return [Math.sin(a)*r,-H-.166+Math.cos(a)*r,.436];
  }),.012,CREAM,21,.11);
  return frameOf(p);
}
