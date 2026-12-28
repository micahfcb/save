/** Gilt wood, a piece of torn canvas and a real opening behind it. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, IcosahedronGeometry,
  LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { cast, moulding, profile, type Ink, type Point } from "./moulding.ts";

export const J={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,tearL:7,tearR:8,pigment:9} as const;
export const JOINT=[[0,.654,0],[0,2.025,.17],[.993,1.287,.01],[-.993,1.287,.01],
  [.495,.625,0],[-.495,.625,0],[0,1.575,-.260],[.443,2.144,.341],[-.443,2.144,.341],[0,1.654,.249]] as const;
export const TALL=2.96;
export const JOINTS=JOINT.length+FACE;
const {PI,sin,cos}=Math;
const GILT:Ink=["#3b2d35","#93633d","#e5b471"];
const COLORFUL:Ink=["#4b2852","#ad764a","#f9ce7e"];
const TEAL="#408d90", CLARET="#8e4b65", OCHER="#a2764a", GOLD="#e5ad63", CLOTH="#cbb190";
const wire=(v:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(v.map(p=>new Vector3(...p))),n,r,s);

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,2.232,.333],eye:.179,apart:.426,long:.99,skin:"#b69b81",brow:"#4a373c",dark:"#2a222e",
  white:"#f8edda",mouth:{down:.389,wide:.235,out:.024,color:"#442c3d"},fine,
});

function rails(p:Piece[],fine:boolean,hero:boolean){
  p.push(...moulding([0,1.582,-.223],2.106,2.114,.231,fine,hero?COLORFUL:GILT,J.body));
  const shell=profile([[-.121,-.103],[-.192,.018],[-.142,.151],[-.064,.184],[0,.307],[.067,.184],
    [.142,.151],[.191,.017],[.118,-.106],[0,-.158]]);
  const gem=new IcosahedronGeometry(1,0);
  for(const side of [-1,1])for(const y of [.684,2.493]){
    const upper=y>1,x=.883*side,a=side*(upper?-.779:.779);
    p.push({shape:cast(shell,.045,fine,.025),at:[x,y,-.024],turn:[0,0,a],color:upper?OCHER:"#93785f",bone:J.body});
    p.push({shape:gem,at:[x+.028*side,y+(upper?.015:-.012),.053],size:[.104,.085,.057],
      turn:[0,0,a],color:hero?TEAL:GOLD,bone:J.body});
    p.push({shape:wire([[x-.278*side,y-(upper?.020:-.020),-.010],[x-.203*side,y+(upper?.097:-.098),.004],
      [x-.136*side,y+(upper?.053:-.054),.020],[x-.179*side,y+(upper?.013:-.024),.026]],
      .020,fine?15:8,4),color:GOLD,bone:J.body});
  }
  const crest=profile([[-.442,-.047],[-.336,.045],[-.228,.051],[-.172,.142],[-.074,.183],
    [0,.337],[.070,.194],[.171,.156],[.226,.064],[.340,.067],[.439,-.041],[.310,-.117],[-.300,-.111]]);
  p.push({shape:cast(crest,.127,fine,.025),at:[0,2.582,-.124],color:hero?CLARET:OCHER,bone:J.body});
  p.push({shape:gem,at:[0,2.732,.031],size:[.093,.142,.057],color:hero?TEAL:GOLD,bone:J.body});
  for(const s of [-1,1]){
    p.push({shape:wire([[s*.083,2.662,.032],[s*.193,2.689,.031],[s*.269,2.646,.038],[s*.354,2.643,.023]],
      .024,fine?15:9,4),color:GOLD,bone:J.body});
    p.push({shape:wire([[s*.946,.879,-.014],[s*.908,1.048,.005],[s*.952,1.246,.008]],
      .019,fine?11:7,4),color:"#caab82",bone:J.body});
    p.push({shape:wire([[s*.952,1.524,.004],[s*.900,1.669,.011],[s*.940,1.855,.005],[s*.912,2.152,.006]],
      .019,fine?15:8,4),color:"#caab82",bone:J.body});
  }
}

function canvas(p:Piece[],fine:boolean){
  const rag=profile([[-.755,.444],[-.431,.490],[-.075,.408],[.213,.451],[.490,.422],[.752,.444],[.756,.263],
    [.701,.196],[.733,.082],[.670,-.027],[.632,-.181],[.548,-.245],[.379,-.213],[.282,-.325],[.141,-.336],
    [.053,-.502],[-.092,-.470],[-.143,-.382],[-.291,-.417],[-.368,-.314],[-.525,-.276],[-.568,-.178],
    [-.683,-.153],[-.718,.013],[-.801,.076],[-.742,.242]]);
  p.push({shape:cast(rag,.075,fine,.022),at:[0,2.061,.194],color:CLOTH,bone:J.head});
  const socket=new TorusGeometry(.182,.021,4,fine?21:14);
  for(const side of [-1,1]){
    p.push({shape:socket,at:[side*.426,2.232,.321],size:[1,1.015,.665],
      color:"#786056",bone:J.head});
    p.push({shape:wire([[side*.168,1.625,.244],[side*.305,1.763,.267],[side*.478,1.830,.272],[side*.675,1.924,.280]],
      .019,fine?14:9,4),color:"#a78469",bone:J.head});
    for(let i=0;i<3;i++){
      const x=side*(.483+.048*i),y=1.969+.014*i;
      p.push({shape:wire([[x-.026,y-.041,.290],[x+.021,y+.029,.290]],.010,2,3),color:"#a7796d",bone:J.head});
    }
  }
  const chips:readonly [number,number,number,string][]=[[-.613,1.961,-.29,"#218a9b"],[.557,1.987,.38,"#d17d9b"],
    [-.381,1.774,.23,"#d9ac4f"],[.397,1.824,-.24,"#739957"]];
  const swipe=profile([[-.137,-.036],[-.063,-.046],[.106,-.022],[.151,.016],[.054,.036],[-.091,.024]]);
  for(const [x,y,a,c] of chips){
    p.push({shape:cast(swipe,.007,fine,.009),at:[x,y,.291],turn:[0,0,a],color:c,bone:J.pigment,glow:.08});
  }
}

function handsAndFeet(p:Piece[],fine:boolean,hero:boolean){
  const limb=new CapsuleGeometry(.083,.289,fine?3:2,fine?10:6);
  const ball=new SphereGeometry(1,fine?12:8,fine?7:5);
  const heel=profile([[-.228,-.074],[.229,-.074],[.249,.021],[.189,.122],[.036,.189],[-.123,.123],[-.222,.028]]);
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR;
    p.push({shape:limb,at:[s*1.109,1.085,.039],turn:[-.312,0,s*.423],color:"#795e53",bone:arm});
    p.push({shape:ball,at:[s*1.224,.948,.135],size:[.136,.123,.146],color:OCHER,bone:arm});
    p.push({shape:ball,at:[s*1.303,.825,.205],size:[.158,.131,.150],color:CLOTH,bone:arm});
    p.push({shape:ball,at:[s*1.194,.868,.247],size:[.073,.094,.080],turn:[0,0,s*-.358],color:CLOTH,bone:arm});
    p.push({shape:limb,at:[s*.494,.393,.020],turn:[.107,0,-s*.09],size:[1,1.18,1],color:"#675c59",bone:leg});
    p.push({shape:cast(heel,.352,fine,.027),at:[s*.534,.103,-.126],turn:[0,s*.126,0],color:hero?CLARET:"#856c5d",bone:leg});
    p.push({shape:wire([[s*.734,.099,.173],[s*.565,.168,.245],[s*.380,.112,.196]],.022,fine?13:7,4),
      color:GOLD,bone:leg});
  }
}

function tears(p:Piece[],fine:boolean){
  const drop=new LatheGeometry([[0,-.24],[.086,-.203],[.127,-.106],[.107,-.034],[.047,.093],[0,.194]]
    .map(([x,y])=>new Vector2(x,y)),fine?13:8);
  const pearl=new SphereGeometry(1,fine?10:7,fine?6:4);
  for(const s of [-1,1]){
    const bone=s>0?J.tearL:J.tearR,x=s*.443;
    p.push({shape:drop,at:[x,2.081,.350],turn:[.112,-.052,s*.161],color:"#47a9d1",bone,glow:.16});
    p.push({shape:pearl,at:[x-s*.040,2.089,.450],size:[.026,.064,.020],color:"#d5f4ef",bone,glow:.40});
  }
}

function cape(p:Piece[],fine:boolean){
  const cloth=profile([[-.459,.600],[-.496,.376],[-.415,.062],[-.476,-.569],[-.321,-.603],[-.169,-.576],
    [.091,-.632],[.240,-.591],[.535,-.615],[.488,-.211],[.381,.189],[.441,.591]]);
  p.push({shape:cast(cloth,.032,fine,.016),at:[-.065,1.426,-.441],turn:[.26,.012,-.042],color:"#85546e",bone:J.cape});
  const star=profile(Array.from({length:10},(_,i)=>{
    const a=i*PI/5,r=i%2?.122:.259;return [r*sin(a),r*cos(a)] as const;
  }));
  p.push({shape:cast(star,.018,fine,.010),at:[-.064,1.482,-.458],turn:[.24,PI,.039],color:GOLD,bone:J.cape,glow:.04});
  for(const s of [-1,1])p.push({shape:wire([[-.061+s*.449,1.969,-.278],[-.061+s*.413,1.474,-.441],
    [-.061+s*.498,.852,-.621]],.022,fine?15:9,4),color:"#dec189",bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[];
  rails(p,fine,hero);canvas(p,fine);handsAndFeet(p,fine,hero);
  if(hero)cape(p,fine);else tears(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** Open painted doorway; contact at y0, looking along +Z, 2 m by 2.1 m. */
export function door(fine:boolean):BufferGeometry{
  const p:Piece[]=moulding([0,1.05,-.116],1.966,2.066,.160,fine,["#503752","#bd6d83","#f9d198"]);
  const stroke=profile([[-.287,-.030],[-.187,.006],[-.252,.076],[.073,.042],[.225,.069],
    [.292,.004],[.173,-.041],[-.146,-.053]]);
  const swatches:readonly [number,number,number,string][]=[
    [-.913,1.486,1.51,TEAL],[.917,1.327,-1.45,"#826bb1"],[.859,.438,1.70,CLARET],[.186,2.001,-.02,TEAL],
    [-.177,1.994,.053,OCHER],[-.252,.103,.035,"#826bb1"]
  ];
  for(const [x,y,z,c] of swatches)p.push({shape:cast(stroke,.022,fine,.009),at:[x,y,.019],turn:[0,0,z],color:c,glow:.15});
  const g=piecesOf(p);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox!;
  const w=max.x-min.x,h=max.y-min.y;
  return g.translate(-(min.x+max.x)*.5,-min.y,0).scale(2/w,2.1/h,1);
}
