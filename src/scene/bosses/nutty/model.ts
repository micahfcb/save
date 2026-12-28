/** Whittled squirrel, curl-tailed and amber-stained. His belly and gaze face +Z. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, ExtrudeGeometry, Float32BufferAttribute, IcosahedronGeometry, LatheGeometry, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
type Profile=readonly [number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,tail:7} as const;
export const JOINT=[[0,.30,-.05],[-.067,1.581,.049],[.473,1.278,.086],[-.580,1.282,.087],[.286,.196,.143],[-.382,.196,.143],[-.36,1.56,-.54],[.126,.519,-.473]] as const;
export const TALL=2.77;
export const JOINTS=JOINT.length+FACE;
export const CAP_SEAT=.88;
const AMBER="#b96638", CHESTNUT="#98513a", RED="#9b4535", OCHRE="#d98e4c", PALE="#f2bb78";
const IVORY="#fae5b5", TAWNY="#c47b42", PLUM="#593037", INK="#463037";
const TEAL="#3a7370", JADE="#76ab91", GOLD="#efc566";
const TAU=2*Math.PI;
const tube=(points:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(points.map(q=>new Vector3(...q))),n,r,s);
const carve=(s:Shape,d:number,fine:boolean,bevel=.019)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?9:5,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:fine?2:1,
});
const clay=(size:number,y:number,pts:readonly Profile[])=>new LatheGeometry(pts.map(([r,h])=>new Vector2(r,h+y)),size);

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[-.072,1.995,.583],eye:.148,apart:.227,long:1.13,skin:"#d18555",
  white:"#fff5d8",brow:PLUM,dark:INK,mouth:{down:.288,wide:.167,out:.175,color:"#7e4543"},fine,
});

const CURL=[
  [-.13,.473,-.474],[.232,.585,-.661],[.651,.843,-.773],[1.087,1.237,-.856],
  [1.219,1.771,-.877],[.975,2.249,-.866],[.504,2.423,-.790],[.137,2.194,-.674],
  [.184,1.887,-.605],[.429,1.940,-.549],[.537,2.041,-.51],
] as const;
const RADII=[.083,.173,.284,.367,.416,.373,.318,.279,.212,.115,.004];
const curl=new CatmullRomCurve3(CURL.map(q=>new Vector3(...q)),false,"catmullrom",.50);

function huskAt(t:number,a:number,lift=0):Point{
  const xy=curl.getPoint(t),v=curl.getTangent(t),n=Math.hypot(v.x,v.y)||1;
  const f=t*(RADII.length-1),i=Math.min(RADII.length-2,Math.floor(f)),k=f-i;
  const r=RADII[i]+(RADII[i+1]-RADII[i])*k;
  const tuft=(at:number)=>Math.max(0,1-Math.abs(t-at)/.044);
  const ridges=(.086*tuft(.44)+.123*tuft(.57)+.083*tuft(.68))*(.5-.5*Math.cos(a))**5;
  const swell=1+.066*Math.cos(a*5+t*10)+.035*Math.sin(a*3.0-t*8);
  const profile=r*swell+ridges;
  return [xy.x-v.y/n*Math.cos(a)*(profile+lift),xy.y+v.x/n*Math.cos(a)*(profile+lift),xy.z+Math.sin(a)*(.66*profile+lift)];
}
function tailSection(begin:number,end:number,n:number,rows:number):BufferGeometry{
  const p:number[]=[],ix:number[]=[];
  for(let y=0;y<=rows;y++)for(let i=0;i<n;i++)p.push(...huskAt(begin+(end-begin)*y/rows,TAU*i/n));
  for(let y=0;y<rows;y++)for(let i=0;i<n;i++){
    const a=y*n+i,b=y*n+(i+1)%n;
    ix.push(a,b,b+n,a,b+n,a+n);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  return g;
}
function tail(p:Piece[],fine:boolean){
  const n=fine?21:13;
  p.push({shape:tailSection(0,.819,n,fine?35:22),color:CHESTNUT,bone:J.tail});
  p.push({shape:tailSection(.819,1,n,fine?14:4),color:OCHRE,bone:J.tail});
  for(const angle of [.52,1.05,1.52,1.94,2.51,3.50,4.01,4.73,5.24]){
    for(const [from,to] of [[.21,.56],[.60,.83],[.854,.955]]){
      const cut=Array.from({length:9},(_,i)=>{
        const k=i/8,t=from+(to-from)*k;
        return huskAt(t,angle+.087*Math.sin(k*TAU+to*5),.010+.004*Math.sin(k*Math.PI));
      });
      p.push({shape:tube(cut,angle<2?.012:.009,fine?11:7,4),color:to>.9?PALE:(angle%1<.5?AMBER:RED),bone:J.tail});
    }
  }
  const tuft=new Shape();
  tuft.moveTo(-.139,-.063);tuft.quadraticCurveTo(-.083,-.058,-.083,.035);
  tuft.quadraticCurveTo(-.047,.143,.019,.182);tuft.quadraticCurveTo(.032,.111,.074,.108);
  tuft.quadraticCurveTo(.133,.117,.162,.173);tuft.quadraticCurveTo(.163,.059,.094,-.017);
  tuft.quadraticCurveTo(.023,-.103,-.139,-.063);tuft.closePath();
  p.push({shape:carve(tuft,.095,fine,.009),at:[.455,1.992,-.568],turn:[.32,-.21,-.59],color:OCHRE,bone:J.tail});
}

function ear(p:Piece[],fine:boolean,s:number){
  const scooped=new Shape();
  scooped.moveTo(-.158,-.141);scooped.quadraticCurveTo(-.248,.013,-.162,.197);
  scooped.quadraticCurveTo(-.077,.294,.048,.306);scooped.quadraticCurveTo(.182,.298,.190,.143);
  scooped.quadraticCurveTo(.243,-.066,.152,-.185);scooped.quadraticCurveTo(-.008,-.225,-.158,-.141);
  const inset=new Shape();
  inset.moveTo(-.106,-.101);inset.quadraticCurveTo(-.137,.023,-.096,.143);
  inset.quadraticCurveTo(-.030,.218,.058,.216);inset.quadraticCurveTo(.145,.184,.111,.065);
  inset.quadraticCurveTo(.081,-.045,.026,-.113);inset.closePath();
  const x=-.071+s*.438,y=s>0?2.389:2.435,z=.094;
  p.push({shape:carve(scooped,.091,fine,.026),at:[x,y,z],turn:[s*.087,s*.35,s*.28],color:AMBER,bone:J.head});
  p.push({shape:carve(inset,.016,fine,.012),at:[x-.008*s,y+.013,z+.112],turn:[s*.087,s*.35,s*.28],color:"#be7860",bone:J.head});
  p.push({shape:tube([[x-s*.063,y-.07,z+.127],[x+s*.012,y+.04,z+.154],[x+s*.041,y+.135,z+.132]],.013,8,4),color:PALE,bone:J.head});
}

function roundKnot(p:Piece[],fine:boolean){
  const ring=new TorusGeometry(.105,.015,5,fine?16:9);
  const leaf=new Shape();
  leaf.moveTo(-.137,.123);leaf.quadraticCurveTo(.035,.170,.134,.090);
  leaf.quadraticCurveTo(.091,-.091,-.025,-.115);leaf.quadraticCurveTo(-.167,-.018,-.137,.123);
  p.push({shape:tube([[-.506,1.492,.337],[-.342,1.452,.535],[-.11,1.419,.63],[.147,1.432,.577],[.377,1.49,.423]],.062,fine?22:13,6),color:TEAL,bone:J.body});
  p.push({shape:carve(leaf,.037,fine,.010),at:[.219,1.299,.548],turn:[-.04,.57,.48],color:TEAL,bone:J.body});
  p.push({shape:carve(leaf,.037,fine,.010),at:[.084,1.264,.619],turn:[-.03,.33,-.36],color:JADE,bone:J.body});
  p.push({shape:ring,at:[.103,1.42,.653],color:GOLD,bone:J.body});
  p.push({shape:new SphereGeometry(1,9,5),at:[.103,1.423,.662],size:[.055,.058,.041],color:"#be7849",bone:J.body});
}

function cape(p:Piece[],fine:boolean){
  const s=new Shape();
  s.moveTo(-.341,.470);s.quadraticCurveTo(-.386,.112,-.414,-.440);
  s.quadraticCurveTo(-.19,-.508,-.038,-.460);s.quadraticCurveTo(.188,-.431,.366,-.477);
  s.quadraticCurveTo(.341,-.002,.290,.445);s.closePath();
  p.push({shape:carve(s,.032,fine,.021),at:[-.395,1.006,-.685],turn:[.07,.106,.087],color:"#427878",bone:J.cape});
  for(const x of [-.745,-.102]){
    p.push({shape:tube([[x,1.442,-.675],[x-.042,1.031,-.698],[x-.071,.565,-.715]],.017,12,5),color:JADE,bone:J.cape});
  }
  const star=new Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.099:.212;
    if(i===0)star.moveTo(0,r);else star.lineTo(Math.sin(a)*r,Math.cos(a)*r);
  }
  star.closePath();
  p.push({shape:carve(star,.024,fine,.005),at:[-.410,.987,-.720],turn:[.038,Math.PI+.108,.06],color:GOLD,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const orb=new SphereGeometry(1,fine?19:12,fine?12:8);
  const detail=new SphereGeometry(1,fine?12:8,fine?8:5);
  const limb=new CapsuleGeometry(.143,.337,2,fine?13:8);
  const bloom=new ConeGeometry(1,1,fine?9:6);
  const p:Piece[]=[
    {shape:orb,at:[-.071,.806,-.040],size:[.651,.653,.509],color:AMBER,bone:J.body,turn:[.051,0,.084]},
    {shape:orb,at:[-.085,.861,.206],size:[.492,.544,.398],color:TAWNY,bone:J.body,turn:[.089,.016,.06]},
    {shape:orb,at:[-.106,.992,.431],size:[.364,.438,.201],color:PALE,bone:J.body,turn:[-.09,0,.21]},
    {shape:orb,at:[-.063,1.924,.087],size:[.619,.529,.536],color:AMBER,bone:J.head,turn:[.06,-.10,.112]},
    {shape:orb,at:[-.067,1.753,.459],size:[.487,.268,.258],color:OCHRE,bone:J.head},
    {shape:detail,at:[-.041,1.827,.716],size:[.136,.087,.132],color:PLUM,bone:J.head,turn:[.14,.04,.04]},
    {shape:detail,at:[-.073,1.856,.816],size:[.046,.018,.022],color:"#aa6961",bone:J.head},
  ];
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR;
    const cheek=s*.224-.069;
    p.push({shape:detail,at:[cheek,1.753,.598],size:[.288,.159,.204],color:PALE,bone:J.head,turn:[.07,s*.41,s*.16]});
    p.push({shape:limb,at:[s*.557-.077,1.117,.116],color:AMBER,turn:[-.39,0,s*.42],bone:arm});
    p.push({shape:detail,at:[s*.641-.056,.893,.302],size:[.181,.137,.192],color:OCHRE,bone:arm});
    p.push({shape:detail,at:[s*.548-.048,.918,.435],size:[.087,.078,.084],color:PALE,bone:arm});
    p.push({shape:orb,at:[s*.325-.051,.389,-.026],size:[.282,.322,.327],color:CHESTNUT,bone:leg,turn:[-.1,s*.105,s*.25]});
    p.push({shape:detail,at:[s*.365-.049,.169,.313],size:[.251,.169,.427],color:AMBER,bone:leg,turn:[.04,s*.112,0]});
    p.push({shape:tube([[s*.290-.045,.235,.471],[s*.378-.045,.251,.570],[s*.436-.045,.220,.632]],.013,8,4),color:PALE,bone:leg});
    p.push({shape:detail,at:[-.053+s*.061,1.641,.771],size:[.056,.077,.037],color:IVORY,bone:J.head,turn:[-.151,0,s*.048]});
    ear(p,fine,s);
    for(let i=0;i<3;i++){
      p.push({shape:tube([[cheek+s*.064,1.776-i*.041,.779],[cheek+s*.172,1.812-i*.056,.747],[cheek+s*.271,1.868-i*.071,.657]],.012,fine?9:5,4),color:i===0?IVORY:TAWNY,bone:J.head});
    }
  }
  p.push({shape:bloom,at:[-.193,2.424,.230],size:[.105,.369,.113],turn:[.63,0,.57],color:CHESTNUT,bone:J.head});
  p.push({shape:bloom,at:[-.010,2.428,.257],size:[.103,.351,.102],turn:[.49,0,.11],color:OCHRE,bone:J.head});
  p.push({shape:tube([[-.406,.774,.553],[-.397,.918,.609],[-.341,1.059,.608],[-.269,1.160,.580]],.011,fine?14:8,4),color:"#df985e",bone:J.body});
  p.push({shape:tube([[.128,.561,.533],[.201,.705,.600],[.192,.834,.623]],.012,fine?12:7,4),color:"#ffcd91",bone:J.body});
  tail(p,fine);
  roundKnot(p,fine);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

function capPieces(fine:boolean,y:number):Piece[]{
  const n=fine?24:10, p:Piece[]=[
    {shape:clay(n,y,[[0,.019],[.41,.009],[.583,0],[.651,.012],[.674,.056],[.663,.096]]),color:"#7b4434"},
    {shape:clay(n,y,[[.663,.096],[.674,.118],[.660,.170],[.591,.293],[.466,.396],[.315,.474],[.130,.528],[.006,.536]]),color:"#965739"},
    {shape:tube([[-.006,y+.497,-.018],[.018,y+.569,.015],[.063,y+.613,.067],[.099,y+.629,.105]],.047,10,6),color:"#754738"},
  ];
  const bud=fine?new IcosahedronGeometry(1,0):new OctahedronGeometry(1,0);
  const bands= fine?3:1, across=fine?12:7;
  for(let row=0;row<bands;row++){
    const h=.16+row*.097,r=.656-row*.090;
    for(let i=0;i<across;i++){
      const a=TAU*(i+.5*(row%2))/across;
      p.push({shape:bud,at:[r*Math.sin(a),y+h,r*Math.cos(a)],size:[.066,.047,.029],turn:[-.24,a,.43],
        color:(i+row*2)%3===0?"#bd804d":"#a66740"});
    }
  }
  return p;
}

/** Acorn hat, centered, z-forward, with the rim at y=0. */
export function cap(fine:boolean):BufferGeometry{
  return piecesOf(capPieces(fine,0));
}

/** Whole acorn by default, or the seed below the removable hat. Stands on y=0. */
export function nut(fine:boolean,capped=true):BufferGeometry{
  const n=fine?25:10,p:Piece[]=[
    {shape:clay(n,0,[[0,0],[.213,0],[.302,.042],[.394,.128],[.483,.248],[.549,.425],[.568,.605],[.563,.754],[.543,.867],[.499,.920]]),color:"#bf7845"},
    {shape:clay(n,0,[[.499,.920],[.367,.942],[.134,.945],[0,.945]]),color:"#ebb77a"},
    {shape:new TorusGeometry(.541,.011,5,n),at:[0,.862,0],turn:[-Math.PI/2,0,0],color:"#edac67"},
  ];
  for(let i=0;i<(fine?14:4);i++){
    const a=TAU*i/(fine?14:4);
    const xy=(r:number,y:number,tw:number):Point=>[r*Math.sin(a+tw),y,r*Math.cos(a+tw)];
    p.push({shape:tube([xy(.461,.213,.031),xy(.547,.439,.011),xy(.568,.618,-.011)],.008,fine?8:4,fine?4:3),color:i%2?"#d38a53":"#ac683f"});
  }
  if(capped)p.push(...capPieces(fine,CAP_SEAT));
  return piecesOf(p);
}
