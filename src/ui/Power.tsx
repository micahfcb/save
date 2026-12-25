/** What a hero can do, as a tiny film without a word: he stands on the left, bad guys on the right, and it runs again and again. The times are in power.css. */
import type { StarKind } from "../contract.ts";
import { Pic, portrait } from "./pic.tsx";
import { Dizzy } from "./Story.tsx";
import "./power.css";

const three = (name: string) => [0, 1, 2].map((i) => <Pic now key={i} name={name} className={`shot n${i}`} />);
const PROPS: Partial<Record<StarKind, React.ReactNode>> = {
  lamine: <Pic now name="ball" className="shot" />,
  sprinkle: <><Pic now name="bomb" className="shot" /><Pic now name="candy" className="burst" /></>,
  ghost: <i className="wave" />,
  word: <Pic now name="roll-b" className="shot" />,
  pitch: three("ball"),
  robot: <><Pic now name="splat" className="shot" /><Pic now name="splat" className="burst" /></>,
  sock: <><i className="neck" /><Pic now name="gobble" className="shot" /></>,
  octopus: three("fist"),
  vacuum: <><Pic now name="nozzle" className="shot" />{[0, 1, 2].map((i) => <i key={i} className={`air a${i}`} />)}</>,
  scribble: <Pic now name="crayon-loop" className="shot" />,
  dragon: <><i className="roll" /><i className="curl" /></>,
};
/** Only the ball of Super Lamine is for one of them. */
export const Power = ({ who }: { who: StarKind }) => (
  <span className={`power p-${who}`}>
    {who === "ghost" && <Pic now name="card" className="wall" />}
    <Pic now name={portrait(who)} className="me" />
    {(who === "lamine" ? [0] : [0, 1, 2]).map((i) => <Dizzy key={i} name={["crook-sneak", "crook-dasher", "crook-grabber"][i]} className={`bad b${i}`} />)}
    {PROPS[who]}
  </span>
);
