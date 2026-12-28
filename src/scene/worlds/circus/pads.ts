import { BoxGeometry,CylinderGeometry,RingGeometry,SphereGeometry,TorusGeometry, Group, Matrix4, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import { createMany, type Many } from "../../bricks/many.ts";
import { juggle, JUGGLE_RADIUS } from "../../bosses/balance/model.ts";
const flat=[-Math.PI/2,0,0] as const;
export function createPads(low:boolean){
  const mesh=new Group(), all:Many[]=[], cube=new BoxGeometry(),n=low?24:44,one=new Vector3();
  function part(name:string,p:Piece[],count=1){
    const g=createMany(piecesOf(p),matte(),count);
    g.mesh.name=name;mesh.add(g.mesh);all.push(g);return g;
  }
  const BLUE="#1b3350",TEAL="#087478",PAPER="#ffefc3",RED="#e04a37",GOLD="#ffc359";
  const ball=createMany(juggle(!low),matte({gloss:.14}),1);
  mesh.add(ball.mesh);all.push(ball);
  // A printed rosette on a shallow brass cymbal. Local +X is downhill for negative tilt.
  const petal:Piece[]=[
    {shape:new CylinderGeometry(6.85,6.68,.27,n),at:[0,-.15,0],color:BLUE},
    {shape:new RingGeometry(.3,6.56,n),turn:flat,color:PAPER},
    {shape:new RingGeometry(6.31,6.83,n),turn:flat,at:[0,.026,0],color:GOLD},
    {shape:new RingGeometry(5.99,6.27,n),turn:flat,at:[0,.029,0],color:RED},
    {shape:new RingGeometry(.69,1.03,n),turn:flat,at:[0,.036,0],color:TEAL},
  ];
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    petal.push({shape:new RingGeometry(1.05,5.97,low?3:6,1,a,.255),turn:flat,at:[0,.02,0],color:i%2?"#f3cd9c":"#efbd86"});
    petal.push({shape:cube,size:[.27,.04,.27],at:[6.55*Math.sin(a),.045,6.55*Math.cos(a)],turn:[0,a+.785,0],color:BLUE});
  }
  const plate=part("Ringmaster's plate",petal);
  const foot=part("Pivot",[
    {shape:new CylinderGeometry(.51,1.24,1,12),at:[0,-.5,0],color:TEAL},
    {shape:new RingGeometry(.87,1.36,n),turn:flat,at:[0,-.93,0],color:GOLD},
  ]);
  const stuffed=new SphereGeometry(1,low?10:18,low?5:10);
  const pillow=part("Striped cushion",[
    {shape:stuffed,size:[1.46,.41,1.36],color:RED},
    {shape:new TorusGeometry(1.38,.073,5,n),turn:flat,color:GOLD},
    ...[-.84,-.42,0,.42,.84].map<Piece>((x,i)=>({
      shape:stuffed,at:[x,.21,0],size:[.36,.26,1.31*Math.sqrt(1-x*x*.4)],color:i%2?RED:PAPER
    })),
  ],3);
  const flowers:Piece[]=[];
  for(let i=0;i<7;i++){
    const a=(i-3)*.26;
    flowers.push({shape:cube,size:[.068,1.83,.056],turn:[0,0,-a],at:[.89*Math.sin(a),.89*Math.cos(a),-.11],color:TEAL});
    flowers.push({shape:stuffed,at:[1.82*Math.sin(a),1.82*Math.cos(a),-.13],size:[.36,.38,.27],color:[RED,PAPER,"#da6691"][i%3]});
    flowers.push({shape:stuffed,at:[1.83*Math.sin(a),1.83*Math.cos(a),.14],size:[.15,.15,.12],color:GOLD});
  }
  const bouquet=part("Standing ovation",flowers);

  // A tiny strongman hiding in an enormous cast-iron weight.
  const burden:Piece[]=[
    {shape:new CylinderGeometry(.38,.66,.75,9),at:[0,.43,0],color:BLUE},
    {shape:new CylinderGeometry(.67,.69,.15,9),at:[0,.09,0],color:RED},
    {shape:new CylinderGeometry(.44,.44,.14,9),at:[0,.79,0],color:GOLD},
    {shape:stuffed,at:[0,1.14,0],size:[.42,.4,.4],color:"#f39971"},
    {shape:stuffed,at:[0,1.44,-.04],size:[.46,.24,.41],color:RED},
    {shape:cube,at:[0,1.35,.32],size:[.78,.066,.41],color:BLUE},
    {shape:stuffed,at:[0,1.14,.42],size:[.12,.1,.1],color:RED},
  ];
  for(const k of [-1,1]){
    burden.push(
      {shape:stuffed,at:[k*.15,1.25,.365],size:[.065,.094,.055],color:BLUE},
      {shape:stuffed,at:[k*.136,1.04,.386],size:[.176,.077,.086],turn:[0,0,-k*.24],color:BLUE},
      {shape:stuffed,at:[k*.54,.77,.01],size:[.23,.22,.23],color:RED},
      {shape:cube,at:[k*.116,.45,.53],size:[.28,.11,.083],turn:[0,0,-k*.54],color:PAPER}
    );
  }
  const weight=part("Heavyweight",burden);
  function show(s:GameState,t:number){
    const b=s.boss?.id==="balance"?s.boss:null;
    const p=((b?b.parts:s.idea?.parts)??[]).filter(v=>v.act!=="off");
    mesh.visible=p.length>0&&(!b||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    function draw(batch:Many,id:string,place?:(v:typeof p[number],m:Matrix4,i:number)=>Matrix4){
      const list=p.filter(v=>v.id===id);
      batch.mesh.count=Math.min(batch.mesh.instanceMatrix.count,list.length);
      batch.show(list,place);
    }

    draw(plate,"plate",(v,m)=>m.makeRotationZ(v.t));
    draw(foot,"pivot");
    draw(weight,"weight",(v,m)=>m.makeRotationZ(v.act==="slide"?v.t*7:.05*Math.sin(6*t)));
    draw(pillow,"pillow",(v,m)=>{
      const hit=v.act==="cushion"?.42*Math.sin(Math.PI*Math.min(1,v.t/.37)):0;
      return m.makeScale(1+hit*.3,1-hit,1+hit*.25);
    });
    draw(bouquet,"bouquet",(v,m)=>{
      const k=b?.x.bouquet??1;
      const s=Math.min(1,3*k);
      return m.makeRotationZ(-.41-Math.max(0,1-3.5*k)*Math.PI*2).scale(one.setScalar(.16+1.03*s))
        .setPosition(1.59*s,.58*s,.16);
    });
    draw(ball,"ball",(v,m)=>m.makeRotationZ(-(b?.x.spin??v.pos[0]/JUGGLE_RADIUS)));
  }
  return {mesh,show,dispose(){for(const o of all)o.dispose();mesh.clear();}};
}

