/** The chocolate river runs between banks of caramel and powdered biscuit. */
import { look } from "../../kit.ts";
import { arena } from "../arena.ts";
import { panorama } from "../panorama.ts";
import { patisserie } from "./patisserie.ts";

const pastry= /* glsl */ `
  float px=max(.014,length(fwidth(p))*.34);
  float mixBake=noise2d(vec2(.30,.13)*p)*.55+noise2d(p*.761)*.45;
  float crumbs=noise2d(vec2(12.1,10.7)*p);
  float detail=1. - smoothstep(.018,.105,px);
  float powder=noise2d(vec2(p.x*2.1,p.y*1.66));
  vec3 biscuit=mix(vec3(.185,.087,.051),vec3(.354,.190,.097),mixBake*.83+.14);
  biscuit*=.923+.155*crumbs*detail;
  float sun=exp(-pow((p.x+9.9)/12.2,2.)-pow((p.y+4.0)/13.2,2.));
  biscuit+=vec3(.092,.055,.025)*sun;

  vec2 limits=vec2(abs(p.x)-4.85,max(-10.60-p.y,p.y-10.20));
  float edge=max(limits.x,limits.y);
  float entry=smoothstep(-.14,.115,edge);
  float scallop=.216+.112*cos(p.y*1.28)+.063*sin(p.y*2.62);
  float side=smoothstep(3.70,6.40,abs(p.x));
  float glaze=1. - smoothstep(.16+scallop,1.72+scallop,edge);
  vec3 caramel=mix(vec3(.355,.169,.087),vec3(.287,.119,.071),powder);
  biscuit=mix(biscuit,caramel,glaze*.64);
  float tint=(1. - smoothstep(.046,.178+px*.31,abs(edge-.205-scallop)))*.72;
  biscuit=mix(biscuit,vec3(.504,.274,.132),tint);
  float toasted=(1. - smoothstep(.084,.293,abs(edge-.907-scallop)))*.26;
  biscuit=mix(biscuit,vec3(.422,.205,.092),toasted);

  // Faint pour marks stay below the playable water surface.
  float syrup=noise2d(vec2(p.x*1.55+.154*sin(.832*p.y),p.y*.27));
  float seam=1. - smoothstep(.017,.077+px*.19,abs(fract(p.x*.87+sin(p.y*.513)*.143)-.50));
  vec3 bed=mix(vec3(.074,.025,.024),vec3(.164,.057,.031),syrup*.78);
  float pour=smoothstep(.57,.82,noise2d(vec2(p.x*1.95-.16*sin(p.y*.49),p.y*.367)));
  bed+=seam*vec3(.045,.022,.011)*syrup + pour*vec3(.054,.021,.009);
  vec3 c=mix(bed,biscuit,entry);
  float fondant=smoothstep(14.2,19.7,r)*side;
  float scored=1. - smoothstep(.025,.078+px*.18,abs(fract((p.x+p.y)*.41+.074*sin(p.y*.63))-.50));
  c=mix(c,vec3(.256,.093,.080)+vec3(.148,.086,.046)*powder,fondant*.69);
  c+=vec3(.088,.048,.018)*fondant*scored*.52;
  float dust=smoothstep(.63,.90,powder)*fondant*(.69+.31*crumbs);
  c=mix(c,vec3(.599,.357,.227),dust*.47);
  float liner=1. - smoothstep(.047,.197+px*.22,abs(r-21.83+.073*sin(p.x*.81)));
  c=mix(c,vec3(.395,.186,.109),liner*.72);
`;

const sugarBackdrop= /* glsl */ `
  float a=uv.x,h=uv.y;
  vec3 c=mix(vec3(.384,.155,.133),vec3(.199,.067,.104),smoothstep(.04,.83,h));
  float lamp=exp(-pow(sin((a+.91)*.5)*6.7,2.)-pow((h-.30)*4.4,2.));
  c+=vec3(.367,.193,.090)*lamp;
  float second=exp(-pow(sin((a-.86)*.5)*5.2,2.)-pow((h-.34)*3.5,2.));
  c+=vec3(.171,.052,.064)*second;

  // Poured sugar has a soft granular edge against the velvet background.
  float tex=noise2d(vec2(a*13.1,h*51.3));
  float cloud=.221+.035*cos(a*3.0+.18)+.030*cos(a*7.5-.49)+.023*sin(a*11.7);
  float lower=.132+.043*cos(a*4.0-.76)+.026*sin(a*9.0+.47)+.012*cos(a*15.1);
  float dark=.052+.023*sin(a*7.1-.43)+.012*cos(a*11.0-.19)+.012*sin(a*16.4);
  vec3 sugar=mix(vec3(.394,.190,.145),vec3(.667,.340,.189),tex*.6+.19*lamp);
  vec3 crust=mix(vec3(.265,.100,.104),vec3(.434,.198,.129),tex*.55+.20*lamp);
  vec3 ganache=mix(vec3(.169,.067,.077),vec3(.346,.119,.081),tex*.48+.24*second);
  c=mix(c,sugar,1. - smoothstep(cloud-.012,cloud+.022,h));
  c=mix(c,crust,1. - smoothstep(lower-.011,lower+.015,h));
  c=mix(c,ganache,1. - smoothstep(dark-.006,dark+.011,h));
  float cream=1. - smoothstep(.0015,.0075,abs(h-cloud+.013));
  c=mix(c,vec3(.757,.474,.282),cream*.33);
  float shimmer=noise2d(vec2(a*141.0,h*124.1));
  c*=.949+.092*shimmer;
`;

export const createWorld=arena({
  name:"Chocolate River",landscape:()=>panorama("Chocolate River",pastry,sugarBackdrop),furniture:patisserie,glow:.16,
  light(){
    look.uKey.value.set(-.44,.76,.47).normalize();
    look.uKeyColor.value.setRGB(1.23,1.045,.83);
    look.uFillUp.value.setRGB(.43,.38,.52);
    look.uFillDown.value.setRGB(.28,.218,.227);
    look.uFront.value.setRGB(.39,.33,.32);
    look.uRimColor.value.setRGB(1.47,.99,.68);
    look.uHazeColor.value.setRGB(.43,.29,.31);
    look.uHazeKey.value.setRGB(.63,.384,.271);
    look.uHaze.value.set(.0051,26,.42);
    look.uSkyLow.value.setRGB(.52,.25,.19);
    look.uSkyHigh.value.setRGB(.252,.102,.141);
    look.uShadeTint.value.setRGB(1.018,.940,1.053);
    look.uLightTint.value.setRGB(1.073,1.028,.943);
    look.uGrade.value.set(1.057,1.050,.18,1);
    look.uShadeInk.value.set(.066,.024,.042,.104);
  },
});
