/** A cotton rain cloud in two mismatched rubber boots, with a live wire gauge. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export { arc, cloud, lamp, ARC_LENGTH, ARC_HEIGHT, ARC_HALF_WIDTH, LAMP_LENS } from "./apparatus.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,wire:7} as const;
export const JOINT=[[0,.90,-.065],[.035,1.55,.025],[.836,1.449,.052],[-.823,1.471,.045],[.465,.814,.067],[-.484,.827,.066],[.025,1.57,-.621],[-.558,2.322,-.144]] as const;
export const TALL=2.86;
export const JOINTS=JOINT.length+FACE;
const IVORY="#e9e9ed", MIST="#d0ddea", VAPOR="#c2c9df", SHADOW="#b2b7d2", FOAM="#f3eced";
const BLUE="#8198b7", NAVY="#455674", PEWTER="#768b99", STEEL="#9baeb8", CHROME="#c7d4d4";
const GOLD="#d5a85e", INK="#41445f", RUBY="#c46768", RUST="#9d505e", SUN="#efc35e";
const TAU=Math.PI*2;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);
const stamp=(s:Shape,d:number,fine:boolean,b=.019)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?9:5,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:fine?2:1,
});

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[.032,1.913,.616],eye:.181,apart:.243,long:1.10,skin:"#dfe4ef",
  white:"#fff5f1",brow:"#5b607e",dark:INK,mouth:{down:.338,wide:.198,out:.169,color:"#78617b"},fine,
});

function billows(p:Piece[],fine:boolean){
  const orb=new SphereGeometry(1,fine?21:12,fine?15:9);
  const wisps=new SphereGeometry(1,fine?11:8,fine?7:4);
  const set:readonly (readonly [Point,Point,string,number])[]=[
    [[-.017,1.432,-.06],[1.034,.677,.627],VAPOR,J.body],
    [[-.603,1.657,-.103],[.651,.573,.539],MIST,J.body],
    [[.621,1.513,-.106],[.619,.532,.539],SHADOW,J.body],
    [[.065,1.972,-.172],[.718,.625,.613],IVORY,J.head],
    [[-.563,1.954,-.154],[.586,.487,.539],IVORY,J.head],
    [[.577,1.963,-.125],[.564,.539,.530],MIST,J.head],
    [[.157,1.752,.281],[.713,.469,.383],IVORY,J.body],
    [[-.603,1.513,.235],[.519,.353,.367],FOAM,J.body],
    [[.628,1.453,.239],[.536,.326,.329],MIST,J.body],
  ];
  for(const [at,size,color,bone] of set)p.push({shape:orb,at,size,color,bone});
  const flecks:readonly (readonly [number,number,number,number,number,number])[]=[
    [-1.142,1.62,.211,.155,.11,.102],[-1.04,1.41,.349,.204,.102,.094],[-.857,1.332,.468,.155,.090,.089],
    [-.54,1.281,.534,.161,.121,.088],[-.21,1.249,.572,.161,.097,.081],[.696,1.300,.437,.195,.124,.090],
    [.883,1.406,.414,.201,.111,.086],[1.107,1.505,.229,.145,.127,.083],[.961,1.733,.272,.172,.127,.073],
    [.624,2.302,.124,.187,.137,.093],[.393,2.439,.130,.191,.107,.071],[-.034,2.531,.042,.196,.087,.077],
    [-.393,2.316,.221,.187,.115,.092],[-.807,2.229,.173,.185,.121,.084],[-.942,2.049,.186,.141,.106,.083],
  ];
  for(const [x,y,z,rx,ry,rz] of flecks){
    p.push({shape:wisps,at:[x,y,z],size:[rx,ry,rz],turn:[.11,.18*Math.sign(x),.30*Math.sign(x)],
      color:y>2.1?FOAM:y<1.6?MIST:IVORY,bone:y>1.94?J.head:J.body});
  }
  for(const s of [-1,1])p.push({shape:wisps,at:[.023+s*.433,1.663,.606],size:[.100,.047,.022],turn:[0,s*.40,.08*s],color:"#d4afb9",bone:J.body});
}

function boots(p:Piece[],fine:boolean){
  const n=fine?18:11;
  const cuff=new CylinderGeometry(.92,1.0,1,n), ring=new TorusGeometry(1,.035,6,n);
  const toe=new SphereGeometry(1,fine?17:11,fine?10:7);
  const pad=new Shape();
  pad.moveTo(-.167,-.362);pad.quadraticCurveTo(-.29,-.341,-.305,-.153);
  pad.lineTo(-.304,.214);pad.quadraticCurveTo(-.283,.429,-.094,.483);
  pad.quadraticCurveTo(.109,.520,.258,.422);pad.quadraticCurveTo(.303,.314,.291,.128);
  pad.lineTo(.261,-.177);pad.quadraticCurveTo(.211,-.377,-.167,-.362);
  const welt=stamp(pad,.089,fine,.017);
  const tag=new BoxGeometry(1,1,1);
  for(const side of [-1,1]){
    const b=side>0?J.legL:J.legR,x=side*.470,tint=side>0?SUN:RUBY,trim=side>0?"#bd8a42":RUST;
    const angle=side*.105;
    p.push({shape:welt,at:[x,.107,.229],turn:[Math.PI/2,angle,0],color:NAVY,bone:b});
    p.push({shape:toe,at:[x,.203,.323],size:[.305,.186,.481],turn:[.051,angle,0],color:tint,bone:b});
    p.push({shape:cuff,at:[x,.46,.078],size:[.253,.522,.285],turn:[.069,0,side*.057],color:tint,bone:b});
    p.push({shape:cuff,at:[x-side*.015,.708,.062],size:[.272,.102,.290],turn:[.069,0,side*.057],color:trim,bone:b});
    p.push({shape:ring,at:[x-side*.016,.738,.067],size:[.251,.267,.42],turn:[Math.PI/2+.070,side*.08,0],color:side>0?"#f6dc8a":"#e29488",bone:b});
    p.push({shape:tube([[x-.196,.239,.615],[x-.064,.268,.729],[x+.077,.259,.729],[x+.197,.221,.591]],.016,fine?13:8,5),color:side>0?"#fff0ac":"#efaaa0",bone:b});
    for(const dir of [-1,1]){
      for(const z of [-.037,.106,.269,.424])p.push({shape:tag,at:[x+dir*.278,.054,z],size:[.046,.074,.075],turn:[0,angle,0],color:BLUE,bone:b});
    }
    const tab=new TorusGeometry(.041,.013,5,fine?11:7);
    p.push({shape:tab,at:[x,.491,.351],color:INK,bone:b});
    p.push({shape:toe,at:[x,.490,.363],size:[.021,.031,.019],color:CHROME,bone:b});
  }
}

function gauge(p:Piece[],fine:boolean){
  const center=JOINT[J.wire], [x,y,z]=center,n=fine?18:12;
  const barrel=new CylinderGeometry(1,1,1,n);
  const brass=new TorusGeometry(1,.075,6,n);
  const tick=new BoxGeometry(1,1,1);
  p.push({shape:barrel,at:[x,y+.027,z],size:[.224,.124,.213],color:NAVY,bone:J.wire});
  p.push({shape:barrel,at:[x,y+.089,z],size:[.161,.064,.160],color:GOLD,bone:J.wire});
  p.push({shape:barrel,at:[x,y+.230,z],size:[.121,.288,.119],color:"#91a9bd",bone:J.wire});
  p.push({shape:barrel,at:[x,y+.197,z],size:[.121,.222,.121],color:"#729bb7",bone:J.wire});
  p.push({shape:brass,at:[x,y+.127,z],size:.154,turn:[Math.PI/2,0,0],color:CHROME,bone:J.wire});
  p.push({shape:brass,at:[x,y+.391,z],size:.176,turn:[Math.PI/2,0,0],color:GOLD,bone:J.wire});
  p.push({shape:barrel,at:[x,y+.423,z],size:[.191,.071,.187],color:PEWTER,bone:J.wire});
  p.push({shape:brass,at:[x,y+.452,z],size:.180,turn:[Math.PI/2,0,0],color:CHROME,bone:J.wire});
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    const arm=(r:number,h:number):Point=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)];
    p.push({shape:tube([arm(.157,.11),arm(.165,.23),arm(.174,.378),arm(.182,.422)],.011,fine?8:5,4),
      color:CHROME,bone:J.wire});
  }
  for(let i=0;i<5;i++){
    p.push({shape:tick,at:[x+.022,y+.143+i*.050,z+.126],size:[i%2?.072:.106,.012,.008],color:i<=2?NAVY:"#d9dece",bone:J.wire});
  }
  p.push({shape:barrel,at:[x-.07,y+.492,z],size:[.030,.056,.029],color:GOLD,bone:J.wire});
  p.push({shape:tick,at:[x+.005,y+.512,z],size:[.205,.024,.047],turn:[0,-.06,.11],color:SUN,bone:J.wire});
}

function dial(p:Piece[],fine:boolean){
  const facework=new CylinderGeometry(1,1,1,fine?24:14);
  const border=new TorusGeometry(.207,.024,6,fine?22:13);
  const pin=new BoxGeometry(1,1,1);
  const at:Point=[.188,1.199,.650];
  p.push({shape:facework,at,size:[.247,.087,.250],turn:[Math.PI/2,.056,-.09],color:PEWTER,bone:J.body});
  p.push({shape:facework,at:[.185,1.205,.694],size:[.207,.033,.209],turn:[Math.PI/2,.056,-.09],color:NAVY,bone:J.body});
  p.push({shape:border,at:[.188,1.20,.729],color:CHROME,bone:J.body});
  for(let i=0;i<11;i++){
    const a=-2.40+i*.51;
    p.push({shape:pin,at:[.188+.161*Math.sin(a),1.199+.161*Math.cos(a),.738],size:[.016,.040,.014],turn:[0,0,-a],color:i%5===0?SUN:"#b2c3d1",bone:J.body});
  }
  p.push({shape:tube([[.168,1.164,.753],[.189,1.198,.751],[.272,1.286,.745]],.016,8,4),color:SUN,bone:J.body});
  p.push({shape:pin,at:[.361,.974,.503],size:[.095,.098,.091],turn:[.21,.21,-.18],color:PEWTER,bone:J.body});
}

function cape(p:Piece[],fine:boolean){
  const cloth=new Shape();
  cloth.moveTo(-.397,.480);cloth.quadraticCurveTo(-.412,.051,-.548,-.474);
  cloth.quadraticCurveTo(-.258,-.573,.023,-.521);cloth.quadraticCurveTo(.260,-.483,.554,-.533);
  cloth.quadraticCurveTo(.489,.154,.390,.486);cloth.closePath();
  p.push({shape:stamp(cloth,.032,fine,.021),at:[0,1.183,-.819],turn:[.078,0,.025],color:"#52689c",bone:J.cape});
  for(const s of [-1,1]){
    p.push({shape:tube([[s*.397,1.658,-.796],[s*.461,1.192,-.822],[s*.548,.694,-.861]],.017,10,5),color:CHROME,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.105:.235;
    if(i===0)star.moveTo(0,r);else star.lineTo(r*Math.sin(a),r*Math.cos(a));
  }
  star.closePath();
  p.push({shape:stamp(star,.023,fine,.009),at:[.019,1.207,-.859],turn:[.078,Math.PI,0],color:SUN,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[];
  const glove=new SphereGeometry(1,fine?14:9,fine?9:6);
  const sleeve=new CapsuleGeometry(.115,.267,2,fine?11:8);
  const wrist=new TorusGeometry(.124,.029,5,fine?13:9);
  billows(p,fine);
  for(const s of [-1,1]){
    const bone=s>0?J.armL:J.armR;
    p.push({shape:sleeve,at:[s*1.006,1.28,.092],turn:[-.172,0,s*.675],color:BLUE,bone});
    p.push({shape:wrist,at:[s*1.161,1.173,.128],turn:[-.24,s*.376,s*.45],color:PEWTER,bone});
    p.push({shape:glove,at:[s*1.210,1.089,.175],size:[.147,.156,.162],color:IVORY,bone});
    p.push({shape:glove,at:[s*1.121,1.124,.283],size:[.062,.097,.083],turn:[0,0,-s*.33],color:FOAM,bone});
  }
  const raindrop=new IcosahedronGeometry(1,1);
  const spots:readonly (readonly [number,number,number,number])[]=[
    [-.874,1.373,.531,.027],[-.748,1.349,.586,.024],[-.682,1.442,.624,.022],
    [.742,1.355,.550,.026],[.856,1.417,.487,.023],[.927,1.491,.442,.020],
  ];
  for(const [x,y,z,r] of spots){
    p.push({shape:raindrop,at:[x,y,z],size:[r*.69,r*1.27,r*.5],color:"#9bb2c9",bone:J.body});
  }
  boots(p,fine);
  gauge(p,fine);
  dial(p,fine);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
