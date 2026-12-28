import{B as e,Bt as t,Dt as n,Gt as r,Jt as i,R as a,St as o,U as s,Vt as c,W as l,Wt as u,Xt as d,Y as f,Z as p,_t as m,dt as h,et as g,zt as _}from"./scene-0nP_afjM.js";import{n as v,r as y}from"./pieces-Bj5CMFVo.js";var b=`#e8ab4c`,x=`#ffe48e`,S=`#f48080`,C=`#7edbd0`,w=.146,{PI:T,sin:E,cos:D}=Math,O=7;function k(e,t,i=0,a=0){let o=e?48:24,c=new n(1,0),d=new u(1,e?16:10,e?10:6),f=[{shape:new g(t*.92,t*.88,.144,o),at:[0,a+.072,0],color:b,bone:i},{shape:new g(t*.83,t*.86,.054,o),at:[0,a+.125,0],color:x,bone:i},{shape:new g(t*.801,t*.816,.024,o),at:[0,a+w,0],color:`#f6dda0`,glow:.19,bone:i},{shape:new r(t*.804,.022,e?9:5,o),at:[0,a+w+.017,0],turn:[T/2,0,0],color:`#fff9ca`,glow:.54,bone:i},{shape:function(e,t){let n=e?112:56,r=[],i=[];for(let e=0;e<=n;e++){let a=e*2*T/n,o=E(a),s=D(a),c=Math.max(0,D(a*O))**1.39,l=.271+.432*c,u=t*(1+.1*c),d=t*.836;if(r.push(u*s,.081,u*o,u*s,l,u*o,d*s,l-.022,d*o,d*s,.081,d*o),e===n)continue;let f=e*4,p=f+4;for(let e=0;e<4;e++){let t=f+e,n=f+(e+1)%4,r=p+(e+1)%4,a=p+e;i.push(t,n,a,n,r,a)}}let a=new l;return a.setAttribute(`position`,new s(new Float32Array(r),3)),a.setIndex(i),a.computeVertexNormals(),a}(e,t),at:[0,a,0],color:b,bone:i},{shape:new r(t*.995,.045,7,o),at:[0,a+.097,0],turn:[T/2,0,0],color:x,bone:i},{shape:new r(t*.948,.026,6,o),at:[0,a+.157,0],turn:[T/2,0,0],color:`#bb7542`,bone:i}];for(let e=0;e<O;e++){let n=e*2*T/O,r=D(n),o=E(n);f.push({shape:d,at:[t*1.1*r,a+.725,t*1.1*o],size:[.102,.16,.112],turn:[.18,-n,0],color:x,bone:i},{shape:c,at:[t*1.043*r,a+.34,t*1.043*o],size:[.103,.137,.055],turn:[0,T/2-n,0],color:e%2?C:S,glow:.26,bone:i},{shape:d,at:[t*1.015*r,a+.199,t*1.015*o],size:[.034,.043,.03],color:`#ffeb9c`,glow:.19,bone:i})}return f.push({shape:d,at:[0,a+.173,.071],size:[.111,.015,.18],color:`#ce9650`,bone:i},{shape:d,at:[0,a+.176,-.159],size:[.043,.016,.184],color:`#ce9650`,bone:i}),f}var A={squash:1,wave:0,phase:0},j=`#76df54`,M=`#c8f49e`,N=`#40934d`,P=e=>Math.max(0,Math.min(1,e));function F(e,t,n){let r=P(e[1]/n),i=1+(1-t.squash)*(.49-.25*r),a=t.phase-r*4.8,o=t.wave*.052*Math.sin(a)*r,s=t.cap??t.squash,c=t.squash+(s-t.squash)*r*r;return[e[0]*(i+o)+t.wave*r*r*Math.sin(a),e[1]*c+t.wave*r*.17*Math.sin(a-.67)*(t.cap===void 0?1:1-.74*r),e[2]*(i+o)+t.wave*r*r*.39*Math.cos(a)]}function I(e,t,n,r=!1){let a=new m((r?[[0,.009],[.8,.009],[.932,.043],[.991,.1],[1,.24],[.967,.5],[.936,.75],[.87,.92],[.746,1],[.5,1.024],[0,1.026]]:[[0,.003],[.8,.003],[.96,.024],[1,.067],[.987,.104],[.916,.135],[.965,.166],[.969,.207],[.908,.278],[.838,.305],[.768,.312],[.842,.35],[.93,.48],[.86,.64],[.762,.77],[.708,.803],[.764,.837],[.75,.871],[.664,.904],[.597,.922],[.543,.988],[.238,1.016],[0,1.02]]).map(([e,r])=>new i(e*n,r*t)),e?78:36),o=a.getAttribute(`position`);for(let e=0;e<o.count;e++){let n=o.getX(e),i=o.getY(e),a=o.getZ(e),s=Math.atan2(a,n),c=i/t,l=1+(.046+.014*Math.cos(c*L))*(1-c)*Math.cos(s*(r?8:9))+.013*Math.sin(s*3+c*4)+.01*Math.sin(s*6-c*6),u=r?0:1-P((c-.32)/.14),d=.5+.5*Math.cos(10*s),f=l+u*(.044-.16*d);o.setXYZ(e,n*f,i+u*c*t*.084*d,a*f)}return a.computeVertexNormals(),a}var L=Math.PI*2,R=`
uniform vec4 uDeform;
uniform float uCrest;
varying vec3 vP,vW,vN;
vec3 jiggle(vec3 p) {
  float h=clamp(p.y/uDeform.w,0.,1.);
  float stretch=1.+(1.-uDeform.x)*(.49-.25*h), phase=uDeform.z-h*4.8;
  float squeeze=uDeform.y*.052*sin(phase)*h;
  float squash=uDeform.x+(uCrest<0.?0.:uCrest-uDeform.x)*h*h;
  return vec3(p.x*(stretch+squeeze)+uDeform.y*h*h*sin(phase),
    p.y*squash+uDeform.y*h*.17*sin(phase-.67)*(uCrest<0.?1.:1.-.74*h),
    p.z*(stretch+squeeze)+uDeform.y*h*h*.39*cos(phase));
}
void main(){
  vP=position;
  vec3 p=jiggle(position);
  mat3 d=mat3(jiggle(position+vec3(.004,0.,0.))-p,
    jiggle(position+vec3(0.,.004,0.))-p,jiggle(position+vec3(0.,0.,.004))-p);
  mat3 w=mat3(modelMatrix)*d;
  vN=mat3(cross(w[1],w[2]),cross(w[2],w[0]),cross(w[0],w[1]))*normal;
  vec4 wp=modelMatrix*vec4(p,1.);
  vW=wp.xyz;
  gl_Position=projectionMatrix*viewMatrix*wp;
}
`,z=`
#define SHADE_FRAGMENT
${a}
uniform vec4 uDeform;
uniform vec3 uGreen;
uniform float uOpacity,uPulse;
varying vec3 vP,vW,vN;
float panel(vec3 r,vec3 axis,vec2 span) {
  vec3 d=normalize(axis),tx=normalize(cross(vec3(0.,1.,0.),d)),ty=cross(d,tx);
  vec2 t=abs(vec2(dot(r,tx),dot(r,ty)));
  vec2 band=1.-smoothstep(span,span+vec2(.067),t);
  return band.x*band.y*smoothstep(.13,.44,dot(r,d));
}
void main(){
  vec3 n=normalize(vN),v=normalize(cameraPosition-vW),r=reflect(-v,n);
  float h=clamp(vP.y/uDeform.w,0.,1.);
  float opposite=clamp(dot(-v,uKey),0.,1.), edge=1.-max(dot(n,v),0.);
  float rim=pow(edge,2.3);
  float soft=panel(r,vec3(-.44,.65,.66),vec2(.54,.11));
  float litRim=panel(r,vec3(.34,.58,-.73),vec2(.34,.20));
  float key=pow(max(dot(r,uKey),0.),83.);
  vec3 light=shadeLight(vW,n);
  vec3 gel=mix(uGreen*.57,uGreen*1.57,smoothstep(.0,.87,h));
  if(uDeform.w > 3.){
    float flan = h - .016 * cos(10. * atan(vP.z,vP.x));
    vec3 peel = mix(vec3(.006,.143,.17),vec3(.027,.68,.32),smoothstep(.045,.32,flan));
    gel = mix(peel,gel,smoothstep(.27,.34,flan));
    float ripple = abs(flan - .163);
    gel = mix(gel,vec3(1.15,.84,.16),1. - smoothstep(.012,.023,ripple));
    gel = mix(gel,vec3(.91,1.27,.56),1. - smoothstep(.01,.032,abs(flan - .291)));
    gel = mix(gel,vec3(.018,.45,.22),smoothstep(.78,.82,h)*(1. - smoothstep(.86,.89,h)));
  }
  vec3 col=gel*(.52+.43*light)+vec3(.49,.93,.58)*(rim*(.62+.29*opposite));
  col+=vec3(.92,1.22,.99)*(soft*.72+litRim*.27)+key*uKeyColor*.85;
  col+=uPulse*vec3(.41,.72,.33)*(.21+.79*rim);
  float opacity=uOpacity*(.65+.14*rim+.12*soft+.061*(1.-h));
  gl_FragColor=shadeBlend(vec4(col*opacity,opacity),vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function B(t,n=j){let r={...e,uGreen:{value:new p(n)},uDeform:{value:new d(1,0,0,t)},uCrest:{value:-1},uOpacity:{value:1},uPulse:{value:0}};return{material:new _({name:`translucent jelly`,uniforms:r,vertexShader:R,fragmentShader:z,transparent:!0,depthWrite:!1,premultipliedAlpha:!0}),shape(e,n=1,i=0){r.uDeform.value.set(e.squash,e.wave,e.phase,t),r.uCrest.value=e.cap??-1,r.uOpacity.value=n,r.uPulse.value=i},color(e){r.uGreen.value.set(e)}}}var V=.51;function H(e,n=j){let i=new h,a=B(V,n),s=e?49:26,l=new o(I(e,V,.97,!0),a.material),u=new o(y([{shape:new g(.942,.922,.066,s),at:[0,.035,0],color:`#57965d`},{shape:new r(.885,.048,6,s),at:[0,.069,0],turn:[Math.PI/2,0,0],color:`#9ad979`}]),v({rim:.49,gloss:.35})),d=v({rim:.63,gloss:.47}),p=new o(y([{shape:new r(.743,.022,7,s),at:[0,0,0],turn:[Math.PI/2,0,0],color:b,glow:.27},{shape:new r(.636,.018,6,s),at:[0,.002,0],turn:[Math.PI/2,0,0],color:`#d3ef8c`,glow:.24},{shape:new f(.421,s).rotateX(-Math.PI/2),at:[0,-.003,0],color:`#8bc95d`,glow:.19},{shape:function(){let e=new t;return e.moveTo(-.12,-.39),e.lineTo(.12,-.39),e.lineTo(.12,.07),e.lineTo(.32,.07),e.lineTo(0,.42),e.lineTo(-.32,.07),e.lineTo(-.12,.07),e.closePath(),new c(e)}().rotateX(-Math.PI/2),at:[0,.009,0],size:[.75,1,.75],color:x,glow:.43}]),d);return i.name=`jelly trampoline`,l.name=`jelly pad skirt`,l.frustumCulled=p.frustumCulled=u.frustumCulled=!1,l.renderOrder=1,i.add(u,p,l),{root:i,shape(e,t=0,n=1){a.shape(e,n,t),p.position.set(...F([0,V*1.037,0],e,V)),p.scale.setScalar(1+(1-e.squash)*.19),p.rotation.z=.18*e.wave*Math.sin(e.phase),d.color.setRGB(1,1+t*.14,1-t*.22)},clear(){for(let e of[l,p,u])e.geometry.dispose(),e.material.dispose();i.clear()}}}export{M as a,F as c,w as d,b as f,j as i,I as l,k as m,H as n,A as o,x as p,N as r,B as s,V as t,C as u};