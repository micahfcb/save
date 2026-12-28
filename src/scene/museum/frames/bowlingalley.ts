/** Purple velvet and low, chromed neon rails, with the league's star and ball emblems. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const VELVET="#2d1e45",UV="#7657a7",PINK="#ee68ad",LIME="#c9de7a",SILVER="#c6b1cd";
type Point=[number,number,number];

export function frame():BufferGeometry {
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),dot=new SphereGeometry(1,8,5);
  const block=(at:Point,size:Point,color:string,glow=0)=>p.push({shape:box,at,size,color,glow});
  const wire=(pos:Point[],radius:number,color:string,n=12,glow=.0)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(pos.map(q=>new Vector3(...q))),n,radius,6),
    at:[0,0,0],color,glow,
  });
  const star=new Shape();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=i%2?.043:.137;
    const x=Math.sin(a)*r,y=Math.cos(a)*r;
    if(i===0)star.moveTo(x,y);else star.lineTo(x,y);
  }
  star.closePath();
  const insignia=new ExtrudeGeometry(star,{depth:.027,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:1});

  for(const side of [-1,1]){
    block([0,side*(H+.166),.17],[OPEN.w+.668,.334,.34],VELVET);
    block([side*(W+.166),0,.17],[.334,OPEN.h,.34],VELVET);
    block([0,side*(H+.309),.34],[OPEN.w+.654,.045,.05],UV);
    block([side*(W+.306),0,.34],[.045,OPEN.h+.63,.05],UV);
    block([0,side*(H+.034),.37],[OPEN.w+.098,.037,.05],SILVER);
    block([side*(W+.034),0,.37],[.037,OPEN.h+.06,.05],SILVER);
    wire([[-1.48,side*(H+.159),.367],[-1.07,side*(H+.205),.369],[-.45,side*(H+.205),.369],
      [0,side*(H+.144),.370],[.45,side*(H+.147),.369],[1.05,side*(H+.197),.369],[1.47,side*(H+.174),.367]],.022,PINK,23,.35);
    wire([[-1.21,side*(H+.257),.362],[-.77,side*(H+.269),.37],[-.08,side*(H+.234),.365],
      [.68,side*(H+.237),.365],[1.18,side*(H+.262),.358]],.010,LIME,16,.23);
    wire([[side*(W+.159),-.77,.373],[side*(W+.224),-.37,.373],[side*(W+.190),.02,.376],
      [side*(W+.119),.42,.372],[side*(W+.178),.77,.370]],.021,side===1?PINK:UV,17,.37);
    for(const row of [-1,1]){
      const at:Point=[side*(W+.163),row*(H+.166),.382];
      p.push({shape:new TorusGeometry(.102,.014,5,16),at,color:UV,glow:.23});
      p.push({shape:insignia,at:[at[0],at[1],.405],turn:[0,0,side*row*.22],color:LIME,glow:.20});
    }
  }
  block([0,-H-.175,.383],[.378,.278,.052],VELVET);
  const ball=new CylinderGeometry(.114,.114,.077,19);
  p.push({shape:ball,at:[0,-H-.173,.416],turn:[Math.PI/2,0,0],color:"#aa71bb"});
  p.push({shape:new TorusGeometry(.113,.012,5,17),at:[0,-H-.173,.454],color:SILVER});
  for(const [x,y,r] of [[-.038,.029,.017],[.038,.029,.017],[0,-.031,.023]]){
    p.push({shape:dot,at:[x,-H-.173+y,.458],size:[r,r,.008],color:VELVET});
  }
  return frameOf(p);
}
