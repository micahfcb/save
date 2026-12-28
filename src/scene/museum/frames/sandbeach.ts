/** Tumbled driftwood with a shallow tide line and inlaid shells. */
import { BoxGeometry, CatmullRomCurve3, IcosahedronGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { scallop } from "../../bosses/sultan/model.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type At=[number,number,number];
const W=OPEN.w/2,H=OPEN.h/2;
const DRIFT="#9d7659", SAND="#c19c74", CREAM="#e7c99f", INK="#58746e", SEA="#7fa193", ROSE="#ce8f80";
const GOLD="#d6af76";

export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),shell=scallop(false),glass=new IcosahedronGeometry(1,0);
  const board=(at:At,size:At,color:string)=>p.push({shape:box,at,size,color});
  const tide=(q:At[],r:number,color:string,n=18)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(q.map(v=>new Vector3(...v))),n,r,5),at:[0,0,0],color,
  });
  for(const s of [-1,1]){
    board([0,s*(H+.178),.155],[OPEN.w+.694,.346,.307],DRIFT);
    board([s*(W+.174),0,.155],[.347,OPEN.h,.307],DRIFT);
    board([0,s*(H+.170),.310],[OPEN.w+.618,.238,.067],SAND);
    board([s*(W+.171),0,.310],[.240,OPEN.h+.626,.067],SAND);
    board([0,s*(H+.047),.353],[OPEN.w+.120,.062,.061],INK);
    board([s*(W+.045),0,.353],[.061,OPEN.h+.127,.061],INK);
    for(const j of [.120,.235]){
      tide([[-W+.025,s*(H+j),.359],[-.83,s*(H+j+.010),.367],[0,s*(H+j-.011),.373],
        [.86,s*(H+j+.017),.363],[W-.026,s*(H+j),.361]],j<.15?.020:.017,j<.15?SEA:CREAM,26);
      tide([[s*(W+j),-H+.038,.355],[s*(W+j-.012),-.38,.366],[s*(W+j+.009),.39,.364],
        [s*(W+j),H-.04,.356]],j<.15?.019:.016,j<.15?SEA:CREAM,23);
    }
    for(const row of [-1,1]){
      const x=s*(W+.172),y=row*(H+.169);
      p.push({shape:glass,at:[x,y,.383],size:[.124,.125,.052],turn:[.13,.16,s*row*.327],color:INK});
      p.push({shape:shell,at:[x,y,.431],size:[.169,.173,.133],turn:[-.18,0,-s*row*.523],color:row>0?CREAM:ROSE});
      p.push({shape:glass,at:[x-.067*s,y-.069*row,.432],size:[.042,.054,.026],turn:[0,.13,s*.62],color:SEA});
    }
  }
  board([0,-H-.177,.379],[.382,.229,.090],INK);
  p.push({shape:shell,at:[.018,-H-.181,.440],size:[.287,.266,.184],turn:[-.163,.110,.287],color:CREAM});
  p.push({shape:glass,at:[-.112,-H-.189,.447],size:[.052,.041,.029],turn:[0,.16,-.256],color:GOLD});
  return frameOf(p);
}
