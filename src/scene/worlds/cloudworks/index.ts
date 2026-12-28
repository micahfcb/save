/** A rain-dark observation room with damp panes and a softly lit tin deck. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { instruments } from "./instruments.ts";

const deck= /* glsl */ `
  float px=max(.016,length(fwidth(p))*.34);
  vec2 sheet=p/vec2(3.75,2.75)+vec2(.22,.17);
  vec2 face=abs(fract(sheet+.5)-.5);
  float seams=smoothstep(.465,.490+px*.18,max(face.x,face.y));
  float id=hash2d(floor(sheet+.5));
  vec3 c=mix(vec3(.177,.240,.320),vec3(.260,.319,.406),id*.45+.29);
  float brushed=noise2d(vec2(p.x*14.1,p.y*.92));
  c*=.954+.085*brushed*(1. - smoothstep(.030,.134,px));
  c=mix(c,vec3(.114,.172,.231),seams*.48);

  // Quiet amber and blue reflections spill onto the station deck.
  float light=exp(-pow((p.x+7.40)/8.0,2.)-pow((p.y+4.10)/10.0,2.));
  float blue=exp(-pow((p.x-8.70)/7.0,2.)-pow((p.y-1.40)/12.0,2.));
  c+= vec3(.111,.067,.019)*light;
  c+= vec3(.014,.061,.102)*blue;
  float rim=smoothstep(11.7,15.4,length(p*vec2(.89,1.0)));
  float wet=smoothstep(.38,.75,noise2d(vec2(p.x*.69,p.y*.37)+.18*sin(p*.79)));
  vec3 spill=mix(vec3(.127,.233,.319),vec3(.180,.302,.385),brushed);
  c=mix(c,spill,rim*wet*.56);
  float r0=length(p);
  float edge=1. - smoothstep(.029,.066+px*.20,abs(r0-21.21));
  float trim=1. - smoothstep(.018,.065+px*.19,abs(r0-21.51));
  c=mix(c,vec3(.285,.393,.428),.70*edge);
  c=mix(c,vec3(.412,.375,.267),.48*trim);
  vec2 button=abs(fract(sheet+.12)-.5);
  float head=(1. - smoothstep(.020,.042+px*.19,length(button-vec2(.340,.329))))*rim;
  c=mix(c,vec3(.430,.483,.502),head*.64);
`;

const panes= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec2 hazy=vec2(a*4.2,h*7.7);
  float puff=.55*noise2d(hazy)+.45*noise2d(hazy*2.11+.17);
  vec3 c=mix(vec3(.074,.142,.236),vec3(.041,.059,.143),smoothstep(.08,.63,h));
  float sun=exp(-pow(sin((a+.84)*.5)*6.1,2.)-pow((h-.218)*6.1,2.));
  c+=vec3(.310,.201,.100)*sun;
  float lower=.051+.043*sin(a*4.2+.40)+.027*sin(a*11.3+.11);
  float higher=.195+.055*sin(a*3.21-.4)+.043*sin(a*9.4+1.3);
  float skirt=1. - smoothstep(-.025,.040,h-lower);
  float roll=1. - smoothstep(-.030,.044,h-higher);
  vec3 rain=mix(vec3(.073,.163,.241),vec3(.166,.251,.352),puff);
  vec3 slate=mix(vec3(.058,.108,.198),vec3(.157,.213,.308),puff);
  c=mix(c,slate,roll*.58);
  c=mix(c,rain,skirt*.72);

  // The distant sun sits behind the wet pane, with a blurred halo.
  vec2 orb=vec2((a+.858)*1.10,h-.239);
  float disk=1. - smoothstep(.042,.071,length(orb));
  c=mix(c,vec3(.827,.672,.387),disk*.80);
  float cloud=smoothstep(.48,.71,noise2d(vec2(a*8.7,h*20.9)));
  c=mix(c,vec3(.319,.387,.472),cloud*(.15+.19*sun));

  vec2 rainUV=vec2(a*23.0 + h*7.8,h*34.4);
  vec2 id=floor(rainUV+.5);
  float seed=hash2d(id+vec2(4.1,2.7));
  vec2 d=fract(rainUV+.5)-.5;
  d.x+=.24*(seed-.5);d.y+=.25*(hash2d(id-.4)-.5);
  float drop=(1. - smoothstep(.023,.085,length(d*vec2(1.8,.87))))*smoothstep(.64,.84,seed);
  float streak=(1. - smoothstep(.014,.050+fwidth(rainUV.x)*.16,abs(d.x+.05*d.y)));
  streak*=smoothstep(-.27,-.07,d.y)*(1. - smoothstep(.15,.32,d.y))*smoothstep(.79,.96,seed);
  float refraction=drop*.48+streak*.29;
  c=mix(c,vec3(.494,.599,.688),refraction);

  float trailId=hash2d(vec2(floor(a*8.3+.5),.91));
  float trail=fract(a*8.3+.22*h+.19*trailId+.5)-.5;
  float stream=(1. - smoothstep(.004,.026,abs(trail)))*smoothstep(.62,.91,trailId);
  stream*=smoothstep(.025,.14,h)*(1. - smoothstep(.27,.46,h))*.38;
  c=mix(c,vec3(.39,.49,.57),stream);
  c+=vec3(.032,.040,.051)*noise2d(vec2(a*62.,h*175.));

  // Mullions and gaskets frame the clear panel, with one narrow brushed highlight.
  float pane=abs(fract(a*2.04+.36)-.5);
  float rail= smoothstep(.462,.483,pane);
  float vein=1. - smoothstep(.001,.006,abs(pane-.469));
  c=mix(c,vec3(.045,.090,.140),rail*.91);
  c=mix(c,vec3(.258,.348,.422),vein*.57);
  float sill=1. - smoothstep(.010,.027,abs(h-.049+.010*cos(a*4.4)));
  c=mix(c,vec3(.129,.211,.285),sill*.67);
  float topBar=1. - smoothstep(.006,.017,abs(h-.326));
  c=mix(c,vec3(.075,.132,.196),topBar*.74);
`;

export const createWorld=arena({
  name:"Cloud Works",
  landscape:()=>panorama("Cloud Works",deck,panes),
  furniture:instruments,
  glow:.14,
  light(){
    look.uKey.value.set(-.57,.70,.45).normalize();
    look.uKeyColor.value.setRGB(1.22,1.10,.89);
    look.uFillUp.value.setRGB(.38,.47,.66);
    look.uFillDown.value.setRGB(.26,.29,.40);
    look.uFront.value.setRGB(.38,.42,.52);
    look.uRimColor.value.setRGB(1.10,1.16,1.35);
    look.uHazeColor.value.setRGB(.33,.45,.60);
    look.uHazeKey.value.setRGB(.62,.57,.51);
    look.uHaze.value.set(.0045,28,.40);
    look.uSkyLow.value.setRGB(.30,.44,.57);
    look.uSkyHigh.value.setRGB(.13,.19,.34);
    look.uShadeTint.value.setRGB(.89,.97,1.10);
    look.uLightTint.value.setRGB(1.07,1.03,.93);
    look.uGrade.value.set(1.024,1.032,.14,1);
    look.uShadeInk.value.set(.032,.050,.091,.087);
  },
});
