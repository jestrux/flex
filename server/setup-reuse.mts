/* ── a frame's setup: run now, or its last result (or failure) said again. A setup's result is shared by the frames
   and views that ask with the same arguments (its key: the command, args, person, language, theme, device, data mode,
   build) for the project's ttl: the command is slow, and the app may limit how often it is called. A frame that
   "writes" (its setup or actions create or spend something: sign up with a never-used email, send a request, claim an
   account) can't share one: a second view replaying its actions on the first's account is refused. Such a frame runs
   its own setup for every capture and every frame load, its result kept for nobody. ── */

export type SetupStep = "reuse" | "failed" | "run";

/** what to do for a frame's setup now. writes: the frame's "writes"; bg: a capture of the live board's background
 *  (nobody waiting on it); asked: a run someone asked for (check, resnap, export), whose every capture is its own try;
 *  done / failed: the key's last result and last failure; ttl in ms */
export function setupStep(o: { writes: boolean; bg: boolean; asked?: boolean; ttl: number; now: number; done?: { at: number } | null; failed?: { at: number } | null }): SetupStep {
  const within = (x: { at: number } | null | undefined, ms: number) => !!x && o.now - x.at < ms;
  // a writing frame: never another's result; a failure said again only in the background, so an idle board doesn't
  // run a failing command that writes over and over (at most once per ttl)
  if (o.writes) return o.bg && !o.asked && within(o.failed, o.ttl) ? "failed" : "run";
  if (within(o.done, o.ttl)) return "reuse";
  // a failure is said again (not run again) for 15 s live, for the whole ttl in the background
  if (within(o.failed, o.bg ? o.ttl : Math.min(o.ttl, 15000))) return "failed";
  return "run";
}

/** whether a run is shared: joined by a capture that asks for the same key while it runs, its result kept for ttl */
export const setupShared = (writes: boolean) => !writes;

/** a flow, screen, state (or axis option)'s "writes" over what it inherits: true or false said there wins; anything
 *  else (absent, not a boolean) inherits */
export const writesOver = (o: unknown, up: boolean): boolean =>
  o && typeof o === "object" && !Array.isArray(o) && typeof (o as any).writes === "boolean" ? (o as any).writes : up;
