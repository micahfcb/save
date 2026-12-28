import{A as e,C,St as h,Y as v,Yt as _,Z as m,dt as g,xt as y,zt as x}from"./scene-0nP_afjM.js";import{a,c,d,f,i,l,n,o,p,r,s,t,u}from"./poses-QiVFNev0.js";import{t as S}from"./pieces-Bj5CMFVo.js";import{t as b}from"./shadow-BhOyYVxv.js";import{r as w}from"./stand-D0dNhlDf.js";var T=.75,E=4.3,D={kick:`proud`,project:`shout`,spin:`shout`,toss:`shout`,squashed:`dizzy`,carried:`scared`,flying:`dizzy`,turned:`smug`,sorry:`sad`};function O(e){return new x({transparent:!0,depthWrite:!1,side:2,uniforms:{tint:{value:new m(e)},alpha:{value:1}},vertexShader:`
      varying vec2 shapeUv;
      void main() {
        shapeUv = position.xy;
        vec3 center = (modelMatrix * vec4(0., 0., 0., 1.)).xyz;
        vec3 view = cameraPosition - center;
        vec3 across = normalize(vec3(view.z + .0001, 0., -view.x));
        vec3 point = center + across * position.x * length(modelMatrix[0].xyz);
        point.y += position.y * length(modelMatrix[1].xyz);
        gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
      }
    `,fragmentShader:`
      varying vec2 shapeUv;
      uniform vec3 tint;
      uniform float alpha;
      void main() {
        float weave = .94 + .025 * sin(83. * shapeUv.x) * cos(131. * shapeUv.y);
        float softened = .84 + .16 * smoothstep(0., .20, shapeUv.y);
        gl_FragColor = vec4(tint * weave, alpha * softened);
        #include <colorspace_fragment>
      }
    `})}var k={main:i,second:r,third:u,trim:d,cape:l,white:`#fff5e5`},A={id:`wolfie`,body:{tall:c*T,top:1.43,thick:.34,wide:.4,stride:.69,swing:0,bob:.03,moves:C},colors:e(k),turned:e(k,{color:`#635078`,amount:.64}),load:async()=>({model:{bones:[{name:`body`,pos:[0,0,0],parent:-1},{name:`head`,pos:[0,.84,.045],parent:0},...[`L`,`R`].flatMap((e,C)=>{let h=C?-.27:.27,v=2+C*3;return[{name:`arm${e}`,pos:[h,.73,.032],parent:0},{name:`fore${e}`,pos:[h*1.22,.59,.065],parent:v},{name:`hand${e}`,pos:[h*1.31,.5,.102],parent:v+1}]})]},part:function(){let e=new g,C=o.map(()=>[0,0,0]),c=new y,d=new _,i=null,l=null,r=null,u=null,k=null,A=null,j=0,M=``;return e.name=`Wolfie hero`,{root:e,async prepare(C){if(i)return;let _=C===`high`;k=S(s,{rim:.64,gloss:.27}),A=p(_,!0),i=new h(f(_,!0),k.material);let g=b(!0,_);u=new h(g,O(`#ad79bc`)),r=new h(g,O(`#26152e`)),l=new h(new v(1,_?42:24).rotateX(-Math.PI/2),new x({transparent:!0,depthWrite:!1,side:2,uniforms:{alpha:{value:1},tint:{value:new m(`#4e2d68`)}},vertexShader:`
      varying vec2 at;
      void main() {
        at = (uv - .5) * 2.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,fragmentShader:`
      varying vec2 at;
      uniform float alpha;
      uniform vec3 tint;
      void main() {
        float r = length(at);
        float blur = 1. - smoothstep(.51, 1.0, r);
        float edge = smoothstep(.752, .82, r) * (1. - smoothstep(.82, .901, r));
        gl_FragColor = vec4(tint * (.72 + .22 * edge), alpha * (.27 * blur + .20 * edge));
        #include <colorspace_fragment>
      }
    `})),l.renderOrder=1,u.renderOrder=2,r.renderOrder=3,i.name=`Wolfie the mouse`,u.name=`Shadow outline`,r.name=`Looming wolf`,l.name=`Shadow patch`;for(let C of[i,l,u,r])C.frustumCulled=!1,C.matrixAutoUpdate=!1,e.add(C);for(let e of[l,u,r])e.matrix.makeScale(.001,.001,.001)},frame(e,h,v,_,m){if(!i||!k||!A)return;if(function(e,C){if(!l||!r||!u||(l.visible=r.visible=u.visible=!!e,!e))return;let h=(e=>Math.max(0,Math.min(1,e)))(e.t/e.dur),v=e.act===`rise`,_=e.act===`fade`?1-h:1,m=v?Math.max(.017,1-(1-h)**2.8):1,g=E*m*(e.act===`fade`?.74+.26*_:1),y=e.r*1.36*(.48+.52*m),[x,,a]=e.pos,c=.98+.02*Math.sin(C*8.4),d=e.r*(.3+.7*m);l.material.uniforms.alpha.value=_*(.52+.48*m),l.matrix.makeScale(d,1,d).setPosition(x,.031,a),l.matrixWorldNeedsUpdate=!0,u.material.uniforms.alpha.value=.66*_*m,u.matrix.makeScale(y*1.055*c,g*1.019,1).setPosition(x,.055,a),u.matrixWorldNeedsUpdate=!0,r.material.uniforms.alpha.value=.87*_*(.42+.58*m),r.matrix.makeScale(y*c,g,1).setPosition(x,.06,a),r.matrixWorldNeedsUpdate=!0}(h[0],m),i.visible=e!==null,!e){M=``;return}w(i.matrix,e,T),i.matrixWorldNeedsUpdate=!0,j+=e.speed*_/T;let g=e.act===`kick`&&e.shot?`project`:e.act;if(e.fresh||M!==g){let h=M===``;t(k.bones,C,n(g,e.t,e.k,j,Math.min(1,e.speed/6),m,0),h?1:.59),A.frame(k.bones,k.bones[a.head],e.masked?`smug`:D[g]??`glad`,e.tick,[function(e,C){if(!i||e.masked||e.unit.id!==C.active)return 0;let h=C.units.find(e=>e.id===C.target);return h?(c.copy(i.matrix).invert(),d.fromArray(h.pos).applyMatrix4(c),d.z>0?Math.max(-.75,Math.min(.75,d.x/d.z)):0):0}(e,v),0],h?1:.61),M=g}e.masked?k.bones[a.mask].copy(k.bones[a.head]):k.bones[a.mask].makeScale(.001,.001,.001)},clear(){i?.geometry.dispose(),k?.material.dispose(),r?.geometry.dispose(),l?.geometry.dispose();for(let e of[l,u,r])e?.material.dispose();e.clear(),i=l=u=r=null,k=A=null,j=0,M=``}}}()})};export{A as hero};