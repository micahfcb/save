import { BoxGeometry,CylinderGeometry,RingGeometry,TorusGeometry, Group, Matrix4 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";
import { mural } from "./mural.ts";
const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44;
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const DARK="#251831", PAPER="#ffefd0", GOLD="#ffc258",BLUE="#319ffa",RED="#c71f54", MINT="#06ba96";
  const canvas=mural();
  canvas.mesh.position.set(0,3.4,-10.7);
  mesh.add(canvas.mesh);
  const disk=new CylinderGeometry(1,1,.054,n);
  const lamp=part("Outline light",[
    {shape:disk,size:[1.18,.6,1.18],color:PAPER,glow:.92},
    {shape:new RingGeometry(1.22,1.4,n),turn:flat,color:GOLD,glow:.8},
    ...Array.from({length:12},(_,i):Piece=>{
      const a=i*Math.PI/6;
      return {shape:cube,size:[.085,.04,i%2?.43:.24],turn:[0,a,0],at:[1.72*Math.sin(a),.017,1.72*Math.cos(a)],color:GOLD,glow:.8};
    }),
  ],4);
  const shade=part("The missing outline",[
    {shape:disk,size:[.89,.36,1.06],color:DARK},
    ...[-1,1].flatMap<Piece>(x=>[
      {shape:cube,at:[.67*x,.024,-.69],size:[.51,.041,.66],turn:[0,-.46*x,0],color:DARK},
      {shape:disk,at:[.29*x,.04,.03],size:[.14,.42,.26],color:PAPER,glow:.76},
      {shape:disk,at:[.43*x,.028,.8],size:[.26,.6,.33],color:DARK},
    ]),
    {shape:disk,at:[0,.043,.49],size:[.24,.38,.12],color:PAPER},
  ],4);
  const spool=part("Spindle",[
    {shape:new CylinderGeometry(.95,.95,1.3,n),at:[0,.76,0],color:DARK},
    ...[.16,1.41].map<Piece>(y=>({shape:disk,size:[1.23,3.5,1.23],at:[0,y,0],color:GOLD})),
    ...[RED,GOLD,MINT,BLUE].map<Piece>((color,i)=>({shape:disk,size:[1.08,4.32,1.08],at:[0,.396+i*.267,0],color})),
    {shape:disk,size:[.7,1,.7],at:[0,1.54,0],color:DARK},
    {shape:cube,at:[0,1.63,.42],size:[.21,.17,1.18],color:PAPER},
    {shape:disk,size:[.17,7,.17],at:[0,1.82,.85],color:RED},
  ]);
  const pigments=[RED,"#f27432",GOLD,MINT,BLUE,"#9646ce"];
  const stops=pigments.map(color=>part("Colour swatch",[
    {shape:disk,size:[.74,1,.74],color},
    {shape:new RingGeometry(.73,.8,12),at:[0,.035,0],turn:flat,color:DARK},
    ...[-1,1].map<Piece>(x=>({shape:cube,size:[.16,.04,.5],at:[.125*x,.059,0],turn:[0,x*.72,0],color:PAPER})),
  ]));
  const halo=part("Next stop",[
    {shape:new RingGeometry(.87,1.05,n),turn:flat,color:GOLD,glow:.66},
    {shape:new RingGeometry(1.06,1.1,n),turn:flat,color:DARK},
  ]);
  const plate=part("Woodblock press",[
    {shape:cube,size:[1.41,.51,1.25],at:[0,.27,0],color:DARK},
    {shape:cube,size:[1.42,.17,1.28],at:[0,.48,0],color:GOLD},
    {shape:cube,size:[1.31,.18,1.12],at:[0,.6,0],color:RED},
    ...[-1,0,1].map<Piece>(i=>({shape:cube,size:[.15,.045,.84],at:[.3*i,.7,0],turn:[0,.33,0],color:PAPER})),
    {shape:new TorusGeometry(.32,.077,6,14,Math.PI),at:[0,.58,.61],color:MINT},
  ],2);
  const frame=part("Return to the gallery",[
    {shape:cube,size:[8.62,5.62,.26],at:[0,0,-.23],color:DARK},
    ...[-1,1].flatMap<Piece>(s=>[
      {shape:cube,size:[8.56,.26,.28],at:[0,s*2.63,-.03],color:GOLD},
      {shape:cube,size:[.26,5.34,.28],at:[s*4.13,0,-.03],color:GOLD},
      ...[-1,1].map<Piece>(d=>({shape:cube,size:[.42,.42,.18],turn:[0,0,.785],at:[s*4.14,d*2.65,.14],color:PAPER})),
    ]),
  ]);

  function show(s:GameState,t:number){
    const b=s.boss?.id==="emptyframe"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0||!!b?.x.mural;
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }
    const progress=b?.x.mural??0;
    canvas.show(s.setup.joined,progress);
    frame.mesh.visible=progress>0;
    if(progress>0)frame.show([{pos:[0,3.4,-10.7]}]);
    draw(lamp,"lamp",(v,m)=>m.makeRotationY(t*.43));
    draw(shade,"shadow",(v,m)=>m.makeScale(1+.07*Math.sin(6*t),1,1-.07*Math.sin(6*t)));
    draw(spool,"spool",(v,m)=>m.makeRotationY(-(b?.x.turn??0)));
    const loop=p.filter(v=>v.id==="loop");
    stops.forEach((mark,i)=>{
      const v=loop[i];
      mark.mesh.visible=!!v;
      if(v)mark.show([v],(_,m)=>m.makeScale(1,v.act==="done"?.56:1,1));
    });
    const next=loop.find(v=>v.act==="next");
    halo.mesh.visible=!!next;
    if(next)halo.show([next],(_,m)=>m.makeScale(1+.08*Math.sin(7*t),1,1+.08*Math.sin(7*t)).setPosition(0,.07,0));
    draw(plate,"plate");
  }
  return {mesh,show,printInFrame:canvas.printInFrame,dispose(){canvas.dispose();for(const o of all)o.dispose();mesh.clear();}};
}
