/** The siblings touch fists in the centre. Each rescued friend paints a sunbeam.
 * Generate one texture per canvas, and draw individual moving marks as instances.
 * An empty guest list still gets the complete portrait in practice mode. */
import {CanvasTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace,Vector3} from "three";
import type {BossId} from "../../../contract.ts";
import {createMany} from "../../bricks/many.ts";

export function brushMarks(ids:readonly BossId[]){
  const team=Array.from(new Set(ids)).filter(id=>id!=="emptyframe").sort();
  // Spread the marks around the whole border, even on an early visit.
  return team.map((name,i)=>{
    let n=0;
    for(const c of name)n=(n*31+c.charCodeAt(0))>>>0;
    const a=2*Math.PI*(i+.5)/team.length;
    const x=Math.sin(a),y=Math.cos(a);
    return {name,pos:[3.55*x,2.15*y,.024] as [number,number,number],index:i,angle:a,
      travel:2.6+(n%18)*.11, width:.098+(n%9)*.004,
      length:.33+((n>>6)%16)*.019,color:"hsl("+(n%360)+",90%,65%)"};
  });
}

function print(){
  const surface=document.createElement("canvas");
  surface.width=960;surface.height=600;
  const g=surface.getContext("2d")!;
  const ink="#301f42",cream="#fff1c9",skin="#bd6e49",light="#f4ab70",gold="#ffbf46",night="#15366a";
  function oval(x:number,y:number,w:number,h:number,fill:string,r=0){
    g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);g.fillStyle=fill;g.fill();
  }
  function stroke(d:string,c:string,w:number){
    g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.stroke(new Path2D(d));
  }
  function shape(d:string,c:string){
    g.fillStyle=c;g.fill(new Path2D(d));
  }
  g.fillStyle=night;g.fillRect(0,0,960,600);
  for(let i=0;i<54;i++){
    g.save();g.translate(480,325);g.rotate(i*Math.PI/27);
    shape("M0 0 L-24 -640 L21 -626Z",i%2?"#204982":"#256291");
    g.restore();
  }
  oval(480,320,342,232,"#126e94");
  oval(480,314,324,217,"#65d7cf");
  oval(480,324,298,199,"#ffcf66");
  for(const side of [-1,1]){
    g.save();
    const girl=side===1,red=girl?"#ef4389":"#f23d34",dark=girl?"#95295d":"#a42837";
    g.translate(480+side*164,294);g.scale(-side,1);g.rotate(.09);
    // Flying cape, outstretched gloves and the raised arm at centre.
    shape("M-51 57 Q-117 82 -202 68 Q-159 139 -224 161 Q-109 203 -16 140Z",dark);
    stroke("M-46 81 Q-108 137 -166 142",red,19);
    stroke("M-68 103 L-135 61",ink,63);
    stroke("M-68 103 L-135 61",red,53);
    oval(-145,56,34,31,light);
    stroke("M55 112 Q90 120 129 79",ink,63);
    stroke("M55 112 Q90 120 129 79",red,53);
    stroke("M101 81 L129 112",gold,14);
    oval(140,72,32,32,ink);oval(140,73,27,26,light);
    oval(128,55,16,12,light,-.46);
    shape("M-81 83 Q-3 52 62 85 L81 198 Q0 240 -96 201Z",ink);
    shape("M-77 86 Q-3 62 57 87 L75 194 Q0 230 -90 195Z",red);
    shape("M0 108 L12 134 L45 136 L20 156 L28 185 L0 169 L-27 186 L-20 156 L-44 136 L-13 132Z",cream);
    if(girl){
      for(const s of [-1,1]){
        oval(113*s,-30,48,78,ink,-s*.56);
        oval(94*s,-75,18,27,red,-s*.62);
        oval(123*s,-57,16,29,"#684066",-s*.42);
      }
    }
    oval(-97,-4,24,28,skin);
    oval(99,-4,22,24,skin);
    oval(-1,-35,111,122,ink);
    oval(4,-19,102,106,skin);
    oval(13,-25,94,101,light);
    for(const x of [-39,52]){
      oval(x,-12,27,34,cream);
      oval(x+6,-16,19,26,ink);
      oval(x+11,-27,6,8,"#fff");
      if(girl)stroke("M"+(x-20)+" -33 l-9 -9",ink,5);
      oval(x,25,21,8,"#f58365");
    }
    stroke("M-9 31 Q12 53 42 26",ink,8);
    oval(14,9,8,5,skin);
    for(let j=0;j<6;j++)oval(-79+j*31,-95+Math.abs(j-3)*4,22,43,ink,.36);
    for(let j=0;j<5;j++)stroke("M"+(-75+j*31)+" -111 l-7 24","#654263",5);
    if(girl){
      shape("M-64 -132 L-83 -192 L-29 -161 L0 -215 L30 -165 L73 -196 L62 -133Z",cream);
      for(let i=-2;i<=2;i++)oval(29*i,-137-i*i*2,13,14,"#ff7fbb");
      oval(1,-177,10,15,red);
    }else{
      stroke("M-34 -126 Q-5 -162 13 -167",ink,14);
      stroke("M-20 -126 Q-6 -140 40 -144",ink,14);
    }
    g.restore();
  }
  stroke("M480 334 L480 306",cream,9);
  stroke("M462 338 L449 319 M498 338 L511 319",cream,8);
  // Flecks left by a dry roller. Seeded so a saved painting is stable.
  for(let i=0;i<3400;i++){
    g.fillStyle=i%3?"#fff5ba30":"#3310351f";
    g.fillRect((i*487.72)%960,(i*i*.3217)%600,1+(i%5),1+i%2);
  }
  const map=new CanvasTexture(surface);map.colorSpace=SRGBColorSpace;
  return map;
}

export function mural(){
  const mesh=new Group(),map=print();
  const picture=new Mesh(new PlaneGeometry(8,5),new MeshBasicMaterial({map}));
  const scale=new Vector3();
  // A dry brush leaves a few bristles beyond the last wet edge.
  const stroke=new Shape();
  stroke.moveTo(-.46,-.46);
  stroke.lineTo(-.50,.40);stroke.lineTo(-.34,.47);stroke.lineTo(-.23,.28);
  stroke.lineTo(-.16,.49);stroke.lineTo(.04,.45);stroke.lineTo(.14,.31);
  stroke.lineTo(.21,.50);stroke.lineTo(.37,.48);stroke.lineTo(.49,.33);
  stroke.lineTo(.42,-.48);stroke.lineTo(.18,-.43);stroke.lineTo(-.18,-.50);
  stroke.closePath();
  const brush=createMany(new ShapeGeometry(stroke),new MeshBasicMaterial(),100);
  mesh.add(picture,brush.mesh);
  let team:readonly BossId[]|undefined, marks:ReturnType<typeof brushMarks>=[];
  function show(ids:readonly BossId[]|undefined,progress:number){
    mesh.visible=progress>0;
    if(!mesh.visible)return;
    if(team!==ids){
      team=ids; marks=brushMarks(ids??[]);
      marks.forEach((v,i)=>brush.color(i,v.color));
    }
    const rise=Math.min(1,progress*4);
    // Reveal a strip of the original painting without stretching their faces.
    picture.scale.set(1,rise,1);
    picture.position.y = -2.5*(1-rise);
    map.repeat.y = rise;
    picture.material.color.setScalar(.2+.8*Math.min(1,progress*1.5));
    brush.mesh.count=marks.length;
    brush.show(marks,(v,m)=>{
      const t=Math.min(1,(progress-.66*v.index/marks.length)/.34);
      if(t<=0)return false;
      const e=(1-t)**2,a=v.angle;
      return m.makeRotationZ(-a+.25+e).scale(scale.set(v.width,v.length*(.2+.8*t),1))
        .setPosition(Math.sin(a)*e*v.travel,Math.cos(a)*e*v.travel,2.6*e);
    });
  }
  // The print fits the hole in the boss. Share both geometry and texture.
  const printInFrame=picture.clone();
  printInFrame.visible=false;
  printInFrame.matrixAutoUpdate=false;
  return {mesh,show,printInFrame,dispose(){picture.geometry.dispose();picture.material.dispose();map.dispose();brush.dispose();mesh.clear();}};
}

