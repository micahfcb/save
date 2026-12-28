import{B as e,K as t,P as n,R,St as i,U,Wt as o,Xt as s,Y as c,dt as w,ht as k,mt as x,n as S,vt as E,zt as m}from"./scene-0nP_afjM.js";import{pa as h}from"./index-DgI0jZ7J.js";import{n as g}from"./home-DvjrDgl7.js";import{r}from"./ring-DCcZuJCT.js";import{t as v}from"./away-BSTb4rS5.js";import{t as y}from"./stuff-BQjB2jfZ.js";import{c as b,d,f,i as C,l,n as T,p,r as D,t as O,u}from"./things-CohIjkKM.js";function A(t){let o=new k,s=new Float32Array(t*4);for(let e=0;e<t;e++){let t=t=>{let n=Math.sin((e+1)*t)*43758.5;return n-Math.floor(n)},n=t(12.9)*Math.PI*2,R=6+t(78.2)*20;s.set([Math.sin(n)*R,Math.cos(n)*R,t(37.7),t(5.3)],e*4)}o.setAttribute(`position`,new U(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),o.setAttribute(`aOwn`,new x(s,4)),o.setIndex([0,1,2,0,2,3]),o.instanceCount=t;let c=new m({name:`soap bubbles`,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{...e},vertexShader:`${R}
    attribute vec4 aOwn; varying vec2 vAt; varying vec3 vW; varying float vOwn; void main() { float up = fract(aOwn.z + uTime * .022 * (.7 + aOwn.w)), big = (.13 + .34 * aOwn.w * aOwn.w) * smoothstep(0., .08, up) * (1. - smoothstep(.96, 1., up)); vec3 at = vec3(aOwn.x, .6 + up * 12., aOwn.y) + vec3(sin(uTime * .7 + aOwn.w * 40.), 0., cos(uTime * .6 + aOwn.w * 60.)) * (.4 + .8 * up); vAt = position.xy; vW = at; vOwn = aOwn.w;
      vec4 p = viewMatrix * vec4(at, 1.); p.xy += position.xy * big * (1. + .05 * sin(uTime * 3. + aOwn.w * 20. + vec2(0., 1.6))) * smoothstep(3., 6., -p.z); gl_Position = projectionMatrix * p; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${R}
    varying vec2 vAt; varying vec3 vW; varying float vOwn; void main() { float d = length(vAt); if (d > 1.) discard; float rim = smoothstep(.55, .97, d) * (1. - smoothstep(.96, 1., d)), shine = 1. - smoothstep(.10, .20, distance(vAt * vec2(1., 1.5), vec2(-.36, .66))), low = 1. - smoothstep(.05, .12, distance(vAt, vec2(.42, -.45)));
      vec3 film = .55 + .45 * cos(6.283 * (vec3(0., .33, .67) + d * 1.4 + vAt.y * .5 + vOwn * 3.)); vec4 c = vec4(film * (rim * .85 + .05) + vec3(1.5) * (shine + low * .5), .05 + rim * .45 + shine * .8); gl_FragColor = shadeBlend(c, vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),w=new i(o,c);return w.name=`soap bubbles`,w.frustumCulled=!1,w.renderOrder=5,w.visible=!n(),{mesh:w,dispose(){o.dispose(),c.dispose()}}}function j(){let t=new o(120,20,10),n=new m({name:`steam`,side:1,depthWrite:!1,uniforms:{...e},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${R}
    varying vec3 vP; void main() { vec3 d = normalize(vP); gl_FragColor = vec4(shadeGrade(mix(uHazeColor, uHazeKey, pow(max(dot(d, uKey), 0.), 2.))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),U=new i(t,n);return U.name=`sky`,U.frustumCulled=!1,U.renderOrder=-1,{mesh:U,dispose(){t.dispose(),n.dispose()}}}var M=32,N=`
#define SHADE_FRAGMENT
#define DRAINS 2
${R}
${d}
${l}
uniform sampler2D uUnder; uniform vec4 uDrain[DRAINS]; varying vec3 vW;
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1., 0.)), f.x), mix(roll(i + vec2(0., 1.)), roll(i + 1.), f.x), f.y); }
void main() {
  vec2 p = vW.xz; float r = length(p), away = distance(vW, cameraPosition); vec3 v = (cameraPosition - vW) / away; float px = length(fwidth(p)) + 1e-4;
  vec2 d0 = p - uDrain[0].xy, d1 = p - uDrain[1].xy; float near = min(length(d0), length(d1)); vec2 to = length(d0) < length(d1) ? d0 : d1; if (near < ${3 .toFixed(1)}) discard;
  // Eight-sided tiles: a square cell with its corners cut off, and a small tile turned by 45 degrees in the gap.
  float S = 1.58; vec2 q = p / S, id = floor(q + .5), f = q - id; vec2 a = abs(f); float cut = .82 - (a.x + a.y), e = min(.5 - max(a.x, a.y), cut * .707) * S; bool dot4 = cut < 0.; if (dot4) { id = floor(q) + .5; e = -cut * .707 * S; f = q - id; }
  float id1 = roll(id + 7.), j = 1. - smoothstep(.022 - px * .7, .034 + px * .7, e); vec2 lean = (vec2(id1, fract(id1 * 9.1)) - .5) * .022 + f * (1. - smoothstep(0., .12, e)) * .265;
  vec3 ivory = mix(vec3(.73,.80,.86),vec3(.931,.85,.678),id1);
  vec3 col = ivory;
  if(dot4) {
    col = mix(cobalt,gilt,1.-smoothstep(.02,.043+px*.5,length(f)));
  } else {
    float fade = 1.-smoothstep(.08,.31,px);
    // Each blue corner is a brush pull directed towards the gold stud.
    float petal = 1.-smoothstep(.012,.052+.54*px,abs(a.x-a.y)*.77+.13*abs(.653-a.x-a.y));
    float tip = smoothstep(.51,.68,a.x+a.y);
    col = mix(col,cobalt,petal*tip*.71*fade);
    float rule = 1.-smoothstep(.009,.031+px*.58,abs(e-.091));
    col = mix(col,vec3(.113,.286,.655),.53*rule*fade);
    // Leave clear tiles between painted ones so the watery tricks read.
    float centre = mod(id.x+2.*id.y,5.);
    if (centre < .5 && near > 5.) {
      float rim = 1.-smoothstep(.38,.438+px*.45,length(f));
      col = mix(col,underglaze(f+.5,1.),.70*rim*fade);
    }
    col *= .96+.04*smoothstep(.04,.095,e);
  }
  // The border of the arena: a band of aqua between two brass lines.
  float band = smoothstep(19.55 - px, 19.6 + px, r) * (1. - smoothstep(21.55 - px, 21.6 + px, r)), out1 = smoothstep(21.6, 21.65 + px, r);
  float n8 = 88., an = atan(p.y, p.x) / 6.28319 * n8, wave = sin(an * 6.28319 / 2.) * .42; vec3 blue = mix(vec3(.10, .44, .50), vec3(.66, .84, .82), smoothstep(-.06, .06, r - 20.6 - wave)); col = mix(col, blue, band); col = mix(col, vec3(.34, .60, .62) * (.9 + .2 * id1), out1); j *= 1. - band; if (band > .5) { vec2 g = abs(fract(vec2(an, (r - 19.6) / .5)) - .5); j = max(smoothstep(.45, .48, g.x), smoothstep(.44, .48, g.y)) * (1. - smoothstep(.05, .16, px)); lean = vec2(0.); }
  if (band>.01) {
    vec2 tile=vec2(an*.5,(r-19.55)/2.05);
    col=mix(col,underglaze(tile,0.),band);
  }
  // Small stones around each drain, in turning arms of rose and white: they pull the eye in.
  float ring = (1. - smoothstep(4.35 - px, 4.4 + px, near)); if (ring > 0.) { float ra = atan(to.y, to.x), n = 46., k = (ra / 6.28319) * n, row = floor((near - 3.4) / .33), g1 = abs(fract(k + row * .5) - .5), g2 = abs(fract((near - 3.4) / .33) - .5), arm = step(.5, fract((floor(k + row * .5) + row * 1.) / 4. )); float rj = max(smoothstep(.43, .47, g1), smoothstep(.40, .46, g2)) * (1. - smoothstep(.04, .14, px)); col = mix(col, mix(vec3(.86, .84, .80), vec3(.80, .28, .42), arm) * (.92 + .16 * roll(vec2(floor(k + row * .5), row))), ring); j = mix(j, rj, ring); lean *= 1. - ring; }
  float lit = texture2D(uUnder, p / ${64 .toFixed(1)} + .5).r; col = mix(col, vec3(.18, .28, .40), j * .8);
  // Puddles: there the floor is a mirror.
  float wetness = soft(p * .23 + 3.) * .65 + soft(p * .61) * .35; float pool = smoothstep(.50, .60, wetness) * (1. - smoothstep(20., 22., r) * .5), rim = pool * (1. - smoothstep(.60, .66, wetness)); lean *= 1. - pool; vec2 ripple = vec2(sin(p.y * 5. + uTime * 1.1 + sin(p.x * 3.)), cos(p.x * 4.6 - uTime * .9 + sin(p.y * 2.7))) * .006 * pool;
  vec3 n = normalize(vec3(-lean.x + ripple.x, 1., -lean.y + ripple.y)); col *= 1. - .16 * pool;
  // The sun through the four panes.
  vec2 s = p - vec2(${p.x.toFixed(1)}, ${p.z.toFixed(1)}); s.x += s.y * ${p.lean.toFixed(2)}; vec2 b = abs(s) / vec2(${p.w.toFixed(1)}, ${p.d.toFixed(1)}); float sun = (1. - smoothstep(.93, 1.03, b.x)) * (1. - smoothstep(.93, 1.03, b.y)) * smoothstep(.02, .07, b.x) * smoothstep(.02, .06, b.y); float steam = .86 + .14 * soft(p * .5 + vec2(uTime * .12, uTime * .07));
  vec3 light = uFillUp * (.55 + .45 * lit) + uFront * .55 + spotLight(vW, n) + uKeyColor * n.y * (vec3(.10, .15, .19) + vec3(1.08, .98, .84) * sun * steam);
  vec3 c = col * light * mix(.38, 1., lit); float fr = 1. - max(dot(n, v), 0.); fr *= fr; fr *= fr; vec3 back = reflect(-v, n);
  c += bathAt(vW, back, mix(.42, .04, pool)) * mix(.027 + .155 * fr, .051 + .38 * fr, pool) * mix(.4, 1., lit) * (1. - j * .6) + rim * vec3(.05);
  float k = 0.;
  #ifdef MIRROR
    k = mix(.10 + .30 * fr, .42 + .40 * fr, pool) * (1. - j * .8) * (1. - .5 * sun * (1. - pool)) * mix(.75, 1., lit);
  #endif
  gl_FragColor = vec4(shadeFinish(c, vW), 1. - k);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function P(n,R,U,o){let s=function(e,n){let R=document.createElement(`canvas`),i=R.getContext(`2d`);R.width=R.height=n,i.fillStyle=`#fff`,i.fillRect(0,0,n,n),i.scale(n/M/2,n/M/2),i.translate(M,M);let U=(e,t,n,R)=>{let U=i.createRadialGradient(e,t,n*.55,e,t,n*1.75);U.addColorStop(0,`rgba(0,0,0,${R})`),U.addColorStop(1,`rgba(0,0,0,0)`),i.fillStyle=U,i.fillRect(e-n*2,t-n*2,n*4,n*4)};for(let t of e.solids){let e=t.shape.kind===`round`?t.shape.r:0;if(e)U(t.pos[0],t.pos[2]+.2,e,.7),U(t.pos[0]+.7,t.pos[2]+1.1,e*1.1,.3);else if(t.shape.kind===`box`)for(let e of[-.3,0,.3])U(t.pos[0]+Math.cos(t.turn)*e*t.shape.w,t.pos[2]+Math.sin(t.turn)*e*t.shape.w+.2,t.shape.d*.55,.45)}let o=e.jail;i.save(),i.translate(o.pos[0],o.pos[2]),i.filter=`blur(${n/80}px)`,i.fillStyle=`rgba(0,0,0,.6)`,i.fillRect(-o.w/2-.3,-o.d/2-.3,o.w+.6,o.d+1.6),i.restore();let s=new t(R);return s.flipY=!1,s.generateMipmaps=!1,s.minFilter=E,s}(n,R),w=new c(76,48).rotateX(-Math.PI/2),k=u(new m({name:`bath tiles`,transparent:o,defines:o?{MIRROR:``}:{},uniforms:{...e,uDrain:U,uUnder:{value:s}},vertexShader:`varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,fragmentShader:N})),x=new i(w,k);return x.name=`floor`,x.frustumCulled=!1,x.renderOrder=-10,{mesh:x,dispose(){w.dispose(),k.dispose(),s.dispose()}}}var F=async({tier:t,spec:n,rest:R})=>{let U=new w,o=[],c=e=>(o.push(e),e),k=()=>{for(let e of o)e.dispose()},x=t===`low`,E=S(t);E.catch(()=>{});try{let o={uDrain:{value:h.map(({pos:e})=>new s(e[0],e[2],0,0))},uTank:{value:h.map(()=>new s(1,0,0,0))},uAnchor:{value:h.map(({chain:e})=>new s(e[0],O,e[2],0))}},w=c(b(T(n),o)),S=y(w),m=new i(c(C(n,x?.34:t===`mid`?.49:.75)),w);await R(.4);let d=new i(c(D(x?.4:t===`mid`?.55:1)),w);m.name=`things`,d.name=`room`,m.frustumCulled=!1,r(d),r(m),await R(.75);let l=c(P(n,x?512:1024,o.uDrain,!x)),p=c(j()),u=c(A(x?16:34)),M=[];if(!x){let e=c(b(T(n),o,!0));e.uniforms.uSwing=w.uniforms.uSwing;for(let t of[m,d]){let n=new i(t.geometry,e);n.name=`${t.name} mirrored`,n.frustumCulled=!1,n.onBeforeRender=t.onBeforeRender,M.push(n)}}let N=await E,F=c(g(N,n,.34)),{pos:I,turn:L,w:_,d:z,h:B}=n.jail,V=v([{id:`jail`,look:`jail`,pos:I,turn:L,h:B,shape:{kind:`box`,w:_,d:z}}],()=>.9);U.add(p.mesh,l.mesh,m,d,...M,u.mesh,F.root);let H=h.map(()=>9),a=h.map(()=>0),W=h.map(()=>`full`);return{root:U,bytes:N.bytes,glow:.14,opens:!0,jailOpens:!0,light(){e.uKey.value.set(...f),e.uKeyColor.value.setRGB(1.22,1,.72),e.uFillUp.value.setRGB(.36,.45,.48),e.uFillDown.value.setRGB(.26,.3,.3),e.uFront.value.setRGB(.38,.38,.4),e.uRimColor.value.setRGB(1.25,1.02,.74),e.uHazeColor.value.setRGB(.42,.55,.55),e.uHazeKey.value.setRGB(1,.82,.56),e.uHaze.value.set(.009,30,.5),e.uSkyLow.value.setRGB(.46,.58,.58),e.uSkyHigh.value.setRGB(.66,.7,.66),e.uShadeTint.value.setRGB(.95,1,1.05),e.uLightTint.value.setRGB(1.02,1,.97),e.uGrade.value.set(1.12,1.07,.22,1),e.uShadeInk.value.set(.02,.07,.09,0)},frame(e,t,n,R,i,U){V.frame(e,U),F.hideJail(V.gone[0]),F.frame(e,t,n,i),S(e,n),function(e,t,n,R){let i=t.boss?.id===`plop`?t.boss:null,U=i?.parts??t.idea?.parts;h.forEach((s,c)=>{let w=U?.[c],k=w?.act??`full`,x=+(k===`run`),S=w?.dur?Math.min(1,w.t/w.dur):1,E=x?1-S:k===`fill`?S:1,m=i?.parts?.[2+c]?.act===`in`,h=i?.x.knot===c,g=i?.act===`bath`&&i.x.drain===c&&!h||t.grabs===`grab`&&t.grabTarget===-2-c;(x&&W[c]!==`run`||h&&n.some(e=>e.type===`boss`&&e.what===`fooled`))&&(H[c]=0),W[c]=k,H[c]+=e,a[c]+=(+!!g-a[c])*Math.min(1,e*8);let r=o.uDrain.value[c];r.z+=((m?-1:+!!x)-r.z)*Math.min(1,e*(x?7:3)),r.w-=e*(m?.15:.55+3.2*Math.max(0,r.z));let v=o.uTank.value[c],y=Math.exp(-H[c]*1.6);v.x+=(E-v.x)*Math.min(1,e*6),v.y=a[c],v.z=(h?.02:.05+.16*a[c])*Math.sin(R*(a[c]>.5?5:1.6)+c)+y*.3*Math.sin(H[c]*9),v.w+=(+!!h-v.w)*Math.min(1,e*6),o.uAnchor.value[c].w=H[c]<.12?H[c]/.12:Math.exp(-(H[c]-.12)*5)*Math.cos((H[c]-.12)*14)})}(e,t,n,i)},setTier(){},dispose:k}}catch(e){throw await E.catch(()=>{}),k(),e}};export{F as createWorld};