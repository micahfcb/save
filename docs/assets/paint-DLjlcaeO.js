import{B as e,Ft as t,Nt as n,R as r,tt as i,vt as a,yt as o,zt as l}from"./scene-0nP_afjM.js";import{o as c,s,t as u}from"./kiln-CY65glG4.js";var d=256;function f(e){let r=new Uint8Array(d*d*4),l=Math.PI*2,c=77,s=()=>(c=c*16807%0x7fffffff)/0x7fffffff,u=Array.from({length:d},s);for(let e=0;e<d;e++)for(let t=0;t<d;t++){let n=t/d,i=e/d,a=n*l,o=i*l,c=Math.exp(-((n-.39)**2*50+(i-.68)**2*167)),f=i+.01*Math.sin(a*2+o*3)+.009*Math.sin(a-o)+.004*Math.cos(a*3+o*6)+.128*c,p=l*(f*8+.16*Math.sin(a+3*o)+.15*Math.cos(a*2-o)),m=Math.sin(p*3+.72*Math.sin(a*3)),h=(f*d+d)%d,g=u[Math.floor(h)]*(1-h%1)+u[(Math.floor(h)+1)%d]*(h%1),_=(e*d+t)*4;r[_]=122+61*Math.cos(p)+28*m+32*(g-.5),r[_+1]=225*Math.max(0,(g-.63)*2.65)*(.63+.37*Math.sin(a*3+o*7)),r[_+2]=Math.min(255,191*Math.max(0,-Math.cos(p))**12+65*Math.max(0,m)**8),r[_+3]=108+52*Math.sin(a*2-o*3)+68*s()}let f=new i(r,d,d,n);return f.wrapS=f.wrapT=t,f.generateMipmaps=!0,f.minFilter=o,f.magFilter=a,f.anisotropy=e,f.needsUpdate=!0,f}var p=`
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
}`,m=`
#define SHADE_FRAGMENT
${r}
uniform sampler2D uSurface; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
// Repeated hand-painted diamonds with a seed of cream at the heart.
// UV is in repeats and signed half-heights, with the middle at zero.
vec3 diamonds(vec2 uv, vec3 base, vec3 petal, float jitter) {
  float x = 2.*fract(uv.x)-1.;
  float d = abs(x)+abs(uv.y)+jitter;
  float aa = min(.28,.04+fwidth(d)*.56);
  vec3 c = mix(base,petal,1.-smoothstep(.69-aa,.69+aa,d));
  float dot1 = length(vec2(x,uv.y));
  float dot2 = length(vec2(abs(x)-.94,uv.y));
  return mix(c,vec3(1.,.79,.37),1.-smoothstep(.13-aa,.17+aa,min(dot1,dot2)));
}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uSurface, at / TILE); float far = distance(cameraPosition, vW), near = 1. - smoothstep(9., 22., far), thin = vGlaze.a, metal = 0., wet = 1.; int kind = int(vHow.y + .5); vec3 col = one;
  if (kind == ${u.drip}) {
    float steps = atan(vM.x,vM.z)*3.81972;
    float y = vR.y/max(.02,vHow.z*.02);
    float j = (s.a-.53)*.16;
    float skirt = .69+.096*sqrt(max(0.,1.-pow(abs(fract(steps*.5)-.5)*2.,2.)))+j*.16;
    col = mix(two,one,smoothstep(skirt-.016,skirt+.016,y));
    col = mix(col,vec3(.84,.43,.064),1.-smoothstep(.012,.032,abs(y-skirt)));
    if (y>.82 && y<1.25) col = diamonds(vec2(steps,(y-1.)*4.8),one,two,j);
    if (y>1.24 && y<1.32) col = mix(one,two,.88);
  }
  else if (kind == ${u.diamond}) {
    col = diamonds(vec2(vR.z*2.6,(vR.y-1.1)*6.8),one,two,(s.a-.5)*.12);
  }
  else if (kind == ${u.cow}) { vec3 q = vR * 1.55 + vec3(1.7, .4, 2.2); float k = sin(q.x * 1.7 + sin(q.z * 1.3) * 1.4) + sin(q.y * 1.9 + sin(q.x * 1.1 + 2.) * 1.3) + sin(q.z * 1.6 + sin(q.y * 1.5) * 1.5), w = fwidth(k) + .02; col = mix(one, two, smoothstep(.62 - w, .62 + w, k + (s.r - .5) * .35)); }
  else if (kind == ${u.stripe}) { float k = abs(fract(vR.y * vHow.z * .05) - .5) * 2., w = fwidth(k) + .01; col = mix(one, two, smoothstep(.5 - w, .5 + w, k)); }
  else if (kind == ${u.gold}) { metal = 1.; } else if (kind == ${u.glass}) { wet = 2.4; }
  // Facets of the gouge across the grain, then a thin wash of color.
  // A rounded edge exposes the honey-colored undercoat.
  vec3 face = normalize(cross(dFdx(vW),dFdy(vW)));
  if (kind != ${u.eye} && kind != ${u.glass} && kind != ${u.glow}) {
    float marks = 1.-.78*metal;
    n = normalize(mix(n,face,.24*marks));
    col *= .81+.36*s.r+.11*s.a-marks*(.31*s.g*near+.21*s.b);
    col = mix(col,col*1.09+vec3(.22,.107,.026),thin*thin*.81);
    col *= 1.-.18*pow(1.-clamp(dot(v,n),0.,1.),2.);
    wet = .16;
  } else wet = kind == ${u.glass} ? 1.52 : .48;
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away;
  vec3 mirror = skyMirror(r, .10 + .15 * s.a), out3 = col * light + mirror * (.055 + .42 * edgeOn) * wet + uKeyColor * (smoothstep(.955, .975, dot(r, uKey)) * .55 + pow(max(dot(r, uKey), 0.), 14.) * .10) * wet * (1. - metal); out3 = mix(out3, col * (skyMirror(r, .45) * 1.35 + light * .35) + uKeyColor * pow(max(dot(r, uKey), 0.), 60.) * .5, metal); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function h(t,n){let r=`${n.bones?`uniform mat4 uBone[${n.bones}];`:``} ${n.head??``}`;return new l({name:`painted wood ${n.name}`,defines:{...n.bones&&{BONES:n.bones},...n.see&&{SEE:1},TILE:(n.tile??1.6).toFixed(2)},uniforms:{...e,uSurface:{value:t},...n.uniforms},vertexShader:p.replace(`HEAD`,r).replace(`MAIN`,n.main??``).replace(`AFTER`,n.after??``),fragmentShader:m.replace(`HEAD`,n.headF??``).replace(`SURFACE`,n.surface??``).replace(`LIT`,n.lit??``)})}var g=`#d83d2b`,_=`#0b6058`,v=`#202039`,y=`#7eba42`,b=`#fff0c8`,x=`#f9b82d`,S=`#92284b`,C=`#a55029`,w=[[0,0],[-.23,.27],[-.27,.55],[-.18,.79],[.01,1],[.14,.76],[.23,.52],[.18,.25]],T=[[0,-1],[.69,0],[0,1],[-.69,0]];function E(e,t,n,r=4){return Array.from({length:r*t},(i,a)=>{let o=a*Math.PI*2/(r*t),l=e*(1-n*(.5-.5*Math.cos(o*t)));return[Math.sin(o)*l,Math.cos(o)*l]})}function D(e,t,n,r,i=0,a=0){e.cut(s(E(t,6,.37,3),1,i,a),.24*t,n,.048*t,!1),e.cut(s(c(.31*t,9),1,i,a),.33*t,r,.038*t,!1)}function O(e,t,n,r,i,a){let o=(t,a,o,l,c=0)=>e.ball([t*n,a*n,r+c*n],[n*o,n*o,.022*n],{...i,color:l},9,5),l=(t,a,o)=>e.roll(t.map(([e,t])=>[e*n,t*n,r+.007*n]),()=>n*a,{...i,color:o},Math.max(4,t.length*2),5),c=a?[`#97284a`,`#123878`,`#b26a0a`,`#106654`][t]:v;switch(t){case 0:o(.02,.24,.057,c),o(.036,.256,.017,b,.016),o(.38,.18,.029,c),l([[-.27,-.1],[-.1,-.16],[.089,-.15]],.044,a?g:_);for(let e of[-1,0,1])o(-.082+.124*e,-.278+.022*e*e,.043,a?c:b);break;case 1:for(let t of[-1,1])o(.28*t,-.232,.11,c),o(.28*t,-.232,.047,x,.023),e.cut([[.035*t,.28],[.158*t,.28],[.252*t,.111],[.035*t,.111]].map(([e,t])=>[e*n,t*n]),2*r+.026*n,{...i,color:a?`#1171a9`:b},.009*n,!1);o(.437,-.051,.045,x);break;case 2:l([[-.55,.12],[-.31,-.129],[.02,-.24],[.32,-.171],[.54,-.024]],.021,a?c:b),o(-.677,.313,.06,c),o(.608,-.016,.04,c);break;case 3:l([[0,-.39],[0,-.05],[0,.36]],.018,a?c:_);for(let e of[-1,1])for(let t of[-.28,-.12,.05,.22])o(.078*e,t,.024,a?_:b);o(-.38,.21,.071,g),o(.376,.34,.071,x)}}export{_ as a,C as c,E as d,w as f,h,y as i,D as l,f as m,x as n,S as o,O as p,v as r,g as s,b as t,T as u};