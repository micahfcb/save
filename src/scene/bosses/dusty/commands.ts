/** A command lamp the player can read as the rover changes direction. */
import { BufferGeometry,Color,DoubleSide,Group,Mesh,MeshBasicMaterial } from "three";
import { matte } from "../../bricks/pieces.ts";
import { Forge,spot } from "../../worlds/racetrack/forge.ts";
import { jointGeometry,ROVER } from "./model.ts";

export type Command="idle"|"forward"|"left"|"right"|"reverse"|"ok"|"stop";
const COMMANDS:Command[]=["idle","forward","left","right","reverse","ok","stop"];
const MINT=new Color("#b4ffe2"),BRASS=new Color("#ffe08c"),PINK=new Color("#ff937d");
const UP:readonly [number,number][]=[[-.157,-.23],[.160,-.23],[.160,.047],[.252,.047],[0,.262],[-.252,.047],[-.157,.047]];
const OK:readonly [number,number][]=[[-.256,-.046],[-.170,.053],[-.067,-.056],[.189,.183],[.259,.105],[-.059,-.210]];

function rotate(shape:readonly [number,number][],a:number):[number,number][]{
  const c=Math.cos(a),s=Math.sin(a);return shape.map(([x,y])=>[x*c-y*s,x*s+y*c]);
}
function glyph(f:Forge,command:Command){
  if(command==="idle"){
    for(const x of [-.147,0,.147])f.egg([x,0,.028],[.041,.043,.013],{c:"#ffffff"},8,5);
    return;
  }
  if(command==="stop"){
    for(const a of [-.75,.75])f.press(rotate([[-.227,-.064],[.227,-.064],[.227,.064],[-.227,.064]],a),.021,{c:"#ffffff"});
    return;
  }
  const direction=command==="forward"?0:command==="left"?Math.PI*.5:command==="right"?-Math.PI*.5:Math.PI;
  f.press(command==="ok"?OK:rotate(UP,direction),.018,{c:"#ffffff"});
}

/** A flat arrow or signal, centered at the origin and facing +Z. */
export function drawCommand(command:Command):BufferGeometry{
  const f=new Forge(0,false);glyph(f,command);return jointGeometry(f.done());
}

export function createCommands(fine:boolean){
  const root=new Group(),casework=new Forge(0,!fine),dark=matte({rim:.62,gloss:.55});
  casework.brick([0,-.184,0],[.36,.143,.34],.061,{c:ROVER.hot});
  casework.brick([0,.079,0],[.817,.475,.796],.092,{c:ROVER.shell});
  casework.brick([0,.296,0],[.753,.085,.730],.034,{c:ROVER.pale});
  for(let i=0;i<4;i++){
    const yaw=i*Math.PI*.5,dx=Math.sin(yaw)*.404,dz=Math.cos(yaw)*.404;
    casework.place(spot(dx,.068,dz,yaw));
    casework.brick([0,0,0],[.677,.403,.086],.041,{c:ROVER.dark});
    casework.brick([0,0,.051],[.590,.340,.036],.014,{c:"#1d3452"});
    casework.brick([0,-.166,.073],[.448,.016,.017],.007,{c:ROVER.blue,k:.17});
  }
  const shell=new Mesh(jointGeometry(casework.done()),dark);
  shell.name="raised four-sided rover telemetry";
  const materials=new MeshBasicMaterial({color:MINT,side:DoubleSide,toneMapped:false});
  const icons=COMMANDS.map(command=>{
    const f=new Forge(0,!fine);
    for(let i=0;i<4;i++){
      const yaw=i*Math.PI*.5;
      f.place(spot(Math.sin(yaw)*.477,.069,Math.cos(yaw)*.477,yaw,[.59,.59,1]));glyph(f,command);
    }
    const m=new Mesh(jointGeometry(f.done()),materials);
    m.name=`rover command ${command}`;m.visible=command==="idle";root.add(m);return m;
  });
  root.add(shell);root.name="rover arrow display";
  root.matrixAutoUpdate=false;
  return {
    root,
    show(command:Command,time:number,fresh=0){
      const at=COMMANDS.indexOf(command);
      for(const [i,m] of icons.entries())m.visible=i===at;
      materials.color.copy(command==="stop"?PINK:command==="idle"?BRASS:MINT).multiplyScalar((command==="idle"?.69:.96)+.09*Math.sin(time*6.2)+.12*fresh);
    },
    clear(){shell.geometry.dispose();dark.dispose();for(const m of icons)m.geometry.dispose();materials.dispose();root.clear();},
  };
}
