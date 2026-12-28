/** Rusty Bot, a dented tin caretaker with a real birdhouse door and a nest on his head. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, OctahedronGeometry, Path, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,door:7,chicks:8} as const;
export const CHEST=[0,1.34,.47] as const;
export const HATCH_HINGE=[0,.899,.494] as const;
/** The egg base contact on the settled open tray, in boss-local coordinates. */
export const BOW_CONTACT=[0,.51,1.025] as const;
export const JOINT=[[0,.52,-.01],[0,1.829,-.031],[.642,1.559,.012],[-.650,1.552,.005],[.355,.435,-.008],[-.371,.435,-.019],[0,1.60,-.39],HATCH_HINGE,[0,2.744,.037]] as const;
export const TALL=3.10;
export const JOINTS=JOINT.length+FACE;
const TIN="#58786f", MILK="#8aa79a", TEAL="#526d6f", LEAD="#3e5656", SOOT="#2a3b3d";
const COPPER="#9a5b43", RUST="#ae6b4b", HONEY="#c39c66", MOSS="#658454", FERN="#88a361";
const STRAW="#9a6b49", FLAX="#be9263", BONE="#e6d3a0", EGG="#d3e4c0", EGGSHADE="#a1bc9d";
const SUN="#f5c964", FLIGHT="#799c99";
const {sin,cos,PI}=Math;
const TAU=2*PI;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,s);
const run=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v)),true),n,r,s,true);
const press=(s:Shape,d:number,fine:boolean,b=.024)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?8:4,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:fine?2:1,
});

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[.004,2.184,.433],eye:.138,apart:.232,long:1.07,skin:"#819794",
  white:"#edf2d5",brow:LEAD,dark:"#233d40",mouth:{down:.264,wide:.13,out:.067,color:"#354447"},fine,
});

/** The egg and its painted speckles share one colored mesh. */
export function egg(fine:boolean):BufferGeometry{
  const points=[[0,0],[.142,.012],[.242,.074],[.310,.158],[.339,.273],[.340,.402],[.325,.527],
    [.289,.657],[.229,.772],[.160,.857],[.082,.906],[0,.92]].map(([r,y])=>new Vector2(r,y));
  const p:Piece[]=[{shape:new LatheGeometry(points,fine?24:13),color:EGG}];
  const chip=fine?new IcosahedronGeometry(1,0):new OctahedronGeometry(1,0);
  for(let i=0;i<(fine?25:14);i++){
    const u=(i+.5)/(fine?25:14),a=i*2.39996,yy=.174+u*.605;
    const r=yy<.414?.313+.027*sin(PI*(yy-.174)/.51):.332-.116*((yy-.414)/.37)**1.42;
    const size=.017+.004*(i%4);
    p.push({shape:chip,at:[sin(a)*r,yy,cos(a)*r],size:[size,.013+.004*(i%3),.009],turn:[-.17,a,.46],
      color:i%3?EGGSHADE:"#b68c6e"});
  }
  return piecesOf(p);
}

function nestPieces(fine:boolean,center:Point,scale:number,bone=0):Piece[]{
  const [x,y,z]=center,n=fine?21:13,p:Piece[]=[];
  const bed=new LatheGeometry([[0,0],[.436,0],[.535,.051],[.592,.127],[.675,.224],[.704,.296],[.678,.311],
    [.574,.242],[.486,.151],[.370,.100],[0,.092]].map(([r,h])=>new Vector2(r,h)),n);
  p.push({shape:bed,at:center,size:scale,color:STRAW,bone});
  const nRings=fine?5:3;
  for(let j=0;j<nRings;j++){
    const radius=.535+.152*j/(nRings-1),h=.084+.210*j/(nRings-1);
    const points=Array.from({length:14},(_,i):Point=>{
      const a=TAU*i/14,r=radius+.012*sin(i*3.1+j*.89);
      return [x+scale*r*sin(a),y+scale*(h+.020*sin(5*a+j*1.3)),z+scale*r*cos(a)];
    });
    p.push({shape:run(points,.022*scale,fine?22:15,4),color:j%2?FLAX:"#80573f",bone});
  }
  const nTwigs=fine?13:7;
  for(let i=0;i<nTwigs;i++){
    const a=TAU*i/nTwigs;
    const twig=(t:number,r:number,h:number):Point=>[x+scale*r*sin(a+t),y+scale*h,z+scale*r*cos(a+t)];
    p.push({shape:tube([twig(-.190,.552,.13),twig(0,.656,.21),twig(.27,.696,.312)],.015*scale,fine?7:4,4),
      color:i%3?FLAX:BONE,bone});
  }
  return p;
}

/** Woven cradle with a y=0 bottom. */
export function nest(fine:boolean):BufferGeometry{
  return piecesOf(nestPieces(fine,[0,0,0],1));
}

function bladeShape():Shape{
  const leaf=new Shape();
  leaf.moveTo(0,-.025);leaf.quadraticCurveTo(-.082,.137,-.033,.263);
  leaf.quadraticCurveTo(-.011,.327,.070,.365);leaf.quadraticCurveTo(.129,.291,.121,.191);
  leaf.quadraticCurveTo(.096,.030,0,-.025);
  return leaf;
}

function mossPieces(fine:boolean,at:Point,size:number,bone=0):Piece[]{
  const [x,y,z]=at,p:Piece[]=[];
  const puff=new IcosahedronGeometry(1,fine?1:0);
  const frond=press(bladeShape(),.012,fine,fine?.008:0);
  for(let i=0;i<(fine?13:6);i++){
    const a=i*2.39996,r=i===0?0:.115+.244*Math.sqrt(i/(fine?13:7));
    const k=.129+.035*(i%4);
    p.push({shape:puff,at:[x+size*sin(a)*r,y+size*(.137+.039*sin(i*2.3)),z+size*cos(a)*r*.78],
      size:[size*k*1.37,size*k*.83,size*k*1.17],turn:[.22*i,.47*i,.52*i],color:i%3?MOSS:"#9faa66",bone});
  }
  for(let i=0;i<(fine?7:4);i++){
    const a=TAU*i/(fine?7:4), h=.239+.027*(i%3);
    p.push({shape:frond,at:[x+size*sin(a)*(.11+.025*(i%2)),y+size*h,z+size*cos(a)*.16],size:size*(.68+.087*(i%4)),
      turn:[.37*cos(a),a,-.61*sin(a)],color:i%3===1?"#9bab72":FERN,bone});
  }
  return p;
}

/** A low clump of moss with broad tender leaves, centered on the ground. */
export function sprig(fine:boolean):BufferGeometry{
  const moss=mossPieces(fine,[0,0,0],1),leaf=press(bladeShape(),.011,fine,fine?.007:0);
  const stem:Point[]=[[-.216,.225,.099],[-.248,.457,.115],[-.191,.642,.091],[-.124,.722,.068]];
  moss.push({shape:tube(stem,.018,fine?13:8,4),color:"#768e54"});
  for(const [row,y] of [[0,.341],[1,.453],[2,.540]]){
    for(const side of [-1,1]){
      moss.push({shape:leaf,at:[-.21+side*.020,y,.112],size:.62-.073*row,
        turn:[.16,.31*side,side*(-.89+.12*row)],color:side>0?FERN:"#94a55e"});
    }
  }
  const g=piecesOf(moss);
  g.computeBoundingBox();
  const lo=g.boundingBox!.min,hi=g.boundingBox!.max;
  g.translate(-(lo.x+hi.x)/2,-lo.y,-(lo.z+hi.z)/2);
  g.scale(1.25/(hi.x-lo.x),.67/(hi.y-lo.y),1.03/(hi.z-lo.z));
  return g;
}

function casing(fine:boolean){
  const shape=new Shape();
  shape.moveTo(-.531,-.559);shape.lineTo(.515,-.559);shape.lineTo(.661,-.422);shape.lineTo(.651,.431);
  shape.lineTo(.521,.585);shape.lineTo(-.505,.593);shape.lineTo(-.642,.392);shape.lineTo(-.656,-.437);shape.closePath();
  const hole=new Path();
  hole.moveTo(-.386,-.367);hole.lineTo(.386,-.367);hole.lineTo(.386,.126);hole.lineTo(0,.414);hole.lineTo(-.386,.126);hole.closePath();
  shape.holes.push(hole);
  return press(shape,.789,fine,.037);
}

function doorShape():Shape{
  const s=new Shape();
  s.moveTo(-.364,-.342);s.lineTo(.362,-.342);s.lineTo(.361,.115);s.lineTo(.005,.382);s.lineTo(-.365,.121);s.closePath();
  return s;
}

function chest(p:Piece[],fine:boolean,box:BufferGeometry,rivet:BufferGeometry){
  p.push({shape:casing(fine),at:[0,1.266,-.356],color:TIN,bone:J.body});
  p.push({shape:box,at:[0,1.224,-.292],size:[1.172,1.052,.110],color:SOOT,bone:J.body});
  p.push({shape:box,at:[0,.932,.075],size:[.746,.067,.588],color:COPPER,bone:J.body});
  p.push({shape:box,at:[0,.980,.343],size:[.618,.069,.155],color:"#b88351",bone:J.body});
  p.push(...nestPieces(fine,[0,.950,-.021],.46,J.body));
  const opening:Point[]=[[-.432,.900,.491],[-.417,1.402,.484],[0,1.693,.475],[.414,1.406,.482],[.420,.899,.485]];
  p.push({shape:tube(opening,.027,fine?19:12,5),color:HONEY,bone:J.body});
  p.push({shape:press(doorShape(),.062,fine,.019),at:[0,1.259,.451],color:"#759486",bone:J.door});
  p.push({shape:press(doorShape(),.008,fine,.009),at:[0,1.259,.526],size:[.855,.856,.84],color:TEAL,bone:J.door});
  for(const x of [-.20,-.067,.067,.20]){
    p.push({shape:box,at:[x,1.159,.543],size:[.016,.273,.012],color:MILK,bone:J.door});
  }
  const knob=new TorusGeometry(.054,.016,5,fine?14:8);
  p.push({shape:knob,at:[.012,1.375,.553],color:HONEY,bone:J.door});
  p.push({shape:rivet,at:[.012,1.376,.558],size:[.026,.025,.025],color:SOOT,bone:J.door});
  const pin=new CylinderGeometry(1,1,1,fine?11:7);
  for(const x of [-.227,.227]){
    p.push({shape:pin,at:[x,.899,.501],size:[.049,.138,.048],turn:[0,0,PI/2],color:COPPER,bone:J.body});
    p.push({shape:rivet,at:[x,.939,.539],size:[.034,.040,.023],color:HONEY,bone:J.door});
  }
}

function helmet(p:Piece[],fine:boolean,sphere:BufferGeometry,rivet:BufferGeometry){
  const hand=new Shape();
  hand.moveTo(-.435,-.314);hand.lineTo(.369,-.325);hand.lineTo(.540,-.201);hand.lineTo(.553,.218);
  hand.lineTo(.391,.322);hand.lineTo(-.411,.327);hand.lineTo(-.544,.201);hand.lineTo(-.545,-.204);hand.closePath();
  p.push({shape:press(hand,.685,fine,.035),at:[0,2.198,-.293],color:TIN,bone:J.head});
  p.push({shape:press(hand,.035,fine,.009),at:[.004,2.199,.403],size:[.93,.87,.72],color:MILK,bone:J.head});
  const lid=new TorusGeometry(.174,.025,6,fine?20:12);
  for(const s of [-1,1]){
    p.push({shape:lid,at:[s*.233,2.185,.453],color:s<0?COPPER:HONEY,bone:J.head});
    p.push({shape:rivet,at:[s*.477,2.017,.444],size:[.038,.034,.022],color:COPPER,bone:J.head});
    p.push({shape:rivet,at:[s*.441,2.415,.429],size:[.035,.035,.019],color:LEAD,bone:J.head});
    p.push({shape:sphere,at:[s*.524,2.157,.017],size:[.102,.136,.168],color:LEAD,bone:J.head});
    p.push({shape:tube([[s*.533,2.101,.261],[s*.574,2.161,.267],[s*.569,2.244,.208]],.018,8,4),
      color:HONEY,bone:J.head});
  }
  p.push({shape:tube([[.421,2.279,-.180],[.603,2.349,-.126],[.709,2.482,-.128],[.764,2.505,-.132]],.030,fine?13:8,5),
    color:COPPER,bone:J.head});
  p.push({shape:sphere,at:[.773,2.525,-.128],size:[.071,.054,.064],color:FERN,bone:J.head});
}

function babies(p:Piece[],fine:boolean){
  p.push(...nestPieces(fine,[0,2.526,-.040],.773,J.head));
  const oval=new SphereGeometry(1,fine?14:9,fine?9:6);
  const eye=new SphereGeometry(1,fine?9:6,fine?6:4);
  const beak=new ConeGeometry(1,1,6);
  for(const [x,y,z,tw,color] of [[-.225,2.816,.012,-.149,"#dfad63"],[.224,2.854,-.013,.148,FLIGHT]] as const){
    p.push({shape:oval,at:[x,y-.042,z],size:[.149,.175,.141],color,bone:J.chicks,turn:[.06,tw,.089]});
    p.push({shape:oval,at:[x+.02*tw,y+.103,z+.032],size:[.126,.118,.114],color,bone:J.chicks,turn:[.06,tw,.089]});
    p.push({shape:eye,at:[x-.058,y+.113,z+.115],size:[.023,.029,.018],color:SOOT,bone:J.chicks});
    p.push({shape:eye,at:[x+.058,y+.113,z+.115],size:[.023,.029,.018],color:SOOT,bone:J.chicks});
    p.push({shape:beak,at:[x,y+.064,z+.160],size:[.061,.118,.049],turn:[PI/2,0,.04],color:SUN,bone:J.chicks});
    p.push({shape:eye,at:[x+.073,y-.031,z+.110],size:[.056,.043,.020],color:BONE,bone:J.chicks,turn:[0,tw,.57]});
  }
}

function cape(p:Piece[],fine:boolean){
  const s=new Shape();
  s.moveTo(-.394,.488);s.quadraticCurveTo(-.416,.117,-.587,-.524);
  s.quadraticCurveTo(-.27,-.583,.002,-.537);s.quadraticCurveTo(.280,-.616,.541,-.482);
  s.quadraticCurveTo(.472,.126,.384,.460);s.closePath();
  p.push({shape:press(s,.027,fine,.017),at:[0,1.13,-.464],turn:[.074,0,-.038],color:"#567d63",bone:J.cape});
  for(const v of [-1,1]){
    p.push({shape:tube([[v*.4,1.589,-.439],[v*.479,1.131,-.470],[v*.548,.650,-.521]],.019,12,5),color:FERN,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=i*PI/5,r=i%2?.108:.229;if(i===0)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  p.push({shape:press(star,.023,fine,.008),at:[-.015,1.086,-.501],turn:[.074,PI,0],color:SUN,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const box=new BoxGeometry(1,1,1);
  const pebble=new SphereGeometry(1,fine?11:8,fine?8:5);
  const rivet=new IcosahedronGeometry(1,0);
  const joint=new CylinderGeometry(1,1,1,fine?14:10);
  const gasket=new TorusGeometry(.105,.024,5,fine?13:8);
  const limb=new CapsuleGeometry(.108,.345,2,fine?11:8);
  const p:Piece[]=[
    {shape:joint,at:[0,.686,-.097],size:[.478,.282,.328],color:LEAD,bone:J.body},
    {shape:joint,at:[0,.750,-.097],size:[.458,.070,.349],color:COPPER,bone:J.body},
    {shape:joint,at:[.007,1.821,-.055],size:[.214,.242,.192],color:SOOT,bone:J.body},
  ];
  for(const q of [-1,1]){
    const arm=q>0?J.armL:J.armR,leg=q>0?J.legL:J.legR;
    p.push({shape:joint,at:[q*.635,1.56,.024],size:[.197,.224,.181],turn:[0,0,PI/2],color:COPPER,bone:arm});
    p.push({shape:limb,at:[q*.735,1.293,.051],turn:[-.22,0,q*.273],color:TIN,bone:arm});
    p.push({shape:joint,at:[q*.781,1.108,.121],size:[.138,.161,.143],turn:[-.41,0,q*.22],color:LEAD,bone:arm});
    p.push({shape:gasket,at:[q*.797,1.022,.182],turn:[PI/2-.36,0,0],color:HONEY,bone:arm});
    p.push({shape:pebble,at:[q*.799,.924,.241],size:[.159,.105,.153],color:MILK,bone:arm});
    p.push({shape:pebble,at:[q*.724,.894,.338],size:[.064,.089,.073],color:TIN,bone:arm});
    p.push({shape:joint,at:[q*.359,.372,.068],size:[.157,.553,.142],color:LEAD,bone:leg});
    p.push({shape:box,at:[q*.376,.101,.192],size:[.417,.204,.559],turn:[0,q*.112,0],color:LEAD,bone:leg});
    p.push({shape:box,at:[q*.379,.201,.218],size:[.414,.113,.524],turn:[0,q*.112,0],color:TIN,bone:leg});
    p.push({shape:joint,at:[q*.37,.388,.159],size:[.151,.153,.142],color:COPPER,bone:leg,turn:[PI/2,0,0]});
    for(const [x,y,z] of [[.536,.863,.455],[.551,1.719,.463],[.555,1.099,.459]]){
      p.push({shape:rivet,at:[q*x,y,z],size:[.039,.035,.022],color:HONEY,bone:J.body});
    }
  }
  chest(p,fine,box,rivet);
  helmet(p,fine,pebble,rivet);
  babies(p,fine);
  p.push(...mossPieces(fine,[-.534,1.716,.179],.62,J.body));
  p.push(...mossPieces(false,[.599,.942,.235],.34,J.body));
  p.push(...mossPieces(false,[.637,1.522,-.071],.34,J.armL));
  p.push(...mossPieces(false,[.481,.224,.169],.43,J.legL));
  p.push(...mossPieces(false,[-.407,2.421,-.176],.42,J.head));
  const scuff=new Shape();
  scuff.moveTo(-.054,-.113);scuff.lineTo(-.110,-.012);scuff.lineTo(-.071,.040);
  scuff.lineTo(-.104,.106);scuff.lineTo(.021,.149);scuff.lineTo(.050,.051);scuff.lineTo(.102,.028);scuff.lineTo(.067,-.087);scuff.closePath();
  for(const [x,y,z,size,angle] of [[.501,.982,.476,1,.20],[.584,1.163,.482,.69,-.28],[-.524,1.153,.477,.85,.53],[-.428,2.365,.454,.62,.21]]){
    p.push({shape:press(scuff,.007,fine,.002),at:[x,y,z],size,turn:[0,0,angle],color:size>.8?RUST:COPPER,bone:y>2?J.head:J.body});
  }
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
