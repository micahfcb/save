/** The heroes: the page where five of them are chosen before a level, and the welcome of a new one. */
import { useContext, useEffect, useRef, useState } from "react";
import type { BossId, StarKind } from "../../contract.ts";
import { aimed, chosen, isFull, pagesOf, placed, placesFor } from "../../game/heroes.ts";
import { Pic, filmPictures, portrait, preload } from "../pic.tsx";
import { Plate, Press, Screen, Shelf, Sounds, useSwipe } from "../parts.tsx";
import { Power } from "../Power.tsx";
import { hush, speak } from "../voice.ts";
import { ALL_JOIN, HERO_NAMES, JOINS } from "../words.ts";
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

/** Five places stand below, and one of them is lit. A tap on a card puts that hero into the lit place, and a tap on a place lights it. Without a team all places are empty, and the light goes from one to the next. With more than twelve heroes the cards have pages, and the one with the newest hero is open first. */
export function Picker({ known, team, busy, onTeam, onPlay, onBack }: { known: StarKind[]; /** Who was chosen before. Empty: nobody yet. */ team: StarKind[]; busy: number | null; onTeam(t: StarKind[]): void; onPlay(t: StarKind[]): void; onBack(): void }) {
  const play = useContext(Sounds), say = useSay(), [places, setPlaces] = useState(() => placesFor(team)), [shown, setShown] = useState<StarKind | null>(null), full = isFull(places), pages = pagesOf(known), [page, setPage] = useState(pages.length - 1), cards = pages[Math.min(page, pages.length - 1)];
  const turn = (way: 1 | -1) => { if (pages[page + way]) { play("swipe"); setPage(page + way); return true; } return false; }, swipe = useSwipe(turn);
  // The pictures of this page, then those of its neighbours. The heroes in the places are on any page.
  useEffect(() => { let gone = false; void (async () => { for (const p of [cards, pages[page - 1], pages[page + 1]]) if (p && !gone) await preload(filmPictures(p)); })(); return () => { gone = true; }; }, [page]);
  const pick = (k: StarKind) => {
    const next = placed(places, k);
    setPlaces(next); setShown(k); play(`pick:${k}`); say(HERO_NAMES[k], CALL);
    if (isFull(next)) onTeam(chosen(next));
  };
  return (
    <Screen name="team-page">
      <Press pic="b-back" label="Back" size={15} className="corner left" sound="back" onTap={onBack} />
      <div key={page} className={`cards ${pages.length > 1 ? "paged" : known.length > 8 ? "many" : ""}`} style={{ "--cols": Math.ceil(cards.length / 2) } as React.CSSProperties} {...(pages.length > 1 && swipe)}>
        {cards.map((k) => (
          <Press key={k} pic={places.who.includes(k) ? "bed-gold" : "bed"} label={`${HERO_NAMES[k]} into place ${places.at + 1}`} size={22} sound={null} className={`card ${places.who.includes(k) ? "in" : ""} ${k === shown ? "shown" : ""}`} onTap={() => pick(k)}>
            {k === shown ? <Power who={k} /> : <Pic name={portrait(k)} className="face" />}
            <Pic name="b-check" className="tick" />
            {k === shown && <Plate>{HERO_NAMES[k]}</Plate>}
          </Press>
        ))}
      </div>
      {pages.length > 1 && <>{page > 0 && <Press pic="b-left" label="Heroes before" size={18} className="leafs left" sound={null} onTap={() => turn(-1)} />}{page < pages.length - 1 && <Press pic="b-right" label="More heroes" size={18} className="leafs right" sound={null} onTap={() => turn(1)} />}
        <div className="leaves" aria-hidden="true">{pages.map((_, i) => <i key={i} className={i === page ? "here" : ""} />)}</div></>}
      <Shelf className="places">
        {places.who.map((k, i) => <Press key={i} pic={k ? "bed-gold" : "bed"} label={`Place ${i + 1}: ${k ? HERO_NAMES[k] : "empty"}`} size={i ? 16 : 19} sound="tap" className={`place ${k ? "" : "empty"} ${i === places.at ? "lit" : ""}`} onTap={() => setPlaces(aimed(places, i))}>{k && <Pic key={k} name={portrait(k)} className="face" />}{i === places.at && <><Pic name="ring" className="round" /><Pic name="marker" className="mark" /></>}</Press>)}
        {busy !== null ? <div className="wait"><Coil p={busy} /></div> : <Press pic="go-play" label="Play" size={27} main off={!full} className={full ? "breathes" : ""} sound="enter" onTap={() => { if (full) onPlay(chosen(places)); }} />}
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
