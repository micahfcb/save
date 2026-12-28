/** Patinated tin hardware on a deep green frame with raised leaf strokes. */
import { BoxGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type Point=[number,number,number];
const W=OPEN.w/2,H=OPEN.h/2;
const INK="#344b48", PATINA="#5e7768", LEAF="#708759", BRASS="#a28758", IVORY="#c4b287";
export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),rivet=new SphereGeometry(1,8,5);
  const bar=(at:Point,size:Point,color:string)=>p.push({shape:box,at,size,color});
  const ridge=(at:Point[],r:number,color:string,n=13)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(at.map(q=>new Vector3(...q))),n,r,5),at:[0,0,0],color,
  });
  const leaf=new Shape();
  leaf.moveTo(-.154,-.061);leaf.quadraticCurveTo(-.07,-.019,-.059,.039);leaf.quadraticCurveTo(.070,.153,.162,.106);
  leaf.quadraticCurveTo(.146,-.013,.044,-.071);leaf.quadraticCurveTo(-.053,-.076,-.154,-.061);
  const enamel=new ExtrudeGeometry(leaf,{depth:.021,curveSegments:6,bevelEnabled:true,bevelThickness:.009,bevelSize:.010,bevelSegments:1});
  for(const side of [-1,1]){
    bar([0,side*(H+.168),.170],[OPEN.w+.676,.342,.34],INK);
    bar([side*(W+.168),0,.170],[.342,OPEN.h,.34],INK);
    bar([0,side*(H+.166),.338],[OPEN.w+.614,.262,.032],PATINA);
    bar([side*(W+.164),0,.338],[.265,OPEN.h+.601,.032],PATINA);
    bar([0,side*(H+.029),.364],[OPEN.w+.126,.043,.045],BRASS);
    bar([side*(W+.031),0,.364],[.043,OPEN.h+.063,.045],BRASS);
    for(const y of [-1,1]){
      const x=side*(W+.168),at=y*(H+.167);
      bar([x,at,.366],[.235,.238,.055],INK);
      p.push({shape:enamel,at:[x,at,.409],turn:[0,0,y*side*.58],size:.73,color:LEAF});
      p.push({shape:rivet,at:[x+.078*side,at-.072*y,.415],size:[.024,.026,.016],color:IVORY});
      p.push({shape:rivet,at:[x-.063*side,at+.067*y,.414],size:[.023,.026,.016],color:BRASS});
    }
    for(const row of [0,1]){
      const h=H+.137+.053*row;
      ridge([[side*.26,h*side,.369],[side*.49,side*(h+.009),.379],[side*1.076,side*(h+.023-.031*row),.371],
        [side*1.42,h*side,.366]],.011,row?LEAF:BRASS,19);
      const x=side*(W+.151+.054*row);
      ridge([[x,-.79,.371],[x+side*.018,-.33,.369],[x-side*.014,.32,.373],[x,.79,.371]],.011,row?LEAF:IVORY,17);
    }
    p.push({shape:enamel,at:[side*.60,-H-.157,.390],turn:[0,0,side*.38],size:.64,color:LEAF});
  }
  bar([0,-H-.170,.384],[.361,.258,.065],INK);
  const coat=new Shape();
  coat.moveTo(-.162,-.040);coat.quadraticCurveTo(-.001,-.106,.161,-.045);
  coat.quadraticCurveTo(.151,.029,.106,.041);coat.quadraticCurveTo(0,.018,-.105,.041);
  coat.quadraticCurveTo(-.141,.016,-.162,-.040);
  p.push({shape:new ExtrudeGeometry(coat,{depth:.021,curveSegments:6,bevelEnabled:false}),at:[0,-H-.157,.423],color:BRASS});
  p.push({shape:rivet,at:[-.026,-H-.132,.423],size:[.059,.08,.033],turn:[0,0,.26],color:"#c2d0a5"});
  p.push({shape:rivet,at:[.057,-H-.133,.424],size:[.047,.058,.026],turn:[0,0,-.29],color:IVORY});
  return frameOf(p);
}
