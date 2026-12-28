/** A hand stamp with a wood grip, a perforated paper face, and inky rubber feet. */
import { BoxGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry,
  PlaneGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6} as const;
export const JOINT=[[0,.687,-.034],[0,1.721,.051],[.804,1.468,.013],[-.804,1.463,.005],
  [.408,.482,.074],[-.408,.486,.074],[0,1.947,-.538]] as const;
export const JOINTS=JOINT.length+FACE;
export const TALL=3.34;

const {PI,sin,cos}=Math;
const PARCHMENT="#eed1a3", IVORY="#f9dfb2", BUFF="#d1a372", WOOD="#9c5346", DARK="#694047";
const INK="#334654", NAVY="#405973", POST="#506f80", TEAL="#638985", CORAL="#ac5a57";
const RUST="#884643", MAUVE="#664354", GOLD="#d4a36c", WAX="#a64450";
const BRASSCOLOR="#cdab76", MAROON="#85414f";
const wire=(q:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(q.map(p=>new Vector3(...p))),n,r,s);
const block=(s:Shape,h:number,fine:boolean,b=.028)=>new ExtrudeGeometry(s,{
  depth:h,curveSegments:fine?7:3,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:fine?2:1,
});

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,2.093,.620],eye:.202,apart:.296,long:1.075,skin:"#d1a270",
  white:"#fff0ce",dark:"#352f42",brow:"#6b3c48",mouth:{down:.388,wide:.233,out:.076,color:"#684450"},fine,
});

function slab(w:number,h:number){
  const s=new Shape(),x=w/2,y=h/2,c=.102;
  s.moveTo(-x+c,-y);s.lineTo(x-c,-y);s.lineTo(x,-y+c);s.lineTo(x,y-c);
  s.lineTo(x-c,y);s.lineTo(-x+c,y);s.lineTo(-x,y-c);s.lineTo(-x,-y+c);s.closePath();
  return s;
}

/** The paper's edge has open cutouts, like a stamp torn from a sheet. */
function perforatedStamp(w:number,h:number,m:number,n:number,cut:number){
  const s=new Shape();
  const ax=-w/2,ay=-h/2;
  s.moveTo(ax,ay);
  const sides=[[w,0,0,1,m],[0,h,-1,0,n],[-w,0,0,-1,m],[0,-h,1,0,n]];
  let x=ax,y=ay;
  for(const [dx,dy,nx,ny,count] of sides){
    const ux=dx/count,uy=dy/count;
    for(let i=0;i<count;i++){
      const cx=x+(i+.5)*ux,cy=y+(i+.5)*uy;
      s.lineTo(cx-.262*ux,cy-.262*uy);
      s.quadraticCurveTo(cx-.234*ux+nx*cut,cy-.234*uy+ny*cut,cx+nx*cut,cy+ny*cut);
      s.quadraticCurveTo(cx+.231*ux+nx*cut,cy+.231*uy+ny*cut,cx+.254*ux,cy+.254*uy);
    }
    x+=dx;y+=dy;s.lineTo(x,y);
  }
  s.closePath();return s;
}

function press(p:Piece[],fine:boolean){
  const base=slab(2.174,.422);
  p.push({shape:block(base,1.018,fine,.053),at:[0,.697,-.540],turn:[0,0,.013],color:DARK,bone:J.body});
  p.push({shape:block(slab(2.096,.137),1.043,fine,.020),at:[0,.493,-.561],color:MAUVE,bone:J.body});
}

function registration(p:Piece[],fine:boolean,box:BufferGeometry,orb:BufferGeometry){
  p.push({shape:block(slab(1.966,.081),1.041,fine,.014),at:[0,.400,-.568],color:INK,bone:J.body});
  p.push({shape:block(slab(1.981,.111),1.046,fine,.030),at:[0,.895,-.563],color:GOLD,bone:J.body});
  for(const x of [-.860,-.535,.53,.853]){
    p.push({shape:orb,at:[x,.755,.493],size:[.054,.050,.029],color:BRASSCOLOR,bone:J.body});
  }
  for(const [i,[x,w,y]] of [[-.412,.39,.716],[-.385,.48,.667],[.289,.526,.724],[.306,.473,.659]].entries()){
    p.push({shape:box,at:[x,y,.507],size:[w,.021,.017],turn:[0,0,.022*cos(i*1.71)],color:i%2?RUST:WOOD,bone:J.body});
  }
  for(const s of [-1,1]){
    p.push({shape:box,at:[s*.773,.429,.168],size:[.192,.032,.459],color:CORAL,bone:J.body});
    p.push({shape:box,at:[s*.782,.431,-.268],size:[.222,.032,.359],color:POST,bone:J.body});
  }
}

function clerk(p:Piece[],fine:boolean,box:BufferGeometry,orb:BufferGeometry){
  const coat=slab(1.661,.755);
  p.push({shape:block(coat,.899,fine,.069),at:[0,1.164,-.506],color:POST,bone:J.body});
  const flap=new Shape();
  flap.moveTo(-.72,.228);flap.lineTo(.699,.207);flap.lineTo(.185,-.255);
  flap.quadraticCurveTo(.052,-.336,-.111,-.240);flap.closePath();
  p.push({shape:block(flap,.051,fine,.018),at:[0,1.244,.421],turn:[.043,0,.029],color:BUFF,bone:J.body});
  const check=new TorusGeometry(.156,.024,fine?6:4,fine?22:14,PI*1.76);
  p.push({shape:check,at:[.436,1.067,.495],turn:[.050,.015,.334],color:INK,bone:J.body});
  for(const [i,x] of [-.135,.002,.134].entries()){
    p.push({shape:box,at:[x,.998+.037*i,.490],size:[.045,.021,.041],turn:[0,0,.073*i],color:INK,bone:J.body});
  }
  const ring=new TorusGeometry(.077,.018,5,fine?16:10);
  p.push({shape:ring,at:[-.456,1.310,.478],color:MAROON,bone:J.body});
  p.push({shape:orb,at:[-.456,1.310,.463],size:[.077,.078,.045],color:WAX,bone:J.body});
}

function woodgrip(p:Piece[],fine:boolean){
  const lathed=new LatheGeometry([[0,2.517],[.408,2.517],[.421,2.589],[.376,2.636],[.238,2.646],
    [.203,2.741],[.228,2.841],[.361,2.929],[.459,3.001],[.491,3.114],
    [.466,3.202],[.358,3.276],[.205,3.322],[.067,3.336],[0,3.340]].map(([x,y])=>new Vector2(x,y)),fine?39:22);
  p.push({shape:lathed,at:[-.037,0,-.075],size:[1.392,1,1.004],turn:[.037,-.040,-.063],color:WOOD,bone:J.head});
  const ferrule=new CylinderGeometry(1,1,1,fine?24:14);
  p.push({shape:ferrule,at:[.089,2.620,.020],size:[.296,.116,.266],turn:[.036,0,-.062],color:GOLD,bone:J.head});
  p.push({shape:ferrule,at:[.089,2.640,.020],size:[.313,.049,.282],turn:[.036,0,-.063],color:MAUVE,bone:J.head});
  for(const [i,y] of [3.029,3.098,3.166].entries()){
    const z=[.374,.400,.387][i];
    p.push({shape:wire([[-.461,y+.017,z-.081],[-.244,y,z+.005],[.051,y-.018,z+.024],
      [.296,y-.033,z+.004],[.522,y-.053,z-.087]],i===0?.017:.013,fine?17:10,4),color:i===1?GOLD:DARK,bone:J.head});
  }
}

function head(p:Piece[],fine:boolean,box:BufferGeometry,orb:BufferGeometry){
  p.push({shape:block(slab(1.827,1.238),.887,fine,.066),at:[0,2.003,-.458],turn:[.012,0,.019],color:WOOD,bone:J.head});
  p.push({shape:block(perforatedStamp(1.821,1.243,8,6,.068),.081,fine,.008),
    at:[.006,2.004,.454],turn:[.015,-.013,-.027],color:PARCHMENT,bone:J.head});
  p.push({shape:block(slab(1.516,.981),.027,fine,.009),at:[.006,2.002,.536],
    turn:[.015,-.013,-.027],color:CORAL,bone:J.head});
  p.push({shape:block(slab(1.374,.841),.026,fine,.006),at:[.007,2.004,.562],
    turn:[.015,-.013,-.027],color:BUFF,bone:J.head});
  for(const x of [-.600,.606]){
    p.push({shape:orb,at:[x,2.365,.609],size:[.033,.042,.022],color:INK,bone:J.head});
    p.push({shape:orb,at:[x,1.665,.601],size:[.032,.033,.018],color:CORAL,bone:J.head});
  }
  for(const [i,x] of [-.528,-.418,.404,.517].entries()){
    p.push({shape:box,at:[x,1.642+.018*sin(i),.605],size:[.086,.029,.017],
      turn:[0,0,.101*cos(i*2)],color:INK,bone:J.head});
  }
  for(const s of [-1,1]){
    p.push({shape:orb,at:[s*.431,1.939,.591],size:[.109,.062,.038],color:"#b7746d",bone:J.head});
  }
  p.push({shape:orb,at:[0,1.946,.644],size:[.096,.086,.078],color:GOLD,bone:J.head});
  woodgrip(p,fine);
}

function limbs(p:Piece[],fine:boolean,orb:BufferGeometry){
  const sleeve=new CapsuleGeometry(.102,.354,2,fine?10:7);
  const cuff=new CylinderGeometry(.121,.118,.138,fine?16:9);
  for(const s of [-1,1]){
    const j=s>0?J.armL:J.armR,l=s>0?J.legL:J.legR;
    p.push({shape:sleeve,at:[s*.962,1.337,.127],turn:[-.399,0,s*.669],color:NAVY,bone:j});
    p.push({shape:cuff,at:[s*1.089,1.201,.251],turn:[-.41,0,s*.691],color:TEAL,bone:j});
    p.push({shape:orb,at:[s*1.170,1.126,.307],size:[.121,.110,.110],color:IVORY,bone:j});
    p.push({shape:orb,at:[s*1.124,1.093,.385],size:[.067,.073,.061],color:PARCHMENT,bone:j});
    p.push({shape:cuff,at:[s*.410,.359,.116],size:[.94,1.59,.89],color:POST,bone:l});
    p.push({shape:orb,at:[s*.428,.140,.267],size:[.196,.141,.257],color:INK,bone:l});
    p.push({shape:orb,at:[s*.427,.079,.307],size:[.192,.060,.246],color:MAUVE,bone:l});
    if(s>0){
      const watch=new CylinderGeometry(1,1,1,fine?15:9);
      const tick=new PlaneGeometry(1,1);
      p.push({shape:watch,at:[1.089,1.213,.361],size:[.093,.044,.092],turn:[PI/2,0,.016],color:GOLD,bone:j});
      p.push({shape:watch,at:[1.089,1.211,.384],size:[.065,.029,.063],turn:[PI/2,0,.021],color:IVORY,bone:j});
      p.push({shape:tick,at:[1.100,1.228,.401],size:[.011,.042,1],turn:[0,0,-.57],color:NAVY,bone:j});
      p.push({shape:tick,at:[1.072,1.207,.401],size:[.030,.010,1],color:NAVY,bone:j});
    }
  }
}

function cloak(p:Piece[],fine:boolean){
  const s=new Shape();
  s.moveTo(-.665,.529);s.quadraticCurveTo(-.706,-.041,-.817,-.598);
  s.quadraticCurveTo(-.411,-.706,-.034,-.598);s.quadraticCurveTo(.360,-.713,.798,-.546);
  s.quadraticCurveTo(.671,-.006,.663,.530);s.closePath();
  p.push({shape:block(s,.052,fine,.017),at:[0,1.389,-.648],turn:[.222,.038,-.032],color:POST,bone:J.cape});
  for(const side of [-1,1]){
    p.push({shape:wire([[side*.667,1.899,-.513],[side*.706,1.362,-.659],[side*.793,.808,-.767]],
      .021,fine?15:9,4),color:IVORY,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=PI*i/5,r=i%2?.135:.286;
    if(i===0)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  p.push({shape:block(star,.023,fine,.009),at:[0,1.437,-.699],turn:[.220,PI,0],color:PARCHMENT,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),orb=new SphereGeometry(1,fine?12:8,fine?7:4);
  press(p,fine);registration(p,fine,box,orb);clerk(p,fine,box,orb);
  head(p,fine,box,orb);limbs(p,fine,orb);
  if(hero)cloak(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

function envelopePanel(points:readonly (readonly [number,number])[],fine:boolean,depth:number){
  const s=new Shape();
  for(const [i,[x,y]] of points.entries()){
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();return block(s,depth,fine,.007);
}

/** The thin envelope stands in XY. Address is +Z and the sealed flap is at −Z. */
export function letter(fine:boolean):BufferGeometry{
  const p:Piece[]=[],box=new BoxGeometry(),flat=new PlaneGeometry(1,1),wax=new CylinderGeometry(1,1,1,fine?17:10);
  p.push({shape:block(slab(1.156,.728),.068,fine,.011),at:[0,0,-.037],color:BUFF});
  p.push({shape:envelopePanel([[-.548,.347],[-.555,-.335],[.548,-.334],[.544,.347]],fine,.012),
    at:[0,0,.031],turn:[0,0,-.009],color:IVORY});
  p.push({shape:envelopePanel([[-.560,-.345],[.557,-.341],[.012,.047]],fine,.013),
    at:[0,0,-.057],turn:[0,0,.008],color:BUFF});
  p.push({shape:envelopePanel([[-.549,.327],[.545,.329],[.102,-.037],[-.016,-.083],[-.120,-.049]],fine,.009),
    at:[0,0,-.072],turn:[0,0,.004],color:IVORY});
  p.push({shape:wax,at:[-.006,-.041,-.087],size:[.098,.026,.094],turn:[PI/2,0,.07],color:WAX});
  p.push({shape:wax,at:[-.006,-.040,-.105],size:[.045,.015,.044],turn:[PI/2,0,.07],color:CORAL});
  p.push({shape:block(perforatedStamp(.230,.216,2,2,.026),.017,fine,.003),at:[.348,.192,.049],turn:[0,0,-.108],color:TEAL});
  p.push({shape:new TorusGeometry(.073,.009,4,fine?19:12,PI*1.60),at:[.201,.159,.073],turn:[0,0,.28],color:INK});
  p.push({shape:box,at:[.349,.197,.069],size:[.103,.032,.009],turn:[0,0,-.112],color:IVORY});
  for(const [i,[x,w,y]] of [[-.222,.507,.059],[-.267,.389,-.054],[-.311,.274,-.143]].entries()){
    p.push({shape:box,at:[x,y,.060],size:[w,.024,.015],turn:[0,0,.026*cos(i*.94)],color:i===0?NAVY:POST});
  }
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      p.push({shape:flat,at:[(i-4.5)*.106,s*.320,.054],size:[.060,.029,1],
        turn:[0,0,.047*s],color:i%2?NAVY:WAX});
    }
    for(let i=0;i<5;i++){
      p.push({shape:flat,at:[s*.521,(i-2)*.116,.055],size:[.025,.066,1],
        turn:[0,0,.061*s],color:i%2?WAX:NAVY});
    }
  }
  return piecesOf(p).scale(1,1,.73).translate(0,0,.012);
}
