/** Pat is a draped quilt, with a padded hem, cut cloth patches, and buttons for eyes. */
import { BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Matrix4, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { blink } from "../../bricks/motion.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point = readonly [number,number,number];
export const J = { body:0, head:1, armL:2, armR:3, legL:4, legR:5, cape:6 } as const;
export const JOINT = [[0,.23,0],[0,1.65,.26],[1.00,1.35,.035],[-1.00,1.35,.035],[.62,.45,.07],[-.62,.45,.07],[0,1.56,-.57]] as const;
export const TALL = 2.55;
export const JOINTS = JOINT.length + 8;
export const SWATCHES = [
  { name:"heart", color:"#d35672", ink:"#ffe6c6" },
  { name:"star", color:"#227c76", ink:"#bde5c5" },
  { name:"diamond", color:"#4b68b1", ink:"#e0e9ff" },
  { name:"flower", color:"#deae40", ink:"#603b50" },
] as const;

const PLUM = "#493a58", INK = "#63506e", BINDING = "#c58b93", THREAD = "#f6d6ad", IVORY = "#f7e6c8";
const ROSE = "#d89ba7", LILAC = "#a39bc7", JADE = "#94b6aa", FLANNEL = "#7d94ad", YARN = "#e4b47e";
const CLOTH = [IVORY,"#efcca9",ROSE,LILAC,JADE,FLANNEL,YARN,"#d3bfd5"] as const;
const TAU = Math.PI * 2;
const lerp = (a: number,b: number,t: number) => a + (b-a)*t;
const clamp = (t: number) => Math.max(0,Math.min(1,t));
const tube = (points: Point[], r: number, n: number, sides: number) =>
  new TubeGeometry(new CatmullRomCurve3(points.map(q=>new Vector3(...q))),n,r,sides);
const puffy = (shape: Shape, depth: number, fine: boolean, bevel: number) => new ExtrudeGeometry(shape, {
  depth, bevelEnabled:true, bevelSize:bevel, bevelThickness:bevel, bevelSegments:fine?2:1, curveSegments:fine?8:5,
});

function sheet(cols: number,rows: number, at: (u:number,v:number)=>Point, back = false): BufferGeometry {
  const p:number[] = [], ix:number[] = [];
  for (let y=0;y<=rows;y++) for(let x=0;x<=cols;x++) p.push(...at(x/cols,y/rows));
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    const a=y*(cols+1)+x,b=a+cols+1;
    ix.push(a,a+1,b+1,a,b+1,b);
  }
  const mesh = new BufferGeometry();
  mesh.setAttribute("position",new Float32BufferAttribute(p,3));
  mesh.setIndex(ix); mesh.computeVertexNormals();
  if (back) {
    for(let i=ix.length-1;i>=0;i--) ix.push(ix[i]);
    mesh.setIndex(ix);
  }
  return mesh;
}

function appliqué(index: number, scale: number, fine: boolean): Shape {
  const s=new Shape(), ring=(x:number,y:number)=>s.lineTo(x*scale,y*scale);
  if (index===0) {
    s.moveTo(0,-.67*scale);
    s.bezierCurveTo(-.24*scale,-.49*scale,-.69*scale,-.16*scale,-.67*scale,.27*scale);
    s.bezierCurveTo(-.64*scale,.65*scale,-.22*scale,.75*scale,0,.406*scale);
    s.bezierCurveTo(.25*scale,.75*scale,.63*scale,.652*scale,.671*scale,.27*scale);
    s.bezierCurveTo(.696*scale,-.10*scale,.28*scale,-.47*scale,0,-.67*scale);
  } else if (index===2) {
    s.moveTo(0,.69*scale); ring(.493,0); ring(0,-.69); ring(-.493,0);
  } else {
    const vertices=index===1?10:(fine?35:25);
    for(let i=0;i<vertices;i++){
      const a=TAU*i/vertices;
      const r=index===1?(i%2?.335:.682):.541+.131*Math.cos(a*5);
      const x=Math.sin(a)*r,y=Math.cos(a)*r;
      if(!i)s.moveTo(x*scale,y*scale); else ring(x,y);
    }
  }
  s.closePath();
  return s;
}

/** Horizontal cloth cutout with an embossed pattern and curved saddle stitch. */
export function swatch(fine: boolean,index: number): BufferGeometry {
  const id=((Math.floor(index)%SWATCHES.length)+SWATCHES.length)%SWATCHES.length;
  const {color,ink}=SWATCHES[id], outline=appliqué(id,1,fine), points=outline.getPoints(fine?8:4);
  const p:Piece[] = [{shape:puffy(outline,.054,fine,.031),at:[0,.082,0],turn:[Math.PI/2,0,0],color}];
  const orb=new SphereGeometry(1,fine?9:6,fine?6:4);
  const n=fine?19:12;
  for(let i=0;i<n;i++){
    const a=Math.floor(points.length*i/n), q=points[a], r=points[(a+1)%points.length];
    p.push({shape:tube([[q.x*.885,.118,q.y*.885],[lerp(q.x,r.x,.57)*.89,.120,lerp(q.y,r.y,.57)*.89]],.011,2,3),color:ink});
  }
  p.push({shape:puffy(appliqué(id,.48,fine),.012,fine,.012),at:[0,.113,0],turn:[Math.PI/2,0,0],color:ink});
  for(const [x,z] of [[-.273,-.015],[.273,-.015],[0,.383]]) {
    p.push({shape:orb,at:[x,.111,z],size:[.026,.009,.026],color:ink});
  }
  const g=piecesOf(p);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox!;
  const span = Math.min(1, 1.44 / Math.max(max.x-min.x,max.z-min.z));
  g.translate(-(min.x+max.x)/2,-min.y,-(min.z+max.z)/2);
  g.scale(span,.113/(max.y-min.y),span);
  return g;
}

const PROFILE=[
  [0,1.37,.57],[.12,1.40,.62],[.30,1.25,.69],[.52,1.035,.66],
  [.64,.857,.625],[.74,.770,.664],[.83,.668,.598],[.92,.498,.485],[1,.017,.030],
] as const;

function drape(a: number,v: number,padding=0): Point {
  let i=0;
  while(i<PROFILE.length-2&&v>PROFILE[i+1][0])i++;
  const lo=PROFILE[i],hi=PROFILE[i+1],t=clamp((v-lo[0])/(hi[0]-lo[0]));
  const sx=Math.sin(a),sz=Math.cos(a);
  const fold=.069*Math.cos(a*7+v*3.1)+.047*Math.sin(a*4-.8);
  const hem=.104*Math.cos(a*5+.54)+.086*Math.sin(a*3-1.32);
  const x=(lerp(lo[1],hi[1],t)+padding)*sx+(.056+.055*v)*Math.sin(2.9*v-.59);
  const y=.197+2.349*v+hem*(1-v)**4;
  const z=(lerp(lo[2],hi[2],t)+padding+fold*(1-v)**1.8)*sz+.052*Math.sin(v*3.34);
  return [x,y,z];
}

function quilt(p: Piece[], fine: boolean) {
  const cuts=[0,.153,.333,.550,.705,.869,1];
  const columns=12;
  function at(u: number,v: number,pad: number): Point {
    const shear=.039*Math.sin(TAU*u*3.0+v*TAU)*Math.sin(v*Math.PI)+.022*Math.sin(v*9.4);
    return drape((u-.5)*TAU+shear,v+.013*Math.sin(TAU*u*3.0+7*v)*Math.sin(v*Math.PI),pad);
  }
  for(let row=0;row<cuts.length-1;row++)for(let i=0;i<columns;i++){
    const a=i/columns,b=(i+1)/columns,s=cuts[row],t=cuts[row+1];
    const face=row>=3&&i>=4&&i<=7;
    const color=face?([IVORY,IVORY,"#fae9ce",IVORY,][i%4]):CLOTH[(i*7+row*3+(i%3))%CLOTH.length];
    const tile=sheet(fine?5:3,fine?4:2,(u,v)=>{
      const loft=.042*(Math.sin(u*Math.PI)*Math.sin(v*Math.PI))**1.3;
      return at(lerp(a,b,u),lerp(s,t,v),loft);
    });
    p.push({shape:tile,color,bone:J.body});
  }
  for(let row=0;row<cuts.length-1;row++){
    const v=cuts[row];
    const edge=Array.from({length:25},(_, i)=>at(i/24,v,.008));
    p.push({shape:tube(edge,row===0?.035:.011,fine?37:23,row===0?6:4),color:row===0?BINDING:"#c69998",bone:J.body});
    const n=fine?55:27;
    for(let i=0;i<n;i++){
      const u=i/n, offset=row===0?.020:.010;
      p.push({shape:tube([at(u+.003,v+offset,.018),at(u+.009,v+offset,.021)],.009,1,3),color:THREAD,bone:J.body});
    }
  }
  for(let i=0;i<columns;i++){
    const u=i/columns;
    if(i>=5&&i<=7)continue;
    const n=fine?16:8;
    for(let j=1;j<n;j++){
      const v=j/n*.92;
      p.push({shape:tube([at(u,v,.016),at(u+.001,v+.018,.018)],.0075,1,3),color:"#ecc59f",bone:J.body});
    }
  }
}

function petals(p: Piece[], orb: BufferGeometry, a: number, h: number, color:string, bone:number, size=1) {
  const face=drape(a,h,.121), [x,y,z]=face, twist=a;
  for(let i=0;i<5;i++){
    const t=TAU*i/5;
    const lean=Math.sin(t)*.097*size;
    p.push({shape:orb,at:[x+lean*Math.cos(twist),y+Math.cos(t)*.094*size,z-lean*Math.sin(twist)],size:[.050*size,.103*size,.028],turn:[0,twist,-t],color,bone});
  }
  p.push({shape:orb,at:[x+Math.sin(twist)*.025,y,z+Math.cos(twist)*.025],size:[.053*size,.049*size,.029],turn:[0,twist,0],color:"#ac704f",bone});
}

function corner(p: Piece[], sign: number, fine: boolean) {
  const bone=sign>0?J.armL:J.armR;
  const edge=(u:number,v:number,lift=0):Point=>{
    const x=sign*(.605+1.11*u+.051*Math.sin(v*TAU)*u);
    const narrow=(1-u*.88)*.46;
    const y=1.44-.241*u+.128*Math.sin(Math.PI*u)+(v-.5)*narrow*2;
    const z=.04+u*.295*Math.sin(u*3.2+.5)+(v-.5)*.28-.07*Math.cos(v*TAU)+lift;
    return [x,y,z];
  };
  // The outer points curl around a padded edge and wave independently of the torso.
  const n=fine?14:8;
  const wing=sheet(n,fine?7:5,(u,v)=>edge(sign>0?u:1-u,v,.032*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)),true);
  p.push({shape:wing,color:sign>0?LILAC:ROSE,bone});
  const seam=[...Array.from({length:9},(_,i)=>edge(i/8,0)),...Array.from({length:6},(_,i)=>edge(1,(i+1)/6)),
    ...Array.from({length:8},(_,i)=>edge(1-(i+1)/8,1))];
  p.push({shape:tube(seam,.027,fine?26:16,5),color:BINDING,bone});
  for(const v of [.25,.50,.75]){
    p.push({shape:tube(Array.from({length:6},(_,i)=>edge(.08+i*.143,v,.013)),.009,8,4),color:THREAD,bone});
  }
}

function star(): Shape {
  const s=new Shape();
  for(let i=0;i<10;i++){const a=i*TAU/10,r=i%2?.113:.242,x=r*Math.sin(a),y=r*Math.cos(a); if(!i)s.moveTo(x,y);else s.lineTo(x,y);}
  s.closePath();return s;
}

function pennant(p: Piece[],fine: boolean) {
  const at=(u:number,v:number):Point=>[(u-.5)*(.94+v*.25),1.56-.96*v+.077*(u-.5)**2,-.687-.18*v+.117*(u-.5)**2];
  p.push({shape:sheet(fine?13:8,6,at,true),color:"#8f5680",bone:J.cape});
  for(const u of [.021,.975])p.push({shape:tube(Array.from({length:10},(_,i)=>at(u,i/9)),.022,12,5),color:THREAD,bone:J.cape});
  p.push({shape:puffy(star(),.025,fine,.005),at:[0,1.052,-.8],turn:[.17,Math.PI,0],color:"#f8cf6c",bone:J.cape});
}

export function draw(fine: boolean,hero=false): BufferGeometry {
  const p:Piece[]=[],orb=new SphereGeometry(1,fine?11:7,fine?8:5);
  quilt(p,fine);
  corner(p,-1,fine); corner(p,1,fine);
  petals(p,orb,-.79,.642,"#cf7996",J.body);
  petals(p,orb,1.03,.728,"#e2b47f",J.body);
  petals(p,orb,-2.52,.630,"#dfa6ab",J.body);
  petals(p,orb,-.653,.436,"#b96e8f",J.body,1.30);
  const stalk=[drape(-.66,.392,.104),drape(-.614,.337,.101),drape(-.598,.275,.106)];
  p.push({shape:tube(stalk,.017,9,5),color:"#718f85",bone:J.body});
  for(const [a,v,t] of [[-.72,.348,-.69],[-.505,.318,.88]]) {
    p.push({shape:orb,at:drape(a,v,.107),size:[.040,.095,.024],turn:[0,a,t],color:"#80a796",bone:J.body});
  }
  for(const [a,v] of [[-.61,.445],[.793,.236],[2.34,.771],[-2.11,.42]]) {
    const [x,y,z]=drape(a,v,.071);
    p.push({shape:orb,at:[x,y,z],size:[.062,.031,.021],turn:[0,a,.42],color:"#fcddaa",bone:J.body});
  }
  if(hero)pennant(p,fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}

/** The button rig closes one eye at a time when closed rises through 0, 1, and 2. */
export function face(fine=true) {
  const first=JOINT.length, pieces:Piece[]=[];
  const button=new SphereGeometry(1,fine?16:9,fine?10:7), thread=new SphereGeometry(1,8,5);
  const brow=tube([[-.113,-.008,0],[0,.038,0],[.116,.003,0]],.016,9,5);
  const eyelid=tube([[-.143,.036,0],[0,-.034,.015],[.147,.030,0]],.017,10,5);
  const mouth=tube([[-.116,.027,0],[0,-.006,.026],[.114,.027,0]],.017,10,5);
  const open=[0,0], stamp=new Matrix4(), magnify=new Matrix4();
  for(const side of [0,1]){
    const b=first+side;
    pieces.push({shape:button,size:[.153,.147,.060],color:PLUM,bone:b});
    pieces.push({shape:new TorusGeometry(.122,.015,6,fine?20:11),at:[0,0,.046],color:"#947c9e",bone:b});
    for(const dx of [-.040,.040])for(const dy of [-.038,.038])pieces.push({shape:thread,at:[dx,dy,.059],size:[.017,.016,.010],color:"#2d273d",bone:b});
    for(const s of [-1,1])pieces.push({shape:tube([[-.039,s*.033,.063],[0,0,.079],[.039,-s*.033,.063]],.011,6,4),color:THREAD,bone:b});
    pieces.push({shape:eyelid,color:PLUM,bone:b+2});
    pieces.push({shape:brow,color:INK,bone:b+4});
  }
  pieces.push({shape:mouth,color:"#9b647f",bone:first+6});
  pieces.push({shape:button,size:[.084,.059,.028],color:"#845365",bone:first+7});
  return {
    pieces,
    frame(bones: Matrix4[],head: Matrix4,mood:MoodName,tick:number,_look:readonly [number,number]=[0,0],quick=.6,closed=0) {
      const sleep=mood==="dizzy"||mood==="asleep";
      const book=mood==="scared"||mood==="shout";
      const last=mood==="sad"?.19:0;
      for(const side of [0,1]){
        const x=(side===0?-.272:.272)+.050, shut=sleep?1:Math.max(clamp(closed-side),.52*blink(tick),last);
        open[side]+=(shut-open[side])*quick;
        const t=open[side],b=first+side;
        bones[b].copy(head).multiply(stamp.makeTranslation(x,1.774,.706)).multiply(magnify.makeScale(1,Math.max(.001,1-t*t),Math.max(.001,1-t)));
        bones[b+2].copy(head).multiply(stamp.makeTranslation(x,1.774,.749)).multiply(magnify.makeScale(Math.max(.001,t*t),Math.max(.001,t*t),Math.max(.001,t*t)));
        bones[b+4].copy(head).multiply(stamp.makeTranslation(x,1.981+(book?.05:0)-.016*t,.664)).multiply(magnify.makeRotationZ((side?-1:1)*(book?.24:-.095)));
      }
      bones[first+6].copy(head).multiply(stamp.makeTranslation(.046,1.541,.733)).multiply(magnify.makeScale(book?.001:1,1,1));
      bones[first+7].copy(head).multiply(stamp.makeTranslation(.046,1.538,.759)).multiply(magnify.makeScale(book?1:.001,book?1:.001,book?1:.001));
    },
  };
}

/** A small quilt with a visibly raised corner toward +Z. */
export function blanket(fine:boolean): BufferGeometry {
  const p:Piece[]=[];
  const at=(u:number,v:number,pad=0):Point=>{
    const x=(u-.5)*2.30 + .059*Math.sin(v*TAU+u);
    const z=(v-.5)*1.76 + .061*Math.sin(u*TAU+.8);
    const y=.104+.052*Math.sin(u*TAU+v*2.2)+.29*v**5*u**1.8+pad;
    return [x,y,z];
  };
  const rows=4,cols=5,lowRibs=fine?5:4;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)p.push({
    shape:sheet(fine?5:3,fine?4:2,(u,v)=>at((i+u)/cols,(j+1-v)/rows,.026*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)),true),
    color:CLOTH[(i*3+j*2+(i%2))%CLOTH.length],
  });
  for(let j=0;j<=rows;j++)p.push({shape:tube(Array.from({length:13},(_,i)=>at(i/12,j/rows,.006)),j%rows===0?.025:.009,fine?18:9,lowRibs),color:j%rows===0?BINDING:THREAD});
  for(let i=0;i<=cols;i++)p.push({shape:tube(Array.from({length:13},(_,j)=>at(i/cols,j/12,.006)),i%cols===0?.025:.009,fine?18:9,lowRibs),color:i%cols===0?BINDING:THREAD});
  const geometry=piecesOf(p);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox!;
  geometry.translate(-(min.x+max.x)/2,-min.y,-(min.z+max.z)/2);
  geometry.scale(2.35/(max.x-min.x),.42/(max.y-min.y),1.8/(max.z-min.z));
  return geometry;
}
