import{B as e,Bt as t,Gt as n,H as r,Jt as i,Vt as a,_t as o,et as s}from"./scene-0nP_afjM.js";import{n as c,t as l}from"./arena-C-jo7qYv.js";import{t as u}from"./panorama-D54lWBAq.js";var d=`#664138`,f=`#85583f`,p=`#a5744e`,m=`#442f39`,h=`#b66542`,g=`#d59a69`,_=`#398f97`,v=`#47758b`,y=`#8e9b73`,b=[h,_,g,v,y,`#a7514f`],x=(e,n)=>{let r=new t;return r.moveTo(-e,0),r.lineTo(e,0),r.lineTo(e,n),r.absarc(0,n,e,0,Math.PI,!1),r.lineTo(-e,0),new a(r,10)},S=`#713d38`,C=`
  vec2 q = p - vec2(0., -1.5);
  float d = length(q), dx = max(.021, .62 * length(fwidth(p)));
  float clay = noise2d(p * 1.65), fine = mix(noise2d(p * 15.5), .52, smoothstep(.04, .18, dx));
  float large = noise2d(p * .33);
  vec3 brick = mix(vec3(.306, .169, .113), vec3(.485, .305, .200), large);
  vec2 tile = vec2((p.x + mod(floor(p.y / 2.6), 2.) * 1.45) / 2.9, p.y / 2.6);
  vec2 seams = (.5 - abs(fract(tile) - .5)) * vec2(2.9, 2.6);
  float grout = 1. - smoothstep(.026, .026 + dx, min(seams.x, seams.y));
  vec3 tiles = mix(brick, vec3(.141, .089, .073), .56 * grout) * (.84 + .24 * clay + .14 * fine);
  float scuff = noise2d(p * vec2(.37, 1.8) + .22 * sin(p.y));
  vec3 slab = mix(vec3(.295, .221, .168), vec3(.432, .337, .251), large) * (.83 + .19 * fine + .15 * clay);
  slab += vec3(.095, .073, .050) * smoothstep(.51, .75, scuff) * (1. - smoothstep(12., 17., d));
  float lip = 1. - smoothstep(.055, .055 + dx, abs(d - 14.45));
  // The wheel has worn a soft circle into the floor. Keep the centre plain for the shaping guide.
  float wheel = length(p - vec2(0., -2.4));
  float wear = 1. - smoothstep(2.30, 3.10, wheel);
  float scrape = exp(-pow((wheel - 3.40) * 6.2, 2.)) * (.50 + .50 * clay);
  slab = mix(slab, vec3(.365, .263, .185) * (.81 + .19 * fine), wear * .67);
  slab *= 1. - scrape * .13;
  vec3 c = mix(slab, tiles, smoothstep(14.45, 14.56, d));
  c = mix(c, vec3(.394, .216, .139), lip * .76);
  float fire = exp(-.018 * dot(p - vec2(-9., -16.), p - vec2(-9., -16.)));
  c += vec3(.158, .063, .026) * fire;
  c *= 1. - .39 * smoothstep(20., 36., r);
`,w=`
  float a = uv.x, h = uv.y, grain = noise2d(vec2(a * 31., h * 24.));
  vec3 c = mix(vec3(.223, .117, .081), vec3(.039, .027, .044), smoothstep(.02, .71, h));
  c *= .80 + .28 * grain;
  vec2 brick = vec2(a * 17.2, h * 15.3);
  brick.x += mod(floor(brick.y), 2.) * .5;
  vec2 mortar = .5 - abs(fract(brick) - .5);
  float joints = smoothstep(.012, .057, min(mortar.x, mortar.y));
  c *= .73 + .30 * joints + .18 * hash2d(floor(brick));
  float roof = smoothstep(.39, .64, h);
  float post = 1. - smoothstep(.027, .053, abs(fract(a * 1.91 + .46) - .5));
  float shelf = 1. - smoothstep(.009, .016, abs(h - .309));
  c = mix(c, vec3(.046, .029, .037), max(post * (1. - roof * .5), shelf * .90));

  // Shelves and vessel silhouettes continue into the darker bays.
  vec2 rack = vec2(a * 4.77, (h + .05) * 8.4);
  vec2 cell = floor(rack), shelfAt = fract(rack);
  float bay = smoothstep(.09, .13, shelfAt.x) * (1. - smoothstep(.81, .91, shelfAt.x));
  float shelves = bay * smoothstep(.035, .047, shelfAt.y) * (1. - smoothstep(.105, .127, shelfAt.y)) * (1. - roof);
  c = mix(c, vec3(.093, .048, .034), shelves);
  float sequence = floor(shelfAt.x * 5.), seed = hash2d(cell + vec2(sequence + 2., .37));
  float y = (shelfAt.y - .104) / (.46 + seed * .33);
  float x = abs(fract(shelfAt.x * 5.) - .5);
  float belly = mix(.35, .48, seed) * sqrt(max(0., 1. - pow(2.58 * (y - .32), 2.)));
  float neck = mix(.11, .23, seed) * step(.55, y) * (1. - step(.88, y));
  float lip = mix(.114, .28, seed) * step(.83, y) * (1. - step(.90, y));
  float jar = (1. - smoothstep(max(belly, max(neck, lip)), max(belly, max(neck, lip)) + .050, x)) * step(0., y) * (1. - step(.92, y));
  vec3 slip = mix(vec3(.066, .043, .040), vec3(.181, .085, .058), seed);
  slip = mix(slip, vec3(.071, .132, .137), step(.62, seed) * smoothstep(.28, .64, y));
  c = mix(c, slip, jar * bay * (1. - roof));

  // The large arch on the left is the working kiln. The glow stays steady.
  vec2 k = vec2(a + .271, h - .077);
  float arch = length(vec2(k.x, max(0., k.y - .10) * 1.12));
  float kiln = (1. - smoothstep(.183, .196, arch)) * smoothstep(-.087, -.071, k.y);
  float inset = (1. - smoothstep(.129, .142, arch)) * smoothstep(-.063, -.051, k.y);
  float heat = exp(-70. * dot(k * vec2(.77, 1.), k * vec2(.77, 1.)));
  c += vec3(.12, .042, .013) * exp(-8.2 * length(k * vec2(.75, 1.)));
  c = mix(c, vec3(.21, .079, .054) * (.70 + .34 * joints), kiln);
  c = mix(c, mix(vec3(.143, .031, .017), vec3(1.29, .410, .071), heat), inset);
  float embers = step(.72, noise2d(k * 95.)) * smoothstep(-.052, -.026, k.y) * (1. - smoothstep(.003, .030, k.y));
  c += vec3(.69, .227, .034) * embers * inset;

  float windowX = abs(fract((a + .15) * 1.27) - .5);
  float linen = (1. - smoothstep(.25, .277, windowX)) * smoothstep(.30, .34, h) * (1. - smoothstep(.51, .56, h));
  float mullion = (1. - smoothstep(.008, .018, windowX)) + (1. - smoothstep(.009, .019, abs(h - .438)));
  c = mix(c, vec3(.34, .39, .37) * (.80 + .38 * grain), linen * (1. - min(1., mullion)) * .83);
  c += vec3(.035, .023, .019) * exp(-abs(h) * 9.);
`,T=l({name:`Pottery Shed`,landscape:()=>u(`Pottery Shed`,C,w),furniture:function(e,t){let a=[],l=new r(1,1,1),u=t?10:22,C=new s(1,1,1,u),w=new n(1,.046,5,u),T=e=>new o((t?[[.46,0],[.74,.35],[e?.51:.66,.8],[.61,1],[.44,.94],[0,.61]]:e?[[0,0],[.55,0],[.64,.13],[.73,.36],[.68,.63],[.54,.79],[.49,.89],[.55,.98],[.43,1],[.38,.9],[.37,.79],[.3,.18],[0,.15]]:[[0,0],[.46,0],[.7,.18],[.78,.4],[.65,.68],[.61,.83],[.69,.93],[.58,.94],[.49,.75],[.38,.24],[0,.15]]).map(([e,t])=>new i(e,t)),t?6:15),E=T(!1),D=T(!0),O=new o([[.36,.25],[.59,.28],[.71,.55],[.64,.78],[.49,.9]].map(([e,t])=>new i(e,t)),t?6:15);for(let[n,r]of e.solids.entries()){let e=(e,t,r,i,o,s)=>a.push({bone:n,shape:e,color:t,at:r,size:i,turn:o,glow:s}),i=(t,n,r,i,a,o,s)=>e(l,t,[n,r,i],[a,o,s]);if(r.shape.kind===`round`){let n=r.shape.r,i=r.h;e(C,m,[0,.15,0],[n*.98,.29,n*.98]),e(C,f,[0,.64,0],[n*.79,.76,n*.79]),e(C,h,[0,1.04,0],[n*.96,.2,n*.96]),e(C,_,[0,1.27,0],[n,.33,n]),e(C,v,[0,i-.085,0],[n*.91,.15,n*.91]);for(let r of t?[.7,.89]:[.46,.7,.89])e(w,r===.89?g:`#97b8a9`,[0,i-.008,0],n*r,[-Math.PI/2,0,0]);e(C,g,[0,i,0],[n*.135,.026,n*.135]);continue}let{w:o,d:s}=r.shape;if(r.look===`wall`){i(m,0,2.18,-s*.39,o*.96,4.33,s*.19);for(let e of[-1,1])i(d,e*(o/2-.076),2.2,0,.157,4.39,s);i(p,0,4.3,-.01,o,.183,s);for(let r=0;r<3;r++){let a=.26+1.29*r,c=t?2:4;i(d,0,a,0,o*.94,.144,s*.97),i(p,0,a+.023,s*.49,o*.94,.071,.034);for(let i=0;i<c;i++){let s=.57+(i+r*3+n*5)%7/7*.39,l=.37+.07*((i+2*r)%3),u=(-.5+(i+.5)/c)*o*.9,d=i%2?D:E,f=b[(n+i+2*r)%b.length];e(d,f,[u,a+.074,.067],[l,s,l]),!t&&d===D&&e(O,f===h?g:h,[u,a+.074,.067],[l*1.015,s*.72,l*1.015])}}}else if(r.id===`block-2`){i(`#99563f`,0,1.48,-.08,o,2.93,s*.86),i(h,0,.2,0,o,.39,s),i(f,0,2.94,0,o,.13,s),e(x(.94,1.22),S,[0,.37,s*.455],1),e(x(.75,1.04),m,[0,.4,s*.469],1),e(x(.67,.43),`#b64227`,[0,.433,s*.475],1,void 0,.28),e(x(.49,.16),`#ed944e`,[0,.44,s*.479],1,void 0,.46);for(let t=0;t<9;t++){let n=t*Math.PI/8;e(l,t%2?g:h,[Math.cos(n)*.88,1.44+Math.sin(n)*.88,s*.464],[.29,.26,.139],[0,0,n])}}else{i(m,0,1.04,-.16,o*.88,2.03,s*.69);for(let e of[-1.25,1.25])for(let t of[-.78,.78])i(d,e,1.23,t,.23,2.46,.23);i(f,0,2.42,0,o,.245,s),i(`#cead80`,0,2.552,0,o*.97,.063,s*.93),e(E,g,[-.64,2.585,.25],[.47,.38,.47]),e(D,y,[.37,2.585,-.27],[.39,.42,.39]),e(C,h,[.66,2.64,.41],[.35,.087,.35]);for(let[e,t]of[[-.8,1.73],[0,1.74],[.8,1.73]])i(p,e,t,.572,.32,.077,.2)}}return c(e,a,.46,.35)},glow:.19,light(){e.uKey.value.set(-.55,.77,.33).normalize(),e.uKeyColor.value.setRGB(1.31,.98,.69),e.uFillUp.value.setRGB(.41,.46,.47),e.uFillDown.value.setRGB(.26,.18,.15),e.uFront.value.setRGB(.42,.36,.32),e.uRimColor.value.setRGB(1.49,.99,.58),e.uHazeColor.value.setRGB(.153,.088,.072),e.uHazeKey.value.setRGB(.39,.218,.132),e.uHaze.value.set(.011,25,.46),e.uSkyLow.value.setRGB(.56,.34,.18),e.uSkyHigh.value.setRGB(.1,.2,.24),e.uShadeTint.value.setRGB(.93,.93,1.04),e.uLightTint.value.setRGB(1.04,1,.94),e.uGrade.value.set(1.02,1.05,.17,1),e.uShadeInk.value.set(.059,.031,.039,.06)}});export{T as createWorld};