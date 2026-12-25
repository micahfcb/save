import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { isShort, isUpright, measureStage, type StageSize } from "./size.ts";
import { Pic, src } from "./pic.tsx";

/** So long the picture "turn your device" stays. The game already lies the right way behind it, also when the device never turns its screen. */
const TURN = 2600;

/** The landscape stage. It also keeps the browser's own gestures away: zoom, selection, long-press menu, pull to refresh. */
export function Stage({ onSize, onTurned, children }: { onSize(s: StageSize): void; /** The device is held upright. */ onTurned(): void; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null), tell = useRef({ onSize, onTurned }), [turn, setTurn] = useState(false);
  tell.current = { onSize, onTurned };

  useLayoutEffect(() => {
    let was = false;
    // Pieces that the style sheet stretches. They come from here, so each has the same address as its preloaded picture.
    for (const n of ["plate", "shelf", "star-on", "star-off", "bed"]) el.current!.style.setProperty(`--${n}`, `url("${new URL(src(n), location.href).href}")`);
    const fit = () => {
      const s = measureStage(), node = el.current!;
      node.style.setProperty("--u", `${s.unit}px`);
      node.style.setProperty("--s", `${s.screenUnit}px`);
      node.style.width = `${s.w}px`; node.style.height = `${s.h}px`;
      node.classList.toggle("turned", s.turned); node.classList.toggle("upright", isUpright(s)); node.classList.toggle("short", !isUpright(s) && isShort(s.h, s.unit));
      tell.current.onSize(s);
      if (s.turned && !was) { setTurn(true); tell.current.onTurned(); }
      if (!s.turned) setTurn(false);
      was = s.turned;
    };
    fit();
    const stop = (e: Event) => e.preventDefault(), zoom = (e: WheelEvent) => { if (e.ctrlKey) e.preventDefault(); };
    const blocked = ["contextmenu", "selectstart", "dragstart", "gesturestart", "dblclick"];
    // The ring of the keyboard shows only to somebody who uses one.
    const keys = (e: Event) => el.current?.classList.toggle("keys", e.type === "keydown");
    addEventListener("keydown", keys, true); addEventListener("pointerdown", keys, true);
    addEventListener("resize", fit);
    for (const type of blocked) document.addEventListener(type, stop);
    document.addEventListener("touchmove", stop, { passive: false });
    document.addEventListener("wheel", zoom, { passive: false });
    return () => {
      removeEventListener("keydown", keys, true); removeEventListener("pointerdown", keys, true);
      removeEventListener("resize", fit);
      for (const type of blocked) document.removeEventListener(type, stop);
      document.removeEventListener("touchmove", stop);
      document.removeEventListener("wheel", zoom);
    };
  }, []);
  useEffect(() => { if (turn) { const t = setTimeout(() => setTurn(false), TURN); return () => clearTimeout(t); } }, [turn]);

  return (
    <div ref={el} className="stage">
      {children}
      {turn && (
        <div className="turn" data-screen="turn" role="img" aria-label="Turn your device" onPointerDown={() => setTurn(false)}>
          <Pic name="bend" className="bend" /><Pic name="tablet" className="tablet" />
        </div>
      )}
    </div>
  );
}
