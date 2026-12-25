import{Nt as e,P as t,Pt as n,R as r,Tt as i,V as a,ot as o,pt as s,st as c,z as l}from"./scene-jQ_YvxFA.js";var u=5,d=`${r}
attribute vec4 aBit; uniform vec3 uEye, uInks[3]; uniform vec4 uFree[${u}]; uniform float uSpeed, uBig, uWide; varying vec3 vW, vInk; varying vec2 vAt; varying float vSide;
void main() {
  // Each floats to and fro like a leaf, and turns around its own axis.
  vec3 size = vec3(28., 12., 28.), low = vec3(uEye.x, 0., uEye.z) - vec3(14., 0., 14.), at = aBit.xyz * size; float own = aBit.w * 6.283, t = uTime * (1. + fract(aBit.w * 7.7));
  at += vec3(.5 * sin(t * .8 + own), -uTime * uSpeed * (.7 + .6 * aBit.w), .5 * cos(t * .7 + own)); at = low + mod(at - low, size);
  float a = t * 1.6 + own; vec3 u = vec3(cos(own), 0., sin(own)), v = normalize(vec3(-sin(own) * cos(a), sin(a), cos(own) * cos(a))); float far = distance(at, uEye), show = smoothstep(4.5, 7., far) * (1. - smoothstep(11.5, 14., far)); vec4 mid = viewMatrix * vec4(at, 1.);
  for (int i = 0; i < ${u}; i++) { if (uFree[i].w <= 0.) continue; vec4 c = viewMatrix * vec4(uFree[i].xyz, 1.); show *= smoothstep(uFree[i].w, uFree[i].w * 1.35, length(mid.xy / mid.z - c.xy / c.z) * -c.z); }
  vec3 p = at + (u * position.x * uWide + v * position.y) * uBig * (.7 + .6 * fract(aBit.w * 3.3)) * show; vAt = position.xy;
  vInk = aBit.w < .4 ? uInks[0] : aBit.w < .7 ? uInks[1] : uInks[2]; vSide = abs(dot(cross(u, v), uKey)); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`,f=`
#define SHADE_FRAGMENT
${r}
varying vec3 vW, vInk; varying vec2 vAt; varying float vSide;
void main() {
  if (dot(vAt, vAt) > 1.) discard;
  gl_FragColor = vec4(shadeFinish(vInk * (uFillUp + uKeyColor * (.35 + .65 * vSide)), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function p(r,p){let m=p?r.many:Math.round(r.many*1.9),h=new c,g=new Float32Array(m*4),_=Array.from({length:u},()=>new n);for(let e=0;e<m*4;e++){let t=Math.sin(e*12.9898+4.1)*43758.5453;g[e]=t-Math.floor(t)}h.setAttribute(`position`,new a(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),h.setAttribute(`aBit`,new o(g,4)),h.setIndex([0,1,2,0,2,3]),h.instanceCount=m;let v=new e,y=new i({name:`falling bits`,side:2,vertexShader:d,fragmentShader:f,uniforms:{...l,uEye:{value:v},uFree:{value:_},uWide:{value:r.wide},uInks:{value:r.inks.flat()},uSpeed:{value:r.speed},uBig:{value:r.big}}}),b=new s(h,y);return b.name=`bits of paper`,b.frustumCulled=!1,b.visible=!t(),{mesh:b,frame(e,t,n){v.copy(e),_[0].copy(n);for(let e=1;e<u;e++){let n=t.warnings[t.warnings.length-e];if(!n){_[e].w=0;continue}let[r,,i]=n.pos,a=n.shape.kind===`line`?n.shape.to:n.pos;_[e].set((r+a[0])/2,.2,(i+a[2])/2,n.shape.kind===`ring`?n.shape.r:Math.hypot(a[0]-r,a[2]-i)/2+n.shape.w)}},dispose(){h.dispose(),y.dispose()}}}export{p as t};