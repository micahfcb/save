/** Hand-pulled sugar with a dipped porcelain gravy boat. Front is local +Z. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6} as const;
export const JOINT=[[0,.40,-.04],[0,2.021,-.044],[.636,1.667,.031],[-.636,1.657,.017],[.329,.14,.19],[-.329,.14,.19],[0,1.905,-.449]] as const;
export const JOINTS=JOINT.length+FACE;
export const TALL=3.35;

type Point=readonly [number,number,number];
const {sin,cos,PI}=Math;
const TAU=PI*2;
const PORCELAIN="#f2dab3", IVORY="#fff0ce", CREAM="#f9c281", CARAMEL="#bb6b41", GOLD="#e5ad53";
const INK="#4b2730", COCOA="#673728", DARK="#673040", BERRY="#963b53", RUBY="#bb5361";
const LILAC="#ad7284", PINK="#d68c8a";
const tube=(q:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(q.map(p=>new Vector3(...p))),n,r,s);
const lathe=(q:readonly (readonly [number,number])[],n:number)=>new LatheGeometry(q.map(p=>new Vector2(...p)),n);
const candy=(s:Shape,d:number,fine:boolean,facet=.022)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?8:4,bevelEnabled:facet>0,bevelSize:facet,bevelThickness:facet,bevelSegments:fine?2:1,
});

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,2.458,.446],eye:.201,apart:.286,long:1.035,skin:"#df925a",
  white:"#fff2d5",dark:"#4c2b2c",brow:"#63303a",mouth:{down:.353,wide:.224,out:.079,color:"#64313b"},fine,
});

function rimAt(a:number,k:number,y:number,lift:number):Point{
  const z=cos(a),x=sin(a),bow=Math.max(0,z),stern=Math.max(0,-z);
  return [
    x*k*1.170*(1.-.157*bow+.033*stern)-.126*k*bow**7,
    y+lift*(.486*bow**7+.190*stern**5+.035*sin(a*2)),
    z*k*(z<0?1.392:1.946),
  ];
}

/** Each section follows the same plan: the high spout and a shallower, broad stern. */
function hullBand(from:Point,to:Point,n:number):BufferGeometry{
  const pos:number[]=[],index:number[]=[];
  for(const [k,y,lift] of [from,to]){
    for(let i=0;i<n;i++)pos.push(...rimAt(TAU*i/n,k,y,lift));
  }
  for(let i=0;i<n;i++){
    const next=(i+1)%n;
    index.push(i,next,n+i,next,n+next,n+i);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(pos,3));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

function gravyBoat(p:Piece[],fine:boolean,orb:BufferGeometry){
  const n=fine?52:25,band=(a:Point,b:Point,color:string)=>p.push({shape:hullBand(a,b,n),color,bone:J.body});
  const profile:Array<{q:Point;color:string}>=[
    {q:[.455,.039,0],color:COCOA},{q:[.620,.079,.024],color:COCOA},
    {q:[.723,.191,.140],color:PORCELAIN},{q:[.861,.313,.391],color:PORCELAIN},
    {q:[.926,.415,.625],color:PORCELAIN},{q:[.955,.478,.794],color:DARK},
    {q:[.976,.516,.868],color:BERRY},{q:[.989,.561,.941],color:BERRY},
    {q:[.998,.605,.994],color:GOLD},{q:[1,.639,1.],color:IVORY},
    {q:[.985,.662,.996],color:IVORY},{q:[.949,.667,.982],color:PORCELAIN},
    {q:[.914,.633,.957],color:CREAM},{q:[.843,.537,.723],color:LILAC},
    {q:[.754,.420,.443],color:BERRY},{q:[.590,.324,.160],color:COCOA},
    {q:[.001,.315,0],color:COCOA},
  ];
  for(let i=1;i<profile.length;i++)band(profile[i-1].q,profile[i].q,profile[i].color);
  const foot=lathe([[0,.017],[.65,.017],[.706,.046],[.70,.096],[.627,.144],[0,.144]],fine?29:16);
  p.push({shape:foot,at:[0,0,.078],size:[1.013,1,1.40],color:COCOA,bone:J.body});
  // A continuous raised sugar loop, glazed on the outside and gilt where it meets the bowl.
  const handle:Point[]=[[.566,.711,-1.210],[.904,.954,-1.438],[1.138,1.239,-1.595],[1.374,1.257,-1.631],
    [1.438,.994,-1.584],[1.258,.685,-1.508],[.918,.486,-1.327],[.488,.410,-1.009]];
  p.push({shape:tube(handle,.090,fine?28:15,fine?8:5),color:PORCELAIN,bone:J.body});
  const trim:Point[]=handle.slice(1,-1).map(([x,y,z])=>[x+.062,y+.025,z+.026]);
  p.push({shape:tube(trim,.032,fine?22:12,fine?5:4),color:GOLD,bone:J.body});
  for(const a of [1.01,1.281,1.56,1.840,2.11,4.17,4.44,4.716,4.995,5.26]){
    const [x,y,z]=rimAt(a,.89,.356,.46);
    p.push({shape:orb,at:[x,y,z],size:[.058,.043,.045],color:GOLD,bone:J.body});
  }
  for(const side of [-1,1]){
    const arabesque:Point[]=[];
    for(let i=0;i<=12;i++){
      const t=i/12,a=side*(.69+t*.456),[x,y,z]=rimAt(a,.904+.02*sin(t*PI),.361,.49);
      arabesque.push([x,y+.035*sin(.7+t*TAU),z+.012]);
    }
    p.push({shape:tube(arabesque,.025,fine?17:9,fine?5:4),color:GOLD,bone:J.body});
  }
}

function head(p:Piece[],fine:boolean,orb:BufferGeometry){
  const sugar=lathe([[.016,1.87],[.243,1.892],[.457,1.997],[.573,2.155],[.624,2.347],[.619,2.513],
    [.560,2.673],[.463,2.799],[.283,2.863],[0,2.881]],fine?31:18);
  p.push({shape:sugar,at:[0,0,-.153],size:[1,1,.935],color:"#e3a16a",bone:J.head});
  p.push({shape:orb,at:[0,2.307,.481],size:[.134,.110,.128],color:"#f5b77a",bone:J.head});
  for(const side of [-1,1]){
    p.push({shape:orb,at:[side*.432,2.280,.310],size:[.236,.139,.204],color:"#de8e68",bone:J.head});
    p.push({shape:orb,at:[side*.571,2.377,.016],size:[.128,.169,.098],turn:[0,.2*side,.07*side],color:CREAM,bone:J.head});
    p.push({shape:orb,at:[side*.629,2.333,.068],size:[.083,.095,.076],color:CARAMEL,bone:J.head});
    p.push({shape:tube([[side*.074,2.233,.569],[side*.199,2.232,.539],[side*.309,2.189,.499],
      [side*.411,2.204,.440],[side*.442,2.269,.420]],fine?.058:.057,fine?17:9,fine?6:5),color:COCOA,bone:J.head});
    p.push({shape:tube([[side*.105,2.258,.593],[side*.223,2.240,.569],[side*.324,2.219,.511]],
      .014,fine?13:8,4),color:CARAMEL,bone:J.head});
  }

  const velvet=lathe([[.467,2.730],[.558,2.752],[.558,2.798],[.525,2.831],[.489,2.851],
    [.520,2.944],[.470,3.060],[.314,3.139],[.145,3.161],[0,3.168]],fine?28:16);
  p.push({shape:velvet,at:[-.020,0,-.174],size:[1,1,.873],color:BERRY,bone:J.head});
  const circ=lathe([[.486,2.785],[.543,2.782],[.563,2.821],[.559,2.859],[.530,2.882],[.494,2.875]],fine?27:16);
  p.push({shape:circ,at:[-.020,0,-.174],size:[1,1,.884],color:GOLD,bone:J.head});
  const points=new Shape();
  points.moveTo(-.472,0);points.lineTo(-.467,.264);points.lineTo(-.247,.163);points.lineTo(-.104,.303);
  points.quadraticCurveTo(-.061,.380,0,.451);points.quadraticCurveTo(.078,.396,.119,.320);
  points.lineTo(.248,.166);points.lineTo(.463,.273);points.lineTo(.486,0);points.closePath();
  p.push({shape:candy(points,.054,fine,.018),at:[.002,2.874,.262],turn:[-.104,0,.068],color:GOLD,bone:J.head});
  p.push({shape:orb,at:[-.048,3.014,.321],size:[.100,.125,.048],turn:[-.1,0,.04],color:DARK,bone:J.head});
  p.push({shape:orb,at:[-.025,3.309,.287],size:[.050,.047,.036],color:IVORY,bone:J.head});
}

function clothes(p:Piece[],fine:boolean,orb:BufferGeometry){
  const coat=lathe([[0,.662],[.534,.665],[.697,.817],[.743,1.088],[.701,1.386],[.659,1.639],
    [.516,1.836],[.388,1.957],[.287,2.020],[0,2.032]],fine?35:18);
  p.push({shape:coat,at:[0,0,-.107],size:[1,1,.850],color:DARK,bone:J.body});
  const front=new Shape();
  front.moveTo(-.314,-.551);front.quadraticCurveTo(-.378,-.011,-.388,.326);
  front.lineTo(-.148,.500);front.lineTo(.124,.502);front.lineTo(.405,.325);
  front.quadraticCurveTo(.366,-.113,.244,-.551);front.quadraticCurveTo(.015,-.614,-.314,-.551);front.closePath();
  p.push({shape:candy(front,.086,fine,.021),at:[0,1.326,.414],turn:[.136,-.016,.015],color:RUBY,bone:J.body});
  for(const side of [-1,1]){
    p.push({shape:tube([[side*.420,1.805,.411],[side*.410,1.582,.529],[side*.355,1.336,.555],
      [side*.259,.922,.497]],.027,fine?16:9,fine?5:4),color:GOLD,bone:J.body});
  }
  const collar=new Shape();
  collar.moveTo(-.534,.098);collar.quadraticCurveTo(-.299,.221,-.108,.076);
  collar.quadraticCurveTo(-.003,.094,.105,.089);collar.quadraticCurveTo(.301,.214,.521,.095);
  collar.quadraticCurveTo(.446,-.159,.237,-.163);collar.quadraticCurveTo(.089,-.141,0,-.044);
  collar.quadraticCurveTo(-.119,-.159,-.258,-.153);collar.quadraticCurveTo(-.446,-.117,-.534,.098);
  collar.closePath();
  p.push({shape:candy(collar,.145,fine,.014),at:[0,1.856,.347],turn:[.304,0,.016],color:IVORY,bone:J.body});
  const gem=new CylinderGeometry(1,1,1,fine?14:9);
  p.push({shape:gem,at:[0,1.791,.548],size:[.086,.086,.095],turn:[PI/2,0,.05],color:BERRY,bone:J.body});
  for(const [i,y] of [1.56,1.31,1.073].entries()){
    p.push({shape:orb,at:[0,y,.551-i*.011],size:[.068,.067,.038],color:GOLD,bone:J.body});
  }
}

function arms(p:Piece[],fine:boolean,orb:BufferGeometry){
  const sleeve=new CapsuleGeometry(.174,.399,2,fine?11:7);
  const cuff=new CylinderGeometry(.182,.154,.132,fine?13:9);
  for(const side of [-1,1]){
    const b=side>0?J.armL:J.armR;
    p.push({shape:orb,at:[side*.647,1.704,.023],size:[.244,.258,.228],color:RUBY,bone:b});
    p.push({shape:sleeve,at:[side*.877,1.485,.151],turn:[-.29,0,side*.785],color:BERRY,bone:b});
    p.push({shape:cuff,at:[side*1.056,1.343,.268],turn:[-.35,0,side*.865],color:IVORY,bone:b});
    p.push({shape:orb,at:[side*1.151,1.280,.316],size:[.153,.135,.125],turn:[0,0,side*.247],color:CREAM,bone:b});
    p.push({shape:orb,at:[side*1.105,1.267,.397],size:[.069,.081,.072],color:CREAM,bone:b});
    p.push({shape:orb,at:[side*.852,1.517,.321],size:[.048,.055,.029],color:GOLD,bone:b});
  }
  // The Duke conducts the current with a stamped sugar spoon.
  p.push({shape:tube([[-1.145,1.262,.373],[-1.215,1.489,.388],[-1.275,1.766,.405],
    [-1.321,2.002,.429]],.034,fine?13:8,6),color:GOLD,bone:J.armR});
  p.push({shape:orb,at:[-1.324,2.119,.457],size:[.114,.206,.054],turn:[-.141,.132,.179],color:CREAM,bone:J.armR});
  p.push({shape:orb,at:[-1.329,2.147,.497],size:[.080,.145,.024],turn:[-.141,.132,.179],color:GOLD,bone:J.armR});
}

function cloak(p:Piece[],fine:boolean){
  const fabric=new Shape();
  fabric.moveTo(-.452,.542);fabric.quadraticCurveTo(-.539,.091,-.703,-.548);
  fabric.quadraticCurveTo(-.316,-.633,-.068,-.546);fabric.quadraticCurveTo(.322,-.653,.715,-.491);
  fabric.quadraticCurveTo(.554,.159,.452,.546);fabric.closePath();
  p.push({shape:candy(fabric,.066,fine,.019),at:[0,1.429,-.772],turn:[.266,.037,.023],color:BERRY,bone:J.cape});
  for(const s of [-1,1]){
    p.push({shape:tube([[s*.450,1.959,-.649],[s*.525,1.475,-.792],[s*.683,.930,-.905]],
      .023,fine?16:9,fine?5:4),color:GOLD,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=PI*i/5,r=i%2?.118:.263;
    if(i===0)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  p.push({shape:candy(star,.031,fine,.010),at:[-.070,1.471,-.836],turn:[.263,PI,0],color:IVORY,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[],orb=new SphereGeometry(1,fine?12:8,fine?7:4);
  gravyBoat(p,fine,orb);clothes(p,fine,orb);head(p,fine,orb);arms(p,fine,orb);
  if(hero)cloak(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
