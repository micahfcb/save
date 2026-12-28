/**
 * The group photos: number 0 is the one of the first nine levels, number n that of the party in room n. They are large and nobody needs them to play,
 * so each lies under its own key, and they make room when the progress does not fit any more.
 */
import { STORAGE_KEY, createStore } from "../store.js";
import { progressQuotaExceeded, saveProgress, type Progress } from "./progress.ts";

/** The one of the nine, and one for each of the ten rooms. */
export const PHOTOS = 11;
const stores = Array.from({ length: PHOTOS }, (_, n) => createStore({ file: "" }, { key: `${STORAGE_KEY}:photo${n ? `-${n}` : ""}`, validate: (s: { file?: unknown }) => ({ file: typeof s.file === "string" && s.file.startsWith("data:image/") ? s.file : "" }) }));
export const loadPhoto = (n: number): string | null => (stores[n].load() as { file: string }).file || null;
export const loadPhotos = (): (string | null)[] => stores.map((_, n) => loadPhoto(n));
/** False: the storage is full or blocked, and the photo is there only until the page is closed. */
export const savePhoto = (n: number, file: string): boolean => stores[n].save({ file });
export const erasePhotos = (): void => stores.forEach((s) => s.clear());
/** The progress always comes first. The newest photos go before the old ones: the one of the nine can never be taken again. */
export function saveFirst(p: Progress): boolean {
  if (saveProgress(p)) return true;
  // Free space only after a quota error. Losing write permission cannot
  // be fixed by throwing away a child's photos.
  for (let n = PHOTOS - 1; n >= 0 && progressQuotaExceeded(); n--) {
    if (!loadPhoto(n)) continue;
    stores[n].clear();
    if (saveProgress(p)) return true;
  }
  return false;
}
