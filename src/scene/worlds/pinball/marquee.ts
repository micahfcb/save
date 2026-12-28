/** Fine enamel lettering and five score lamps on the cabinet's backglass. */
import { CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace } from "three";
import { iconPath,SYMBOL_COLORS } from "./mechanisms.ts";

export function createMarquee(){
  const canvas=document.createElement("canvas");
  canvas.width=1280;canvas.height=256;
  const c=canvas.getContext("2d")!,texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;texture.anisotropy=4;
  const material=new MeshBasicMaterial({map:texture,toneMapped:false});
  const mesh=new Mesh(new PlaneGeometry(14.30,2.69),material);
  mesh.position.set(0,8.00,-14.33);
  mesh.name="Pinball Palace backglass and jackpot score lamps";
  const paths=SYMBOL_COLORS.map((_v,i)=>iconPath(i).getPoints(14));
  let previous="";
  return {
    mesh,
    frame(lit:number,total:number,jackpot:boolean,time:number){
      const beat=Math.floor(time*9);
      const key=[lit,total,jackpot,jackpot||lit>=0?beat:-1].join("/");
      if(key===previous)return;
      previous=key;
      const gradient=c.createLinearGradient(0,0,1280,256);
      gradient.addColorStop(0,"#1c2251");gradient.addColorStop(.49,jackpot?"#513250":"#31265c");gradient.addColorStop(1,"#202247");
      c.fillStyle=gradient;c.fillRect(0,0,1280,256);
      c.strokeStyle="#68507e";c.lineWidth=3;c.strokeRect(17,16,1246,224);
      for(const side of [-1,1]){
        for(let i=0;i<9;i++){
          const a=(i/8-.5)*2.18, x=640+side*(254+i*11), y=85+Math.sin(a)*57;
          c.beginPath();c.moveTo(x,y);c.lineTo(640+side*(534+i*9),20+(i*27)%223);
          c.strokeStyle=i%3===0?"#875572":"#3c4978";c.lineWidth=i%2===0?3:1;c.stroke();
        }
      }
      c.textAlign="center";c.textBaseline="middle";
      c.font=jackpot?'900 115px Georgia, serif':'700 91px Georgia, serif';
      c.shadowColor=jackpot?"#ffce6b":"#cd78bd";c.shadowBlur=jackpot?18:11;
      c.fillStyle=jackpot?"#fff09a":"#f5d9a9";
      c.fillText(jackpot?"JACKPOT":"PINBALL PALACE",640,85,1025);
      c.shadowBlur=0;
      for(const [i,path] of paths.entries()){
        const x=514+i*126,y=174,on=lit===i||jackpot,r=27;
        const light=on&&(.5+.5*Math.sin(time*4.8)>.26);
        c.fillStyle="#212242";c.strokeStyle=light?SYMBOL_COLORS[i]:"#776c93";c.lineWidth=3.7;
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
        c.fillStyle=on?SYMBOL_COLORS[i]:"#77809e";
        c.beginPath();
        path.forEach((p,j)=>{const a=x+p.x*17,b=y-p.y*17;if(j===0)c.moveTo(a,b);else c.lineTo(a,b);});
        c.closePath();c.fill();
      }
      for(let i=0;i<5;i++){
        const x=563+i*39,y=221;
        c.beginPath();c.arc(x,y,7.9,0,Math.PI*2);
        c.fillStyle=i<total?(jackpot&&i%2===beat%2?"#70f9ea":"#ffd487"):"#655077";
        c.fill();c.strokeStyle="#8a6e87";c.lineWidth=1.6;c.stroke();
      }
      texture.needsUpdate=true;
    },
    dispose(){mesh.geometry.dispose();material.dispose();texture.dispose();},
  };
}
