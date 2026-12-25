import{H as e,P as t,R as n,Tt as r,V as u,kt as a,ot as o,pt as s,st as c,z as l}from"./scene-BCxmjRL7.js";import{i}from"./stuff-CwPAYCmt.js";var d=`#include <tonemapping_fragment>
#include <colorspace_fragment>`;function f(){let e=new a(120,24,12),t=new r({name:`sea`,side:1,depthWrite:!1,uniforms:{...l},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${n}
    ${i}
    varying vec3 vP; void main() { vec3 d = normalize(vP); float up = max(d.y, 0.), sun = max(dot(d, uKey), 0.);
      vec3 col = mix(uHazeColor, uSkyHigh, smoothstep(0., .55, up)); col = mix(col, uSkyLow * 1.25, smoothstep(.45, 1., up) * .8 + pow(sun, 5.) * .5);
      // The surface from below: a net of light that gets smaller toward the horizon.
      col += uKeyColor * waterNet(d.xz / max(d.y, .12) * 2.2) * smoothstep(.16, .6, up) * .42;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      ${d.replace(`
`,`
      `)}
    }`}),u=new s(e,t);return u.name=`sky`,u.frustumCulled=!1,u.renderOrder=-1,{mesh:u,dispose(){e.dispose(),t.dispose()}}}function p(t){let a=new e,o=[],c=[],i=[],f=[],p=[];t.forEach((e,t)=>{for(let[n,r]of[[-1,0],[1,0],[1,1],[-1,1]])o.push(...e.from),c.push(...e.to),i.push(...e.color),f.push(n,r,e.wide,t);p.push(...[0,1,2,0,2,3].map(e=>e+t*4))});for(let[e,t,n]of[[`position`,o,3],[`aTo`,c,3],[`aColor`,i,3],[`aAt`,f,4]])a.setAttribute(e,new u(new Float32Array(t),n));a.setIndex(p);let m=new r({name:`rays`,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{...l},vertexShader:`${n}
    attribute vec3 aTo, aColor; attribute vec4 aAt; varying vec3 vC; varying vec2 vAt; void main() { vec3 p = mix(position, aTo, aAt.y), side = normalize(cross(aTo - position, cameraPosition - p)); vAt = aAt.xy; vC = aColor * (.75 + .25 * sin(uTime * (.35 + aAt.w * .07) + aAt.w * 2.1)); gl_Position = projectionMatrix * viewMatrix * vec4(p + side * aAt.x * aAt.z * mix(.45, 1., aAt.y), 1.); }`,fragmentShader:`
    varying vec3 vC; varying vec2 vAt; void main() { float s = 1. - vAt.x * vAt.x; gl_FragColor = vec4(vC * s * s * (1. - smoothstep(.55, 1., vAt.y)) * smoothstep(.12, .6, vAt.y), 1.);
      ${d.replace(`
`,`
      `)}
    }`}),h=new s(a,m);return h.name=`rays`,h.frustumCulled=!1,h.renderOrder=3,{mesh:h,dispose(){a.dispose(),m.dispose()}}}function m(e,a){let i=new c,f=new Float32Array(e.length*a*4);e.forEach(([e,t],n)=>{for(let r=0;r<a;r++){let u=Math.sin((n*a+r)*12.9898)*43758.5;f.set([e,t,r/a+(u-Math.floor(u))*.09,u-Math.floor(u)],(n*a+r)*4)}}),i.setAttribute(`position`,new u(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),i.setAttribute(`aOwn`,new o(f,4)),i.setIndex([0,1,2,0,2,3]),i.instanceCount=e.length*a;let p=new r({name:`bubbles`,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{...l},vertexShader:`${n}
    attribute vec4 aOwn; varying vec2 vAt; varying vec3 vW; void main() { float up = fract(aOwn.z + uTime * .055), big = (.07 + .17 * aOwn.w * aOwn.w) * smoothstep(0., .06, up) * (.8 + .5 * up); vec3 at = vec3(aOwn.x, up * 13., aOwn.y) + vec3(sin(uTime * 1.3 + aOwn.w * 40. + up * 9.), 0., cos(uTime * 1.1 + aOwn.w * 60. + up * 8.)) * (.12 + .5 * up);
      vAt = position.xy; vW = at; vec4 p = viewMatrix * vec4(at, 1.); p.xy += position.xy * big * smoothstep(2.5, 5., -p.z); gl_Position = projectionMatrix * p; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${n}
    varying vec2 vAt; varying vec3 vW; void main() { float d = length(vAt); if (d > 1.) discard; float rim = smoothstep(.55, .95, d) * (1. - smoothstep(.93, 1., d)), dot1 = 1. - smoothstep(.12, .24, distance(vAt, vec2(-.36, .40))), low = smoothstep(.5, .9, d) * (1. - smoothstep(-.7, .2, vAt.y));
      vec4 c = vec4(vec3(.75, .95, 1.) * (rim * .75 + low * .25) + vec3(1.4) * dot1, .10 + rim * .5 + dot1 * .8); gl_FragColor = shadeBlend(c, vW);
      ${d.replace(`
`,`
      `)}
    }`}),m=new s(i,p);return m.name=`bubbles`,m.frustumCulled=!1,m.renderOrder=5,m.visible=!t(),{mesh:m,dispose(){i.dispose(),p.dispose()}}}export{p as n,f as r,m as t};