/** The places Peely sticks, with distinctly printed release paper on each page. */
import { Group,Mesh } from "three";
import type { Boss,V3 } from "../../../contract.ts";
import { PEELY_PAGES } from "../../../worlds/stickerbook.ts";
import { Forge,spot } from "../racetrack/forge.ts";
import { badge,round } from "./decor.ts";
import { ink,stock } from "./paper.ts";

const COLORS=[
  {sheet:"#e8b6cf",edge:"#9a599e",print:"#a65d95",pale:"#ffedcc"},
  {sheet:"#a0d8d0",edge:"#5a95a2",print:"#5babb1",pale:"#e2ffdf"},
  {sheet:"#b2aed9",edge:"#65589c",print:"#786aba",pale:"#e9dafa"},
];
const CREAM="#fff1d9", GOLD="#f9cf73";
const flat=(n:number,w:number,h:number,e=.46):[number,number][]=>round(n,a=>{
  const x=Math.cos(a),y=Math.sin(a);
  return [Math.sign(x)*Math.abs(x)**e*w,Math.sign(y)*Math.abs(y)**e*h,0];
}).map(([x,y])=>[x,y]);

function emblem(i:number):[number,number][]{
  if(i===0)return badge(4,.47,.39);
  if(i===1)return round(28,a=>{
    const r=.34+.10*Math.cos(a*5);return [r*Math.cos(a),r*Math.sin(a),0];
  }).map(([x,y])=>[x,y]);
  const n=18,moon:[number,number][]=[];
  for(let k=0;k<=n;k++){const a=k*Math.PI*1.66/n+.70;moon.push([Math.cos(a)*.47,Math.sin(a)*.47]);}
  for(let k=n-1;k>0;k--){const a=k*Math.PI*1.66/n+.70;moon.push([Math.cos(a)*.31+.16,Math.sin(a)*.46]);}
  return moon;
}

export function createPages(low:boolean){
  const root=new Group(),n=low?22:40,foot=new Forge(0,low),marks=new Forge(0,low);
  const plates=PEELY_PAGES.map(([x,_y,z],i)=>{
    const c=COLORS[i],page=new Forge(0,low);
    for(let k=0;k<3;k++){
      foot.place(spot(x+(k-1)*.066,2.05+k*.032,z-.70+k*.10,0,1,0,(k-1)*.039));
      foot.press(flat(n,2.37+k*.033,2.12+k*.019),.14,ink(k===2?c.edge:k===1?CREAM:c.print),ink(c.print),true);
    }
    page.place(spot(x,2.05,z-.214));
    page.press(flat(n,2.40,2.10),.052,ink(c.sheet),ink(c.edge),true);
    const edge=flat(n,2.29,1.987).map(([u,v]):V3=>[u,v,.072]);
    page.tube(edge,.018,5,ink(c.pale,1),true);
    // A printed release outline is visible on empty sheets and behind the pulled vinyl.
    page.place(spot(x,1.85,z-.153));
    const silhouette=flat(n,1.81,1.68,.625);
    page.press(silhouette,0,ink(i===0?"#ce8cb6":i===1?"#79c1ba":"#928aca"));
    for(let k=0;k<silhouette.length;k+=2){
      const [u,v]=silhouette[k],[u2,v2]=silhouette[(k+1)%silhouette.length];
      page.tube([[u,v,.010],[u*.36+u2*.64,v*.36+v2*.64,.010]],.016,5,ink(c.pale),false);
    }
    for(const side of [-1,1]){
      for(let j=0;j<3;j++){
        page.place(spot(x+side*(1.82+j*.11),2.88+j*.16,z-.139,0,1,0,j*.57));
        page.press(badge(4,.076+(j%2)*.046,.35),.006,ink(j===1?CREAM:c.print,1));
      }
    }
    page.place(spot(x,1.85,z-.131));page.press(emblem(i),0,ink(c.pale,1));
    // The raised index tabs have a distinct silhouette for each backing.
    foot.place(spot(x+1.42,4.12,z-.433,0,1,0,-.11));
    foot.press(flat(low?12:20,.62,.37,.40),.107,ink(c.edge,1),ink(c.pale),true);
    foot.place(spot(x+1.42,4.12,z-.315,0,[.55,.55,1],0,-.11));
    foot.press(emblem(i),.011,ink(CREAM,3));
    marks.place(spot(x-1.91,.38,z-.144));
    marks.press(badge(4,.167,.35),.009,ink(GOLD,1));
    const mesh=new Mesh(page.done(),stock());
    mesh.name=["rose release page","mint release page","lilac release page"][i];
    return mesh;
  });
  const stacks=new Mesh(foot.done(),stock()),imprint=new Mesh(marks.done(),stock());
  stacks.name="stitched backing pages and foil index tabs";imprint.name="printed corner marks";
  root.add(stacks,imprint,...plates);root.name="three places to peel";
  return {
    root,
    frame(b:Boss|null,time:number){
      for(const [i,m] of plates.entries()){
        const current=b?.stage===i+1,open=!!b&&b.stage>i+1;
        m.material.uniforms.uPaperLight.value=current?.21+.11*Math.sin(time*2.1):open?.06:0;
      }
    },
    dispose(){for(const m of [stacks,imprint,...plates]){m.geometry.dispose();m.material.dispose();}root.clear();},
  };
}
