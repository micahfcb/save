import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./tricky.css";

const dish = <Pic name="bed" className="dish" />;
export const art: BossArt = {
  signs: {
    // He flies over the pillows, and the bad guy behind him runs into them.
    heap: <>{dish}<Pic name="tricky-heap" className="heap" /><Pic name="crook-sneak" className="crook" /><Pic name="lamine" className="me" /></>,
    // The red pillow lies there. He goes to it, and holds it up.
    red: <>{dish}<Pic name="lamine" className="me" /><Pic name="tricky-red" className="pillow" /></>,
    // With the pillow in his hands he goes and stands before the heap. Tricky Tops looks from over there.
    stand: <>{dish}<Pic name="tricky-1" className="far" /><Pic name="tricky-heap" className="heap" /><span className="who"><Pic name="lamine" className="me" /><Pic name="tricky-red" className="pillow" /></span></>,
    // The line is there: a step to the side, and he runs into the heap.
    aside: <>{dish}<i className="line" /><Pic name="tricky-2" className="far" /><Pic name="tricky-heap" className="heap" /><span className="who"><Pic name="lamine" className="me" /><Pic name="tricky-red" className="pillow" /></span></>,
    // A kick, and the flat ones are fat.
    fluff: <>{dish}<Pic name="tricky-flat" className="flat" /><Pic name="tricky-heap" className="heap" /><Pic name="ball" className="ball" /></>,
  },
  // On all fours straight through all three.
  power: <><i className="dust" /><Pic now name="tricky-run" className="shot" /></>,
};
