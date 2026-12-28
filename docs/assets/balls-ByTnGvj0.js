import{B as e,Mt as t,R as n,Wt as r,Yt as i,gt as a,mt as u,xt as s,zt as l}from"./scene-0nP_afjM.js";import{c,o}from"./things-CYlu9OTy.js";var d=.47,f=.86;function p(d,f){let p=new r(1,f?18:28,f?11:18),m=new Float32Array(d*2);p.setAttribute(`aBall`,new u(m,2));let h=new l({name:`basketballs`,uniforms:{...e},vertexShader:`attribute vec2 aBall; varying vec3 vW, vN, vP; varying vec2 vB; void main() { vP = position; vB = aBall; vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${n}
    ${c}
    ${o}
    varying vec3 vW, vN, vP; varying vec2 vB; void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), p = normalize(vP); float px = length(fwidth(p)) + .004, bend = abs(length(p.xz - vec2(0., 1.28 * sign(p.z))) - .92);
      float seam = min(min(abs(p.x), abs(p.y)), bend * .8); seam = 1. - smoothstep(.042 - px * .4, .042 + px, seam); vec3 col, dark;
      // The hero's balls are blue and cream, so they look like friends. His own is as orange as every danger.
      if (vB.x < .5) { col = p.x * p.y > 0. ? vec3(.008, .34, 1.) : vec3(.90, .87, .80); dark = vec3(.006,.008,.095); } else if (vB.x < 1.5) { col = vec3(1., .66, .10); dark = vec3(.22,.044,.01); } else { col = vec3(1., .18, .013); dark = vec3(.029,.005,.036); }
      vec2 d = vec2(atan(p.x, p.z) * 9., p.y * 10.); float dots = smoothstep(.45, .2, length(fract(d) - .5)) * (1. - smoothstep(.02, .06, px)); float hatch = length(fract(vec2(p.x-p.y,p.x+p.y)*5.)-.5);
      float halftone = (1.-smoothstep(.18,.30,hatch)) * (1.-smoothstep(.04,.13,px)) * smoothstep(.10,.44,p.z);
      vec3 c = mix(col * (.93 + .12 * dots - .48 * halftone), dark, seam); float shine = vB.x > .5 && vB.x < 1.5 ? 1. : 0.;
      vec3 o = rubbered(vW, n, v, c) + uKeyColor * pow(1. - max(dot(n, v), 0.), 3.) * .25; o += duskAt(reflect(-v, n), .3) * vec3(1., .7, .2) * shine * .58 + c * vB.y * (.30 + .22 * sin(uTime * 6.));
      float f = dot(v,n);
      o *= .74+.26*smoothstep(.26,.38,n.y+.58);
      o = mix(vec3(1.1,1.1,.95),o,.26+.74*smoothstep(.01,.055,abs(dot(n,normalize(vec3(-.55,.72,.35))) - .95)));
      o = mix(vec3(.006,.004,.022),o,smoothstep(.26,.36,f));
      gl_FragColor = vec4(shadeFinish(o, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),g=new a(p,h,d),_=Array.from({length:d},()=>new t().setFromAxisAngle(new i(.4,.8,.45).normalize(),.7)),v=Array.from({length:d},()=>new i(0,-99,0)),y=new s,b=new t,x=new i,S=new i,C=new i;return g.name=`basketballs`,g.frustumCulled=!1,{mesh:g,show(e,t,n,r,i=0,a=0){S.set(t[0],t[1]+n*(1-a),t[2]),x.subVectors(S,v[e]);let u=Math.hypot(x.x,x.z),s=Math.abs(x.y);u+s<3&&u+s>1e-4&&n>0&&(b.setFromAxisAngle(C.set(x.z+s*.3,.2*s,-x.x+1e-5).normalize(),(u+s*.25)/Math.max(.2,n)),_[e].premultiply(b).normalize()),v[e].copy(S),m[e*2]=r,m[e*2+1]=i;let l=Math.max(1e-4,n);if(y.compose(S,_[e],C.set(l,l,l)),a){let e=y.elements;for(let t of[1,5,9])e[t]*=1-a}g.setMatrixAt(e,y)},done(){g.instanceMatrix.needsUpdate=!0,p.attributes.aBall.needsUpdate=!0},dispose(){p.dispose(),h.dispose(),g.dispose()}}}export{d as n,p as r,f as t};