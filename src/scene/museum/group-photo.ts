/** The group photo at the end of the hall. The game takes it itself (ending.ts), and the app keeps it as a small file in a text. */
import { LinearFilter, LinearMipmapLinearFilter, Texture } from "three";
import type { Tier } from "../../contract.ts";

const WIDE = 960, HIGH = 600, SHARE: Record<Tier, number> = { low: 2 / 3, mid: 2 / 3, high: 1 };

export type GroupPhoto = {
  texture: Texture; bytes: number;
  /** Hangs up a photo that was kept before. Without one, or with a broken one, the frame holds bare linen. */
  load(file: string | null): Promise<void>;
  /** Takes what is on the canvas of the page now. The picture may be squeezed there: here it gets its true shape. */
  take(drawn: HTMLCanvasElement): string;
  dispose(): void;
};

export function createGroupPhoto(tier: Tier, upload: (t: Texture) => void): GroupPhoto {
  const paper = document.createElement("canvas"); paper.width = WIDE * SHARE[tier]; paper.height = HIGH * SHARE[tier]; const g = paper.getContext("2d")!; g.imageSmoothingQuality = "high";
  // Until there is a photo: bare linen.
  const bare = () => { g.fillStyle = "#cdbf9f"; g.fillRect(0, 0, paper.width, paper.height); }; bare(); let newest = 0;
  const texture = new Texture(paper); texture.flipY = false; texture.magFilter = LinearFilter; texture.minFilter = LinearMipmapLinearFilter; texture.generateMipmaps = true; texture.anisotropy = 4;
  const show = () => { texture.needsUpdate = true; upload(texture); };
  show();
  return {
    texture, bytes: paper.width * paper.height * 4 * 4 / 3,
    async load(file) { const mine = ++newest; bare(); show(); if (file) try { const image = new Image(); image.src = file; await image.decode(); if (mine !== newest) return; g.drawImage(image, 0, 0, paper.width, paper.height); show(); } catch (e) { console.warn("The group photo is broken", e); } },
    take(drawn) { newest++; g.drawImage(drawn, 0, 0, paper.width, paper.height); show(); return paper.toDataURL("image/jpeg", 0.82); },
    dispose() { texture.dispose(); },
  };
}
