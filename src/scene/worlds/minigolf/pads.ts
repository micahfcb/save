/** A little wooden course. The flower shows where the sails will be at impact. */
import { BoxGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { createMany } from "../../bricks/many.ts";
import { matte } from "../../bricks/pieces.ts";

function mill(low:boolean){
  const p:Piece[]=[],box=new BoxGeometry();
  const hub=new CylinderGeometry(.29,.33,.3,low?10:20);
  p.push({shape:hub,turn:[Math.PI/2,0,0],color:"#e2a02d"});
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    function board(x:number,y:number,w:number,h:number,z:number,d:number,color:string){
      p.push({shape:box,at:[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y,z],
        turn:[0,0,a],size:[w,h,d],color});
    }
    board(1.06,0,2.12,.15,0,.18,"#a65e30");
    board(1.48,0,1.44,.51,0,.102,"#ffe49a");
    for(let j=0;j<4;j++)board(.82+.41*j,0,.064,.57,.06,.06,i%2?"#458980":"#be4c37");
    board(2.129,0,.14,.55,.04,.09,"#f15735");
  }
  return piecesOf(p);
}
export function createPads(low:boolean){
  const mesh=new Group(),box=new BoxGeometry(), p:Piece[]=[];
  const rig=jointed(10,{rim:.29,gloss:.28}), m=rig.bones;
  const board=(bone:number,x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>p.push({
    bone,shape:box,at:[x,y,z],size:[w,h,d],color,
  });
  const hoop=new TorusGeometry(.81,.065,4,low?16:26);
  p.push({bone:0,shape:hoop,turn:[Math.PI/2,0,0],color:"#fde27a",glow:.65});
  // The lowered deck leaves a slot across the track. The bridge rises flush.
  board(1,0,.012,-1.24,2.38,.02,1.42,"#15536a");
  for(const z of [-.57,-.285,0,.285,.57])board(2,0,0,z,2.38,.162,.258,"#e4a65e");
  p.push({bone:8,shape:new CylinderGeometry(.4,.53,.126,16),color:"#e9e0c7"});
  for(const sign of [-1,1]){
    board(2,sign*1.11,.106,0,.13,.17,1.42,"#ffd765");
    board(9,sign*1.25,.044,0,.083,.105,14.36,"#e7c289");
    board(9,sign*1.66,.019,0,.66,.035,14.36,"#3c7369");
    board(9,sign*2.03,.062,0,.082,.14,14.36,"#e7c289");
  }
  board(3,0,.21,0,1.51,1.31,.14,"#904d38");
  board(3,0,-.36,.055,1.58,.166,.14,"#ffd76c");
  // The launch spring clears the turning gable and the low return channel.
  for(const sign of [-1,1]){
    board(4,sign*.81,.148,-4.39,.112,.259,1.06,"#efa44b");
    board(4,sign*.81,.292,-4.74,.215,.06,.219,"#fff3cd");
    p.push({bone:4,shape:box,at:[sign*.26,.075,-4.39],turn:[0,-sign*.51,0],
      size:[.66,.04,.147],color:"#ffce47",glow:.46});
  }
  p.push({bone:4,shape:hoop,turn:[Math.PI/2,0,0],at:[0,3.17,-7.55],color:"#ffb748",glow:.26});
  board(5,0,.56,0,.066,1.17,.066,"#32594a");
  const petal=new SphereGeometry(1,low?7:12,low?4:7);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    p.push({bone:6,shape:petal,at:[.402*Math.cos(a),.402*Math.sin(a),0],
      turn:[0,0,a],size:[.306,.174,.086],color:j%2?"#fc874c":"#fef1a4"});
  }
  p.push({bone:6,shape:petal,size:[.225,.225,.138],at:[0,0,.08],color:"#86412a"});
  p.push({bone:7,shape:hoop,color:"#64ff94",glow:.85});
  const deck=new Mesh(piecesOf(p),rig.material);
  deck.frustumCulled=false;
  const sweep=createMany(piecesOf([
    {shape:new CylinderGeometry(.34,.39,.32,low?9:15),at:[0,.17,0],color:"#874934"},
    {shape:new BoxGeometry(.47,.18,1.42),at:[0,.29,-.69],color:"#f7d47b"},
    {shape:new BoxGeometry(.58,.206,.211),at:[0,.29,-1.28],color:"#247892"}
  ]),matte(),4);
  const rotors=createMany(mill(low),matte({gloss:.33}),4);
  const balls=createMany(piecesOf([
    {shape:new SphereGeometry(.3,low?10:17,low?6:12),color:"#fffffa"},
    {shape:new TorusGeometry(.276,.032,4,low?9:17),color:"#73bccf"}
  ]),matte(),4);
  mesh.add(deck,rotors.mesh,balls.mesh,sweep.mesh);
  function show(s:GameState,time:number){
    const b=s.boss,live=b?.id==="windy";
    const parts=((live?b.parts:s.idea?.parts)??[]).filter(p=>p.act!=="off");
    mesh.visible=parts.length>0&&(!live||!["dizzy","carried","flying","jailed"].includes(b.act));
    if(!mesh.visible)return;
    for(const v of m)v.makeScale(0,0,0).setPosition(0,-50,0);
    const practice=parts.filter(p=>p.id==="pad");
    sweep.mesh.count=practice.length;
    sweep.show(practice,(p,v)=>v.makeScale(1,p.act==="used"?.21:1,1));
    deck.visible=!!live;
    if(live)m[1].identity();
    for(const p of parts){
      const [x,y,z]=p.pos;
      if(p.id==="guide"){
        const k=p.act==="putt"?1.17+.07*Math.sin(9*time):1;
        m[0].makeScale(k,1,k).setPosition(x,.093,z);
      }
      if(p.id==="tee"){
        const end=z+.41;
        m[8].makeTranslation(x,.018,z);
        m[9].makeScale(1,1,(end+6.65)/14.36).setPosition(0,0,(end-6.65)/2);
      }
      if(p.id==="bridge"&&live)m[2].makeTranslation(x,-.35+.32*b.x.bridge,z);
      if(p.id==="door"&&live)m[3].makeTranslation(x-1.54*b.x.door,y,z);
      if(p.id==="roof")m[4].identity();
      if(p.id==="flower"){
        m[5].makeTranslation(x,y,z);
        m[6].makeRotationZ(p.heading).setPosition(x,y+1.16,z);
        if(p.act==="gap")m[7].makeTranslation(x,y+1.16,z);
      }
    }
    // The sail heading is a rotation in the plane of the blade.
    const sails=parts.filter(p=>p.id==="sail").map(p=>({pos:p.pos,angle:p.heading}));
    rotors.mesh.count=sails.length;
    rotors.show(sails,(p,v)=>v.makeRotationZ(p.angle));
    const shots=parts.filter(p=>p.id==="ball");
    balls.mesh.count=shots.length;
    balls.show(shots,(p,v)=>v.makeRotationX(p.act==="roll"?-p.t*22:0));
  }
  return {mesh,show,dispose(){
    deck.geometry.dispose();rig.material.dispose();balls.dispose();rotors.dispose();sweep.dispose();mesh.clear();
  }};
}
