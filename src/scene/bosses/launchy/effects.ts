/** Stylized toy exhaust, a soft parachute and paper-like starbursts. No world rules live here. */
import {
  BufferGeometry,DoubleSide,FrontSide,Float32BufferAttribute,Group,LatheGeometry,
  Mesh,ShaderMaterial,SphereGeometry,Vector2,Vector3,
} from "three";
import type { V3 } from "../../../contract.ts";
import { createMany } from "../../bricks/many.ts";
import { matte,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { PAINT } from "./model.ts";

const {sin,cos,PI}=Math;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const k=clamp(n);return k*k*(3-2*k);};

export function createPlume(fine:boolean){
  const root=new Group(), fireGeo=new LatheGeometry([
    new Vector2(0,-2.85),new Vector2(.08,-2.72),new Vector2(.25,-2.31),new Vector2(.40,-1.76),
    new Vector2(.487,-1.03),new Vector2(.455,-.48),new Vector2(.38,-.02),new Vector2(0,.03),
  ],fine?38:21);
  const heat={value:0}, time={value:0}, center={value:0};
  const mat=new ShaderMaterial({
    name:"Golden toy thrust",transparent:true,depthWrite:false,side:FrontSide,
    uniforms:{heat,time,center},
    vertexShader:`
      uniform float heat,time;
      varying vec3 vFire,N,V;
      void main(){
        vec3 p=position;
        float h=max(0.,-p.y/2.85),a=time*19.+h*13.;
        p.x+=(.06*sin(a)+.09*sin(a*.57))*h*heat;
        p.z+=.12*cos(a*.88)*h*heat;
        p.xz*=1.+.13*sin(a)*h;
        p.y*=.31+.69*heat;
        vFire=position;
        vec4 v=modelViewMatrix*vec4(p,1.);
        N=normalMatrix*normal;
        V=-v.xyz;
        gl_Position=projectionMatrix*v;
      }
    `,
    fragmentShader:`
      uniform float heat,time,center;
      varying vec3 vFire,N,V;
      void main(){
        float h=clamp(-vFire.y/2.85,0.,1.);
        float rim=1.-abs(dot(normalize(V),normalize(N)));
        float flow=.72+.28*sin(h*28.-time*26.+5.*vFire.x-3.*vFire.z);
        vec3 hot=mix(vec3(1.,.64,.195),vec3(.99,.143,.047),h*.82+rim*.14);
        hot=mix(hot,mix(vec3(1.,.93,.69),vec3(1.,.52,.11),h*.8),center);
        float a=(1.-h*h)*(.56+.25*flow)*heat*(1.-rim*.32);
        gl_FragColor=vec4(hot,a);
        #include <colorspace_fragment>
      }
    `,
  });
  const inner=mat.clone();
  inner.uniforms={heat,time,center:{value:1}};
  const streak = new Mesh(fireGeo,mat), core=new Mesh(fireGeo,inner);
  streak.name="Outer peach flame";
  core.name="Warm inner flame";
  core.scale.set(.61,.63,.61);
  core.rotation.y=PI*.47;
  streak.renderOrder=4;
  core.renderOrder=5;
  streak.frustumCulled=core.frustumCulled=false;
  root.add(streak,core);
  root.name="Launchy plume";
  return {
    root,
    frame(amount:number,clock:number){
      heat.value=clamp(amount);
      time.value=clock;
      root.visible=heat.value>.002;
    },
    clear(){fireGeo.dispose();mat.dispose();inner.dispose();root.clear();},
  };
}

export const CHUTE={height:5.73,radius:2.66,tie:2.25} as const;
function gore(i:number,n:number,fine:boolean){
  const rows=fine?12:7,cols=fine?7:4,xyz:number[]=[],ids:number[]=[];
  for(let j=0;j<=rows;j++){
    const t=j/rows,phi=t*PI*.5,r=sin(phi),y=cos(phi);
    for(let k=0;k<=cols;k++){
      const u=k/cols,a=(i+u)*PI*2/n;
      const scallop=.067*sin(PI*u)*(t**3);
      xyz.push(sin(a)*(r+scallop),y*.57+scallop*.48,cos(a)*(r+scallop));
      if(j&&k){
        const d=j*(cols+1)+k,a=d-cols-2,b=a+1,c=d-1;
        ids.push(a,c,b,b,c,d);
      }
    }
  }
  const g=new BufferGeometry().setAttribute("position",new Float32BufferAttribute(xyz,3)).setIndex(ids);
  const out=g.toNonIndexed();out.computeVertexNormals();g.dispose();
  return out;
}
export function createParachute(fine:boolean){
  const root=new Group(), bell=new Group(), n=fine?10:8, gores:Piece[]=[];
  const palette=[PAINT.coral,PAINT.cream,PAINT.sky,PAINT.cream,PAINT.red];
  for(let i=0;i<n;i++)gores.push({shape:gore(i,n,fine),color:palette[i%palette.length]});
  const canopy=new Mesh(piecesOf(gores),matte({rim:.69,gloss:.28,tight:16}));
  canopy.material.side=DoubleSide;
  canopy.frustumCulled=false;
  canopy.name="Striped parachute canopy";
  bell.add(canopy);
  const stringMat=matte({rim:.36,gloss:.09});
  const ropeGeometry=piecesOf([{shape:new SphereGeometry(1,fine?10:7,7),color:PAINT.cream,glow:.08}]);
  const strings=Array.from({length:n},()=>new Mesh(ropeGeometry,stringMat));
  const up=new Vector3(0,1,0), q=new Vector3();
  const seams=Array.from({length:n},(_,i)=>({a:i*PI*2/n,x:sin(i*PI*2/n),z:cos(i*PI*2/n)}));
  root.name="Launchy soft parachute";
  for(const rope of strings){rope.frustumCulled=false;root.add(rope);}
  root.add(bell);
  return {
    root,
    frame(coverage:number,time:number,wind=0){
      const k=smooth(coverage), sway=sin(time*2.9)*.16+wind*.29, fore=cos(time*1.94)*.16;
      root.visible=k>.007;
      const rad=CHUTE.radius*(.15+.85*k),high=CHUTE.tie+.39+(CHUTE.height-CHUTE.tie-.39)*k;
      bell.position.set(sway*k,high,fore*k);
      bell.rotation.z=.042*sin(time*2.75)-wind*.062;
      bell.rotation.x=.037*cos(time*2.5);
      bell.scale.set(rad,rad*(.65+.35*k),rad);
      for(const [i,line] of strings.entries()){
        const s=seams[i],rx=s.x*rad+sway*k,rz=s.z*rad+fore*k;
        const y=high-s.x*rad*bell.rotation.z+s.z*rad*bell.rotation.x;
        const cx=s.x*.535,cz=s.z*.535,cy=CHUTE.tie;
        q.set(rx-cx,y-cy,rz-cz);
        const len=q.length();
        line.position.set((rx+cx)/2,(y+cy)/2,(rz+cz)/2);
        line.quaternion.setFromUnitVectors(up,q.normalize());
        line.scale.set(.024,len*.522,.024);
      }
    },
    clear(){canopy.geometry.dispose();canopy.material.dispose();ropeGeometry.dispose();stringMat.dispose();root.clear();},
  };
}

const BURST_COLORS=["#ffe4a7","#7de2f0","#ed95c9","#ff9a66","#a5c1ff","#edf6bb"] as const;
export function createFireworks(fine:boolean){
  const root=new Group(), count=fine?54:30, n=fine?9:7;
  const pulse=createMany(piecesOf([{shape:new SphereGeometry(1,n,7),color:"#fcf7ee",glow:.7}]),matte({rim:.59,gloss:.39}),count);
  const samples=Array.from({length:count},(_,i)=>({i,pos:[0,0,0] as V3}));
  pulse.mesh.name="Launchy paper starburst";
  pulse.mesh.renderOrder=4;
  root.name="Launchy launch celebrations";
  root.add(pulse.mesh);
  for(let i=0;i<count;i++)pulse.color(i,BURST_COLORS[i%BURST_COLORS.length]);
  const offsets:V3[]=[[-2.63,1.05,-.7],[2.24,.24,1.36],[.35,1.72,-2.11]], scale=new Vector3();
  return {
    root,
    frame(at:V3,age:number,power=1){
      root.visible=age>=0&&age<1.52&&power>.01;
      if(!root.visible)return;
      for(const s of samples){
        const glyph=s.i%3, o=offsets[glyph], t=Math.max(0,age-.084*glyph);
        const a=s.i*2.39996+glyph*.4, b=sin(s.i*1.762);
        const reach=Math.pow(t,.74)*(1.3+2.35*((s.i%11)/11))*power;
        s.pos[0]=at[0]+o[0]+cos(a)*reach;
        s.pos[1]=at[1]+o[1]+b*reach-t*t*.75;
        s.pos[2]=at[2]+o[2]+sin(a)*reach;
      }
      pulse.show(samples,(s,m)=>{
        const k=(.08+(s.i%4)*.026)*Math.max(0,1-age/1.52),turn=s.i*2.39996;
        m.makeRotationZ(turn).scale(scale.set(k,k*(s.i%3?1.25:2.7),k));
      });
    },
    clear(){pulse.dispose();root.clear();},
  };
}

export function createFlightTrail(fine:boolean){
  const count=fine?28:17, root=new Group();
  const a=createMany(piecesOf([{shape:new SphereGeometry(1,fine?12:8,7),color:"#fad9ab",glow:.19}]),matte({rim:.67,gloss:.19}),count);
  const dust=Array.from({length:count},(_,i)=>({pos:[0,0,0] as V3,at:99,s:i,seed:sin(i*3.69)}));
  let next=0, wait=0;
  root.name="Rocket exhaust breadcrumb trail";
  root.add(a.mesh);
  a.mesh.renderOrder=3;
  for(let i=0;i<count;i++)a.color(i,["#f3cfaf","#ecbc9b","#d3b9c7","#f1d1b2"][i%4]);
  return {
    root,
    frame(at:V3,dt:number,clock:number,on:boolean){
      wait-=dt;
      if(on&&wait<=0){
        const m=dust[next];next=(next+1)%count;wait=fine ? .047 : .077;
        m.at=0;
        m.pos[0]=at[0]+.16*sin(clock*29.3);
        m.pos[1]=at[1]-.19;
        m.pos[2]=at[2]+.16*cos(clock*33.2);
      }
      let alive=false;
      for(const m of dust){
        if(m.at<1.14){m.at+=dt;m.pos[0]+=dt*.17*m.seed;m.pos[1]-=dt*(.32+.066*(m.s%5));m.pos[2]+=dt*.22*cos(m.seed*4.7);alive=true;}
      }
      root.visible=alive;
      if(alive)a.show(dust,(m,matrix)=>{
        if(m.at>=1.14)return false;
        const life=m.at/1.14, k=(.09+life*.48)*(1-life);
        matrix.makeScale(k,k*.89,k);
      });
    },
    clear(){a.dispose();root.clear();},
  };
}
