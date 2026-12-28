/** The stages sit inside a landing target on a frozen toy spaceport. */
import { BackSide, CircleGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../../kit.ts";

const head=`
  #define SHADE_FRAGMENT
  ${SHADE}
  varying vec3 point;
  uniform float flare,clock;
  float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float flecks(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }`;
const vertexShader=`
  varying vec3 point;
  void main(){
    point=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`;

export function launchpad(){
  const flare={value:0},clock={value:0},uniforms={...look,flare,clock};
  const floor=new Mesh(new CircleGeometry(65,112).rotateX(-Math.PI/2),new ShaderMaterial({
    name:"Frosted steel",uniforms,vertexShader,
    fragmentShader:head+`
    void main(){
      vec2 p=point.xz;
      float r=length(p);
      vec2 q=abs(fract(p*.22)-.5);
      float edge=max(q.x,q.y);
      vec3 steel=mix(vec3(.145,.24,.32),vec3(.175,.29,.34),hash(floor(p*.22)));
      steel*=1.-.38*smoothstep(.481,.496,edge);
      float nut=1.-smoothstep(.012,.025,length(q-vec2(.421)));
      steel+=vec3(.13,.16,.18)*nut;
      float rr=length(p-vec2(0.,-1.));
      vec3 paint=mix(steel,vec3(.36,.61,.66),1.-smoothstep(.034,.087,abs(rr-7.2)));
      float track=smoothstep(.88,.99,cos(atan(p.x,p.y)*48.));
      paint=mix(paint,vec3(.95,.56,.114),(1.-smoothstep(.21,.28,abs(r-21.68)))*(.42+.58*track));
      float frost=flecks(p*.87)*.37+flecks(p*.19)*.53+flecks(p*5.)*.1;
      paint=mix(paint,vec3(.68,.89,1.),smoothstep(16.,30.,r+frost*9.-3.)*.91);
      vec3 c=paint*shadeLight(point,vec3(0.,1.,0.))+flare*vec3(1.3,.41,.09)*exp(-rr*.24);
      gl_FragColor=vec4(shadeFinish(c,point),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  floor.position.y=-.055;
  const sky=new Mesh(new SphereGeometry(106,40,22),new ShaderMaterial({
    name:"Salmon and turquoise dawn",side:BackSide,depthWrite:false,uniforms,vertexShader,
    fragmentShader:head+`
    void main(){
      vec3 v=normalize(point-cameraPosition);
      float t=smoothstep(-.065,.45,v.y);
      vec3 c=mix(vec3(1.,.46,.32),vec3(.063,.35,.62),t);
      c=mix(c,vec3(.039,.084,.35),smoothstep(.31,.92,v.y));
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      float sun=distance(uv,vec2(-.65,.14));
      c+=vec3(.86,.68,.3)*(exp(-sun*6.)+1.-smoothstep(.126,.131,sun));
      vec2 p=uv*vec2(1.8,7.)+vec2(clock*.018,0.);
      float clouds=.76*flecks(p)+.24*flecks(p*2.9);
      c=mix(c,vec3(1.,.78,.68),smoothstep(.59,.72,clouds)*.76*(1.-smoothstep(.14,.61,v.y)));
      float distant=abs(fract(uv.x*2.6)-.5)*.27+flecks(vec2(uv.x*12.,6.))*.046-.041;
      c=mix(c,mix(vec3(.31,.42,.59),vec3(.84,.87,.97),smoothstep(distant-.046,distant-.041,v.y)),1.-smoothstep(distant,distant+.003,v.y));
      c+=flare*vec3(.19,.085,.044);
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,frame(dt:number,time:number,firing:boolean){
    clock.value=time;flare.value+=(Number(firing)-flare.value)*(1-Math.exp(-dt*(firing?11:2.3)));
  },dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
