/** An ivory domino giant with the stepped shoulders and roofline of his city. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6} as const;
export const JOINT=[[0,.78,.012],[0,2.507,-.028],[.812,2.173,-.008],[-.812,2.173,-.008],
  [.389,.703,.019],[-.389,.703,.019],[0,2.214,-.519]] as const;
export const JOINTS=JOINT.length+FACE;
export const TALL=3.91;
export const TILE_HEIGHT=1.65;
export const TILE_WIDTH=.88;

const {PI,sin,cos}=Math;
const IVORY="#ecdcb6", BONE="#d6c299", SHADOW="#baa17b", PORCELAIN="#fbebc4";
const INK="#30414a", BLACK="#242b38", OLIVE="#5f7667", JADE="#345856";
const BRASS="#b99463", GOLD="#e2b775", EBONY="#364753", WALNUT="#7b6658";

function polygon(q:readonly (readonly [number,number])[]){
  const s=new Shape();
  for(const [i,[x,y]] of q.entries()){
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();return s;
}
function plaque(w:number,h:number,c:number){
  const x=w/2,y=h/2;
  return polygon([[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]]);
}
function cut(s:Shape,depth:number,fine:boolean,b=.027){
  return new ExtrudeGeometry(s,{depth,curveSegments:fine?5:2,bevelEnabled:b>0,
    bevelSize:b,bevelThickness:b,bevelSegments:fine?2:1});
}

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,3.012,.508],eye:.203,apart:.292,long:.935,skin:"#d5bd8c",
  white:"#fff3cc",dark:"#353441",brow:"#72564f",mouth:{down:.342,wide:.244,out:.073,color:"#574253"},fine,
});

function pips(p:Piece[],coords:readonly Point[],r:number,bone:number,fine:boolean,main=BLACK){
  const round=new CylinderGeometry(1,1,1,fine?19:12);
  for(const at of coords){
    const turn=[PI/2,0,0] as const;
    p.push({shape:round,at,size:[r,.034,r],turn,color:SHADOW,bone});
    p.push({shape:round,at:[at[0],at[1],at[2]+.018],size:[r*.775,.015,r*.775],turn,color:main,bone});
  }
}

function torso(p:Piece[],fine:boolean,box:BufferGeometry){
  const silhouette=polygon([[-.620,-1.013],[.624,-1.013],[.754,-.881],[.822,.760],[.742,.941],
    [.532,1.011],[-.535,1.011],[-.739,.944],[-.818,.772],[-.747,-.874]]);
  p.push({shape:cut(silhouette,.975,fine,.053),at:[0,1.626,-.518],color:BONE,bone:J.body});
  p.push({shape:cut(plaque(1.551,1.856,.119),.045,fine,.013),at:[0,1.622,.443],color:WALNUT,bone:J.body});
  p.push({shape:cut(plaque(1.428,1.682,.108),.062,fine,.020),at:[0,1.617,.462],color:IVORY,bone:J.body});
  p.push({shape:box,at:[0,1.639,.521],size:[1.449,.078,.061],color:INK,bone:J.body});
  p.push({shape:box,at:[0,1.691,.536],size:[1.430,.024,.047],color:BRASS,bone:J.body});
  pips(p,[[-.352,1.394,.546],[.352,1.394,.546],[-.352,1.064,.546],[.352,1.064,.546],
    [-.352,.785,.548],[.352,.785,.548]],.121,J.body,fine);
  pips(p,[[-.435,2.123,.547],[.435,2.123,.547],[0,1.899,.548]],.101,J.body,fine);
  for(const s of [-1,1]){
    p.push({shape:box,at:[s*.694,1.648,.531],size:[.092,.161,.056],color:JADE,bone:J.body});
    p.push({shape:box,at:[s*.781,1.777,-.119],size:[.069,1.267,.579],color:SHADOW,bone:J.body,turn:[0,0,-s*.034]});
    for(const y of [1.313,1.495,1.678,2.078,2.255]){
      p.push({shape:box,at:[s*.827,y,-.126],size:[.057,.033,.426],color:y>2?BRASS:OLIVE,bone:J.body});
    }
    p.push({shape:box,at:[s*.561,2.413,.432],size:[.229,.076,.152],color:BRASS,bone:J.body,turn:[-.09,.07*s,.046*s]});
    p.push({shape:box,at:[s*.613,.732,-.489],size:[.092,.168,.082],color:BRASS,bone:J.body});
  }
}

function skyline(p:Piece[],fine:boolean,box:BufferGeometry){
  const skull=polygon([[-.595,-.511],[.577,-.511],[.725,-.343],[.747,.328],[.627,.493],
    [.412,.557],[-.402,.557],[-.628,.493],[-.748,.326],[-.730,-.336]]);
  p.push({shape:cut(skull,.790,fine,.043),at:[0,2.916,-.409],color:BONE,bone:J.head});
  p.push({shape:cut(plaque(1.448,.968,.162),.050,fine,.012),at:[0,2.947,.388],color:EBONY,bone:J.head});
  const cheek=polygon([[-.572,-.394],[.557,-.394],[.654,-.287],[.623,.280],[.501,.376],
    [-.501,.376],[-.633,.274],[-.651,-.267]]);
  p.push({shape:cut(cheek,.067,fine,.016),at:[0,2.947,.420],color:PORCELAIN,bone:J.head});
  for(const side of [-1,1]){
    p.push({shape:box,at:[side*.578,3.034,.456],size:[.126,.115,.075],turn:[0,0,side*.388],color:SHADOW,bone:J.head});
    p.push({shape:box,at:[side*.564,2.725,.502],size:[.161,.081,.045],turn:[0,0,side*.265],color:BRASS,bone:J.head});
    p.push({shape:box,at:[side*.424,3.297,.489],size:[.286,.039,.064],turn:[0,0,-side*.047],color:INK,bone:J.head});
    p.push({shape:box,at:[side*.241,3.530,-.017],size:[.463,.186,.568],color:WALNUT,bone:J.head});
    p.push({shape:box,at:[side*.345,3.514,.278],size:[.049,.149,.036],color:BRASS,bone:J.head});
    p.push({shape:box,at:[side*.188,3.522,.280],size:[.043,.156,.037],color:BRASS,bone:J.head});
  }
  p.push({shape:box,at:[0,3.673,-.022],size:[.672,.181,.487],color:IVORY,bone:J.head});
  p.push({shape:box,at:[0,3.788,-.029],size:[.415,.102,.363],color:BONE,bone:J.head});
  p.push({shape:box,at:[0,3.886,-.031],size:[.110,.052,.105],color:GOLD,bone:J.head});
  p.push({shape:box,at:[0,3.683,.228],size:[.656,.084,.051],color:JADE,bone:J.head});
  p.push({shape:box,at:[0,3.786,.150],size:[.421,.043,.054],color:INK,bone:J.head});
  p.push({shape:box,at:[0,3.448,.315],size:[1.195,.103,.142],color:JADE,bone:J.head});
  for(const x of [-.431,-.313,-.197,.197,.313,.431]){
    p.push({shape:box,at:[x,3.451,.395],size:[.044,.063,.024],color:GOLD,bone:J.head});
  }
  p.push({shape:box,at:[.004,2.824,.551],size:[.152,.117,.128],turn:[.153,-.028,.077],color:BONE,bone:J.head});
}

function limbs(p:Piece[],fine:boolean,box:BufferGeometry){
  const round=new CylinderGeometry(1,1,1,fine?15:10);
  const sleeve=cut(plaque(.412,.681,.097),.382,fine,.028);
  const hand=cut(plaque(.274,.309,.048),.250,fine,.021);
  const toe=cut(plaque(.546,.312,.072),.683,fine,.030);
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR;
    p.push({shape:round,at:[s*.846,2.150,-.031],size:[.208,.287,.214],turn:[0,0,PI/2],color:INK,bone:arm});
    p.push({shape:sleeve,at:[s*.972,2.055,-.271],turn:[.044,0,s*.305],color:JADE,bone:arm});
    p.push({shape:cut(plaque(.291,.505,.064),.068,fine,.013),at:[s*.970,2.063,.126],
      turn:[.09,.026*s,s*.305],color:BONE,bone:arm});
    pips(p,[[s*.947,2.155,.211],[s*1.009,1.973,.216]],.062,arm,fine);
    p.push({shape:box,at:[s*1.122,1.794,-.015],size:[.347,.125,.389],turn:[.085,0,s*.305],color:INK,bone:arm});
    p.push({shape:hand,at:[s*1.221,1.633,-.091],turn:[-.180,.019*s,s*.305],color:BONE,bone:arm});
    p.push({shape:box,at:[s*1.211,1.658,.161],size:[.140,.061,.040],turn:[0,0,s*.269],color:BRASS,bone:arm});
    p.push({shape:box,at:[s*.386,.522,.009],size:[.379,.479,.414],turn:[-.057,0,.051*s],color:SHADOW,bone:leg});
    p.push({shape:box,at:[s*.391,.444,.227],size:[.298,.086,.059],color:OLIVE,bone:leg});
    p.push({shape:toe,at:[s*.402,.189,-.211],turn:[0,.121*s,.024*s],color:IVORY,bone:leg});
    p.push({shape:box,at:[s*.421,.084,.168],size:[.550,.136,.649],turn:[0,.105*s,0],color:INK,bone:leg});
    p.push({shape:box,at:[s*.428,.233,.471],size:[.466,.087,.068],turn:[0,.106*s,0],color:WALNUT,bone:leg});
  }
}

function cloak(p:Piece[],fine:boolean,box:BufferGeometry){
  const f=polygon([[-.494,.580],[.499,.567],[.537,.324],[.693,-.608],[.460,-.660],[.049,-.616],
    [-.183,-.686],[-.716,-.631],[-.643,-.312],[-.544,.158]]);
  p.push({shape:cut(f,.044,fine,.022),at:[0,1.633,-.692],turn:[.204,.027,.023],color:JADE,bone:J.cape});
  for(const s of [-1,1]){
    p.push({shape:box,at:[s*.585,1.594,-.664],size:[.053,1.144,.040],turn:[.205,0,s*.157],color:OLIVE,bone:J.cape});
    p.push({shape:box,at:[s*.461,2.177,-.568],size:[.137,.132,.104],turn:[0,0,s*.289],color:BRASS,bone:J.cape});
  }
  const points=Array.from({length:10},(_,i)=>{
    const a=PI*i/5,r=i%2?.116:.261;
    return [r*sin(a),r*cos(a)] as const;
  });
  p.push({shape:cut(polygon(points),.027,fine,.010),at:[0,1.695,-.746],turn:[.211,PI,.014],color:GOLD,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry();
  torso(p,fine,box);skyline(p,fine,box);limbs(p,fine,box);
  if(hero)cloak(p,fine,box);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** Standing on y0. Rotate around local +X at the base to fall toward the pips. */
export function tile(fine:boolean):BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry();
  p.push({shape:cut(plaque(.830,1.600,.044),.178,fine,.025),at:[0,.825,-.089],color:JADE});
  p.push({shape:cut(plaque(.769,1.492,.051),.011,fine,.002),at:[0,.825,.107],color:IVORY});
  p.push({shape:box,at:[0,.825,.124],size:[.751,.057,.015],color:INK});
  for(const x of [-.263,.257]){
    p.push({shape:box,at:[x,.829,.126],size:[.043,.088,.019],color:BRASS});
  }
  pips(p,[[-.208,1.422,.123],[0,1.217,.123],[.208,1.016,.123],[-.202,.615,.123],[.202,.220,.123]],.093,J.body,fine);
  return piecesOf(p).translate(0,0,-.01725).scale(1,1,.877);
}
