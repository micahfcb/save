/** The padded wooden mallet always strikes a little scrap of the workshop floor. */
import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, Group, Mesh, RingGeometry, SphereGeometry, TorusGeometry,
} from "three";
import { createMany } from "../../bricks/many.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import type { V3 } from "../../../contract.ts";
import { WOOD } from "./model.ts";

const SIDE = [0,0,Math.PI/2] as const, FLAT = [-Math.PI/2,0,0] as const;
const STEEL = "#a7c5cc", PAD = "#d66c57", RED = "#a24d50";

export function mallet(fine = true) {
  const n = fine ? 28 : 9, peg = new CylinderGeometry(1,1,1,n), ball = new SphereGeometry(1,n,fine?17:6);
  const tor = new TorusGeometry(1,.10,fine?8:5,n), p:Piece[] = [
    { shape: peg, at:[0,-.72,0], size:[.107,1.34,.104], color:"#c38253" },
    { shape: new CapsuleGeometry(.127,.53,fine?4:2,n), at:[0,-1.16,0], color:WOOD.teal },
    { shape: ball, at:[0,-1.52,0],size:[.15,.086,.152],color:WOOD.brass },
    { shape: ball, at:[0,-.15,0],size:[.22,.252,.209],color:"#bb6646" },
    { shape: peg, size:[.376,1.18,.376], turn:SIDE, color:"#dba268" },
    { shape: peg, size:[.386,.369,.385], turn:SIDE, color:WOOD.amber },
  ];
  for (const side of [-1,1]) {
    const s=side;
    p.push(
      {shape:ball,at:[s*.614,0,0],size:[.21,.398,.397],color:PAD},
      {shape:peg,at:[s*.607,0,0],size:[.415,.148,.415],turn:SIDE,color:WOOD.pale},
      {shape:tor,at:[s*.67,0,0],size:[.377,.378,.37],turn:[0,Math.PI/2,0],color:RED},
      {shape:ball,at:[s*.749,0,0],size:[.073,.287,.288],color:"#f3a67b"},
      {shape:tor,at:[s*.365,0,0],size:[.387,.387,.32],turn:[0,Math.PI/2,0],color:WOOD.brass},
    );
  }
  for(let i=0;i<4;i++) {
    p.push({shape:tor,at:[0,-.96-i*.13,0],size:[.133,.134,.19],turn:FLAT,color:"#7cacaa"});
  }
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4,z=Math.cos(a),y=Math.sin(a);
    p.push({shape:ball,at:[-.12,y*.386,z*.386],size:[.074,.045,.045],color:WOOD.pale});
    p.push({shape:ball,at:[.116,y*.386,z*.386],size:[.074,.045,.045],color:WOOD.pale});
  }
  const mesh=new Mesh(piecesOf(p),matte({rim:.61,gloss:.46,tight:27}));
  mesh.name="Splinter's padded toy mallet";
  mesh.frustumCulled=false;
  return mesh;
}

export function offcut(fine = true) {
  const box=new BoxGeometry(), ball=new SphereGeometry(1,fine?18:7,fine?11:5), p:Piece[]=[];
  p.push(
    {shape:box,at:[0,.144,0],size:[1.77,.27,1.27],turn:[0,.06,0],color:"#ae7044"},
    {shape:box,at:[0,.258,0],size:[1.74,.069,1.245],turn:[0,.06,0],color:"#dfad70"},
    {shape:box,at:[0,.058,0],size:[1.71,.052,1.238],turn:[0,.06,0],color:"#8e573c"},
  );
  for(let i=-3;i<=3;i++) {
    const z=i*.141;
    p.push({shape:ball,at:[-.05+.03*Math.sin(i),.299,z],size:[.72-Math.abs(i)*.06,.005,.017],turn:[0,.102+.024*Math.cos(i),0],color:i%2?"#bd834f":"#c88a55"});
    p.push({shape:ball,at:[-.57,.139+i*.029,.629+.03*Math.sin(i)],size:[.185,.015,.017],color:"#e2ab72"});
  }
  const mesh=new Mesh(piecesOf(p),matte({rim:.36,gloss:.23,tight:16}));
  mesh.name="Loose offcut for the mallet";
  mesh.frustumCulled=false;
  return mesh;
}

const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>n*n*(3-2*n);
export function createMalletPower(fine:boolean) {
  const root=new Group(), hammer=mallet(fine), board=offcut(fine);
  const rings=[0,1].map((i)=>{
    const n=fine?72:39;
    const mesh=new Mesh(piecesOf([
      {shape:new RingGeometry(.935,1,n),turn:FLAT,color:i?"#f1ca88":"#a8f2df",glow:.57},
      {shape:new RingGeometry(.85,.875,n),at:[0,.004,0],turn:FLAT,color:WOOD.white,glow:.29},
    ]),matte({rim:.42,gloss:.35}));
    mesh.material.transparent=true;
    mesh.material.depthWrite=false;
    mesh.frustumCulled=false;
    mesh.renderOrder=2;
    return mesh;
  });
  const bark=createMany(piecesOf([{shape:new BoxGeometry(),color:"#ebbc7e",glow:.17}]),matte({rim:.44,gloss:.3}),14);
  const chips=Array.from({length:14},(_,i)=>({i,pos:[0,0,0] as V3,heading:0}));
  root.name="Offcut tap and workshop ripple";
  root.add(board,hammer,...rings,bark.mesh);
  return {
    root,
    frame(wind:number,impact:number,fade:number,radius:number,flash:boolean) {
      const k=ease(clamp(wind)), t=clamp(impact), end=clamp(fade);
      const hit=flash?1:0, drop=hit?1:k, flex=hit*Math.sin(t*Math.PI*1.34)*Math.exp(-3.4*t);
      const hammerTurn=.20-drop*(.20+Math.PI/2)+.32*flex;
      hammer.position.set(.13*(1-drop)+.067*flex,2.28-1.221*drop+.30*flex,0);
      hammer.rotation.set(.14*(1-drop),.09*Math.sin(k*Math.PI),hammerTurn);
      hammer.scale.setScalar((.92-.32*end)*(1+.058*flex));
      hammer.visible=end<.93;
      board.position.y=-.046*flex;
      board.rotation.z=.047*flex;
      board.scale.set(1-.08*end,.98-.49*end,1-.08*end);
      board.visible=end<.94;
      for(const [i,m] of rings.entries()){
        const spread=clamp(t*2.14+i*.24+end*.35);
        m.visible=flash&&end<.98&&(i===0||spread>.37);
        m.position.y=.027+i*.009;
        m.scale.setScalar(radius*(i?.81:1));
        m.material.opacity=(1-ease(spread))*(1-end)*.86;
      }
      bark.mesh.visible=flash&&t<.83&&end<.9;
      if(bark.mesh.visible){
        for(const d of chips){
          const a=d.i*2.39996, go=.22+radius*t*(.47+(d.i%4)*.12);
          d.pos[0]=Math.sin(a)*go;
          d.pos[1]=.28+Math.sin(t*Math.PI)*(1.0+(d.i%6)*.10);
          d.pos[2]=Math.cos(a)*go;
          d.heading=a+t*6.1;
        }
        bark.show(chips,(c,m)=>{const k=(.072+(c.i%4)*.023)*(1-t*.72);m.makeScale(k,k*.48,k*1.57);});
      }
    },
    clear() {
      for(const m of [hammer,board,...rings]){m.geometry.dispose();m.material.dispose();}
      bark.dispose();root.clear();
    },
  };
}

export function powerPortrait() {
  const root=new Group(), tool=mallet(), board=offcut();
  tool.rotation.z=-.48;
  tool.rotation.y=.12;
  tool.position.set(.14,1.86,.13);
  tool.scale.setScalar(.88);
  const spark=new Mesh(piecesOf([
    {shape:new RingGeometry(.88,1,48,1,0,1.8),turn:FLAT,at:[0,.315,0],color:"#8bd8c9",glow:.37},
    {shape:new RingGeometry(.89,1,48,1,3.2,1.94),turn:FLAT,at:[0,.317,0],color:"#8bd8c9",glow:.37},
    {shape:new SphereGeometry(.055,10,7),at:[.84,.47,.75],color:STEEL,glow:.25},
  ]),matte({rim:.5,gloss:.31}));
  root.add(board,tool,spark);
  return root;
}
