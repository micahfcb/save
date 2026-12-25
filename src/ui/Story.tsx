/** What to do, played by small things of clay on a golden dish. The element around it, or itself, names the one that shows: `data-sign`. */
import { Pic } from "./pic.tsx";

export type Sign = "lamp" | "door" | "nose" | "peg" | "wall" | "away" | "tab" | "pull" | "mouth" | "back" | "fall" | "grab";
/** Somebody who gets dizzy: he sways, and two stars go around him. */
export const Dizzy = ({ name, className = "" }: { name: string; className?: string }) => <span className={`dizzy ${className}`}><Pic name={name} /><Pic name="star-on" className="star" /><Pic name="star-on" className="star two" /></span>;
const STORIES: Record<Sign, React.ReactNode> = {
  lamp: <><Pic name="bed-gold" /><Pic name="lantern" className="off" /><Pic name="lantern-lit" className="lit" /><Pic name="ball" className="ball" /></>,
  door: <><Pic name="bed" /><Pic name="door-post" className="post" /><Pic name="door" className="leaf" /><Pic name="ball" className="ball" /></>,
  nose: <><Pic name="bed" /><Pic name="nose" className="nose" /><Pic name="ball" className="ball" /></>,
  peg: <><Pic name="bed" /><Pic name="nose" className="nose" /><Pic name="peg" className="peg" /><Pic name="ball" className="ball" /></>,
  wall: <><Pic name="bed" /><Pic name="door" className="wall" /><Pic name="letter-b" className="b" /></>,
  tab: <><Pic name="bed" /><Dizzy name="crook-sneak" /><Pic name="stand" className="stand" /><Pic name="tab" className="tab" /><Pic name="hand" className="hand" /></>,
  fall: <><Pic name="bed" /><Pic name="pitch-1" className="up" /><Pic name="field" className="field" /><Pic name="stand" className="stand" /><Pic name="tab" className="tab" /><Pic name="hand" className="hand" /></>,
  grab: <><Pic name="bed-gold" /><Pic name="hand" className="hand" /></>,
  pull: <><Pic name="bed" /><Pic name="flag" className="foot" /><Pic name="flag" className="flag" /><Pic name="hand" className="hand" /></>,
  mouth: <><Pic name="bed" /><Pic name="field" className="field" /><Pic name="ball" className="ball" /></>,
  back: <><Pic name="bed" /><Pic name="field" className="field" /><Pic name="ball" className="ball" /></>,
  away: <><Pic name="bed" className="dish" /><i /><Pic name="lamine" /></>,
};
export const Story = ({ signs, only, className = "" }: { signs: Sign[]; /** Shows this one, whatever is around it. */ only?: Sign; className?: string }) => (
  <span className={`story ${className}`} data-sign={only}>{signs.map((n) => <span key={n} className={`s-${n}`}>{STORIES[n]}</span>)}</span>
);
