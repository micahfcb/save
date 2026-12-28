import{B as e,R as t,St as n,Wt as r,Y as i,zt as a}from"./scene-0nP_afjM.js";var o=`
  #define SHADE_FRAGMENT
  ${t}
  varying vec3 atWorld;
  float hash2d(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise2d(vec2 p){
    vec2 i=floor(p);
    vec2 f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash2d(i),hash2d(i+vec2(1.,0.)),f.x),mix(hash2d(i+vec2(0.,1.)),hash2d(i+1.),f.x),f.y);
  }`,s=`
  varying vec3 atWorld;
  void main(){
    atWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(atWorld,1.);
  }`;function c(t,c,l){let u=new n(new i(48,128).rotateX(-Math.PI/2),new a({name:t+` ground`,uniforms:e,vertexShader:s,fragmentShader:o+`
    void main(){
      vec2 p=atWorld.xz;
      float r=length(p);
      ${c}
      gl_FragColor=vec4(shadeFinish(c*shadeLight(atWorld,vec3(0.,1.,0.)),atWorld),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));u.position.y=-.055;let d=new n(new r(110,12,8),new a({name:t+` sky`,side:1,depthWrite:!1,uniforms:e,vertexShader:s,fragmentShader:o+`
    void main(){
      vec3 v=normalize(atWorld-cameraPosition);
      vec2 uv=vec2(atan(v.x,-v.z),v.y);
      ${l}
      gl_FragColor=vec4(shadeGrade(c),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));return d.frustumCulled=!1,d.renderOrder=-1,{floor:u,sky:d,dispose(){for(let e of[u,d])e.geometry.dispose(),e.material.dispose()}}}export{c as t};