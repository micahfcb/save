/** Enamel claw with cushioned jaws and a socket on the center of its crown. */
import { BoxGeometry,Curve,TubeGeometry,Vector3,CylinderGeometry,ExtrudeGeometry,Shape,SphereGeometry,TorusGeometry,type BufferGeometry } from "three";
import { createFace,FACE } from "../../bricks/face.ts";
import { jointed,matte,piecesOf,type Piece } from "../../bricks/pieces.ts";

export const TALL=2.65;
export const CABLE=[0,2.56,0] as const;
export const PAD=[.605,.162,.056] as const;
export const J={body:0,head:1,armL:2,armR:3,tipL:4,tipR:5,cape:6} as const;
export const JOINT=[
  [0,1.73,0],[0,1.82,0],[.646,1.47,.048],[-.646,1.47,.048],
  [.914,.56,.052],[-.914,.56,.052],[0,1.42,-.36],
] as const;
export const JOINTS=JOINT.length+FACE;
export const ENAMEL={
  main:"#047fa2",light:"#26e3da",navy:"#213667",dark:"#21294e",
  cream:"#fff4cc",orange:"#ffc05a",pink:"#ff6092",cape:"#ef245b",mask:"#523b88",
} as const;
const {main,light,navy,dark,cream,orange,pink}=ENAMEL;
const oval=(fine:boolean)=>new SphereGeometry(1,fine?14:9,fine?10:6);
const tube=(fine:boolean)=>new CylinderGeometry(1,1,1,fine?16:9);
const ring=(fine:boolean)=>new TorusGeometry(1,.105,fine?9:6,fine?26:15);

export function face(fine=true){
  const f=createFace({
    first:JOINT.length,at:[0,1.942,.648],eye:.188,apart:.251,long:1.01,
    skin:"#142854",white:"#ddfff4",brow:"#ffba36",dark:"#190f39",
    mouth:{down:.238,wide:.166,out:.011,color:"#ff6986"},fine,
  });
  // The mouth opens onto a shaded cavity, teeth and a bright tongue.
  // These use the mouth joint, so the jaw and the smile never drift apart.
  const lips=JOINT.length+8;
  for(const piece of f.pieces)if(piece.bone===lips)piece.color="#2e1232";
  const bead=new SphereGeometry(1,fine?12:7,fine?8:5);
  f.pieces.push({shape:bead,bone:lips,at:[0,-.078,.029],size:[.113,.060,.018],color:"#ff4771",glow:.09});
  for(const side of [-1,1])f.pieces.push({
    shape:bead,bone:lips,at:[side*.047,.104,.023],size:[.052,.043,.017],color:cream,
  });
  return f;
}

// The lit faceplate uses its own reflection. Ordinary pieces stay below .8.
const GLASS=.91;
export function clawMaterial(){
  const rig=jointed(JOINTS,{rim:.46,gloss:.42,tight:33});
  const turned={value:0},hooks=rig.material.onBeforeCompile;
  rig.material.onBeforeCompile=function(s,renderer){
    hooks.call(this,s,renderer);
    s.uniforms.uTurned=turned;
    s.vertexShader=s.vertexShader.replace("void main() {","uniform float uTurned; varying vec3 vCase;\nvoid main() { vCase=position;")
      .replace("#include <color_vertex>","#include <color_vertex>\nvColor.rgb=mix(vColor.rgb,vColor.brg*vec3(1.15,.62,1.22),uTurned*.57);");
    s.fragmentShader=s.fragmentShader.replace("void main() {","varying vec3 vCase; uniform float uTurned;\nvoid main() {")
      .replace("float spec = pow",`
        if (vGlow > .8) {
          vec2 p=vec2(vCase.x,vCase.y-1.93);
          float border=max(abs(p.x)*1.54,abs(p.y)*2.81);
          vec3 ink=mix(vec3(.007,.014,.053),vec3(.006,.126,.192),smoothstep(-.28,.35,p.y));
          ink=mix(ink,ink.brg,uTurned*.82);
          float glint=abs(p.x-.39*p.y+.23*view.x+.5);
          vec3 gleam=skyMirror(reflect(-view,wN),.39);
          outgoingLight=ink+gleam*.056+vec3(.06,.12,.15)*(1.-smoothstep(.015,.058,glint));
          outgoingLight+=vec3(.005,.093,.127)*smoothstep(.78,1.,border);
          shine=.065;
        } else if (vGlow>.47) {
          // A slow chase of marquee bulbs, with a steady base underneath.
          float phase=round(vCase.x/.178)*1.23-uTime*4.;
          outgoingLight*=.74+.33*cos(phase);
        }
        float spec = pow`);
  };
  rig.material.customProgramCacheKey=()=>"Grabby arcade display";
  return {...rig,turned};
}

/** Press a slab with cut corners and a rolled enamel lip. */
function casing(width:number,height:number,depth:number,corner:number,edge:number,fine:boolean) {
  const x=width/2-edge,y=height/2-edge,k=Math.min(corner,x*.84,y*.84),s=new Shape();
  s.moveTo(-x+k,y);s.lineTo(x-k,y);s.lineTo(x,y-k);s.lineTo(x,-y+k);
  s.lineTo(x-k,-y);s.lineTo(-x+k,-y);s.lineTo(-x,-y+k);s.lineTo(-x,y-k);s.closePath();
  return press(s,depth,edge,fine);
}
function press(s:Shape,depth:number,edge:number,fine:boolean) {
  return new ExtrudeGeometry(s,{depth:depth-2*edge,bevelEnabled:true,bevelSize:edge,bevelThickness:edge,
    bevelSegments:fine?2:1,curveSegments:fine?5:3}).translate(0,0,-depth/2+edge);
}

/** Two rigid jaws with replaceable rubber tips. Positions are in the rest pose
 * so a wrist turn follows the original joint and keeps the toy between the pads. */
function talon(side:number,fine:boolean) {
  const s=new Shape();
  s.moveTo(side*.751,.589);
  s.lineTo(side*.839,.66);s.lineTo(side*.979,.648);s.lineTo(side*1.026,.554);
  s.lineTo(side*1.015,.275);s.lineTo(side*.911,.168);s.lineTo(side*.628,.061);
  s.lineTo(side*.551,.084);s.lineTo(side*.515,.162);s.lineTo(side*.602,.221);
  s.lineTo(side*.72,.358);s.lineTo(side*.756,.49);s.closePath();
  return press(s,.36,.033,fine);
}

/** Wound around a polished piston, from its first collar to its last. */
class Spring extends Curve<Vector3> {
  getPoint(t:number,point=new Vector3()){
    const a=t*8*Math.PI;
    return point.set(.080*Math.cos(a),.47*(t-.5),.080*Math.sin(a));
  }
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const lens=new SphereGeometry(1,fine?12:8,fine?8:5),barrel=tube(fine),p:Piece[]=[];
  const cube=new BoxGeometry(),spring=new TubeGeometry(new Spring(),fine?52:32,.026,fine?6:4);
  const brass="#ffad27",lemon="#ffef9e",red="#ff385b",steel="#cadff6",rubber="#271d42";
  const slab=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
      corner=.055,edge=.022,angle=0,glow=0)=>
    p.push({bone,shape:casing(w,h,d,corner,edge,fine),at:[x,y,z],turn:[0,0,angle],color,glow});
  const bar=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0,glow=0)=>
    p.push({bone,shape:cube,at:[x,y,z],size:[w,h,d],turn:[0,0,angle],color,glow});
  const button=(bone:number,x:number,y:number,z:number,r:number,color:string,glow=0)=>
    p.push({shape:lens,bone,at:[x,y,z],size:[r,r,.64*r],color,glow});
  const wheel=(bone:number,x:number,y:number,z:number,r:number,h:number,color:string,glow=0)=>
    p.push({shape:barrel,bone,at:[x,y,z],size:[r,h,r],turn:[Math.PI/2,0,0],color,glow});
  const collar=(y:number,r:number,h:number,color:string)=>
    p.push({shape:barrel,bone:J.body,at:[0,y,0],size:[r,h,r],color});

  // Fixed trolley. The jack stays under the cable as the display swivels.
  slab(J.body,0,1.51,0,1.48,.30,.76,navy,.068,.043);
  slab(J.body,0,1.391,0,1.04,.135,.64,rubber,.035,.025);
  collar(2.365,.315,.153,navy);collar(2.443,.26,.078,brass);
  collar(2.5,.171,.097,steel);collar(CABLE[1]-.021,.132,.042,rubber);

  // Arcade cabinet, brass bezel and deep smoked glass.
  slab(J.head,0,1.937,-.016,1.61,.913,1.048,main,.135,.063);
  slab(J.head,0,1.934,.473,1.51,.863,.208,navy,.109,.034);
  slab(J.head,0,1.936,.552,1.411,.795,.122,light,.092,.021,0,.09);
  slab(J.head,0,1.935,.586,1.329,.732,.111,dark,.084,.024,0,GLASS);
  slab(J.head,0,1.955,-.516,1.245,.649,.12,navy,.09,.025);
  for(let i=-1;i<=1;i++)slab(J.head,0,1.967+.123*i,-.577,.912,.071,.043,dark,.02,.011);

  // Broad marquee with a row of warm bulbs. The centre jewel is the
  // same shape as the bright studs on each pincer.
  slab(J.head,0,2.315,.014,1.782,.233,1.205,red,.082,.037);
  slab(J.head,0,2.418,.022,1.573,.091,1.075,orange,.039,.018);
  slab(J.head,0,2.234,.106,1.618,.083,1.063,cream,.027,.016);
  for(let i=-4;i<=4;i++){
    const x=i*.178;
    wheel(J.head,x,2.332,.61,.059,.032,brass);
    button(J.head,x,2.332,.635,.042,i%2===0?lemon:cream,.49);
  }

  for(const side of [-1,1]){
    const arm=side>0?J.armL:J.armR,tip=side>0?J.tipL:J.tipR;
    // Cheeks and illuminated edge strips. The side vents are also visible
    // from behind when the player controls the claw.
    for(const i of [0,1]){
      bar(J.head,side*(.462+i*.065),1.817,.65,.034,.085,.022,pink,-.31,.18);
      bar(J.head,side*.805,1.881+i*.126,-.04,.028,.057,.49,navy);
    }
    slab(J.head,side*.767,1.946,.404,.098,.436,.224,orange,.029,.018);
    wheel(J.head,side*.768,2.076,.52,.031,.029,cream,.21);
    bar(J.head,side*.681,1.936,-.48,.078,.445,.201,light);

    // The upper link runs from the shoulder to a floating elbow. A
    // steel piston and its exposed amber spring sit outside the link.
    const sx=side*JOINT[arm][0],sy=JOINT[arm][1],tx=side*JOINT[tip][0],ty=JOINT[tip][1];
    const link=(x:number,y:number,X:number,Y:number,width:number,z:number,color:string)=>{
      const angle=side*Math.atan2(X-x,y-Y);
      slab(arm,side*(x+X)/2,(y+Y)/2,z,width,Math.hypot(X-x,Y-y)+.055,.285,color,.039,.025,angle);
    };
    link(sx,sy,.986,1.135,.306,.025,main);
    slab(arm,.836*side,1.285,.176,.161,.305,.098,light,.031,.017,side*.77);
    bar(arm,.827*side,1.299,.232,.16,.044,.013,cream,side*.77);
    link(.986,1.135,tx,ty,.254,.025,navy);
    link(.962,1.146,tx,ty,.164,.121,light);
    const spoolX=1.163*side;
    bar(arm,side*1.05,1.181,.028,.36,.115,.196,main);
    bar(arm,side*1.05,.647,.028,.368,.113,.196,main);
    p.push({bone:arm,shape:barrel,at:[spoolX,.913,.025],size:[.051,.545,.051],color:steel});
    p.push({bone:arm,shape:spring,at:[spoolX,.912,.025],color:orange});
    for(const y of [.666,1.16])p.push({bone:arm,shape:barrel,at:[spoolX,y,.025],size:[.116,.097,.116],color:red});
    wheel(arm,.965*side,1.145,.224,.119,.129,navy);
    wheel(arm,.965*side,1.145,.287,.077,.054,brass);
    for(const y of [.82,.898,.976])bar(arm,.948*side,y,.264,.135,.033,.027,main,-side*.089);
    // The broad jaw bends under its prize. Leave a stripe of rubber
    // at the contact, directly centred on the pad used by the rig.
    p.push({bone:tip,shape:talon(side,fine),at:[0,0,PAD[2]],color:main});
    slab(tip,.837*side,.326,.232,.157,.274,.054,light,.034,.017,-side*.734);
    slab(tip,PAD[0]*side,PAD[1],PAD[2],.31,.18,.482,rubber,.041,.024,side*.472);
    slab(tip,.612*side,.154,.293,.201,.068,.035,orange,.017,.009,side*.472);
    for(const [b,x,y,r] of [[arm,sx,sy,.204],[tip,tx,ty,.177]]){
      wheel(b,x*side,y,.08,r,.455,navy);
      wheel(b,x*side,y,.307,r*.835,.075,brass);
      wheel(b,x*side,y,.351,r*.597,.05,cream,.044);
      wheel(b,x*side,y,.376,r*.40,.031,red);
      bar(b,x*side,y,.398,r*.497,.022,.014,rubber,side*.731);
    }
  }
  p.push(...face(fine).pieces);
  if(hero){
    // Pleated cape with a gold arcade token and an embroidered heart.
    const s=new Shape();
    s.moveTo(-.39,1.47);s.lineTo(.39,1.47);s.lineTo(.746,.438);
    s.quadraticCurveTo(.395,.577,.21,.373);s.lineTo(0,.232);s.lineTo(-.21,.373);
    s.quadraticCurveTo(-.395,.577,-.746,.438);s.closePath();
    p.push({bone:J.cape,shape:press(s,.063,.019,fine),at:[0,0,-.505],color:ENAMEL.cape});
    slab(J.cape,0,1.407,-.407,.879,.145,.279,red,.037,.021);
    wheel(J.cape,0,.87,-.552,.288,.082,orange);wheel(J.cape,0,.87,-.595,.229,.037,cream);
    for(const side of [-1,1])slab(J.cape,side*.061,.87,-.622,.159,.242,.034,red,.042,.013,-side*.75);
  }
  return piecesOf(p);
}

export function drawMask(fine:boolean){
  const r=ring(fine),s=oval(fine),p:Piece[]=[];
  for(const side of [-1,1])p.push(
    {shape:r,bone:J.head,at:[.244*side,1.976,.702],size:[.239,.249,.15],color:ENAMEL.mask},
    {shape:s,bone:J.head,at:[.457*side,1.953,.672],size:[.115,.073,.054],color:ENAMEL.mask},
  );
  p.push({shape:s,bone:J.head,at:[0,1.974,.73],size:[.09,.048,.032],color:ENAMEL.mask});
  return piecesOf(p);
}

export const TOY_GRIP={light:.75,heavy:1.02} as const;
const PLUSH=[
  {base:"#c96236",shade:"#8e322c",pad:"#ffca8f",thread:"#8f413f"},
  {base:"#b1dd70",shade:"#749d4b",pad:"#ebecaa",thread:"#596a4e"},
  {base:"#f691a2",shade:"#c95f7f",pad:"#ffcfcc",thread:"#944a6e"},
  {base:"#8cc8f0",shade:"#5b8fd2",pad:"#bcf1f1",thread:"#515b8b"},
] as const;
export const toyMaterial=()=>matte({rim:.64,gloss:.09,tight:7});
/** The heavy bear sits low, with two big flat feet and a blue prize bow.
 * The small toys have a narrow belly and their own ear silhouettes. */
export function drawToy(fine:boolean,heavy=false,variant=0):BufferGeometry{
  const kind=Math.abs(Math.trunc(variant))%3;
  const swatch=PLUSH[heavy?0:1+kind],body=oval(fine),stitch=new BoxGeometry(),p:Piece[]=[];
  const detail=new SphereGeometry(1,fine?9:6,fine?7:4);
  const k=heavy?1:.648,faceY=1.115;
  const orb=(x:number,y:number,z:number,a:number,b:number,c:number,color:string,tilt=0)=>
    p.push({shape:a<.16?detail:body,at:[x*k,y*k,z*k],size:[a*k,b*k,c*k],color,turn:[0,0,tilt]});
  const stripe=(x:number,y:number,z:number,a:number,b:number,c:number,color:string,tilt=0)=>
    p.push({shape:stitch,at:[x*k,y*k,z*k],size:[a*k,b*k,c*k],color,turn:[0,0,tilt]});
  if(heavy){
    orb(0,.58,-.099,1.013,.58,.686,swatch.base);
    orb(0,.548,.352,.68,.486,.301,swatch.pad);
    orb(0,.272,-.585,.316,.264,.262,swatch.shade);
    orb(0,faceY,.039,.841,.641,.546,swatch.base);
  }else{
    orb(0,.557,-.044,.605,.557,.431,swatch.base);
    orb(0,.549,.272,.473,.409,.183,swatch.pad);
    orb(0,faceY,.047,.772,.544,.484,swatch.base);
  }
  const front=heavy?.064:0;
  orb(0,faceY-.116,.431+front,.316,.208,.197,swatch.pad);
  orb(0,faceY-.039,.607+front,.121,.083,.058,swatch.thread);
  stripe(0,faceY-.155,.629+front,.025,.135,.018,swatch.thread);
  for(const side of [-1,1]){
    stripe(.067*side,faceY-.204,.612+front,.124,.023,.019,swatch.thread,side*.28);
    const bunny=!heavy&&kind===1;
    if(heavy){
      orb(.624*side,1.52,.02,.309,.312,.236,swatch.shade);
      orb(.624*side,1.531,.162,.201,.19,.107,swatch.pad);
      orb(.886*side,.572,.012,.307,.397,.324,swatch.base,-side*.31);
      orb(.978*side,.489,.231,.165,.181,.101,swatch.pad,-side*.31);
      orb(.651*side,.299,.391,.466,.296,.36,swatch.shade,-side*.035);
      orb(.65*side,.271,.66,.343,.217,.22,swatch.pad,-side*.053);
      orb(.65*side,.222,.87,.129,.079,.021,"#cc6a4a");
      for(const dx of [-1,0,1])orb(.644*side+.116*dx,.359-.018*dx*dx,.864-.008*dx*dx,.041,.049,.019,"#cc6a4a");
      // A short seam around the outer curve of each foot.
      for(let i=0;i<6;i++){
        const a=i*.31-.775;
        stripe((.652+Math.cos(a)*.327)*side,.262+Math.sin(a)*.203,.743,.019,.041,.024,swatch.thread,a*side);
      }
    }else{
      const ear=kind===2?.348:.241;
      orb(.568*side,1.473,.013,ear,bunny?.479:kind===2?.17:.245,.169,swatch.shade,side*-.27);
      orb(.574*side,bunny?1.521:1.497,.112,ear*.64,bunny?.324:kind===2?.106:.142,.084,swatch.pad,side*-.27);
      orb(.645*side,.717,.013,.213,.354,.213,swatch.base,side*-.37);
      orb(.429*side,.204,.265,.277,.204,.322,swatch.shade);
      orb(.437*side,.207,.51,.172,.136,.091,swatch.pad);
    }
    orb(.284*side,faceY+.037,.495+front,.079,.093,.061,dark);
    orb(.274*side,faceY+.062,.545+front,.025,.027,.017,cream);
    orb(.469*side,faceY-.082,.436+front,.098,.047,.032,"#ef8a85");
  }
  if(heavy){
    // Folded blue bow with a pale button knot. Only the big bear wears this.
    for(const s of [-1,1]){
      orb(.251*s,.677,.68,.253,.16,.09,"#086dcc",s*.21);
      orb(.248*s,.702,.725,.245,.135,.087,"#53caff",s*.21);
      stripe(.144*s,.537,.693,.155,.309,.049,"#0f9cf9",s*.58);
    }
    orb(0,.685,.797,.135,.144,.084,cream);
  }else{
    orb(-.16,.719,.555,.198,.088,.064,orange,-.376);
    orb(.16,.719,.555,.198,.088,.064,orange,.376);
    orb(0,.717,.607,.089,.087,.055,cream);
  }
  return piecesOf(p);
}
