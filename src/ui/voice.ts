/** Spoken hints. Only voices that are installed on the device: no text goes to a server. The hand shows the same, so nothing is lost in silence. */
let allowed = true, lastLine = "", lastAt = -1e9;
export function allowVoice(on: boolean): void { allowed = on; if (!on) hush(); }

export function speak(line: string, again = 9000, /** It takes the place of whatever is being said. */ now = false): void {
  if (!allowed || !("speechSynthesis" in window)) return;
  const at = performance.now();
  if (!now && at - lastAt < (line === lastLine ? again : 1400)) return;
  const voice = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.startsWith("en")).sort((a, b) => Number(b.default) - Number(a.default))[0];
  if (!voice) return;
  lastAt = at; lastLine = line;
  speechSynthesis.cancel();
  const say = new SpeechSynthesisUtterance(line);
  say.voice = voice; say.lang = voice.lang; say.rate = 0.98; say.pitch = 1.1;
  speechSynthesis.speak(say);
}
export function hush(): void { if ("speechSynthesis" in window) speechSynthesis.cancel(); }
