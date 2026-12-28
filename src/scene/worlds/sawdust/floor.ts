import { BackSide,Mesh,ShaderMaterial,SphereGeometry } from "three";
import { SPLINTER_BOARDS } from "../../../worlds/sawdust.ts";
import { look,SHADE } from "../../kit.ts";
import { Forge } from "../racetrack/forge.ts";
import { WINDOW } from "./materials.ts";

const HALF_X=1.91, HALF_Z=4.03, BOTTOM=-.44;
const vtx=`
  varying vec3 vP,vN;
  void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}
`;

export function createFloor(low:boolean){
  const f=new Forge(0,low),style={c:"#ffffff"},r=63;
  const left=SPLINTER_BOARDS[0][0],right=SPLINTER_BOARDS[1][0],z=SPLINTER_BOARDS[0][2];
  const a=z-HALF_Z,b=z+HALF_Z;
  const flat=(x0:number,x1:number,z0:number,z1:number,y=0)=>f.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],style);
  flat(-r,r,-r,a);flat(-r,r,b,r);flat(-r,left-HALF_X,a,b);flat(left+HALF_X,right-HALF_X,a,b);flat(right+HALF_X,r,a,b);
  for(const x of [left,right]){
    const l=x-HALF_X,h=x+HALF_X;
    flat(l,h,a,b,BOTTOM);
    f.quad([l,BOTTOM,a],[h,BOTTOM,a],[h,0,a],[l,0,a],style);
    f.quad([h,BOTTOM,b],[l,BOTTOM,b],[l,0,b],[h,0,b],style);
    f.quad([l,BOTTOM,b],[l,BOTTOM,a],[l,0,a],[l,0,b],style);
    f.quad([h,BOTTOM,a],[h,BOTTOM,b],[h,0,b],[h,0,a],style);
  }
  const floor=new Mesh(f.done(),new ShaderMaterial({
    name:"afternoon window light on timber floor",uniforms:look,vertexShader:vtx,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      ${WINDOW}
      varying vec3 vP,vN;
      float box(vec2 p,vec2 c,vec2 r){vec2 d=abs(p-c)-r;return max(d.x,d.y);}
      void main(){
        vec2 p=vP.xz;vec3 n=normalize(vN);
        float row=floor((p.x+.17)/1.19),s=fract((p.x+.17)/1.19),plank=fract(sin(row*89.14)*731.7);
        float seam=smoothstep(.012,.050,min(s,1.-s));
        float t=fract((p.y+plank*7.3)/8.45);seam*=.69+.31*smoothstep(.004,.013,min(t,1.-t));
        float sw=grain(p+vec2(row*.52,plank*5.));
        vec3 c=mix(vec3(.49,.297,.193),vec3(.65,.442,.281),plank*.62+.28);
        c*=.97+sw*1.36+pane(vP)*.19;
        c*=mix(.66,1.,seam);
        float border=abs(length(p)-21.64);
        c=mix(c,vec3(.31,.18,.127),.68*(1.-smoothstep(.068,.135,border)));
        float pit=min(box(p,vec2(-4.8,.2),vec2(1.91,4.03)),box(p,vec2(4.8,.2),vec2(1.91,4.03)));
        c=mix(c,vec3(.183,.117,.092),smoothstep(.03,.35,-vP.y)*.86);
        c=mix(c,vec3(.53,.24,.114),(1.-smoothstep(.025,.071,abs(pit-.058)))*.62);
        float speck=fract(sin(dot(floor(p*37.),vec2(61.21,28.56)))*731.4);
        c+=vec3(.254,.133,.054)*smoothstep(.90,.96,speck)*(.27+.22*cos(p.x*1.61+p.y*.71));
        c*=.83+.31*shadeLight(vP,n);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  floor.name="planked shop floor with recessed pivots";
  const sky=new Mesh(new SphereGeometry(104,low?28:44,18),new ShaderMaterial({
    name:"workshop walls and evening windows",side:BackSide,depthWrite:false,uniforms:look,
    vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 ray;
      void main(){
        vec3 p=normalize(ray);float angle=atan(p.x,-p.z);
        vec3 c=mix(vec3(.45,.275,.214),vec3(.20,.29,.29),smoothstep(.015,.67,p.y));
        float r=fract(angle*5.65+.51),floors=1.-smoothstep(.025,.061,abs(p.y-.098));
        c*=.83+.16*smoothstep(.03,.085,min(r,1.-r));c=mix(c,vec3(.31,.188,.15),floors*.7);
        float h=smoothstep(.13,.142,p.y)*(1.-smoothstep(.55,.568,p.y));
        float glass=smoothstep(.145,.159,r)*(1.-smoothstep(.84,.853,r));
        float ribs=smoothstep(.02,.044,abs(r-.5))*smoothstep(.017,.035,abs(p.y-.346));
        vec3 sun=mix(vec3(.61,.90,.85),vec3(1.15,.87,.50),1.-smoothstep(.12,.52,p.y));
        c=mix(c,sun,h*glass*ribs*(.74+.26*cos(angle*1.6)));
        c+=vec3(.32,.15,.055)*pow(max(0.,dot(p,normalize(vec3(-.59,.34,-.72)))),8.);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
