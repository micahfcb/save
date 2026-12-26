/** The heroes: the page where five of them are chosen before a level, and the welcome of a new one. */
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import type { BossId, StarKind } from "../../contract.ts";
import { aimed, chosen, isFull, placed, placesFor, surprise } from "../../game/heroes.ts";
import { sheetFor, useField } from "../cards.ts";
import { Pic, filmPictures, portrait, preload } from "../pic.tsx";
import { Plate, Press, Screen, Shelf, Sounds, useSwipe } from "../parts.tsx";
import { Power } from "../Power.tsx";
import { hush, speak } from "../voice.ts";
import { ALL_JOIN, HERO_NAMES, JOINS } from "../words.ts";
import { Coil } from "./Menus.tsx";
import { NewTag } from "./Rooms.tsx";
import "../team.css";

/** Each hero first calls out himself. Then his name is said. */
const CALL = 600, FANFARE = 2300, /** Milliseconds from one hero to the next when many are welcomed. */ EACH = 1900;
/** Says a line in a moment, unless another one comes before it. */
function useSay(): (line: string, wait: number) => void {
  const clock = useRef(0);
  useEffect(() => () => { clearTimeout(clock.current); hush(); }, []);
  return (line, wait) => { clearTimeout(clock.current); clock.current = window.setTimeout(() => speak(line, 0, true), wait); };
}

/** The largest card, in units, and from one hero to the next when the dice were thrown, in seconds. */
const CARD = 34, NEXT = 0.12, /** So many stand in the row above whoever is welcomed. */ MANY = 14;
/** Five places stand below, and one of them is lit. A tap on a card puts that hero into the lit place, and a tap on a place lights it. Without a team all places are empty, and the light goes from one to the next. The cards fill the field above: a few are large, many are small, and more than fit on it have pages. */
export function Picker({ known, roster, fresh, team, busy, onTeam, onPlay, onBack }: { known: StarKind[]; /** The same heroes in the order of the cards. */ roster(onePage: boolean): StarKind[]; /** Nobody has flown with them yet. */ fresh: StarKind[]; /** Who was chosen before, place by place. Empty: nobody yet. */ team: (StarKind | null)[]; busy: number | null; /** Every change, also with empty places, so nobody has to begin again. */ onTeam(t: (StarKind | null)[]): void; onPlay(t: StarKind[]): void; onBack(): void }) {
  const play = useContext(Sounds), say = useSay(), [places, setPlaces] = useState(() => placesFor(team)), [shown, setShown] = useState<{ who: StarKind; film: boolean } | null>(null), [thrown, setThrown] = useState(false), /** So many times play was tapped too early. */ [early, setEarly] = useState(0), full = isFull(places);
  const [field, room] = useField(), unit = room ? parseFloat(getComputedStyle(field.current!).getPropertyValue("--s")) || 5 : 5, sheet = room && sheetFor(known.length, room.w, room.h, CARD * unit), one = sheet?.pages === 1;
  // Nobody changes his place while the page is open.
  const order = useMemo(() => (sheet ? roster(one) : []), [!sheet, one]), pages = sheet ? Array.from({ length: sheet.pages }, (_, i) => order.slice(i * sheet.each, (i + 1) * sheet.each)) : [], [at, setAt] = useState(0), page = Math.min(at, Math.max(0, pages.length - 1)), cards = pages[page] ?? [];
  const go = (to: number) => { if (to === page || !pages[to]) return false; play("swipe"); setAt(to); return true; }, swipe = useSwipe((way) => go(page + way));
  // The portraits of this page, then those of its neighbours.
  useEffect(() => { let gone = false; void (async () => { for (const p of [cards, pages[page + 1], pages[page - 1]]) if (p && !gone) await preload(p.map((k) => portrait(k))); })(); return () => { gone = true; }; }, [page, pages.length]);
  const pick = (k: StarKind) => {
    const next = placed(places, k);
    setPlaces(next); setThrown(false); setShown({ who: k, film: false }); play(`pick:${k}`); say(HERO_NAMES[k], CALL);
    void preload(filmPictures([k])).then(() => setShown((s) => (s?.who === k ? { who: k, film: true } : s)));
    setEarly(0); onTeam(next.who);
  };
  const roll = () => { const next = surprise(known); setPlaces({ who: next, at: 0 }); setThrown(true); setShown(null); play("star"); onTeam(next); };
  return (
    <Screen name="team-page">
      <Press pic="b-back" label="Back" size={15} className="corner left" sound="back" onTap={onBack} />
      <Press pic="b-dice" label="Surprise team" size={15} className="corner right dice" sound={null} onTap={roll} />
      <div ref={field} className={`roster ${known.length > 1 && !one ? "paged" : ""}`} {...(!one && swipe)}>
        {sheet && <div key={page} className="cards" style={{ width: sheet.cols * sheet.size + (sheet.cols - 1) * sheet.gap, gap: sheet.gap, "--card": `${sheet.size}px` } as React.CSSProperties}>
          {cards.map((k) => (
            <Press key={k} pic={places.who.includes(k) ? "bed-gold" : "bed"} label={`${HERO_NAMES[k]} into place ${places.at + 1}`} size={22} sound={null} className={`card ${places.who.includes(k) ? "in" : ""} ${k === shown?.who ? "shown" : ""}`} onTap={() => pick(k)}>
              {k === shown?.who && shown.film ? <Power who={k} /> : <Pic now name={portrait(k)} className="face" />}
              <Pic name="b-check" className="tick" />
              {fresh.includes(k) && k !== shown?.who && <NewTag />}
              {k === shown?.who && <Plate>{HERO_NAMES[k]}</Plate>}
            </Press>
          ))}
        </div>}
      </div>
      {pages.length > 1 && <>{page > 0 && <Press pic="b-left" label="Heroes before" size={16} className="leafs left" sound={null} onTap={() => go(page - 1)} />}{page < pages.length - 1 && <Press pic="b-right" label="More heroes" size={16} className="leafs right" sound={null} onTap={() => go(page + 1)} />}
        <div className="leaves">{pages.map((p, i) => <button type="button" key={p[0]} aria-label={`Page ${i + 1}`} className={`coin ${i === page ? "here" : ""}`} onClick={() => go(i)}><Pic now name={i === page ? "bed-gold" : "bed"} /><Pic now name={portrait(p[0])} className="face" /></button>)}</div></>}
      <Shelf className="places">
        {places.who.map((k, i) => <Press key={i} pic={k ? "bed-gold" : "bed"} label={`Place ${i + 1}: ${k ? HERO_NAMES[k] : "empty"}`} size={i ? 16 : 19} sound="tap" className={`place ${k ? "" : "empty"} ${i === places.at ? "lit" : ""} ${i === places.at && early ? (early % 2 ? "asks" : "asks again") : ""}`} onTap={() => setPlaces(aimed(places, i))}>{k && <Pic now key={k} name={portrait(k)} className="face" style={thrown ? { animationDelay: `${i * NEXT}s` } : undefined} />}{i === places.at && <><Pic name="ring" className="round" /><Pic name="marker" className="mark" /></>}</Press>)}
        {busy !== null ? <div className="wait"><Coil p={busy} /></div> : <Press pic="go-play" label="Play" size={27} main off={!full} className={full ? "breathes" : ""} sound="enter" onOff={() => setEarly(early + 1)} onTap={() => onPlay(chosen(places))} />}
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
      {!one && <div className="before">{/* The last ones who were welcomed. More would be too small to be seen. */}{who.slice(Math.max(0, n - 1 - MANY), n - 1).map((k) => <span key={k}><Pic name="bed-gold" /><Pic name={portrait(k)} className="face" /></span>)}</div>}
      <figure key={who[n - 1]} className={`new ${one ? "" : "low"}`}><i className="rays" /><Pic name="bed-gold" className="dish" /><Power who={who[n - 1]} /><Plate>{HERO_NAMES[who[n - 1]]}</Plate></figure>
      <Shelf><Plate className="says">{one ? JOINS : ALL_JOIN}</Plate><Press pic="go-next" label="Go on" size={32} main className={all ? "breathes" : ""} sound="tap" onTap={onDone} /></Shelf>
    </Screen>
  );
}
