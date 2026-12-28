/** Oiled oak rails, carved growth rings and a tiny burned-in acorn. */
import { BoxGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type P=[number,number,number];
const W=OPEN.w/2,H=OPEN.h/2;
const DARK="#654135",SAND="#ce955d",CUT="#a06b48",CREAM="#e3b37b",TEAL="#578078";

export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1);
  const rail=(at:P,size:P,color:string)=>p.push({shape:box,at,size,color});
  const gouge=(pts:P[],radius:number,color:string,n=14,sect=5)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(pts.map(v=>new Vector3(...v))),n,radius,sect),
    at:[0,0,0],color,
  });
  const leaf=new Shape();
  leaf.moveTo(-.144,-.082);leaf.quadraticCurveTo(-.049,-.025,-.013,.026);
  leaf.quadraticCurveTo(.049,.119,.149,.079);leaf.quadraticCurveTo(.115,-.034,.020,-.053);
  leaf.quadraticCurveTo(-.077,-.076,-.144,-.082);
  const chip=new ExtrudeGeometry(leaf,{depth:.017,curveSegments:5,bevelEnabled:false});
  for(const side of [-1,1]){
    rail([0,side*(H+.167),.171],[OPEN.w+.68,.341,.342],DARK);
    rail([side*(W+.167),0,.171],[.341,OPEN.h,.342],DARK);
    rail([0,side*(H+.161),.336],[OPEN.w+.58,.256,.036],CUT);
    rail([side*(W+.163),0,.336],[.252,OPEN.h+.55,.036],CUT);
    rail([0,side*(H+.035),.365],[OPEN.w+.11,.041,.043],CREAM);
    rail([side*(W+.035),0,.365],[.041,OPEN.h+.101,.043],CREAM);
    for(let i=0;i<3;i++){
      const h=.098+i*.064;
      gouge(Array.from({length:9},(_,j):P=>[-1.58+j*.391,side*(H+h+.014*Math.sin(j*1.6+i*.48)),.365]),
        i===1?.014:.009,i===1?SAND:DARK,19);
      gouge(Array.from({length:10},(_,j):P=>[side*(W+h+.013*Math.sin(j*1.6+i*.48)),-.88+j*.191,.363]),
        i===1?.014:.009,i===1?SAND:DARK,18);
    }
    for(const top of [-1,1]){
      const at:P=[side*(W+.17),top*(H+.17),.371];
      p.push({shape:new TorusGeometry(.099,.020,5,15),at,color:CREAM});
      p.push({shape:new TorusGeometry(.057,.012,5,11),at:[at[0],at[1],.392],color:DARK});
      p.push({shape:chip,at:[at[0],at[1],.402],size:.56,turn:[0,0,side*top*.53],color:TEAL});
      p.push({shape:chip,at:[side*.973,top*(H+.157),.377],size:.81,turn:[0,0,side*top*.14],color:TEAL});
    }
  }
  const seed=new Shape();
  seed.moveTo(-.112,.05);seed.quadraticCurveTo(-.136,-.041,-.063,-.103);
  seed.quadraticCurveTo(.013,-.147,.069,-.088);seed.quadraticCurveTo(.137,-.043,.108,.053);
  seed.lineTo(-.112,.05);
  const hat=new Shape();
  hat.moveTo(-.136,.04);hat.quadraticCurveTo(-.117,.128,.008,.134);
  hat.quadraticCurveTo(.113,.121,.136,.042);hat.quadraticCurveTo(-.001,.010,-.136,.04);
  rail([0,-H-.167,.376],[.358,.282,.057],DARK);
  p.push({shape:new ExtrudeGeometry(seed,{depth:.030,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:6}),at:[0,-H-.175,.414],color:CREAM});
  p.push({shape:new ExtrudeGeometry(hat,{depth:.031,bevelEnabled:true,bevelThickness:.009,bevelSize:.01,bevelSegments:1,curveSegments:6}),at:[0,-H-.175,.424],color:SAND});
  gouge([[.010,-H-.054,.444],[.019,-H-.020,.445],[.056,-H-.008,.452]],.012,CREAM,6);
  return frameOf(p);
}
