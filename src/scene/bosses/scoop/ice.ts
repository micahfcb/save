/** A polished ice patch with a faint trailing front during the skate. */
import { Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { look, SHADE } from "../../kit.ts";

const vertex = /* glsl */ `
varying vec2 vQ; varying vec3 vW;
void main(){
  vQ=uv*2.-1.;
  vec4 w=modelMatrix*vec4(position,1.);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}
`;
const fragment = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec2 vQ; varying vec3 vW;
uniform float uLife,uSlide;
float crack(vec2 p,vec2 start,float a) {
  vec2 q=p-start;
  vec2 v=vec2(cos(a),sin(a));
  float along=dot(q,v);
  float side=abs(q.x*v.y-q.y*v.x+.024*sin(along*27.));
  return smoothstep(-.02,.14,along)*(1.-smoothstep(.30,.84,along))*(1.-smoothstep(.012,.027,side));
}
void main(){
  vec2 p=vec2(vQ.x,-vQ.y);
  float a=atan(p.y,p.x), len=length(p);
  float r=len+.028*sin(a*5.1)+.018*cos(a*9.);
  float alpha=1.-smoothstep(.93,1.02,r);
  float rim=smoothstep(.85,.945,r)*(1.-smoothstep(.962,1.012,r));
  float grain=.12*sin((p.x-p.y*.41)*21.+uTime*.8)+.09*cos(p.y*19.+p.x*3.);
  float foot=1.-smoothstep(.09,.16,abs(p.x + p.y*.63 - .21));
  float facets=crack(p,vec2(.10,.16),.22)+crack(p,vec2(.10,.16),2.91)
    +crack(p,vec2(.10,.16),4.19)+crack(p,vec2(-.29,-.34),5.82)
    +crack(p,vec2(-.29,-.34),2.64)+crack(p,vec2(.24,-.17),5.38);
  float glint=pow(.5+.5*cos((p.x*.52-p.y)*10.-uTime*1.8),19.);
  vec3 c=mix(vec3(.22,.56,.83),vec3(.65,1.,1.08),.48+.27*grain) + vec3(.33,.42,.49)*(rim+foot*.24+glint*.16+facets*.23);
  c+=vec3(.14,.17,.19)*uSlide*max(0.,p.y);
  float opacity=alpha*uLife*(.82+rim*.12);
  gl_FragColor=shadeBlend(vec4(c*opacity,opacity),vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createIce() {
  const uniforms={...look,uLife:{value:1},uSlide:{value:0}};
  const material=new ShaderMaterial({
    name:"shining ice",uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,
    depthWrite:false,premultipliedAlpha:true,
  });
  const root=new Mesh(new PlaneGeometry(2,2).rotateX(-Math.PI/2),material);
  root.name="ice track";
  root.frustumCulled=false;
  root.renderOrder=2;
  return {
    root,
    frost(opacity:number,slide:number){uniforms.uLife.value=opacity;uniforms.uSlide.value=slide;},
    clear(){root.geometry.dispose();material.dispose();},
  };
}
