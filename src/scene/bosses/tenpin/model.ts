/** The league captain and her nine little pins, with polished enamel and satin piping. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point = readonly [number, number, number];
type Section = readonly [number, number];
export const J = { body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6 } as const;
export const JOINT = [[0,.16,0],[0,1.854,0],[.447,1.284,.029],[-.447,1.284,.029],[.247,.151,.105],[-.247,.151,.105],[0,1.40,-.461]] as const;
export const JOINTS = JOINT.length + FACE;
export const TALL = 2.83;
export const CHILD_TALL = 1.14;
export const BALL_RADIUS = .59;
const CREAM="#ffe5c7", LIGHT="#f8cca9", PEACH="#d9909a", PURPLE="#423359", NAVY="#27183e";
const LAVENDER="#7770ab", PINK="#ec578c", RED="#a93671", LIME="#d7e877", GOLD="#f1bc62", HAIR="#48243f";
const TAU=2*Math.PI;
const tube=(p:Point[],r:number,n:number,s:number)=>new TubeGeometry(new CatmullRomCurve3(p.map(q=>new Vector3(...q))),n,r,s);
const badge=(s:Shape,d:number,fine:boolean,bevel=.009)=>new ExtrudeGeometry(s,{
  depth:d,curveSegments:fine?8:4,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,
});

const MAMA:readonly Section[]=[
  [.067,.319],[.131,.397],[.309,.528],[.574,.608],[.858,.622],[1.120,.574],
  [1.375,.447],[1.610,.315],[1.826,.254],[1.962,.289],[2.107,.392],
  [2.296,.421],[2.468,.355],[2.610,.217],[2.654,.005],
];
const BABY:readonly Section[]=[
  [0,.119],[.063,.17],[.18,.224],[.321,.245],[.46,.230],[.578,.165],
  [.719,.104],[.810,.117],[.914,.163],[1.022,.167],[1.108,.104],[1.14,.002],
];

function radius(profile:readonly Section[],y:number):number{
  let i=0;
  while(i<profile.length-2&&y>profile[i+1][0])i++;
  const a=profile[i],b=profile[i+1],p=profile[Math.max(0,i-1)],q=profile[Math.min(profile.length-1,i+2)];
  const d=b[0]-a[0],t=Math.max(0,Math.min(1,(y-a[0])/d));
  const m0=d*(b[1]-p[1])/(b[0]-p[0]),m1=d*(q[1]-a[1])/(q[0]-a[0]);
  const z=t*t,c=z*t;
  return (2*c-3*z+1)*a[1]+(c-2*z+t)*m0+(-2*c+3*z)*b[1]+(c-z)*m1;
}

function enamel(profile:readonly Section[],low:number,high:number,n:number,fine:boolean,tiltIn=0,tiltOut=tiltIn):BufferGeometry {
  const p:number[]=[],normal:number[]=[],ix:number[]=[];
  const rows=Math.max(1,Math.ceil((high-low)*(fine?19:11)));
  for(let y=0;y<=rows;y++)for(let i=0;i<n;i++){
    const a=TAU*i/n, v=y/rows;
    const at=low+(high-low)*v+(tiltIn+(tiltOut-tiltIn)*v)*Math.cos(a);
    const r=radius(profile,at), slope=(radius(profile,at+.003)-radius(profile,at-.003))/.006, len=Math.hypot(1,slope);
    p.push(r*Math.sin(a),at,r*Math.cos(a));
    normal.push(Math.sin(a)/len,-slope/len,Math.cos(a)/len);
  }
  for(let y=0;y<rows;y++)for(let i=0;i<n;i++){
    const a=y*n+i,b=y*n+(i+1)%n;
    ix.push(a,b,b+n,a,b+n,a+n);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(p,3));
  g.setAttribute("normal",new Float32BufferAttribute(normal,3));
  g.setIndex(ix);
  return g;
}

function flaredStar(r1:number,r0:number,n:number):Shape{
  const s=new Shape();
  for(let i=0;i<n*2;i++){
    const a=i*Math.PI/n,r=i%2?r0:r1,x=Math.sin(a)*r,y=Math.cos(a)*r;
    if(!i)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return s;
}

export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[0,2.284,.401],eye:.133,apart:.167,long:1.10,skin:"#f4cdb4",
  white:"#fff5dd",brow:"#713854",dark:"#30233f",mouth:{down:.247,wide:.163,out:.006,color:"#993969"},fine,
});

function jacket(p:Piece[],fine:boolean) {
  const lapel=new Shape();
  lapel.moveTo(0,.08);lapel.lineTo(.202,.49);lapel.lineTo(.397,.51);lapel.lineTo(.254,.196);
  lapel.lineTo(.178,.215);lapel.lineTo(0,-.01);lapel.closePath();
  for(const s of [-1,1]){
    p.push({shape:badge(lapel,.029,fine),at:[s*.025,.947,.532],turn:[-.24,s>0?-.48:Math.PI+.48,s*.176],color:s>0?RED:LAVENDER,bone:J.body});
    p.push({shape:tube([[s*.056,.984,.611],[s*.152,1.101,.571],[s*.269,1.359,.430]],.021,fine?14:8,5),color:s>0?PINK:GOLD,bone:J.body});
  }
  for(const y of [.707,.827,.948]){
    p.push({shape:new SphereGeometry(1,8,5),at:[.031,y,.626],size:[.030,.030,.022],color:GOLD,bone:J.body});
  }
  const split=flaredStar(.153,.049,4);
  p.push({shape:badge(split,.012,fine),at:[-.283,1.091,.568],turn:[-.06,-.45,.18],color:LIME,bone:J.body,glow:.08});
  p.push({shape:badge(flaredStar(.079,.039,4),.010,fine),at:[-.337,1.210,.515],turn:[-.06,-.59,-.21],color:PINK,bone:J.body});
}

function salon(p:Piece[],orb:BufferGeometry,fine:boolean) {
  p.push({shape:orb,at:[-.022,2.607,-.043],size:[.272,.217,.292],color:HAIR,bone:J.head,turn:[0,0,.29]});
  p.push({shape:orb,at:[-.225,2.607,.052],size:[.290,.201,.318],color:"#693650",bone:J.head,turn:[0,-.21,-.66]});
  p.push({shape:orb,at:[-.287,2.544,.180],size:[.234,.124,.171],color:HAIR,bone:J.head,turn:[0,.14,.58]});
  p.push({shape:orb,at:[.177,2.586,.038],size:[.228,.182,.271],color:HAIR,bone:J.head,turn:[.08,.24,.19]});
  for(const shift of [0,.038,.077]){
    p.push({
      shape:tube([[-.401+shift,2.507,.170],[-.387+shift,2.647,.248],[-.244+shift,2.732,.205],[-.081+shift,2.743,.115],[.102+shift,2.674,.018]],
        .013,fine?15:9,4),
      color:shift===.038?PINK:PEACH,bone:J.head,
    });
  }
  const clip=flaredStar(.100,.041,4);
  p.push({shape:badge(clip,.021,fine),at:[-.336,2.604,.315],turn:[.15,-.28,-.27],color:GOLD,bone:J.head});
  for(const s of [-1,1]){
    p.push({shape:new TorusGeometry(.073,.015,5,fine?16:10),at:[s*.379,2.048,.188],turn:[0,s*.49,0],color:GOLD,bone:J.head});
    p.push({shape:orb,at:[s*.394,1.999,.201],size:[.037,.039,.034],color:PINK,bone:J.head});
    p.push({shape:orb,at:[s*.281,2.140,.335],size:[.069,.026,.019],turn:[0,s*.58,s*.14],color:PEACH,bone:J.head});
  }
}

function cape(p:Piece[],fine:boolean) {
  const s=new Shape();
  s.moveTo(-.38,.446);s.quadraticCurveTo(-.438,.014,-.557,-.456);
  s.quadraticCurveTo(-.273,-.493,-.11,-.533);s.quadraticCurveTo(.169,-.445,.534,-.496);
  s.quadraticCurveTo(.467,.122,.361,.444);s.closePath();
  p.push({shape:badge(s,.032,fine,.024),at:[0,1.003,-.652],turn:[.035,0,0],color:"#923f73",bone:J.cape});
  for(const side of [-1,1])p.push({shape:tube([[side*.376,1.433,-.642],[side*.44,1.031,-.672],[side*.537,.542,-.693]],.021,9,5),color:PINK,bone:J.cape});
  p.push({shape:badge(flaredStar(.228,.102,5),.018,fine),at:[0,1.012,-.688],turn:[.035,Math.PI,0],color:GOLD,bone:J.cape});
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const p:Piece[]=[{shape:new CircleGeometry(.319,fine?38:23),at:[0,.067,0],turn:[Math.PI/2,0,0],color:NAVY,bone:J.body}];
  const detail=new SphereGeometry(1,fine?12:8,fine?7:5);
  const cuff=new TorusGeometry(.135,.030,fine?7:5,fine?14:9);
  const glove=new CapsuleGeometry(.102,.28,2,fine?10:7);
  const steps:readonly (readonly [number,string])[]=[
    [.067,NAVY],[.147,LIME],[.197,CREAM],[.498,PURPLE],[.569,LAVENDER],[.604,NAVY],
    [1.432,RED],[1.487,PINK],[1.528,CREAM],[1.666,RED],[1.721,PINK],[1.765,GOLD],
    [1.791,CREAM],[1.856,CREAM],[2.654,CREAM],
  ];
  const n=fine?38:23;
  for(let i=0;i<steps.length-1;i++){
    const [y,color]=steps[i];
    p.push({shape:enamel(MAMA,y,steps[i+1][0],n,fine),color,bone:y>=1.855?J.head:J.body});
  }
  for(const s of [-1,1]){
    const arm=s>0?J.armL:J.armR,leg=s>0?J.legL:J.legR,open=s>0?1:-1;
    p.push({shape:glove,at:[s*.590,1.117,.046],turn:[-.24,0,s*.63],color:PURPLE,bone:arm});
    p.push({shape:glove,at:[s*.733,.966,.206],turn:[-.89,0,s*.39],color:LAVENDER,bone:arm});
    p.push({shape:cuff,at:[s*.794,.929,.363],turn:[-.29,s*.38,0],color:s>0?LIME:PINK,bone:arm});
    p.push({shape:detail,at:[s*.821,.883,.435],size:[.157,.128,.167],color:CREAM,bone:arm});
    p.push({shape:detail,at:[s*.730,.932,.488],size:[.083,.091,.095],color:LIGHT,bone:arm,turn:[0,0,open*.50]});
    p.push({shape:detail,at:[s*.244,.081,.205],size:[.213,.081,.301],color:NAVY,bone:leg,turn:[0,s*.13,0]});
    p.push({shape:detail,at:[s*.246,.147,.216],size:[.196,.101,.263],color:CREAM,bone:leg,turn:[0,s*.13,0]});
    p.push({shape:tube([[s*.139,.203,.305],[s*.234,.225,.337],[s*.335,.199,.344]],.017,7,5),color:PINK,bone:leg});
  }
  jacket(p,fine);
  salon(p,detail,fine);
  if(hero)cape(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

export const CHILD_STYLES=[
  ["#df6685","#ffbf80"],["#dd8852","#f6d964"],["#b6b740","#ebe381"],
  ["#79bab0","#31835e"],["#47abc4","#97e1c2"],["#6573ba","#b2c3f1"],
  ["#a180c9","#e2b9e9"],["#df75b2","#f4b8d9"],["#b84b6d","#f2c066"],
] as const;

/** Index 0 to 8 picks a color pair and one of three team stripe patterns. */
export function child(fine:boolean,index=0):BufferGeometry{
  const id=(Math.floor(index)%CHILD_STYLES.length+CHILD_STYLES.length)%CHILD_STYLES.length;
  const [main,trim]=CHILD_STYLES[id], stripe=id%3;
  const n=fine?17:12;
  const p:Piece[]=[{shape:new CircleGeometry(.119,n),turn:[Math.PI/2,0,0],color:main}];
  const bands:readonly (readonly [number,string])[]=stripe===0?
    [[0,main],[.075,CREAM],[.30,main],[.377,CREAM],[.616,trim],[.674,main],[.757,CREAM],[1.063,main],[1.14,CREAM]]:
    stripe===1?
      [[0,main],[.087,CREAM],[.338,trim],[.411,main],[.497,CREAM],[.664,main],[.758,CREAM],[1.063,main],[1.14,CREAM]]:
      [[0,main],[.091,CREAM],[.298,trim],[.327,main],[.396,trim],[.425,CREAM],[.661,main],[.753,CREAM],[1.063,main],[1.14,CREAM]];
  for(let i=0;i<bands.length-1;i++){
    const [y,color]=bands[i];
    const next=bands[i+1][0];
    const lean=(val:number)=>stripe===2&&val>=.285&&val<.445?.043:0;
    p.push({shape:enamel(BABY,y,next,n,fine,lean(y),lean(next)),color});
  }
  const eye=new SphereGeometry(1,fine?8:6,fine?6:4);
  for(const s of [-1,1]){
    p.push({shape:eye,at:[s*.053,.977,.153],size:[.029,.041,.019],color:NAVY});
    p.push({shape:eye,at:[s*.052-.007,.989,.169],size:[.009,.009,.005],color:"#fff7e5"});
  }
  p.push({shape:tube([[-.032,.900,.161],[0,.892,.179],[.033,.904,.161]],.008,5,4),color:"#9e4a69"});
  return piecesOf(p);
}

const threeHoles = [
  { left:-.50,right:0,bottom:0,top:.50,radius:.133 },
  { left:0,right:.50,bottom:0,top:.50,radius:.133 },
  { left:-.25,right:.25,bottom:-.50,top:0,radius:.155 },
] as const;
const BALL_INK=new Color("#241a4d"), BALL_VIOLET=new Color("#7562c2"), BALL_PINK=new Color("#e05d9f");
const BALL_TEAL=new Color("#55b4bc"), SOCKET=new Color("#0c0b22"), LIP=new Color("#625691");

/** A cube sphere with three recessed, beveled sockets cut into the front cap. */
export function ball(fine:boolean):BufferGeometry {
  const pos:number[]=[], normals:number[]=[], colors:number[]=[], ix:number[]=[];
  const hue=new Color(), scratch=new Vector3(), inward=new Vector3();
  const grain=(x:number,y:number,z:number)=>Math.sin(x*12.8+y*9.7+z*3.9+1.1*Math.sin(z*12.));
  function vert(x:number,y:number,z:number,depth=0,socket=0,cx=x,cy=y){
    scratch.set(x,y,z).normalize();
    const {x:u,y:v,z:w}=scratch,k=grain(u,v,w);
    const ribbon=.5+.5*Math.sin(9.1*u+7.0*w+v*4.9+1.95*Math.sin(v*3.2+2.5*w));
    hue.copy(BALL_INK).lerp(BALL_VIOLET,.40+ribbon*.44).lerp(BALL_PINK,Math.max(0,k)**8*.68);
    hue.lerp(BALL_TEAL,Math.max(0,-k)**16*.44);
    if(socket)hue.lerp(socket<.6?LIP:SOCKET,socket);
    const r=BALL_RADIUS-depth, i=pos.length/3;
    pos.push(u*r,v*r,w*r);
    if(socket>.52){
      inward.set(cx-x,cy-y,0);
      if(inward.lengthSq()<.001)inward.set(.27,-.74,.02);
      else inward.addScaledVector(scratch,-inward.dot(scratch));
      inward.normalize().addScaledVector(scratch,.13).normalize();
      normals.push(inward.x,inward.y,inward.z);
    }else normals.push(u,v,w);
    colors.push(hue.r,hue.g,hue.b);
    return i;
  }
  const sides=[
    (x:number,y:number)=>vert(x,y,1),
    (x:number,y:number)=>vert(-x,y,-1),
    (x:number,y:number)=>vert(1,y,-x),
    (x:number,y:number)=>vert(-1,y,x),
    (x:number,y:number)=>vert(x,1,-y),
    (x:number,y:number)=>vert(x,-1,y),
  ];
  const n=fine?16:8;
  for(let side=0;side<sides.length;side++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const x0=-1+2*x/n,x1=-1+2*(x+1)/n,y0=-1+2*y/n,y1=-1+2*(y+1)/n;
    if(side===0&&threeHoles.some(h=>x0>=h.left&&x1<=h.right&&y0>=h.bottom&&y1<=h.top))continue;
    const fn=sides[side],a=fn(x0,y0),b=fn(x1,y0),c=fn(x0,y1),d=fn(x1,y1);
    ix.push(a,b,d,a,d,c);
  }
  for(const h of threeHoles){
    const cx=(h.left+h.right)/2,cy=(h.bottom+h.top)/2,parts=4;
    const edges=Array.from({length:parts*4},(_,i)=>{
      const j=i%parts/parts;
      switch(Math.floor(i/parts)){
        case 0:return [h.left+.5*j,h.bottom];
        case 1:return [h.right,h.bottom+.5*j];
        case 2:return [h.right-.5*j,h.top];
        default:return [h.left,h.top-.5*j];
      }
    });
    const start=pos.length/3,cols=edges.length;
    const rings=[[1,0,0],[.55,0,.27],[.13,.022,.60],[.005,.111,1],[0,.132,1]] as const;
    for(const [mix,depth,dark] of rings)for(const [i,[x,y]] of edges.entries()){
      const a=-3*Math.PI/4+i/cols*TAU,r=h.radius*(depth>0?.91:1);
      const index=vert(cx+(x-cx)*mix+Math.cos(a)*r*(1-mix),cy+(y-cy)*mix+Math.sin(a)*r*(1-mix),1,depth,dark,cx,cy);
      // Low uses eight vertices along the opening's shared outer edge.
      // Fit the extra rim vertices to those chords so the inset cannot pull the cap apart.
      if(!fine&&mix===1&&i%2){
        const [lx,ly]=edges[i-1],[rx,ry]=edges[(i+1)%cols];
        const l=Math.hypot(lx,ly,1),rr=Math.hypot(rx,ry,1),p=index*3,half=BALL_RADIUS*.5;
        pos[p]=half*(lx/l+rx/rr);pos[p+1]=half*(ly/l+ry/rr);pos[p+2]=half*(1/l+1/rr);
      }
    }
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<cols;i++){
      const a=start+row*cols+i,b=start+row*cols+(i+1)%cols;
      ix.push(a,b,b+cols,a,b+cols,a+cols);
    }
    const bottom=vert(cx,cy,1,.147,1,cx,cy),off=start+(rings.length-1)*cols;
    for(let i=0;i<cols;i++)ix.push(off+i,off+(i+1)%cols,bottom);
  }
  const g=new BufferGeometry();
  g.setAttribute("position",new Float32BufferAttribute(pos,3));
  g.setAttribute("normal",new Float32BufferAttribute(normals,3));
  g.setAttribute("color",new Float32BufferAttribute(colors,3));
  g.setAttribute("aPiece",new Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
  g.setIndex(ix);
  return g;
}
