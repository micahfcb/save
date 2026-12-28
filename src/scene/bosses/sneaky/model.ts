/** Newspaper cut-outs, backed with chipboard. Black and orange are printed a little out of register. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { createFace,FACE } from "../../bricks/face.ts";
import { piecesOf,type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,tail:7} as const;
export const JOINT=[[0,.55,0],[0,1.33,0],[.49,1.25,0],[-.49,1.25,0],[.252,.52,0],[-.252,.52,0],[0,1.334,-.296],[0,.704,-.374]] as const;
export const TALL=2.804,JOINTS=JOINT.length+FACE;
const ink="#17222b",page="#ffe5ac",slate="#52676b",sea="#257681",rust="#df5026",sun="#ffbc39";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,1.902,.431],eye:.163,apart:.291,skin:ink,mouth:{down:.375,wide:.144,out:.017},fine});
type XY=[number,number];
function stamp(points:XY[],depth:number){
 const outline=new Shape();
 for(const [i,[x,y]] of points.entries()) if(i===0)outline.moveTo(x,y);else outline.lineTo(x,y);
 outline.closePath();
 return new ExtrudeGeometry(outline,{bevelEnabled:false,depth,steps:1});
}
export function draw(fine:boolean,hero=false):BufferGeometry{
 const p:Piece[]=[],ball=new SphereGeometry(1,fine?12:8,fine?8:5),box=new BoxGeometry();
 const {body,head,tail,cape}=J;
 const cut=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,twist=0,shape:BufferGeometry=box)=>
   p.push({shape,bone,at:[x,y,z],size:[w,h,d],turn:[0,0,twist],color});
 const disk=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,twist=0)=>cut(bone,x,y,z,w,h,d,color,twist,ball);
 const paper=(bone:number,shape:BufferGeometry,x:number,y:number,z:number,color:string,k=1)=>cut(bone,x,y,z,k,k,1,color,0,shape);
 const fur:XY[]=[[0,-.475],[.46,-.345],[.83,-.187],[.69,-.12],[.956,.025],[.776,.071],[.651,.303],[.644,.748],[.456,.694],[.258,.477],[0,.516]];
 const plate=stamp([...fur,...fur.slice(1,-1).reverse().map(([x,y]):XY=>[-x,y])],.31);
 paper(head,plate,0,1.906,-.321,ink,1.065);
 paper(head,plate,.014,1.914,-.076,slate);
 paper(head,stamp([[-.69,-.15],[-.23,-.338],[0,-.38],[.29,-.339],[.737,-.144],[.45,.036],[-.43,.036]],.065),0,1.892,.232,page);
 for(const s of [-1,1]){
   paper(head,stamp([[.334*s,.367],[.566*s,.664],[.572*s,.318]],.047),0,1.906,.247,ink);
   disk(head,.342*s,1.925,.329,.389,.246,.091,ink,.245*s);
   cut(head,s*.367,2.197,.317,.424,.067,.077,page,.36*s);
   disk(head,s*.121,1.671,.365,.201,.136,.1,page);
   for(let i=0;i<3;i++)cut(head,s*.574,1.694+.038*i,.376,.21+.047*i,.017,.027,ink,.137*s*i);
   disk(head,s*.195,1.685,.475,.021,.018,.014,slate);
 }
 disk(head,0,1.744,.487,.131,.082,.068,ink);
 disk(head,-.038,1.77,.552,.029,.019,.009,page);
 // A folded press cap. The brim points to one side and curls over one eye.
 paper(head,stamp([[-.681,.06],[-.381,.296],[.163,.333],[.515,.214],[.391,.045]],.529),0,2.223,-.194,rust);
 cut(head,-.045,2.301,.382,1.177,.103,.212,ink,-.085);
 cut(head,-.133,2.342,.42,1.06,.057,.178,sun,-.085);
 cut(head,-.183,2.473,.364,.331,.204,.038,page,-.238);
 for(let i=0;i<3;i++)cut(head,-.176-i*.011,2.532-.052*i,.387,.248-i*.031,.023,.018,ink,-.238);
 disk(body,0,.941,0,.521,.57,.346,ink);
 for(let i=0;i<7;i++){
   const y=.645+i*.108,r=.578-Math.pow(y-1.01,2)*.81;
   p.push({bone:body,shape:new CylinderGeometry(r,r-.014,.116,12),at:[0,y,0],size:[1,1,.716],color:i%2?ink:page});
 }
 cut(body,0,1.377,0,1.021,.136,.769,hero?sea:rust,-.045);
 cut(body,.398,1.16,.386,.163,.537,.079,hero?sea:rust,.326);
 for(const s of [-1,1]){
   const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR;
   for(let j=0;j<4;j++)cut(arm,s*(.534+j*.034),1.217-j*.115,.007,.237,.139,.29,j%2?page:ink,s*.26);
   disk(arm,s*.674,.712,.113,.177,.18,.171,ink);
   cut(leg,s*.25,.37,0,.251,.364,.263,slate);
   disk(leg,s*.25,.151,.084,.229,.141,.304,ink);
   cut(leg,s*.25,.055,.094,.39,.089,.469,hero?sea:rust);
 }
 // Each band follows the curve of the tail, one rotating cut-out.
 for(let i=0;i<8;i++){
   const a=i*.275,r=.425+.042*Math.sin(i*.44);
   disk(tail,.015+Math.sin(a)*1.01,.702+(1-Math.cos(a))*.694,-.453-.065*i,.246,r*.747,.167,i%2?ink:page,.85*a);
 }
 if(hero){
   paper(cape,stamp([[-.424,.31],[.42,.31],[.562,-.494],[.09,-.326],[-.371,-.551]],.062),0,1.011,-.703,sea);
   cut(cape,0,1.018,-.713,.258,.258,.039,sun,.785);
 }
 return piecesOf([...p,...face(fine).pieces]);
}
export function torch(){
 const p:Piece[]=[];
 for(const [y,r,h,color] of [[-.27,.336,1.21,ink],[.151,.371,.245,rust],[.537,.55,.522,slate],[.843,.586,.156,sun],[.928,.433,.059,page]] as const)
   p.push({shape:new CylinderGeometry(r,r,h,12),color,at:[0,y,0]});
 p.push({shape:new TorusGeometry(.351,.071,5,16),turn:[Math.PI/2,0,0],at:[0,-.589,0],color:rust});
 return piecesOf(p);
}
