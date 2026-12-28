/** A peach sky and paper lights above a picnic table at dusk. */
import { BackSide, CircleGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { look, SHADE } from "../../kit.ts";

const head=`
  #define SHADE_FRAGMENT
  ${SHADE}
  varying vec3 atWorld;
  float gardenHash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float gardenNoise(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(gardenHash(i),gardenHash(i+vec2(1.,0.)),f.x),mix(gardenHash(i+vec2(0.,1.)),gardenHash(i+1.),f.x),f.y);
  }`;
const vertexShader=`
  varying vec3 atWorld;
  void main(){
    atWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(atWorld,1.);
  }`;

export function gingham(){
  const floor=new Mesh(new CircleGeometry(48,128).rotateX(-Math.PI/2),new ShaderMaterial({
    name:"Woven red gingham",uniforms:look,vertexShader,
    fragmentShader:head+`
    void main(){
      vec2 p=atWorld.xz;
      float r=length(p);
      vec2 warp=vec2(sin(p.y*.45)*.06,sin(p.x*.62)*.069);
      vec2 check=abs(fract((p+warp)*.235)-.5);
      vec2 ink=smoothstep(vec2(.239),vec2(.26),check);
      float weave=sin(p.x*40.)*sin(p.y*40.);
      float thread=1.-smoothstep(3.,10.,fwidth(p.x)*40.);
      vec3 cloth=mix(vec3(.86,.55,.43),vec3(.51,.129,.12),(ink.x+ink.y)*.5);
      cloth+=.02*weave*thread;
      float vignette=smoothstep(8.,20.,r);
      cloth=mix(cloth,vec3(.73,.365,.281),.56*(1.-vignette));
      vec3 c=mix(cloth,vec3(.21,.16,.113),smoothstep(22.,22.2,r));
      float stitch=1.-smoothstep(.038,.082,abs(r-21.64));
      c=mix(c,vec3(1.,.85,.64),stitch*(.58+.42*sin(atan(p.x,p.y)*136.)));
      gl_FragColor=vec4(shadeFinish(c*shadeLight(atWorld,vec3(0.,1.,0.)),atWorld),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  floor.position.y=-.055;
  const sky=new Mesh(new SphereGeometry(110,32,20),new ShaderMaterial({
    name:"Lanterns at dusk",side:BackSide,depthWrite:false,uniforms:look,vertexShader,
    fragmentShader:head+`
    void main(){
      vec3 v=normalize(atWorld-cameraPosition);
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      vec3 c=mix(vec3(1.,.57,.24),vec3(.31,.134,.44),smoothstep(.032,.61,uv.y));
      float sun=length(uv-vec2(.68,.167));
      c+=vec3(.95,.55,.18)*exp(-sun*4.3)+vec3(.94,.95,.72)*(1.-smoothstep(.091,.098,sun));
      float clouds=gardenNoise(uv*vec2(2.,10.))*.76+gardenNoise(uv*vec2(6.,29.))*.24;
      c=mix(c,vec3(1.,.87,.61),.58*smoothstep(.59,.67,clouds));
      float ridge=.013+.128*gardenNoise(vec2(uv.x*3.,-4.));
      c=mix(c,vec3(.21,.41,.31),1.-smoothstep(ridge,ridge+.008,uv.y));
      // Paper-cut grove with a low row of striped food stalls. The open
      // gap down the centre keeps the silhouette of the jail legible.
      float j=uv.x*6.3662;
      float leafy=gardenNoise(uv*vec2(41.,49.));
      float h=.043+.106*gardenHash(vec2(floor(j),1.22));
      float crown=length(vec2((fract(j)-.5)*1.53,(uv.y-.008)/h))-.23*leafy;
      vec3 leaf=mix(vec3(.034,.114,.124),vec3(.14,.37,.25),smoothstep(.28,1.,crown));
      leaf+=vec3(.22,.14,.038)*smoothstep(.63,.69,leafy);
      c=mix(c,leaf,1.-smoothstep(.95,1.,crown));
      float booth=uv.x*3.1831;
      float off=abs(fract(booth)-.5);
      float cap=.117-.19*off;
      float stripes=step(.5,fract(booth*12.+.12));
      vec3 roof=mix(vec3(.68,.081,.078),vec3(1.,.71,.32),stripes);
      float hem=.047+.006*cos(booth*75.398);
      if(off<.29 && uv.y<cap){
        vec3 wall=mix(vec3(.14,.047,.082),vec3(.98,.33,.086),(1.-smoothstep(.26,.27,off)));
        if(uv.y<.002 || abs(off-.23)<.013)wall=vec3(.28,.079,.054);
        if(uv.y>.009 && uv.y<.037 && off<.19)wall=vec3(.18,.042,.063);
        if(uv.y>.006 && uv.y<.010 && off<.22)wall=vec3(1.,.58,.2);
        vec2 jars=vec2((fract(booth*17.)-.5)*.23,(uv.y-.015)*3.9);
        if(off<.172 && length(jars)<.026)wall=mix(vec3(.84,.1,.07),vec3(1.,.62,.12),stripes);
        c=mix(wall,roof,smoothstep(hem-.003,hem+.003,uv.y));
      }
      float a=uv.x*2.546;
      float cord=.234-.044*cos(6.283185*a);
      c=mix(c,vec3(.099,.042,.086),1.-smoothstep(.0015,.004,abs(uv.y-cord)));
      float b=floor(a*4.+.5)*.25;
      vec2 q=vec2((a-b)*.4,uv.y-(.208-.044*cos(6.283185*b)));
      float shade=length(q*vec2(1.14,1.));
      if(q.y>.009 && uv.y<cord && abs(q.x)<.0018)c=vec3(.087,.042,.062);
      vec3 rgb=mix(vec3(1.,.21,.075),vec3(1.,.72,.24),mod(b*4.,2.));
      c=mix(c,rgb,1.-smoothstep(.014,.017,shade));
      c+=rgb*.57*exp(-39.*shade);
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;
  return {floor,sky,dispose(){for(const m of [floor,sky]){m.geometry.dispose();m.material.dispose();}}};
}
