/** A scuffed toy rover with four independently driven wheels. Its front points along +Z. */
import { BufferAttribute,BufferGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { V3 } from "../../../contract.ts";
import { createFace,FACE } from "../../bricks/face.ts";
import { jointed,piecesOf } from "../../bricks/pieces.ts";
import { Forge,spot,type Style } from "../../worlds/racetrack/forge.ts";

export const J={body:0,head:1,armL:2,armR:3,cape:4,antenna:5,panelL:6,panelR:7,wheelFL:8,wheelFR:9,wheelRL:10,wheelRR:11} as const;
export const TALL=3.18,WIDE=2.43,LONG=2.89,WHEEL_R=.485,HALF_AXLE=.98;
export const JOINT=[
  [0,1.03,0],[0,1.76,.15],[.88,1.04,.77],[-.88,1.04,.77],[0,1.39,-.87],[-.60,2.37,-.29],
  [.87,1.43,-.49],[-.87,1.43,-.49],[HALF_AXLE,.497,.809],[-HALF_AXLE,.497,.809],[HALF_AXLE,.497,-.823],[-HALF_AXLE,.497,-.823],
] as const;
export const JOINTS=JOINT.length+FACE;
export const WHEELS=[J.wheelFL,J.wheelFR,J.wheelRL,J.wheelRR] as const;

export const ROVER={
  shell:"#db7352",hot:"#ad4b40",cream:"#f6d8a0",pale:"#ffe9bf",
  dark:"#2c3b55",rubber:"#273350",rim:"#526481",glass:"#416e88",
  blue:"#88d9de",aqua:"#bcfff0",yellow:"#ffd277",grip:"#ebaa65",violet:"#7e76a9",
};

const PI=Math.PI,TAU=PI*2;
const ink=(c:string,b:number=J.body,k=0):Style=>({c,b,k});
const box=(f:Forge,at:V3,size:V3,r:number,c:string,b:number=J.body,glow=0)=>f.brick(at,size,r,ink(c,b,glow));
const ring=(n:number,fn:(a:number)=>V3)=>Array.from({length:n},(_,i)=>fn(i*TAU/n));

/** The little mast is independent of the chassis and tilts with the expression. */
export const face=(fine=true)=>createFace({
  first:JOINT.length,at:[.010,2.092,.837],eye:.241,apart:.289,long:1.04,
  skin:ROVER.glass,white:"#fff3d7",dark:"#1a2e4e",brow:"#234664",
  mouth:{down:.304,wide:.222,out:.079,color:"#253451"},fine,
});

export function roverMaterial(){
  const rig=jointed(JOINTS,{rim:.78,gloss:.44,tight:25});
  const before=rig.material.onBeforeCompile,turned={value:0};
  rig.material.customProgramCacheKey=()=>"Dusty baked enamel and rubber";
  rig.material.onBeforeCompile=(shader,r)=>{
    before.call(rig.material,shader,r);
    shader.uniforms.uDustyTurned=turned;
    shader.vertexShader=shader.vertexShader
      .replace("void main() {","varying vec4 vRoverCoat;\nvoid main() {")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvRoverCoat=vec4(position,1.-step(11.5,aPiece.x));");
    shader.fragmentShader=shader.fragmentShader
      .replace("void main() {","varying vec4 vRoverCoat;\nuniform float uDustyTurned;\nvoid main() {")
      .replace("//@surface",`
        float visible=1.-smoothstep(.02,.056,length(fwidth(vRoverCoat.xyz)));
        vec3 p=vRoverCoat.xyz*vec3(67.,87.,61.);
        float paint=sin(p.x+p.z)*cos(p.y-p.x)+.35*sin(p.z-p.y);
        albedo*=1.+paint*visible*vRoverCoat.w*.042;
        albedo=mix(albedo,albedo*vec3(.53,.53,.87)+vec3(.036,.026,.093),uDustyTurned*vRoverCoat.w*.83);
      `);
  };
  return {...rig,turned};
}

/** Copy Forge's stock attribute into the common rig attribute. */
export function jointGeometry(g:BufferGeometry):BufferGeometry{
  const part=g.getAttribute("aStuff"),values=new Float32Array(part.count*2);
  for(let i=0;i<part.count;i++){values[i*2]=part.getZ(i);values[i*2+1]=part.getX(i);}
  g.deleteAttribute("aStuff");g.deleteAttribute("uv");
  g.setAttribute("aPiece",new BufferAttribute(values,2));return g;
}

function tire(f:Forge,bone:number,fine:boolean){
  const [x,y,z]=JOINT[bone],s=x<0?-1:1,n=fine?25:15,turn=-s*PI*.5,r=WHEEL_R;
  f.place();
  f.tire([x,y,z],r,.427,ink(ROVER.rubber,bone),n,.067);
  f.tire([x+s*.043,y,z],r*.81,.423,ink(ROVER.rim,bone),n,.044);
  f.place(spot(x,y,z,0,1,0,turn));
  f.lathe([[.012,.11],[r*.64,.11],[r*.69,.17],[r*.655,.214],[r*.56,.245],[r*.39,.253],[r*.38,.287],[r*.29,.309],[.02,.31]],n,
    j=>ink(j===5?ROVER.dark:j===3?ROVER.pale:j===6?ROVER.yellow:j>6?ROVER.shell:ROVER.rim,bone));
  f.tube(ring(n,a=>[r*.54*Math.cos(a),.251,r*.54*Math.sin(a)]),.023,5,ink(ROVER.hot,bone),true);
  for(let k=0;k<5;k++){
    const a=k*TAU/5+.25;
    f.egg([Math.cos(a)*r*.432,.257,Math.sin(a)*r*.432],[.059,.033,.059],ink(ROVER.cream,bone),fine?9:6,5);
  }
  for(let k=0;k<(fine?20:13);k++){
    const a=k*TAU/(fine?20:13)+.08;
    f.place(spot(x+s*.026,y+r*.941*Math.cos(a),z+r*.941*Math.sin(a),0,1,a));
    box(f,[0,0,0],[.34,.083,.09],.021,k%3===0?"#3c4a61":ROVER.rubber,bone);
  }
}

function chassis(f:Forge,fine:boolean){
  f.place();
  box(f,[0,.718,0],[1.87,.54,2.28],.22,ROVER.dark);
  box(f,[0,1.068,-.05],[2.08,.65,2.43],.24,ROVER.shell);
  box(f,[0,1.397,-.08],[1.94,.18,2.14],.084,ROVER.cream);
  box(f,[0,.889,1.206],[1.99,.326,.39],.14,ROVER.hot);
  box(f,[0,.931,1.38],[1.61,.181,.128],.045,ROVER.pale);
  box(f,[0,.849,-1.196],[1.80,.322,.32],.139,ROVER.hot);
  box(f,[0,.823,-1.36],[1.56,.104,.073],.032,ROVER.yellow);
  box(f,[0,1.197,1.167],[.80,.285,.235],.081,ROVER.dark);
  for(let i=0;i<5;i++)box(f,[(i-2)*.138,1.20,1.301],[.044,.159,.035],.013,"#6a8190");
  for(const side of [-1,1]){
    box(f,[side*.743,1.188,1.19],[.323,.239,.235],.089,ROVER.dark);
    box(f,[side*.743,1.197,1.321],[.230,.141,.062],.045,ROVER.pale,J.body,.20);
    box(f,[side*.916,1.040,-1.14],[.149,.203,.272],.055,ROVER.dark);
    box(f,[side*.926,1.074,-1.272],[.110,.114,.041],.032,ROVER.blue,J.body,.19);
    for(const z of [-.81,.81]){
      box(f,[side*.966,1.073,z],[.42,.19,.88],.083,ROVER.pale);
      f.tube([[side*.858,.74,z-.29],[side*.816,1.17,z-.22],[side*.816,1.20,z+.17]],.041,fine?9:6,ink(ROVER.hot));
    }
  }
  box(f,[0,1.523,.115],[.60,.29,.642],.115,ROVER.dark);
  box(f,[0,1.642,.15],[.72,.18,.60],.084,ROVER.yellow);
  box(f,[0,1.504,-.734],[.79,.193,.45],.075,ROVER.hot);
  for(let i=0;i<5;i++)box(f,[(i-2)*.112,1.618,-.752],[.065,.035,.274],.013,ROVER.rim);
}

function cabin(f:Forge,fine:boolean){
  const j=J.head,n=fine?19:12;
  f.place();
  box(f,[0,2.004,.127],[1.52,.947,1.202],.245,ROVER.shell,j);
  box(f,[0,2.476,.082],[1.39,.175,.958],.078,ROVER.pale,j);
  box(f,[0,2.068,.690],[1.403,.759,.289],.124,ROVER.hot,j);
  box(f,[0,2.067,.807],[1.274,.676,.162],.073,ROVER.dark,j);
  box(f,[0,2.073,.874],[1.147,.576,.086],.041,ROVER.glass,j);
  f.tube([[-.532,2.343,.928],[-.37,2.364,.936],[.34,2.363,.934],[.524,2.337,.926]],.025,fine?9:6,ink(ROVER.blue,j,.164));
  f.tube([[-.507,1.816,.921],[-.31,1.795,.926],[.31,1.796,.926],[.504,1.819,.926]],.020,6,ink("#638da0",j));
  for(const side of [-1,1]){
    f.egg([side*.762,2.094,.112],[.100,.252,.253],ink(ROVER.hot,j),n,fine?10:7);
    f.egg([side*.826,2.093,.112],[.058,.158,.167],ink(ROVER.cream,j),n,7);
    f.egg([side*.862,2.107,.162],[.028,.086,.075],ink(ROVER.blue,j,.13),n,6);
    box(f,[side*.49,2.43,.52],[.138,.092,.223],.039,ROVER.yellow,j);
  }
  const a=J.antenna;
  f.egg([-.604,2.479,-.292],[.137,.118,.137],ink(ROVER.dark,a),n,7);
  f.tube([[-.616,2.48,-.29],[-.677,2.69,-.31],[-.725,2.91,-.353],[-.821,3.036,-.397]],.043,fine?9:6,ink(ROVER.dark,a));
  f.egg([-.824,3.048,-.402],[.126,.124,.121],ink(ROVER.yellow,a,.15),n,fine?11:7);
  f.egg([-.851,3.109,-.392],[.063,.047,.069],ink(ROVER.pale,a,.28),n,7);
  f.tube([[.52,2.32,-.194],[.622,2.54,-.254],[.57,2.681,-.31]],.038,7,ink(ROVER.hot,j));
  f.egg([.574,2.685,-.31],[.084,.079,.084],ink(ROVER.blue,j,.14),n,6);
}

function arms(f:Forge,fine:boolean){
  const n=fine?14:9;
  for(const side of [-1,1]){
    const arm=side>0?J.armL:J.armR,panel=side>0?J.panelL:J.panelR;
    f.place();
    f.egg([side*.879,1.077,.792],[.222,.206,.193],ink(ROVER.dark,arm),n,fine?9:6);
    f.tube([[side*.909,1.016,.825],[side*.977,.91,1.04],[side*.932,.866,1.24]],.093,n,ink(ROVER.rim,arm));
    f.egg([side*.934,.886,1.281],[.130,.108,.125],ink(ROVER.yellow,arm),n,7);
    for(const pinch of [-1,1]){
      const x=side*.937+pinch*.098;
      f.tube([[x,.885,1.293],[x+pinch*.032,.858,1.388],[x+pinch*.009,.855,1.446]],.049,fine?8:6,ink(ROVER.hot,arm));
    }
    box(f,[side*.748,1.484,-.498],[.258,.101,.752],.038,ROVER.dark,panel);
    box(f,[side*.691,1.549,-.501],[.237,.047,.688],.016,ROVER.rim,panel);
    for(let c=0;c<4;c++)box(f,[side*.690,1.577,-.777+c*.184],[.190,.031,.144],.011,c%2?ROVER.glass:ROVER.blue,panel,.035);
  }
}

function cape(f:Forge,fine:boolean){
  f.place();
  const rows=fine?9:6,cols=fine?9:5;
  const points=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i):V3=>{
    const k=j/(rows-1),u=2*i/(cols-1)-1;
    return [u*(.67+.14*k),1.53-.97*k+.056*u*u,-1.03-.37*k+.043*Math.cos(u*12.2)*k];
  }));
  f.net(points,ink("#cc5a73",J.cape),false,true);
  f.net(points,ink("#b84c67",J.cape));
  const star=ring(10,a=>{
    const index=Math.round(a/TAU*10),r=index%2?.122:.246;
    return [Math.sin(a)*r,Math.cos(a)*r,0];
  });
  f.place(spot(0,1.39,1.219));f.press(star.map(([x,y])=>[x,y]),.020,ink(ROVER.yellow,J.body,.10),ink(ROVER.cream,J.body));
}

export function draw(fine:boolean,hero=false):BufferGeometry{
  const f=new Forge(0,!fine);
  chassis(f,fine);cabin(f,fine);arms(f,fine);
  for(const wheel of WHEELS)tire(f,wheel,fine);
  if(hero)cape(f,fine);
  const body=jointGeometry(f.done()),expression=piecesOf(face(fine).pieces);
  const out=mergeGeometries([body,expression])!;
  out.computeBoundingSphere();body.dispose();expression.dispose();
  return out;
}

export function createRover(fine:boolean,hero=false){
  const rig=roverMaterial();
  return {...rig,geometry:draw(fine,hero),face:face(fine)};
}
