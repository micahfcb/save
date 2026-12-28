import{B as e,Bt as t,Gt as n,R as r,St as i,Vt as a,Wt as o,ot as s,q as c,xt as l,zt as u}from"./scene-0nP_afjM.js";import{t as d}from"./face-BusvETtT.js";import{r as f}from"./pieces-Bj5CMFVo.js";var p=e=>`
attribute vec2 aPiece;
uniform mat4 uBone[${e}];
varying vec3 vP, vW, vN, vC;
varying vec2 vPart;
void main() {
  vP = position; vC = color; vPart = aPiece;
  mat4 b = modelMatrix * uBone[int(aPiece.x + 0.5)];
  mat3 q = mat3(b);
  vN = mat3(cross(q[1],q[2]), cross(q[2],q[0]), cross(q[0],q[1])) * normal;
  vec4 world = b * vec4(position, 1.0);
  vW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,m=`
#define SHADE_FRAGMENT
${r}
varying vec3 vP, vW, vN, vC;
varying vec2 vPart;
uniform float uPulse, uSphere;

float strip(vec3 ray, vec3 axis, vec2 span, float blur) {
  vec3 center = normalize(axis), across = normalize(cross(vec3(0.,1.,0.),center)), up = cross(center,across);
  vec2 at = abs(vec2(dot(ray,across), dot(ray,up)));
  vec2 edge = 1. - smoothstep(span, span + vec2(blur), at);
  return edge.x * edge.y * smoothstep(.05,.35,dot(ray,center));
}
vec3 arcade(vec3 r, vec3 p) {
  float turn = atan(r.x, r.z);
  float booth = .09 * sin(turn * 3.5 + p.z * .12) + .045 * cos(turn * 5. + p.x * .09);
  float line = r.y + booth;
  float counter = smoothstep(-.52,-.48,line) * (1. - smoothstep(-.17,-.115,line));
  float over = smoothstep(.28,.50,line);
  vec3 col = mix(vec3(.13,.17,.24), vec3(.52,.59,.70), over);
  col = mix(col, vec3(.038,.048,.079), counter * .87);
  col += skyMirror(r,.55) * .17;
  float cake = strip(r,vec3(-.58,.73,.58),vec2(.73,.112),.048);
  col += vec3(1.47,1.53,1.60) * cake;
  float lid = strip(r,vec3(.25,.61,-.73),vec2(.62,.19),.044);
  col += vec3(.69,.71,.81) * lid;
  float floorStrip = (1. - smoothstep(.019,.065,abs(line + .625))) * (.60+.40*sin(turn * 2. - .8));
  col += vec3(.21,.62,.69) * floorStrip;
  float violet = strip(r,vec3(.85,.13,.38),vec2(.065,.49),.060);
  float side = strip(r,vec3(-.86,.11,-.40),vec2(.068,.49),.065);
  col += vec3(1.02,.12,.41) * violet + vec3(.070,.73,.96) * side;
  float lamp = strip(r,vec3(-.50,-.09,.78),vec2(.43,.040),.030);
  col += vec3(1.07,.71,.25) * lamp;
  return col;
}

void main() {
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW);
  float edge = 1. - max(dot(n,view),0.);
  float point = pow(max(dot(n,normalize(uKey + view)),0.),104.);
  vec3 reflected = reflect(-view,n);
  vec3 lit = shadeLight(vW,n);
  vec3 col;
  if (vPart.y > 1.5) {
    vec3 c = arcade(reflected,vW);
    float score = pow(edge,3.) * (.7+.3*sin(uTime * 7.));
    col = c * mix(vec3(.80),vC,.27) + lit * .07 + uKeyColor * (point * 1.05) + uRimColor * score * .25;
    if (vPart.x < .5 && uSphere > .5) {
      vec3 local = normalize(vP - vec3(0.,.68,0.));
      // Enamel score marks run beneath the side caps. Gaps between
      // chevrons show speed and direction even on a small phone.
      float x = abs(local.x), tick = atan(local.y,local.z) * 10. + abs(x - .77) * 13.;
      float rail = 1. - smoothstep(.143,.16,abs(x - .77));
      vec3 paint = mix(vec3(.033,.022,.081), vec3(.96,.038,.17), smoothstep(.05,.24,cos(tick)));
      paint = mix(paint,vec3(1.15,.58,.04),smoothstep(.086,.11,abs(x - .77)));
      col = mix(col, paint * (.58 + .56 * lit) + .12 * col, rail);
    }
    col += vec3(.37,.77,1.08) * uPulse * (.23 + .84 * edge);
  } else {
    float gloss = pow(max(dot(n,normalize(view + vec3(.2,.44,.52))),0.),36.);
    col = vC * (lit * .83 + vec3(.19)) + vC * vPart.y * 2.0 + uRimColor * (gloss * .16 + pow(edge,3.) * .08);
  }
  gl_FragColor = vec4(shadeFinish(col,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function h(t,n=!1){return new u({name:`arcade chrome`,vertexColors:!0,vertexShader:p(t.length),fragmentShader:m,uniforms:{...e,uBone:{value:t},uPulse:{value:0},uSphere:{value:Number(n)}}})}var g=.68,_=g*2,v=`#bac6d2`,y=`#30475b`,b=`#62e1dd`,x=`#dc5895`,S=`#f6c873`,C=`#322941`,w=`#9aafc3`,T=`#fff4e3`,E=`#5963a4`,D={shell:0,head:1,body:2,armL:3,armR:4,cape:5,mask:6,smile:7},O=[[0,g,0],[0,g,0],[0,g,0],[.54,.6,.04],[-.54,.6,.04],[0,.91,-.51],[0,.81,.62],[0,.45,.69]],k=O.length+10,A=Math.PI,j=.823,M=.62,N=.233,P=.408,F=.683;function I(){let e=new t;for(let t=0;t<10;t++){let n=A/2+t*A/5,r=t%2?.43:1,i=r*Math.cos(n),a=r*Math.sin(n);t===0?e.moveTo(i,a):e.lineTo(i,a)}return e.closePath(),new a(e)}function L(e=!0){let t=d({first:O.length,at:[0,j,M],eye:.201,apart:N,long:1.13,skin:w,white:T,dark:C,brow:`#495770`,mouth:{down:.415,wide:.286,out:.06300000000000006,color:`#422740`},fine:e}),n=new l,r=new l,i=new o(1,e?17:10,e?11:6),a=[{shape:i,at:[0,.087,.068],size:[.171,.039,.041],color:T,glow:.09,bone:D.smile},{shape:i,at:[0,-.086,.066],size:[.14,.047,.025],color:`#e7788a`,bone:D.smile}];return{pieces:[...t.pieces,...a],frame(e,i,a,o,s=[0,0],c=.6){t.frame(e,i,a,o,s,c);let l=t.now.open,u=Math.max(8e-4,Math.min(1,(l-.21)*5.8)),d=t.now.wide*(.55+.45*l),f=l*.8;e[D.smile].copy(i).multiply(n.makeTranslation(0,P,F)).multiply(r.makeScale(u*d,u*f,u))}}}function R(e,r=!1,i=!1){let a=function(e,r){let i=e?32:18,a=new o(1,e?16:10,e?11:7),l=[{shape:new o(g,i*2,Math.floor(i*1.25)),at:[0,g,0],bone:D.shell,color:v,glow:2},{shape:a,at:[0,.645,.682],size:[.091,.067,.074],bone:D.head,color:`#acc5d2`,glow:2},{shape:a,at:[0,.42,.575],size:[.318,.165,.092],bone:D.head,color:`#adbdcc`,glow:2}];for(let e of[-1,1])l.push({shape:a,at:[e*N,.823,.568],size:[.222,.237,.108],turn:[0,e*.2,-e*.11],bone:D.head,color:`#7f9bb1`,glow:2},{shape:a,at:[e*.408,.617,.557],size:[.102,.057,.04],turn:[0,e*.31,-e*.17],bone:D.head,color:`#8ec6cc`,glow:.31},{shape:a,at:[e*.463,.625,.536],size:[.044,.037,.028],turn:[0,e*.32,0],bone:D.head,color:`#d6a4c2`,glow:.2});for(let e of[-1,1]){let r=new t;r.moveTo(0,-.1),r.lineTo(e*.24,-.015),r.lineTo(e*.37,.17),r.lineTo(e*.23,.14),r.lineTo(e*.41,.37),r.lineTo(e*.05,.26),r.lineTo(0,.16),r.closePath();let o=new s(r,{depth:.055,bevelSize:.014,bevelThickness:.015,bevelSegments:1}),c=D.head,u=[0,e*.48,0];l.push({shape:o,at:[e*.565,.805,.155],turn:u,bone:c,color:C},{shape:o,at:[e*.612,.814,.213],turn:u,bone:c,size:[.84,.81,.55],color:`#ffa526`,glow:.17},{shape:o,at:[e*.64,.836,.249],turn:u,bone:c,size:[.62,.57,.33],color:`#e43162`,glow:.12},{shape:a,at:[e*.611,.8,.211],turn:u,bone:c,size:[.176,.18,.139],color:C},{shape:new n(.133,.029,6,i),at:[e*.654,.8,.304],turn:u,bone:c,color:b,glow:.48},{shape:I(),at:[e*.69,.8,.35],turn:u,bone:c,size:[.094,.094,1],color:S,glow:.43})}if(l.push(...L(e).pieces),r){let n=function(){let e=new t;return e.moveTo(-.28,.37),e.bezierCurveTo(-.3,.17,-.48,-.04,-.68,-.3),e.quadraticCurveTo(-.26,-.23,0,-.35),e.quadraticCurveTo(.26,-.24,.68,-.3),e.bezierCurveTo(.49,-.08,.32,.15,.28,.37),e.quadraticCurveTo(0,.25,-.28,.37),new s(e,{depth:.015,bevelEnabled:!1,curveSegments:13})}();l.push({shape:n,at:[0,.55,-.533],turn:[0,A,0],bone:D.cape,color:E},{shape:I(),at:[0,.55,-.556],size:[.148,.148,1],turn:[0,A,0],bone:D.cape,color:S},{shape:a,at:[0,.246,.571],size:[.112,.112,.026],bone:D.body,color:E},{shape:I(),at:[0,.246,.602],size:[.083,.083,1],bone:D.body,color:S,glow:.11});for(let t of[-1,1]){let n=t>0?D.armL:D.armR;l.push({shape:new c(.064,.124,4,e?13:8),at:[t*.627,.553,.115],turn:[.49,0,t*.62],bone:n,color:`#8399ce`,glow:2},{shape:a,at:[t*.724,.49,.172],size:[.086,.09,.087],bone:n,color:`#6385ae`,glow:2},{shape:a,at:[t*.701,.507,.22],size:[.05,.052,.042],bone:n,color:`#a3d6e5`,glow:2},{shape:a,at:[t*.3,.919,.658],size:[.205,.095,.065],turn:[0,t*.21,-t*.2],bone:D.mask,color:E},{shape:a,at:[t*.431,.8,.638],size:[.086,.13,.052],turn:[0,t*.18,-t*.21],bone:D.mask,color:E})}}return l}(e,r);return f(i?a:a.map(e=>e.glow===2?{...e,glow:0}:e))}function z(e,t=!1){let n=Array.from({length:k},()=>new l),r=h(n,!0),a=new i(R(e,t,!0),r);return a.name=t?`Tilt hero, silver chrome`:`Tilt, silver chrome`,a.matrixAutoUpdate=!1,a.frustumCulled=!1,{root:a,bones:n,face:L(e),pulse(e){r.uniforms.uPulse.value=Math.max(0,Math.min(1,e))},clear(){a.geometry.dispose(),r.dispose()}}}var{PI:B,sin:V,cos:H}=Math,U=e=>Math.max(0,Math.min(1,e)),W=e=>{let t=U(e);return t*t*(3-2*t)};function G(e,t=0){switch(e){case`enter`:case`ready`:case`kick`:return`proud`;case`return`:return`smug`;case`feed`:return t<.54?`smug`:`scared`;case`shot`:case`spin`:case`toss`:return`shout`;case`rim`:return t<.5?`scared`:`dizzy`;case`sink`:return t<.66?`shout`:`scared`;case`round`:return`glad`;case`jackpot`:case`cheer`:case`swapIn`:return t<.5?`shout`:`glad`;case`dizzy`:case`flying`:case`squashed`:return`dizzy`;case`carried`:return`scared`;case`jailed`:case`sorry`:return`sad`;case`turned`:case`still`:return`smug`;default:return`glad`}}function K(e,t,n){return e===`jackpot`?Math.max(.2,.5+.5*V(t*19)):e===`shot`||e===`rim`?Math.exp(-t*6.4)*.77:e===`sink`?.47*V(B*U(n)):0}function q(e,t,n,r,i,a,o){let s=O.map(()=>[0,0,0]),[c,l,u,d,f,p]=s,m=o?.roll??r/.68;switch(s.lift=.014+.017*i*Math.abs(V(m)),s.squash=s.wide=1,s.mask=Number(o?.mask??e===`turned`),c[0]=m,c[2]=.12,l[0]=.041*V(a*3.1)+.073*i,l[2]=.08*V(a*2.2)+.062*V(m)*i,l[1]=.078*H(a*1.5),d[2]=.1+.15*V(m*.91)*i,f[2]=-.1-.15*V(m*.91+1.2)*i,p[0]=-.15-.34*i+.072*V(a*6.5),p[2]=.089*i*V(m),e){case`enter`:{let e=V(B*n),t=V(n*B*3)*.17;l[0]+=.22*e,l[2]-=.27*e,s.lift+=.09*e,s.squash=1-.065*t;break}case`return`:l[1]=-.22+.14*V(t*4.2),l[2]=.14*V(t*5.2),l[0]=-.11;break;case`ready`:l[0]=-.08+.063*V(t*4.6),l[2]=.14+.05*V(t*2.3);break;case`feed`:l[1]=.18*V(t*5.3),l[0]=.21*W(n),l[2]=-.16*V(B*n);break;case`shot`:{let e=Math.exp(-t*6.1);l[0]=-.22*e+.12,l[2]=.28*e*H(t*15),l[1]+=.18*e,s.squash=1+.1*e,s.wide=1-.092*e,s.lift+=.059*e;break}case`rim`:{let e=V(t*27)*Math.exp(-t*5.4),n=Math.exp(-t*8.3);l[2]=.36*e,l[0]=-.2*n,s.squash=1-.17*n,s.wide=1+.12*n;break}case`sink`:{let e=V(B*W(n));l[0]=.34*e,l[2]=-.28*e,s.squash=1-.15*W(n),s.wide=1+.075*e;break}case`round`:l[2]=.19*V(t*7),l[0]=-.19;break;case`jackpot`:{let e=Math.abs(V(t*12));l[0]=-.26*e,l[2]=.21*V(t*13.5),s.lift+=.14*e,s.squash=.96+.111*e,s.wide=1.05-.088*e;break}case`dizzy`:case`squashed`:l[2]=.35*V(t*5),l[0]=.15+.14*H(t*5),l[1]=.19*V(t*3.9),s.squash=.95+.06*V(t*6.1);break;case`carried`:case`flying`:l[2]=.18*V(t*10.4),d[2]=1.27+.39*V(t*15),f[2]=-1.29+.4*V(t*15);break;case`jailed`:case`sorry`:l[0]=.29,l[2]=-.2,d[0]=f[0]=-.3,s.squash=.94;break;case`grab`:case`toss`:case`spin`:d[0]=f[0]=-1.21;break;case`carry`:case`catchAndSlam`:d[0]=f[0]=-2.05;break;case`kick`:{let e=V(B*U(t/.23));d[0]=-.51*e,f[0]=-1.81*e,s.lift+=.079*e,u[0]=.102*e;break}case`cheer`:case`swapIn`:d[2]=1.16+.38*V(t*12),f[2]=-1.16+.38*V(t*12),s.lift+=.1*Math.abs(V(t*10))}return s}var J=new l,Y=new l,X=[0,1,2],Z=[D.body,D.shell,D.head,D.armL,D.armR,D.cape,D.mask],Q=(e,t,n,r)=>(e??r)+((t??r)-(e??r))*n;function $(e,t,n,r){let i=t.lift=Q(t.lift,n.lift,r,0),a=t.squash=Q(t.squash,n.squash,r,1),o=t.wide=Q(t.wide,n.wide,r,1),s=t.mask=Q(t.mask,n.mask,r,0);for(let c of Z){let[l,u,d]=O[c],f=t[c],p=n[c];for(let e of X)f[e]+=(p[e]-f[e])*(c===D.shell?1:r);e[c].makeTranslation(l,u+(c===D.body?i+(a-1)*g:0),d).multiply(J.makeRotationY(f[1])).multiply(J.makeRotationZ(f[2])).multiply(J.makeRotationX(f[0])),c===D.body&&e[c].multiply(J.makeScale(o,a,o)),c===D.mask&&e[c].multiply(J.makeScale(Math.max(5e-4,s),Math.max(5e-4,s),Math.max(5e-4,s))),e[c].multiply(Y.makeTranslation(-l,-u,-d)),c!==D.body&&e[c].premultiply(e[c===D.mask?D.head:D.body])}}export{y as a,D as c,v as d,_ as f,K as i,O as l,h as m,G as n,b as o,z as p,q as r,S as s,$ as t,x as u};