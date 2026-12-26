import{At as e,Dt as c,Q as n,R as r,Tt as i,mt as a,pt as o,z as s}from"./scene-BZ40896P.js";import{t}from"./kiln-Cp77bwLp.js";var l=256;function u(e){let r=new Uint8Array(l*l*4),s=77,t=()=>(s=s*16807%0x7fffffff)/0x7fffffff,u=Array.from({length:81},()=>[.12+.76*t(),.12+.76*t()]),d=Array.from({length:1024},t),f=(e,c,n)=>{let r=e*n,i=c*n,a=Math.floor(r),o=Math.floor(i),s=r-a,t=i-o,l=s*s*(3-2*s),u=t*t*(3-2*t),f=(e,c)=>d[c%n*7%32*32+e%n*5%32];return(f(a,o)*(1-l)+f(a+1,o)*l)*(1-u)+(f(a,o+1)*(1-l)+f(a+1,o+1)*l)*u};for(let e=0;e<l;e++)for(let c=0;c<l;c++){let n=c/l*9,i=e/l*9,a=Math.floor(n),o=Math.floor(i),s=9,t=9;for(let e=-1;e<=1;e++)for(let c=-1;c<=1;c++){let r=u[(o+e+9)%9*9+(a+c+9)%9],l=Math.hypot(a+c+r[0]-n,o+e+r[1]-i);l<s?(t=s,s=l):l<t&&(t=l)}let d=(e*l+c)*4,p=c/l,m=e/l;r[d]=255*(.55*f(p,m,4)+.45*(f(p,m,2)*.5+.5*(.5+.5*Math.sin((m*14+f(p,m,4)*1.4)*Math.PI*2)))),r[d+1]=255*Math.max(0,1-(t-s)/.055),r[d+2]=0,r[d+3]=255*(.6*f(p,m,2)+.4*f(p,m,8))}for(let e=0;e<46;e++){let e=Math.floor(t()*l),c=Math.floor(t()*l),n=.8+1.5*t();for(let i=-3;i<=3;i++)for(let a=-3;a<=3;a++){let o=((c+i+l)%l*l+(e+a+l)%l)*4+2;r[o]=Math.max(r[o],255*Math.max(0,Math.min(1,n-Math.hypot(a,i)+.5)))}}let p=new n(r,l,l,i);return p.wrapS=p.wrapT=c,p.generateMipmaps=!0,p.minFilter=a,p.magFilter=o,p.anisotropy=e,p.needsUpdate=!0,p}var d=`
#include <common>
${r}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; AFTER
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,f=`
#define SHADE_FRAGMENT
${r}
uniform sampler2D uSurface; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
float hash11(float x) { return fract(sin(x * 91.345) * 47453.545); }
/** Glaze that ran down from above: 1 where it is. line: height at which it would end, long: how far drops run. edge: near its thick lower lip. */
float dripAt(float y, float turn, float line, float far, out float edge) {
  float lane = floor(turn), f = (fract(turn) - .5) * 2., own = hash11(lane + 3.), side = f > 0. ? hash11(lane + 4.) : hash11(lane + 2.), low = line - far * mix(own, min(own, side), smoothstep(.55, 1., abs(f))) - far * .35 * (sqrt(max(0., 1. - f * f)) - 1.);
  float d = y - low, w = max(fwidth(y), .004); edge = exp(-max(d, 0.) / (far * .16)); return smoothstep(-w, w, d);
}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uSurface, at / TILE); float far = distance(cameraPosition, vW), near = 1. - smoothstep(9., 22., far), thin = vGlaze.a, metal = 0., wet = 1.; int kind = int(vHow.y + .5); vec3 col = one;
  if (kind == ${t.drip}) { float edge, k = dripAt(vR.y, atan(vM.x, vM.z) * 3.2 + vHow.z, vHow.z * .02, .9, edge); col = mix(two * (1. - .22 * (1. - k) * smoothstep(.0, .5, edge)), one * (1. + .16 * edge), k); n = normalize(n - vec3(0., 1., 0.) * k * edge * .35); }
  else if (kind == ${t.cow}) { vec3 q = vR * 1.55 + vec3(1.7, .4, 2.2); float k = sin(q.x * 1.7 + sin(q.z * 1.3) * 1.4) + sin(q.y * 1.9 + sin(q.x * 1.1 + 2.) * 1.3) + sin(q.z * 1.6 + sin(q.y * 1.5) * 1.5), w = fwidth(k) + .02; col = mix(one, two, smoothstep(.62 - w, .62 + w, k + (s.r - .5) * .35)); }
  else if (kind == ${t.stripe}) { float k = abs(fract(vR.y * vHow.z * .05) - .5) * 2., w = fwidth(k) + .01; col = mix(one, two, smoothstep(.5 - w, .5 + w, k)); }
  else if (kind == ${t.gold}) { metal = 1.; } else if (kind == ${t.glass}) { wet = 2.4; }
  // Thick glaze is deep in color, thin glaze lets the clay through.
  col *= .86 + .2 * s.r + .10 * s.a; col = mix(col, col * 1.18 + vec3(.13, .115, .085), thin * thin * .85); col *= 1. - .30 * s.g * near * (1. - metal); col = mix(col, vec3(.20, .12, .07), s.b * .30 * near * (1. - metal));
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away;
  vec3 mirror = skyMirror(r, .10 + .15 * s.a), out3 = col * light + mirror * (.055 + .42 * edgeOn) * wet + uKeyColor * (smoothstep(.955, .975, dot(r, uKey)) * .55 + pow(max(dot(r, uKey), 0.), 14.) * .10) * wet * (1. - metal); out3 = mix(out3, col * (skyMirror(r, .45) * 1.35 + light * .35) + uKeyColor * pow(max(dot(r, uKey), 0.), 60.) * .5, metal); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function p(c,n){let r=`${n.bones?`uniform mat4 uBone[${n.bones}];`:``} ${n.head??``}`;return new e({name:`glaze ${n.name}`,defines:{...n.bones&&{BONES:n.bones},...n.see&&{SEE:1},TILE:(n.tile??1.6).toFixed(2)},uniforms:{...s,uSurface:{value:c},...n.uniforms},vertexShader:d.replace(`HEAD`,r).replace(`MAIN`,n.main??``).replace(`AFTER`,n.after??``),fragmentShader:f.replace(`HEAD`,n.headF??``).replace(`SURFACE`,n.surface??``).replace(`LIT`,n.lit??``)})}export{p as n,u as t};