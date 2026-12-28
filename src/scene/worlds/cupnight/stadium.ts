/** Seats and flags around the twilight pitch, and floodlights pointed at the play. */
import { Mesh,ShaderMaterial } from "three";
import type { Solid,V3,WorldSpec } from "../../../contract.ts";
import { SHADE,look } from "../../kit.ts";
import { Forge,spot } from "../racetrack/forge.ts";

export const ink=(c:string,k=0)=>({c,k});
export const circle=(n:number,fn:(a:number)=>V3)=>Array.from({length:n},(_,i)=>fn(i*Math.PI*2/n));
export const NAVY="#273958",TEAL="#397b81",CORAL="#d56565",GOLD="#ffcc70",CREAM="#f8edcf";

export function paint(power=0){
  return new ShaderMaterial({
    name:"enamel and cloth at the stadium",uniforms:{...look,uLamp:{value:power}},vertexColors:true,
    vertexShader:`
      attribute vec4 aStuff;varying vec3 vC,vW,vN;varying vec4 vM;varying vec2 vTex;
      void main(){vC=color;vM=aStuff;vTex=uv;vN=normalize(mat3(modelMatrix)*normal);
        vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
    `,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 vC,vW,vN;varying vec4 vM;varying vec2 vTex;uniform float uLamp;
      void main(){
        vec3 n=normalize(vN),eye=normalize(cameraPosition-vW),ref=normalize(uKey+eye),base=vC;
        float bright=pow(max(dot(ref,n),0.),34.);
        if(vM.x>.5&&vM.x<1.5)base=mix(base,vec3(.84,.69,.51),.56*smoothstep(.53,.67,sin(vTex.x*6.3)));
        vec3 c=base*(.31+shadeLight(vW,n)*.74)*vM.y+vec3(.15,.21,.23)*bright;
        if(vM.x>1.5)c=mix(c,base,.58)+base*(uLamp+.14)*min(vM.x,3.);
        gl_FragColor=vec4(shadeFinish(c,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function barrier(f:Forge,s:Solid,i:number,low:boolean){
  const accent=i%2?CORAL:TEAL;
  if(s.shape.kind==="round"){
    const r=s.shape.r,h=s.h,n=low?12:22;
    f.lathe([[.02,.01],[r*.90,.02],[r,.10],[r,h*.19],[r*.95,h*.68],[r*.93,h*.82],[r*.80,h*.99],[.02,h]],n,j=>ink(j===2?CREAM:j===3?accent:j>4?"#45627a":NAVY,j===3?1:0));
    f.tube(circle(n,a=>[r*.955*Math.cos(a),h*.67,r*.955*Math.sin(a)]),.048,6,ink(GOLD),true);
    return;
  }
  const {w,d}=s.shape,h=s.h;
  f.brick([0,.42,0],[w, .84,d],.14,ink(NAVY));
  for(let j=0;j<3;j++){
    const y=.71+j*(h-.68)/3;
    f.brick([0,y, -.10*j],[w*.94,(h-.62)/3,d*.88],.10,ink(j%2?accent:NAVY));
    f.brick([0,y+.27,d*.305-.10*j],[w*.91,.13,d*.35],.044,ink(j%2?CREAM:accent));
    for(let k=0;k<4;k++){
      const x=(k-1.5)*w*.212;
      f.brick([x,y+.40,d*.28-.08*j],[w*.157,.29,.21],.061,ink(k%3===0?CREAM:accent));
    }
  }
  const signY=h*.42;
  f.brick([0,signY,d*.525],[w*.82,.51,.115],.046,ink(NAVY));
  f.brick([0,signY,d*.593],[w*.61,.087,.042],.019,ink(GOLD));
}

function tower(f:Forge,x:number,z:number,low:boolean){
  f.place(spot(x,0,z,Math.atan2(-x,-z)));
  const n=low?9:15,top=9.6;
  f.lathe([[.02,-.03],[.81,-.03],[.94,.07],[.75,.22],[.38,.39],[.23,1.05],[.19,top-.16],[.31,top],[.02,top+.05]],n,j=>ink(j===2?TEAL:j===4?GOLD:NAVY));
  f.tube([[-1.37,top+.38,.1],[0,top-.33,0],[1.37,top+.38,.1]],.074,6,ink(TEAL));
  f.brick([0,top+.46,.23],[3.61,1.82,.36],.18,ink(NAVY));
  f.brick([0,top+.47,.445],[3.39,1.59,.16],.12,ink("#5e859b"));
  for(let i=0;i<6;i++){
    const xx=(i%3-1)*1.015,y=top+.10+Math.floor(i/3)*.66;
    f.brick([xx,y,.54],[.87,.52,.21],.122,ink("#d9d2b7"));
    f.brick([xx,y,.68],[.70,.38,.095],.085,ink(i%4===1?"#ddf4fc":"#fff1c5",3));
  }
}

function banners(f:Forge,low:boolean){
  for(let i=0;i<18;i++){
    const a=(i-8.5)*.17,r=23.3,side=i%2===0?TEAL:CORAL;
    f.place(spot(Math.sin(a)*r,0,-Math.cos(a)*r,-a));
    f.brick([0,.66,0],[3.96,1.60,1.26],.15,ink(NAVY));
    f.brick([0,1.52,.18],[3.86,.31,.98],.084,ink(side));
    f.brick([0,1.76,.12],[3.77,.21,.55],.071,ink(i%4<2?GOLD:CREAM));
    if(i%3===0){
      f.tube([[0,1.76,-.10],[0,5.9,-.10]],.048,6,ink("#97b7c6"));
      f.net([
        [[.03,5.2,-.081],[.58,5.17,-.061],[1.54,5.25,-.09]],
        [[.03,5.84,-.081],[.61,5.83,-.01],[1.52,5.93,-.07]],
      ],ink(side,1));
    }
  }
}

export function createStadium(spec:WorldSpec,low:boolean){
  const f=new Forge(.15,low),r=new Forge(.14,low);
  for(const [i,s] of spec.solids.entries()){
    f.place(spot(...s.pos,-s.turn));barrier(f,s,i,low);
  }
  for(const [x,z] of [[-19,-11],[19,-11],[-19.4,8.7],[19.4,8.7]])tower(r,x,z,low);
  banners(r,low);
  const near=new Mesh(f.done(),paint()),far=new Mesh(r.done(),paint(.20));
  near.name="teal and coral grandstands";far.name="floodlight towers and cup flags";
  return {near,far,dispose(){for(const m of [near,far]){m.geometry.dispose();m.material.dispose();}}};
}
