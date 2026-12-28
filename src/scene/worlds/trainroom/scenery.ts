/** The plaster hills, pine trees, station and tunnel of a hand-built toy railway. */
import { Mesh } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { drawSectors } from "../../home/ring.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";
import { toyMaterial } from "./surfaces.ts";

export const ink=(c:string,k=0):Style=>({c,k});
const TAU=2*Math.PI;
const CEDAR="#946948", PINE="#d5aa72", BROWN="#71574c", RED="#b5655d", TEAL="#5f9b8d", IVORY="#efdab2";
const ring=(n:number,fn:(a:number)=>V3)=>Array.from({length:n},(_,i)=>fn(i*TAU/n));

function plaster(f:Forge,x:number,y:number,z:number,w:number,d:number,h:number,yaw:number,low:boolean,seed:number,distant=false){
  f.place(spot(x,y,z,yaw));
  const cols=low?10:21,rows=low?7:10;
  const rock=distant?["#669b99","#639897","#7caa9c","#94b5a4","#b3c7b0","#c5d1b9","#e4e0c8"]:["#62876c","#6a9872","#80a17b","#9baa91","#c4c4ae","#d8d1b6","#f0e4ce"];
  const slopes:V3[][]=[];
  for(let j=0;j<rows;j++){
    const q=j/(rows-1),r=(1-q)**.91;
    slopes.push(Array.from({length:cols},(_,i):V3=>{
      const a=i*TAU/cols,scale=1+.21*Math.sin(a*3.+seed)*r+.13*Math.sin(a*6+q*4.);
      return [Math.cos(a)*w*r*.50*scale+q*q*.38*Math.sin(seed),q*h+.23*q*Math.sin(a*2+seed),-Math.sin(a)*d*r*.50*scale+.37*q*Math.cos(seed)];
    }));
  }
  f.net(slopes,(j,i)=>ink(rock[Math.min(6,Math.floor((j+.24*Math.sin(i*1.7))*6/(rows-1)+.45))],1),true);
}

function tree(f:Forge,x:number,y:number,z:number,size:number,style:number,low:boolean){
  f.place(spot(x,y,z,style*.45,size));
  f.lathe([[.06,.01],[.123,.017],[.105,.18],[.078,1.12]],low?7:10,ink("#836a54"));
  const colors=["#59886f","#78a088","#4f7e70","#84aa8e"];
  for(let i=0;i<(low?2:3);i++){
    const r=.64-i*.14, a=.39+i*.42;
    f.lathe([[.05,a],[r*.57,a+.048],[r,a+.15],[r*.78,a+.38],[.018,a+.92]],low?8:13,(j)=>ink(j===2?colors[(style+i+1)%colors.length]:colors[(style+i)%colors.length],1));
  }
}

function crate(f:Forge,s:Solid){
  f.place(spot(s.pos[0],0,s.pos[2],-s.turn));
  f.brick([0,1.43,0],[2.84,2.76,1.9],.16,ink(CEDAR));
  for(let i=0;i<5;i++)f.brick([0,.30+i*.54,.97],[2.87,.47,.106],.042,ink(i%2?PINE:"#c29368"));
  for(const side of [-1,1]){
    f.brick([side*1.28,1.41,1.07],[.195,2.70,.17],.038,ink("#805e4f"));
    for(const y of [.25,2.47])f.egg([side*1.26,y,1.167],[.064,.067,.023],ink(BROWN,2),8,4);
  }
  f.tube([[-1.1,.31,1.13],[1.08,2.49,1.13]],.094,6,ink(CEDAR));
  f.brick([0,2.79,0],[3.02,.29,2.09],.088,ink(PINE));
}

function bumper(f:Forge,x:number,z:number,i:number,low:boolean){
  f.place(spot(x,0,z,i*.49));
  const n=low?12:20;
  f.lathe([[.04,.019],[1.26,.022],[1.41,.077],[1.42,.19],[1.31,.24],[1.31,1.22],[1.42,1.28],[1.35,1.43],[1.17,1.50],[.06,1.50]],n,(j)=>ink(j===4?"#b78d63":j%2?"#d4ad72":CEDAR));
  for(const y of [.27,1.24])f.tube(ring(n,a=>[Math.cos(a)*1.34,y,Math.sin(a)*1.34]),.039,5,ink(i%2?RED:TEAL),true);
  f.egg([0,1.505,0],[.27,.09,.27],ink(BROWN),8,5);
}

function station(f:Forge,low:boolean){
  f.place(spot(-8.97,0,-7.63,.08));
  f.brick([0,.19,.13],[5.92,.36,2.72],.094,ink("#ba9872"));
  f.brick([0,1.37,.02],[5.10,2.42,1.91],.13,ink("#dfbf8c"));
  f.net([
    [[-2.84,2.59,1.35],[0,2.59,1.40],[2.84,2.59,1.35]],
    [[-2.84,3.47,-.14],[0,3.49,-.09],[2.84,3.47,-.14]],
    [[-2.84,2.62,-1.26],[0,2.62,-1.28],[2.84,2.62,-1.26]],
  ],ink(RED));
  for(const s of [-1,1]){
    f.brick([s*1.42,1.50,1.005],[1.23,.98,.10],.040,ink("#967554"));
    f.brick([s*1.42,1.50,1.062],[1.07,.80,.045],.028,ink("#7c9b99"));
    f.brick([s*1.42,1.50,1.10],[.09,.82,.05],.016,ink(IVORY));
    f.brick([s*1.42,1.50,1.105],[1.07,.066,.05],.019,ink(IVORY));
    f.brick([s*2.52,1.45,1.24],[.18,2.42,.18],.042,ink(TEAL));
  }
  f.brick([0,1.18,1.01],[.84,1.86,.12],.061,ink(TEAL));
  f.brick([0,2.43,1.16],[1.49,.38,.14],.065,ink(BROWN));
  for(let i=-2;i<=2;i++)f.egg([i*.193,2.43,1.249],[.059,.057,.019],ink("#f9d999",3),low?6:8,4);
  f.tube([[-2.82,2.65,1.39],[0,2.65,1.43],[2.83,2.65,1.39]],.061,7,ink("#c27766"));
}

function tunnel(f:Forge,low:boolean){
  const front=spot(-12.95,0,-4.42,Math.PI*.50);
  f.place(front);
  f.brick([0,1.38,-.88],[3.73,2.72,1.8],.33,ink("#657f73",1));
  const n=low?11:20;
  const loops:V3[][]=[];
  for(const [r,h,z] of [[2.04,1.26,.08],[1.78,1.16,.20],[1.46,1.04,.26]]){
    loops.push(Array.from({length:n},(_,i):V3=>{const a=Math.PI*i/(n-1);return [r*Math.cos(a),h+Math.sin(a)*r*.72,z];}));
  }
  f.net(loops,(j)=>ink(j===0?"#969c87":"#7a867a",1),false,true);
  for(const s of [-1,1])f.brick([s*1.76,.55,.11],[.61,1.11,.79],.09,ink("#9b9d88",1));
  const cut:[number,number][]=[[-1.44,0],[1.44,0]];
  for(let i=0;i<n;i++){const a=Math.PI*i/(n-1);cut.push([1.46*Math.cos(a),1.05+Math.sin(a)*1.03]);}
  f.place(front.clone().multiply(spot(0,0,.115)));
  f.press(cut,.018,ink("#283d41"));
  f.tube([[-1.68,.09,.37],[-1.68,1.11,.37],[-1.47,1.81,.366],[-.89,2.26,.36],[0,2.46,.36],[.89,2.26,.36],[1.47,1.81,.37],[1.68,1.11,.37],[1.68,.09,.37]],.069,7,ink("#d0c5a6"));
}

export function createScenery(spec:WorldSpec,low:boolean){
  const f=new Forge(.42,low),hills=new Forge(0,low);
  f.lathe([[19,-1.51],[22.6,-1.43],[23.35,-.91],[23.55,-.51],[23.49,-.07]],low?57:95,(i)=>ink(["#867661","#a98668","#ab8468","#d2b184"][i]));
  station(f,low);tunnel(f,low);
  for(const [i,s] of spec.solids.entries()){
    const [x,,z]=s.pos;
    if(s.look==="mountain"){
      plaster(hills,x,0,z,4.2,2.7,4.4,-s.turn,low,i);
      plaster(hills,x+Math.sign(x)*1.4,0,z-.76,2.7,2.4,2.42,-s.turn+.4,low,i+.53);
    }
    if(s.look==="crate")crate(f,s);
    if(s.look==="bumper")bumper(f,x,z,i,low);
  }
  for(let i=0;i<(low?12:18);i++){
    const a=(i+.44)*TAU/(low?12:18),r=26.+(i%4)*3.08;
    plaster(hills,Math.sin(a)*r,-1.49,Math.cos(a)*r,9.6+(i%4)*2.85,5.8+i%4,5.8+(i%6)*.98,a,low,i*1.38,true);
  }
  for(let i=0;i<(low?21:42);i++){
    const a=(i+.3)*2.39996,r=17.15+(i%11)*.48;
    tree(f,Math.sin(a)*r,0,Math.cos(a)*r,.64+(i%6)*.26,i,low);
  }
  const mat=toyMaterial(), banks=new Mesh(hills.done(),mat),props=new Mesh(f.done(),mat);
  banks.name="painted plaster mountains";props.name="station, tunnel, cork bumpers and toy pines";
  drawSectors(banks);drawSectors(props);
  return {banks,props,dispose(){banks.geometry.dispose();props.geometry.dispose();mat.dispose();}};
}
