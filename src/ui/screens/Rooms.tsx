/** The museum has rooms of ten pictures: the strip with the ten medallions of a room, and the map of all rooms. */
import { useContext, useRef } from "react";
import { asset } from "../../asset.ts";
import { ROOMS, TEN, type Medal, type Room } from "../../game/rooms.ts";
import { mapFor, useField } from "../cards.ts";
import { Press, Screen, Sounds } from "../parts.tsx";
import { Pic, portrait } from "../pic.tsx";
import "../rooms.css";

export const NewTag = ({ className = "" }: { className?: string }) => <span className={`new-tag ${className}`}><Pic now name="tag-new" /><b>NEW</b></span>;
const DISH = { done: "bed-gold", open: "bed", shut: "medal-shut", none: "medal-none" } as const;
/** The boss who was beaten with his stars, the number of a picture that can be played, a lock, a parcel when it is new and not open yet, or only the mark of a thumb where no picture hangs yet. */
const Coin = ({ m, here }: { m: Medal; here: boolean }) => (
  <span className={`coin ${m.state} ${m.isNew ? "fresh" : ""} ${here ? "here" : ""}`} data-at={m.at}>
    <Pic now name={m.isNew && m.state === "shut" ? "parcel" : DISH[m.state]} />
    {m.state === "done" && m.boss && <Pic now name={portrait(m.boss)} className="face" />}{m.state === "open" && <b>{m.at + 1}</b>}
    {m.state === "done" && <span className="pips">{[0, 1, 2].map((i) => <Pic now key={i} name={i < m.stars ? "star-on" : "star-off"} />)}</span>}
    {m.isNew && (m.state === "open" || here) && <NewTag />}
  </span>
);
/** The ten of this room. A finger goes to the nearest one, also while it slides along. */
export function Strip({ room, at, onJump }: { room: Room; at: number; onJump(to: number): void }) {
  const row = useRef<HTMLDivElement>(null), held = useRef(false), there = room.medals.filter((m) => m.state !== "none");
  const slide = (e: React.PointerEvent) => {
    let best = at, near = Infinity; for (const el of row.current!.querySelectorAll<HTMLElement>(".coin:not(.none)")) { const r = el.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < near) { near = d; best = Number(el.dataset.at); } }
    if (best !== at) onJump(best);
  };
  return (
    <div ref={row} className="strip" role="slider" aria-label={`Pictures of room ${room.n + 1}`} aria-valuemin={there[0]?.at + 1} aria-valuemax={there.length + room.n * TEN} aria-valuenow={at + 1}
      onPointerDown={(e) => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); slide(e); }} onPointerMove={(e) => { if (held.current) slide(e); }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }}>
      {room.medals.map((m) => <Coin key={m.at} m={m} here={m.at === at && m.state !== "none"} />)}
    </div>
  );
}

/** Width to height of a room in small, and its greatest width in units (art/ui/rooms.py, `panel`). */
const SHAPE = 520 / 238, BROAD = 130, GAP = 3, DOOR = 21;
/** All rooms on one page, each with its ten pictures in tiny. Behind the last one is a closed door. A tap goes there. */
export function RoomMap({ rooms, here, stars, pals, onRoom, onBack, onSettings }: { rooms: Room[]; /** The room somebody comes from. */ here: number; stars: number; pals: number; onRoom(n: number): void; onBack(): void; onSettings(): void }) {
  const [field, size] = useField(), play = useContext(Sounds), more = rooms.length < ROOMS, unit = size ? parseFloat(getComputedStyle(field.current!).getPropertyValue("--s")) || 5 : 5, { cols, size: wide, door } = size ? mapFor(rooms.length, more, size.w, size.h, SHAPE, BROAD * unit, GAP * unit, DOOR * unit) : { cols: 1, size: 0, door: "none" };
  const shut = door !== "none" && <button type="button" className="more" aria-label="More to come" onClick={() => play("locked")}><Pic now name="more-door" /></button>;
  return (
    <Screen name="rooms">
      <Press pic="b-back" label="Back" size={15} className="corner left" sound="back" onTap={onBack} />
      <Press pic="b-settings" label="Settings" size={15} className="corner right" sound="open" onTap={onSettings} />
      <p className="sums"><Pic now name="star-on" /><b>{stars}</b><Pic now name="pal-1" className="pal" /><b>{pals}</b></p>
      <div ref={field} className="tiles">
        {wide > 0 && <div className={`lot door-${door}`} style={{ "--wide": `${wide}px`, gap: GAP * unit } as React.CSSProperties}><div className="grid" style={{ gap: GAP * unit, width: cols * wide + (cols - 1) * GAP * unit + 1 }}>{rooms.map((r) => (
          <Press key={r.n} pic={`panel-${r.n + 1}`} label={`Room ${r.n + 1}, ${r.won} of ${TEN}`} size={BROAD} main={r.n === here} sound="enter" className={`tile ${r.n === here ? "here" : ""} ${r.won === TEN ? "full" : ""}`} onTap={() => onRoom(r.n)}>
            {r.medals.map((m, i) => m.world && <span key={m.at} className={`mini ${m.state} ${m.isNew ? "fresh" : ""}`} style={{ "--x": i % 5, "--y": Math.floor(i / 5) } as React.CSSProperties}>{m.isNew && m.state === "shut" ? <Pic now name="parcel" /> : <img src={asset(`models/world/small-${m.world}.webp`)} alt="" draggable={false} decoding="async" />}{m.state === "done" && <Pic now name="star-on" />}</span>)}
            <Pic now name={`room-${r.n + 1}`} className="sign" />{r.isNew && <NewTag />}
          </Press>
        ))}{door === "cell" && shut}</div>{door !== "cell" && shut}</div>}
      </div>
    </Screen>
  );
}

/** The finger taps the bow. A child may tap anywhere, including the sign. */
export function Arrival({ many, step, onTap }: { many: number; step: "fly" | "sign" | "open"; onTap(): void }) {
  const count = many === 1 ? "1 new picture" : `${many} new pictures`;
  const label = step === "fly" ? "Skip flight" : step === "sign" ? `${count}. Open` : "Go to the gallery";
  return (
    <Screen name="arrival" shade={false}>
      <button type="button" autoFocus aria-label={label} onClick={onTap} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}>
        {step === "sign" && <>
          <span className="plate"><span>{count}!</span></span>
          <Pic now name="hand-point" className="unwrap" />
        </>}
      </button>
    </Screen>
  );
}
