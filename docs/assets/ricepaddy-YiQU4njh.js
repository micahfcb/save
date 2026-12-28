import{B as e,Gt as t,H as n,Q as r,Wt as i,et as a}from"./scene-0nP_afjM.js";import{n as o,t as s}from"./arena-C-jo7qYv.js";import{t as c}from"./panorama-D54lWBAq.js";var l=`#294752`,u=`#35535b`,d=`#a49a68`,f=`#76967d`,p=`#689697`,m=`#c7b275`,h=`#c1a878`,g=`#e5ce9a`,_=`#e6d6ab`,v=`#695c4e`,y=Math.PI*2,b=`
  float px = max(.022, .55 * length(fwidth(p)));
  float paper = mix(noise2d(p * 12.5), .52, smoothstep(.055, .16, px));
  float wash = noise2d(p * .42) * .56 + noise2d(p * 1.82) * .44;
  vec3 c = mix(vec3(.323, .351, .245), vec3(.462, .462, .324), wash);
  c *= .90 + .19 * paper;

  // The inner clearing stays quiet. The irrigated terraces begin outside the mat.
  vec2 side = p * vec2(1.0, .88) + vec2(.15, 2.25);
  float rise = length(side) + 1.17 * sin(p.x * .17) + .55 * sin(p.y * .38 + p.x * .18);
  float cut = fract((rise - 12.2) * .47);
  float pool = smoothstep(.076, .120, cut) * (1. - smoothstep(.37, .422, cut));
  float ink = 1. - smoothstep(.027, .059 + px * .11, abs(cut - .071));
  vec3 bank = mix(vec3(.137, .292, .217), vec3(.265, .386, .237), wash);
  vec3 water = mix(vec3(.115, .252, .330), vec3(.338, .490, .492), smoothstep(.08, .39, cut));
  float reflection = .87 + .13 * cos(p.x * 1.49 + .85 * sin(p.y * 3.9));
  vec3 outside = mix(bank, water * reflection, pool);
  outside = mix(outside, vec3(.069, .149, .173), ink * .70);
  float hatch = 1. - smoothstep(.026, .045 + min(.1, px * .4), abs(fract(p.x * 6.1 - p.y * .91 + .48) - .5));
  hatch *= smoothstep(.49, .62, cut) * (1. - smoothstep(.83, .90, cut));
  outside = mix(outside, vec3(.082, .183, .162), hatch * .34);
  float rim = smoothstep(13.3, 14.1, rise);
  if (abs(p.x) < 2.12 && p.y > 10.1) rim *= smoothstep(1.68, 2.12, abs(p.x));
  c = mix(c, outside, rim);
  c *= .96 + .079 * sin(p.y * .40 + noise2d(p * .15));
`,x=`
  float a = uv.x, h = uv.y;
  float fiber = noise2d(vec2(a * 116., h * 175.)), wash = noise2d(vec2(a * 10.3, h * 13.7));
  vec3 c = mix(vec3(.70, .66, .48), vec3(.30, .47, .54), smoothstep(-.04, .63, h));
  c += vec3(.110, .060, .012) * exp(-7.3 * abs(h - .107));
  float sun = length(vec2((a + .73) * 1.065, h - .213));
  c = mix(c, vec3(.86, .52, .31), (1. - smoothstep(.059, .066, sun)) * .84);

  float ridge = .112 + .023 * cos(a * 3. - .43) + .021 * sin(a * 5. + .17);
  ridge += .155 * exp(-pow(sin((a - .54) * .5) * 4.85, 2.));
  ridge += .085 * exp(-pow(sin((a + 1.02) * .5) * 13., 2.));
  float far = 1. - smoothstep(ridge - .004, ridge + .004, h);
  vec3 blue = mix(vec3(.129, .243, .336), vec3(.233, .361, .427), wash);
  float farCut = 1. - smoothstep(.017, .045, abs(fract((h - ridge) * 21.9) - .5));
  c = mix(c, blue * (1. - farCut * .14), far);

  float middle = .068 + .036 * sin(a * 4. - .43) + .042 * cos(a * 6. + .31);
  middle += .110 * exp(-pow(sin((a + .47) * .5) * 5.4, 2.));
  float hill = 1. - smoothstep(middle - .006, middle, h);
  float level = fract((h - middle + .004 * sin(a * 22.)) * 32.);
  float cliff = 1. - smoothstep(.10, .17, level), verge = smoothstep(.37, .53, level) * (1. - smoothstep(.76, .85, level));
  vec3 indigo = mix(vec3(.072, .190, .220), vec3(.156, .293, .301), wash * .73 + verge * .27);
  indigo = mix(indigo, vec3(.059, .133, .176), cliff * .75);
  float hatch = 1. - smoothstep(.027, .091 + fwidth(a) * 47., abs(fract(a * 47. - h * 19.) - .5));
  indigo *= 1. - hatch * verge * .17;
  c = mix(c, indigo, hill);

  float close = -.025 + .023 * sin(a * 7. + .29) + .021 * sin(a * 11.);
  float edge = 1. - smoothstep(close - .004, close + .006, h);
  float cut = fract((h - close + .004 * cos(a * 8.)) * 46.);
  vec3 reeds = mix(vec3(.153, .288, .212), vec3(.257, .416, .287), smoothstep(.16, .41, cut));
  reeds *= .84 + .19 * wash - .14 * hatch * smoothstep(.65, .82, cut);
  c = mix(c, reeds, edge);

  float w1 = .076 + .019 * sin(a * 2. - .72) + .009 * cos(a * 6. + .3);
  float w2 = .155 + .032 * sin(a * 3. + .77) + .007 * cos(a * 9. - 2.);
  float band1 = exp(-pow((h - w1) * 56., 2.)) * (.23 + .19 * sin(a * 2.1 + .89));
  float band2 = exp(-pow((h - w2) * 83., 2.)) * (.18 + .14 * sin(a * 3.4 + .61));
  c = mix(c, vec3(.677, .717, .643), clamp(band1 + band2, 0., .64));
  c *= .943 + .109 * fiber;
`,S=s({name:`Rice Hills`,landscape:()=>c(`Rice Hills`,b,x),furniture:function(e,s){let c=[],b=new n(1,1,1),x=s?12:20,S=new a(1,1,1,x),C=new a(.78,1,1,s?9:14),w=new t(1,.045,4,x),T=new i(1,s?7:10,s?5:6),E=new r(1,1,s?3:5);for(let[t,n]of e.solids.entries()){let e=(e,n,r,i,a)=>c.push({bone:t,shape:e,at:r,size:i,color:n,turn:a}),r=(t,n,r,i,a,o,s)=>e(b,t,[n,r,i],[a,o,s]);if(n.shape.kind===`round`){let t=n.shape.r,r=n.h;e(S,u,[0,.12,0],[t,.24,t]),e(C,h,[0,.65,0],[t*.89,.97,t*.89]),e(S,g,[0,.35,0],[t*.91,.075,t*.91]),e(S,d,[0,1.01,0],[t*.94,.26,t*.94]),e(C,`#538f9a`,[0,r-.24,0],[t,.43,t]),e(S,p,[0,r-.073,0],[t*.77,.135,t*.77]);for(let n of[.51,.74])e(w,n>.6?_:u,[0,r-.004,0],t*n,[-Math.PI/2,0,0]);let i=s?9:15;for(let n=0;n<i;n++){let r=y*n/i,a=Math.sin(r)*t*.86,o=Math.cos(r)*t*.86;e(C,n%2?g:d,[a,.56,o],[.035,.674,.038],[.14*Math.cos(r),r,-.14*Math.sin(r)])}continue}let{w:i,d:a}=n.shape;if(n.look===`wall`){r(l,0,.18,0,i,.33,a);for(let n=0;n<5;n++){let o=.335+n*.709,c=-.071*n,l=i-.23*n;r(n%2?`#77735c`:d,-.04*n,o+.305,c,l,.61,a*(.96-.1*n)),r(u,-.04*n,o+.583,c+.265-n*.031,l,.078,.18),r(n%2?f:p,-.04*n,o+.634,c+.18,l-.09,.067,.207);let h=s?4:7;for(let r=0;r<h;r++){let i=-.04*n+(-.5+(r+.5)/h)*(l-.22),a=.25+.03*((n+r*5+t)%4);e(E,r%3?`#7f925a`:m,[i,o+.67+a/2,c+.213],[.094,a,.041],[0,0,((r+n)%3-1)*.16]),s||e(E,m,[i+.084,o+.67+a*.37,c+.192],[.062,a*.81,.038],[0,0,-.24])}}r(f,-.16,4.07,-.31,2.61,.16,.34)}else if(n.id===`block-1`){r(v,0,.205,0,i,.37,a),r(_,0,1.2,-.05,i*.88,1.8,a*.82),r(u,0,1.03,a*.39,i*.36,1.37,.095);for(let e of[-.42,-.14,.14,.42])r(v,e,1.04,a*.43,.048,1.35,.066);for(let t of[-.26,.26])e(b,`#945f4f`,[t*i,2.296,0],[i*.57,.117,a],[0,0,-Math.sign(t)*.45]);r(l,0,2.58,0,.16,.124,a);for(let e of[.59,1.82])r(`#91a999`,0,e,a*.42,i*.9,.112,.076)}else{r(v,0,.39,0,i,.72,a),r(d,0,.774,0,i,.083,a);for(let t=0;t<3;t++){let n=.98+t*.39;for(let r of[-.89,0,.89])e(T,t%2?m:h,[r,n,-.035+t*.064],[.44,.241,.66],[0,-.13+t*.23,.2*Math.sin(r*2+t)]),e(w,g,[r,n+.033,.08],[.431,.234,.59],[0,t*.23,.19*Math.sin(r*2+t)])}for(let e of[-1.3,1.3])r(u,e,1.402,-.57,.091,2.79,.11);r(f,0,2.69,-.32,i,.12,.98)}}return o(e,c,.32,.16)},glow:.13,light(){e.uKey.value.set(-.46,.83,.35).normalize(),e.uKeyColor.value.setRGB(1.2,1.08,.89),e.uFillUp.value.setRGB(.42,.51,.55),e.uFillDown.value.setRGB(.23,.26,.2),e.uFront.value.setRGB(.36,.33,.32),e.uRimColor.value.setRGB(1.11,1.22,1.17),e.uHazeColor.value.setRGB(.38,.54,.52),e.uHazeKey.value.setRGB(.61,.61,.42),e.uHaze.value.set(.012,26,.41),e.uSkyLow.value.setRGB(.75,.73,.61),e.uSkyHigh.value.setRGB(.24,.46,.58),e.uShadeTint.value.setRGB(.91,1.01,1.06),e.uLightTint.value.setRGB(1.04,1,.94),e.uGrade.value.set(1.025,1.052,.15,1),e.uShadeInk.value.set(.035,.067,.08,.08)}});export{S as createWorld};