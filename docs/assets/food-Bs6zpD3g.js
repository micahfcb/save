import{B as e,Ft as t,Nt as n,R as r,tt as c,vt as a,yt as o,zt as s}from"./scene-0nP_afjM.js";import{i}from"./kiln-CY65glG4.js";var l=Math.hypot(.55,.78,.42),u=[.55/l,.78/l,.42/l],d={plain:0,bread:1,crust:2,wet:3,crispy:4,steel:5,knobs:6,jelly:7,cloth:8,eye:9,hole:10,rim:11,shell:12,mouth:13,dots:14,skin:15},f=256;function p(e){let r=new Uint8Array(f*f*4),s=4711,i=()=>(s=s*16807%0x7fffffff)/0x7fffffff,l=e=>{let t=Array.from({length:e*e},()=>[i(),i(),.45+.55*i()]);return(n,r)=>{let c=n*e,a=r*e,o=Math.floor(c),s=Math.floor(a),i=0;for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++){let l=t[(s+n+e)%e*e+(o+r+e)%e],u=Math.hypot(o+r+l[0]-c,s+n+l[1]-a);i=Math.max(i,l[2]*Math.sqrt(Math.max(0,1-(u/.72)**2)))}return i}},u=l(11),d=l(26),p=Array.from({length:1024},i),m=Array.from({length:120},()=>[i()*f,i()*f,1.2+4.2*i()**3,.6+.8*i()]),h=(e,t,n,r=n)=>{let c=e*n,a=t*r,o=Math.floor(c),s=Math.floor(a),i=c-o,l=a-s,u=i*i*(3-2*i),d=l*l*(3-2*l),f=(e,t)=>p[t%r*7%32*32+e%n*5%32];return(f(o,s)*(1-u)+f(o+1,s)*u)*(1-d)+(f(o,s+1)*(1-u)+f(o+1,s+1)*u)*d};for(let e=0;e<f;e++)for(let t=0;t<f;t++){let n=(e*f+t)*4,c=t/f,a=e/f;r[n]=255*Math.min(1,.62*u(c,a)+.38*d(c,a)),r[n+2]=255*(.6*h(c,a,2,32)+.4*h(c,a,4,16)),r[n+3]=255*(.65*h(c,a,3)+.35*h(c,a,9))}for(let[e,t,n,c]of m)for(let a=-8;a<=8;a++)for(let o=-8;o<=8;o++){let s=((Math.round(t)+a+f)%f*f+(Math.round(e)+o+f)%f)*4+1;r[s]=Math.max(r[s],255*Math.max(0,Math.min(1,n-Math.hypot(o,a*c)+.6)))}let g=new c(r,f,f,n);return g.wrapS=g.wrapT=t,g.generateMipmaps=!0,g.minFilter=o,g.magFilter=a,g.anisotropy=e,g.needsUpdate=!0,g}var m=e=>`vec3(${i(e).map(e=>e.toFixed(4)).join(`, `)})`,h=`
vec3 napkinAt(vec2 p, float soft) {
  vec2 q = abs(fract(p / ${3.8.toFixed(2)}) - .5) * 2., w = vec2(soft) + .004, on = smoothstep(.5 - w, .5 + w, q); float both = on.x + on.y;
  return mix(mix(${m(`#f7f1e2`)}, ${m(`#8fb9e0`)}, min(both, 1.)), ${m(`#4a82c0`)}, max(both - 1., 0.));
}`,g=`
#include <common>
${r}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n;
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,_=`
#define SHADE_FRAGMENT
${r}
${h}
uniform sampler2D uFood; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
/** Turns the normal by a height in meters. */
vec3 bump(vec3 n, float h) { vec3 sx = dFdx(vW), sy = dFdy(vW), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  #ifdef NEAR
    shadeNear(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uFood, at / TILE); float far = distance(cameraPosition, vW), near = 1. - smoothstep(10., 30., far), thin = vGlaze.a, wet = .35, tight = 18., metal = 0., inner = 0.; int kind = int(vHow.y + .5); vec3 col = one;
  col *= .90 + .2 * s.a;
  if (kind == ${d.bread}) { col = mix(col, two, .35 * s.a) * (1. - .42 * s.g * near) * (.94 + .1 * s.r); n = bump(n, -s.g * .035 * near); wet = .08; }
  else if (kind == ${d.crust}) { float up = clamp(n.y * .8 + .3 + (s.a - .5) * .5, 0., 1.); col = mix(two, one, up); n = bump(n, s.a * .03); wet = .55; tight = 26.; }
  else if (kind == ${d.wet}) { wet = 1.; tight = 70.; }
  else if (kind == ${d.crispy} || kind == ${d.shell}) { float h = s.r; col = mix(one * vec3(.86, .70, .55), mix(one, two, smoothstep(.45, 1., h) * .55), smoothstep(.05, .5, h)); col = mix(col, one * vec3(.84, .62, .40), smoothstep(.60, .85, s.a) * .45); n = bump(n, h * .055 * mix(.3, 1., near)); wet = .45; tight = 14.; }
  else if (kind == ${d.knobs}) { float h = texture2D(uFood, at / (TILE * .8)).r; col = mix(one * .42, mix(one, two, smoothstep(.6, 1., h) * .6), smoothstep(.1, .7, h)); n = bump(n, h * .10); wet = .15; }
  else if (kind == ${d.cloth}) { float w = sin((at.x + at.y) * 90.) * near; col *= 1. + .06 * w; wet = .05; }
  else if (kind == ${d.jelly}) { inner = 1.; wet = 1.6; tight = 90.; }
  else if (kind == ${d.steel}) { metal = 1.; }
  else if (kind == ${d.skin}) { col *= 1. - .10 * smoothstep(.55, .9, texture2D(uFood, at / (TILE * .5)).r); n = bump(n, texture2D(uFood, at / (TILE * .45)).r * .018); wet = .4; }
  SURFACE
  col = mix(col, col * 1.12 + .05, thin * .6);
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away, spark = pow(max(dot(r, uKey), 0.), tight);
  vec3 out3 = col * light + (skyMirror(r, .35) * (.03 + .30 * edgeOn) + uKeyColor * spark * .45) * wet;
  if (inner > .5) { float thick = 1. - away; vec3 through = uKeyColor * (.30 + .5 * pow(max(dot(-v, uKey) * .5 + .5, 0.), 2.)) + uFillUp; out3 = one * (light * .45 + through * (.35 + .5 * away)) + two * edgeOn * .45 + (skyMirror(r, .1) * (.06 + .5 * edgeOn) + uKeyColor * smoothstep(.965, .98, dot(r, uKey)) * .8); }
  if (metal > .5) {
    // Brushed steel: the light runs across the strokes in broad bands, and the napkin, the trees and the sky lie in it, all of them gray.
    float line = texture2D(uFood, at * vec2(.6, 2.6) / TILE).b, brush = (line - .5) * .8; vec3 q = normalize(r + vec3(brush * .10, brush * .22, 0.)); float h = q.y, turn = atan(q.x, q.z);
    vec3 up = mix(vec3(.62, .68, .74), vec3(.20, .27, .36), smoothstep(.1, .8, h)) + vec3(.55, .54, .50) * smoothstep(.55, 1., sin(turn * 5. + 1.) * .5 + .5) * .8, low = vec3(.26, .26, .27);
    if (h < -.02) { vec2 hit = vW.xz + q.xz * min((vW.y + .2) / -h, 60.); low = mix(vec3(.30, .30, .31), napkinAt(hit, .14) * .85, smoothstep(50., 16., length(hit)) * .75); }
    vec3 mirror = mix(low, up, smoothstep(-.05, .05, h)); mirror = mix(mirror, vec3(.13, .22, .12), smoothstep(.02, .06, h) * smoothstep(.30 + .07 * sin(turn * 9.), .20, h) * .75);
    out3 = one * mirror * (.72 + .30 * line) * vec3(.93, .97, 1.) + one * light * .08 + uKeyColor * pow(max(dot(q, uKey), 0.), 26.) * .7 + vec3(.5, .52, .55) * edgeOn * .35;
  }
  out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function v(t,n){let r=`${n.bones?`uniform mat4 uBone[${n.bones}];`:``} ${n.head??``}`;return new s({name:`food ${n.name}`,defines:{...n.bones&&{BONES:n.bones},...n.see&&{SEE:1},...n.near&&{NEAR:1},TILE:(n.tile??2).toFixed(2)},uniforms:{...e,uFood:{value:t},...n.uniforms},vertexShader:g.replace(`HEAD`,r).replace(`MAIN`,n.main??``),fragmentShader:_.replace(`HEAD`,n.headF??``).replace(`SURFACE`,n.surface??``).replace(`LIT`,n.lit??``)})}export{m as a,p as i,d as n,u as o,v as r,h as t};