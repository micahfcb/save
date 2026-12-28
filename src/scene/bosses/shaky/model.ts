/** A fluted sundae glass on roller skates, with a bendy soda straw and a spiral of soft serve. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,straw:7} as const;
export const JOINT=[[0,.49,0],[0,1.25,0],[.584,1.19,0],[-.584,1.19,0],[.313,.5,0],[-.313,.5,0],[0,1.366,-.547],[.552,2.21,-.04]] as const;
export const TALL=3.15,JOINTS=JOINT.length+FACE;
const milk="#fff3ce",soda="#ff668e",jam="#b61c52",cherry="#ec1839",rim="#9ee7dd",ink="#221b44",chrome="#d8eeff",turq="#138c95";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,1.645,.689],eye:.198,apart:.283,skin:soda,mouth:{down:.311,wide:.253,out:.009},fine});
export function draw(fine:boolean,hero=false):BufferGeometry {
 const n=fine?24:16,p:Piece[]=[],ball=new SphereGeometry(1,fine?14:9,fine?9:6),box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,8);
 const {body,head,straw,cape}=J;
 const oval=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0,shape:BufferGeometry=ball)=>
    p.push({shape,bone,at:[x,y,z],size:[w,h,d],turn:[0,0,angle],color});
 const glass=(top:number,base:number,h:number,y:number,color:string,bone=body)=>
    p.push({shape:new CylinderGeometry(top,base,h,n),bone,at:[0,y,0],color});
 glass(.56,.649,.116,.541,turq);glass(.549,.633,.042,.603,chrome);
 glass(.31,.45,.18,.698,rim);glass(.545,.294,.27,.902,turq);
 glass(.625,.536,.21,1.108,jam);glass(.763,.612,.826,1.572,soda);
 glass(.767,.751,.095,1.953,jam);glass(.863,.816,.131,2.043,chrome);
 glass(.854,.866,.042,2.094,turq);
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8,u=Math.sin(a),v=Math.cos(a);
   oval(body,.483*u,.964,.483*v,.069,.225,.074,i%2?rim:chrome,-u*.55);
   if(v<.55)oval(body,.649*u,1.496,.649*v,.095,.463,.083,i%2?soda:jam,-u*.17);
 }
 oval(head,0,2.133,0,.808,.171,.808,milk);
 const spiral=Array.from({length:56},(_,i)=>{
   const t=i/55,a=5.27*Math.PI*t,r=.641*(1-t);
   return new Vector3(r*Math.cos(a),2.18+.65*t,r*Math.sin(a));
 });
 const cream=new TubeGeometry(new CatmullRomCurve3(spiral),fine?64:44,.199,fine?10:7,false);
 p.push({shape:cream,bone:head,color:milk});
 oval(head,-.19,2.935,0,.25,.229,.243,cherry);
 oval(head,-.226,3.19,0,.026,.341,.026,ink,-.427,tube);
 oval(head,-.288,3.009,.187,.068,.049,.039,milk);
 for(let i=0;i<17;i++){
   const a=i*2.4,r=.74-.031*i;
   oval(head,r*Math.sin(a),2.231+.036*i,r*Math.cos(a),.023,.087,.024,[jam,turq,"#ffb615"][i%3],i*2.21,tube);
 }
 // Segments fan around the elbow. A dark opening makes the cream jet legible.
 for(let i=0;i<6;i++)oval(straw,.564+.048*i,2.207+.118*i,-.04,.096,.144,.096,i%2?milk:cherry,-.381,tube);
 for(let i=0;i<4;i++)oval(straw,.868+i*.047,2.878+.039*i,-.04,.116,.069,.116,i%2?jam:cherry,-.45-i*.286,tube);
 for(let i=0;i<4;i++)oval(straw,1.041+.111*i,3.008+.026*i,-.04,.105,.124,.105,i%2?cherry:milk,-1.339,tube);
 oval(straw,1.441,3.102,-.04,.072,.017,.072,ink,-1.339,tube);
 for(const s of [-1,1]){
   const arm=s===1?J.armL:J.armR,leg=s===1?J.legL:J.legR,x=.313*s;
   oval(body,s*.46,1.369,.471,.148,.063,.067,jam,-s*.27);
   oval(arm,s*.726,1.058,0,.302,.105,.115,ink,s*.69,box);
   oval(arm,s*.897,.907,0,.152,.102,.139,rim,s*.616,tube);
   oval(arm,s*.986,.796,0,.223,.19,.212,milk);
   oval(arm,s*.854,.847,.132,.091,.162,.11,milk,s*.51);
   oval(leg,x,.446,0,.109,.251,.109,ink,0,tube);
   oval(leg,x,.297,.082,.206,.139,.33,hero?turq:cherry);
   oval(leg,x,.279,.304,.194,.111,.156,milk);
   oval(leg,x,.203,.111,.419,.061,.584,ink,0,box);
   for(const z of [-.055,.291])for(const side of [-1,1]){
     oval(leg,x+.149*side,.108,z,.112,.105,.112,turq,Math.PI/2,tube);
     oval(leg,x+.198*side,.108,z,.044,.03,.044,chrome,Math.PI/2,tube);
   }
 }
 if(hero){
   oval(cape,0,.957,-.641,.645,.461,.081,turq);
   p.push({bone:cape,shape:new TorusGeometry(.259,.046,5,17),at:[0,.994,-.718],color:milk});
   oval(cape,0,1.021,-.752,.135,.128,.072,cherry);
 }
 return piecesOf([...p,...face(fine).pieces]);
}

/** The playable power uses the same vanilla twist, cherry and rainbow sprinkles as the shake. */
export function sundae(){
  const p:Piece[]=[],ball=new SphereGeometry(1,10,7),sprinkle=new CylinderGeometry(.034,.034,.194,5);
  for(let i=0;i<10;i++){
    const t=i*.89,r=.59-.034*i;
    p.push({shape:ball,at:[.25*Math.sin(t),i*.106-.463,.25*Math.cos(t)],size:[r,r*.72,r],color:i%3===0?"#ffdbb6":milk});
    p.push({shape:sprinkle,at:[(.24+r)*Math.sin(t),i*.106-.433,(.24+r)*Math.cos(t)],turn:[.5,t,t],color:[turq,jam,cherry][i%3]});
  }
  p.push({shape:ball,at:[.097,.766,-.04],size:.243,color:cherry});
  return piecesOf(p);
}
