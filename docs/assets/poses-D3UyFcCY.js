import{B as ee,Bt as _,R as e,St as w,U as i,Vt as a,W,Wt as s,Xt as c,kt as l,ot as u,q,xt as f,zt as p}from"./scene-0nP_afjM.js";import{t as m}from"./face-BusvETtT.js";import{r as h}from"./pieces-Bj5CMFVo.js";var g=3.6,t=3.55,v=1.85,y=`#80ddd9`,b=[0,-1,-1,-1],x=[[-.78,-.625],[.78,-.625],[-.78,.625],[.78,.625]],S=e=>Math.max(0,Math.min(1,e)),C=e=>{let t=S(e);return t*t*(3-2*t)};function n(e,t){let[n,r,i]=e,a=0,W=0,s=0;for(let e=0;e<x.length;e++){if(t[e]<0)continue;let[c,l]=x[e],u=S(t[e]),q=1.52-1.05*u,f=.245+.425*u,p=n*c+(r-v)*l-q;if(p<=0)continue;let m=C((c*n+.44)/.58)*C((l*(r-v)+.54)/.66),h=Math.min(2.72,p/f),g=Math.max(0,p-h*f),_=Math.sin(h)*(f-i)+g*Math.cos(h),y=f*(1-Math.cos(h))+g*Math.sin(h)+i*(Math.cos(h)-1);a+=c*(_-p)*m,W+=l*(_-p)*m,s+=y*m}return[n+a,r+W,i+s]}var r=[[-1.73,.77,0],[1.73,.77,0],[-1.73,2.93,0],[1.73,2.93,0]];function T(e){let t=e?21:12,n=e?84:48,r=[0,v,0],a=[0,0,1],s=[];for(let e=1;e<=t;e++)for(let i=0;i<n;i++){let W=2*Math.PI*i/n,c=Math.cos(W),l=Math.sin(W),u=e/t/(Math.abs(c)**3.2+Math.abs(l)**3.2)**.3125,q=.098*Math.exp(-(((Math.abs(l*u)-.63)/.16)**2));r.push(c*u*(g*.5+q),v+l*u*1.7,0),a.push(0,0,1);let f=(e-1)*n+1+i,p=(e-1)*n+1+(i+1)%n;e===1?s.push(0,f,p):s.push(f-n,f,p,f-n,p,p-n)}let c=new W;return c.setAttribute(`position`,new i(new Float32Array(r),3)),c.setAttribute(`normal`,new i(new Float32Array(a),3)),c.setIndex(s),c}var E=e=>`
attribute vec2 aPiece;
uniform mat4 uBone[${e}];
uniform vec4 uCurl;
varying vec3 vC, vP, vN, vW;
varying float vKind;

vec3 fold(vec3 p) {
  vec3 shift = vec3(0.);
  for (int i = 0; i < 4; i++) {
    float raw = uCurl[i];
    if (raw < 0.) continue;
    vec2 dir = vec2(i == 0 || i == 2 ? -.78 : .78, i < 2 ? -.625 : .625);
    vec2 q = vec2(p.x,p.y-${v.toFixed(2)});
    float k = clamp(raw,0.,1.), edge = 1.52 - 1.05*k, r = .245 + .425*k, d = dot(q,dir)-edge;
    if (d <= 0.) continue;
    float a = min(2.72,d/r), tail = max(0.,d-a*r);
    float amount = smoothstep(-.44,.14,dir.x*q.x) * smoothstep(-.54,.12,dir.y*q.y);
    float l = sin(a)*(r-p.z)+tail*cos(a);
    float h = r*(1.-cos(a))+tail*sin(a)+p.z*(cos(a)-1.);
    shift += vec3(dir*(l-d),h)*amount;
  }
  return p+shift;
}
void main() {
  vC=color; vP=position; vKind=aPiece.y;
  mat4 b=uBone[int(aPiece.x+.5)];
  vec3 q=(b*vec4(position,1.)).xyz,p=fold(q);
  mat3 d=mat3(fold(q+vec3(.003,0.,0.))-p,fold(q+vec3(0.,.003,0.))-p,fold(q+vec3(0.,0.,.003))-p);
  mat3 m=mat3(modelMatrix)*d*mat3(b);
  vN=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]))*normal;
  vec4 w=modelMatrix*vec4(p,1.);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}
`,D=`
#define SHADE_FRAGMENT
${e}
varying vec3 vC,vP,vN,vW;
varying float vKind;
uniform float uMark,uGlow;

float sparkle(vec2 q,float seed) {
  vec2 at=floor(q);
  vec2 d=fract(q)-vec2(.5);
  float r=fract(sin(dot(at,vec2(31.45,71.21))+seed)*43027.13);
  float center=1.-smoothstep(.01,.17,length(d));
  float arm=max((1.-smoothstep(.012,.040,abs(d.x)))*(1.-smoothstep(.037,.20,abs(d.y))),
                (1.-smoothstep(.012,.036,abs(d.y)))*(1.-smoothstep(.041,.20,abs(d.x))));
  return max(center,arm*.67)*smoothstep(.77,.98,r);
}
float star(vec2 q) {
  float a=atan(q.y,q.x);
  float tooth=pow(abs(cos(a*2.5)),2.5);
  return 1.-smoothstep(.36,.391,length(q)/(.57+.43*tooth));
}
void main() {
  vec3 n=normalize(vN), v=normalize(cameraPosition-vW);
  if (!gl_FrontFacing) n=-n;
  vec3 lit=shadeLight(vW,n), col=vC;
  float edge=pow(1.-max(dot(n,v),0.),2.7);
  float spec=pow(max(dot(n,normalize(v+uKey)),0.),56.);
  if (vKind>1.5) {
    vec2 q=vec2(vP.x/1.80,(vP.y-${v.toFixed(2)})/1.70);
    float radial=pow(pow(abs(q.x),3.2)+pow(abs(q.y),3.2),.3125);
    if (gl_FrontFacing) {
      vec3 reflected=reflect(-v,n);
      float hue=1.67*q.x-.98*q.y+reflected.x*.66+reflected.y*.43;
      vec3 rainbow=.51+.47*cos(6.2831853*(hue*.43+vec3(.02,.68,.37)));
      vec3 ink=mix(vec3(.11,.68,.71),vec3(.37,.18,.63),smoothstep(-.58,.93,q.x-q.y*.54));
      ink=mix(ink,rainbow,.36+.19*edge);
      float lamina=pow(.5+.5*sin((q.x-q.y*.67)*39.+reflected.x*7.),18.);
      float diagonal=smoothstep(.03,.08,abs(q.x*.79+q.y*.62-.13));
      float spots=sparkle(q*8.2+vec2(.31,.19),2.);
      float smallStar=star((q-vec2(-.63,.48))*2.35)+star((q-vec2(.62,-.48))*2.5)+.7*star((q-vec2(-.44,-.62))*3.4);
      float rim=smoothstep(.867,.899,radial);
      float highlight=.17*lamina+.09*diagonal+.42*smallStar+.81*spots;
      ink=mix(ink,vec3(.98,.93,.91),rim);
      float badge = star((q-vec2(0.,.02))*.79);
      ink=mix(ink,mix(vec3(.18,.24,.53),vec3(1.,.92,.48),badge),uMark*.81*(1.-rim));
      float glint=max(0.,dot(reflected,normalize(vec3(.20,.68,.54))));
      col=ink*(lit*.45+vec3(.57))+rainbow*(highlight*(1.-rim*.70)) + vec3(.76,.91,1.)*pow(glint,52.)*.77;
      col+=vec3(.36,.62,.77)*edge*.41 + uKeyColor*spec*.64 + uGlow*vec3(.33,.47,.53);
    } else {
      float fibers=.04*sin(vP.x*71.+vP.y*93.)+.03*cos(vP.x*113.-vP.y*85.);
      float glue=.12*(1.-smoothstep(.12,.55,abs(fract((q.x+q.y*.75)*6.)-.50)));
      float hem=smoothstep(.90,.95,radial);
      vec3 back=mix(vec3(.76,.54,.34),vec3(.985,.816,.63),hem);
      col=back*(lit*.52+vec3(.49+fibers+glue))+vec3(.15,.092,.056)*edge;
    }
  } else {
    col*=lit*.84+vec3(.18+vKind*.99);
    col+=uKeyColor*spec*.23+uRimColor*edge*.09;
  }
  gl_FragColor=vec4(shadeFinish(col,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function O(e,t=!1){return new p({name:`holographic sticker`,side:2,vertexColors:!0,vertexShader:E(e.length),fragmentShader:D,uniforms:{...ee,uBone:{value:e},uCurl:{value:new c(...b)},uGlow:{value:0},uMark:{value:Number(t)}}})}function k(e){let t=O([new f],!0),n=new w(h([{shape:T(e),color:y,glow:2}]),t);return n.name=`holographic star sticker`,n.frustumCulled=!1,{root:n,peel(e,n=0){t.uniforms.uCurl.value.set(...e),t.uniforms.uGlow.value=n},clear(){n.geometry.dispose(),t.dispose()}}}var A={body:0,head:1,armL:2,armR:3,legL:4,legR:5,cape:6,mask:7},j=[[0,v,0],[0,2.12,0],[1.4,1.59,0],[-1.4,1.59,0],[.62,.35,0],[-.62,.35,0],[0,1.45,-.15],[0,2.12,.13]],M=j.length+10,N=`#37305e`,P=`#6a68ba`,F=`#f479a8`,I=`#fff2d9`,L=`#ffe38e`,R=2.158,z=.42;function B(e=!0){let t=m({first:j.length,at:[0,R,.146],eye:.273,apart:z,long:1.14,skin:`#7f9dcc`,white:`#fff9ec`,dark:`#30234d`,brow:`#45305e`,mouth:{down:.582,wide:.359,out:.026,color:`#512656`},fine:e});return{pieces:t.pieces,frame(e,n,r,i,a=[0,0],W=.6){t.frame(e,n,r,i,a,W)}}}function V(){let e=new _;for(let t=0;t<10;t++){let n=Math.PI/2+t*Math.PI/5,r=t%2?.45:1,i=r*Math.cos(n),a=r*Math.sin(n);t===0?e.moveTo(i,a):e.lineTo(i,a)}return e.closePath(),new a(e)}function H(e,t=!1,n=!1){let r=new s(1,e?16:10,e?11:7),i=[{shape:T(e),color:y,bone:A.body,glow:n?2:0},{shape:r,at:[0,1.836,.162],size:[.144,.094,.066],color:`#abedf0`,glow:.13,bone:A.head}];for(let e of[-1,1])i.push({shape:r,at:[e*.782,1.762,.092],size:[.149,.079,.027],turn:[0,0,e*.17],color:F,glow:.17,bone:A.head},{shape:r,at:[e*.852,1.819,.102],size:[.035,.035,.02],color:`#ffd6ba`,glow:.29,bone:A.head},{shape:r,at:[e*.94,1.772,.085],size:[.029,.029,.02],color:`#e6c6fa`,glow:.29,bone:A.head});if(i.push(...B(e).pieces),t){i.push({shape:function(){let e=new _;return e.moveTo(-.66,.58),e.bezierCurveTo(-.89,.09,-1.01,-.32,-1.26,-.53),e.bezierCurveTo(-.75,-.49,-.36,-.52,0,-.68),e.bezierCurveTo(.48,-.44,.84,-.53,1.2,-.43),e.bezierCurveTo(1.02,-.15,.82,.16,.66,.58),e.quadraticCurveTo(0,.39,-.66,.58),new u(e,{depth:.025,bevelEnabled:!1,curveSegments:10})}(),at:[0,.88,-.16],turn:[0,Math.PI,0],color:P,bone:A.cape},{shape:V(),at:[0,.8,-.191],turn:[0,Math.PI,0],size:[.205,.205,1],color:L,bone:A.cape},{shape:r,at:[.06,1.133,.074],size:[.222,.216,.034],color:P,bone:A.body},{shape:V(),at:[.06,1.133,.116],size:[.174,.174,1],color:L,glow:.3,bone:A.body},{shape:function(){let e=new _;e.moveTo(-.84,.23),e.bezierCurveTo(-.6,.5,-.28,.34,0,.34),e.bezierCurveTo(.21,.34,.64,.51,.86,.23),e.bezierCurveTo(.7,-.35,.32,-.38,0,-.23),e.bezierCurveTo(-.34,-.38,-.7,-.35,-.84,.23);for(let t of[-.42,z]){let n=new l;n.absellipse(t,0,.221,.226,0,Math.PI*2,!0),e.holes.push(n)}return new a(e,14)}(),at:[0,R,.243],color:P,bone:A.mask});for(let t of[-1,1]){let n=t>0?A.armL:A.armR,a=t>0?A.legL:A.legR;i.push({shape:new q(.084,.28,4,e?13:8),at:[t*1.58,1.41,.061],turn:[.33,0,t*.6],color:`#77c3d2`,bone:n},{shape:r,at:[t*1.71,1.28,.117],size:[.118,.113,.088],color:`#a1e9df`,bone:n},{shape:new q(.075,.21,4,e?13:8),at:[t*.66,.242,.026],turn:[-.27,0,t*.15],color:`#738dba`,bone:a},{shape:r,at:[t*.68,.105,.15],size:[.23,.096,.192],color:P,bone:a},{shape:r,at:[t*.68,.13,.22],size:[.183,.074,.128],color:`#a7cbdf`,bone:a})}}return h(i)}function U(e,t=!1){let n=Array.from({length:M},()=>new f),r=O(n),i=new w(H(e,t,!0),r);return i.name=t?`Peely hero foil`:`Peely holographic foil`,i.matrixAutoUpdate=!1,i.frustumCulled=!1,{root:i,bones:n,face:B(e),peel(e,t=0){r.uniforms.uCurl.value.set(...e),r.uniforms.uGlow.value=t},clear(){i.geometry.dispose(),r.dispose()}}}var{PI:o,sin:G,cos:K}=Math,d=e=>Math.max(0,Math.min(1,e)),J=e=>{let t=d(e);return t*t*(3-2*t)};function Y(e,t,n=``,r=0){let i=n===`restick`?1-J(r):1,a=i*d(Math.max(t.left??0,t.corner===0?t.peel??0:0)),W=i*d(Math.max(t.right??0,t.corner===1?t.peel??0:0));return[e===2?-1:a,e===1?-1:W,-1,-1]}function X(e,t=0){switch(e){case`enter`:return`proud`;case`ready`:return`smug`;case`pulling`:return t<.37?`scared`:`shout`;case`peel-off`:case`snap`:case`spin`:case`toss`:return`shout`;case`restick`:return t<.31?`scared`:`smug`;case`warn`:return`angry`;case`dizzy`:case`flying`:case`squashed`:return`dizzy`;case`carried`:return`scared`;case`jailed`:case`sorry`:return`sad`;case`turned`:return`smug`;case`kick`:case`cheer`:case`swapIn`:return`proud`;default:return`glad`}}function Z(e,t,n){return e===`warn`?.09+.15*J(n)*(.66+.34*G(t*18)):e===`peel-off`||e===`snap`?.32*Math.exp(-t*6):e===`pulling`?.13*J(n):0}function te(e,t,n,r,i,a,W){let s=j.map(()=>[0,0,0]),[c,l,u,q,f,p,m]=s,h=W?.corner===1?1:-1,g=d(W?.peel??n),_=G(r*5.4)*i,v=G(a*2.5);switch(s.lift=.035*Math.abs(_),s.depth=0,s.stretch=1,s.mask=Number(W?.mask??e===`turned`),c[2]=.1*_,c[0]=.11*i+.021*v,l[2]=-.08*_+.031*K(a*3.1),l[1]=.065*v,u[0]=-.64*_,q[0]=.64*_,u[2]=.09,q[2]=-.09,f[0]=.57*_,p[0]=-.57*_,m[0]=.17+.47*i+.061*G(a*7.2),m[2]=.06*_,e){case`enter`:{let e=G(o*n);c[1]=.16*e,l[2]=-.16*e,l[0]=-.11*e;break}case`ready`:l[2]=.071*K(a*3.4),l[1]=.08*G(a*1.6);break;case`pulling`:{let e=J(g),n=G(t*17.4)*e;c[0]=-.102*e,c[2]=h*(.089*e+.045*n),l[2]=-h*.245*e+.048*n,l[0]=.12*e,l[1]=.24*h*e,s.stretch=1+.05*e;break}case`peel-off`:{let e=G(o*d(n)),t=J(n);c[0]=-.36*e+.13*t,c[1]=h*.31*e,c[2]=-h*.12*e,l[0]=.29*e,l[2]=h*.21*e,s.lift=.22*e,s.depth=.26*e;break}case`restick`:{let e=G(t*28)*Math.exp(-t*7);c[0]=.12*e,c[2]=.1*e,l[1]=-.15*e,s.depth=.1*e;break}case`warn`:{let e=J(n);c[2]=.05*G(t*17)*e,l[0]=.088*e,l[2]=-.22*e;break}case`snap`:{let e=G(o*d(n*1.6));c[0]=.24*e,c[2]=.18*e,l[0]=-.28*e,l[2]=-.19*e,s.depth=.25*e,s.lift=.15*e;break}case`dizzy`:case`squashed`:{let e=G(t*4.4);c[2]=.22*e,c[0]=.071*K(t*4.4),l[2]=-.26*e,l[0]=.16+.12*K(t*4.4),u[2]=.62,q[2]=-.62,s.stretch=.93+.043*e;break}case`carried`:case`flying`:c[2]=.21*G(t*9),l[2]=.15*G(t*11),u[2]=1.05+.38*G(t*15),q[2]=-1.05+.38*G(t*15);break;case`jailed`:case`sorry`:l[0]=.31,l[2]=-.17,u[0]=q[0]=-.49;break;case`grab`:case`toss`:case`spin`:u[0]=q[0]=-1.37;break;case`carry`:case`catchAndSlam`:u[0]=q[0]=-2.31;break;case`kick`:{let e=G(o*d(t/.22));p[0]=-1.45*e,c[0]=-.13*e,u[0]=-.55*e,q[0]=.64*e;break}case`cheer`:case`swapIn`:u[2]=1.24+.34*G(t*12),q[2]=-1.24+.34*G(t*12),s.lift+=.14*Math.abs(G(t*8))}return s}var Q=new f,ne=new f,re=[0,1,2],$=(e,t,n,r=0)=>(e??r)+((t??r)-(e??r))*n;function ie(e,t,n,r){let i=t.lift=$(t.lift,n.lift,r),a=t.depth=$(t.depth,n.depth,r),W=t.stretch=$(t.stretch,n.stretch,r,1),s=t.mask=$(t.mask,n.mask,r);for(let c of[A.body,A.head,A.armL,A.armR,A.legL,A.legR,A.cape,A.mask]){let l=t[c],u=n[c],[q,f,p]=j[c];for(let e of re)l[e]+=(u[e]-l[e])*r;let m=e[c].makeTranslation(q,f+(c===A.body?i:0),p+(c===A.body?a:0)).multiply(Q.makeRotationY(l[1])).multiply(Q.makeRotationZ(l[2])).multiply(Q.makeRotationX(l[0]));if(c===A.body&&m.multiply(Q.makeScale(1+(1-W)*.33,W,1)),c===A.mask){let e=Math.max(5e-4,s);m.multiply(Q.makeScale(e,e,e))}m.multiply(ne.makeTranslation(-q,-f,-p)),c!==A.body&&m.premultiply(e[c===A.mask?A.head:A.body])}}export{t as _,te as a,n as b,P as c,A as d,j as f,r as g,v as h,X as i,L as l,y as m,Y as n,F as o,U as p,Z as r,I as s,ie as t,N as u,g as v,k as y};