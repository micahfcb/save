/** Layered ivory towers and rotundas around the clear domino floor. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, Vector2 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const IVORY="#e0ceaa", PALE="#f0dfb9", STONE="#c5ae8a", GOLD="#bd9a65", AMBER="#826a50";
const JADE="#5b7770", DRAB="#718579", NAVY="#52666b", DARK="#475a5c", LAMP="#e3ab74";
const {PI,sin,cos}=Math;

function stairTower(low:boolean){
  const q=[[-1.713,.058],[1.713,.058],[1.714,2.964],[1.461,2.964],[1.457,3.356],[1.194,3.356],
    [1.191,3.767],[.802,3.767],[.798,4.188],[.433,4.188],[.430,4.324],[-.427,4.324],[-.430,4.188],
    [-.799,4.188],[-.802,3.767],[-1.190,3.767],[-1.195,3.356],[-1.457,3.356],[-1.462,2.964],[-1.713,2.964]];
  const s=new Shape();
  for(const [i,[x,y]] of q.entries()){
    if(i===0)s.moveTo(x,y);else s.lineTo(x,y);
  }
  s.closePath();
  return new ExtrudeGeometry(s,{depth:.685,curveSegments:1,bevelEnabled:true,bevelSize:.048,
    bevelThickness:.050,bevelSegments:low?1:2});
}

function awning(low:boolean){
  const s=new Shape();
  s.moveTo(-1.36,-.38);s.lineTo(1.36,-.38);s.lineTo(1.36,.22);
  s.lineTo(1.05,.22);s.lineTo(1.05,.48);s.lineTo(.54,.48);s.lineTo(.54,.70);
  s.lineTo(-.54,.70);s.lineTo(-.54,.48);s.lineTo(-1.05,.48);
  s.lineTo(-1.05,.22);s.lineTo(-1.36,.22);s.closePath();
  return new ExtrudeGeometry(s,{depth:.080,curveSegments:1,bevelEnabled:true,bevelSize:.038,
    bevelThickness:.036,bevelSegments:low?1:2});
}

export function buildings(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(1,1,1),tower=stairTower(low),front=awning(low);
  const pip=new CylinderGeometry(1,1,1,low?6:12),disc=new CylinderGeometry(1,1,1,low?12:25),barrel=new LatheGeometry([
    [0,.037],[.938,.037],[1,.119],[1,.254],[.930,.315],[.875,.413],[.872,1.074],[.942,1.163],
    [.991,1.319],[.970,1.432],[.855,1.489],[.740,1.489],[.689,1.357],[0,1.357],
  ].map(([x,y])=>new Vector2(x,y)),low?13:31);
  for(const [bone,s] of spec.solids.entries()){
    const add=(shape:Piece["shape"],at:V3,size:Piece["size"],color:string,turn?:V3,glow=0)=>
      p.push({shape,at,size,color,turn,bone,glow});

    if(s.shape.kind==="round"){
      const {r}=s.shape,n=low?9:15;
      add(barrel,[0,0,0],[r,1,r],bone%2?IVORY:STONE);
      add(disc,[0,.176,0],[r*.994,.119,r*.994],DRAB);
      add(disc,[0,1.414,0],[r*.947,.101,r*.947],PALE);
      add(disc,[0,1.471,0],[r*.687,.042,r*.687],JADE);
      add(disc,[0,1.497,0],[r*.467,.023,r*.467],GOLD);
      for(let j=0;j<n;j++){
        const a=PI*2*j/n;
        add(box,[r*.883*sin(a),.728,r*.883*cos(a)],[.116,.751,.107],j%3?PALE:STONE,[0,a,0]);
        if(j%3===0)add(box,[r*.934*sin(a),.745,r*.934*cos(a)],[.069,.498,.039],GOLD,[0,a,0]);
      }
      for(const a of [0,PI*2/3,PI*4/3]){
        add(pip,[r*.327*sin(a),1.514,r*.327*cos(a)],[.122,.025,.122],DARK);
      }
    }else if(s.look==="wall"){
      add(tower,[0,0,-.341],1,bone%2?IVORY:STONE);
      add(box,[0,.212,0],[3.573,.402,.888],bone%2?JADE:AMBER);
      add(box,[0,.456,0],[3.510,.116,.851],GOLD);
      add(box,[0,1.958,.377],[2.957,2.745,.114],bone%2?STONE:IVORY);
      for(const z of low?[.447]:[-.438,.447]){
        add(box,[0,1.322,z],[2.78,.055,.057],AMBER);
        add(box,[0,2.964,z],[3.381,.087,.079],PALE);
        add(box,[0,3.357,z],[2.896,.067,.077],GOLD);
        add(box,[0,3.781,z],[2.272,.090,.071],PALE);
        add(box,[0,4.199,z],[1.548,.083,.076],GOLD);
      }
      for(const x of [-1.361,-.824,.824,1.361]){
        add(box,[x,1.865,.456],[.176,2.533,.089],PALE);
      }
      for(const x of [-1.076,-.552,0,.553,1.076]){
        const high=x===0?3.682:Math.abs(x)<1?3.329:2.962;
        add(box,[x,(1.44+high)*.5,.424],[.250,high-1.44,.053],bone%2?NAVY:JADE);
        add(box,[x,(1.44+high)*.5,.468],[.043,high-1.44,.036],GOLD);
        for(const y of [1.712,2.085,2.461,2.826,3.198,3.553]){
          if(y>high||(low&&(y===2.085||y===2.826)))continue;
          add(box,[x,y,.465],[.289,.046,.053],PALE);
        }
      }
      const doorWidth=bone%3===1?.635:.485;
      for(const x of [-.868,0,.868]){
        add(box,[x,.907,.433],[doorWidth,.753,.066],NAVY);
        add(box,[x,1.295,.486],[doorWidth+.108,.078,.103],GOLD);
        add(pip,[x,1.137,.493],[.077,.049,.077],bone%2?LAMP:PALE,[PI/2,0,0],.04);
      }
      add(box,[0,4.344,.010],[.242,.109,.295],AMBER);
      add(box,[0,4.430,.011],[.062,.100,.054],GOLD);
    }else{
      const {w,d}=s.shape;
      add(box,[0,.207,0],[w,.395,d],JADE);
      add(box,[0,.529,0],[w*.969,.278,d*.963],GOLD);
      add(box,[0,1.486,0],[w*.873,1.785,d*.882],bone%2?STONE:IVORY);
      add(box,[0,2.419,0],[w*.964,.182,d*.966],PALE);
      add(box,[0,2.615,0],[w*.848,.239,d*.801],STONE);
      add(box,[0,2.800,0],[w*.627,.162,d*.581],PALE);
      add(box,[0,2.905,0],[w*.524,.084,d*.509],GOLD);
      for(const z of [-.461*d,.457*d]){
        add(front,[0,1.922,z],1,PALE,z<0?[0,PI,0]:[0,0,0]);
        add(box,[0,.841,z],[w*.655,.483,.070],JADE);
        for(const [i,x] of [-.902,-.451,0,.451,.902].entries()){
          add(box,[x,1.452,z*1.09],[.135,.846,.070],i%2?GOLD:NAVY);
          add(box,[x,1.918,z*1.111],[.245,.055,.095],GOLD);
        }
        add(box,[0,1.141,z*1.105],[w*.802,.042,.073],GOLD);
        add(pip,[0,2.164,z*1.078],[.169,.035,.167],JADE,[PI/2,0,0]);
      }
    }
  }
  return fixtures(spec,p,.51,.25);
}


/** Small stepped buildings beyond the game disk. Everything is batched with the horizon. */
export function skyline(low:boolean):Piece[]{
  const p:Piece[]=[],box=new BoxGeometry();
  const n=low?25:32;
  for(let i=0;i<n;i++){
    if(i%7===3)continue;
    const az=i*PI*2/n+.14+.055*sin(i*7.142);
    const r=25.92+2.55*cos(i*1.32),yaw=az+.104*sin(i*2.6);
    const x0=r*sin(az),z0=r*cos(az),c=cos(yaw),s=sin(yaw);
    const w=1.88+1.66*(.5+.5*cos(i*2.16)),d=1.35+1.10*(.5+.5*sin(i*3.1)),
      h=2.71+3.82*(.5+.5*cos(i*1.74))**1.9+(i%9===1?1.22:0);
    const ivory=i%4===1?STONE:i%4===3?PALE:IVORY,base=i%3===0?AMBER:DRAB;
    const at=(x:number,y:number,z:number,u:number,v:number,k:number,color:string,a=0,glow=0)=>{
      p.push({shape:box,at:[x0+c*x+s*z,y,z0-s*x+c*z],size:[u,v,k],turn:[0,yaw+a,0],color,glow});
    };
    at(0,.177,0,w+.231,.337,d+.260,base);
    at(0,h*.437,0,w,h*.84,d,ivory);
    const size=i%2?.76:.68;
    at(-.025*w,h*.856,0,w*size,h*.181,d*.773,ivory);
    at(-.042*w,h*.968,0,w*.553,h*.109,d*.585,PALE);
    at(-.042*w,h*1.019,0,w*.467,.083,d*.497,GOLD);
    if(i%3===0)at(-.044*w,h*1.059,0,w*.129,h*.109,d*.147,PALE);
    for(const side of low?[-1]:[-1,1]){
      at(0,h*.773,side*d*.502,w*.985,.069,.035,GOLD);
      for(const j of [-1,0,1]){
        at(j*w*.255,h*.450,side*d*.501,w*.112,h*.494,.034,NAVY);
        at(j*w*.255,h*.702,side*d*.519,w*.121,.055,.033,PALE);
        at(j*w*.255,h*.577,side*d*.518,w*.120,.043,.033,STONE);
      }
      const along=(i%3-.95)*w*.164;
      at(along,h*.857,side*d*.381,w*.179,h*.092,.032,i%3?DRAB:LAMP,0,.043);
    }
  }
  return p;
}
