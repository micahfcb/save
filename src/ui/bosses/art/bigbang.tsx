/** The Big Bang without words: two lanterns, the red tab, the scribbles, and the kick that lets the air out. */
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./bigbang.css";

export const art: BossArt = {
  signs: {
    seed: <><Pic name="bed-gold" className="dish" /><Pic name="star-on" className="star" /><Pic name="star-on" className="star two" /><Pic name="star-on" className="star three" /><Pic name="bang-seed" className="seed" /><Pic name="ball" className="ball" /></>,
    lamp: <><Pic name="bang-dark" className="dark" /><Pic name="bang-lamp" className="lit" /><Pic name="bang-dark" className="dark two" /><Pic name="bang-lamp" className="lit two" /><Pic name="ball" className="ball" /></>,
    card: <><Pic name="bang-card" className="card" /><Pic name="bang-tab" className="tab" /><Pic name="hand" className="hand" /></>,
    wipe: <><Pic name="bang-star" className="star" /><Pic name="bang-black" className="black" /><Pic name="lamine" className="me" /><span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span></>,
    push: <><Pic name="bang-full" className="him" /><Pic name="ball" className="ball" /></>,
    loud: <><Pic name="bang-full" className="him" /><Pic name="bang-him" className="cry" /></>,
  },
  film: <><i className="glow" /><Pic name="bang-him" className="him" /><Pic name="bigbang-dizzy" className="daze" /><i className="beam" /><i className="beam two" /><Pic name="bang-dark" className="dark" /><Pic name="bang-lamp" className="lit" /><Pic name="bang-dark" className="dark two" /><Pic name="bang-lamp" className="lit two" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  power: <><i className="ring" /><Pic now name="hero-bigbang" className="shot" /></>,
};
