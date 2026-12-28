import{At as e,B as t,Ct as n,It as r,R as i,St as a,Wt as o,Y as s,Z as c,dt as l,gt as u,n as d,xt as f,zt as p}from"./scene-0nP_afjM.js";import{n as m}from"./home-DvjrDgl7.js";import{t as h}from"./away-BSTb4rS5.js";import{r as g}from"./ring-DCcZuJCT.js";import{n as _,t as v}from"./forge-B0-KhgjJ.js";function y(e=!1){return new p({name:e?`airport sunset clouds`:`airport clay and enamel`,uniforms:t,vertexColors:!0,side:2,defines:e?{DRIFT:1}:{},vertexShader:`
      uniform float uTime; attribute vec4 aStuff;
      varying vec3 vP,vN,vColor; varying vec2 vKind;
      void main(){
        vec3 p=position;
        #ifdef DRIFT
        p.x+=sin(p.z*.055 + uTime*.21)*.42;
        p.y+=cos(p.z*.063 + uTime*.16)*.20;
        #endif
        vec3 n=normal;
        #ifdef USE_INSTANCING
        p=(instanceMatrix*vec4(p,1.)).xyz;
        n=mat3(instanceMatrix)*n;
        #endif
        vec4 w=modelMatrix*vec4(p,1.);
        vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vColor=color;vKind=aStuff.xy;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP,vN,vColor;varying vec2 vKind;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){
        #ifndef DRIFT
        shadeSee(vP);
        #endif
        vec3 n=normalize(vN),w=normalize(cameraPosition-vP);if(dot(n,w)<0.)n=-n;
        float edge=pow(1.-max(0.,dot(n,w)),2.2);
        float cloth=1.-smoothstep(.014,.09,length(fwidth(vP)));
        float grain=(hash(floor(vP*121.))-.5)*cloth*.14;
        vec3 col=vColor*(shadeLight(vP,n)+edge*.21+grain)*vKind.y;
        if(vKind.x>2.5)col+=vColor*.73;
        #ifdef DRIFT
        float lit=smoothstep(.02,.72,n.y+dot(n,uKey)*.22);
        col=mix(vColor*vec3(.57,.53,.91),vColor*vec3(1.23,1.04,.85),lit)+vec3(.39,.15,.027)*edge*.17;
        #endif
        gl_FragColor=vec4(shadeFinish(col,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}function b(){let e=new a(new s(22.76,96).rotateX(-Math.PI/2),new p({name:`airport blue concrete runway`,uniforms:t,vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP;
      float strip(float v,float width){return 1.-smoothstep(width,width+max(.007,fwidth(v)),abs(v));}
      float grain(vec2 p){return fract(sin(dot(p,vec2(167.7,94.67)))*67832.122);}
      void main(){
        vec2 p=vP.xz;
        float r=length(p);
        float lengthwise=(1.-smoothstep(11.78,11.92,p.y))*smoothstep(-13.17,-13.03,p.y);
        float runway=strip(p.x,3.08)*lengthwise;
        float side=strip(abs(p.x)-3.05,.042)*lengthwise;
        float verge=strip(abs(p.x)-3.52,.023)*lengthwise;
        float row=strip(p.x,.058)*smoothstep(.2,.25,abs(fract((p.y+1.6)*.227)-.5))*lengthwise;
        float threshold=(strip(p.y+10.92,1.09)+strip(p.y-10.5,.95))*(strip(abs(p.x)-.93,.16)+strip(abs(p.x)-1.43,.16)+strip(abs(p.x)-1.94,.16)+strip(abs(p.x)-2.46,.16));
        float apron=max(strip(abs(p.x)-9.62,.043)*(1.-smoothstep(15.8,16.1,abs(p.y+3.))),strip(abs(p.x)-8.96,.037)*strip(p.y+11.05,1.38));
        vec2 t=fract((p+.04)/3.45);float seams=1.-smoothstep(.003,.014,min(min(t.x,1.-t.x),min(t.y,1.-t.y)));
        float rim=strip(r-21.68,.077), join=strip(r-22.49,.19);
        float reflection=exp(-pow((p.x-p.y*.36+4.5)*.085,2.))*(1.-smoothstep(-14.,17.5,p.y));
        vec3 col=mix(vec3(.195,.205,.31),vec3(.077,.102,.166),runway);
        col-=seams*vec3(.039,.037,.052)*mix(1.,.65,runway);
        col=mix(col,vec3(.89,.66,.40),clamp(side*.85+verge*.43+rim*.78+apron*.47,0.,1.));
        col=mix(col,vec3(.80,.82,.77),clamp(row*.37+threshold*lengthwise*.81,0.,1.));
        col=mix(col,vec3(.45,.36,.47),join*.84);
        col+=vec3(.18,.073,.014)*reflection+ (grain(floor(p*139.))-.5)*(1.-smoothstep(.014,.11,length(fwidth(p))))*.038;
        vec3 c=col*(.43+.57*shadeLight(vP,vec3(0.,1.,0.)));
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));e.name=`airport landing strip`;let n=new a(new o(113,40,24),new p({name:`airport coral sunset`,side:1,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec3 vP;
      void main(){
        vec3 p=normalize(vP),sun=normalize(vec3(-.49,.18,-.85));
        float around=max(0.,dot(p,sun)), upward=smoothstep(-.03,.78,p.y);
        vec3 horizon=mix(vec3(.68,.23,.29),vec3(1.24,.43,.16),pow(around,4.));
        vec3 col=mix(horizon,vec3(.145,.15,.44),upward);
        col=mix(vec3(.47,.30,.53),col,smoothstep(-.62,-.1,p.y));
        float disk=smoothstep(.9968,.9980,around);
        col+=vec3(1.72,.80,.41)*disk+vec3(.58,.24,.10)*pow(around,31.);
        float sunsetBand=exp(-pow((p.y-.06)*22.,2.))*.18*pow(around,3.);
        col+=vec3(.65,.23,.068)*sunsetBand;
        float high=sin(p.x*13.+p.z*27.+sin(p.y*35.)*1.2)*.43+sin(p.z*12.+p.y*44.)*.4;
        col=mix(col,vec3(.79,.43,.43),smoothstep(.60,.87,high)*exp(-pow((p.y-.37)*4.2,2.))*.37);
        gl_FragColor=vec4(shadeGrade(col),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return n.name=`sunset above the clouds`,n.renderOrder=-1,n.frustumCulled=!1,{deck:e,sky:n,dispose(){for(let t of[e,n])t.geometry.dispose(),t.material.dispose()}}}var x=Math.PI*2,S=`#f6d3a5`,C=`#bb7c8a`,w=`#535476`,T=`#6c9ebc`,E=`#eaba7b`,D=(e,t=0)=>({c:e,k:t}),O=(e,t)=>Array.from({length:e},(n,r)=>t(r*x/e)),k=[`#edbbcc`,`#dbafcf`,`#edc2c3`,`#c7a4d0`,`#e9c4d8`,`#f2c7bc`];function A(e,t,n,r,i,a,o,s){e.place(_(t,n,r,a,i));let c=k[o%k.length],l=s?9:16,u=s?6:10;e.egg([0,.38,0],[3.1,1.17,1.44],D(c),l,u,.74,.79);let d=[[-1.8,.9,-.21],[-.67,1.54,.08],[.62,1.79,-.07],[1.75,1.16,.12],[.3,.77,.96]];for(let t=0;t<(s?4:d.length);t++){let[n,r,i]=d[t],a=.84+(o+t)%3*.21;e.egg([n,r,i],[a*1.49,a,a*1.08],D(k[(o+t%2)%k.length]),l,u,.88,.86)}}function j(e,t){let n=new v(.63,t),r=new v(0,t);(function(e,t){let n=t?66:102;e.place().lathe([[18,-2.68],[21.45,-2.55],[22.63,-1.8],[22.87,-1.17],[22.88,-.42],[22.7,-.08],[22.58,-.021]],n,e=>D([`#454764`,`#555477`,`#6a6381`,`#9d7e88`,`#bda185`,`#e4b78c`][e])),e.tube(O(n,e=>[Math.sin(e)*22.82,-.57,Math.cos(e)*22.82]),.071,6,D(E),!0);for(let t=0;t<28;t++){let n=t*x/28,r=Math.sin(n)*22.27,i=Math.cos(n)*22.27;e.place(_(r,.1,i,n)),e.brick([0,.035,0],[.63,.12,.36],.054,D(w)),e.egg([0,.14,0],[.166,.09,.104],D(t%3?`#f2cf98`:`#a7dbe5`,3),7,5)}})(n,t),e.solids.forEach((e,i)=>{if(e.look===`cloudbank`){let[n,,a]=e.pos;A(r,n,.81,a,.98,-e.turn,i+2,t)}e.look===`terminal`&&function(e,t,n,r){let[i,,a]=t.pos,o=_(i,0,a,-t.turn),s=n%2?`#92adb9`:`#aba4be`;e.place(o).brick([0,1.5,0],[3.05,2.66,2.04],.19,D(s)),e.brick([0,2.92,.1],[3.38,.39,2.55],.12,D(S)),e.brick([0,1.89,1.04],[2.59,1.14,.09],.09,D(w));for(let t of[-1,1])e.brick([t*.615,1.99,1.098],[1.13,.86,.042],.07,D(n%2?`#ffd49c`:`#f6ae99`,3));e.brick([0,1.26,1.1],[2.71,.21,.31],.055,D(s));for(let t=0;t<6;t++)e.brick([(t-2.5)*.48,2.71,1.245],[.43,.19,.24],.069,D(t%2?C:S));let c=r?8:13;e.egg([0,3.19,-.37],[.24,.2,.26],D(`#ffe1ad`,3),c,6),e.tube([[.79,3.04,-.71],[.79,3.87,-.71],[.87,4.08,-.67]],.045,6,D(w))}(n,e,i,t),e.look===`stack`&&function(e,t,n,r,i,a){let o=[`#bb7488`,`#8baaab`,`#b49bb9`,`#daaa68`],s=_(t,0,n,r);for(let t=0;t<3;t++){let n=.28+t*.5,r=(t-1)*.19,c=1-t*.13,l=o[(i+t)%o.length];e.place(s.clone().multiply(_(0,n,0,r,c))),e.brick([0,0,0],[2.02,.54,1.21],.145,D(l)),e.tube([[-.9,-.013,.55],[-.67,-.028,.632],[.67,-.028,.632],[.9,-.013,.55]],.044,6,D(S)),e.tube([[-.24,.06,.595],[-.22,.18,.685],[.22,.18,.685],[.24,.06,.595]],.052,a?5:8,D(w));for(let t of[-1,1])e.brick([t*.69,.033,.62],[.16,.13,.038],.022,D(E,3))}}(n,e.pos[0],e.pos[2],i*.79,i,t)}),function(e,t,n,r){e.place(_(t,0,n,.1)),e.brick([0,2.62,0],[1.41,5.24,1.53],.22,D(`#b0a4ba`)),e.brick([0,.23,0],[2.35,.46,2.3],.12,D(`#867d99`)),e.brick([0,5.78,0],[4.28,1.98,3.47],.22,D(T)),e.brick([0,5.97,1.75],[4.11,1.29,.11],.104,D(w));for(let t=0;t<4;t++)e.brick([t-1.5,6.01,1.814],[.87,1.02,.058],.046,D(t%2?`#ffc993`:`#ffd1ad`,3));e.brick([0,6.87,0],[4.56,.39,3.85],.12,D(S)),e.brick([0,4.72,0],[4.29,.3,3.62],.075,D(C));for(let t of[-1.46,1.46])e.tube([[t,6.95,.29],[t,7.69,.29],[t+.14,7.99,.29]],.052,6,D(w));e.egg([0,7.19,0],[.37,.29,.38],D(`#ffca94`,3),r?10:16,7)}(n,11,-22.39,t),n.place(_(-10.08,0,-23.5,-.09)).brick([0,1.5,0],[5.6,2.98,2.42],.28,D(`#ad99ae`)),n.brick([0,3.09,0],[5.9,.38,2.7],.12,D(S));for(let e=0;e<4;e++)n.brick([(e-1.5)*1.16,1.77,1.231],[.84,1.22,.095],.07,D(e%2?`#f3ae90`:`#f7c993`,3));for(let e=0;e<(t?15:23);e++){let n=(e+.34)*x/(t?15:23),i=28+e%4*3.25;A(r,Math.sin(n)*i,-3.05+e%3*.35,Math.cos(n)*i,1.9+e%3*.18,n,e,t)}for(let e=0;e<(t?11:19);e++){let n=(e+.15)*x/(t?11:19),i=42+e%4*6.3;A(r,Math.sin(n)*i,-3.8+e%4*.66,Math.cos(n)*i,2.25+e%4*.26,n+.3,e+2,t)}let i=new a(n.done(),y()),o=new a(r.done(),y(!0));return i.name=`airport terminals and luggage`,o.name=`pillows of sunset cloud`,g(i),g(o),{props:i,clouds:o,dispose(){i.geometry.dispose(),i.material.dispose(),o.geometry.dispose(),o.material.dispose()}}}var M=new c(`#7287b9`),N=new c(`#ffca79`),P=new c(`#a4f6ec`),F=new c(`#dba1e8`),I=new c(`#80587f`),L=e=>Math.max(0,Math.min(1,e));function R(e,t){let n=new v(.2,e),r=e?12:22,i=t?`#976788`:`#7389a3`,a=t?`#deb0c7`:`#c3d9d9`,o=t?`#c793ab`:`#efce90`;n.lathe([[.03,.03],[.605,.036],[.69,.105],[.65,.181],[.5,.246],[.35,.292],[.26,.28]],r,e=>D(e>3?i:a)),n.tube(O(r,e=>[Math.sin(e)*.608,.147,Math.cos(e)*.608]),.037,5,D(o),!0);for(let t of[-1,1])n.egg([t*.44,.24,0],[.094,.049,.094],D(o,3),e?6:10,5);if(t)for(let e of[-1,1])n.tube([[e*.47,.166,-.37],[e*.348,.265,-.28],[e*.32,.305,-.18]],.027,5,D(`#f1afe8`));return n.done()}function z(s){let d=new l,m=new u(R(s,!1),y(),4),h=new u(R(s,!0),y(),3),g=new u(new o(1,s?12:20,s?8:12),new n({toneMapped:!1}),7),_=new u(new r(.62,1,s?17:32).rotateX(-Math.PI/2),new n({toneMapped:!1,transparent:!0,blending:2,depthWrite:!1,opacity:.76,side:2}),25),b=new u(new o(1,s?6:9,s?4:7),new n({transparent:!0,depthWrite:!1,opacity:.32,color:`#ffe3c4`}),14),x=new f,S=new f,C=new c,w=function(){let n=new e(1.81,12.56).rotateX(-Math.PI/2),r=new p({name:`painted false runway`,uniforms:t,vertexShader:`varying vec2 vUv; varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
      #define SHADE_FRAGMENT
      ${i}
      varying vec2 vUv;varying vec3 vP;
      void main(){
        vec2 p=vUv;float side=smoothstep(.43,.455,abs(p.x-.5));
        float dash=step(.45,fract(p.y*11.));
        float stripe=step(.73,fract(p.y*12.+p.x*.32));
        vec3 c=mix(vec3(.17,.104,.25),vec3(.27,.143,.31),stripe*.52);
        c=mix(c,vec3(.48,.27,.49),side*dash*.79);
        gl_FragColor=vec4(shadeFinish(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),o=new a(n,r);return o.name=`airport fake runway strip`,o.position.set(4.7,.008,1),o}(),T=function(e){let t=new l,n=new l,r=y(),i=new v(0,e),o=new v(0,e),s=`#8568a4`,c=`#5b4777`,u=`#c99291`;i.egg([0,.16,.11],[.57,.16,.36],D(c),12,8,.68),i.egg([0,.63,0],[.52,.55,.3],D(s),e?13:20,9,.88),i.egg([0,1.18,0],[.54,.49,.42],D(c),e?13:20,e?9:13),i.egg([0,1.16,.32],[.38,.25,.14],D(u),e?12:18,8),i.egg([0,1.28,.41],[.349,.15,.088],D(`#704867`),e?12:18,7);for(let e of[-1,1])i.egg([e*.135,1.31,.488],[.088,.08,.041],D(`#ffe5c4`),9,6),i.egg([e*.135,1.3,.525],[.038,.046,.02],D(`#392d4c`),7,5),i.egg([e*.26,.14,.36],[.25,.15,.22],D(s),9,7,.65);i.tube([[-.41,.84,.04],[-.61,.71,.08],[-.71,.49,.15]],.13,e?6:9,D(s)),i.egg([-.71,.48,.17],[.13,.13,.13],D(u),9,7),i.tube([[-.25,1.63,0],[0,1.69,0],[.25,1.63,0]],.061,7,D(s)),o.tube([[0,0,0],[.24,.11,.03],[.48,.24,.14]],.13,9,D(s)),o.egg([.49,.25,.14],[.14,.14,.14],D(u),8,7),o.tube([[.49,.19,.175],[.53,.45,.23],[.6,.83,.27]],.065,8,D(`#ffa9d7`,3)),o.egg([.6,.84,.27],[.081,.095,.071],D(`#ffe4e8`,3),7,5);let d=new a(i.done(),r),f=new a(o.done(),r);return d.name=`airport false signal crook`,f.name=`airport false signal wand`,n.position.set(.41,.77,0),n.add(f),t.add(d,n),{puppet:t,arm:n,dispose(){d.geometry.dispose(),f.geometry.dispose(),r.dispose()}}}(s);m.name=`airport real lamp fixtures`,h.name=`airport false lamp fixtures`,g.name=`airport colored glass lamp lights`,_.name=`airport light pools and strips`,b.name=`airport touchdown puffs`;for(let e of[m,h,g,_,b])e.frustumCulled=!1;_.renderOrder=3,d.add(w,m,h,g,_,T.puppet,b);let E=-9,O=0,k=(e,t,n,r,i=1)=>{O>=25||(x.makeScale(t,1,t*i).setPosition(e[0],e[1],e[2]),_.setMatrixAt(O,x),_.setColorAt(O++,C.copy(n).multiplyScalar(r)))},A=()=>{for(let e=0;e<4;e++)t.uSpot.value[e].set(0,-99,0,0)};return{root:d,frame(e,n,r){let i=e.boss?.id===`jumbo`?e.boss:null,a=i??e.idea,o=a?.parts;if(d.visible=!!o?.length,A(),!o?.length||!a)return;a.x;for(let t of n)t.type===`boss`&&t.what===`land`&&(E=e.time);let s=0,c=0,l=0;O=0;for(let e=0;e<7;e++){let n=o[e];if(!n||n.act===`hidden`)continue;let a=e<4,u=n.act===`next`,d=n.act===`on`,f=n.act===`warning`,p=n.act===`dud`,_=.5+.5*Math.sin(r*(f?7.7:3.2)+e*.74),v=d?Math.sin(Math.PI*L(n.t/.52))*.075:0,y=M;p?y=I:a?d?y=P:(u||f)&&(y=N):y=F;let b=a&&i&&(i.act===`land`||i.act===`taxi`)?L((3.35-Math.abs(i.pos[2]-n.pos[2]))/1.45)*L((1.22-i.pos[1])/.77):0,w=(p?.8:1)*(1-.78*b);x.makeRotationZ(p?.12*Math.sin(n.t*11):0).multiply(S.makeScale(a?1:.86,w,a?1:.86)).setPosition(...n.pos),a?m.setMatrixAt(s++,x):h.setMatrixAt(c++,x),x.makeScale(.235+v,.17*w+v*(1-b),.235+v).setPosition(n.pos[0],n.pos[1]+.337*w,n.pos[2]),g.setMatrixAt(l,x);let T=d?1:u?.73+.27*_:f?.51+.44*_:p?.36:a?.57:.54+.3*_;g.setColorAt(l++,C.copy(y).multiplyScalar(T)),(u||f||d||!a&&!p)&&(k([n.pos[0],.045,n.pos[2]],u?1+.15*_:.81+v,y,T*(a?.74:.31)),a&&(t.uSpot.value[e].set(n.pos[0],.71,n.pos[2],T*.41),t.uSpotLook.value[e].set(d?.52:1.33,d?1.48:.92,d?1.21:.35,3.05)))}for(let e=0;e<3;e++){if(o[e]?.act!==`on`||o[e+1]?.act!==`on`)continue;let t=o[e].pos[2],n=o[e+1].pos[2];for(let e=1;e<=3;e++)k([0,.041,t+(n-t)*e/4],.135,P,.42,2.28)}if(i?.stage===3&&o[0]?.act===`hidden`)for(let e=0;e<7;e++)k([(e-3)*.56,.028,-6.6],.087,N,.52,1.29);if(T.puppet.visible=o[7]?.act===`working`||o[7]?.act===`cheat`,T.puppet.visible){T.puppet.position.set(...o[7].pos),T.puppet.rotation.y=-.42+.06*Math.sin(r*2.1);let e=o[7].act===`cheat`;T.arm.rotation.z=.28+Math.sin(r*(e?12:4.8))*(e?.85:.31),T.arm.rotation.x=.28*Math.cos(r*3.8)}w.visible=c>0,m.count=s,h.count=c,g.count=l,_.count=O;let u=0,f=e.time-E;if(i&&(i.act===`taxi`||f<.58)&&f>=0)for(let e=0;e<14;e++){let t=e%2==0?1:-1,n=L(f*1.35+e*.025),r=.11+n*.29,a=i.pos[0]+t*(.69+n*.29+e%3*.08),o=.14+n*.56,s=i.pos[2]-.69-e*.13-n*.63;x.makeScale(r,r*.62,r).setPosition(a,o,s),b.setMatrixAt(u++,x)}b.count=u;for(let e of[m,h,g,_,b])e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)},dispose(){A(),T.dispose();for(let e of[m,h,g,_,b])e.geometry.dispose(),e.material.dispose(),e.dispose();w.geometry.dispose(),w.material.dispose(),d.clear()}}}var B=async({tier:e,spec:n,rest:r})=>{let i=new l,a=[],o=e=>(a.push(e),e),s=()=>{for(let e of a)e.dispose()},c=e===`low`,u=d(e);u.catch(()=>{}),i.name=`cloud airport`;try{let e=o(b());await r(.24);let a=o(j(n,c));await r(.62);let l=o(z(c));await r(.78);let d=await u,f=o(m(d,n,.47)),{pos:p,turn:g,w:_,d:v,h:y}=n.jail,x=h([{id:`jail`,look:`jail`,pos:p,turn:g,h:y,shape:{kind:`box`,w:_,d:v}}],()=>.9);return i.add(e.sky,e.deck,a.clouds,a.props,l.root,f.root),{root:i,bytes:d.bytes,glow:.18,jailOpens:!0,light(){t.uKey.value.set(-.59,.63,-.5).normalize(),t.uKeyColor.value.setRGB(1.38,.99,.73),t.uFillUp.value.setRGB(.47,.47,.66),t.uFillDown.value.setRGB(.24,.25,.4),t.uFront.value.setRGB(.53,.45,.53),t.uRimColor.value.setRGB(1.38,.76,.84),t.uHazeColor.value.setRGB(.38,.236,.4),t.uHazeKey.value.setRGB(.82,.4,.35),t.uHaze.value.set(.012,26,.46),t.uSkyLow.value.set(`#ffd6c1`),t.uSkyHigh.value.set(`#8b86bc`),t.uShadeTint.value.setRGB(.95,.96,1.13),t.uLightTint.value.setRGB(1.05,.99,.94),t.uGrade.value.set(1.13,1.04,.29,1),t.uShadeInk.value.set(.056,.048,.09,0)},frame(e,t,n,r,i,a){x.frame(e,a),f.hideJail(x.gone[0]),f.frame(e,t,n,i),l.frame(t,n,i)},setTier(){},dispose:s}}catch(e){throw await u.catch(()=>{}),s(),e}};export{B as createWorld};