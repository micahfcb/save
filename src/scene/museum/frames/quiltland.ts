/** A quilt binding stitched around the nursery print. */
import { BoxGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { swatch } from "../../bosses/patch/model.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const PLUM="#715577",LILAC="#ad93b3",COTTON="#e5bd9d",CREAM="#f8dab3";
const PATCH=["#b47c95","#8b9eb8","#d4a18e","#9cb1a1"];
type P=[number,number,number];

export function frame():BufferGeometry {
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),riv=new SphereGeometry(1,8,5);
  const bar=(at:P,size:P,color:string)=>p.push({shape:box,at,size,color});
  const seam=(points:P[],r:number,color:string,n=10)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(points.map(v=>new Vector3(...v))),n,r,4),at:[0,0,0],color,
  });
  const patch=new Shape();
  patch.moveTo(-.274,-.126);patch.quadraticCurveTo(-.296,-.111,-.289,-.065);patch.lineTo(-.281,.086);
  patch.quadraticCurveTo(-.288,.127,-.240,.130);patch.lineTo(.256,.114);patch.quadraticCurveTo(.290,.112,.287,.066);
  patch.lineTo(.283,-.091);patch.quadraticCurveTo(.281,-.129,.232,-.128);patch.closePath();
  const felt=new ExtrudeGeometry(patch,{depth:.024,bevelEnabled:true,bevelSize:.018,bevelThickness:.022,bevelSegments:1,curveSegments:2});

  for(const side of [-1,1]){
    bar([0,side*(H+.177),.160],[OPEN.w+.72,.355,.32],PLUM);
    bar([side*(W+.177),0,.160],[.355,OPEN.h,.32],PLUM);
    bar([0,side*(H+.027),.343],[OPEN.w+.094,.039,.037],COTTON);
    bar([side*(W+.027),0,.343],[.039,OPEN.h+.059,.037],COTTON);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.538;
      p.push({shape:felt,at:[x,side*(H+.175),.326],color:PATCH[(i+(side>0?1:0))%4]});
      for(const dy of [-.09,.09])for(let j=0;j<3;j++){
        const at=x-.191+j*.181,y=side*(H+.177)+dy;
        seam([[at,y,.379],[at+.048,y+.01,.381]],.008,CREAM,1);
      }
    }
    for(let i=0;i<4;i++){
      const y=(i-1.5)*.49;
      p.push({shape:felt,at:[side*(W+.172),y,.325],size:[.88,1.03,1],turn:[0,0,Math.PI/2],color:PATCH[(i+(side>0?2:0))%4]});
      for(const dx of [-.09,.09])for(let j=0;j<3;j++){
        const x=side*(W+.172)+dx, at=y-.165+j*.146;
        seam([[x,at,.379],[x+.012,at+.05,.381]],.008,CREAM,1);
      }
    }
    for(const vertical of [-1,1]){
      const x=side*(W+.176),y=vertical*(H+.176);
      p.push({shape:riv,at:[x,y,.334],size:[.155,.156,.059],color:LILAC});
      p.push({shape:riv,at:[x,y,.390],size:[.049,.046,.017],color:CREAM});
      for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5;
        p.push({shape:riv,at:[x+.075*Math.sin(a),y+.075*Math.cos(a),.385],size:[.029,.046,.017],turn:[0,0,-a],color:COTTON});
      }
    }
    seam([[side*1.71,-H-.329,.325],[side*1.15,-H-.320,.346],[side*.58,-H-.329,.341],[side*.22,-H-.314,.339]],.018,COTTON,16);
  }
  bar([0,-H-.163,.367],[.305,.261,.047],PLUM);
  p.push({shape:swatch(false,0),at:[0,-H-.158,.407],size:.173,turn:[Math.PI/2,0,.05],color:"#e3a2ad"});
  return frameOf(p);
}
