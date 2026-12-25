/** Pictures that the world and its boss both need. They are painted once, and thrown away when the last one has given them back. */
type Thing = { dispose(): void };
const shelf = new Map<string, { value: Thing; users: number }>();
export type Shared<T> = { readonly value: T; dispose(): void };
/** `make` runs only when nobody has it yet. Call `dispose` once to give it back. */
export function share<T extends Thing>(name: string, make: () => T): Shared<T> {
  let one = shelf.get(name); if (!one) shelf.set(name, (one = { value: make(), users: 0 })); one.users++; const mine = one; let given = false;
  return { value: mine.value as T, dispose() { if (given) return; given = true; if (--mine.users) return; mine.value.dispose(); if (shelf.get(name) === mine) shelf.delete(name); } };
}
