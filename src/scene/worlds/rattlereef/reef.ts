/** The toy reef: fat cloth branches, puffball urchins, and ribbons cut out of felt. */
import { CircleGeometry, Mesh } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Forge, spot, type Style } from "../racetrack/forge.ts";
import { felt, sand } from "./loom.ts";

const TAU = Math.PI * 2, SAND = "#3e8c97";
const fabric = (c: string, m = 0, k = 0): Style => ({ c, m, k });
const loop = (n: number, at: (a: number, i: number) => V3) => Array.from({ length: n }, (_, i) => at((i / n) * TAU, i));

function coral(f: Forge, s: Solid, i: number, low: boolean): void {
  const [x, , z] = s.pos, hi = s.h, base = i % 2 ? "#c45c9e" : "#e07992", end = i % 2 ? "#eb98c3" : "#f8a59b";
  const n = low ? 7 : 12;
  f.place(spot(x, 0, z, i * .76));
  f.egg([0,.29,0], [1.65,.43,1.27], fabric(i % 2 ? "#805680" : "#9d6684"), n, 6, .8);
  f.tube([[0,.22,0],[-.14,1.05,0],[-.26,2.26,.01],[-.33,hi-.6,.15],[-.49,hi-.25,.24]], (k) => .46 - .22 * k, n, fabric(base));
  for (const [j, dir] of [-1, 1, -1, 1, 1].entries()) {
    const y = .77 + j * .48, spread = dir * (.85 + (j % 3) * .21), depth = j % 2 ? .5 : -.56;
    const tip: V3 = [spread * 1.10, Math.min(hi - .24, y + 1.43), depth];
    const start: V3 = [-.08, y, 0], elbow: V3 = [spread * .66, y + .5, depth * .59], up: V3 = [spread, tip[1] - .39, depth * .84];
    f.tube([start, elbow, up, tip], (k) => .33 - .17 * k, n, fabric(base));
    f.egg(tip, [.16,.19,.16], fabric(end), n, 5);
    f.tube([[spread * .8, y + .77, depth * .69], [spread * 1.14, y + 1, depth * 1.5], [spread * 1.2, Math.min(hi-.1,y+1.25), depth * 1.42]], (k) => .17 - .06 * k, low ? 5 : 8, fabric(end));
    if (!low) for (let k = 0; k < 3; k++) {
      const a = k * .79 + .12, p: V3 = [tip[0] + Math.sin(a) * .14, tip[1] - .09 + k * .035, tip[2] + Math.cos(a) * .14];
      f.tube([p,[p[0]+.04,p[1]+.064,p[2]-.025]], .023, 4, fabric("#ffb9b1"));
    }
  }
  f.egg([-.49,hi-.23,.24],[.25,.30,.24],fabric(end),n,6);
}

function urchin(f: Forge, s: Solid, i: number, low: boolean): void {
  const [x, , z] = s.pos, a = i % 2 ? "#3e4a94" : "#4c55a4", b = i % 2 ? "#8c88ca" : "#7598d2";
  f.place(spot(x, 0, z, i * .31));
  f.egg([0,.63,0],[1.36,.72,1.34],fabric(a),low ? 12 : 18,low ? 7 : 11,.93);
  const count = low ? 16 : 25;
  for (let j=0; j<count; j++) {
    const a0 = j * 2.39996, v = .18 + (j / count) * 1.15, c = Math.cos(v), y = Math.sin(v), r = .30 + (j % 4) * .065;
    const stem: V3 = [Math.cos(a0)*c*1.24,.63 + y*.67,Math.sin(a0)*c*1.24];
    const tip: V3 = [Math.cos(a0)*c*(1.28+r),.63+y*(.73+r),Math.sin(a0)*c*(1.28+r)];
    f.tube([stem,tip],(k)=>.105-.052*k,low?4:6,fabric(b));
    f.egg(tip,[.077,.089,.077],fabric(j%5 ? b : "#ffd091"),low?5:7,4);
  }
  f.tube(loop(low?15:23,(a0)=>[Math.sin(a0)*1.32,.38,Math.cos(a0)*1.31]),.041,5,fabric("#7c86bb"),true);
}

function sponge(f: Forge, s: Solid, i:number, low:boolean):void {
  const [x,,z]=s.pos, family=i%2 ? ["#8ebda6","#bcddae","#375572"] : ["#dbab72","#f2c18a","#865b85"];
  f.place(spot(x,0,z,i*.8));
  for (const [j,[a,b,high,r]] of [[-.55,.07,3.9,.58],[.45,-.35,3.1,.53],[.1,.6,2.18,.58]].entries()) {
    const origin=spot(x,0,z,i*.8), tube=origin.clone().multiply(spot(a,0,b,0,1,0,(j-1)*.14));
    const n=low ? 11 : 18;
    f.place(tube).lathe([[.05,.09],[r*.78,.11],[r*.81,high*.58],[r,high-.33],[r*1.04,high-.12],[r*.92,high],[r*.65,high-.1],[r*.60,high-.25]],n,(k)=>fabric(k>3?family[1]:family[0]));
    f.egg([0,high-.28,0],[r*.61,.10,r*.61],fabric(family[2]),n,4);
    for (let k=0;k<(low?4:8);k++) {
      const a0=k*2.26, y=.38+(k*.41)%(high-.52), rr=r*(.76+y/high*.24);
      f.egg([Math.sin(a0)*rr,y,Math.cos(a0)*rr],[.081,.063,.081],fabric(family[k%2?1:2]),5,4);
    }
  }
}

function starFish(f: Forge, x: number, z:number, scale:number, turn:number, tint:string, low:boolean):void {
  f.place(spot(x,.12,z,turn,scale));
  f.egg([0,0,0],[.34,.17,.34],fabric(tint),low?8:12,6);
  for (let i=0;i<5;i++) {
    const a=i*TAU/5, sx=Math.sin(a), cz=Math.cos(a);
    f.tube([[sx*.16,.035,cz*.16],[sx*.53,0,cz*.53],[sx*.80,-.04,cz*.8]],(k)=>.19-k*.12,low?5:7,fabric(tint));
    if (!low) f.egg([sx*.41,.12,cz*.41],[.042,.041,.044],fabric("#ffdca4"),5,4);
  }
}

function seaweed(f: Forge, x:number, z:number, root:number, low:boolean):void {
  const colors=["#28797d","#3d9a96","#6db7a5","#3b808a"];
  const count=low?3:5, rows=low?8:13;
  for (let j=0;j<count;j++) {
    const turn=root+j*1.64, h=4.1+(((j*3+root)*.67)%1+1)%1*2.8, bend=(j%2?1:-1)*(.68+j*.13);
    f.place(spot(x+j*.28,0,z+(j%2)*.62,turn));
    const blade=(k:number,u:number,depth=0):V3=>{
      const width=(.05+Math.sin(Math.PI*k)**.72*.41)*(1-k*.30);
      return [bend*k*k+Math.sin(k*5.3+j)*.34+u*width,k*h,k*k*.77+Math.cos(k*7)*u*.12+depth];
    };
    const ribbon=(width:number,depth:number,col:string)=>f.net(Array.from({length:rows+1},(_,i)=>[-width,0,width].map((v)=>blade(i/rows,v,depth))), (i)=>fabric(col,(i/rows)**1.3));
    ribbon(1,0,colors[j%colors.length]);
    if (!low) ribbon(.09,.027,colors[(j+1)%colors.length]);
  }
}

export function createReef(spec: WorldSpec, low: boolean) {
  const f = new Forge(.85, low), fronds = new Forge(.95,low);
  spec.solids.forEach((s,i)=>{
    if(s.look==="coral")coral(f,s,i,low);
    if(s.look==="urchin")urchin(f,s,i,low);
    if(s.look==="sponge")sponge(f,s,i,low);
  });
  for(const [i,[x,z]] of [[-10,-20.2],[-18,-14],[11.6,-20.4],[18,-11],[-18,7],[18,8],[-20,0],[20,0]].entries())seaweed(fronds,x,z,i*.79,low);
  for(let i=0;i<28;i++){
    const a=i*TAU/28,r=23.1+(i%4)*1.55,x=Math.sin(a)*r,z=Math.cos(a)*r;
    const pad=(i%3),high=.6+i%5*.23;
    f.place(spot(x,0,z,a));
    f.egg([0,high*.51,0],[2.2+(i%4)*.52,high,1.5+(i%3)*.62],fabric(["#3b7998","#386d94","#437e9b"][pad]),low?10:16,low?6:9,.69);
    if(i%3===0) f.egg([1,.25,.88],[.72,.33,.65],fabric(["#5a8aa6","#4c87a3","#68a1a7"][pad]),low?7:11,6,.81);
  }
  for(const [i,[x,z]] of [[-5.7,7.8],[8.3,8.1],[-8.9,-8.1],[7.9,-11.4],[8.6,2.3],[-7.9,2.2],[-4.2,-12.4]].entries())starFish(f,x,z,.52+i%4*.20,i*.97,i%2?"#e698a0":"#e9b283",low);
  // Dark felt ripples behind the sandbank.
  for(let i=0;i<17;i++){
    const a=i*TAU/17, r=36+i%4*3;
    f.place(spot(Math.sin(a)*r,-.8,Math.cos(a)*r,a));
    f.egg([0,3.2,0],[7.9,3.8+i%4*1.12,4.3],fabric(i%2?"#2d6191":"#286d89"),low?9:15,low?6:10,.79);
  }
  // A school of sewn cut-outs far behind the hoop and jail.
  const fish = [[-.78,.03],[-.37,.32],[.18,.29],[.48,.11],[.91,.31],[.80,-.21],[.43,-.04],[.08,-.24],[-.39,-.18]] as const;
  for(let i=0;i<(low?8:15);i++){
    const a=(i*.41-.22),r=28+i%4*2.1, shade=i%4?"#559ca9":"#6fa5bc";
    f.place(spot(Math.sin(a)*r,6.1+i%5*1.2,-Math.cos(a)*r,-a,(.64+(i%4)*.17),0,.1*Math.sin(i)));
    f.press(fish,.048,fabric(shade),fabric(SAND),true);
    f.egg([-.4,.067,.049],[.029,.028,.023],fabric("#95bec3"),5,4);
  }
  const rocks = new Mesh(f.done(),felt()), kelp = new Mesh(fronds.done(),felt(true)), floor = new Mesh(new CircleGeometry(84, low?66:105).rotateX(-Math.PI/2),sand());
  rocks.name="reef plush corals"; kelp.name="reef ribbon kelp"; floor.name="reef velvet sea bed";
  return { rocks,kelp,floor,dispose(){for(const mesh of [rocks,kelp,floor]){mesh.geometry.dispose();mesh.material.dispose();}} };
}
