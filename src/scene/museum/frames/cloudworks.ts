/** Wire-inlaid wet steel, with a little sun and cloud stamped into the lower rail. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type At=[number,number,number];
const W=OPEN.w/2,H=OPEN.h/2;
const NAVY="#455871", METAL="#7891a3", CHROME="#c0ccd0", BRASS="#c5a170", RAIN="#7ba4c4";
export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),rivet=new SphereGeometry(1,8,5);
  const rail=(at:At,size:At,color:string)=>p.push({shape:box,at,size,color});
  const wire=(at:At[],r:number,color:string,n=14)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(at.map(v=>new Vector3(...v))),n,r,5),at:[0,0,0],color,
  });
  const drop=new Shape();
  drop.moveTo(-.005,.111);drop.quadraticCurveTo(-.100,.003,-.083,-.041);
  drop.quadraticCurveTo(-.069,-.112,.008,-.109);drop.quadraticCurveTo(.092,-.100,.086,-.033);
  drop.quadraticCurveTo(.072,.018,-.005,.111);
  const glass=new ExtrudeGeometry(drop,{depth:.021,bevelEnabled:true,bevelThickness:.01,bevelSize:.009,bevelSegments:1,curveSegments:6});
  for(const sign of [-1,1]){
    rail([0,sign*(H+.174),.170],[OPEN.w+.698,.350,.340],NAVY);
    rail([sign*(W+.174),0,.170],[.350,OPEN.h,.340],NAVY);
    rail([0,sign*(H+.181),.336],[OPEN.w+.64,.255,.033],METAL);
    rail([sign*(W+.173),0,.337],[.252,OPEN.h+.607,.033],METAL);
    rail([0,sign*(H+.040),.367],[OPEN.w+.108,.040,.050],CHROME);
    rail([sign*(W+.041),0,.367],[.043,OPEN.h+.077,.050],CHROME);
    for(const s of [-1,1]){
      const at:At=[sign*(W+.172),s*(H+.173),.380];
      p.push({shape:new TorusGeometry(.107,.013,5,17),at,color:CHROME});
      p.push({shape:glass,at:[at[0],at[1],.397],size:.80,turn:[0,0,.25*sign],color:RAIN});
      for(const [x,y] of [[-.085,.076],[.085,-.076]]){
        p.push({shape:rivet,at:[at[0]+x,at[1]+y,.410],size:[.021,.021,.015],color:BRASS});
      }
    }
    for(let i=0;i<2;i++){
      wire(Array.from({length:10},(_,j):At=>[-1.47+j*.329,sign*(H+.148+.057*i+.009*Math.sin(j*.81)),.370]),
        i===0?.012:.008,i===0?BRASS:CHROME,21);
      wire(Array.from({length:9},(_,j):At=>[sign*(W+.152+.060*i+.009*Math.cos(j*.73)),-.823+j*.204,.372]),
        i===0?.012:.008,i===0?BRASS:CHROME,17);
    }
    for(let j=0;j<7;j++){
      rail([(j-3)*.36,sign*(H+.268),.371],[.074,.019,.031],j%3===1?BRASS:NAVY);
    }
  }

  const sun=new CylinderGeometry(.085,.085,.022,16);
  p.push({shape:sun,at:[-.046,-H-.141,.421],turn:[Math.PI/2,0,0],color:"#e8b869",glow:.08});
  rail([0,-H-.172,.384],[.355,.281,.052],NAVY);
  for(const [x,y,rx,ry] of [[-.068,-.036,.077,.057],[.004,-.019,.089,.078],[.068,-.041,.063,.050]]){
    p.push({shape:rivet,at:[x,-H-.157+y,.435],size:[rx,ry,.027],color:"#d5dce0"});
  }
  p.push({shape:glass,at:[.073,-H-.257,.444],size:.26,turn:[0,0,.25],color:RAIN});
  return frameOf(p);
}
