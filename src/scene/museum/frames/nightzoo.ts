/** Charcoal frame with cut leaves and a little crescent scratched into the lower rail. */
import { BoxGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W=OPEN.w/2,H=OPEN.h/2;
const INK="#374355", NAVY="#515976", PLUM="#755d7d", JADE="#6b8b84", MINT="#9cb79e", GOLD="#c6a791";
type At=[number,number,number];

export function frame():BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1);
  const board=(at:At,size:At,color:string)=>p.push({shape:box,at,size,color});
  const stroke=(q:At[],r:number,color:string,n=17,glow=.03)=>p.push({
    shape:new TubeGeometry(new CatmullRomCurve3(q.map(v=>new Vector3(...v))),n,r,4),at:[0,0,0],color,glow,
  });
  const s=new Shape();
  s.moveTo(-.010,-.121);s.lineTo(-.073,-.048);s.lineTo(-.098,.021);
  s.quadraticCurveTo(-.058,.099,.012,.128);s.lineTo(.079,.066);
  s.quadraticCurveTo(.119,.016,.047,-.072);s.closePath();
  const leaf=new ExtrudeGeometry(s,{depth:.028,curveSegments:4,bevelEnabled:true,
    bevelSize:.010,bevelThickness:.011,bevelSegments:1});
  for(const s of [-1,1]){
    board([0,s*(H+.174),.152],[OPEN.w+.695,.343,.306],INK);
    board([s*(W+.176),0,.152],[.348,OPEN.h,.306],INK);
    board([0,s*(H+.160),.304],[OPEN.w+.638,.254,.063],NAVY);
    board([s*(W+.163),0,.304],[.252,OPEN.h+.609,.063],NAVY);
    board([0,s*(H+.042),.358],[OPEN.w+.122,.058,.072],JADE);
    board([s*(W+.043),0,.358],[.059,OPEN.h+.127,.072],JADE);
    for(const n of [.121,.215]){
      stroke([[-W+.028,s*(H+n),.356],[-.815,s*(H+n-.017),.366],[.085,s*(H+n+.018),.368],
        [.816,s*(H+n-.011),.367],[W-.026,s*(H+n),.357]],n<.16?.014:.017,n<.16?PLUM:MINT,24,.065);
      stroke([[s*(W+n),-H+.045,.356],[s*(W+n+.016),-.37,.367],[s*(W+n-.012),.38,.367],
        [s*(W+n),H-.041,.356]],n<.16?.014:.016,n<.16?PLUM:JADE,20,.052);
    }
    for(const row of [-1,1]){
      const x=s*(W+.174),y=row*(H+.170);
      board([x,y,.386],[.241,.242,.081],INK);
      p.push({shape:leaf,at:[x+.011*s,y,.434],turn:[0,0,-s*row*.64],color:row>0?MINT:PLUM,glow:.093});
      stroke([[x+.056*s,y-.063*row,.468],[x+.008*s,y,.469],[x-.057*s,y+.048*row,.469]],.012,GOLD,9,.077);
    }
    for(const x of [s*.429,s*.872,s*1.247]){
      p.push({shape:leaf,at:[x,s*(H+.174),.371],size:.45,turn:[0,0,s*1.23],color:s>0?JADE:PLUM,glow:.04});
    }
  }
  board([0,-H-.175,.388],[.369,.250,.079],INK);
  const moon=new Shape();
  moon.moveTo(.034,.103);
  moon.bezierCurveTo(-.156,.118,-.141,-.106,.027,-.106);
  moon.quadraticCurveTo(.088,-.102,.107,-.064);
  moon.quadraticCurveTo(-.039,-.107,-.050,-.012);
  moon.quadraticCurveTo(-.058,.064,.034,.103);moon.closePath();
  p.push({shape:new ExtrudeGeometry(moon,{depth:.027,curveSegments:10,bevelEnabled:false}),
    at:[.013,-H-.174,.445],turn:[0,0,-.392],color:GOLD,glow:.068});
  return frameOf(p);
}
