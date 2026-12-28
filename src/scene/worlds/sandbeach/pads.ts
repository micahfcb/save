import { BoxGeometry,CylinderGeometry,RingGeometry,DodecahedronGeometry,TorusGeometry, Group, Matrix4 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";

const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44;
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const SUN="#ffd665",CLAY="#c68a47",CREAM="#ffeeae",WET="#875531",RED="#ef4e3e";
  const WATER="#19b5c7",DEEP="#125483",MILK="#ebfff7";
  const lump=new DodecahedronGeometry(1,0);
  const pail:Piece[]=[
    {shape:new CylinderGeometry(.5,.34,.86,12),color:RED},
    {shape:new CylinderGeometry(.505,.485,.075,12),at:[0,.41,0],color:CREAM},
    {shape:new CylinderGeometry(.444,.444,.05,12),at:[0,.44,0],color:WET},
    {shape:new CylinderGeometry(.46,.43,.14,12),at:[0,.08,0],color:SUN},
    {shape:new TorusGeometry(.51,.048,5,12,Math.PI),at:[0,.23,0],color:DEEP},
  ];
  const bucket=part("Beach pail",pail);
  const sand=part("Loose sand",[
    {shape:lump,size:[.97,.45,.92],at:[0,.16,0],color:SUN},
    {shape:lump,size:[.52,.33,.45],at:[.31,.42,.07],color:CREAM},
    {shape:lump,size:[.31,.22,.25],at:[-.63,.12,.46],color:CLAY},
    {shape:new RingGeometry(.93,1.01,n),at:[0,.025,0],turn:flat,color:CREAM},
  ],4);
  const fill=part("Scoop",[{shape:lump,size:[.51,.23,.49],at:[0,.466,0],color:SUN}]);
  const spade=part("Digging spade",[
    {shape:cube,size:[.61,.68,.105],at:[0,.05,0],color:DEEP},
    {shape:cube,size:[.52,.49,.13],at:[0,.077,0],color:WATER},
    {shape:cube,size:[.12,1.1,.13],at:[0,.82,0],color:RED},
    {shape:new TorusGeometry(.21,.069,5,8),at:[0,1.48,0],color:SUN},
  ]);
  const battlement:Piece[]=[
    {shape:cube,size:[3.15,.87,1],at:[0,.435,0],color:CLAY},
    {shape:cube,size:[3.16,.17,1.01],at:[0,.78,0],color:SUN},
    ...[-1,0,1].map<Piece>(x=>({shape:cube,size:[.66,.33,.93],at:[x*1.16,1,0],color:CREAM})),
    ...[-1,1].map<Piece>(x=>({shape:lump,size:[.23,.16,.11],at:[x*.65,.42,.5],color:RED})),
  ];
  const wall=part("Printed sand",battlement,4);
  const mold=part("Where to print",[
    {shape:cube,size:[3.19,.07,1.12],at:[0,.039,0],color:CREAM,glow:.6},
    {shape:cube,size:[3,.08,.9],at:[0,.045,0],color:WET},
    {shape:new RingGeometry(.28,.38,14),at:[0,.094,0],turn:flat,color:SUN,glow:.6},
  ],4);
  const trail=part("Dig here",[
    {shape:cube,size:[.15,.052,.69],at:[0,.011,0],color:CREAM,glow:.46},
    ...[-1,1].map<Piece>(x=>({shape:cube,size:[.114,.051,.39],turn:[0,x*.85,0],at:[x*.14,.013,-.19],color:CREAM})),
  ],18);
  const trench=part("Trench",[
    {shape:cube,size:[.79,.067,1.04],color:WET},
    ...[-1,1].map<Piece>(x=>({shape:cube,size:[.1,.12,1.07],at:[x*.4,.035,0],color:CLAY})),
  ],18);
  const river=part("Channel",[
    {shape:cube,size:[.72,.132,1.06],color:WATER},
    {shape:cube,size:[.41,.14,.11],at:[.09,.005,.12],color:MILK},
  ],18);
  const shelter=part("Safe here",[
    {shape:new RingGeometry(.77,.96,n),turn:flat,color:"#47ee8a",glow:.6},
    {shape:cube,size:[.66,.08,.2],turn:[0,.8,0],at:[.12,0,0],color:MILK},
    {shape:cube,size:[.41,.08,.2],turn:[0,-.8,0],at:[-.21,0,.1],color:MILK},
  ]);
  const sea=part("Surf",[
    {shape:cube,size:[14.2,.06,.48],color:WATER},
    ...Array.from({length:16},(_,i):Piece=>({shape:lump,size:[.67,.14,.31],at:[(i-7.5)*.88,.04,.08*Math.sin(i*4)],color:MILK})),
  ]);
  const wave=part("Breaker",[
    {shape:lump,size:[1.3,.62,.64],at:[0,.43,0],color:WATER},
    {shape:cube,size:[1.97,.39,.84],at:[0,.21,0],color:DEEP},
    {shape:lump,size:[1,.25,.37],at:[-.33,.91,-.18],color:MILK},
    {shape:lump,size:[.6,.24,.36],at:[.57,.76,-.23],color:MILK},
  ],7);
  const crab=part("Sand thief",[
    {shape:lump,size:[.51,.32,.4],color:RED},
    ...[-1,1].flatMap<Piece>(x=>[
      {shape:lump,size:[.28,.29,.22],at:[x*.63,.18,-.26],color:RED},
      {shape:lump,size:.13,at:[x*.21,.31,-.14],color:CREAM},
      {shape:lump,size:.066,at:[x*.21,.34,-.225],color:DEEP},
      ...[-1,0,1].map<Piece>(z=>({shape:cube,size:[.43,.07,.08],at:[x*.42,-.12,z*.23],turn:[0,-z*x*.54,-x*.48],color:RED})),
    ]),
  ]);
  const gull=part("Gull",[
    {shape:lump,size:[.21,.2,.42],color:MILK},
    {shape:lump,size:[.11,.07,.2],at:[0,.06,-.42],color:SUN},
    ...[-1,1].map<Piece>(x=>({shape:lump,size:[.54,.085,.27],turn:[0,-.2*x,.43*x],at:[x*.55,.21,0],color:MILK})),
  ]);

  function show(s:GameState,t:number){
    const b=s.boss?.id==="sultan"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off"&&v.act!=="empty");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }
    draw(bucket,"bucket",(v,m)=>m.makeRotationZ(v.act==="flip"?v.dur:0));
    draw(fill,"bucket",(v,m)=>m.makeScale(1,v.act==="full"?1:.0001,1).setPosition(0,v.act==="full"?0:-6,0));
    draw(spade,"spade",(v,m)=>m.makeRotationX(v.act==="drag"?.46*Math.sin(t*9):-.17));
    draw(sand,"sand");
    const thief=p.find(v=>v.id==="crab"&&v.act==="carry");
    if(thief){
      const heaps=p.filter(v=>v.id==="sand");
      heaps.push(thief);
      sand.mesh.count=heaps.length;
      sand.show(heaps,(v,m)=>v===thief?m.makeScale(.51,.6,.51).setPosition(0,.26,0):m);
    }
    draw(wall,"wall",(v,m)=>m.makeScale(1,v.act==="print"?Math.max(.001,b?.x.print??Math.min(1,v.t/.54)):1,1).setPosition(0,v.act==="mold"?-4:0,0));
    draw(mold,"wall",(v,m)=>m.setPosition(0,v.act==="mold"?.01+.009*Math.sin(5*t):-4,0));
    draw(trail,"channel",(v,m)=>m.makeScale(1,1,v.dur).setPosition(0,v.act==="trace"?.05:-4,0));
    draw(trench,"channel",(v,m)=>m.makeScale(1,1,v.dur).setPosition(0,v.act==="trace"?-4:.03,0));
    draw(river,"channel",(v,m)=>m.makeScale(1,1,v.dur).setPosition(0,v.act==="wet"?.049:-4,0));
    draw(crab,"crab",(v,m)=>m.makeRotationZ(.09*Math.sin(19*t)));
    draw(gull,"gull",(v,m)=>m.makeRotationZ(.19*Math.sin(4*t)).setPosition(0,.15*Math.sin(5*t),0));
    draw(shelter,"shelter",(v,m)=>m.makeScale(1+.09*Math.sin(t*5),1,1+.09*Math.sin(t*5)).setPosition(0,.06,0));
    draw(sea,"foam",(v,m)=>m.makeScale(1,v.act==="warn"?2.6+Math.sin(t*8):1,1).setPosition(0,.065,.1*Math.sin(2*t)));
    draw(wave,"wave",(v,m,i)=>m.makeScale(1,v.act==="stop"?Math.max(.001,1-v.t/.76):.9+.14*Math.sin(6*t+i),1));
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

