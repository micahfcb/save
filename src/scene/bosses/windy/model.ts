/** A painted model-railway mill with a hollow roof intake and real front arch. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const DOOR_POINT=[0,.45,1.37] as const;
export const ROOF_POINT=[0,3.45,-.03] as const;
export const WING_LENGTH=2.20;
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,sails:7} as const;
export const JOINT=[[0,.55,-.02],[0,2.019,1.35],[1.074,1.622,.458],[-1.074,1.620,.443],[.736,.170,.329],[-.736,.170,.329],[0,2.107,-1.244],[0,3.032,1.550]] as const;
export const TALL=3.67;
export const JOINTS=JOINT.length+FACE;
const PINE="#c89b6b", CREAM="#e2bb8a", WASH="#eec793", DARK="#694638", END="#946345";
const SLATE="#47606a", SAGE="#6d917b", JADE="#315f55", COPPER="#aa623e", RED="#99504b";
const RUST="#753d3b", INK="#422c3b", OCHRE="#e0b564", IVORY="#f8e5be";
const {PI,sin,cos}=Math;
const TAU=2*PI;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);
const wood=(s:Shape,d:number,fine:boolean,b=.023)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?7:4,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:fine?2:1,
});

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,2.166,1.418],eye:.194,apart:.320,long:1.024,skin:"#d7ac7d",
  white:"#fff0d1",brow:"#66473f",dark:"#3e313c",mouth:{down:.394,wide:.218,out:.062,color:"#79564a"},fine,
});

function front(fine:boolean):BufferGeometry{
  const s=new Shape();
  s.moveTo(-1.12,0);s.lineTo(-.540,0);s.lineTo(-.540,.574);
  s.quadraticCurveTo(-.533,.908,-.284,.992);
  s.quadraticCurveTo(0,1.126,.281,.991);
  s.quadraticCurveTo(.542,.876,.542,.576);
  s.lineTo(.542,0);s.lineTo(1.13,0);s.lineTo(1.023,2.792);
  s.lineTo(.784,2.921);s.lineTo(-.768,2.924);s.lineTo(-1.031,2.781);s.closePath();
  return wood(s,.219,fine,.033);
}

function wall(fine:boolean):BufferGeometry{
  const s=new Shape();
  s.moveTo(-1.219,.009);s.lineTo(1.179,.009);s.lineTo(1.124,2.710);
  s.lineTo(.957,2.881);s.lineTo(-.994,2.882);s.lineTo(-1.161,2.707);s.closePath();
  return wood(s,.163,fine,.024);
}

function tower(p:Piece[],fine:boolean,box:BufferGeometry,rivet:BufferGeometry){
  p.push({shape:front(fine),at:[0,.033,1.165],color:CREAM,bone:J.body});
  p.push({shape:wall(fine),at:[1.002,.036,.016],turn:[0,-PI/2,0],color:PINE,bone:J.body});
  p.push({shape:wall(fine),at:[-1.002,.036,.016],turn:[0,PI/2,0],color:PINE,bone:J.body});
  p.push({shape:box,at:[0,1.424,-1.155],size:[2.011,2.784,.206],color:PINE,bone:J.body});
  p.push({shape:box,at:[0,.087,.209],size:[1.893,.164,2.181],color:DARK,bone:J.body});
  for(const s of [-1,1]){
    p.push({shape:box,at:[s*.872,.124,1.221],size:[.498,.228,.369],color:JADE,bone:J.body});
    p.push({shape:box,at:[s*.553,.465,1.404],size:[.104,.889,.112],color:JADE,bone:J.body});
    p.push({shape:box,at:[s*.953,1.454,1.401],size:[.100,2.597,.092],color:DARK,bone:J.body,turn:[0,0,s*.048]});
    p.push({shape:box,at:[s*.995,1.48,-1.263],size:[.074,2.52,.068],color:DARK,bone:J.body,turn:[0,0,s*-.034]});
    const side=s*1.013;
    for(const y of [.728,1.139,1.539,1.945,2.354]){
      p.push({shape:box,at:[side,y,-.02],size:[.082,.024,2.299],color:END,bone:J.body,turn:[0,0,s*.017]});
    }
  }
  p.push({shape:box,at:[0,.066,1.282],size:[1.109,.079,.304],color:DARK,bone:J.body});
  p.push({shape:tube([[-.56,.625,1.430],[-.483,.847,1.432],[-.289,1.011,1.437],[0,1.054,1.439],
    [.292,1.012,1.434],[.506,.834,1.432],[.56,.624,1.433]],.055,fine?24:15,5),
    color:JADE,bone:J.body});
  p.push({shape:box,at:[0,1.381,1.386],size:[1.962,.050,.079],color:END,bone:J.body});
  const lines=[[-.938,.593,-.751,.914],[-.867,1.201,-.520,1.246],[.562,1.268,.902,1.239],
    [-.867,2.551,-.581,2.566],[.559,2.613,.911,2.583],[.622,1.092,.921,.997]];
  for(const [x,y,X,Y] of lines){
    p.push({shape:tube([[x,y,1.405],[(x+X)/2,(y+Y)/2+.009,1.417],[X,Y,1.407]],.009,fine?7:4,4),color:END,bone:J.body});
  }
  for(const x of [-.987,-.583,.583,.983])for(const y of [.251,1.326,2.702]){
    p.push({shape:rivet,at:[x,y,1.433],size:[.036,.036,.024],color:y>2?SLATE:COPPER,bone:J.body});
  }
}

function roof(p:Piece[],fine:boolean,box:BufferGeometry){
  const slope=.486, tilt=Math.atan(slope);
  const plank=(side:number,a:number,b:number,z0:number,z1:number,color:string,rise=0)=>{
    const x=(a+b)*.5,y=3.451-slope*x+rise;
    p.push({shape:box,at:[side*x,y,(z0+z1)*.5],size:[(b-a)/Math.cos(tilt),.102,z1-z0],
      turn:[0,0,-side*tilt],color,bone:J.body});
  };
  for(const s of [-1,1]){
    plank(s,.411,1.343,-1.379,1.47,RED);
    plank(s,0,.411,-1.379,-.429,RED);
    plank(s,0,.411,.368,1.47,RED);
    for(let row=0;row<3;row++){
      const a=.414+row*.302,b=a+.293;
      plank(s,a,b,-1.390,1.48,row===1?"#bb7061":RED,.044);
      const n=fine?10:6;
      for(let i=1;i<n;i++){
        const z=-1.38+2.86*(i+.24*(row%2))/n;
        if(z>1.45)continue;
        p.push({shape:box,at:[s*(a+b)*.50,3.451-slope*(a+b)*.50+.099,z],
          size:[(b-a)/Math.cos(tilt),.024,.026],turn:[0,0,-s*tilt],color:RUST,bone:J.body});
      }
    }
    p.push({shape:tube([[s*.028,3.466,1.484],[s*.455,3.242,1.485],[s*.960,2.992,1.486],[s*1.32,2.816,1.486]],
      .043,fine?13:8,5),color:COPPER,bone:J.body});
  }
  for(const z of [-1.263,1.36]){
    const gable=new Shape();
    gable.moveTo(-1.188,-.107);gable.lineTo(1.188,-.107);gable.lineTo(0,.537);gable.closePath();
    p.push({shape:wood(gable,.064,fine,.016),at:[0,2.874,z],color:z>0?WASH:PINE,bone:J.body});
  }
  const collar=new TorusGeometry(.380,.038,5,fine?23:15);
  p.push({shape:collar,at:[0,3.424,-.03],size:[1.081,.956,.82],turn:[-PI/2,0,0],color:COPPER,bone:J.body});
  p.push({shape:box,at:[0,3.449,.907],size:[.092,.078,.870],color:RUST,bone:J.body});
  p.push({shape:box,at:[0,3.449,-.877],size:[.092,.078,.887],color:RUST,bone:J.body});
}

function windows(p:Piece[],fine:boolean,box:BufferGeometry,rivet:BufferGeometry){
  const ring=new TorusGeometry(.211,.029,6,fine?22:13);
  const dish=new CylinderGeometry(1,1,1,fine?21:12);
  for(const s of [-1,1]){
    p.push({shape:dish,at:[s*.323,2.168,1.408],size:[.236,.081,.237],turn:[PI/2,0,0],color:JADE,bone:J.head});
    p.push({shape:ring,at:[s*.323,2.168,1.448],color:END,bone:J.head});
    p.push({shape:rivet,at:[s*.563,2.026,1.439],size:[.043,.029,.023],color:COPPER,bone:J.head});
    p.push({shape:box,at:[s*1.103,1.730,-.044],size:[.072,.552,.511],color:DARK,bone:J.body});
    p.push({shape:box,at:[s*1.151,1.729,-.044],size:[.041,.407,.370],color:JADE,bone:J.body});
    p.push({shape:box,at:[s*1.179,1.727,-.047],size:[.030,.388,.054],color:CREAM,bone:J.body});
    p.push({shape:box,at:[s*1.179,1.736,-.047],size:[.030,.052,.362],color:CREAM,bone:J.body});
  }
  p.push({shape:rivet,at:[0,1.981,1.536],size:[.087,.071,.049],color:COPPER,bone:J.head});
  p.push({shape:box,at:[0,1.585,1.433],size:[.57,.058,.115],color:SAGE,bone:J.body});

}

// A short painted pinwheel above the eyes. Its axle is independent of the course rotors.
function whirligig(p:Piece[],fine:boolean,box:BufferGeometry){
  const hub=new CylinderGeometry(1,1,1,fine?15:9);
  const silk=new Shape();
  silk.moveTo(-.011,.166);silk.lineTo(.107,.222);silk.lineTo(.202,.587);
  silk.lineTo(-.013,.637);silk.lineTo(-.035,.456);silk.closePath();
  const sail=wood(silk,.019,fine,.008);
  const [cx,cy,cz]=JOINT[J.sails];
  function place(x:number,y:number,z:number,a:number):Point{
    return [cx+x*cos(a)-y*sin(a),cy+x*sin(a)+y*cos(a),cz+z];
  }
  for(let i=0;i<4;i++){
    const a=PI*(.141+i*.5),turn=[0,0,a] as const;
    p.push({shape:sail,at:[cx,cy,cz+.015],turn,color:i%2?SAGE:CREAM,bone:J.sails});
    p.push({shape:box,at:place(-.018,.322,.022,a),size:[.048,.616,.061],turn,color:JADE,bone:J.sails});
    p.push({shape:box,at:place(.077,.453,.041,a),size:[.167,.038,.028],turn:[0,0,a+.197],color:JADE,bone:J.sails});
    p.push({shape:box,at:place(.086,.601,.040,a),size:[.212,.039,.028],turn:[0,0,a-.204],color:RUST,bone:J.sails});
  }
  p.push({shape:hub,at:[cx,cy,cz-.046],size:[.160,.112,.160],turn:[PI/2,0,0],color:DARK,bone:J.body});
  p.push({shape:hub,at:[cx,cy,cz+.054],size:[.128,.074,.128],turn:[PI/2,0,0],color:OCHRE,bone:J.sails});
  p.push({shape:hub,at:[cx,cy,cz+.102],size:[.047,.035,.047],turn:[PI/2,0,0],color:RUST,bone:J.sails});
}

function cape(p:Piece[],fine:boolean){
  const shape=new Shape();
  shape.moveTo(-.519,.513);shape.quadraticCurveTo(-.559,.008,-.633,-.565);
  shape.quadraticCurveTo(-.291,-.608,-.001,-.530);shape.quadraticCurveTo(.272,-.634,.624,-.540);
  shape.quadraticCurveTo(.564,.067,.511,.513);shape.closePath();
  p.push({shape:wood(shape,.040,fine,.021),at:[0,1.529,-1.333],turn:[.064,.015,.024],color:"#496e70",bone:J.cape});
  for(const q of [-1,1]){
    p.push({shape:tube([[q*.510,2.035,-1.306],[q*.56,1.530,-1.349],[q*.620,.986,-1.393]],.023,11,5),color:SAGE,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=PI*i/5,r=i%2?.108:.239;
    if(!i)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  p.push({shape:wood(star,.025,fine,.009),at:[.005,1.522,-1.382],turn:[.065,PI,0],color:OCHRE,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[];
  const box=new BoxGeometry(1,1,1);
  const hand=new SphereGeometry(1,fine?11:8,fine?7:5);
  const arm=new CapsuleGeometry(.116,.365,2,fine?10:7);
  const pivot=new CylinderGeometry(1,1,1,fine?15:10);
  tower(p,fine,box,hand);
  roof(p,fine,box);
  windows(p,fine,box,hand);
  whirligig(p,fine,box);
  for(const side of [-1,1]){
    const b=side>0?J.armL:J.armR, l=side>0?J.legL:J.legR;
    p.push({shape:pivot,at:[side*1.091,1.618,.459],size:[.164,.216,.161],turn:[0,0,PI/2],color:DARK,bone:b});
    p.push({shape:arm,at:[side*1.247,1.398,.570],turn:[-.39,0,side*.508],color:JADE,bone:b});
    p.push({shape:hand,at:[side*1.389,1.181,.678],size:[.147,.129,.137],color:CREAM,bone:b});
    p.push({shape:pivot,at:[side*.754,.166,.376],size:[.195,.217,.195],turn:[0,0,PI/2],color:SLATE,bone:l});
    p.push({shape:hand,at:[side*.769,.116,1.012],size:[.233,.115,.268],color:JADE,bone:l});
    p.push({shape:box,at:[side*.769,.119,1.201],size:[.367,.081,.094],color:SLATE,bone:l});
  }
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** A model sail. The hinge is the origin, the length is local +Z and the paint faces +Y. */
export function wing(fine:boolean):BufferGeometry{
  const s=new Shape();
  s.moveTo(-.103,-.17);s.lineTo(.098,-.164);s.lineTo(.221,-.563);s.lineTo(.255,-1.32);
  s.lineTo(.207,-2.169);s.lineTo(-.249,-2.17);s.lineTo(-.202,-.72);s.closePath();
  const base=wood(s,.052,fine,.014);
  const p:Piece[]=[{shape:base,at:[0,.045,0],turn:[-PI/2,0,0],color:CREAM}];
  const box=new BoxGeometry(1,1,1);
  p.push({shape:box,at:[-.025,.085,1.071],size:[.073,.122,2.143],color:JADE});
  for(const x of [-.202,.173]){
    p.push({shape:tube([[x*.60,.105,.448],[x,.102,1.052],[x,.104,2.157]],.024,fine?13:8,5),color:COPPER});
  }
  for(const [i,z] of [.435,.73,1.05,1.36,1.68,1.985,2.145].entries()){
    const width=.318+.126*z/WING_LENGTH;
    p.push({shape:box,at:[-.012,.108,z],size:[width,.047,.068],turn:[0,-.045+i*.007,0],color:i%2?RUST:SAGE});
  }
  p.push({shape:new CylinderGeometry(.097,.11,.139,fine?12:7),at:[0,.077,.04],color:DARK});
  return piecesOf(p);
}
