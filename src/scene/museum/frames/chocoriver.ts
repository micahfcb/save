/** Sugar piping along a polished chocolate frame, with the Duke's spoon at the bottom. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const COCOA="#5c3430", MILK="#8c5141", ROSE="#a46066", BRASS="#c79556", VANILLA="#ecc698";
type At=[number,number,number];

export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),orb=new SphereGeometry(1,10,6);
  const panel=(at:At,size:At,color:string)=>p.push({shape:box,at,size,color});
  const cord=(q:At[],r:number,color:string,n=19,glow=0)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(q.map(v=>new Vector3(...v))),n,r,5),at:[0,0,0],color,glow,
  });
  const leaf=new Shape();
  leaf.moveTo(0,-.117);leaf.quadraticCurveTo(-.075,-.066,-.102,.003);
  leaf.quadraticCurveTo(-.099,.094,0,.129);leaf.quadraticCurveTo(.096,.089,.102,.002);
  leaf.quadraticCurveTo(.074,-.067,0,-.117);leaf.closePath();
  const sugar=new ExtrudeGeometry(leaf,{depth:.033,curveSegments:4,bevelEnabled:true,
    bevelSize:.011,bevelThickness:.016,bevelSegments:1});
  for(const s of [-1,1]){
    panel([0,s*(H+.176),.147],[OPEN.w+.689,.351,.294],COCOA);
    panel([s*(W+.176),0,.147],[.352,OPEN.h,.294],COCOA);
    panel([0,s*(H+.171),.296],[OPEN.w+.644,.260,.073],MILK);
    panel([s*(W+.167),0,.296],[.264,OPEN.h+.623,.073],MILK);
    panel([0,s*(H+.044),.351],[OPEN.w+.125,.056,.071],BRASS);
    panel([s*(W+.044),0,.351],[.056,OPEN.h+.127,.071],BRASS);
    for(const k of [-1,1]){
      const at:At=[s*(W+.176),k*(H+.181),.379];
      p.push({shape:sugar,at,turn:[0,0,-.64*s*k],color:ROSE});
      p.push({shape:orb,at:[at[0],at[1],.429],size:[.041,.049,.018],color:BRASS,glow:.06});
    }
    for(const y of [.112,.226]){
      cord([[-W+.047,s*(H+y),.349],[-.892,s*(H+y+.017),.356],[0,s*(H+y-.013),.367],
        [.889,s*(H+y+.015),.356],[W-.047,s*(H+y),.349]],
        y<.15?.017:.023,y<.15?BRASS:VANILLA,24,.056);
      cord([[s*(W+y),-H+.051,.346],[s*(W+y+.014),-.40,.359],[s*(W+y-.008),.344,.361],
        [s*(W+y),H-.052,.346]],y<.15?.016:.022,y<.15?BRASS:VANILLA,21,.051);
    }
    for(const x of [s*.60,s*1.20]){
      p.push({shape:sugar,at:[x,H+.172,.359],size:.42,turn:[0,0,-.66*s],color:BRASS,glow:.08});
      p.push({shape:sugar,at:[x,-H-.169,.358],size:.47,turn:[0,0,-.89*s],color:ROSE,glow:.06});
    }
  }
  const disk=new CylinderGeometry(.190,.187,.067,22);
  p.push({shape:disk,at:[0,-H-.174,.397],size:[1.45,1,.83],turn:[Math.PI/2,0,0],color:COCOA});
  cord([[-.177,-H-.234,.450],[-.084,-H-.197,.453],[.024,-H-.165,.456],[.118,-H-.123,.457]],
    .023,BRASS,13,.08);
  p.push({shape:orb,at:[.142,-H-.109,.468],size:[.093,.054,.022],turn:[0,0,.41],color:VANILLA,glow:.09});
  return frameOf(p);
}
