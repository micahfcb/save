/** The heroes: the page where five of them are chosen before a level, and the welcome of a new one. */
import { useContext, useEffect, useRef, useState } from "react";
import type { BossId, StarKind } from "../../contract.ts";
import { FIVE, chosen, leads, placesFor, tapped } from "../../game/heroes.ts";
import { Pic, portrait } from "../pic.tsx";
import { Plate, Press, Screen, Shelf, Sounds } from "../parts.tsx";
import { Power } from "../Power.tsx";
import { hush, speak } from "../voice.ts";
import { ALL_JOIN, HERO_NAMES, JOINS, STARTS } from "../words.ts";
import { Coil } from "./Menus.tsx";
import "../team.css";

/** Each hero first calls out himself. Then his name is said. */
const CALL = 600, FANFARE = 2300, /** Milliseconds from one hero to the next when many are welcomed. */ EACH = 1900;
/** Says a line in a moment, unless another one comes before it. */
function useSay(): (line: string, wait: number) => void {
  const clock = useRef(0);
  useEffect(() => () => { clearTimeout(clock.current); hush(); }, []);
  return (line, wait) => { clearTimeout(clock.current); clock.current = window.setTimeout(() => speak(line, 0, true), wait); };
}

/** One card for each hero: a tap brings him in or out. Below stand the five. The first one, large and in the gold ring, is the one who is played at the start, and a tap on another one brings that one to the front. A good team stands there from the start, so one tap on the large button is enough. */
export function Picker({ known, team, fresh, busy, onTeam, onPlay, onBack }: { known: StarKind[]; team: StarKind[]; /** Who came last. His film runs first. */ fresh: StarKind; busy: number | null; onTeam(t: StarKind[]): void; onPlay(t: StarKind[]): void; onBack(): void }) {
  const play = useContext(Sounds), say = useSay(), [places, setPlaces] = useState(() => placesFor(team)), [shown, setShown] = useState<StarKind>(fresh);
  const now = chosen(places), few = now.length < 2;
  const tap = (k: StarKind) => {
    const next = tapped(places, k), here = next.who.includes(k), all = chosen(next);
    setPlaces(next); setShown(k); play(`${here ? "pick" : "drop"}:${k}`);
    if (here) say(HERO_NAMES[k], CALL);
    if (all.length > 1) onTeam(all);
  };
  const lead = (k: StarKind) => { const next = leads(places, k), all = chosen(next); setPlaces(next); setShown(k); play(`pick:${k}`); say(`${HERO_NAMES[k]} ${STARTS}`, CALL); if (all.length > 1) onTeam(all); };
  return (
    <Screen name="team-page">
      <Press pic="b-back" label="Back" size={15} className="corner left" sound="back" onTap={onBack} />
      <div className={`cards ${known.length > 8 ? "many" : ""}`}>
        {known.map((k) => (
          <Press key={k} pic={places.who.includes(k) ? "bed-gold" : "bed"} label={HERO_NAMES[k]} size={22} sound={null} className={`card ${places.who.includes(k) ? "in" : ""} ${k === shown ? "shown" : ""}`} onTap={() => tap(k)}>
            {k === shown ? <Power who={k} /> : <Pic name={portrait(k)} className="face" />}
            <Pic name="b-check" className="tick" />
            {k === shown && <Plate>{HERO_NAMES[k]}</Plate>}
          </Press>
        ))}
      </div>
      <Shelf className="places">
        {places.who.map((k, i) => <Press key={i} pic={k ? "bed-gold" : "bed"} label={k ? `${HERO_NAMES[k]} ${i ? "to the front" : STARTS}` : `Free place ${i + 1} of ${FIVE}`} size={i ? 14.5 : 21} sound={null} className={`place ${k ? "" : "empty"} ${i ? "" : "starts"}`} onTap={() => { if (k) lead(k); else play("locked"); }}>{k && <Pic key={k} name={portrait(k)} className="face" />}{!i && k && <><Pic name="ring" className="round" /><Pic name="marker" className="mark" /></>}</Press>)}
        {busy !== null ? <div className="wait"><Coil p={busy} /></div> : <Press pic="go-play" label="Play" size={27} main off={few} className={few ? "" : "breathes"} sound="enter" onTap={() => onPlay(now)} />}
      </Shelf>
    </Screen>
  );
}

/** "He joins your team!" One hero with a fanfare, or, for a save from before, all who were beaten so far, one after the other. */
export function Joined({ who, onDone }: { who: BossId[]; onDone(): void }) {
  const play = useContext(Sounds), say = useSay(), [n, setN] = useState(1), one = who.length === 1, all = n >= who.length;
  useEffect(() => { if (n < who.length) { const t = setTimeout(() => setN(n + 1), n === 1 ? FANFARE + 900 : EACH); return () => clearTimeout(t); } }, [n, who]);
  useEffect(() => {
    const k = who[n - 1];
    play(n === 1 ? `join:${k}` : `pick:${k}`); say(one ? `${HERO_NAMES[k]}! ${JOINS}` : HERO_NAMES[k], n === 1 ? FANFARE : CALL);
  }, [n, one, play, who]);
  return (
    <Screen name="welcome">
      {!one && <div className="before">{who.slice(0, n - 1).map((k) => <span key={k}><Pic name="bed-gold" /><Pic name={portrait(k)} className="face" /></span>)}</div>}
      <figure key={who[n - 1]} className={`new ${one ? "" : "low"}`}><i className="rays" /><Pic name="bed-gold" className="dish" /><Power who={who[n - 1]} /><Plate>{HERO_NAMES[who[n - 1]]}</Plate></figure>
      <Shelf><Plate className="says">{one ? JOINS : ALL_JOIN}</Plate><Press pic="go-next" label="Go on" size={32} main className={all ? "breathes" : ""} sound="tap" onTap={onDone} /></Shelf>
    </Screen>
  );
}
