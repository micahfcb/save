import{At as e,H as t,R as n,_t as r,et as i,lt as a,ut as o,z as s}from"./scene-C5uzIzq_.js";var c=9;function l(l){let u=new o,d=[],f=[];for(let e=0;e<=c;e++)if(d.push(e/c,-1,0,e/c,1,0),e){let t=e*2;f.push(t-2,t-1,t+1,t-2,t+1,t)}u.setAttribute(`position`,new t(new Float32Array(d),3)),u.setIndex(f);let p=e=>{let t=new a(new Float32Array(l*4),4);return t.setUsage(i),u.setAttribute(e,t),t},m=p(`aFrom`),h=p(`aTo`),g=p(`aHow`),_=new e({name:`lightning`,uniforms:{...s},transparent:!0,depthWrite:!1,blending:2,premultipliedAlpha:!0,side:2,vertexShader:`${n}
    attribute vec4 aFrom, aTo, aHow; varying float vV, vK, vU, vC; varying vec3 vW;
    float rnd(float x) { return fract(sin(x * 91.7) * 4375.5) - .5; }
    void main() {
      float u = position.x, step_ = floor(uTime * 10. + aHow.z * 7.), id = floor(u * ${c.toFixed(1)} + .5); vec3 way = aTo.xyz - aFrom.xyz; float l = length(way); vec3 d = way / max(l, .01), eye = normalize(cameraPosition - (aFrom.xyz + aTo.xyz) * .5), a = normalize(cross(d, eye) + 1e-4), b = cross(a, d);
      float loose = aHow.x * l * sin(u * 3.1416) , j1 = rnd(id * 3.1 + aHow.z * 13. + step_ * 1.7), j2 = rnd(id * 5.7 + aHow.z * 29. + step_ * 2.3); vec3 at = aFrom.xyz + way * u + (a * j1 + b * j2) * loose * 2.;
      at += a * position.y * aFrom.w * (.45 + .55 * sin(u * 2.6 + .3)); vV = position.y; vU = u; vK = aTo.w; vC = aHow.y; vW = at; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`,fragmentShader:`#define SHADE_FRAGMENT
    ${n}
    varying float vV, vK, vU, vC; varying vec3 vW;
    void main() { float d = abs(vV), core = 1. - smoothstep(.10, .30, d), soft = (1. - d) * (1. - d); vec3 hue = mix(vec3(.18, .85, 1.35), vec3(1.5, 1.05, .25), vC), c = (vec3(2.4) * core + hue * soft * 1.1) * vK;
      #ifdef TONE_MAPPING
      c *= .7;
      #endif
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      // How much it covers counts only on pictures without a ground, such as portraits.
      gl_FragColor.a = min(1., max(gl_FragColor.g, gl_FragColor.b));
    }`}),v=new r(u,_);v.name=`lightning`,v.frustumCulled=!1,v.renderOrder=6,u.instanceCount=0;let y=0;return{mesh:v,add(e,t,n,r=1,i=.14,a=0,o=y){y>=l||r<.02||(m.setXYZW(y,e[0],e[1],e[2],n),h.setXYZW(y,t[0],t[1],t[2],r),g.setXYZW(y,i,a,o,0),y++)},done(){u.instanceCount=y,v.visible=y>0,m.needsUpdate=h.needsUpdate=g.needsUpdate=!0,y=0},dispose(){u.dispose(),_.dispose()}}}export{l as t};