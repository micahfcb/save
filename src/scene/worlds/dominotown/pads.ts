import { CircleGeometry,BoxGeometry,CylinderGeometry,RingGeometry,TorusGeometry, Group, Matrix4, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";

const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44,one=new Vector3();
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  // Every domino pivots on its foot. The left and right faces still show dots after the fall.
  const INK="#131d2c",IVORY="#fff1be",EMBER="#da422f",GOLD="#ffbc45",MINT="#38e99f";
  const dot=new CircleGeometry(.086,low?7:12);
  const domino=(color:string,pips:string):Piece[]=>{
    const p:Piece[]=[
      {shape:cube,size:[.92,1.85,.37],at:[0,.925,0],color},
      {shape:cube,size:[.94,.049,.396],at:[0,.925,0],color:pips},
    ];
    for(const side of [-1,1]){
      for(const [x,y] of [[0,.47],[-.23,1.62],[.23,1.15]]){
        p.push({shape:dot,at:[x,y,.189*side],turn:[0,side<0?Math.PI:0,0],color:pips});
      }
    }
    return p;
  };
  const line=part("Ivory dominoes",domino(IVORY,INK),24);
  const starter=part("First push",domino(EMBER,IVORY),4);
  const spare=part("Bridge",domino(GOLD,INK),4);
  const holes=part("Missing domino",[
    {shape:cube,size:[1.2,.048,.76],at:[0,.036,0],color:MINT,glow:.54},
    {shape:cube,size:[.93,.06,.49],at:[0,.047,0],color:INK},
  ],4);
  const pivot=part("Switch track",[
    {shape:new CylinderGeometry(1.5,1.56,.086,n),at:[0,-.014,0],color:INK},
    {shape:new RingGeometry(1.24,1.46,n),turn:flat,at:[0,.04,0],color:GOLD},
    {shape:cube,size:[.28,.05,2.31],at:[0,.04,0],color:MINT},
    ...[-1,1].map<Piece>(s=>({shape:cube,size:[.22,.08,.76],turn:[0,-s*.79,0],at:[s*.22,.052,.98],color:MINT})),
  ]);
  const pitch=new Matrix4();
  function fall(v:{act:string;t:number;dur:number},m:Matrix4){
    const k=v.act==="down"?1:v.act==="fall"?Math.min(1,v.t/Math.max(.01,v.dur))**1.25:0;
    return m.makeRotationY(Math.PI).multiply(pitch.makeRotationX(k*Math.PI*.5)).setPosition(0,k*.18,0);
  }
  function show(s:GameState,t:number){
    const b=s.boss?.id==="dom"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }
    draw(line,"tile",fall);
    draw(spare,"spare",fall);draw(starter,"start",fall);
    draw(holes,"gap",(v,m)=>m.makeScale(1+.088*Math.sin(5*t),1,1));
    draw(pivot,"pivot",(v,m)=>m.makeRotationY(Math.PI));
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

