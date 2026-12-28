import{At as $,B as t,Bt as n,Ct as r,It as i,R as a,St as o,Vt as s,Wt as c,Xt as l,Y,Z,dt as f,n as p,zt as m}from"./scene-0nP_afjM.js";import{fr as h,lr as g,ur as _}from"./index-DgI0jZ7J.js";import{n as v}from"./home-DvjrDgl7.js";import{t as y}from"./away-BSTb4rS5.js";import{t as b}from"./shadow-BhOyYVxv.js";import"./shadows-Dgxf-BVC.js";import{n as x}from"./stuff-YJc77FYO.js";import{n as S,t as C}from"./forge-B0-KhgjJ.js";import{r as w}from"./ring-DCcZuJCT.js";var T=10.46,E=.22,D=10.36,O=(e,t=0)=>({c:e,k:t}),k=`#bc945a`,A=`#e3bb72`,j=`#8f3155`,M=`#4d2645`,N=`#493241`;function P(e){let n=new o(new $(1,10.59,e?42:52,e?10:18),new m({name:`moving burgundy stage velvet`,side:2,uniforms:{...t,uOpen:{value:1}},vertexShader:`
      uniform float uOpen,uTime;varying vec3 vP,vNormal;varying vec2 vUv;
      void main(){
        vUv=uv;
        float pleat=uv.x*56.54867;
        vec3 p=position;
        p.z+=sin(pleat)*(.145+.16*uOpen)+sin(uv.y*4.+pleat)*.052;
        p.x+=(1.-uv.y)*sin(uv.y*3.14159)*.058*cos(pleat*.25)*uOpen;
        p.y+=.055*cos(pleat)*(1.-uv.y)*(1.-uv.y);
        vNormal=vec3(-cos(pleat)*.58,.13,1.);
        vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${a}
      varying vec3 vP,vNormal;varying vec2 vUv;
      void main(){
        vec3 v=normalize(cameraPosition-vP),n=normalize(vNormal);
        float rib=.5+.5*sin(vUv.x*56.54867);
        float velvet=.46+.44*pow(1.-abs(dot(n,v)),1.7)+.25*rib;
        float silk=sin(vP.y*101.)*sin(vP.x*164.)*.023*(1.-smoothstep(.007,.04,length(fwidth(vP))));
        vec3 c=mix(vec3(.13,.017,.065),vec3(.39,.061,.131),rib)*velvet+vec3(.076,.029,.046)+silk;
        float hem=smoothstep(.038,.045,vUv.y)-smoothstep(.051,.059,vUv.y);
        c=mix(c,vec3(.49,.245,.077),hem*.89);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return n.name=`theater sliding velvet`,n.frustumCulled=!1,n}function ee(e){let n=new f,r=function(){let e=new o(new $(T*2,10.139999999999999),new m({name:`warm woven theater projection screen`,side:2,uniforms:{...t,uLamps:{value:[new l,new l]}},vertexShader:`
      varying vec3 vP;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
    `,fragmentShader:`
      #define SHADE_FRAGMENT
      ${a}
      uniform vec4 uLamps[2];varying vec3 vP;varying vec2 vUv;
      void main(){
        vec2 p=(vUv-.5)*2.;
        float cloth=(sin(vP.x*119.)+sin(vP.y*117.))*.015*(1.-smoothstep(.019,.084,length(fwidth(vP))));
        float grain=sin(vP.y*17.+1.2*sin(vP.x*.54))*.009;
        float base=.42-.24*length(p*vec2(.69,.82));
        float light=0.;
        for(int i=0;i<2;i++){
          vec4 l=uLamps[i];vec2 q=vec2((vP.x-l.x*.44)*.074,(vP.y-3.81)*.105);
          light+=exp(-dot(q,q))*l.w*.67;
        }
        float trim=smoothstep(.91,.958,max(abs(p.x),abs(p.y)))-smoothstep(.96,.983,max(abs(p.x),abs(p.y)));
        vec3 c=vec3(.76,.508,.294)*(base+light+cloth+grain);
        c=mix(c,vec3(.48,.25,.16),trim*.36);
        if(!gl_FrontFacing)c*=.27;
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
      `}));return e.position.set(0,5.29,h),e.name=`shadow theater screen`,e}(),i=new o(function(e){let t=new C(0,e),n=h+.18;for(let e of[-1,1]){let r=e*10.700000000000001;t.place(S(r,0,n)),t.brick([0,D*.5,0],[.48,10.86,.49],.1,O(N)),t.brick([0,D*.53,.27],[.19,9.84,.14],.07,O(k,2));for(let e of[.1,1.11,9.16,10.1])t.brick([0,e,.23],[.58,.22,.58],.08,O(A,2));t.tube([[0,9.36,.28],[-.18*e,9.879999999999999,.32],[-.65*e,9.92,.27],[-1.24*e,9.959999999999999,.235]],.072,7,O(k,2))}t.place(S(0,0,n)),t.brick([0,.179,.15],[21.880000000000003,.28,.65],.078,O(`#603345`)),t.brick([0,.317,.35],[21.820000000000004,.09,.26],.041,O(k,2)),t.brick([0,10.5,.04],[22.19,.68,1.1],.19,O(M,1)),t.brick([0,10.26,.64],[21.71,.094,.14],.042,O(k,2)),t.brick([0,10.74,.46],[22.03,.128,.29],.055,O(A,2));for(let n=-18;n<=18;n++){let r=n*.568,i=10.04-.74*(1-Math.abs(n/18))**2,a=e?7:12;t.egg([r,i,0],[.607,.628,.58],O(n%2?j:`#7b2b4a`,1),a,6,.73,.75),n%2==0&&t.egg([r,10.76,.611],[.061,.078,.046],O(A,2),8,5)}t.egg([0,11.02,.5],[1.16,.48,.22],O(`#715044`),e?12:20,8),t.egg([0,11.059999999999999,.73],[.7,.31,.092],O(k,2),e?12:20,7);for(let e of[-1,1])t.tube([[e*.2,10.94,.84],[e*.42,11.11,.824],[e*.69,11.059999999999999,.82],[e*.92,10.889999999999999,.81]],.045,7,O(`#dfb775`,2));return t.done()}(e),x({far:!0})),s=[P(e),P(e)];return n.name=`shadow theater stage and gauze`,i.name=`gilded theater proscenium`,n.add(r,i,...s),{root:n,lights:r.material.uniforms.uLamps.value,frame(e,t){let r=1.36+9.120000000000001*(1-e);for(let[t,n]of s.entries())n.position.set((t===0?-1:1)*(T-r*.5),5.35,h+.46),n.scale.x=r,n.material.uniforms.uOpen.value=e;n.position.y=t},dispose(){for(let e of[r,i,...s])e.geometry.dispose(),e.material.dispose();n.clear()}}}function F(e){let t=new n;return t.moveTo(-.24,0),t.lineTo(-.16,.045),t.lineTo(-.153,.24),t.lineTo(-.104,.44),t.lineTo(-.25,.12),t.quadraticCurveTo(-.31,.1,-.265,.26),t.lineTo(-.208,.58),t.lineTo(-.294,.565),t.lineTo(-.41,.66),t.quadraticCurveTo(-.435,.74,-.385,.74),t.lineTo(-.284,.68),t.lineTo(-.12,.761),t.lineTo(-.122,.815),e?(t.quadraticCurveTo(-.16,.92,-.105,.935),t.quadraticCurveTo(-.075,1.027,0,.959),t.quadraticCurveTo(.06,1.025,.119,.931),t.lineTo(.125,.808)):(t.lineTo(-.153,.871),t.lineTo(-.095,.978),t.lineTo(.001,.939),t.lineTo(.122,.979),t.lineTo(.151,.87),t.lineTo(.114,.806)),t.lineTo(.116,.754),t.lineTo(.237,.719),t.lineTo(.31,.848),t.quadraticCurveTo(.375,.893,.371,.81),t.lineTo(.304,.638),t.lineTo(.177,.617),t.lineTo(.148,.46),t.lineTo(.288,.096),t.quadraticCurveTo(.213,.079,.12,.25),t.lineTo(.146,.052),t.lineTo(.246,0),t.lineTo(.067,0),t.lineTo(.006,.167),t.lineTo(-.023,.167),t.lineTo(-.071,0),t.closePath(),t}function I(e){return new m({name:`shadow paper cutout`,uniforms:{...t,uInk:{value:new Z(e)},uAlpha:{value:1},uFly:{value:0}},side:2,transparent:!0,depthWrite:!1,vertexShader:`
      varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
    `,fragmentShader:`
      #define SHADE_FRAGMENT
      ${a}
      uniform vec3 uInk;uniform float uAlpha,uFly;varying vec3 vP;
      void main(){
        float feather=.12;
        float cut=(1.-smoothstep(${T.toFixed(2)}-feather,${T.toFixed(2)},abs(vP.x)));
        cut*=1.-smoothstep(${D.toFixed(2)}+uFly-feather,${D.toFixed(2)}+uFly,vP.y);
        float cloth=sin(vP.x*93.)*cos(vP.y*98.)*.019*(1.-smoothstep(.02,.075,length(fwidth(vP))));
        vec3 c=uInk*(1.+cloth)+vec3(.021,.013,.018);
        gl_FragColor=vec4(shadeGrade(c),uAlpha*cut);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}function L(e){let t=new f,n=new s(F(!1),e?5:10),r=new s(F(!0),e?5:10),i=b(!0,!e),a=b(!1,!e),c=[new o(n,I(`#324a59`)),new o(r,I(`#465571`)),new o(i,I(`#382236`))];t.name=`shadow silhouettes on muslin`;for(let[e,n]of c.entries())n.name=[`hero cape shadow`,`partner cape shadow`,`wolf and mouse shadow`][e],n.frustumCulled=!1,n.renderOrder=e===2?2:3,t.add(n);return{root:t,frame(e,t,n,r,o){let s=t?.x.mask??1;for(let[t,l]of c.entries()){let c=e?.parts[[2,3,4][t]],Y=e?.x[[`size0`,`size1`,`sizeW`][t]]??0;if(l.visible=c?.act===`cast`&&Y>.03&&o<10.36,!l.visible||!c)continue;t===2&&(l.geometry=s>.4?i:a);let Z=t<2?n.units.find(n=>n.id===e?.x[t===0?`hero`:`mate`]):null,f=Math.sin(c.heading),p=t===2?.04*f+.035*Math.sin(r*2.1):.078*f+.018*Math.sin(r*(Z?.act===`move`?8:2.4)+t),m=Y*(t===2?1.06:.94+.085*Math.abs(f));l.position.set(c.pos[0],E+.027+o,c.pos[2]+.052+t*.01),l.scale.set(m*(f<-.15?-1:1),Y,1),l.rotation.z=p,l.material.uniforms.uAlpha.value=t===2?.84:.77,l.material.uniforms.uFly.value=o}},dispose(){for(let e of[n,r,i,a])e.dispose();for(let e of c)e.material.dispose();t.clear()}}}var R=2*Math.PI,z=`#302636`,B=`#ba8851`,V=`#d0aa68`,H=`#6f3059`,U=`#5f253c`,W=(e,t)=>Array.from({length:e},(n,r)=>t(r*R/e));function G(e,t,n,r,i){e.place(S(t,0,n,r));let a=i?15:25;e.lathe([[.04,.03],[1.3,.04],[1.37,.1],[1.37,.26],[1.26,.31],[1.07,.34],[1.07,1],[1.25,1.04],[1.36,1.11],[1.36,1.33],[1.29,1.41],[.11,1.42]],a,e=>O(e===5?`#56435c`:`#79616e`,e===5?13:2));for(let t=0;t<5;t++){let n=t*R/5;e.egg([Math.sin(n)*.81,1.417,Math.cos(n)*.81],[.24,.04,.24],O(z),i?8:14,6,.7)}e.egg([0,1.45,0],[.26,.091,.26],O(B,2),i?8:14,6);for(let t=0;t<3;t++)e.tube(W(a,e=>[Math.sin(e)*1.073,.46+t*.145,Math.cos(e)*1.073]),.018,5,O(`#a27a69`,2),!0)}function K(e,t,n,r,i,a=!1){e.place(S(t,0,n,r));let o=a?3.12:3.67,s=a?3.1:4.44,c=a?1.61:.71;e.brick([0,s*.5,0],[o,s,c],.17,O(a?H:U,1));for(let t of[-1,1])e.brick([t*o*.5,s*.49,c*.05],[.19,s+.13,c+.23],.061,O(z)),e.brick([t*o*.51,s*.52,c*.57],[.072,s-.18,.18],.035,O(B,2));e.brick([0,s,c*.11],[o+.29,.25,c+.41],.064,O(z));let l=i?24:40,Y=[];for(let e=0;e<6;e++){let t=e/5;Y.push(Array.from({length:l},(e,n)=>{let r=n/(l-1),i=c*.54+.19*Math.cos(r*R*7+.21*t)+.027*Math.sin(r*R*3+t*4);return[(r-.5)*o*.956,t*s,i]}))}e.net(Y,(e,t)=>O(t%4==1?`#8d3556`:t%4==2?`#692946`:H,1)),e.tube([[-o*.46,.61,c*.79],[-o*.2,.69,c*.72],[0,.74,c*.76],[o*.3,.82,c*.7],[o*.44,.87,c*.8]],.034,6,O(V,2))}function q(e,t,n,r){e.place(S(t,0,n)),e.lathe([[.02,.02],[.36,.025],[.38,.11],[.21,.15],[.22,.25],[.14,.39],[.01,.44]],r?9:14,e=>O(e===4?`#f3a162`:B,e===4?4:2)),e.egg([0,.36,.04],[.129,.113,.097],O(`#ffd58a`,4),8,5)}function J(e,t){let n=new C(.28,t);for(let[r,i]of e.solids.entries())i.look===`reel`&&G(n,i.pos[0],i.pos[2],r*.66,t),(i.look===`wing`||i.look===`drape`)&&K(n,i.pos[0],i.pos[2],-i.turn,t,i.look===`drape`);for(let e of[-1,1]){K(n,e*15.9,-18.66,-.22*e,t),K(n,e*20.88,-13.4,-.56*e,t,!0),K(n,e*23.4,-3.48,-1.19*e,t);for(let r=0;r<4;r++)q(n,e*(2.4+r*2.13),-10.97,t);for(let r=0;r<3;r++)q(n,e*(9.3+r*1.2),-8.6+r*4.8,t)}n.place();let r=_[0][2],i=_[0][0];n.brick([i,.035,r],[12.32,.072,.64],.034,O(`#543642`));for(let e of[-1,1])n.tube([[i-6.11,.084,r+e*.245],[i+6.11,.084,r+e*.245]],.031,6,O(V,2));for(let e=0;e<17;e++)n.brick([i+(e-8)*.731,.061,r],[.092,.053,.51],.019,O(`#8b6263`,2));for(let e of[-1,1])n.brick([i+6.08*e,.13,r],[.29,.28,.91],.054,O(z));let a=new o(n.done(),x({far:!0,double:!0}));return a.name=`shadow theater wings, footlights and projection rail`,w(a),{mesh:a,dispose(){a.geometry.dispose(),a.material.dispose()}}}var u=[`#ffcf83`,`#a1d4ce`],X=Math.PI*2,d=e=>Math.max(0,Math.min(1,e)),Q=(e,t)=>Array.from({length:e},(n,r)=>[Math.sin(r*X/e)*t,.093,Math.cos(r*X/e)*t]);function te(e){let t=new f,n=function(e){let t=new C(0,e),n=e?12:23;t.lathe([[.04,.006],[.59,.016],[.69,.054],[.71,.12],[.59,.19],[.37,.22],[.15,.25],[.12,.7]],n,e=>O(e%2?B:z,2));for(let n of[-1,1])t.brick([n*.41,.2,.22],[.27,.24,.52],.069,O(z)),t.tube([[n*.28,.34,.17],[n*.42,.61,.14],[n*.45,1.22,-.095]],.078,e?5:8,O(V,2)),t.egg([n*.49,1.23,-.1],[.1,.109,.11],O(B,2),8,5);t.place(S(0,1.22,.52,0,1,Math.PI*.5)),t.lathe([[.37,-.58],[.42,-.54],[.51,-.43],[.49,-.32],[.45,.02],[.36,.26],[.26,.42],[.03,.5]],n,e=>O(e===0||e===2?V:e<4?B:`#785747`,2)),t.place();for(let e of[-1,1]){t.brick([e*.246,1.22,.866],[.15,.32,.079],.038,O(z));for(let n=0;n<5;n++)t.brick([e*.246,1.14+n*.041,.924],[.099,.016,.08],.008,O(V,2))}return t.tube([[-.18,1.55,.17],[-.16,1.75,.22],[.16,1.75,.22],[.19,1.54,.17]],.041,7,O(B,2)),t.done()}(e),a=x({far:!0,double:!0}),s=u.map((t,s)=>function(e,t,n,a){let s=new f,l=new o(n,a),Y=function(){let e=new $(1,1),t=new m({name:`stage lamp warm beam`,transparent:!0,side:2,blending:2,depthWrite:!1,uniforms:{uLength:{value:12},uColor:{value:new Z(`#ffc777`)},uPower:{value:.18}},vertexShader:`
      uniform float uLength; varying vec2 vUv;
      void main(){
        vUv=uv;float k=uv.y;
        vec3 p=vec3(position.x*(.45+k*6.6),k*1.85,k*(-uLength));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      uniform vec3 uColor;uniform float uPower;varying vec2 vUv;
      void main(){
        float edge=1.-smoothstep(.10,.50,abs(vUv.x-.5));
        float tail=smoothstep(0.,.14,vUv.y)*(1.-smoothstep(.78,1.,vUv.y));
        gl_FragColor=vec4(uColor,edge*edge*tail*uPower);
        #include <colorspace_fragment>
      }`}),n=new o(e,t);return n.frustumCulled=!1,n.renderOrder=1,n.name=`soft illuminated dust in a lamp beam`,n}(),p=new o(new c(1,e?12:20,e?8:12),new r({color:u[t],toneMapped:!1}));p.position.set(0,1.22,.049),p.scale.set(.339,.337,.137),Y.position.set(0,1.22,-.077);let _=new o(new i(.817,1,e?32:54).rotateX(-Math.PI/2),new r({color:u[t],transparent:!0,opacity:.77,side:2,depthWrite:!1})),v=new o(new i(1.17,1.27,48).rotateX(-Math.PI/2),new r({color:u[t],transparent:!0,opacity:.87,side:2,depthWrite:!1})),y=new o(new $(.48,1.46).rotateX(-Math.PI/2),new m({name:`lamp approach arrow`,side:2,transparent:!0,depthWrite:!1,uniforms:{uTint:{value:new Z(u[t])},uAlpha:{value:.55}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      uniform vec3 uTint;uniform float uAlpha;varying vec2 vUv;
      void main(){
        vec2 p=(vUv-.5)*2.;float f=abs(p.x);
        float tail=smoothstep(.19,.23,.38-f)*smoothstep(-1.,-.85,p.y)*(1.-smoothstep(-.32,-.25,p.y));
        float tipWidth=(1.-p.y)*.56;
        float point=(1.-smoothstep(tipWidth-.045,tipWidth+.045,f))*smoothstep(-.36,-.26,p.y);
        gl_FragColor=vec4(uTint,max(tail,point)*uAlpha);
        #include <colorspace_fragment>
      }`}));return s.add(l,p,Y,_,v,y),s.name=`theater lamp ${t+1}`,{group:s,frame(e,n,r,i,a){s.visible=!0,s.position.set(e[0],e[1]-1.22,e[2]);let o=.5+.5*Math.sin(a*4.2+t*.73);Y.material.uniforms.uLength.value=e[2]-h-.2,Y.material.uniforms.uColor.value.set(u[t]),Y.material.uniforms.uPower.value=(.025+.075*r)*(i?1:.82),p.material.color.set(u[t]).multiplyScalar(.86+r*.41),_.position.set(0,.026,-g),_.material.opacity=(i?.65:.39)+(r*.16+.07*o),_.scale.setScalar(1.28+.044*o),v.position.set(0,.03,-g),v.rotation.y=Math.PI/2,v.geometry.setDrawRange(0,Math.min(48,Math.ceil(n*48))*6),v.visible=n>.005,y.position.set(0,.024,-g+1.76),y.material.uniforms.uAlpha.value=(i?.51:.27)+o*.12},dispose(){for(let e of[p,Y,_,v,y])e.geometry.dispose(),e.material.dispose()}}}(e,s,n,a)),l=function(e){let t=new C(.3,e),n=new C(0,e);t.lathe([[.04,.019],[.82,.023],[1.32,.04],[1.43,.104],[1.41,.155],[1.23,.184],[1.07,.138],[.12,.133]],e?16:29,e=>O(e===3?`#b39b61`:e===2?`#71586f`:`#5b3e54`,e===3?2:0));let r=e?16:32;t.tube(Q(r,1.19),.049,6,O(`#dcaa68`,2),!0);for(let e=0;e<10;e++){let n=e*X/10;t.egg([Math.cos(n)*1.24,.159,Math.sin(n)*1.24],[.072,.041,.069],O(`#dcc485`,2),8,5)}for(let e=0;e<10;e++){let t=e*X/10,r=Math.sin(t),i=Math.cos(t);n.tube([[r*1.22,.28,i*1.22],[r*1.15,1.3,i*1.15],[r*.74,2.1,i*.74],[r*.17,2.45,i*.17]],.039,6,O(`#b88555`,2))}n.tube(Q(r,1.21).map(([e,,t])=>[e,.29,t]),.065,7,O(`#d0a767`,2),!0),n.tube(Q(r,.18).map(([e,,t])=>[e,2.42,t]),.08,7,O(`#cba163`,2),!0);let i=x({far:!0}),a=new f,s=new o(t.done(),i),c=new o(n.done(),i);a.name=`wolfie's brass mouse trap`,c.name=`trip cage`,a.add(s,c);let l=.14;return{root:a,frame(e,t,n){let r=t?.parts[5];if(a.visible=!!r&&r.act!==`hidden`&&!n,!r||!a.visible)return;a.position.set(...r.pos);let i=r.act===`shut`;l+=(Number(i)-l)*(1-Math.exp(-18*e)),c.visible=l>.022,c.scale.y=Math.max(.021,l),c.position.y=.02},dispose(){s.geometry.dispose(),c.geometry.dispose(),i.dispose()}}}(e);return t.name=`two sliding stage lamps and trap`,t.add(...s.map(e=>e.group),l.root),{root:t,frame(e,t,n,r){let i=t?.x.curtain??1;for(let[e,r]of s.entries()){let a=t?.parts[e],o=t?.x.lamp===e;if(r.group.visible=a?.act===`lit`,!a||!r.group.visible)continue;let s=.39+.61*i,c=o?t?.x.size0:t?.x.size1;r.frame(a.pos,o||t?.x.other===e?d(t?.x.fill??0):0,s*(.8+d((c??0)/6.45)*.2),o,n)}l.frame(e,t,r)},dispose(){n.dispose(),a.dispose(),l.dispose();for(let e of s)e.dispose();t.clear()}}}var ne=`
varying vec3 vP;varying vec2 vUv;
void main(){
  vUv=uv;
  vec4 p=modelMatrix*vec4(position,1.);
  vP=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;function re(){let e={value:[new l,new l]},n=new o(new Y(92,74).rotateX(-Math.PI/2),new m({name:`shadow theater lacquered boards`,uniforms:{...t,uLamps:e},vertexShader:ne,fragmentShader:`
      #define SHADE_FRAGMENT
      ${a}
      uniform vec4 uLamps[2];
      varying vec3 vP;varying vec2 vUv;
      float hash(vec2 p){p=fract(p*.1031); p+=dot(p,p.yx+33.33); return fract(p.x*p.y);}
      float bar(float x,float w){return 1.-smoothstep(w,w+max(.008,fwidth(x)),abs(x));}
      void main(){
        vec2 p=vP.xz;
        float row=floor(p.x/.63), column=floor((p.y+2.1*mod(row,2.))/4.85);
        float edge=bar(fract(p.x/.63)-.5,.49)+bar(fract((p.y+2.1*mod(row,2.))/4.85)-.5,.494);
        float grain=sin(p.x*87.+sin(p.y*.74+row)*3.1)+.52*cos(p.y*.42+p.x*39.);
        float speck=hash(floor(p*33.));
        float fade=1.-smoothstep(17.5,35.,length(p));
        vec3 base=mix(vec3(.103,.041,.054),vec3(.181,.066,.088),hash(vec2(row,column))*.83);
        base*=.51+.22*edge;
        base+=vec3(.019,.010,.019)*(grain*.22+speck*.4);
        float oval=length((p-vec2(0.,-3.))*vec2(.62,1.));
        float inlay=bar(oval-9.14,.028)+bar(oval-9.46,.016);
        base=mix(base,vec3(.34,.156,.083),min(1.,inlay*.52)*fade);
        base*=.64+.71*shadeLight(vP,vec3(0.,1.,0.));
        for(int i=0;i<2;i++){
          vec4 l=uLamps[i];
          float through=smoothstep(-12.,-9.,p.y)*(1.-smoothstep(l.z-.1,l.z+1.1,p.y));
          float k=clamp((l.z-p.y)/21.,0.,1.);
          float width=.34+k*2.57;
          float glow=exp(-pow(abs(p.x-l.x)/width,2.5));
          base+=vec3(.28,.116,.038)*glow*through*l.w*(1.08-.54*k);
        }
        gl_FragColor=vec4(shadeFinish(base*mix(.37,1.,fade),vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
      `}));n.name=`theater plum floorboards`;let r=new o(new c(114,24,16),new m({name:`dark indigo theater loft`,uniforms:t,side:1,depthWrite:!1,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${a}
      varying vec3 vP;
      void main(){
        vec3 d=normalize(vP);float y=smoothstep(-.15,.67,d.y);
        float h=pow(max(0.,dot(d,normalize(vec3(-.4,.19,-1.)))),4.);
        vec3 c=mix(vec3(.045,.025,.048)+.32*h*vec3(.25,.073,.13),vec3(.018,.016,.041),y);
        gl_FragColor=vec4(shadeGrade(c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
      `}));return r.name=`shadow theater loft`,r.frustumCulled=!1,r.renderOrder=-1,{floor:n,sky:r,lamps:e.value,dispose(){for(let e of[n,r])e.geometry.dispose(),e.material.dispose()}}}var e=async({tier:e,spec:n,rest:r})=>{let i=new f,a=[],o=e=>(a.push(e),e),s=()=>{for(let e=0;e<4;e++)t.uSpot.value[e].set(0,-99,0,0);for(let e of a)e.dispose()},c=e===`low`,l=p(e);l.catch(()=>{}),i.name=`shadow theater`;try{let e=o(re()),a=o(ee(c));await r(.27);let Y=o(J(n,c));await r(.56);let Z=o(L(c)),f=o(te(c));await r(.79);let p=await l,m=o(v(p,n,.47)),{pos:h,turn:_,w:b,d:x,h:S}=n.jail,C=y([{id:`jail`,look:`jail`,pos:h,turn:_,h:S,shape:{kind:`box`,w:b,d:x}}],()=>.9),w=0;return i.add(e.sky,e.floor,Y.mesh,a.root,f.root,Z.root,m.root),{root:i,bytes:p.bytes,glow:.18,jailOpens:!0,light(){t.uKey.value.set(-.42,.7,.58).normalize(),t.uKeyColor.value.setRGB(1.15,.78,.56),t.uFillUp.value.setRGB(.46,.43,.56),t.uFillDown.value.setRGB(.23,.16,.28),t.uFront.value.setRGB(.41,.32,.39),t.uRimColor.value.setRGB(1.48,.82,.57),t.uHazeColor.value.setRGB(.073,.042,.077),t.uHazeKey.value.setRGB(.21,.094,.108),t.uHaze.value.set(.009,24,.37),t.uSkyLow.value.set(`#9b6181`),t.uSkyHigh.value.set(`#302941`),t.uShadeTint.value.setRGB(.94,.91,1.1),t.uLightTint.value.setRGB(1.02,.99,.94),t.uGrade.value.set(1.14,1.03,.31,1),t.uShadeInk.value.set(.057,.036,.067,0),t.uSpot.value[2].set(-5.9,2.8,-8.4,.43),t.uSpot.value[3].set(6.2,2.8,-8.4,.36),t.uSpotLook.value[2].set(1.65,.77,.42,7.9),t.uSpotLook.value[3].set(1.24,.68,.7,7.9)},frame(n,r,i,o,s,c){let l=r.boss?.id===`wolfie`?r.boss:null,Y=l?.parts?{parts:l.parts,x:l.x}:r.idea??void 0,p=l?.act===`carried`||l?.act===`flying`||l?.act===`jailed`||r.phase===`won`;w+=(Number(p)*14.8-w)*(1-Math.exp(-4.9*n));let h=Y?.x.curtain??1;a.frame(h,w),Z.frame(Y,l,r,s,w),f.frame(n,Y,s,p);for(let n=0;n<2;n++){let r=Y?.parts[n],i=r?.act===`lit`&&!p,[o,s,c]=r?.pos??[0,1.22,8.15],l=i?.63:0;a.lights[n].set(o,s,c,l),e.lamps[n].set(o,s,c,l),t.uSpot.value[n].set(o,s+.24,c-g,l*.86),t.uSpotLook.value[n].set(n===0?1.58:.76,n===0?.97:1.18,n===0?.44:1.31,5.9)}C.frame(n,c),m.hideJail(C.gone[0]),m.frame(n,r,i,s)},setTier(){},dispose:s}}catch(e){throw await l.catch(()=>{}),s(),e}};export{e as createWorld};