/** The last room's photo. Its ten heroes pose in the middle. The other ninety surround them in two rows of enamel pins. */
import { asset } from "../../asset.ts";
import { LEVELS, WORLDS } from "../../worlds/index.ts";
import { TEN } from "../../worlds/slots.ts";

const W = 960, H = 600, COLS = 15, ROWS = 12, RADIUS = 23;
const PAINT = ["#e28d48", "#52c4a9", "#dd7288", "#80addd", "#b698dc"];
const CENTER = { x: 168, y: 105, w: 624, h: 390 };

/** Leave the middle open for the live shot and a gold star at the top and bottom. */
export function pins(room: number) {
  const result = [];
  let level = 0;
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    if (row >= 2 && row < ROWS - 2 && col >= 2 && col < COLS - 2) continue;
    if ((row === 0 || row === ROWS - 1) && col === 7) continue;
    if (level === room * TEN) level += TEN;
    result.push({ level: level++, x: (col + 0.5) * W / COLS, y: (row + 0.5) * H / ROWS });
  }
  return result;
}

/** A missing portrait must never hold up a win. Try the same fallback as the team page. */
async function portrait(name: string, deadline: number): Promise<HTMLImageElement | null> {
  for (const file of [`hero-${name}`, `${name}-1`]) {
    const left = deadline - performance.now(); if (left <= 0) break;
    const image = new Image();
    const loaded = await new Promise<boolean>((done) => {
      const stop = setTimeout(() => { image.removeAttribute("src"); done(false); }, left);
      image.onload = () => { clearTimeout(stop); done(true); };
      image.onerror = () => { clearTimeout(stop); done(false); };
      image.src = asset(`pictures/cast/${file}.webp`);
    });
    if (loaded) return image;
  }
  return null;
}

/** Four photos decode at a time. Only the finished sheet reaches the GPU, in the ordinary photo texture. */
export async function createFinale(room: number, gone: () => boolean) {
  const sheet = document.createElement("canvas"); sheet.width = W; sheet.height = H;
  const g = sheet.getContext("2d")!, slots = pins(room), deadline = performance.now() + 12000;
  g.imageSmoothingQuality = "high";
  const velvet = g.createLinearGradient(0, 0, 0, H);
  velvet.addColorStop(0, "#243750"); velvet.addColorStop(1, "#301e3c");
  g.fillStyle = velvet; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffda83"; g.fillRect(CENTER.x - 4, CENTER.y - 4, CENTER.w + 8, CENTER.h + 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = "42px sans-serif";
  for (const y of [25, H - 25]) g.fillText("★", W / 2, y);
  let next = 0;
  async function paint() {
    while (!gone() && next < slots.length) {
      const { level, x, y } = slots[next++], id = WORLDS[LEVELS[level].world]!.boss;
      const image = await portrait(id, deadline);
      g.save(); g.beginPath(); g.arc(x, y, RADIUS, 0, Math.PI * 2); g.clip();
      const enamel = g.createLinearGradient(x, y - RADIUS, x, y + RADIUS);
      enamel.addColorStop(0, "#fff1bb"); enamel.addColorStop(1, PAINT[level % PAINT.length]);
      g.fillStyle = enamel; g.fill();
      if (image) {
        const size = 45 / Math.max(image.naturalWidth, image.naturalHeight);
        const w = size * image.naturalWidth, h = size * image.naturalHeight;
        g.drawImage(image, x - w / 2, y - h / 2, w, h);
      } else {
        g.fillStyle = "#301e3c"; g.font = "bold 21px sans-serif"; g.fillText(String(level + 1), x, y);
      }
      g.strokeStyle = "#ffda83"; g.lineWidth = 3; g.stroke(); g.restore();
    }
  }
  await Promise.all(Array.from({ length: 4 }, paint));
  return (photo: HTMLCanvasElement) => {
    g.drawImage(photo, CENTER.x, CENTER.y, CENTER.w, CENTER.h);
    return sheet;
  };
}
