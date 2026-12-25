/** The group photo of the ending. It is large and nobody needs it to play, so it lies under its own key, and it makes room when the progress does not fit any more. */
import { STORAGE_KEY, createStore } from "../store.js";
import { saveProgress, type Progress } from "./progress.ts";

const store = createStore({ file: "" }, { key: `${STORAGE_KEY}:photo`, validate: (s: { file?: unknown }) => ({ file: typeof s.file === "string" && s.file.startsWith("data:image/") ? s.file : "" }) });
export const loadPhoto = (): string | null => (store.load() as { file: string }).file || null;
/** False: the storage is full or blocked, and the photo is there only until the page is closed. */
export const savePhoto = (file: string): boolean => store.save({ file });
export const erasePhoto = (): void => store.clear();
/** The progress always comes first. */
export function saveFirst(p: Progress): boolean {
  if (saveProgress(p)) return true;
  if (!loadPhoto()) return false;
  erasePhoto();
  return saveProgress(p);
}
