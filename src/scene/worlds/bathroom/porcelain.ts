/** Four underglaze patterns painted once. Rows repeat across the object.
 * The pigment sits below the specular reflection of the clear glaze. */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type ShaderMaterial } from "three";

const ink = "#0b286f", blue = "#1051b0", lake = "#258fca", wash = "#9bdeec", gold = "#e6a331", ivory = "#fff5d9";
type Brush = CanvasRenderingContext2D;

function path(g: Brush, d: string, fill: string, line?: string, width = 2) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (line) { g.strokeStyle = line; g.lineWidth = width; g.stroke(p); }
}

function bead(g: Brush,x: number,y: number,r: number,color: string) {
  g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle = color; g.fill();
}

function foam(g: Brush) {
  // Rolling waves have three thin currents pulled back into each crest.
  path(g, "M0 145 Q38 104 82 105 C130 106 147 44 194 46 Q239 47 224 94 Q216 115 198 104 Q188 93 197 83 Q202 74 211 85 Q208 56 181 84 Q157 116 205 130 Q231 134 256 145 L256 256 H0Z",blue,ink,5);
  path(g, "M0 146 Q49 100 134 107 C109 136 151 175 199 170 Q162 163 125 174 Q94 182 63 171 Q31 153 0 146",lake);
  path(g, "M0 152 C49 162 77 228 135 187 Q173 159 256 152 V256 H0Z",ink);
  path(g, "M10 139 C67 90 133 139 152 66 Q143 113 122 119 Q73 130 10 139 M134 80 C175 34 211 18 232 51 Q206 35 177 47 Q160 55 134 80",ink);
  path(g, "M14 149 C91 172 108 103 149 115 C82 117 94 178 14 149 M71 212 Q114 235 167 192 Q195 173 244 161 Q190 169 167 186 Q120 220 71 212 M181 76 Q163 113 216 129 Q160 119 181 76",ivory);
  path(g, "M12 155 C90 186 124 137 124 137 Q115 183 75 193 Q62 195 12 155",wash);
  path(g, "M0 158 Q60 176 88 195 Q152 133 256 158","",gold,3.6);
  for(const [x,y,r] of [[25,90,6],[44,64,12],[67,84,6],[101,64,8],[124,38,5],[78,43,4],[239,116,7]]) {
    bead(g,x,y,r,blue); bead(g,x-1,y-1,r*.58,ivory);
  }
  bead(g,84,69,7,gold);
}

function lily(g: Brush) {
  // Rotated brush pulls like a star of eight petals on a Delft tile.
  g.save(); g.translate(128,128);
  for(let i=0;i<8;i++) {
    g.rotate(Math.PI/4);
    const half = i%2 === 1;
    g.save(); if(half) g.scale(.89,.74);
    path(g,"M0 -13 C-21 -25 -28 -54 0 -98 C28 -53 21 -25 0 -13", half?lake:blue,ink,3.5);
    path(g,"M0 -24 Q-11 -41 0 -81 Q-1 -43 7 -30 L0 -24",ivory);
    if(!half) bead(g,0,-111,5,gold);
    g.restore();
    g.save();g.rotate(Math.PI/8);bead(g,0,-49,5,blue);g.restore();
  }
  bead(g,0,0,23,ink);bead(g,0,0,17,ivory);bead(g,0,0,11,gold);
  g.restore();
}

function duck(g: Brush) {
  // The duck in the bath models for all of the little teacups.
  path(g,"M42 111 Q67 133 115 112 C83 61 154 29 176 71 L179 97 Q203 160 138 176 Q70 190 42 111",lake,ink,6);
  path(g,"M51 126 Q80 171 129 152 Q148 151 171 125 Q151 196 86 164",blue);
  path(g,"M58 99 Q97 149 136 118 Q127 180 58 99",ivory,ink,4);
  path(g,"M167 86 L199 77 Q213 100 172 102Z",gold,ink,4);
  bead(g,149,79,9,ink);bead(g,146,76,3,ivory);
  path(g,"M103 54 L88 22 L113 31 L123 9 L139 32 L161 16 L154 45 Q126 35 103 54",gold,ink,4);
  path(g,"M0 193 Q30 163 64 190 T128 193 T192 193 T256 193 V250 H0Z",blue);
  path(g,"M0 206 Q30 179 64 206 T128 206 T192 206 T256 206","",ivory,6);
  for (const [x,y] of [[32,66],[193,138],[221,115]]) {
    bead(g,x,y,10,blue);bead(g,x+2,y-1,6,ivory);
  }
}

function scales(g: Brush) {
  g.fillStyle=ink; g.fillRect(0,0,256,256);
  for(let j=0;j<3;j++) for(let i=-1;i<=2;i++) {
    const x=i*128+j%2*64;
    for(const [r,c] of [[68,ivory],[59,blue],[44,lake],[32,ivory],[24,ink],[11,gold]] as const) {
      bead(g,x,207-j*94,r,c);
    }
  }
}

function china() {
  // The four rows have two horizontally repeating paintings apiece.
  const c = document.createElement("canvas"); c.width = 512; c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = ivory; g.fillRect(0,0,c.width,c.height);
  g.lineJoin = "round"; g.lineCap = "round";
  [foam, lily, duck, scales].forEach((paint,j) => {
    g.save(); g.translate(0,256*j);
    g.beginPath(); g.rect(0,0,512,256); g.clip();
    for(let i=0;i<2;i++) {
      g.save(); g.translate(256*i,0); paint(g); g.restore();
    }
    if(j!==1) {
      for (const y of [0,247]) {
        g.fillStyle=ink; g.fillRect(0,y,512,9);
        g.fillStyle=gold; g.fillRect(0,y+3,512,3);
      }
    }
    g.restore();
  });
  const map = new CanvasTexture(c);
  map.flipY = false; map.wrapS = RepeatWrapping; map.colorSpace = SRGBColorSpace;
  map.anisotropy = 2;
  return map;
}

// All surfaces, including mirrored versions of the boss, use the same painting.
let pot: CanvasTexture | undefined, users = 0;
export function fired(m: ShaderMaterial): ShaderMaterial {
  if (typeof document === "undefined") return m;
  m.uniforms.uChina = { value: pot ??= china() }; users++;
  function release() {
    m.removeEventListener("dispose",release);
    if (--users === 0) { pot?.dispose(); pot=undefined; }
  }
  m.addEventListener("dispose",release);
  return m;
}
export const PORCELAIN = /* glsl */ `
uniform sampler2D uChina;
const vec3 milk = vec3(.983,.911,.734), cobalt = vec3(.007,.047,.286), gilt = vec3(.96,.54,.08);
vec3 underglaze(vec2 uv,float row) {
  vec2 m = uv;
  m.x += .006*sin(uv.y*10.+uv.x*6.283);
  m.y += .009*sin(uv.x*18.85+uv.y*7.);
  vec3 pigment = texture2D(uChina,vec2(m.x*.5,(row+clamp(1.-m.y,.012,.988))*.25)).rgb;
  float wash = .95+.063*sin(uv.x*18.+sin(uv.y*48.))+.033*sin(uv.y*44.+uv.x*38.);
  return pigment*wash;
}
`;
