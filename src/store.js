// Saved state for this app: one JSON value under one versioned localStorage key.
//
// Why one key with the repo name: every app on <owner>.github.io shares one
// origin, so they share one localStorage. The name keeps apps apart, and the
// version lets a later shape migrate old data.
//
// If storage is blocked or full (private mode, quota), the app keeps working
// for the session with an in-memory copy.

export const STORAGE_KEY = 'save:v1';

function browserStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

/**
 * createStore(defaults, options) returns { load, save, clear, exportText, importText }.
 * - defaults: the full initial state. load() fills any missing field from it.
 * - options.key: the storage key (default STORAGE_KEY).
 * - options.storage: a Storage-like object (tests pass a fake).
 * - options.validate(saved): return the cleaned state, or throw to reject it.
 */
export function createStore(defaults, { key = STORAGE_KEY, storage = browserStorage(), validate = (s) => s } = {}) {
  let memory = null, pending = false, full = false;

  function read() {
    // A readable old value can outlive a failed write. Use the session copy
    // until the next successful write, then respect changes from other tabs.
    if (pending || !storage) return memory;
    try { return storage.getItem(key) ?? null; }
    catch { return memory; }
  }

  function write(text) {
    memory = text;
    pending = true;
    full = false;
    if (!storage) return false;
    try {
      storage.setItem(key, text);
      pending = false;
      return true;
    } catch (error) {
      full = error?.name === 'QuotaExceededError' || error?.name === 'NS_ERROR_DOM_QUOTA_REACHED';
      return false;
    }
  }

  function fresh() { return structuredClone(defaults); }

  function parse(text) {
    const saved = JSON.parse(text);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('Saved data is not an object');
    return validate({ ...fresh(), ...saved });
  }

  return {
    /** The saved state, or the defaults when nothing valid is saved. */
    load() {
      const text = read();
      if (text === null) return fresh();
      try { return parse(text); } catch { return fresh(); }
    },
    /** Saves the state. Returns false when only the session copy was kept. */
    save(state) { return write(JSON.stringify(state)); },
    quotaExceeded() { return full; },
    clear() {
      memory = null;
      full = false;
      try { storage?.removeItem(key); pending = false; }
      catch { pending = true; }
    },
    /** The saved state as text, for an Export button. */
    exportText(state) { return JSON.stringify(state, null, 2); },
    /** Parses exported text and saves it. Throws with a plain message when the text is not valid. */
    importText(text) {
      let state;
      try { state = parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
      write(JSON.stringify(state));
      return state;
    },
  };
}
