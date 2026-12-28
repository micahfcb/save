/** Cammy is etched into dark pigment, with turret eyes and a loose coil of tail. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ExtrudeGeometry,
  Float32BufferAttribute, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point=readonly [number,number,number];
export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,tail:7} as const;
export const JOINT=[[0,.72,-.061],[.018,1.674,.205],[.501,1.138,.335],[-.501,1.138,.335],
  [.301,.470,-.405],[-.301,.470,-.405],[0,1.516,-.719],[-.263,.647,-.700]] as const;
export const JOINTS=JOINT.length+FACE;
export const TALL=2.98;

const {PI,sin,cos}=Math;
const PIGMENT="#64717d", DARK="#3b4659", MID="#727d88", SHADOW="#475767", PALE="#c9d5bf";
const LINE="#99c7b1", GREEN="#57888a", PLUM="#6b536e", PINK="#db83ba", RIBBON="#b76293";
const CREAM="#e9e0ba", GOLD="#e9bd80", IVORY="#d7e6be";
const wire=(v:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(v.map(q=>new Vector3(...q))),n,r,s);
const cut=(s:Shape,d:number,fine:boolean,b=.019)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?8:4,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:fine?2:1,
});
function profile(q:readonly (readonly [number,number])[]){
  const s=new Shape();
  for(const [i,[x,y]] of q.entries())if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  s.closePath();return s;
}

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[.018,2.109,.759],eye:.196,apart:.360,long:1.12,skin:"#84928e",
  white:"#e8efcb",dark:"#333247",brow:"#465268",mouth:{down:.375,wide:.251,out:.095,color:"#47364a"},fine,
});

function body(p:Piece[],fine:boolean,orb:BufferGeometry){
  p.push({shape:orb,at:[0,.950,-.272],size:[.612,.678,.901],turn:[-.148,-.041,-.083],color:PIGMENT,bone:J.body});
  p.push({shape:orb,at:[.008,.875,.036],size:[.500,.485,.618],turn:[-.128,.038,-.058],color:MID,bone:J.body});
  p.push({shape:orb,at:[.012,1.228,.257],size:[.459,.549,.522],turn:[-.242,-.118,.035],color:PIGMENT,bone:J.body});
  const fin=profile([[-1.057,.833],[-.930,1.254],[-.858,1.472],[-.742,1.336],[-.619,1.644],
    [-.524,1.484],[-.385,1.813],[-.275,1.613],[-.146,1.956],[-.057,1.765],
    [.069,2.047],[.181,1.873],[.316,2.169],[.473,1.735],[.401,1.338],[.008,.804]]);
  p.push({shape:cut(fin,.051,fine,.010),at:[-.100,0,-.078],turn:[0,-PI/2,0],color:DARK,bone:J.body});
  const saw:Point[]=[[-.095,1.302,-1.048],[-.096,1.487,-.937],[-.095,1.345,-.820],[-.095,1.650,-.697],
    [-.095,1.490,-.602],[-.095,1.820,-.463],[-.095,1.622,-.353],[-.095,1.963,-.224],[-.095,1.770,-.135],
    [-.095,2.054,-.009],[-.095,1.886,.103],[-.095,2.153,.238]];
  p.push({shape:wire(saw,.023,fine?32:21,4),color:LINE,bone:J.body,glow:.026});
  for(const s of [-1,1]){
    p.push({shape:wire([[s*.370,.665,.490],[s*.521,.799,.290],[s*.578,.875,.008],[s*.542,.867,-.307],[s*.459,.796,-.642]],
      .023,fine?18:11,4),color:GREEN,bone:J.body,glow:.023});
    for(let i=0;i<(fine?7:4);i++){
      const z=.39-.179*i,x=s*(.621-.031*(z+.38)**2),y=1.052+.097*sin(i*.82);
      p.push({shape:wire([[x-.031*s,y+.139,z-.047],[x+.006*s,y,z],[x-.034*s,y-.094,z+.059]],.010,fine?7:4,3),
        color:i%2?LINE:GREEN,bone:J.body,glow:.02});
    }
  }
}

function head(p:Piece[],fine:boolean,orb:BufferGeometry){
  const casque=profile([[-.602,-.315],[-.555,.084],[-.474,.366],[-.312,.618],[-.092,.803],[.292,.859],
    [.504,.667],[.576,.422],[.599,.089],[.565,-.250],[.383,-.409],[-.314,-.423]]);
  p.push({shape:cut(casque,.693,fine,.041),at:[.022,1.983,-.255],turn:[.021,.032,-.052],color:PIGMENT,bone:J.head});
  const snout=profile([[-.481,-.172],[-.487,.012],[-.373,.187],[-.064,.260],[.346,.208],[.499,.056],
    [.461,-.151],[.312,-.245],[-.307,-.236]]);
  p.push({shape:cut(snout,.272,fine,.061),at:[.021,1.795,.530],turn:[-.057,-.013,.018],color:MID,bone:J.head});
  p.push({shape:wire([[-.455,1.775,.792],[-.241,1.708,.816],[.008,1.694,.820],[.260,1.721,.818],[.461,1.808,.787]],
    .020,fine?22:14,5),color:DARK,bone:J.head});
  const rim=new TorusGeometry(.242,.028,fine?6:4,fine?21:14);
  for(const side of [-1,1]){
    const x=.018+side*.362;
    p.push({shape:orb,at:[x,2.123,.613],size:[.254,.289,.213],turn:[-.104,.172*side,.101*side],color:SHADOW,bone:J.head});
    p.push({shape:rim,at:[x,2.117,.743],size:[1,.977,.73],turn:[-.057,.125*side,.08*side],
      color:LINE,bone:J.head,glow:.054});
    p.push({shape:wire([[x+.122*side,2.308,.638],[x+.162*side,2.437,.438],[x+.086*side,2.568,.248]],
      .016,fine?13:8,4),color:GREEN,bone:J.head,glow:.029});
    p.push({shape:orb,at:[.014+side*.141,1.879,.817],size:[.050,.032,.026],color:DARK,bone:J.head});
  }
}

function bow(p:Piece[],fine:boolean,orb:BufferGeometry){
  const wing=new Shape();
  wing.moveTo(.004,.019);wing.quadraticCurveTo(.151,.156,.319,.239);wing.lineTo(.427,.227);
  wing.quadraticCurveTo(.531,.101,.460,-.027);wing.quadraticCurveTo(.454,-.181,.334,-.202);
  wing.quadraticCurveTo(.189,-.167,.004,-.027);wing.closePath();
  const loop=cut(wing,.092,fine,.026);
  const center:Point=[.382,2.659,.514];
  p.push({shape:loop,at:center,turn:[-.142,-.04,.062],color:PINK,bone:J.head});
  p.push({shape:loop,at:center,size:[.866,1.0,.92],turn:[.127,PI,-.086],color:RIBBON,bone:J.head});
  p.push({shape:orb,at:[.396,2.656,.615],size:[.114,.130,.086],turn:[.11,0,.33],color:CREAM,bone:J.head});
  const ribbon=profile([[-.075,.040],[.087,.047],[.112,-.158],[.241,-.308],[.093,-.296],[.015,-.393],[-.073,-.206]]);
  p.push({shape:cut(ribbon,.020,fine,.010),at:[.423,2.611,.465],
    turn:[-.213,.129,.168],color:RIBBON,bone:J.head});
  p.push({shape:wire([[.473,2.692,.638],[.637,2.761,.635],[.782,2.760,.587]],
    .016,fine?13:8,4),color:CREAM,bone:J.head,glow:.053});
}

const COIL:Point[]=[[-.273,.690,-.728],[-.619,.602,-.962],[-1.129,.642,-.904],
  [-1.658,.912,-.654],[-1.842,1.355,-.579],[-1.661,1.783,-.498],[-1.271,1.916,-.453],
  [-.993,1.659,-.425],[-1.073,1.370,-.392],[-1.318,1.297,-.379],[-1.435,1.487,-.359]];
function tail(p:Piece[],fine:boolean){
  const points=COIL.map(q=>new Vector3(...q)),curve=new CatmullRomCurve3(points);
  const n=fine?52:28,s=fine?9:6,f=curve.computeFrenetFrames(n,false);
  const xyz:number[]=[],index:number[]=[];
  for(let i=0;i<=n;i++){
    const k=i/n,at=curve.getPointAt(k),r=.184*(1-k)**1.23+.044;
    for(let j=0;j<s;j++){
      const a=j*PI*2/s;
      const v=at.clone().addScaledVector(f.normals[i],r*cos(a)).addScaledVector(f.binormals[i],r*sin(a));
      xyz.push(v.x,v.y,v.z);
      if(i<n){const o=i*s+j,q=i*s+(j+1)%s;index.push(o,q,o+s,q,q+s,o+s);}
    }
  }
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(xyz,3));g.setIndex(index);g.computeVertexNormals();
  p.push({shape:g,color:PIGMENT,bone:J.tail});
  const surface=(k:number,a:number):Point=>{
    const tangent=curve.getTangentAt(k).normalize();
    const front=new Vector3(0,0,1).addScaledVector(tangent,-tangent.z).normalize();
    const side=new Vector3().crossVectors(tangent,front);
    const r=.184*(1-k)**1.23+.052;
    const v=curve.getPointAt(k).addScaledVector(front,r*cos(a)).addScaledVector(side,r*sin(a));
    return [v.x,v.y,v.z];
  };
  const edge=Array.from({length:19},(_,i)=>surface(.069+.048*i,.65+.12*sin(i*.57)));
  p.push({shape:wire(edge,.029,fine?37:23,5),color:"#26938b",bone:J.tail,glow:.045});
  for(const k of [.207,.297,.387,.477,.567,.657,.747,.837]){
    const dark=[surface(k-.016,-.64),surface(k,-.13),surface(k+.014,.35)];
    const light=[surface(k-.002,-.74),surface(k+.014,-.32),surface(k+.031,-.08)];
    p.push({shape:wire(dark,.023,fine?7:4,4),color:"#29374e",bone:J.tail});
    p.push({shape:wire(light,.014,fine?6:3,3),color:"#63bbab",bone:J.tail,glow:.032});
  }
}

function paws(p:Piece[],fine:boolean,orb:BufferGeometry){
  const sleeve=new CapsuleGeometry(.101,.342,2,fine?10:7);
  for(const side of [-1,1]){
    const front=side>0?J.armL:J.armR,rear=side>0?J.legL:J.legR;
    p.push({shape:sleeve,at:[side*.604,.867,.426],turn:[-.310,0,side*.514],color:PIGMENT,bone:front});
    p.push({shape:orb,at:[side*.748,.661,.544],size:[.125,.101,.146],color:GREEN,bone:front});
    p.push({shape:orb,at:[side*.317,.489,-.443],size:[.227,.280,.307],turn:[-.214,0,side*.33],color:SHADOW,bone:rear});
    p.push({shape:sleeve,at:[side*.461,.255,-.321],turn:[-.567,0,side*.441],color:PIGMENT,bone:rear});
    p.push({shape:orb,at:[side*.535,.119,-.198],size:[.186,.117,.218],color:GREEN,bone:rear});
    for(const pad of [-1,1]){
      p.push({shape:orb,at:[side*.757+pad*.086,.617,.651],size:[.057,.059,.114],turn:[-.07,.471*pad,0],
        color:PALE,bone:front});
      p.push({shape:orb,at:[side*.535+pad*.098,.079,-.027],size:[.067,.067,.146],turn:[0,.364*pad,0],
        color:MID,bone:rear});
    }
  }
}

function cape(p:Piece[],fine:boolean){
  const s=new Shape();
  s.moveTo(-.453,.476);s.quadraticCurveTo(-.510,.070,-.683,-.493);
  s.quadraticCurveTo(-.341,-.581,-.055,-.525);s.quadraticCurveTo(.341,-.608,.694,-.469);
  s.quadraticCurveTo(.503,.077,.462,.470);s.closePath();
  p.push({shape:cut(s,.039,fine,.017),at:[.122,1.302,-1.097],turn:[.260,-.081,-.031],color:PLUM,bone:J.cape});
  for(const side of [-1,1]){
    p.push({shape:wire([[.122+side*.441,1.772,-.972],[.122+side*.513,1.300,-1.101],[.122+side*.660,.811,-1.231]],
      .023,fine?15:9,4),color:PINK,bone:J.cape});
  }
  const star=profile(Array.from({length:10},(_,i)=>{
    const a=PI*i/5,r=i%2?.108:.243;
    return [r*sin(a),r*cos(a)] as const;
  }));
  p.push({shape:cut(star,.023,fine,.010),at:[.127,1.328,-1.154],turn:[.25,PI-.075,.031],color:GOLD,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[],orb=new SphereGeometry(1,fine?13:8,fine?8:5);
  body(p,fine,orb);head(p,fine,orb);bow(p,fine,orb);tail(p,fine);paws(p,fine,orb);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** Foot-centered, open shimmer lines with enough room to see through. */
export function veil(fine:boolean):BufferGeometry{
  const p:Piece[]=[];
  for(const [i,[a,arc,y,r]] of [[.14,2.51,.11,1.08],[2.98,2.23,.14,1.15],[-.56,1.47,1.13,.94],
    [.98,.87,1.72,.76],[2.23,1.31,1.18,1.15],[3.80,1.06,.79,1.10]].entries()){
    const n=fine?22:12,pts:Point[]=[];
    for(let j=0;j<=n;j++){
      const u=j/n,t=a+u*arc,b=r+.045*sin(t*8.1+i);
      pts.push([b*sin(t),Math.max(.043,y+.151*cos(t*2.8+i)+.043*sin(t*9)),b*cos(t)]);
    }
    const accent=i%2===1,thick=accent?.043:.062;
    p.push({shape:wire(pts,thick,n,4),color:accent?"#563564":"#275465",glow:.07});
    const edge=pts.map(([x,h,z]):Point=>[x,h+thick*.68,z]);
    p.push({shape:wire(edge,thick*.60,n,4),color:accent?"#b16ebd":"#67c5b5",glow:.20});
  }
  return piecesOf(p);
}
