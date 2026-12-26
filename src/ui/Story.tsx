/** What to do, played by small things of clay on a golden dish. The element around it, or itself, names the one that shows: `data-sign`. */
import type { BossId } from "../contract.ts";
import { ART } from "./bosses/art.ts";
import { Pic } from "./pic.tsx";

export type Sign = "lamp" | "door" | "nose" | "peg" | "wall" | "away" | "tab" | "pull" | "mouth" | "back" | "fall" | "grab" | "pop" | "flop" | "raise" | "cover" | "lift" | "shelter" | "wait" | "close" | "lump" | "pepper" | "fling" | "hole" | "candy" | "thread" | "yarn" | "trick" | "goal" | "lid" | "hit" | "round" | "rub" | "stick" | "bait" | Exclude<News, "sock-2" | "sock-3">;
/** What a boss does more in his second and third round: boss and round. */
export type News = "ghost-2" | "ghost-3" | "word-2" | "word-3" | "pitch-2" | "pitch-3" | "robot-2" | "robot-3" | "sock-2" | "sock-3";
/** Those in the small square film. The sock has films of his own. */
export const ALL_NEWS: Sign[] = ["ghost-2", "ghost-3", "word-2", "word-3", "pitch-2", "pitch-3", "robot-2", "robot-3"];
/** Somebody who gets dizzy: he sways, and two stars go around him. */
export const Dizzy = ({ name, className = "" }: { name: string; className?: string }) => <span className={`dizzy ${className}`}><Pic name={name} /><Pic name="star-on" className="star" /><Pic name="star-on" className="star two" /></span>;
const BOSS = <span className="spelled">{["b", "o", "s", "s"].map((c, i) => <Pic key={i} name={`letter-${c}`} />)}</span>;
const STORIES: Record<Sign, React.ReactNode> = {
  bait: <><span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span><Pic name="bed-gold" /><Pic name="lantern-lit" className="post" /><Pic name="ghost-1" className="him" /><Pic name="lamine" className="me" /></>,
  lamp: <><Pic name="bed-gold" /><Pic name="lantern" className="off" /><Pic name="lantern-lit" className="lit" /><Pic name="ball" className="ball" /></>,
  door: <><Pic name="bed" /><Pic name="door-post" className="post" /><Pic name="door" className="leaf" /><Pic name="ball" className="ball" /></>,
  nose: <><Pic name="bed" /><Pic name="nose" className="nose" /><Pic name="ball" className="ball" /></>,
  peg: <><Pic name="bed" /><Pic name="nose" className="nose" /><Pic name="peg" className="peg" /><Pic name="ball" className="ball" /></>,
  wall: <><Pic name="bed" /><Pic name="door" className="wall" /><Pic name="letter-b" className="b" /></>,
  tab: <><Pic name="bed" /><Dizzy name="crook-sneak" /><Pic name="stand" className="stand" /><Pic name="tab" className="tab" /><Pic name="hand" className="hand" /></>,
  fall: <><Pic name="bed" /><Pic name="pitch-1" className="up" /><Pic name="field" className="field" /><Pic name="stand" className="stand" /><Pic name="tab" className="tab" /><Pic name="hand" className="hand" /></>,
  grab: <><Pic name="bed-gold" /><Pic name="hand" className="hand" /></>,
  flop: <><Pic name="bed" /><Dizzy name="crook-sneak" /><Pic name="card" className="stand" /><Pic name="can-ring" className="tab" /><Pic name="hand" className="hand" /></>,
  pop: <><Pic name="bed" /><Pic name="card" className="stand" /><Dizzy name="crook-sneak" /><Pic name="can-ring" className="tab" /><Pic name="hand" className="hand" /></>,
  raise: <><Pic name="bed" /><Pic name="card" className="stand" /><Pic name="can-ring" className="tab" /><Pic name="hand" className="hand" /></>,
  cover: <><Pic name="bed" /><Pic name="robot-1" className="robot" /><Pic name="card" className="card" /><Pic name="lava" className="lava" /><Pic name="lamine" className="me" /></>,
  wait: <><Pic name="bed" /><Pic name="stand" className="card" /><Pic name="flag" className="pole" /><Pic name="lamine" className="me" /><Pic name="hand" className="hand" /></>,
  close: <><Pic name="bed" /><Pic name="pepper" className="pepper" /><Pic name="lamine" className="me" /></>,
  lift: <><Pic name="bed" /><Pic name="stand" className="stand" /><Pic name="tab" className="tab" /><Pic name="hand" className="hand" /></>,
  shelter: <><Pic name="bed" /><Pic name="pitch-1" className="him" /><Pic name="flag" className="pole" /><Pic name="stand" className="card" /><Pic name="lamine" className="me" /></>,
  lump: <><Pic name="bed" /><Pic name="robot-1" className="robot" /><Pic name="card" className="card" /><Pic name="lump" className="lump" /><Pic name="ball" className="ball" /></>,
  pepper: <><Pic name="bed" /><Pic name="pepper" className="pepper" /><Pic name="ball" className="ball" /></>,
  fling: <><Pic name="bed" /><Dizzy name="crook-sneak" /><Pic name="pepper" className="pepper" /><Pic name="ball" className="ball" /></>,
  hole: <><Pic name="bed" className="dish" /><Pic name="hole" className="rim" /><Pic name="lamine" className="me" /></>,
  candy: <><Pic name="bed" className="dish" /><Pic name="sock-2" className="shut" /><Pic name="sock-1" className="wide" /><Pic name="candy" className="candy" /><Pic name="bomb" className="bomb" /></>,
  thread: <><Pic name="bed" className="dish" /><Pic name="sock-2" className="shut" /><Pic name="sock-1" className="wide" /><Pic name="tie" className="tie" /><Pic name="thread" className="thread" /><Pic name="hand" className="hand" /></>,
  yarn: <><Pic name="bed" className="dish" /><Pic name="hole" className="rim other" /><Pic name="hole" className="rim" /><Pic name="sock-1" className="him" /><Pic name="hole" className="rim front" /><Pic name="yarn" className="ball" /><Pic name="lamine" className="me" /></>,
  trick: <><Pic name="bed" className="dish" /><Pic name="gong" className="gong" /><Pic name="octopus-left" className="him" /><Pic name="gloves" className="gloves" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="she" /><Pic name="hand-point" className="tap" /></>,
  goal: <><Pic name="bed-gold" className="dish" /><Pic name="gong" className="gong" /><Pic name="ball" className="ball" /><Pic name="bomb" className="ball bomb" /></>,
  lid: <><Pic name="bed" className="dish" /><Dizzy name="crook-shield" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="she" /><Pic name="bomb" className="bomb" /></>,
  hit: <><Pic name="bed-gold" className="dish" /><Dizzy name="crook-shield" /><Pic name="ball" className="ball" /><Pic name="bomb" className="ball bomb" /></>,
  round: <><span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span><Pic name="bed" className="dish" /><Pic name="bed-gold" className="dish gold" /><svg className="arc" viewBox="0 0 100 100"><path pathLength={100} d="M50 80A40 15 0 0 0 50 50A40 15 0 0 0 50 80" /></svg><Pic name="chalk-stick" className="chalk" /><Pic name="lamine" className="me" /></>,
  rub: <><span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span><Pic name="bed" className="dish" /><Pic name="doodle" className="old" /><Pic name="doodle" className="line" /><Pic name="lamine" className="me" /></>,
  stick: <><Pic name="bed-gold" className="dish" /><Pic name="paper-wing" className="wing" /><Pic name="candy" className="candy" /><Pic name="bomb" className="bomb" /></>,
  pull: <><Pic name="bed" /><Pic name="flag" className="foot" /><Pic name="flag" className="flag" /><Pic name="hand" className="hand" /></>,
  mouth: <><Pic name="bed" /><Pic name="field" className="field" /><Pic name="ball" className="ball" /></>,
  back: <><Pic name="bed" /><Pic name="field" className="field" /><Pic name="ball" className="ball" /></>,
  "ghost-2": <><Pic name="bed" className="dish" /><Pic name="lamine" className="me" /><Pic name="ghost-1" className="him" /></>,
  "ghost-3": <><Pic name="bed" className="dish" /><Pic name="lantern" className="off" /><Pic name="lantern-lit" className="lit" /><i /><Pic name="ghost-1" className="him" /></>,
  "word-2": <><Pic name="bed" className="dish" /><i /><Pic name="lamine" className="me" />{BOSS}</>,
  "word-3": <><Pic name="bed" className="dish" /><Pic name="door-post" className="post" /><Pic name="door" className="leaf" />{BOSS}</>,
  "pitch-2": <><Pic name="bed" className="dish" /><Pic name="field" className="him" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  "pitch-3": <><Pic name="bed" className="dish" /><Pic name="lamine" className="me" /><Pic name="stand" className="stand" /><Pic name="flag" className="pole" /></>,
  "robot-2": <><Pic name="bed" className="dish" /><Pic name="robot-1" className="him" /><Pic name="card" className="card" /><i /><Pic name="lamine" className="me" /><Pic name="lava" className="rock" /></>,
  "robot-3": <><Pic name="bed" className="dish" /><Pic name="robot-1" className="him" /><Pic name="card" className="card" /><Pic name="lava" className="one" /><Pic name="lava" className="two" /><Pic name="lamine" className="me" /></>,
  away: <><Pic name="bed" className="dish" /><i /><Pic name="lamine" /></>,
};
/** `boss`: the stories of his own file, see `bosses/art.ts`. The display shows one of them by the class `shown`. */
export const Story = ({ signs, only, boss, className = "" }: { signs: Sign[]; /** Shows this one, whatever is around it. */ only?: string; boss?: BossId; className?: string }) => (
  <span className={`story ${className}`} data-sign={only}>{signs.map((n) => <span key={n} className={`s-${n}`}>{STORIES[n]}</span>)}
    {boss && Object.entries(ART[boss]?.signs ?? {}).map(([n, art]) => <span key={`own-${n}`} data-own={n} className={`own s-${boss}-${n}${only === n ? " shown" : ""}`}>{art}</span>)}</span>
);
/** Is it one of the shared stories? */
export const isShared = (sign: string): sign is Sign => sign in STORIES;
