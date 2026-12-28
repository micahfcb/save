/** A shallow enamel basin. The spiral follows the actual drain position. */
import { CircleGeometry, Mesh, ShaderMaterial, Vector2 } from "three";
export function makeWater(low:boolean){
  const mat=new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{clock:{value:0},drain:{value:0},sink:{value:new Vector2()}},
    vertexShader:`
      varying vec2 patchAt;
      uniform float clock;
      void main(){
        patchAt=position.xy;
        vec3 v=position;
        v.z+=.034*sin(v.y*2.1+clock*2.)+.021*cos(v.x*2.7-clock*2.1);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,
    fragmentShader:`
      varying vec2 patchAt;
      uniform float clock,drain;
      uniform vec2 sink;
      void main(){
        vec2 p=patchAt;
        float r=length(p);
        vec2 q=p-sink;
        float a=atan(q.y,q.x+.0001),d=length(q);
        float swirl=smoothstep(.66,.98,cos(3.*a+5.*d+clock*8.))*drain;
        float ripple=.5+.5*sin(p.y*5.+clock*2.+1.24*cos(p.x*2.-clock));
        float glint=smoothstep(.89,1.,ripple)*smoothstep(.45,.98,cos(p.x*1.34-clock));
        float bubbles=smoothstep(8.21,8.83,r+.073*sin(a*19.+clock));
        vec3 tint=mix(vec3(.018,.29,.49),vec3(.09,.71,.79),.26+.52*r/9.);
        tint=mix(tint,vec3(.92,1.,.99),clamp(glint*.68+bubbles+.64*swirl,0.,1.));
        gl_FragColor=vec4(tint,.65+.29*max(bubbles,glint));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new Mesh(new CircleGeometry(9,low?40:68),mat);
  mesh.name="Whirlpool";mesh.rotation.x=-Math.PI/2;
  mesh.scale.y=.84;mesh.renderOrder=1;
  return {mesh,show(time:number,level:number,drain:number,x:number,z:number){
    const h=Math.max(0,Math.min(1,level));
    mesh.position.set(0,.063+1.118*h,-1.5);
    mat.uniforms.clock.value=time;
    mat.uniforms.drain.value=Math.max(0,Math.min(1,drain));
    mat.uniforms.sink.value.set(x,-(z+1.5)/.84);
  },dispose(){mat.dispose();mesh.geometry.dispose();}};
}

