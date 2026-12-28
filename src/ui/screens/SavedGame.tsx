import { useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Pic } from "../pic.tsx";
import { Screen, Sounds } from "../parts.tsx";

const HOLD_MS = 2000, STEPS = 16;
type Hold = { source: "pointer"; id: number } | { source: "key"; key: string };
const activationKey = (key: string) => key === "Enter" || key === " ";

function inside(e: PointerEvent<HTMLButtonElement>): boolean {
  const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect();
  return e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom;
}

export function SavedGame({ cleared, onBack, onErase }: { cleared: boolean; onBack(): void; onErase(): void }) {
  const play = useContext(Sounds), safe = useRef<HTMLButtonElement>(null), erase = useRef<HTMLButtonElement>(null);
  const hold = useRef<{ input: Hold; start: number } | null>(null), frame = useRef(0);
  const [progress, setProgress] = useState(0);

  const stop = useCallback(() => {
    hold.current = null;
    cancelAnimationFrame(frame.current);
    setProgress(0);
  }, []);

  const start = (input: Hold) => {
    if (hold.current || document.hidden || !document.hasFocus()) return;
    const start = performance.now();
    hold.current = { input, start };
    const update = (now: number) => {
      if (!hold.current) return;
      const step = Math.max(0, Math.min(STEPS, Math.floor((now - start) * STEPS / HOLD_MS)));
      setProgress(step);
      if (step < STEPS) frame.current = requestAnimationFrame(update);
    };
    frame.current = requestAnimationFrame(update);
  };

  const finish = (valid: boolean) => {
    const ready = hold.current && performance.now() - hold.current.start >= HOLD_MS;
    stop();
    if (ready && valid && !document.hidden && document.hasFocus() && document.activeElement === erase.current) {
      play("star");
      onErase();
    }
  };

  useEffect(() => { safe.current?.focus({ preventScroll: true }); }, [cleared]);
  useEffect(() => {
    const events = new AbortController(), options = { signal: events.signal };
    window.addEventListener("blur", stop, options);
    window.addEventListener("pagehide", stop, options);
    document.addEventListener("visibilitychange", stop, options);
    return () => { events.abort(); cancelAnimationFrame(frame.current); };
  }, [stop]);

  return (
    <Screen name="save-management">
      <div className="save-card" role="dialog" aria-modal="true" aria-labelledby="save-heading" aria-describedby="save-details"
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          if (cleared || (e.target === erase.current && !e.shiftKey)) {
            e.preventDefault();
            safe.current?.focus();
          } else if (e.target === safe.current && e.shiftKey) {
            e.preventDefault();
            erase.current?.focus();
          }
        }}>
        <Pic name={cleared ? "b-check" : "b-erase"} className="save-icon" />
        <h2 id="save-heading">{cleared ? "Saved game cleared" : "Start over?"}</h2>
        <p id="save-details">{cleared ? "You can start a new adventure. Your sound settings are still saved." : "This permanently erases your stars, unlocked pictures, team, checkpoints, and photos on this device. Your sound settings stay."}</p>
        {!cleared && <p className="save-instruction">Hold for 2 seconds, then release to erase.</p>}
        <div className="save-actions">
          <button ref={safe} type="button" className="save-safe" onKeyDown={(e) => { if (e.repeat && e.key === "Enter") e.preventDefault(); }} onClick={() => { play("back"); onBack(); }}>{cleared ? "Back to title" : "Keep my save"}</button>
          {!cleared && <button ref={erase} type="button" className="save-erase" aria-label="Hold to erase saved game"
            style={{ "--hold": progress / STEPS } as CSSProperties}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0 || hold.current) return;
              e.preventDefault();
              e.currentTarget.focus({ preventScroll: true });
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch { return; }
              start({ source: "pointer", id: e.pointerId });
            }}
            onPointerMove={(e) => {
              const input = hold.current?.input;
              if (input?.source === "pointer" && input.id === e.pointerId && (!(e.buttons & 1) || !inside(e))) stop();
            }}
            onPointerUp={(e) => {
              const input = hold.current?.input;
              if (input?.source === "pointer" && input.id === e.pointerId) finish(inside(e) && e.button === 0);
            }}
            onPointerCancel={(e) => {
              const input = hold.current?.input;
              if (input?.source === "pointer" && input.id === e.pointerId) stop();
            }}
            onLostPointerCapture={(e) => {
              const input = hold.current?.input;
              if (input?.source === "pointer" && input.id === e.pointerId) stop();
            }}
            onKeyDown={(e) => {
              if (!activationKey(e.key)) return;
              e.preventDefault();
              if (!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) start({ source: "key", key: e.key });
            }}
            onKeyUp={(e) => {
              if (!activationKey(e.key)) return;
              e.preventDefault();
              const input = hold.current?.input;
              if (input?.source === "key" && input.key === e.key) finish(true);
            }}
            onBlur={stop} onContextMenu={(e) => e.preventDefault()}>
            <span aria-live="polite">{progress === STEPS ? "Release to erase" : "Hold to erase"}</span>
          </button>}
        </div>
      </div>
    </Screen>
  );
}
