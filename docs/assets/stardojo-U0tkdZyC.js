import{At as e,B as t,Bt as s,H as r,Vt as i,Y as a,et as o}from"./scene-0nP_afjM.js";import{n,t as c}from"./arena-C-jo7qYv.js";import{t as l}from"./panorama-D54lWBAq.js";var u=`#28233b`,d=`#642734`,f=`#a5443b`,p=`#403248`,m=`#cc9861`,h=`#e9ba7e`,g=`#be805c`;function _(e){let t=new s;for(let[s,[r,i]]of e.entries())s===0?t.moveTo(r,i):t.lineTo(r,i);return t.closePath(),new i(t)}var v=`
  float strip = floor(p.x * .64 + .02);
  float tone = hash2d(vec2(strip, 4.2));
  float slat = abs(fract(p.x * .64 + .02) - .5);
  float seam = smoothstep(.466,.500,slat);
  float joint = smoothstep(.482,.500,abs(fract(p.y * .135 + tone) - .5));
  float fiber = noise2d(p * vec2(15.1,.59));
  float wash = noise2d(p * vec2(1.74,.123));
  vec3 boards = mix(vec3(.118,.101,.150), vec3(.176,.137,.168),tone*.54 + .30*wash);
  boards *= .92 + .13*fiber;
  boards -= vec3(.031,.028,.037) * max(seam, joint * .61);
  float glow = exp(-(abs(abs(p.x) - 15.)*.19+abs(p.y+8.)*.12));
  boards += vec3(.071,.041,.021)*glow;
  float lip = 22.52 + .026 * sin(22.0 * atan(p.y,p.x));
  float floorEdge = 1. - smoothstep(lip - .053,lip + .071,r);
  vec3 c = mix(vec3(.033,.033,.061) * (.81 + .38*wash),boards,floorEdge);
  float vermilion = 1. - smoothstep(.14,.20,abs(r-22.19));
  float gold = 1. - smoothstep(.020,.050,min(abs(r-21.85),abs(r-22.43)));
  c = mix(c,vec3(.244,.056,.059),vermilion * .92);
  c = mix(c,vec3(.316,.194,.114),gold * .72);
`,y=`
  float a = uv.x, h = uv.y;
  float grain = noise2d(uv * vec2(72.,145.));
  float mottle = noise2d(uv * vec2(8.,13.));
  vec3 c = mix(vec3(.274,.144,.165),vec3(.054,.073,.153),smoothstep(-.15,.68,h));
  c += vec3(.037,.026,.051) * (mottle-.45);
  float crescent = length(vec2((a + .31)*.87,h-.347));
  float moon = 1. - smoothstep(.125,.131,crescent);
  float halo = exp(-crescent*8.5) * .66;
  c += vec3(.36,.208,.085)*halo;
  c = mix(c,vec3(.84,.535,.290) * (.86+.19*mottle),moon*.94);

  float ridge = -.045 + .092*noise2d(vec2(a*5.7,6.));
  float ridge2 = -.108 + .077*noise2d(vec2(a*7.46,3.2));
  c = mix(c,vec3(.103,.088,.156),1.-smoothstep(ridge-.006,ridge+.008,h));
  c = mix(c,vec3(.049,.052,.094),1.-smoothstep(ridge2-.007,ridge2+.008,h));

  vec2 stars = uv * vec2(16.,14.);
  vec2 lanternDot = fract(stars) - vec2(.34,.53);
  float scattered = (1.-smoothstep(.023,.058,abs(lanternDot.x)+abs(lanternDot.y)));
  scattered *= step(.66,hash2d(floor(stars))) * smoothstep(.30,.69,h) * (1.-moon);
  c += vec3(.26,.213,.162)*scattered;

  float angle = a + .15*h + .04*sin(h*4.);
  float grid = angle * 4.6;
  float cell = floor(grid);
  float salt = hash2d(vec2(cell,6.4));
  float x = fract(grid) - .22 - .55*salt;
  float s = mix(-.24,.19,salt);
  float lean = x - s*(h+.13);
  float height = .50 + salt*.48;
  float stemWidth = (.033 + .038 * salt) * (1.06 - .44*max(0.,h));
  float joints = 1.-smoothstep(.018,.054,abs(fract(h*6.1+salt)-.5));
  float stem = (1.-smoothstep(stemWidth,stemWidth+.013,abs(lean))) *
    (1.-smoothstep(height-.015,height,h)) * (.88+.12*joints);

  float branchRow = floor(h * 4.98 + salt * 2.8);
  float branchHeight = fract(h * 4.98 + salt * 2.8) - .49;
  float side = mod(branchRow + floor(salt * 9.),2.) * 2.-1.;
  float twigX = lean * side;
  float twigY = branchHeight - .85*twigX;
  float branch = (1.-smoothstep(.012,.034,abs(twigY))) * step(.0,twigX)*(1.-smoothstep(.31,.36,twigX));
  float leaves = 0.;
  for (int i=0;i<3;i++) {
    float k = float(i);
    float offset = twigX - .109 - k*.079;
    float blade = twigY + .06 - .075*k + offset*(1.50-1.27*mod(k,2.));
    float v = abs(blade)*1.26 + abs(offset+.09*blade)*5.2;
    leaves = max(leaves,1.-smoothstep(.304,.387,v));
  }
  float cut = max(stem,max(branch,leaves)*smoothstep(-.11,.14,h) * (1.-smoothstep(height-.17,height,h)));
  c = mix(c, vec3(.026,.028,.050)*(1.03+.20*salt),cut*.91);
  c *= .92 + .14 * grain;
`,b=c({name:`Star Dojo`,landscape:()=>l(`Star Dojo`,v,y),furniture:function(t,s){let i=[],c=new r,l=new e,v=s?9:18,y=new o(1,1,1,v,1,!0),b=new a(1,v).rotateX(-Math.PI/2),x=new o(1,.92,1,v,1,!0),S=_([[-1,0],[-.86,.41],[-.6,.75],[-.24,.98],[.24,.98],[.6,.75],[.86,.41],[1,0],[.21,-.12],[-.21,-.12]]),C=_([[0,-.04],[.27,-.15],[.72,-.105],[1,.05],[.68,.135],[.24,.1]]),w=_([[0,-.125],[.089,0],[0,.124],[-.089,0]]);return t.solids.forEach((e,t)=>{if(e.shape.kind===`round`){let r=e.shape.r;i.push({shape:y,at:[0,e.h*.109,0],size:[r,e.h*.208,r],color:u,bone:t},{shape:x,at:[0,e.h*.51,0],size:[r*.94,e.h*.73,r*.94],color:d,bone:t},{shape:y,at:[0,e.h*.86,0],size:[r,e.h*.13,r],color:f,bone:t},{shape:y,at:[0,e.h*.939,0],size:[r*.93,e.h*.11,r*.93],color:m,bone:t},{shape:b,at:[0,e.h*.991,0],size:[r*.97,1,r*.97],color:h,bone:t});for(let a=0;a<(s?6:10);a++){let o=a*Math.PI*2/(s?6:10);i.push({shape:l,at:[r*.953*Math.sin(o),e.h*.515,r*.953*Math.cos(o)],size:[.086,e.h*.615,1],turn:[0,o,-.08],color:g,bone:t})}return}let r=e.shape.w,a=e.shape.d,o=e.h;if(e.look===`block`){i.push({shape:c,at:[0,o/2,0],size:[r*.98,o,a*.99],color:u,bone:t},{shape:c,at:[0,o*.588,0],size:[r,o*.102,a],color:f,bone:t},{shape:c,at:[0,o*.968,0],size:[r*.98,.15,a],color:d,bone:t});for(let e of[-1,1]){let s=[0,e>0?0:Math.PI,0];i.push({shape:c,at:[0,o*.54,e*a*.5],size:[r*.79,o*.65,.08],color:d,bone:t},{shape:S,at:[0,o*.44,e*(a*.5+.048)],size:[r*.29,o*.26,1],turn:s,color:m,bone:t},{shape:w,at:[0,o*.43,e*(a*.5+.059)],size:[1.18,1.1,1],turn:s,color:d,bone:t})}}else{i.push({shape:c,at:[0,.21,0],size:[r,.42,a*1.01],color:u,bone:t},{shape:c,at:[0,o*.946,0],size:[r,.23,a],color:f,bone:t},{shape:c,at:[0,o*.994,0],size:[r*1.04,.079,a*.94],color:m,bone:t},{shape:c,at:[0,o*.513,0],size:[r*.91,o*.845,a*.38],color:h,bone:t});for(let e of[-1,1]){let s=a*.5*e;i.push({shape:c,at:[e*r*.458,o*.51,0],size:[.145,o*.877,a*.97],color:d,bone:t},{shape:l,at:[e*r*.448,o*.49,s],size:[.035,o*.84,1],turn:[0,e>0?0:Math.PI,0],color:m,bone:t})}for(let e of[-1,1]){let n=e*a*.195,c=e>0?0:Math.PI,m=[0,c,0];i.push({shape:l,at:[0,o*.23,n],size:[r*.88,o*.265,1],turn:m,color:g,bone:t},{shape:l,at:[0,o*.733,n],size:[r*.88,o*.346,1],turn:m,color:`#fbd095`,glow:.02,bone:t},{shape:l,at:[0,o*.195,n*1.7],size:[r*.95,.094,1],turn:m,color:f,bone:t},{shape:l,at:[0,o*.478,n*1.65],size:[r*.88,.054,1],turn:m,color:d,bone:t},{shape:l,at:[0,o*.703,n*1.65],size:[r*.88,.049,1],turn:m,color:d,bone:t});for(let e of[-1,1]){let s=e*r*.236;i.push({shape:l,at:[s,o*.548,n*1.6],size:[.039,o*.775,1],turn:m,color:d,bone:t})}let h=t%2?-1:1,_=h*r*.053,v=n*1.29;i.push({shape:l,at:[_,o*.49,v],size:[.072,o*.66,1],turn:[0,c,-.31*h*e],color:p,bone:t});for(let a=0;a<(s?4:6);a++){let s=a%2?-1:1,n=o*(.36+a*.079),l=_+(n-o*.49)*.322*h;i.push({shape:C,at:[l,n,v*1.07],size:[r*(.2+.016*a),.58,1],turn:[0,c,e*(.28+a*.05+(s<0?Math.PI:0))],color:p,bone:t},{shape:C,at:[l,n+.015,v*1.08],size:[r*.207,.44,1],turn:[0,c,e*(.54+a*.049+(s<0?Math.PI:0))],color:u,bone:t})}}}}),n(t,i,.43,.23)},glow:.16,light(){t.uKey.value.set(-.55,.7,.47).normalize(),t.uKeyColor.value.setRGB(1.3,1.12,.92),t.uFillUp.value.setRGB(.35,.39,.56),t.uFillDown.value.setRGB(.21,.21,.3),t.uFront.value.setRGB(.35,.32,.385),t.uRimColor.value.setRGB(1.29,1.13,.87),t.uHazeColor.value.setRGB(.123,.086,.139),t.uHazeKey.value.setRGB(.47,.33,.24),t.uHaze.value.set(.0038,26,.35),t.uSkyLow.value.set(`#6f516f`),t.uSkyHigh.value.set(`#333c62`),t.uShadeTint.value.setRGB(.94,.96,1.095),t.uLightTint.value.setRGB(1.07,1.008,.914),t.uGrade.value.set(1.09,1.12,.26,1),t.uShadeInk.value.set(.035,.045,.108,.045)}});export{b as createWorld};