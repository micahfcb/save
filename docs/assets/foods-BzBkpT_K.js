import{B as e,Ft as t,Nt as n,R as r,Xt as i,Yt as a,tt as o,vt as s,xt as c,yt as l,zt as u}from"./scene-0nP_afjM.js";import{a as d,n as f}from"./kiln-CY65glG4.js";var p=Math.hypot(.5,.8,.42),m=[.5/p,.8/p,.42/p],h=e=>[...e.solids.filter(e=>e.look===`stall`).map(e=>{let t=new a(0,0,3.1).applyAxisAngle(new a(0,1,0),-e.turn);return new i(e.pos[0]+t.x,3.4,e.pos[2]+t.z,1)}),new i(-6.4,4.6,-13.4,.9),new i(6.4,4.6,-13.4,.9)],g={lacquer:0,wood:1,gold:2,paper:3,cloth:4,china:5,noodle:6,soup:7,food:8,eye:9,mouth:10,tile:11,white:12},_=256;function v(e){let r=new Uint8Array(_*_*4),i=91,a=()=>(i=i*16807%0x7fffffff)/0x7fffffff,c=Array.from({length:1024},a),u=(e,t,n,r)=>{let i=e*n,a=t*r,o=Math.floor(i),s=Math.floor(a),l=i-o,u=a-s,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(e,t)=>((e,t)=>c[(t%32+32)%32*32+(e%32+32)%32])((e%n+n)%n,(t%r+r)%r+n);return(p(o,s)*(1-d)+p(o+1,s)*d)*(1-f)+(p(o,s+1)*(1-d)+p(o+1,s+1)*d)*f};for(let e=0;e<_;e++)for(let t=0;t<_;t++){let n=t/_,i=e/_,o=(e*_+t)*4,s=u(n,i,2,4)*1.6+u(n,i,4,8)*.5;r[o]=255*(.5+.5*Math.sin((i*9+s)*Math.PI*2)),r[o+1]=255*u(n,i,4,30)**2,r[o+2]=a()>.9965?255:0,r[o+3]=255*(.6*u(n,i,3,3)+.4*u(n,i,9,9))}let d=new o(r,_,_,n);return d.wrapS=d.wrapT=t,d.generateMipmaps=!0,d.minFilter=l,d.magFilter=s,d.anisotropy=e,d.needsUpdate=!0,d}var y=`
#include <common>
${r}
attribute vec4 aGlaze, aOver, aHow; uniform vec4 uLantern[6]; varying vec3 vW, vN, vR, vM, vOver, vHow, vWarm; varying vec4 vGlaze; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; AFTER
  vWarm = vec3(0.); vec3 q = normalize(vN);
  for (int i = 0; i < 6; i++) { vec3 to = uLantern[i].xyz - vW; float d2 = dot(to, to); vWarm += (.35 + .65 * max(dot(q, to) / sqrt(d2 + .01), 0.)) * uLantern[i].w / (1. + d2 * .16); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,b=`
#define SHADE_FRAGMENT
${r}
uniform sampler2D uSurface; varying vec3 vW, vN, vR, vM, vOver, vHow, vWarm; varying vec4 vGlaze; HEAD
void main() {
  #ifdef SEE
    shadeSee(vW);
    // Roofs and lanterns close to the camera give way too, wherever the hero is, and what the camera looks down on from high above: that hides the ground behind it.
    vec3 off = cameraPosition - vW; float away2 = length(off);
    if (vW.y > 2. && min(smoothstep(8., 14., away2), 1. - smoothstep(.36, .46, off.y / away2)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.);
  vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy; float thin = vGlaze.a, wet = 1., metal = 0., soft = 0.; int kind = int(vHow.y + .5); vec3 col = one;
  vec4 s = texture2D(uSurface, at / TILE);
  if (kind == ${g.lacquer}) { col *= .88 + .2 * s.a; col = mix(col, col * 1.5 + vec3(.10, .035, .01), thin * thin * .8); wet = 1.35; }
  else if (kind == ${g.wood}) { float grain = s.r * .6 + s.g * .4; col = mix(one * .62, one * 1.14, grain); col = mix(col, one * 1.4 + .03, thin * .5); wet = .45; }
  else if (kind == ${g.gold}) metal = 1.;
  else if (kind == ${g.paper}) {
    // Ribs of bamboo behind the paper, and the lamp is in the middle.
    float ribs = abs(fract(vR.y * 5.) - .5) * 2., facing = max(dot(n, v), 0.); glow = one * (vHow.z / 100.) * (.42 + .95 * facing * facing) * (.86 + .14 * smoothstep(.1, .45, ribs)) * (.9 + .2 * s.a); col *= .5; wet = .25;
  }
  else if (kind == ${g.cloth}) { col *= .84 + .24 * s.a; if (vHow.z > .5) { vec2 q = at * 2.2, c = fract(q) - .5; float w = fwidth(q.x) + .01, wave = abs(length(vec2(c.x, fract(q.y) - 0.)) - .36); col = mix(col, two, (1. - smoothstep(.05 - w, .05 + w, wave)) * .85); } wet = .15; soft = .5; }
  else if (kind == ${g.china}) { col *= .95 + .08 * s.a; wet = 1.7; }
  else if (kind == ${g.noodle}) { float strand = fract(vHow.z > .5 ? atan(vM.x, vM.z) * 2.6 : vR.y * 9.); col = mix(one * .66, one * .96, smoothstep(.0, .45, abs(strand - .5) * 2.)); wet = .8; soft = .4; }
  else if (kind == ${g.soup}) { col *= .9 + .25 * s.a; float eye = length(fract(at * 1.7) - .5); col = mix(col, col * 1.5 + .05, (1. - smoothstep(.10, .14, abs(eye - .22))) * .5); wet = 2.2; }
  else if (kind == ${g.food}) { col *= .93 + .14 * s.a; wet = .5; soft = .6; }
  else if (kind == ${g.tile}) { float row = abs(fract(vR.x * 1.7) - .5) * 2.; col *= .55 + .6 * row; wet = 1.; }
  else if (kind == ${g.white}) { wet = .3; soft = .5; }
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away, shine = max(dot(r, uKey), 0.);
  light += vWarm * vec3(1.6, .80, .33) + soft * (uFillUp + uKeyColor * .08);
  vec3 mirror = skyMirror(r, .3) + vWarm * vec3(1.1, .55, .2) * .6, out3 = col * light + mirror * (.04 + .36 * edgeOn) * wet + uKeyColor * (smoothstep(.95, .98, shine) * .4 + pow(shine, 12.) * .09) * wet * (1. - metal);
  out3 = mix(out3, col * (mirror * 1.5 + light * .45) + uKeyColor * pow(shine, 40.) * .5, metal); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function x(t,n){let r=`${n.bones?`uniform mat4 uBone[${n.bones}];`:``} ${n.head??``}`;return new u({name:`lacquer ${n.name}`,defines:{...n.bones&&{BONES:n.bones},...n.see&&{SEE:1},TILE:(n.tile??2).toFixed(2)},uniforms:{...e,uSurface:{value:t},uLantern:{value:n.lamps},...n.uniforms},vertexShader:y.replace(`HEAD`,r).replace(`MAIN`,n.main??``).replace(`AFTER`,n.after??``),fragmentShader:b.replace(`HEAD`,n.headF??``).replace(`SURFACE`,n.surface??``).replace(`LIT`,n.lit??``)})}var S=new a,C=new a,w=new a,T=class extends f{base=new c;plain=!1;place(e=new c){return this.base.copy(e),super.place(e)}within(e,t){let n=this.base.clone();return this.place(n.clone().multiply(e)),t(),this.place(n)}board(e,t,n,r,i,a,o,s=.05){return this.plain?this.box(e,t,n,r/2,i/2,a/2,o):this.within(d(e,t,n),()=>this.cut([[-r/2,-i/2],[r/2,-i/2],[r/2,i/2],[-r/2,i/2]],a,o,Math.min(s,r*.3,i*.3),!1))}box(e,t,n,r,i,o,s){for(let[c,l,u]of[[[0,0,1],[1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]]){let d=this.p.length/3;for(let[d,f]of[[-1,-1],[1,-1],[1,1],[-1,1]])this.put(new a(e+(c[0]+l[0]*d+u[0]*f)*r,t+(c[1]+l[1]*d+u[1]*f)*i,n+(c[2]+l[2]*d+u[2]*f)*o),new a(c[0],c[1],c[2]),0,s);this.face(d,d+1,d+2),this.face(d,d+2,d+3)}return this}cone(e,t,n,r,i){for(let o=0;o<n;o++){let s=o/n*Math.PI*2,l=(o+1)/n*Math.PI*2,u=new a((Math.sin(s)+Math.sin(l))*e/2,0,(Math.cos(s)+Math.cos(l))*e/2);S.set(Math.sin(l)-Math.sin(s),0,Math.cos(l)-Math.cos(s)).normalize(),C.set(-u.x,t,-u.z);let d=C.length();C.normalize(),w.crossVectors(S,C);let f=2*e*Math.sin(Math.PI/n);this.within(new c().makeBasis(S,C,w).setPosition(u),()=>this.cut([[-f/2,0],[f/2,0],[.01,d],[-.01,d]],.05,r[o%r.length],.01)),this.roll([[0,t,0],[Math.sin(s)*e,0,Math.cos(s)*e]],()=>.035,i,1,4)}return this}},E=g.food,D=(e,t,n=E,r=0,i)=>({color:e,kind:n,free:r,bone:t.bone,...i&&{over:i}}),O={egg:function(e,t,n){e.ball([0,.78,-.02],[.66,.78,.5],D(`#fdf4e3`,t),n(22),n(14),2,e=>{e.x*=1-.16*e.y,e.z>.08&&(e.z=.08+(e.z-.08)*.12)}),e.ball([0,.68,.1],[.37,.37,.16],D(`#ffa51f`,t),n(18),n(10)),e.ball([-.1,.8,.24],[.09,.07,.03],D(`#fff0c0`,t),n(8),n(5))},corn:function(e,t,n){e.ball([0,.86,0],[.34,.8,.34],D(`#f2b51d`,t),n(14),n(12),2.2);let r=n(20)<13,i=n(20)<10,a=r?5:6,o=r?6:9;for(let n=0;n<a;n++)for(let s=0;s<o;s++){let c=.34+n*1/(a-1),l=.345*Math.sqrt(Math.max(.1,1-((c-.86)/.84)**2)),u=(s+n%2*.5)/o*Math.PI*2;e.ball([Math.sin(u)*l,c,Math.cos(u)*l],r?[.17,.125,.09]:[.12,.105,.09],D(`#ffd23e`,t),r?4:6,i?2:r?3:4,i?2:r?4:2.6)}for(let r of[1,-1])e.ball([r*.34,.5,-.05],[.15,.56,.3],D(`#4fae3d`,t,E,0),n(10),n(8),2,e=>{e.x+=r*.34*Math.max(0,e.y)**2*1.9,e.z*=1-.5*Math.max(0,e.y)});e.ball([0,.14,0],[.3,.14,.3],D(`#7cc653`,t),n(10),n(6))},onion:function(e,t,n){[[-.24,-.34],[.02,.05],[.26,.36]].forEach(([r,i],a)=>{let o=a===1?.12:-.04,s=[r*.75,.16,o];e.ball([s[0],.2,o],[.17,.2,.17],D(`#fbf7e6`,t),n(9),n(7)),e.roll([[s[0],.24,o],[r*.7,.62,o],[r,.92,o]],e=>.125-.01*e,D(`#e4f2bd`,t),n(5),n(8));for(let s of[-1,1])e.roll([[r,.86,o],[r+s*.07+i*.3,1.16,o],[r+s*.2+i*.75,1.5-.1*Math.abs(i),o+s*.05]],e=>.1*(1-.75*e),D(a%2?`#3fa544`:`#58bd4b`,t),n(6),n(7))}),e.roll([[-.36,.6,.02],[0,.58,.27],[.36,.6,.02],[0,.6,-.2]],()=>.07,D(`#e2413c`,t),n(14),n(6),!0)},fish:function(e,t,n){let r=Array.from({length:48},(e,t)=>{let n=t/48*Math.PI*2,r=.7+.075*Math.sin(n*12);return[Math.sin(n)*r,.78+Math.cos(n)*r]});e.cut(r,.36,D(`#fffaf2`,t),.06);for(let r of[1,-1])e.roll(Array.from({length:14},(e,t)=>{let n=t/13,i=n*Math.PI*3.4,a=.06+.42*n;return[Math.sin(i)*a*r,.78+Math.cos(i)*a,r*.185]}),()=>.062,D(`#f5569a`,t),n(30),5)},boot:function(e,t,n){let r=D(`#3f6fb5`,t,g.lacquer),i=D(`#27406e`,t,g.lacquer);e.wheel([-.16,.2,0],[[.27,0],[.29,.4],[.31,.9],[.35,1.15],[.37,1.2],[.37,1.2],[.33,1.22],[.3,1.1],[.02,1]],r,n(16)),e.ball([.16,.3,0],[.5,.26,.29],r,n(16),n(9),2.3),e.ball([.12,.07,0],[.56,.08,.32],i,n(16),n(5),3),e.roll([[-.52,1.36,0],[-.16,1.36,.37],[.2,1.36,0],[-.16,1.36,-.37]],()=>.05,i,n(14),6,!0),e.ball([-.1,.86,.28],[.15,.15,.05],D(`#f2c14a`,t,g.cloth),n(8),n(5),5)}};export{v as a,x as i,T as n,m as o,g as r,h as s,O as t};