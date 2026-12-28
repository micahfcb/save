import { BoxGeometry,CylinderGeometry,RingGeometry,Mesh,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,AdditiveBlending, Group, Matrix4 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";
export const INKS=["#49eddb","#ff5587","#ffcb37","#b5a0ff"];
const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?16:44;
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const INK="#0c162c",WHITE="#fff6d2",GOLD="#e6ae52";
  const disk=new CylinderGeometry(1,1,.038,n),edge=new RingGeometry(1.01,1.13,n);
  // A circle, kite, triangle and pair of bars match the seal under the tail.
  function symbol(i:number,color:string,y:number):Piece[]{
    const mark={color,glow:.86};
    if(i===0)return [{shape:new RingGeometry(.31,.55,n),at:[0,y,0],turn:flat,...mark}];
    if(i===1)return [{shape:cube,size:[.76,.028,.76],turn:[0,.785,0],at:[0,y,0],...mark}];
    if(i===2)return [{shape:new CylinderGeometry(.66,.66,.025,3),at:[0,y,0],turn:[0,Math.PI,0],...mark}];
    return [-1,1].map(x=>({shape:cube,size:[.245,.03,.94],at:[.25*x,y,0],...mark}));
  }
  const lamps=INKS.map((color,i)=>part("Switch "+i,[
    {shape:disk,at:[0,.041,0],size:[1.32,2,1.32],color:INK},
    {shape:disk,at:[0,.09,0],size:[1.19,1,1.19],color},
    {shape:edge,turn:flat,at:[0,.117,0],color:WHITE,glow:.65},
    {shape:disk,at:[0,.12,0],size:[.83,.55,.83],color:INK},
    ...symbol(i,color,.151),
    ...[-1,1].map<Piece>(x=>({shape:cube,size:[.37,.09,.09],at:[x*.112,.18,-.9],turn:[0,x*.63,0],color:WHITE,glow:.7})),
  ],2));
  const seal=INKS.map((color,i)=>part("Borrowed colour "+i,[
    {shape:disk,at:[0,.06,0],size:[1.6,1,1.55],color},
    {shape:disk,at:[0,.081,0],size:[1.46,1,1.42],color:INK},
    ...symbol(i,color,.12),
  ]));
  const panel=part("Expose the silhouette",[
    {shape:cube,size:[19,.045,3.6],at:[0,.021,0],color:"#bfa987"},
    {shape:cube,size:[18.78,.02,3.38],at:[0,.05,0],color:"#f3dfb7"},
    ...[-1,1].map<Piece>(z=>({shape:cube,at:[0,.064,1.55*z],size:[18.25,.01,.048],color:INK})),
  ]);
  const bow=(tone:string,trim:string):Piece[]=>[
    {shape:disk,at:[0,.081,0],size:[1.45,.66,1.45],color:trim},
    {shape:disk,at:[0,.101,0],size:[1.33,.57,1.33],color:WHITE},
    ...[-1,1].map<Piece>(s=>({shape:new CylinderGeometry(.71,.71,.02,3),turn:[0,s*Math.PI*.5,0],at:[s*.63,.132,0],color:tone})),
    ...[-1,1].map<Piece>(s=>({shape:cube,size:[.29,.031,.79],at:[s*.32,.127,.53],turn:[0,s*.52,0],color:tone})),
    {shape:disk,size:[.32,1,.32],at:[0,.16,0],color:tone},
  ];
  const shadows=[part("First bow",bow(INK,"#08545b")),part("Second bow",bow("#511445","#c93969"))];
  const pin=part("Stand between both bows",[
    {shape:new RingGeometry(.54,.675,n),turn:flat,color:GOLD,glow:.76},
    ...[-1,1].map<Piece>(s=>({shape:disk,size:[.11,.7,.23],at:[.17*s,.021,.097*s],color:INK})),
  ]);
  // Project the spotlight onto the floor. Keep the center transparent over moving feet.
  const beams=INKS.map(color=>{
    const shape=new BufferGeometry();
    shape.setAttribute("position",new Float32BufferAttribute([
      -.23,.165,0,.23,.165,0,1.65,.165,-1,
      -.23,.165,0,1.65,.165,-1,-1.65,.165,-1,
    ],3));
    const light=new Mesh(shape,new MeshBasicMaterial({color,opacity:.42,transparent:true,depthWrite:false,blending:AdditiveBlending}));
    light.visible=false;
    mesh.add(light);
    return light;
  });

  function show(s:GameState,t:number){
    const b=s.boss?.id==="cammy"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }
    draw(panel,"panel");
    const target=b?.pos, pigment=b?.x.pigment;
    lamps.forEach((lamp,i)=>{
      const id="lamp"+i,src=p.find(v=>v.id===id);
      draw(lamp,id,(v,m)=>m.makeRotationY(v.heading).setPosition(0,v.act==="lit"?.067:0,0));
      // createMany already applies -heading. Keep the switch marks facing the camera.
      const glowing=src&&["lit","sweep","blend","beam"].includes(src.act);
      const light=beams[i];
      light.visible=!!glowing;
      if(src&&glowing){
        const [x,,z]=src.pos;
        const length=target?Math.hypot(target[0]-x,target[2]-z)-.36:src.dur||9;
        light.position.set(x,0,z);
        light.rotation.y=-src.heading;
        light.scale.set(1,1,length);
        light.material.opacity=src.act==="blend"?.14:.46+.08*Math.sin(8*t);
      }
      const mark=seal[i];
      mark.mesh.visible=!!target&&i===pigment;
      if(mark.mesh.visible&&target)mark.show([{pos:[target[0],0,target[2]+1.55]}]);
    });
    shadows.forEach((shape,i)=>draw(shape,"shadow"+i,(v,m)=>m.makeRotationY(v.heading).setPosition(0,.046*i,0)));
    const a=p.find(v=>v.id==="shadow0"),d=p.find(v=>v.id==="shadow1");
    pin.mesh.visible=!!(a&&d);
    if(a&&d)pin.show([{pos:[(a.pos[0]+d.pos[0])/2,.35,(a.pos[2]+d.pos[2])/2]}],
      (_,m)=>m.makeScale(1+.12*Math.sin(5*t),1,1+.12*Math.sin(5*t)));
  }
  return {mesh,show,dispose(){
    for(const o of all)o.dispose();
    for(const l of beams){l.geometry.dispose();l.material.dispose();}
    mesh.clear();
  }};
}
