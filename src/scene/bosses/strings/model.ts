/** Master Strings is turned maple. Brass pins, tails, and a removable opera hat. */
import { BoxGeometry, CylinderGeometry, OctahedronGeometry, SphereGeometry, type BufferGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, hat: 7 } as const;
export const JOINT = [[0,.71,0],[0,1.5,0],[.481,1.34,0],[-.481,1.34,0],[.228,.716,0],[-.228,.716,0],[0,1.36,-.28],[0,2.34,0]] as const;
export const TALL = 2.93, JOINTS = JOINT.length + FACE;
const ink="#301d42", maple="#fbc88a", edge="#ab5832", wine="#9f163f", red="#f3344e", gold="#ffbe43", silk="#fff1c5", sea="#087380";
export const face = (fine=true) => createFace({first:JOINT.length,at:[0,1.988,.417],eye:.144,apart:.203,skin:maple,mouth:{down:.247,wide:.187,out:.028},fine});

export function draw(fine:boolean,hero=false):BufferGeometry {
  const p:Piece[]=[], n=fine?18:10, ball=new SphereGeometry(1,fine?12:8,fine?8:5), cut=new OctahedronGeometry(1), box=new BoxGeometry();
  const oval=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,tilt=0,shape:BufferGeometry=ball)=>
    p.push({shape,bone,at:[x,y,z],size:[w,h,d],color,turn:[0,0,tilt]});
  const lathe=(bone:number,x:number,y:number,z:number,top:number,base:number,h:number,color:string,depth=1,steps=n)=>
    p.push({shape:new CylinderGeometry(top,base,h,steps),bone,at:[x,y,z],color,size:[1,1,depth]});
  const {body,head,hat,cape}=J;
  lathe(body,0,.786,0,.337,.396,.225,ink,.78);
  lathe(body,0,1.113,0,.488,.323,.582,hero?"#147ab6":sea,.72);
  lathe(body,0,.89,0,.35,.347,.077,gold,.78);
  lathe(body,0,1.402,0,.31,.47,.124,ink,.73);
  lathe(body,0,1.495,0,.32,.44,.102,silk,.83,12);
  for(let i=0;i<3;i++) oval(body,0,1.242-i*.114,.314-i*.025,.046,.044,.034,gold);
  lathe(head,0,1.703,0,.487,.343,.203,maple,.895);
  lathe(head,0,1.999,0,.502,.487,.393,maple,.895);
  lathe(head,0,2.242,0,.427,.51,.139,maple,.895);
  oval(head,0,1.869,.461,.076,.079,.117,"#e1733f");
  oval(head,0,2.035,-.211,.53,.454,.336,ink);
  lathe(hat,0,2.349,0,.641,.628,.087,ink,.85);
  lathe(hat,0,2.587,0,.444,.352,.456,ink,.89);
  lathe(hat,0,2.445,0,.386,.356,.107,wine,.91);
  lathe(hat,0,2.5,0,.388,.39,.03,gold,.925);
  lathe(hat,0,2.829,0,.462,.445,.047,gold,.9);
  lathe(hat,0,2.858,0,.414,.429,.025,ink,.88);
  for(let i=0;i<4;i++) oval(hat,.399+.068*i,2.51+.101*i,.21,.083,.185-.019*i,.044,i%2?red:wine,-.68,cut);
  oval(hat,.386,2.475,.25,.093,.118,.061,gold,0,cut);
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR,x=.481*s,u=.228*s;
    oval(head,.481*s,1.932,0,.108,.154,.133,edge);
    oval(head,.495*s,1.937,.063,.093,.133,.097,gold);
    oval(head,.343*s,1.84,.324,.101,.073,.078,"#e96147");
    oval(head,.451*s,2.157,.088,.124,.192,.194,ink,-s*.43);
    oval(head,.345*s,2.267,.238,.181,.114,.168,ink,s*.54);
    oval(body,.128*s,1.394,.347,.158,.103,.076,red,s*.13);
    oval(body,.245*s,.739,-.205,.185,.404,.092,hero?wine:sea,s*.28,cut);
    oval(body,.197*s,1.221,.264,.092,.17,.042,silk,s*.56,cut);
    oval(arm,x,1.333,0,.174,.156,.171,gold);
    lathe(arm,x,1.162,0,.146,.105,.278,sea,.92,8);
    oval(arm,x,1.012,0,.097,.098,.103,edge);
    oval(arm,x,1.012,.092,.053,.055,.028,gold);
    lathe(arm,x,.864,0,.087,.114,.231,maple,.94,8);
    lathe(arm,x,.753,0,.138,.158,.101,wine,.9,8);
    lathe(arm,x,.714,0,.163,.163,.032,gold,.92,8);
    oval(arm,x,.599,0,.14,.138,.137,silk);
    oval(arm,x-.079*s,.633,.092,.068,.097,.079,silk);
    lathe(leg,u,.567,0,.148,.108,.28,ink,.88,8);
    oval(leg,u,.42,0,.112,.119,.114,edge);
    oval(leg,u,.42,.103,.054,.055,.034,gold);
    lathe(leg,u,.286,0,.077,.102,.178,maple,.91,8);
    lathe(leg,u,.205,0,.137,.128,.085,wine,1,8);
    oval(leg,u,.118,.069,.169,.123,.25,ink);
    oval(leg,u,.071,.169,.18,.069,.216,ink);
    oval(leg,u,.143,.229,.128,.052,.104,gold);
  }
  oval(body,0,1.407,.404,.066,.07,.053,gold);
  if(hero){
    oval(cape,0,.955,-.38,.548,.521,.084,wine);
    oval(cape,0,.948,-.466,.276,.29,.029,gold,0,cut);
    oval(cape,0,1.025,-.492,.262,.046,.028,silk,0,box);
  }
  return piecesOf([...p,...face(fine).pieces]);
}
