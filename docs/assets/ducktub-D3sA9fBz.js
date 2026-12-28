import{B as e,Bt as t,Gt as n,H as r,J as i,Jt as a,Kt as o,St as s,W as c,Wt as l,Yt as u,_t as d,et as f,ot as p,st as m}from"./scene-0nP_afjM.js";import{n as h,r as g}from"./pieces-Bj5CMFVo.js";import{n as _,t as v}from"./arena-C-jo7qYv.js";import{t as y}from"./panorama-D54lWBAq.js";var b=`#42798c`,x=`#376178`,S=`#f4eccd`,C=`#fff7dd`,w=`#6caaad`,T=`#8ec2ca`,E=`#c99f70`,D=`#be6c59`,O=`#a77754`,k=2*Math.PI,A=(e,t,n,r)=>new o(new i(e.map(e=>new u(...e))),n,t,r),j=(e,t,n)=>new p(e,{depth:t,bevelEnabled:!n,bevelSize:.038,bevelThickness:.035,bevelSegments:1,curveSegments:n?4:8});function M(e,t,n){let r=[],i=[];for(let i=0;i<=e;i++)for(let a=0;a<=t;a++)r.push(...n(a/t,i/e));for(let n=0;n<e;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,a=r+t+1;i.push(r,r+1,a+1,r,a+1,a)}let a=new c;a.setAttribute(`position`,new m(r,3)),a.setIndex(i),a.computeVertexNormals();for(let e=i.length-1;e>=0;e-=3)i.push(i[e],i[e-1],i[e-2]);return a.setIndex(i),a}function N(e,n,i,a){let o=new r(1,1,1),s=new l(1,i?5:10,i?3:6),c=new f(1,1,1,i?7:12),u=(t,r,i,a,o,s,l=0)=>e.push({shape:c,at:[t,r,i],size:[a,o,a],turn:[0,0,l],color:s,bone:n});u(-.92*a,2.14,-.27,.076,4.28,O,.023*a),u(.87*a,1.55,-.28,.058,3.1,E,-.044*a),e.push({shape:s,at:[-.968*a,4.286,-.27],size:[.109,.102,.107],color:x,bone:n}),e.push({shape:o,at:[0,.277,-.05],size:[3.31,.54,.85],color:x,bone:n}),e.push({shape:o,at:[0,.513,-.04],size:[3.29,.14,.85],color:S,bone:n}),e.push({shape:o,at:[.05,1.06,-.31],size:[3.1,.16,.144],turn:[0,0,a*.13],color:O,bone:n});let d=(e,t,n=0)=>{let r=Math.sin(Math.PI*e)*Math.sin(Math.PI*t),i=.2*t*a,o=.58+1.88*Math.sin(t*2.59);return[(e-.5)*o+i,1.094+2.63*t-a*.27*(e-.5)+.068*Math.cos(e*k),-.16+.56*r+.078*Math.cos(e*k+t*2.3)+n]};for(let t=0;t<9;t++){let r=t%3==0?a>0?`#6c9cad`:w:t%3==1?S:`#decda5`;e.push({shape:M(i?5:10,i?1:2,(e,n)=>d((t+e)/9,n)),color:r,bone:n})}for(let t of[0,.992])e.push({shape:A(Array.from({length:8},(e,n)=>d(t,n/7,.018)),.029,i?5:16,i?3:5),color:S,bone:n});for(let t of[0,.993])e.push({shape:A(Array.from({length:9},(e,n)=>d(n/8,t,.017)),.025,i?5:16,i?3:5),color:x,bone:n});let p=(e,t,n=.016)=>d(.46+.28*e+.035*t,.28+.22*t-.052*e,n);e.push({shape:M(5,5,p),color:a>0?D:`#657b93`,bone:n});for(let t=0;t<6;t+=i?2:1)for(let r of[.036,.958]){let i=(t+.18)/6;e.push({shape:A([p(i,r,.029),p(i+.09,r+.026,.03)],.011,2,4),color:S,bone:n})}let m=new t;m.moveTo(-.03,.032),m.quadraticCurveTo(.37,.109,.815,-.092),m.lineTo(.54,-.21),m.quadraticCurveTo(.29,-.144,-.027,-.171),m.closePath(),e.push({shape:j(m,.027,i),at:[-.94*a,4.07,-.22],color:a>0?D:T,bone:n});for(let t of[-1.23,-.65,.58,1.19])e.push({shape:s,at:[t,.258,.407],size:[.08,.08,.018],color:E,bone:n})}function P(e,n,r,i){let a=new t;a.moveTo(-1.78,.15),a.quadraticCurveTo(-1.67,1.18,-.98,1.43),a.quadraticCurveTo(-.28,1.7,.2,2.68),a.quadraticCurveTo(.66,3.5,1.47,3.53),a.quadraticCurveTo(1.76,3.32,1.53,3.16),a.quadraticCurveTo(.94,3.16,.8,2.55),a.quadraticCurveTo(.71,2.13,1.22,1.94),a.quadraticCurveTo(1.78,1.58,1.78,.16),a.lineTo(-1.78,.15);let o=new t;o.moveTo(-.3,1.87),o.quadraticCurveTo(.002,2.25,.19,2.67),o.quadraticCurveTo(.56,3.43,1.25,3.6),o.quadraticCurveTo(1.68,3.74,1.75,3.48),o.quadraticCurveTo(1.93,3.24,1.56,3.12),o.quadraticCurveTo(1.18,3.12,.977,2.84),o.quadraticCurveTo(.72,2.48,.77,2.26),o.quadraticCurveTo(.46,2.2,.395,2.52),o.quadraticCurveTo(.284,2.224,.15,2.206),o.quadraticCurveTo(.016,2.012,-.3,1.87);let s=i%2==1?T:w;e.push({shape:j(a,.43,r),at:[0,0,-.31],size:[1,.98-.02*i,1],color:s,bone:n}),e.push({shape:j(o,.12,r),at:[0,0,.125],size:[1,.98-.02*i,1],color:S,bone:n});let c=new l(1,r?5:13,r?3:8);for(let t=0,a=r?6:16;t<a;t++){let r=-1.59+3.16*t/(a-1),o=.129+.095*(.5+.5*Math.sin(t*5.65+i));e.push({shape:c,at:[r,.25+o,.174+.031*Math.sin(t*2.8)],size:[o*1.37,o,.13+o*.38],color:t%3?C:`#d4e8de`,bone:n})}for(let[t,r,a]of[[.42,3.62,.123],[.81,3.76,.147],[1.16,3.8,.1],[1.52,2.96,.113],[1.26,2.83,.105]])e.push({shape:c,at:[t,r-i*.05,.12],size:[a,a,a*.66],color:C,bone:n});for(let t=0;t<2;t++)e.push({shape:A([[-1.5,.61+.25*t,.165],[-.76,.83+.32*t,.167],[-.25,1.08+.36*t,.17],[.32,1.63+.27*t,.17]],.028,r?6:21,r?3:4),color:t?`#aad2d0`:b,bone:n})}var F=v({name:`Duck Tub`,landscape:function(e){let t=y(`Duck Tub`,`
  float width = max(length(fwidth(p)) * .27, .018);
  vec2 grid = abs(fract(p / 2.22 + .5) - .5);
  float grout = smoothstep(.465, .488 + width * .22, max(grid.x, grid.y));
  float tint = hash2d(floor(p / 2.22 + .5));
  vec3 c = mix(vec3(.374, .539, .504), vec3(.627, .745, .661), tint * .46 + .35);
  c = mix(c, vec3(.336, .548, .510), grout * .71);
  float angle = atan(p.x,-p.y);
  float r0 = length(p);
  float band = smoothstep(18.3,19.8,r0) * (1. - smoothstep(22.6,23.,r0));
  vec3 enamel = mix(vec3(.200, .438, .490), vec3(.292, .547, .564), tint);
  c = mix(c, enamel * (1. - .14 * grout), band);
  float fine = noise2d(p * 7.6);
  float reflection = pow(max(0., sin(p.x * .15 + p.y * .19 + noise2d(p * .25) * 1.31)), 7.0);
  c *= .94 + .08 * fine + .045 * reflection;
  float mark = smoothstep(.032,.053+width*.42,abs(fract(angle * 18.) - .5));
  float ring = 1. - smoothstep(.024,.061+width,abs(r0-21.28));
  float dashes = (1. - mark) * (1. - smoothstep(.026,.075+width,abs(r0-21.44)));
  c = mix(c, vec3(.92,.91,.753), .62 * min(1.,ring+dashes));

  // Four small porcelain deck marks around the rim, clear of the swimming channel.
  vec2 d = vec2((fract(angle / 1.5708 + .5) - .5) * min(r0,20.),r0 - 16.1);
  float stamp = abs(d.x) + abs(d.y);
  float tile = 1. - smoothstep(.392,.457 + width,stamp);
  float inner = 1. - smoothstep(.20,.29 + width,stamp);
  float trim = (1. - smoothstep(.02,.048+width,abs(stamp-.330))) * tile;
  c = mix(c,vec3(.187,.363,.437),.67*tile);
  c = mix(c,vec3(.807,.833,.699),.87*max(inner,trim));
`,`
  float a = uv.x, h = uv.y;
  float cloudy = noise2d(vec2(a * 9.2, h * 17.));
  float bath = smoothstep(.06,.56,h);
  vec3 c = mix(vec3(.608,.796,.783),vec3(.373,.673,.761),bath);
  vec2 wall = vec2(a*15.1, h*15.1);
  vec2 tiles = abs(fract(wall + .5) - .5);
  float grout = smoothstep(.470,.492 + max(fwidth(wall.x), fwidth(wall.y))*.21,max(tiles.x,tiles.y));
  c = mix(c,vec3(.822,.914,.876),grout * (1. - smoothstep(.21,.59,h)) * .41);
  c += vec3(.034,.028,.012) * hash2d(floor(wall + .5));
  float windowLight = exp(-pow(sin((a + .82) * .50) * 3.2,2.) - pow((h - .33) * 3.9,2.));
  c = mix(c,vec3(.965,.913,.720),.54 * windowLight);

  // A little distant theater of scalloped, paper-white suds and blue water.
  float crest = .034 + .019 * sin(a * 4.4 + .6) + .040 * pow(abs(sin(a * 3.8 - .33)), 1.35);
  float puff = fract(a * 18.5 + .5 + .18 * sin(a*11.));
  crest += (.016 + .006 * sin(a*16.2)) * sqrt(max(0., 1. - pow(puff * 2. - 1., 2.)));
  float apron = 1. - smoothstep(crest - .007, crest + .006, h);
  vec3 wash = mix(vec3(.218,.532,.621),vec3(.453,.685,.726),cloudy);
  c = mix(c,wash,apron);
  float curl = (1. - smoothstep(.002,.008,abs(h-crest+.004))) * .81;
  c = mix(c,vec3(.925,.965,.888),curl);
  float lane = (1. - smoothstep(.001,.005,abs(h - crest + .030))) * .46;
  c = mix(c,vec3(.854,.947,.908),lane);

  float soap = length(vec2((a + .75), h - .235));
  float halo = 1. - smoothstep(.046,.063,soap);
  float rim = 1. - smoothstep(.0015,.0055,abs(soap-.031));
  c = mix(c,vec3(.912,.956,.891),.36*halo + .42*rim);
  c *= .982 + .045 * cloudy;
`),n=t=>new d(t.map(([e,t])=>new a(e,t)),e?40:104),r=[{shape:n([[22.12,-.03],[22.17,.16],[22.26,.26],[22.54,.31],[23.04,.32],[23.19,.24],[23.24,.04],[23.22,-.07]]),color:`#edf1d7`},{shape:n([[22.33,.259],[22.44,.295],[22.51,.307]]),color:`#4a839e`},{shape:n([[22.9,.316],[22.95,.318],[23,.315]]),color:`#c99a5d`}],i=new s(g(r),h({rim:.49,gloss:.68}));return i.name=`rolled enamel lip`,t.floor.add(i),{...t,dispose(){i.geometry.dispose(),i.material.dispose(),t.dispose()}}},furniture:function(e,t){let i=new r(1,1,1),a=new l(1,t?5:12,t?4:8),o=new f(1,1,1,t?8:22),s=new n(1,.035,t?3:5,t?8:22),c=[];for(let[n,r]of e.solids.entries()){let e=(e,t,r,i,a)=>c.push({shape:e,at:t,size:r,color:i,turn:a,bone:n});if(r.shape.kind===`round`){let n=r.shape.r,a=r.h;e(o,[0,.13,0],[n,.24,n],x),e(o,[0,.72,0],[n*.914,1.03,n*.914],r.id===`drum-2`||r.id===`drum-3`?T:w),e(o,[0,a-.126,0],[n,.24,n],S),e(s,[0,a-.019,0],n*.858,x,[Math.PI/2,0,0]),e(o,[0,a-.022,0],[n*.742,.044,n*.742],T),e(s,[0,a-.015,0],n*.48,S,[Math.PI/2,0,0]);for(let r=0;r<(t?6:10);r++){let a=k*r/(t?6:10);e(i,[n*.914*Math.sin(a),.748,n*.914*Math.cos(a)],[.098,.434,.049],r%2?S:b,[0,a,.06])}}else if(r.look===`wall`)r.id===`wall-1`||r.id===`wall-2`||r.id===`wall-5`?N(c,n,t,r.id===`wall-2`?-1:1):P(c,n,t,n%3);else{let{w:t,d:n}=r.shape;e(i,[0,.23,0],[t,.454,n],x),e(i,[0,.61,0],[t*.91,.333,n*.89],T),e(a,[0,1.224,-.08],[t*.468,.562,n*.49],r.id===`block-1`?`#dfaa76`:`#9fc3a1`),e(a,[0,1.425,.04],[t*.435,.417,n*.463],r.id===`block-1`?`#e5bc8b`:`#bccfaa`);for(let t=0;t<7;t++){let n=k*t/7,r=.15+t%3*.061;e(a,[1.05*Math.sin(n),1.68+.12*Math.sin(t*1.8),.67*Math.cos(n)],[r,r,.83*r],t%2?S:C)}}}return _(e,c,.47,.46)},glow:.14,light(){e.uKey.value.set(-.47,.78,.45).normalize(),e.uKeyColor.value.setRGB(1.15,1.07,.94),e.uFillUp.value.setRGB(.4,.54,.65),e.uFillDown.value.setRGB(.26,.32,.37),e.uFront.value.setRGB(.34,.4,.45),e.uRimColor.value.setRGB(1.04,1.21,1.26),e.uHazeColor.value.setRGB(.58,.77,.8),e.uHazeKey.value.setRGB(.82,.83,.69),e.uHaze.value.set(.0055,29,.35),e.uSkyLow.value.setRGB(.71,.85,.78),e.uSkyHigh.value.setRGB(.43,.68,.77),e.uShadeTint.value.setRGB(.88,.98,1.08),e.uLightTint.value.setRGB(1.05,1.02,.96),e.uGrade.value.set(1.015,1.025,.13,1),e.uShadeInk.value.set(.02,.06,.08,.03)}});export{F as createWorld};