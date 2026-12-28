import{B as e,Bt as t,Gt as n,H as r,J as i,Jt as a,Kt as o,W as s,Yt as c,_t as l,et as u,ot as d,pt as f,st as p}from"./scene-0nP_afjM.js";import{n as m,t as h}from"./arena-C-jo7qYv.js";import{t as g}from"./panorama-D54lWBAq.js";var _=`#354054`,v=`#5e4e6a`,y=`#514958`,b=`#425064`,x=`#566b73`,S=`#507779`,C=`#9a7da8`,w=`#57858a`,T=`#af8e74`,{sin:E,cos:D,PI:O}=Math,k=(e,t,n,r)=>new o(new i(e.map(e=>new c(...e))),n,t,r);function A(e,t){let n=[],r=[];for(let[i,[a,o,s]]of e.entries()){let[c,l]=e[Math.max(0,i-1)],[u,d]=e[Math.min(e.length-1,i+1)],f=t/Math.hypot(u-c,d-l),p=(l-d)*f,m=(u-c)*f;n.push(a+p,o+m,s,a-p,o-m,s);let h=i*2;i>0&&r.push(h-2,h-1,h,h-1,h+1,h)}let i=new s;return i.setAttribute(`position`,new p(n,3)),i.setIndex(r),i.computeVertexNormals(),i}var j=`
  float px=max(.016,length(fwidth(p))*.34);
  float grain=noise2d(p*vec2(12.7,14.9));
  float sheet=noise2d(p*.19)*.65+.35*noise2d(p*.61);
  float pencil=1. - smoothstep(.021,.096,px);
  vec3 c=mix(vec3(.026,.029,.061),vec3(.050,.050,.094),sheet*.76+.1);
  c*=.946+.13*grain*pencil;
  float lamp=exp(-pow((p.x+10.1)/13.1,2.)-pow((p.y-9.7)/15.3,2.));
  c+=vec3(.066,.038,.017)*lamp*.54;

  // Scratched leaves stay out beyond the lamps and their unmarked pinning panel.
  float edge=smoothstep(12.9,18.7,r);
  vec2 turn=vec2(p.x*.874+p.y*.486,p.y*.874-p.x*.486);
  float rough=noise2d(turn*.48+.061);
  vec3 paper=mix(vec3(.043,.072,.088),vec3(.060,.073,.119),rough);
  c=mix(c,paper,edge*.71);
  float etch=(1. - smoothstep(.026,.108+px*.32,abs(fract((turn.x*.804+turn.y*.811)*1.17)-.50)));
  float fleck=(1. - smoothstep(.045,.136,abs(fract(turn.y*1.21+rough*.56)-.50)));
  float hatch=etch*fleck*smoothstep(.50,.79,rough);
  c+=vec3(.035,.079,.079)*hatch*edge*.52;
  vec2 q=turn*vec2(.46,.66),blade=fract(q+.5)-.5;
  float twist=(hash2d(floor(q+.5))-.5)*.25;
  float leaf=abs(abs(blade.x)-(.276-abs(blade.y)*.46)+.021*sin(blade.y*8.4+twist));
  float border=(1. - smoothstep(.013,.045+px*.12,leaf))*(1. - smoothstep(.29,.40,abs(blade.y)));
  c=mix(c,vec3(.072,.117,.129),border*edge*.56*smoothstep(.41,.65,rough));
  float thread=1. - smoothstep(.018,.080+px*.27,abs(r-21.58));
  float speck=smoothstep(.43,.65,noise2d(p*1.4));
  c=mix(c,vec3(.143,.113,.115),thread*(.38+.32*speck));
  float beyond=smoothstep(22.30,22.87,r);
  c=mix(c,vec3(.026,.037,.059)+vec3(.025,.045,.048)*sheet,beyond);
`,M=`
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.110,.082,.159),vec3(.026,.043,.082),smoothstep(.036,.84,h));
  float warm=exp(-pow(sin((a+.79)*.5)*5.25,2.)-pow((h-.253)*5.0,2.));
  float cool=exp(-pow(sin((a-.911)*.5)*5.9,2.)-pow((h-.305)*4.7,2.));
  c+=vec3(.166,.070,.064)*warm+vec3(.049,.100,.112)*cool;

  float canopy=.241+.050*cos(a*5.6-.16)+.056*sin(a*8.8+.43)+.018*sin(a*21.1);
  float near=.108+.042*cos(a*5.1+.79)+.041*sin(a*9.9-.43)+.018*cos(a*16.7);
  float grain=noise2d(vec2(a*41.9,h*115.));
  canopy+=.026*(grain-.5);
  near+=.018*(grain-.5);
  vec3 far=mix(vec3(.042,.080,.104),vec3(.085,.118,.145),grain*.55+.22*cool);
  vec3 leaves=mix(vec3(.030,.050,.088),vec3(.060,.088,.116),grain*.69);
  c=mix(c,far,1. - smoothstep(canopy-.008,canopy+.021,h));
  c=mix(c,leaves,1. - smoothstep(near-.007,near+.013,h));
  float line=1. - smoothstep(.002,.009,abs(h-canopy+.006));
  float cut=smoothstep(.41,.73,noise2d(vec2(a*37.8,h*25.5)));
  c=mix(c,vec3(.097,.176,.169),line*cut*.52);
  float branch=(1. - smoothstep(.008,.028,abs(fract(a*3.74-h*.25+.013*sin(h*42.))-.50)));
  c=mix(c,vec3(.088,.106,.145),branch*(1.-smoothstep(near-.014,near+.025,h))*.34);

  // Small warm lamps behind the leaves sit well below the spotlight colors.
  vec2 uv2=vec2(a*6.32,h*8.94);
  vec2 g=fract(uv2+.5)-.5;
  float seed=hash2d(floor(uv2+.5));
  float lamp=exp(-dot(g,g)*128.)*smoothstep(.64,.81,seed)*(1. - smoothstep(.114,.252,h));
  c+=vec3(.266,.153,.075)*lamp;
  c*=.935+.122*grain;
`,N=h({name:`Night Zoo`,landscape:()=>g(`Night Zoo`,j,M),furniture:function(e,i){let o=[],s=new r(1,1,1),c=new u(1,1,1,i?12:19),p=function(e){let n=new t;return n.moveTo(-1.72,.072),n.lineTo(1.72,.061),n.lineTo(1.696,2.902),n.lineTo(1.437,3.209),n.lineTo(1.584,3.552),n.lineTo(1.173,3.688),n.lineTo(.943,4.047),n.lineTo(.609,3.984),n.lineTo(.272,4.322),n.lineTo(-.083,4.208),n.lineTo(-.383,4.303),n.lineTo(-.751,3.985),n.lineTo(-1.107,4.003),n.lineTo(-1.333,3.721),n.lineTo(-1.569,3.436),n.lineTo(-1.498,3.077),n.lineTo(-1.702,2.802),n.closePath(),new d(n,{depth:.63,curveSegments:1,bevelEnabled:!0,bevelSize:.046,bevelThickness:.052,bevelSegments:e?1:2})}(i),h=function(e){let n=new t;return n.moveTo(-.01,-.658),n.lineTo(-.164,-.45),n.lineTo(-.336,-.241),n.lineTo(-.324,.098),n.lineTo(-.329,.271),n.quadraticCurveTo(-.209,.503,-.038,.697),n.lineTo(.108,.517),n.lineTo(.282,.409),n.lineTo(.268,.26),n.lineTo(.344,.118),n.quadraticCurveTo(.226,-.245,.169,-.418),n.closePath(),new d(n,{depth:.058,curveSegments:e?2:6,bevelEnabled:!e,bevelSize:.021,bevelThickness:.026,bevelSegments:e?1:2})}(i),g=new f(1,+!i),j=new l([[0,.038],[.969,.038],[1,.157],[.924,.401],[.888,1.243],[.969,1.368],[.918,1.463],[.755,1.477],[.707,1.379],[0,1.369]].map(([e,t])=>new a(e,t)),i?18:28);for(let[t,r]of e.solids.entries()){let e=(e,n,r,i,a,s=0)=>o.push({shape:e,at:n,size:r,color:i,turn:a,glow:s,bone:t}),a=(t,n,r,a=15,o=.029)=>e(i?A(t,n*1.22):k(t,n,a,5),[0,0,0],1,r,void 0,o);if(r.shape.kind===`round`){let a=r.shape.r,o=i?8:13;e(j,[0,0,0],[a,1,a],t%2?y:v),e(c,[0,1.395,0],[a*.658,.052,a*.658],t%2?x:b);for(let[t,r]of[.362,.517,.638].entries())e(new n(a*r,.023,4,i?14:23,O*(1.42+.13*t)),[.061*D(t),1.424,.025*E(t)],[1,1,1],t%2?w:T,[-O/2,0,.76*t],.044);for(let t=0;t<o;t++){let n=2*O*t/o;e(s,[a*.898*E(n),.782,a*.901*D(n)],[.068,.772,.059],t%3==0?C:t%3==1?_:w,[0,n,.106*D(t)],.019)}for(let n of[.48,2.42,4.67])e(g,[a*.5*E(n),1.445,a*.5*D(n)],[.107,.067,.107],t%2?S:v,[0,n,0])}else if(r.look===`wall`){e(p,[0,.009,-.341],1,t%2?_:b),e(s,[0,.186,0],[3.54,.352,.891],_);let n=t%2?1:-1;a([[-1.432,.461,.352],[-.84,1.168,.395],[.02,2.381,.408],[.373,3.392,.414],[.541,3.982,.373]].map(([e,t,r])=>[e*n,t,r]),.031,t%2?S:v,26,.055);for(let[t,[r,i,o]]of[[-1.01,1.417,.24],[-.824,2.177,.688],[.377,1.552,-.626],[.671,2.511,-.472],[1.022,3.218,-.709],[-.241,3.164,.177],[.429,3.705,-.217]].entries()){let s=.831+.139*E(t*1.53),c=.413+.017*D(t),l=t===2?S:t%3==0?x:t%3==1?b:v,u=t%3==0?C:t%3==1?`#87a995`:w;e(h,[r*n,i,c],[s,s,s],l,[.05*E(t),.06*D(t),o*n]),a([[r*n+.235*n*E(o),i-.44,c+.061],[r*n,i-.02,c+.082],[r*n-.346*n*E(o),i+.56,c+.063]],.014,u,11,.08);for(let e of[-1,0,1]){let t=o*n,s=i+.15*e;a([[r*n-.163*D(t),s+.04*E(t),c+.074],[r*n,s-.069,c+.098],[r*n+.166*D(t),s+.057*E(t),c+.083]],.008,u,6,.036)}}for(let[t,[n,r]]of[[-1.246,.736],[-.913,.595],[1.142,.921],[1.425,.392]].entries())e(s,[n,r,.406],[.177+t*.023,.026,.044],t%2?T:C,[0,0,-.42+t*.07],.012)}else{let{w:t,d:n}=r.shape;e(s,[0,.179,0],[t,.342,n],_),e(s,[0,.721,0],[t*.917,.818,n*.91],y),e(s,[0,1.411,0],[t*.837,.603,n*.797],v,[0,-.061,0]),e(s,[0,1.785,0],[t*.754,.123,n*.752],b,[0,-.059,0]);for(let[t,[n,r,i]]of[[-1.015,1.837,.375],[-.545,2.342,.065],[.137,2.488,-.164],[.589,2.257,.22],[1.021,1.934,.248]].entries()){let o=.65-.323*t;e(h,[n,r,i],[.783,.774,.734],t%2?v:x,[.132,.39*D(t),o],.025),a([[n+.334*E(o),r-.413,i+.086],[n,r+.02,i+.093],[n-.302*E(o),r+.418,i+.087]],.017,t%2?C:w,8,.052)}for(let[t,n]of[[-.7,.702],[.692,.793]])e(g,[t,1.134,n],[.171,.113,.145],S,[.15,.49,-.23])}}return m(e,o,.57,.21)},glow:.17,light(){e.uKey.value.set(-.42,.74,.525).normalize(),e.uKeyColor.value.setRGB(1.1,.99,.88),e.uFillUp.value.setRGB(.4,.426,.62),e.uFillDown.value.setRGB(.222,.206,.318),e.uFront.value.setRGB(.39,.4,.49),e.uRimColor.value.setRGB(.99,1.36,1.32),e.uHazeColor.value.setRGB(.208,.235,.353),e.uHazeKey.value.setRGB(.443,.341,.32),e.uHaze.value.set(.0043,28,.411),e.uSkyLow.value.setRGB(.251,.226,.34),e.uSkyHigh.value.setRGB(.106,.147,.215),e.uShadeTint.value.setRGB(.961,.952,1.101),e.uLightTint.value.setRGB(1.08,1.025,.955),e.uGrade.value.set(1.07,1.068,.15,1),e.uShadeInk.value.set(.04,.03,.067,.08)}});export{N as createWorld};