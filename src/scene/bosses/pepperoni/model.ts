/** A trattoria poster in relief. His handlebar moustache and basil leaves
 * follow the same sweeping curves as the type on the oven awning. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6};
export const JOINT=[[0,.62,0],[0,1.54,0],[.72,1.48,0],[-.72,1.48,0],[.24,.71,0],[-.24,.71,0],[0,1.67,-.21]] as const;
export const TALL=3.23,JOINTS=JOINT.length+FACE;
const ink="#30182a", sauce="#ce2021", basil="#137455", mint="#8ac446", cheese="#ffcf43", ivory="#fff6cd", crust="#c05619";
export const face=(fine=true)=>createFace({first:JOINT.length,at:[0,1.987,.284],eye:.215,apart:.28,skin:cheese,brow:ink,dark:ink,mouth:{down:.428,wide:.166,out:.056},fine});

type P=[number,number,number];
function plate(points:number[][],depth=.055){
  const s=new Shape();
  points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); s.closePath();
  return new ExtrudeGeometry(s,{depth,bevelEnabled:false});
}
const wedge=[[0,-1.11],[-1.132,.786],[-.7,.919],[0,.98],[.72,.93],[1.132,.78]];
function toppings(p:Piece[],bone:number,x:number,y:number,z:number,r:number,fine:boolean){
  const disc=new CylinderGeometry(1,1,1,fine?18:10);
  const spot=(a:number,b:number,d:number,c:string,h:number)=>p.push({bone,shape:disc,at:[x+r*a,y+r*b,z+h],size:[r*d,.018,r*d],turn:[Math.PI/2,0,0],color:c});
  spot(0,0,1,"#9c2019",0);spot(-.04,.045,.87,sauce,.014);
  for(const [a,b] of [[-.39,.41],[.15,-.39],[.38,.27]])spot(a,b,.099,"#ff9473",.029);
}
export function draw(fine:boolean,hero=false,turned=false){
  const p:Piece[]=[], box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,fine?20:12);
  const put=(bone:number,shape:Piece["shape"],at:P,size:P,color:string,turn:P=[0,0,0])=>p.push({bone,shape,at,size,color,turn});
  const h=J.head,gold=turned?"#b899de":cheese,red=turned?"#56345e":sauce,green=hero?"#1285ac":basil;
  put(h,plate(wedge,.375),[0,1.57,-.305],[1.09,1.056,1],ink);
  put(h,plate(wedge,.335),[0,1.585,-.224],[1.033,1.014,1],red);
  put(h,plate(wedge),[0,1.59,.104],[.968,.933,1],gold);
  put(h,plate([[-1.207,.055],[-1.22,.283],[-.582,.419],[.218,.474],[1.14,.32],[1.252,.14],[1.158,-.08],[.14,.063],[-.62,.03],[-1.089,-.085]],.461),[0,2.308,-.254],[1,1,1],ink);
  put(h,plate([[-1.12,.076],[-1.103,.24],[-.596,.372],[.163,.396],[1.103,.273],[1.162,.106],[1.109,.003],[.11,.125],[-.581,.088],[-1.05,-.004]]),[0,2.308,.208],[1,1,1],"#ee8622");
  for(let i=-2;i<=2;i++){
    put(h,box,[i*.405,2.598-.022*i*i,.274],[.192,.069,.016],i%2?crust:ivory,[0,0,.57-i*.092]);
  }
  toppings(p,h,.066,.939,.182,.202,fine);
  for(const s of [-1,1]){
    const arm=s===1?2:3,leg=s===1?4:5;
    toppings(p,h,s*.731,2.152,.189,.201,fine);
    put(h,disc,[s*.423,1.504,.184],[.088,.026,.112],green,[1.57,0,-s*.721]);
    put(h,disc,[s*.614,1.846,.178],[.117,.028,.046],"#f36a39",[1.57,0,0]);
    const curl=plate([[0,0],[.143,.074],[.42,.04],[.573,.066],[.662,.194],[.648,.011],[.524,-.065],[.236,-.066]].map(([x,y])=>[s*x,y]));
    put(h,curl,[0,1.749,.368],[1,1,1],ink);
    const leaf=plate([[0,0],[.035,.255],[.162,.417],[.532,.51],[.459,.164],[.258,.013]].map(([x,y])=>[s*x,y]));
    put(h,leaf,[.29,2.643,-.05],[1,s===1?.786:1.246,1],s===1?mint:green);
    put(h,box,[.29+s*.169,2.801,.029],[.023,.341,.015],ivory,[0,0,-s*.779]);
    put(arm,disc,[s*.921,1.344,-.033],[.081,.69,.088],ink,[0,0,s*.979]);
    put(arm,box,[s*1.185,1.16,.024],[.34,.232,.261],green,[0,0,s*.39]);
    put(arm,disc,[s*1.304,1.141,.047],[.208,.241,.219],ivory,[1.571,0,0]);
    put(arm,disc,[s*1.214,1.297,.164],[.082,.154,.083],ivory,[1.57,0,0]);
    put(leg,box,[s*.237,.557,-.079],[.166,.902,.178],ink);
    put(leg,box,[s*.254,.254,0],[.23,.164,.22],ivory);
    put(leg,box,[s*.357,.136,.065],[.457,.186,.34],red,[0,-s*.21,0]);
    put(leg,box,[s*.357,.043,.065],[.454,.069,.348],ink,[0,-s*.21,0]);
  }
  put(h,disc,[0,1.825,.394],[.112,.13,.092],red,[Math.PI/2,0,0]);
  put(h,plate([[-.36,.083],[-.043,0],[.36,.083],[.279,-.157],[0,-.049],[-.296,-.157]]),[0,1.327,.242],[1,1,1],green);
  if(hero)put(J.cape,plate([[-.52,0],[.52,0],[1.11,-1.298],[0,-.984],[-1.108,-1.298]]),[0,1.693,-.41],[1,1,1],red);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
export function slice(){
  const p:Piece[]=[{shape:plate(wedge,.168),at:[0,0,-.108],color:crust},{shape:plate(wedge),at:[0,0,.076],size:[.93,.902,1],color:cheese}];
  for(const [x,y] of [[-.51,.479],[.368,.374],[-.066,-.223]])toppings(p,0,x,y,.159,.236,false);
  p.push({shape:new TorusGeometry(.128,.051,5,10),at:[-.114,.59,.164],color:ink});
  return piecesOf(p);
}
