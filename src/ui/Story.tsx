/** What to do, played by small things of clay on a golden dish. The element around it, or itself, names the one that shows: `data-sign`. */
import { Pic } from "./pic.tsx";

export type Sign = "lamp" | "door" | "nose" | "peg" | "wall" | "away";
const STORIES: Record<Sign, React.ReactNode> = {
  lamp: <><Pic name="bed-gold" /><Pic name="lantern" className="off" /><Pic name="lantern-lit" className="lit" /><Pic name="ball" className="ball" /></>,
  door: <><Pic name="bed" /><Pic name="door-post" className="post" /><Pic name="door" className="leaf" /><Pic name="ball" className="ball" /></>,
  nose: <><Pic name="bed" /><Pic name="nose" className="nose" /><Pic name="ball" className="ball" /></>,
  peg: <><Pic name="bed" /><Pic name="nose" className="nose" /><Pic name="peg" className="peg" /><Pic name="ball" className="ball" /></>,
  wall: <><Pic name="bed" /><Pic name="door" className="wall" /><Pic name="letter-b" className="b" /></>,
  away: <><Pic name="bed" className="dish" /><i /><Pic name="lamine" /></>,
};
export const Story = ({ signs, only, className = "" }: { signs: Sign[]; /** Shows this one, whatever is around it. */ only?: Sign; className?: string }) => (
  <span className={`story ${className}`} data-sign={only}>{signs.map((n) => <span key={n} className={`s-${n}`}>{STORIES[n]}</span>)}</span>
);
