/** Stencils drawn once at load time. Three tenements share the same paint crew as the fence. */
import { CanvasTexture, SRGBColorSpace } from "three";

const ink = "#130b25", chalk = "#fff7da", lime = "#e7ff41", mint = "#1afccd", cherry = "#fd2156", plum = "#8220e3";
const words = [
  // One silhouette per letter, with a separate highlight pass.
  [
    "M251 92L204 77L177 96L250 121L235 165L94 207L75 148L140 147L180 135L99 109L107 67L192 32L280 41Z",
    "M246 58L322 41L307 126L361 57L394 69L398 130L444 35L505 44L426 188L365 200L350 138L296 198L242 185Z",
    "M465 185L527 48L596 35L539 176Z",
    "M718 75L657 73L619 95L712 110L693 158L560 195L554 146L644 127L555 115L574 64L650 34L747 35Z",
    "M681 190L768 44L830 36L793 97L845 88L880 24L965 37L899 95L934 93L885 132L859 190L793 200L829 133L769 146L752 185Z"
  ],
  [
    "M91 66L234 37Q338 28 284 117L220 181L86 191L148 95ZM170 146L209 131L241 78L202 89Z",
    "M335 43L406 32L342 146L389 124L435 54L495 42L432 163L347 200L268 170Z",
    "M427 182L507 55L575 28L581 116L633 47L692 31L608 188L544 189L536 109L493 195Z",
    "M609 188L710 29L767 44L722 103L833 25L876 52L767 119L838 199L753 189L701 134L668 192Z",
    "M842 136L889 33L958 45L887 141ZM828 151L886 158L864 197L807 190Z"
  ]
];

export function graffiti(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 1024;
  const g = c.getContext("2d")!;
  g.lineCap = "round"; g.lineJoin = "round";
  let seed = 83;
  const next = () => { seed = Math.imul(seed,1664525) + 1013904223 | 0; return (seed >>> 0) / 4294967296; };
  const circle = (x: number, y: number, r: number, color: string) => {
    g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle=color; g.fill();
  };
  const stroke = (p: Path2D, color: string, w: number) => { g.strokeStyle=color; g.lineWidth=w; g.stroke(p); };
  const mark = (line: string, color: string) => { g.fillStyle=color; g.fill(new Path2D(line)); };
  for (let i = 0; i < 3; i++) {
    g.save(); g.translate(0, i*256); g.beginPath(); g.rect(0,0,1024,256); g.clip();
    const base = [cherry,mint,plum][i], accent = [mint,cherry,lime][i];
    // Rolling cloud of overspray. A few rivulets run off its edge.
    for (let j=0;j<90;j++) circle(80+next()*864,64+next()*125,12+next()*56,base);
    for (let j=0;j<34;j++) {
      const x = 100+next()*824, y = 185+next()*68, w = 1+next()*5, color = next()<.6 ? base : ink;
      g.fillStyle=color; g.fillRect(x,130,w,y-130); circle(x+w/2,y,w*.75,color);
    }
    for (let j=0;j<1000;j++) circle(next()*1024,next()*256,.25+next()**6*8,[base,base,accent,ink][j%4]);
    // Arrows flaring outward, dry marker trails, then the white cut line.
    for (const k of [-1,1]) {
      g.save(); g.translate(k===1?0:1024,0); g.scale(k,1);
      const burst = new Path2D("M311 49L93 44L114 15L9 33L89 120L86 89L197 95L32 121L120 145L73 207L314 151Z");
      stroke(burst,ink,21); stroke(burst,chalk,11); g.fillStyle=accent; g.fill(burst);
      mark("M17 235L348 126L110 229L199 184Z",ink);
      g.restore();
    }
    if (i < 2) {
      // The lower edge of each letter has two parallel strokes of a darker paint.
      const letters = words[i].map(d=>new Path2D(d));
      for (const p of letters) stroke(p,chalk,33);
      g.save(); g.translate(4,16);
      for (const p of letters) stroke(p,ink,32);
      for (const p of letters) stroke(p,plum,12);
      g.restore();
      const fill = g.createLinearGradient(0,40,0,188);
      fill.addColorStop(0, i ? lime : "#b0ffff");
      fill.addColorStop(.47, i ? "#ffd02b" : mint);
      fill.addColorStop(.48, i ? "#ff9734" : "#1cbbef");
      fill.addColorStop(1, i ? cherry : "#6050ff");
      for (const p of letters) {
        stroke(p,ink,22); g.fillStyle=fill; g.fill(p,"evenodd");
        g.save(); g.clip(p,"evenodd"); g.globalAlpha=.46;
        for (let y=123;y<215;y+=10) for (let x=(y%20)/2;x<975;x+=11) circle(x,y,1+(y-123)*.035,plum);
        g.globalAlpha=.87; g.translate(1,6); stroke(p,chalk,6); g.restore();
        stroke(p,ink,4);
      }
      stroke(new Path2D("M120 223Q579 172 920 219L829 229"),ink,19);
      stroke(new Path2D("M120 223Q579 172 920 219L829 229"),chalk,7);
    } else {
      // Wings around an orange basketball, for the far ends of the court.
      for (const k of [-1,1]) {
        g.save(); g.translate(512,0); g.scale(k,1);
        const wings = new Path2D("M14 100L389 22L307 98L395 80L234 157L291 161L159 211L28 195Z");
        stroke(wings,chalk,26); stroke(wings,ink,17); g.fillStyle=mint; g.fill(wings);
        mark("M33 150L302 67L116 154L247 124L42 189Z",ink); g.restore();
      }
      circle(512,128,121,ink); circle(512,128,109,chalk); circle(512,128,100,ink); circle(512,128,90,cherry);
      circle(503,117,80,"#ff9017");
      stroke(new Path2D("M419 141L607 115M499 35L525 222M435 77Q561 116 459 205M559 44Q471 125 590 181"),ink,11);
      stroke(new Path2D("M449 103Q462 67 486 64"),chalk,8);
    }
    for (const [x,y,r] of [[91,98,28],[923,162,40],[691,40,31],[341,193,20]]) {
      g.save(); g.translate(x,y); g.scale(r,r);
      mark("M0 -1L.2 -.18L1 0L.2 .14L0 1L-.15 .16L-1 0L-.15 -.16Z",chalk); g.restore();
    }
    g.restore();
  }
  // Last strip. Three pieces for the buildings above the fence, in painted square panels.
  for (let i=0;i<3;i++) {
    g.save(); g.translate(256*i,768); g.beginPath(); g.rect(0,0,256,256); g.clip();
    const base = [cherry,mint,plum][i], accent = [mint,plum,cherry][i];
    for (let j=0;j<130;j++) circle(40+next()*176,48+next()*160,next()*35,base);
    for (let j=0;j<340;j++) circle(next()*256,next()*256,next()**2*3.5,base);
    for (let j=0;j<13;j++) { const x=next()*185+34,y=210+next()*39;
      g.fillStyle=base; g.fillRect(x-1,134,2,y-134); circle(x,y,2,base); }
    mark("M12 100L11 98L201 22L105 77ZM52 182L236 82L149 155L242 145L162 211Z",accent);
    if (i === 0) {
      // A sleepy sun in a crooked crown. Its teeth echo the crest on Hoopzilla's board.
      circle(128,146,95,ink); circle(128,146,88,chalk); circle(128,146,81,ink); circle(128,146,73,"#ffa812");
      const crown = new Path2D("M61 100L37 37L96 65L86 17L142 58L164 9L181 63L228 34L196 90Z");
      stroke(crown,ink,18); g.fillStyle=lime; g.fill(crown);
      mark("M62 95L53 72L116 87L115 63L145 82L165 64L172 78L197 69L192 86Z","#ffb313");
      stroke(new Path2D("M58 107L199 97"),ink,7);
      stroke(new Path2D("M78 126Q90 145 111 124M139 122Q157 141 174 119M96 160Q141 198 166 151"),ink,10);
      for (let j=0;j<3;j++) {
        const p = new Path2D("M16 181Q84 224 139 196T237 183");
        stroke(p,ink,24); stroke(p,j===1?plum:mint,11); g.translate(0,13);
      }
    } else if (i===1) {
      mark("M33 220L40 138L83 162L67 47L118 143L135 71L188 169Z",lime);
      circle(137,118,91,ink); circle(137,118,81,chalk); circle(137,118,73,ink); circle(137,118,66,cherry);
      stroke(new Path2D("M71 105L202 131M124 184L150 52M97 64Q162 121 80 156M194 77Q113 104 177 172"),ink,8);
      stroke(new Path2D("M189 117Q185 91 168 83"),chalk,6);
    } else {
      const cat = new Path2D("M64 201L33 41L97 78L152 75L214 21L202 181Q128 247 64 201Z");
      stroke(cat,chalk,27); stroke(cat,ink,17); g.fillStyle="#ff9145"; g.fill(cat);
      mark("M23 96L224 83L190 146L151 146L124 115L100 154L54 152Z",ink);
      mark("M46 104L73 103L58 125ZM151 98L181 96L154 118Z",mint);
      stroke(new Path2D("M90 170Q108 182 125 164Q140 180 158 166M34 175L77 161M186 165L230 174"),ink,8);
    }
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.flipY = false;
  return t;
}
