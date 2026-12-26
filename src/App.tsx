/** The way through the game: title, museum, level, win or loss. One view at most stands on top of the picture. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Audio, BossId, Game, GameEvent, Scene, StarKind, Tier } from "./contract.ts";
import { STEP } from "./contract.ts";
import { createBack } from "./game/back.ts";
import { LANDED, begunTeam, flown, isFreshHero, joinsNow, knownOf, mustPick, newcomers, rosterOf, teamOf, withPlaces } from "./game/heroes.ts";
import { createControls, type Controls } from "./game/input.ts";
import { createLoop, type Loop } from "./game/loop.ts";
import { erasePhoto, loadPhoto, saveFirst, savePhoto } from "./game/photo.ts";
import { added, afterLoss, afterWin, arrivals, erased, goalsFor, isFinale, isNew, isOpen, keyOf, levelAfter, loadProgress, nextLevel, openLevels, places, reached, settled, setupFor, starsOf, tallyOf, welcomed, type Goals, type Progress, type Tally } from "./game/progress.ts";
import { LADDER, createPace, firstStep, thisDevice } from "./game/quality.ts";
import { doorOf, roomOf, roomsOf } from "./game/rooms.ts";
import { loadRules } from "./sim/bosses/index.ts";
import { createGame } from "./sim/index.ts";
import { loadArt } from "./ui/bosses/art.ts";
import { Hud } from "./ui/hud/Hud.tsx";
import { palFace, type HudHandle, type Lesson } from "./ui/hud/view.ts";
import { MENU, PLAY, facesOf, filmPictures, picturesOf, preload, showLate, showWorld, teamPictures } from "./ui/pic.tsx";
import { Sounds } from "./ui/parts.tsx";
import { Broken, Coil, Gallery, Lost, Pause, Photo, Settings, Title, Won } from "./ui/screens/Menus.tsx";
import { RoomMap } from "./ui/screens/Rooms.tsx";
import { Joined, Picker } from "./ui/screens/Team.tsx";
import { stageSize, stageUnit, toStage, type StageSize } from "./ui/size.ts";
import { Stage } from "./ui/Stage.tsx";
import { allowVoice, hush, speak } from "./ui/voice.ts";
import { EVERYBODY, NEW_PICTURE, WORLD_NAMES, tipFor, type Tip } from "./ui/words.ts";
import { COMING, LEVELS, WORLDS } from "./worlds/index.ts";

export type AppProps = { makeScene(canvas: HTMLCanvasElement, tier: Tier): Promise<Scene>; makeAudio(): Promise<Audio> };
/** `team`: five heroes are chosen for this level. `joined`: new heroes are welcomed, and then it goes on with `then`. */
type View = { at: "team"; index: number } | { at: "joined"; who: BossId[]; then: View } | { at: "title" | "gallery" | "rooms" | "photo" | "ending" | "enter" | "play" | "pause" | "broken" } | { at: "lost"; tip: Tip; first: StarKind } | { at: "won"; first: StarKind; goals: Goals; joined: string[] };

/** Seconds of the end of a level before its page comes: the slam and the cheering are the reward. */
const SHOW_WIN = 3.2, SHOW_LOSS = 1.5;
/** So early no press skips a view, because it may still belong to the last throw. */
const NO_SKIP = 0.6;
/** The button of a gamepad that pauses. */
const START = 9;
/** A graphics card that has not come back by then does not come back. */
const CARD = 7000;
/** The ending begins again when the graphics card was lost in it, but not for ever. */
const TRIES = 3;

export function App({ makeScene, makeAudio }: AppProps) {
  const canvas = useRef<HTMLCanvasElement>(null), hud = useRef<HudHandle>(null);
  const [progress, setProgress] = useState(() => settled(loadProgress())), now = useRef(progress);
  const [view, setView] = useState<View>({ at: "title" }), viewNow = useRef(view); viewNow.current = view;
  const [settings, setSettings] = useState(false), [ready, setReady] = useState(0), [busy, setBusy] = useState<number | null>(null), [dark, setDark] = useState(false);
  const [at, setAt] = useState(() => nextLevel(progress)), [photo, setPhoto] = useState(loadPhoto);
  const g = useRef({
    scene: null as Scene | null, audio: null as Audio | null, controls: null as Controls | null, loop: null as Loop | null, game: null as Game | null,
    index: 0, building: -1, base: { tricks: 0, turned: 0 } as Tally, joined: [] as string[], asked: 0, step: Math.min(LADDER.length - 1, progress.quality ?? firstStep(thisDevice())), dark: false, over: 0, /** What the first seconds do not need: null while nobody asked for it. */ /** A press while the player only watches: the end of a wave, or the win. */ press: false, later: null as Promise<void> | null, whole: false, held: false, /** The heroes of the ending are on their way. */ gathers: false, /** The very first level: only what it needs is loaded. */ first: false,
  }).current;

  const keep = useCallback((p: Progress) => { now.current = p; setProgress(p); saveFirst(p); }, []);
  const sound = useCallback<Audio["ui"]>((s) => g.audio?.ui(s), [g]);

  /** Nobody has played here yet. Then the boss and the pictures of later pages come while the first wave runs, so the game begins sooner. */
  const firstPlay = useCallback(() => !Object.keys(now.current.levels).length && !now.current.begun, []);
  const later = useCallback((): Promise<void> => {
    if (g.later) return g.later;
    const mine: Promise<void> = Promise.all([g.scene?.later?.(!g.first), showLate(true)]).then(() => { if (g.later === mine) g.whole = true; }, (e) => { if (g.later === mine) g.later = null; throw e; });
    return g.later = mine;
  }, [g]);

  /** Size and richness of the picture. */
  const fit = useCallback((s: StageSize = stageSize()) => { const q = LADDER[g.step]; g.scene?.resize(s.w, s.h, Math.min(s.ratio, q.sharp)); if (g.loop && !g.loop.running) g.loop.frame(0); }, [g]);
  const lighter = useCallback(() => {
    if (g.step >= LADDER.length - 1) return;
    g.step++; g.scene?.setTier(LADDER[g.step].tier); fit(); keep({ ...now.current, quality: g.step });
  }, [fit, g, keep]);

  /** Stops the clock: pause, a window without the focus, a hidden page, a lost picture. */
  const rest = useCallback(() => {
    const { loop, game } = g;
    if (!loop?.running) return;
    loop.run(false); g.controls!.release(); hush();
    if (game!.state.phase === "won" || game!.state.phase === "lost") return; // the end goes on by itself when the player is back
    g.controls!.live = false; g.audio?.pause(true); setView({ at: "pause" });
  }, [g]);
  const goOn = useCallback(() => { if (g.dark || !g.loop) return; g.audio?.pause(false); setView({ at: "play" }); g.controls!.live = true; g.loop.run(true); }, [g]);

  /** On a slow line the boss may be on his way when his moment comes. Then the game waits for him. */
  const hold = useCallback(async () => {
    const mine = g.asked, gone = () => mine !== g.asked;
    g.held = true; g.loop!.run(false); setBusy(0.5);
    try { await later(); } catch (e) { console.warn("The boss did not come", e); if (!gone()) { g.held = false; setBusy(null); setView({ at: "broken" }); } return; }
    if (gone()) return;
    g.held = false; setBusy(null); g.loop!.run(true);
    if (document.hidden) rest();
  }, [g, later, rest]);

  const endLevel = useCallback(() => { g.asked++; g.building = -1; g.held = false; g.loop?.dispose(); g.loop = null; g.game = null; if (g.controls) { g.controls.carrying = false; g.controls.live = false; g.controls.release(); } g.audio?.pause(false); hush(); setBusy(null); }, [g]);

  const onEvent = useCallback((e: GameEvent) => {
    const s = g.game!.state;
    if (e.type === "joined") { const u = s.units.find((x) => x.id === e.unit); if (u) g.joined.push(palFace(u.look)); }
    // The place where a new try begins is saved here, so also a page that is closed in the middle comes back to it.
    if (e.type === "wave" || (e.type === "boss" && s.boss && now.current.begun?.bossStage !== s.boss.stage)) keep(reached(now.current, g.index, s, added(g.base, s.score)));
    if (e.type === "won") keep(afterWin(now.current, g.index, goalsFor(added(g.base, s.score)), s.units.filter((u) => u.kind === "pal").length));
    if (e.type === "lost") keep(afterLoss(now.current, g.index)); // the failed wave is played again, so it does not count for the stars
    if (e.type === "boss" && !g.whole) void hold();
    // The other artworks have to hang there when he is in jail.
    if (e.type === "boss" && g.first && g.whole) { g.first = false; g.scene?.later?.().catch(() => { g.first = true; }); }
    if (e.type === "won" || e.type === "lost") { g.controls!.live = false; g.controls!.carrying = false; g.controls!.release(); }
  }, [g, hold, keep]);

  /** The museum as it is now. */
  const hall = useCallback((selected: number, file: string | null) => { const p = now.current, open = openLevels(p); return { selected, unlocked: open.filter(Boolean).length, open, stars: LEVELS.map((l) => starsOf(p, l)), pals: p.pals, ...(file && { photo: file }) }; }, []);
  /** The ending: all heroes leap out of their pictures for a group photo. Nobody can leave it, but any press goes to the flash. The photo then hangs in the last place of the hall. */
  const ending = useCallback(async () => {
    if (viewNow.current.at === "ending") return;
    endLevel();
    const mine = g.asked, gone = () => mine !== g.asked, scene = g.scene!;
    let file: string | null = null;
    setView({ at: "ending" }); viewNow.current = { at: "ending" }; g.audio?.place("gallery");
    try {
      for (let i = 0; i < TRIES && !file && !gone(); i++) {
        scene.showMuseum(hall(LEVELS.length - 1, null), "gallery"); g.gathers = true; setBusy(0);
        await scene.prepareEnding?.((p) => { if (!gone()) setBusy(p); });
        g.gathers = false; if (gone()) return;
        setBusy(null);
        // Whoever closes the page before the flash sees it again the next time. The progress is saved first: it is worth more than the photo.
        await scene.playEnding?.((f) => { file = f; keep({ ...now.current, ended: LEVELS.length }); if (!savePhoto(f)) console.warn("No room for the photo"); setPhoto(f); });
      }
    } catch (e) { console.warn("The ending could not be shown", e); }
    g.gathers = false; if (gone()) return;
    setBusy(null); setAt(file ? places() : nextLevel(now.current)); setView({ at: "gallery" });
  }, [endLevel, g, hall, keep]);
  /** Every way into the hall leads over here, because the ending may be waiting there. */
  const show = useCallback((v: View) => { if (v.at === "gallery" && isFinale(now.current) && g.scene?.playEnding) void ending(); else { if (v.at === "gallery") { const come = arrivals(now.current); if (come.length) { speak(NEW_PICTURE); setAt(LEVELS.indexOf(come[0])); keep(welcomed(now.current)); } } setView(v); } }, [ending, g, keep]);

  /** Whoever has joined and was not welcomed yet comes first: after the win, and once for a save from before. */
  const greet = useCallback((then: View) => {
    const who = then.at === "lost" ? [] : newcomers(now.current);
    if (!who.length) { show(then); return; }
    void preload(filmPictures(who)).then(() => { const old = now.current.met ?? []; keep({ ...now.current, met: [...old, ...who.filter((k) => !old.includes(k))] }); setView({ at: "joined", who, then }); });
  }, [keep, show]);

  /** Builds a level and begins it. `jump`: through the canvas, from the museum. */
  const start = useCallback(async (index: number, how: { jump?: boolean; harder?: boolean } = {}) => {
    if (g.building === index) return; // quick taps that came before the page changed
    endLevel(); g.building = index;
    const mine = g.asked, gone = () => mine !== g.asked, scene = g.scene!;
    g.index = index; g.base = tallyOf(now.current, index); g.joined = []; g.over = 0; g.press = false;
    setBusy(0);
    const first = g.first = firstPlay();
    const setup = setupFor(now.current, index, (Date.now() % 1e6) | 0, how.harder); if (setup.team) keep(flown(now.current, setup.team));
    g.audio?.place(setup.world); // before the picture is built, so both are ready together
    let game: Game;
    try {
      await Promise.all([loadRules(WORLDS[setup.world]!.boss), scene.prepareLevel(setup, (p) => { if (!gone()) setBusy(p); }), preload(first ? PLAY : [...PLAY, ...picturesOf(setup.world), ...facesOf(WORLDS[setup.world]!.boss), ...teamPictures(setup.team ?? [])]), first ? null : loadArt([WORLDS[setup.world]!.boss])]);
      game = createGame(setup);
      showWorld(setup.world);
      g.later = null; g.whole = false;
      if (!first) await later();
    } catch (e) { if (gone()) return; console.warn("This level could not be built", e); g.building = -1; setBusy(null); setView({ at: "broken" }); return; }
    if (gone()) return;
    g.game = game;
    const pace = createPace(), controls = g.controls!, anyPress = () => { const p = game.state.phase; if (p === "release" || p === "won") g.press = true; };
    if (how.jump) { setView({ at: "enter" }); await scene.enter(); if (gone()) return; }
    setBusy(null); g.building = -1;
    g.loop = createLoop({
      game, onEvent,
      read: () => {
        const input = controls.read(scene.camera()), place = controls.takePick(), pad = controls.padPress();
        if (pad >= 0 && pad !== START) anyPress();
        if (place !== null) input.pick = game.state.team?.[place] ?? null;
        if (input.pick != null && input.pick !== game.state.active && !now.current.pick) keep({ ...now.current, pick: true });
        // The buttons are hidden at the end of a wave, so a press anywhere is the press of the button that ends it.
        if (game.state.phase !== "release") return input;
        const press = g.press; g.press = false;
        return { ...input, action: press, grab: false, swap: false, pick: null };
      },
      stepped(s) {
        const hero = s.units.find((u) => u.id === s.active);
        controls.carrying = hero?.act === "spin";
        if (s.phase !== "won" && s.phase !== "lost") return;
        const was = g.over; g.over = g.press && s.phase === "won" && was > (joinsNow(s) ? LANDED : NO_SKIP) ? Math.max(was, SHOW_WIN) + STEP : was + STEP; g.press = false;
        const show = s.phase === "won" ? SHOW_WIN : SHOW_LOSS;
        if (was < show && g.over >= show) greet(s.phase === "won" ? { at: "won", first: s.setup.team?.[0] ?? "lamine", goals: goalsFor(added(g.base, s.score)), joined: g.joined.slice() } : { at: "lost", first: s.setup.team?.[0] ?? "lamine", tip: tipFor(s.turnedBy, (now.current.losses[keyOf(LEVELS[index])] ?? 1) - 1, s) });
      },
      draw(dt, state, events, alpha) {
        scene.frame(dt, state, events, alpha); hud.current?.frame(state, events); g.audio?.frame(dt, state, events, scene.camera());
        if (events.some((e) => e.type === "waveDone") && pace.calm()) lighter();
        if (!g.later && state.phase === "wave" && state.phaseT > 1.2) later().catch(() => {}); // the boss asks again
      },
      onPace(ms) { if (pace.down(ms)) lighter(); },
    });
    controls.live = true; setView({ at: "play" });
    if (document.hidden || !document.hasFocus() && !import.meta.env.DEV) { g.loop.frame(0); controls.live = false; setView({ at: "pause" }); } else g.loop.run(true);
  }, [endLevel, firstPlay, g, greet, keep, later, lighter, onEvent]);

  const museum = useCallback((to: "title" | "gallery", index?: number) => {
    endLevel(); setSettings(false);
    if (index !== undefined) setAt(index);
    g.audio?.place(to); show({ at: to });
  }, [endLevel, g, show]);

  /** Into a level from the museum. With more than five heroes the team is chosen first. */
  const enter = useCallback((index: number) => {
    if (!mustPick(now.current)) { void start(index, { jump: true }); return; }
    void preload(teamPictures(teamOf(now.current))); setView({ at: "team", index });
  }, [start]);

  // The picture and the sound come after the first view, because they are the biggest part of the code.
  useEffect(() => {
    let gone = false;
    const c = canvas.current!;
    g.controls = createControls({ area: c.parentElement!, unit: () => stageUnit(), toStage, size: stageSize, onPause: rest });
    void (async () => {
      try {
        const scene = await makeScene(c, LADDER[g.step].tier);
        if (gone) { scene.dispose(); return; }
        g.scene = scene; fit();
        const museum = scene.prepareMuseum((p) => { if (!gone) setReady(Math.min(0.99, p)); });
        await Promise.all([firstPlay() ? museum : museum.then(() => later()), preload(MENU)]);
        if (!gone) setReady(1);
      } catch (e) { console.warn("The museum could not be built", e); if (!gone) setView({ at: "broken" }); }
    })();
    makeAudio().then((a) => { if (gone) return; g.audio = a; a.setVolumes(now.current.volumes); a.place("title"); }).catch((e) => console.warn("No sound", e));
    return () => { gone = true; g.loop?.dispose(); g.loop = null; g.controls?.dispose(); g.scene?.dispose(); g.scene = null; };
  }, [firstPlay, fit, g, later, makeAudio, makeScene, rest]);

  // The museum is drawn here. In a level the loop draws.
  const { at: page } = view, welcome = view.at === "joined" && view.then.at === "won", inMuseum = page === "title" || page === "gallery" || page === "rooms" || page === "photo" || page === "ending" || page === "team" || (page === "joined" && !welcome) || page === "enter";
  useEffect(() => {
    if (!inMuseum || ready < 1) return;
    let id = 0, last = performance.now();
    const tick = (t: number) => {
      id = requestAnimationFrame(tick);
      const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t;
      if (g.dark) return;
      const at = viewNow.current.at;
      if ((g.controls?.padPress() ?? -1) >= 0 && (at === "enter" || at === "ending")) g.scene?.skip();
      const state = at === "enter" ? g.game?.state ?? null : null;
      g.scene?.frame(dt, state, [], 1); g.audio?.frame(dt, null, []);
      // At second 0 the sound makes the voices of all heroes, before they are needed.
      g.audio?.ending?.(g.gathers ? 0 : g.scene?.ending?.() ?? -1);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [g, inMuseum, ready]);
  useEffect(() => {
    if (ready < 1 || !inMuseum || page === "enter" || page === "ending") return;
    g.scene?.showMuseum(hall(at, photo), page === "title" ? "title" : "gallery");
  }, [at, g, hall, inMuseum, page, photo, progress, ready]);

  // Every other page needs its pictures now.
  useEffect(() => { if (settings || (page !== "title" && page !== "enter" && page !== "play")) { void showLate(false); if (page === "gallery") g.scene?.later?.().catch(() => {}); } }, [g, page, settings]);

  useEffect(() => { g.audio?.setVolumes(progress.volumes); allowVoice(progress.volumes.voice); }, [g, progress.volumes]);

  /** The back button of the browser: pause in a level, one page back everywhere else. False on the title: there the browser may leave. */
  const back = useRef<() => boolean>(() => false);
  back.current = () => {
    if (settings) { setSettings(false); return true; }
    if (page === "title") return false;
    if (page === "ending") { g.scene?.skip(); return true; }
    if (page === "photo" || page === "rooms") { setView({ at: "gallery" }); return true; }
    if (page === "play") rest(); else if (page === "pause") goOn(); else if (page === "gallery") museum("title"); else if (page === "joined") { if (viewNow.current.at === "joined") show(viewNow.current.then); } else if (page !== "enter") museum("gallery");
    return true;
  };
  useEffect(() => {
    const c = canvas.current!, steps = createBack(() => back.current());
    const wake = () => { g.audio?.unlock(); };
    const awake = () => { if (document.hidden) rest(); else if (g.loop && !g.loop.running && !g.dark && !g.held && viewNow.current.at !== "pause" && viewNow.current.at !== "broken") g.loop.run(true); };
    const esc = (e: KeyboardEvent) => { if (e.code === "Escape" && !g.controls!.live && !e.repeat && viewNow.current.at !== "title") back.current(); };
    const skip = (e: Event) => { if (viewNow.current.at === "enter" || (viewNow.current.at === "ending" && !(e instanceof KeyboardEvent && e.repeat))) g.scene?.skip(); else if (viewNow.current.at === "play" && !(e instanceof KeyboardEvent && (e.repeat || e.code === "Escape"))) { const p = g.game?.state.phase; g.press = p === "release" || p === "won"; } };
    let wait = 0;
    const lost = (e: Event) => { e.preventDefault(); g.dark = true; setDark(true); rest(); g.loop?.run(false); clearTimeout(wait); wait = window.setTimeout(() => setView({ at: "broken" }), CARD); };
    const restored = async () => {
      clearTimeout(wait);
      try {
        await g.scene!.prepareMuseum();
        if (g.game) { await g.scene!.prepareLevel(g.game.state.setup); g.later = null; await later(); }
        g.dark = false; setDark(false); fit(); g.loop?.frame(0); awake();
      } catch (err) { console.warn("The picture did not come back", err); setView({ at: "broken" }); }
    };
    // For a finger, only the end of a tap allows sound. For a mouse and a key, the start does.
    const taps = ["pointerdown", "pointerup", "click", "keydown"] as const;
    // In the capture phase, so the sound is awake before the button that was tapped asks for its click.
    for (const t of taps) addEventListener(t, wake, true);
    addEventListener("pointerdown", skip); addEventListener("keydown", skip); addEventListener("keydown", esc); addEventListener("blur", rest); addEventListener("focus", awake); document.addEventListener("visibilitychange", awake); addEventListener("pagehide", rest);
    c.addEventListener("webglcontextlost", lost); c.addEventListener("webglcontextrestored", restored);
    return () => {
      steps.dispose(); clearTimeout(wait);
      for (const t of taps) removeEventListener(t, wake, true);
      removeEventListener("pointerdown", skip); removeEventListener("keydown", skip); removeEventListener("keydown", esc); removeEventListener("blur", rest); removeEventListener("focus", awake); document.removeEventListener("visibilitychange", awake); removeEventListener("pagehide", rest);
      c.removeEventListener("webglcontextlost", lost); c.removeEventListener("webglcontextrestored", restored);
    };
  }, [fit, g, later, rest]);

  // The screen stays on while somebody plays with few touches.
  useEffect(() => {
    if (page !== "play" || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | null = null, gone = false;
    navigator.wakeLock.request("screen").then((l) => { if (gone) void l.release(); else lock = l; }).catch(() => {});
    return () => { gone = true; void lock?.release().catch(() => {}); };
  }, [page]);

  // For scripted checks in the browser: only on the development server.
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { __save: { g, start, now, keep, setView, museum, lighter, view: () => viewNow.current } }); }, [g, keep, lighter, museum, start]);

  useEffect(() => { if (import.meta.env.DEV) void import("./dev/lab.ts"); }, []);

  const parts = useMemo(() => ({
    world: () => WORLDS[g.game!.state.setup.world]!, controls: () => g.controls, project: (p: [number, number, number]) => g.scene?.project(p) ?? null, camera: () => g.scene?.camera() ?? 0, eye: () => g.scene?.eye?.() ?? null, onPause: rest,
    knows: (what: Lesson) => !!now.current[what], learned: (what: Lesson) => { if (!now.current[what]) keep({ ...now.current, [what]: true }); },
  }), [g, keep, rest]);

  const level = LEVELS[at], atPhoto = !!photo && at === places(), finale = isFinale(progress), rooms = roomsOf(progress), room = rooms[roomOf(at)], first = !Object.keys(progress.levels).length, after = levelAfter(progress, g.index);
  const spot = atPhoto ? { name: EVERYBODY, stars: [], state: "photo" as const } : level ? { name: WORLD_NAMES[level.world], stars: progress.levels[keyOf(level)] ?? [false, false, false], state: isOpen(progress, at) ? "open" as const : "locked" as const }
    : { name: WORLD_NAMES[COMING[at - LEVELS.length]], stars: [], state: "covered" as const };
  const inLevel = page === "play" || page === "pause" || page === "won" || page === "lost" || welcome;
  return (
    <Sounds.Provider value={sound}>
      <Stage onSize={fit} onTurned={rest}>
        <canvas ref={canvas} className={dark || ready < 1 ? "dark" : ""} />
        {inLevel && <Hud key={LEVELS[g.index].world} ref={hud} parts={parts} away={page !== "play"} boss={WORLDS[LEVELS[g.index].world]?.boss} />}
        {settings ? <Settings volumes={progress.volumes} onVolumes={(volumes) => keep({ ...now.current, volumes })} onErase={() => { erasePhoto(); setPhoto(null); keep(settled(erased(now.current))); setAt(0); if (page === "pause") museum("title"); }} onBack={() => setSettings(false)} />
          : page === "title" ? <Title ready={ready} busy={busy} news={arrivals(progress).length > 0 || LEVELS.some((l) => isNew(progress, l))} onSettings={() => setSettings(true)} onPlay={() => { if (first) void start(0, { jump: true }); else { g.audio?.place("gallery"); greet({ at: "gallery" }); } }} />
          : view.at === "joined" ? <Joined who={view.who} onDone={() => show(view.then)} />
          : view.at === "team" ? <Picker known={knownOf(progress)} roster={(onePage) => rosterOf(now.current, onePage)} fresh={knownOf(progress).filter((k) => isFreshHero(progress, k))} team={begunTeam(progress)} busy={busy} onTeam={(who) => keep(withPlaces(now.current, who))} onPlay={(team) => { keep(withPlaces(now.current, team)); void start(view.index, { jump: true }); }} onBack={() => museum("gallery", view.index)} />
          : page === "gallery" ? <Gallery place={spot} at={at} count={places() + (photo ? 1 : 0)} room={room} news={rooms.some((r) => r.isNew && r !== room)} photo={photo} onLook={() => setView({ at: "photo" })} onRooms={() => { if (busy !== null) endLevel(); setView({ at: "rooms" }); }} busy={busy} onNext={() => setAt(nextLevel(progress))} onMove={(way) => { if (busy !== null) endLevel(); setAt(at + way); }} onJump={(to) => { if (busy !== null) endLevel(); setAt(to); }} onPlay={() => enter(at)} onBack={() => museum("title")} />
          : page === "rooms" ? <RoomMap rooms={rooms} here={room.n} stars={LEVELS.reduce((n, l) => n + starsOf(progress, l), 0)} pals={progress.pals} onRoom={(n) => { if (n !== room.n) setAt(doorOf(rooms[n])); setView({ at: "gallery" }); }} onBack={() => setView({ at: "gallery" })} onSettings={() => setSettings(true)} />
          : page === "photo" ? <Photo file={photo!} onBack={() => setView({ at: "gallery" })} />
          : page === "pause" ? <Pause dark={dark} onContinue={goOn} onAgain={() => void start(g.index)} onGallery={() => museum("gallery", g.index)} onSettings={() => setSettings(true)} />
          : view.at === "lost" ? <Lost tip={view.tip} first={view.first} onAgain={() => void start(g.index)} onGallery={() => museum("gallery", g.index)} />
          : view.at === "won" ? <Won goals={view.goals} first={view.first} joined={view.joined} last={after === null} finale={finale} onNext={() => { if (finale) { museum("gallery"); return; } const next = levelAfter(now.current, g.index); if (next === null) return; museum("gallery", next); enter(next); }} onAgain={() => void start(g.index, { harder: true })} onGallery={() => museum("gallery", nextLevel(now.current))} />
          : page === "broken" ? <Broken onAgain={() => location.reload()} />
          : null}
        {busy !== null && (inLevel || page === "ending") && <div className="again-wait"><Coil p={busy} /></div>}
      </Stage>
    </Sounds.Provider>
  );
}
