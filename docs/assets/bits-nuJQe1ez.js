import{M as e,R as t,X as n,at as r,c,f,h,it as s,j as i,p}from"./scene-DhnfL7qq.js";var u=5,d=`${f}
attribute vec4 aBit; uniform vec3 uEye, uInks[3]; uniform vec4 uFree[${u}]; uniform float uSpeed, uBig, uWide; varying vec3 vW, vInk; varying vec2 vAt; varying float vSide;
void main() {
  // Each floats to and fro like a leaf, and turns around its own axis.
  vec3 size = vec3(28., 12., 28.), low = vec3(uEye.x, 0., uEye.z) - vec3(14., 0., 14.), at = aBit.xyz * size; float own = aBit.w * 6.283, t = uTime * (1. + fract(aBit.w * 7.7));
  at += vec3(.5 * sin(t * .8 + own), -uTime * uSpeed * (.7 + .6 * aBit.w), .5 * cos(t * .7 + own)); at = low + mod(at - low, size);
  float a = t * 1.6 + own; vec3 u = vec3(cos(own), 0., sin(own)), v = normalize(vec3(-sin(own) * cos(a), sin(a), cos(own) * cos(a))); float far = distance(at, uEye), show = smoothstep(4.5, 7., far) * (1. - smoothstep(11.5, 14., far)); vec4 mid = viewMatrix * vec4(at, 1.);
  for (int i = 0; i < ${u}; i++) { if (uFree[i].w <= 0.) continue; vec4 c = viewMatrix * vec4(uFree[i].xyz, 1.); show *= smoothstep(uFree[i].w, uFree[i].w * 1.35, length(mid.xy / mid.z - c.xy / c.z) * -c.z); }
  vec3 p = at + (u * position.x * uWide + v * position.y) * uBig * (.7 + .6 * fract(aBit.w * 3.3)) * show; vAt = position.xy;
  vInk = aBit.w < .4 ? uInks[0] : aBit.w < .7 ? uInks[1] : uInks[2]; vSide = abs(dot(cross(u, v), uKey)); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`,a=`
#define SHADE_FRAGMENT
${f}
varying vec3 vW, vInk; varying vec2 vAt; varying float vSide;
void main() {
  if (dot(vAt, vAt) > 1.) discard;
  gl_FragColor = vec4(shadeFinish(vInk * (uFillUp + uKeyColor * (.35 + .65 * vSide)), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function l(f,l){let m=l?f.many:Math.round(f.many*1.9),o=new e,g=new Float32Array(m*4),_=Array.from({length:u},()=>new r);for(let e=0;e<m*4;e++){let t=Math.sin(e*12.9898+4.1)*43758.5453;g[e]=t-Math.floor(t)}o.setAttribute(`position`,new h(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),o.setAttribute(`aBit`,new i(g,4)),o.setIndex([0,1,2,0,2,3]),o.instanceCount=m;let v=new s,y=new n({name:`falling bits`,side:2,vertexShader:d,fragmentShader:a,uniforms:{...p,uEye:{value:v},uFree:{value:_},uWide:{value:f.wide},uInks:{value:f.inks.flat()},uSpeed:{value:f.speed},uBig:{value:f.big}}}),b=new t(o,y);return b.name=`bits of paper`,b.frustumCulled=!1,b.visible=!c(),{mesh:b,frame(e,t,n){v.copy(e),_[0].copy(n);for(let e=1;e<u;e++){let n=t.warnings[t.warnings.length-e];if(!n){_[e].w=0;continue}let[r,,c]=n.pos,f=n.shape.kind===`line`?n.shape.to:n.pos;_[e].set((r+f[0])/2,.2,(c+f[2])/2,n.shape.kind===`ring`?n.shape.r:Math.hypot(f[0]-r,f[2]-c)/2+n.shape.w)}},dispose(){o.dispose(),y.dispose()}}}export{l as t};