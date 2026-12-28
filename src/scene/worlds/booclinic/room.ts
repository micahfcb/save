/** An open dollhouse room with sunlit panes, batting stools and cotton privacy screens. */
import { BackSide, CircleGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { look, SHADE } from "../../kit.ts";
import { Forge, spot, type Style } from "../racetrack/forge.ts";
import { fabric, playmat } from "./surfaces.ts";

const CREAM = "#fff1d5", MINT = "#87bdad", PEACH = "#e9af96", PETAL = "#dc8194", LILAC = "#bfaad2", WOOD = "#c98b60";
const style = (c: string, m = 0, k = 0): Style => ({ c, m, k });
const TAU = Math.PI * 2;
const circle = (n: number, at: (a: number) => V3): V3[] => Array.from({length:n}, (_,i)=>at(i*TAU/n));
const cross = (r:number,w=.31): readonly (readonly [number,number])[] => [[-w*r,r],[w*r,r],[w*r,w*r],[r,w*r],[r,-w*r],[w*r,-w*r],[w*r,-r],[-w*r,-r],[-w*r,-w*r],[-r,-w*r],[-r,w*r],[-w*r,w*r]];

function screen(f: Forge, drape: Forge, s: Solid, index: number, low: boolean) {
  if (s.shape.kind !== "box") return;
  const [x,,z]=s.pos, frame=spot(x,0,z,-s.turn), r=s.shape.w/2;
  const rails = style(index%2 ? "#d58b74" : "#7ba896");
  f.place(frame);
  for(const side of [-1,1]){
    f.tube([[side*r,.26,0],[side*r,s.h-.24,0]],.095,low?6:10,rails);
    f.egg([side*r,s.h-.17,0],[.15,.16,.15],style(CREAM),low?7:10,6);
    f.egg([side*r,.14,0],[.32,.15,.47],rails,low?8:12,6,.75);
  }
  for(const y of [.72,s.h-.23]) f.tube([[-r,y,0],[r,y,0]],.092,8,rails);
  const n=low?18:32, m=low?7:12, hues=index%2 ? ["#f8d8c6","#f0beae"] : ["#c3e0cb","#a9d1bf"];
  drape.place(frame).net(Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i):V3=>{
    const k=i/n, v=j/m, wave=Math.sin(k*TAU*5);
    return [(k-.5)*r*1.94,.69+v*(s.h-.91)+Math.sin(k*TAU*5)*(.043-.028*v),wave*.115];
  })),(j,i)=>style(hues[Math.floor(i/(n/5))%2],1-j/m));
  for(const y of [.82,s.h-.32]) f.tube(Array.from({length:n+1},(_,i):V3=>{const k=i/n;return [(k-.5)*r*1.92,y+.045*Math.sin(k*TAU*5),.028+.115*Math.sin(k*TAU*5)];}),.035,5,style(CREAM));
}

function cabinet(f: Forge, s: Solid, i: number, low: boolean) {
  const [x,,z]=s.pos, frame=spot(x,0,z,-s.turn), shell=i%2?"#9fc0a8":"#96b6cc", face=i%2?"#c8d8b1":"#b7ceda";
  f.place(frame).brick([0,1.44,0],[3,2.72,1.94],.19,style(shell),style(CREAM));
  for(const y of [.68,1.41,2.13]) {
    f.brick([0,y,1.005],[2.83,.61,.16],.074,style(face));
    f.tube([[-.32,y,1.12],[-.25,y,1.24],[.25,y,1.24],[.32,y,1.12]],.058,8,style("#a87c54"));
  }
  for(const side of [-1,1]) for(const z0 of [-.68,.67]) f.egg([side*1.02,.15,z0],[.18,.16,.20],style(WOOD),8,5,.75);
  for(let j=0;j<3;j++) {
    const h=2.87+j*.14;
    f.brick([.75,h,-.13],[.88,.19,.79],.081,style(j%2?LILAC:CREAM));
  }
  f.brick([-.73,3.10,.1],[.79,.60,.65],.13,style(i%2?PETAL:MINT));
  f.tube([[-.97,3.37,.13],[-.90,3.54,.13],[-.54,3.54,.13],[-.50,3.37,.13]],.051,low?6:8,style(CREAM));
  f.place(frame.clone().multiply(spot(-.73,3.12,.43))).press(cross(.17),.024,style(CREAM,0,3));
}

function stool(f:Forge,s:Solid,i:number,low:boolean) {
  const [x,,z]=s.pos, n=low?14:24, hue=["#f5bf9e","#bbd5ad","#b8c6e8","#efafbd"][i%4];
  f.place(spot(x,0,z));
  for(const a of [0,TAU/3,TAU*2/3]) {
    const vx=Math.sin(a), vz=Math.cos(a);
    f.tube([[vx*.78,.16,vz*.78],[vx*.65,.46,vz*.65],[vx*.52,.95,vz*.52]],.15,low?7:10,style(WOOD));
    f.egg([vx*.78,.12,vz*.78],[.16,.15,.17],style(PEACH),8,5);
  }
  f.lathe([[.05,.87],[.88,.89],[1.21,.98],[1.28,1.12],[1.28,1.17],[.98,1.22],[.04,1.23]],n,style(MINT));
  f.egg([0,1.20,0],[1.37,.37,1.35],style(hue),n,low?8:12,.65,.66);
  f.tube(circle(n,(a)=>[Math.sin(a)*1.31,1.30,Math.cos(a)*1.32]),.047,6,style(CREAM),true);
  if (!low) for(let j=0;j<12;j++){
    const a=j*TAU/12;
    f.tube([[Math.sin(a)*1.19,1.415,Math.cos(a)*1.19],[Math.sin(a+.08)*1.23,1.397,Math.cos(a+.08)*1.23]],.027,5,style(CREAM));
  }
}

function window(f:Forge,x:number,y:number,z:number,scale:number,low:boolean) {
  const radius=2.93, spring=3.4;
  const outline = [[-radius,0],[radius,0],...Array.from({length:low?13:25},(_,i):[number,number]=>{const angle=i*Math.PI/(low?12:24);return [radius*Math.cos(angle),spring+radius*Math.sin(angle)];})] as const;
  f.place(spot(x,y,z,0,scale));
  f.press(outline,.08,style("#fbf4dd",0,3),style(CREAM),true);
  f.tube(outline.map(([a,b]):V3=>[a,b,.19]),.145,low?7:11,style("#ecc9a1"),true);
  f.tube([[-2.95,1.91,.18],[2.95,1.91,.18]],.083,7,style("#e8bf99"));
  f.tube([[-2.95,3.66,.18],[2.95,3.66,.18]],.087,7,style("#e8bf99"));
  for(const side of [-1,1]) f.tube([[side*1.02,.03,.17],[side*1.02,6.1,.17]],.065,7,style("#e8bf99"));
  f.brick([0,.024,.26],[6.21,.225,.55],.08,style("#efc7a1"));
}

function bag(f:Forge,x:number,z:number,turn:number,hue:string,scale:number) {
  const m=spot(x,0,z,turn,scale);
  f.place(m).egg([0,1.28,0],[1.7,1.26,.77],style(hue),18,12,.50,.50);
  f.tube([[-.75,2.28,.03],[-.63,2.82,.03],[.61,2.82,.03],[.75,2.27,.03]],.135,8,style(CREAM));
  f.tube([[-1.43,1.82,.61],[0,2.15,.73],[1.43,1.82,.61]],.062,7,style("#f7bd98"));
  f.place(m.clone().multiply(spot(0,1.40,.785))).press(cross(.48),.055,style(CREAM,0,3));
}

export function createRoom(spec:WorldSpec,low:boolean) {
  const f=new Forge(.75,low), curtain=new Forge(.65,low);
  spec.solids.forEach((s,i)=>{
    if(s.look==="screen")screen(f,curtain,s,i,low);
    if(s.look==="cabinet")cabinet(f,s,i,low);
    if(s.look==="stool")stool(f,s,i,low);
  });
  // The open front of the playroom leaves the game camera room around the mat.
  f.place().brick([0,6.6,-26.3],[67,13.5,.67],.14,style("#edc1a5"));
  f.brick([0,1.34,-25.88],[66.9,2.66,.21],.045,style("#d7cdb5"));
  for(const y of [.13,2.63,11.53]) f.brick([0,y,-25.72],[66.9,.20,.40],.056,style(CREAM));
  for(const sign of [-1,1]) {
    f.place(spot(sign*32,0,-3,-sign*.52)).brick([0,6.4,0],[.55,12.8,47],.12,style("#f4c9aa"));
    f.place(spot(sign*32,0,-3,-sign*.52)).brick([0,2.54,0],[.67,.16,46],.04,style(CREAM));
  }
  for(const x of [-22.2,-12.2,12.45,23]) window(f,x,3.26,-25.43,1,low);
  f.place(spot(0,9.65,-25.15)).egg([0,0,0],[2.95,1.55,.24],style("#99bdaa"),low?16:27,low?10:14,.58,.58);
  f.place(spot(0,9.67,-24.87)).press(cross(.97),.10,style(CREAM,0,3),style("#f9d9ac"),true);
  bag(f,-8.35,-22.65,.14,PETAL,1.25);
  bag(f,8.75,-22.5,-.18,"#85a9c8",1.30);
  for(const side of [-1,1]) {
    const x=side*18.1,z=-20.8;
    f.place(spot(x,0,z,side*-.22)).brick([0,1.28,0],[7.3,.44,3.05],.14,style("#bf926d"));
    f.egg([0,1.65,0],[3.65,.52,1.49],style(LILAC),low?16:24,low?8:12,.61,.58);
    for(const j of [-1,1])f.brick([j*2.72,.60,0],[.49,1.29,.58],.093,style("#a57362"));
  }
  for(let i=0;i<14;i++){
    const a=(i+.33)*TAU/14,r=18.6,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(z < -14 && Math.abs(x)<6)continue;
    f.place(spot(x,.011,z,a,1,Math.PI/2)).press(cross(.31),.018,style(i%2?"#c6bca3":"#d8bfa8"));
  }
  const room = new Mesh(f.done(),fabric()), linen = new Mesh(curtain.done(),fabric(true));
  room.name="clinic toys and window"; linen.name="clinic waving cotton screens";
  const floor = new Mesh(new CircleGeometry(94,low?72:104).rotateX(-Math.PI/2),playmat());
  floor.name="clinic foam mat and birch";
  const sky = new Mesh(new SphereGeometry(105,31,15),new ShaderMaterial({side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vP;
      void main(){vec3 p=normalize(vP);vec3 col=mix(vec3(.62,.47,.39),vec3(.87,.70,.49),smoothstep(-.25,.60,p.y));col+=vec3(.15,.13,.08)*pow(max(0.,dot(p,normalize(vec3(-.6,.63,-.3)))),5.);gl_FragColor=vec4(shadeGrade(col),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  sky.name="clinic afternoon";sky.renderOrder=-1;sky.frustumCulled=false;
  return { room,linen,floor,sky,dispose(){for(const mesh of [room,linen,floor,sky]){mesh.geometry.dispose();mesh.material.dispose();}} };
}
