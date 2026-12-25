import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { askToKeepStorage } from "./shell.js";
import "./styles.css";

askToKeepStorage();
// Both begin to load at once, behind the first view.
const scene = import("./scene/index.ts"), audio = import("./audio/index.ts");
scene.catch(() => {}); audio.catch(() => {});
const makeScene = async (canvas: HTMLCanvasElement, tier: "low" | "mid" | "high") => (await scene).createScene(canvas, tier);
const makeAudio = async () => (await audio).createAudio();
createRoot(document.getElementById("root")!).render(<App makeScene={makeScene} makeAudio={makeAudio} />);
