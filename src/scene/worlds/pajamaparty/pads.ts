/** The bed, satin quilt, bedside toys and nap cushions are all drawn from the level's parts. */
import { BufferAttribute,BufferGeometry,Color,DoubleSide,Group,Mesh,MeshBasicMaterial,RingGeometry,ShaderMaterial,Vector3,type Material } from "three";
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { YAWN_CORNERS,YAWN_LAMP } from "../../../worlds/pajamaparty.ts";
import { matte } from "../../bricks/pieces.ts";
import { look,SHADE } from "../../kit.ts";
import { Forge,spot,type Style } from "../racetrack/forge.ts";

const PI=Math.PI;
const LINEN="#ffe3c7",TRIM="#ffd38a",CREAM="#f8eaf5",SILK="#76539d",PLUM="#583d70",MINT="#86d6ca",ROSE="#df80a0";
const ink=(c:string,k=0):Style=>({c,k});
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const x=clamp(v);return x*x*(3-2*x);};
const CARRIED=new Set(["carried","flying","jailed"]);
export const BED_START:V3=[0,0,-6];
export const MATTRESS=.73;

function bed(low:boolean){
  const f=new Forge(.48,low);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=s*1.96,z=t*2.43;
      f.egg([x,.15,z],[.29,.225,.29],ink(PLUM),14,8,.75);
      f.egg([x,.100,z],[.252,.073,.261],ink(TRIM),12,6);
    }
    f.brick([s*2.23,.382,0],[.153,.31,5.57],.082,ink("#a16a97"));
    f.tube([[s*2.31,.494,-2.61],[s*2.31,.483,2.66]],.037,low?6:10,ink(TRIM));
  }
  f.brick([0,.345,0],[4.52,.425,5.62],.174,ink(PLUM));
  f.brick([0,.571,-.02],[4.46,.327,5.78],.147,ink("#c790b7"),ink(CREAM));
  f.brick([0,.459,2.79],[4.49,.204,.157],.084,ink("#a16394"));
  for(const s of [-1,1]){
    f.egg([s*2.10,1.52,-2.98],[.183,1.47,.19],ink(PLUM),14,8,.6);
    f.egg([s*2.10,2.8,-2.96],[.225,.233,.225],ink(TRIM),12,7);
    f.tube([[s*1.94,.983,-2.68],[s*1.94,2.18,-2.83],[s*1.72,2.57,-2.87],[s*.89,2.71,-2.88],[0,2.77,-2.87]],.041,low?7:11,ink(TRIM));
  }
  f.egg([0,1.56,-3.025],[2.072,1.265,.245],ink(SILK),low?20:33,low?10:16,.52,.69);
  for(const col of [-1,0,1])for(const row of [-1,0,1]){
    const x=col*1.03,y=1.62+row*.66,z=-2.79+.08*(1-Math.abs(col));
    f.egg([x,y,z],[.503,.364,.112],ink((col+row)%2?"#9173b7":"#8963a8"),13,8,.76);
    f.egg([x,y,z+.10],[.073,.074,.047],ink(TRIM),10,6);
  }
  f.egg([0,.862,-1.96],[1.69,.287,.738],ink("#fff3dd"),low?19:31,low?9:15,.63,.65);
  for(const side of [-1,1]){
    f.tube([[side*1.48,.91,-2.46],[side*1.676,.874,-2.13],[side*1.686,.89,-1.79],[side*1.44,.981,-1.36]],.026,9,ink("#c9a0b4"));
  }
  return f.done();
}

function quiltMaterial(){
  return new ShaderMaterial({name:"silk quilt with embroidered constellations",side:DoubleSide,uniforms:look,
    vertexShader:`varying vec3 p,n;varying vec2 tex;void main(){
      vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normal;tex=uv;
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,
    fragmentShader:`
      #define SHADE_FRAGMENT
      ${SHADE}
      varying vec3 p,n;varying vec2 tex;
      float seam(float t){float d=abs(fract(t+.5)-.5);return 1.-smoothstep(.013,.041,d);}
      void main(){
        vec3 up=normalize(n);if(up.y<0.)up=-up;
        vec3 view=normalize(cameraPosition-p);
        float u=tex.x,v=tex.y;
        float edge=min(min(u,1.-u),min(v,1.-v));
        vec2 ptn=mat2(.7071,.7071,-.7071,.7071)*(tex-vec2(.5,.2))*5.4;
        vec2 c=floor(ptn+.5),d=fract(ptn+.5)-.5;
        float check=mod(c.x+c.y,2.);
        float puff=pow(clamp(1.-2.*max(abs(d.x),abs(d.y)),0.,1.),.7);
        float join=max(seam(ptn.x-.5),seam(ptn.y-.5));
        float thread=join*step(.49,fract(18.*(ptn.x+ptn.y)));
        vec3 silk=mix(vec3(.195,.158,.378),vec3(.227,.194,.469),check)*(1.+puff*.29);
        silk+=vec3(.14,.11,.23)*thread*.66;silk*=1.-join*.16;
        float star=1.-smoothstep(.025,.061,abs(d.x)+abs(d.y)+2.8*abs(d.x*d.y));
        silk=mix(silk,vec3(.95,.66,.38),star*.79*step(.5,mod(c.x*2.+c.y+5.,3.)));
        float hem=1.-smoothstep(.027,.034,edge);
        float piping=(1.-smoothstep(.003,.006,abs(edge-.031)))+.72*(1.-smoothstep(.002,.005,abs(edge-.009)));
        silk=mix(silk,vec3(.44,.23,.34),hem*.94);
        silk=mix(silk,vec3(.95,.63,.31),min(.87,piping*.9));
        float sheen=pow(1.-max(dot(view,up),0.),2.7);
        vec3 col=silk*(.66+.61*shadeLight(p,up))+uKeyColor*sheen*.135;
        gl_FragColor=vec4(shadeFinish(col,p),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

type QuiltState={left:number;right:number;pull:number;grip:number;ruffle:number;time:number;owner?:V3;volume:number};
function quiltPoint(u:number,v:number,s:QuiltState,target:Vector3){
  const side=u<0?-1:1,done=side<0?s.left:s.right;
  const grip=s.grip===(side<0?0:1)?s.pull:0;
  const corner=Math.pow(Math.abs(u),7)*Math.exp(-v*v*89),pass=done+grip,roll=pass*(1-done);
  const across=(u+1)*.5,top=s.left*(1-across)+s.right*across;
  const active=s.grip===0?(1-across)*s.pull:s.grip===1?across*s.pull:0;
  const fit=smooth((v+.02)*3.25)*(1-Math.pow(Math.abs(u),6)*.98);
  const x=u*(2.14+v*.045)+side*corner*(.41-.50*done),z=2.68-v*(3.25+.64*top+.44*active)-corner*(.38+done*.19);
  const breath=Math.sin(s.time*2.1)*.025*fit;
  const ripple=.10*Math.sin(s.time*17-v*13-u*3)*s.ruffle*(.33+.67*v);
  const taut=.063*Math.sin(14*v+3*u-s.time*9)*roll*corner;
  const folds=.041*Math.cos(u*18.3+v*3.6)*(.64+.36*v)*Math.sin(v*PI*.90);
  const rise=.76+(.21+s.volume*(.67+.24*v))*fit + ripple+folds+breath + taut;
  const y=rise*(1-corner)+(.58+.28*done+.12*grip)*corner;
  target.set(x,y,z);
  if(grip>0&&s.owner){
    const dx=s.owner[0]-BED_START[0]-x,dz=s.owner[2]-BED_START[2]-z;
    const len=Math.hypot(dx,dz)||1,k=Math.min(.43,len*.5)*grip*corner;
    target.x+=dx/len*k;target.z+=dz/len*k;
  }
  return target;
}

function createQuilt(low:boolean){
  const w=low?22:34,h=low?19:29,geo=new BufferGeometry(),points=new Float32Array((w+1)*(h+1)*3),tex:number[]=[],index:number[]=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    tex.push(i/w,j/h);
    if(j<h&&i<w){const a=j*(w+1)+i;index.push(a,a+1,a+w+2,a,a+w+2,a+w+1);}
  }
  geo.setAttribute("position",new BufferAttribute(points,3));geo.setAttribute("uv",new BufferAttribute(new Float32Array(tex),2));geo.setIndex(index);
  const material=quiltMaterial(),mesh=new Mesh(geo,material),point=new Vector3();
  mesh.frustumCulled=false;mesh.name="two-corner animated blanket";
  function frame(s:QuiltState){
    let i=0;
    for(let z=0;z<=h;z++)for(let x=0;x<=w;x++){
      quiltPoint(x/w*2-1,z/h,s,point);point.toArray(points,i);i+=3;
    }
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
  }
  return {mesh,frame,dispose(){geo.dispose();material.dispose();}};
}

function tab(low:boolean){
  const f=new Forge(0,low),n=low?11:19;
  f.brick([0,.026,.13],[.528,.063,.45],.029,ink("#c092bd"));
  for(const x of [-.192,.192]){
    f.brick([x,.045,.16],[.073,.025,.342],.012,ink(TRIM));
    f.egg([x,.051,-.052],[.048,.022,.043],ink("#9b6e8b"),10,5);
  }
  const loop:V3[]=Array.from({length:n},(_,i)=>{
    const a=i/n*2*PI;
    return [Math.sin(a)*.201,.105+.084*Math.cos(a),.224+.146*Math.cos(a)];
  });
  f.tube(loop,.047,8,ink("#ffd790"),true);
  for(const x of [-.126,0,.126])f.egg([x,.048,.28],[.022,.013,.024],ink(LINEN),7,4);
  return f.done();
}
function progressRing(low:boolean){
  const f=new Forge(0,low),steps=28;
  for(let i=0;i<steps;i++){
    const a=i/steps*2*PI,b=(i+.81)/steps*2*PI;
    const at=(r:number,t:number):V3=>[Math.sin(t)*r,.017,-Math.cos(t)*r];
    f.quad(at(.53,a),at(.53,b),at(.63,b),at(.63,a),ink(MINT));
  }
  return f.done();
}

function lamp(low:boolean){
  const f=new Forge(.4,low),n=low?18:27;
  f.lathe([[.002,.01],[.61,.01],[.68,.066],[.67,.131],[.55,.18],[.287,.21],[.19,.31],[.17,1.56],[.08,1.77],[.003,1.78]],n,
    i=>ink(i===1||i===2?PLUM:i===5?ROSE:TRIM));
  f.lathe([[.81,1.62],[.83,1.69],[.59,2.25],[.43,2.43],[.42,2.49],[.40,2.49],[.375,2.39],[.5,2.12],[.78,1.68],[.81,1.62]],n,i=>ink(i===0||i===3||i===4?"#f5bd85":"#c77fa2"));
  for(let i=0;i<10;i++){
    const a=i/10*2*PI;
    const at=(r:number,y:number):V3=>[Math.sin(a)*r,y,Math.cos(a)*r];
    f.tube([at(.782,1.681),at(.644,1.995),at(.442,2.413)],.024,6,ink("#f1afbd"));
  }
  f.egg([0,2.49,0],[.119,.115,.118],ink(TRIM),12,7);
  f.tube([[.32,1.705,.42],[.34,1.30,.46],[.34,.87,.46]],.018,6,ink(TRIM));
  f.egg([.34,.843,.46],[.111,.16,.099],ink(TRIM),13,8,.8);
  return f.done();
}
function shadeGlow(low:boolean){
  const f=new Forge(0,low);
  f.lathe([[.001,1.715],[.654,1.716],[.751,1.695]],low?22:34,ink("#ffe6a0"));
  f.egg([0,1.77,0],[.184,.21,.177],ink("#fff1ac"),14,9);
  return f.done();
}

function duck(low:boolean){
  const f=new Forge(0,low),gold=ink("#ffcf61"),burnt=ink("#e98a50");
  f.egg([0,.32,-.1],[.59,.359,.54],gold,low?15:22,11,1.14);
  f.egg([0,.76,.233],[.36,.384,.322],gold,16,10);
  f.egg([0,.697,.549],[.25,.108,.292],burnt,14,8,.77);
  f.egg([0,.641,.559],[.235,.056,.264],ink("#edaa5a"),14,7);
  for(const s of [-1,1]){
    f.egg([s*.252,.851,.419],[.059,.071,.046],ink("#3a2c56"),10,7);
    f.egg([s*.263,.870,.453],[.015,.016,.014],ink(CREAM),8,5);
    f.egg([s*.413,.33,-.053],[.201,.196,.325],ink("#f0b056"),14,8);
  }
  f.egg([0,.45,-.548],[.27,.198,.201],gold,11,7);
  return f.done();
}
function bear(low:boolean){
  const f=new Forge(0,low),fluff=ink("#bf8ec6"),pale=ink("#efbbce");
  f.egg([0,.36,-.03],[.42,.398,.33],fluff,16,10);
  f.egg([0,.855,.02],[.39,.349,.32],fluff,19,11);
  for(const s of [-1,1]){
    f.egg([s*.293,1.11,0],[.156,.154,.125],fluff,14,8);
    f.egg([s*.293,1.108,.083],[.109,.091,.062],pale,12,7);
    f.egg([s*.338,.444,.03],[.159,.205,.17],fluff,12,8);
    f.egg([s*.25,.164,.22],[.185,.15,.222],fluff,13,8);
    f.egg([s*.152,.898,.268],[.056,.066,.047],ink("#3e315c"),10,7);
  }
  f.egg([0,.758,.286],[.223,.151,.12],pale,15,10);
  f.egg([0,.815,.386],[.095,.063,.044],ink(PLUM),11,8);
  f.egg([0,.52,.307],[.223,.076,.063],ink(MINT),10,7);
  return f.done();
}
function horn(low:boolean){
  const f=new Forge(0,low),n=low?13:22;
  f.egg([0,.225,-.266],[.339,.213,.382],ink(ROSE),n,9);
  f.place(spot(0,.298,-.04,0,1,PI*.5));
  f.lathe([[.15,-.20],[.142,-.12],[.147,.11],[.222,.26],[.334,.47],[.373,.55],[.35,.59],[.306,.572],[.24,.468],[.147,.28],[.09,.19]],n,
    i=>ink(i===5?"#fff1a8":i>=6?"#96674b":i===1?MINT:"#f0b663"));
  f.place();
  f.tube([[.106,.35,.002],[.332,.368,.044],[.369,.374,.205],[.276,.342,.284]],.044,8,ink("#f4c978"));
  return f.done();
}
function crescent(low:boolean,r=.73){
  const f=new Forge(0,low);
  const outline:readonly [number,number][]=Array.from({length:21},(_,i)=>{
    const a=i*2*PI/20,k=i>10?.53:1;
    return [Math.cos(a)*r,Math.sin(a)*r*k];
  });
  f.place(spot(0,.020,0,-.64,1,-PI*.5)).press(outline,.012,ink("#ffdf99"));
  f.place();return f.done();
}
function cushion(low:boolean){
  const f=new Forge(0,low);
  f.egg([0,.19,0],[1.35,.237,.951],ink("#9a72b6"),low?17:27,12,.54,.58);
  f.egg([0,.272,0],[1.265,.177,.877],ink(ROSE),low?16:26,11,.56,.62);
  const border:V3[]=Array.from({length:30},(_,i)=>{
    const a=i*2*PI/30;return [1.27*Math.sin(a),.264,.882*Math.cos(a)];
  });
  f.tube(border,.028,6,ink(TRIM),true);
  for(const x of [-1,1])for(const z of [-1,1])f.egg([x*1.142,.197,z*.761],[.112,.104,.136],ink(LINEN),10,6);
  f.egg([0,.447,0],[.091,.034,.101],ink("#dcad84"),10,6);
  return f.done();
}

export function createBedroomProps(low:boolean){
  const root=new Group(),base=new Group(),material=matte({rim:.62,gloss:.36}),trim=matte({rim:.76,gloss:.5}),geos:BufferGeometry[]=[];
  const remember=(g:BufferGeometry)=>{geos.push(g);return g;};
  const add=(g:BufferGeometry,parent:Group=root,skin:Material=material)=>{const m=new Mesh(g,skin);parent.add(m);return m;};
  const quilt=createQuilt(low),needleColor=new Color("#ffe3a1"),glowMat=new MeshBasicMaterial({color:needleColor,transparent:true,opacity:.94,side:DoubleSide});
  base.position.set(...BED_START);base.name="Big Yawn's bed";root.add(base);
  add(remember(bed(low)),base);base.add(quilt.mesh);
  const loops=remember(tab(low)),ring=progressRing(low);
  const marks=[-1,1].map(()=>({tab:add(loops,base,trim),meter:add(remember(ring.clone()),base,trim)}));
  ring.dispose();
  const light=new Group();light.name="Bedside lamp and pull cord";light.position.set(YAWN_LAMP[0],0,YAWN_LAMP[2]);root.add(light);
  const lampSkin=matte({rim:.62,gloss:.43}),dim=new Color("#766994"),lit=new Color("#fff0d5");
  add(remember(lamp(low)),light,lampSkin);
  const warm=add(remember(shadeGlow(low)),light,glowMat);
  const toys=[duck(low),bear(low),horn(low)].map((g,i)=>{const m=add(remember(g));m.name=["squeaky duck","squeaky bear","squeaky horn"][i];return m;});
  const halo=remember(new RingGeometry(.9,1.02,low?23:34).rotateX(-PI*.5));
  const activeLight=new MeshBasicMaterial({color:"#ffdda0",transparent:true,depthWrite:false});
  const lampHalo=add(halo,light,activeLight);lampHalo.position.y=.017;
  const noiseGlow=new MeshBasicMaterial({color:"#ffb78b",transparent:true,depthWrite:false});
  const noiseHalos=toys.map(()=>add(halo,root,noiseGlow));
  const moon=add(remember(crescent(low)),root,trim),pad=remember(cushion(low)),pads=Array.from({length:5},()=>add(pad));
  const point=new Vector3();let left=0,right=0,grip=-1,tug=0,noise=0,warmth=1,lastStage=0;
  return {
    root,
    frame(dt:number,state:GameState,b:Boss|undefined,time:number){
      const p=b?.parts,vis=!!p&&!CARRIED.has(b?.act??""),step=1-Math.exp(-dt*13);
      if(b?.stage!==lastStage){left=0;right=b?.stage===1?1:0;tug=0;lastStage=b?.stage??0;}
      left+=((b?.x.left??0)-left)*step;
      right+=((b?.stage===1?1:b?.x.right??0)-right)*step;
      const active=b?.x.grip??-1;
      if(active>=0)grip=active;
      tug+=((active>=0?b?.x.pull??0:0)-tug)*step;
      if(tug<.004&&active<0)grip=-1;
      noise+=((b?.x.ruffle??0)-noise)*step;
      const owner=state.units.find(u=>u.id===b?.x.owner)?.pos,s={left,right,pull:tug,grip,ruffle:noise,time,owner,volume:vis?1:0};
      quilt.frame(s);
      for(const [i,mark] of marks.entries()){
        const item=p?.[i],side=i===0?-1:1;
        const pending=vis&&item?.act!=="off"&&item?.act!=="tucked"&&!!item;
        mark.tab.visible=pending||vis&&(i===0?left:right)<.98&&item?.act==="tucked";
        mark.meter.visible=pending;
        if(!mark.tab.visible&&!mark.meter.visible)continue;
        quiltPoint(side,0,s,point);
        mark.tab.position.copy(point);mark.tab.rotation.set(-.17*noise,side*.69,-side*.16);
        const shown=pending?1:Math.max(.002,1-(i===0?left:right));
        const hover=1+.065*Math.sin(time*6+i*1.8);
        mark.tab.scale.setScalar(shown*hover);
        mark.meter.position.set(YAWN_CORNERS[i][0]+side*.20,.028,YAWN_CORNERS[i][2]+.18-BED_START[2]);
        mark.meter.geometry.setDrawRange(0,6*Math.floor(28*(active===i?Math.max(.07,b?.x.pull??0):1)));
      }
      warmth+=((b?.x.dark?0:1)-warmth)*step;
      warm.visible=warmth>.004;glowMat.opacity=warmth*.95;lampSkin.color.copy(dim).lerp(lit,warmth);
      lampHalo.visible=p?.[2]?.act==="on";
      lampHalo.scale.setScalar(1.01+.08*Math.sin(time*5));activeLight.opacity=.57+.19*Math.sin(time*5);
      for(const [i,toy] of toys.entries()){
        const q=p?.[3+i];toy.visible=!!q&&q.act!=="off"&&vis;
        const wave=noiseHalos[i];wave.visible=toy.visible&&q?.act==="squeak"&&q.t<.54;
        if(!toy.visible||!q)continue;
        if(wave.visible){
          wave.position.set(q.pos[0],.055+q.t*.45,q.pos[2]);wave.scale.setScalar(.73+q.t*1.44);noiseGlow.opacity=.74*(1-q.t/.56);
        }
        const squeak=q.act==="squeak"?Math.exp(-q.t*5.3)*Math.sin(q.t*23):0;
        toy.position.set(q.pos[0],Math.max(0,squeak)*.21,q.pos[2]);
        toy.rotation.set(.14*squeak,-.28+i*.49,squeak*.22);toy.scale.set(1+.17*squeak,1-.26*squeak,1+.14*squeak);
      }
      const hint=p?.[6];moon.visible=vis&&hint?.act==="live";
      if(moon.visible&&hint){moon.position.set(hint.pos[0],.037,hint.pos[2]);moon.rotation.y=.29*Math.sin(time*1.5);}
      for(const [i,c] of pads.entries()){
        const q=state.idea?.parts?.[i];c.visible=state.phase==="wave"&&q?.id==="nap-cushion";
        if(!c.visible||!q)continue;
        const down=q.act==="sunk"?.45+.10*Math.exp(-q.t*4)*Math.cos(q.t*13):1;
        c.position.set(q.pos[0],Math.max(0,q.pos[1]),q.pos[2]);c.rotation.y=.3+i*1.37;
        c.scale.set(1+(1-down)*.13,down,1.24+(1-down)*.13);
      }
    },
    dispose(){for(const g of geos)g.dispose();quilt.dispose();material.dispose();trim.dispose();glowMat.dispose();lampSkin.dispose();activeLight.dispose();noiseGlow.dispose();root.clear();},
  };
}
