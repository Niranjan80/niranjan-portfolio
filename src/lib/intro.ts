/*
 * Coordination between the signature intro (components/portfolio/Intro.tsx) and the rest of the page.
 *
 * The intro only plays on a full page load of "/" (an inline script in __root.tsx adds the
 * `intro-pending` class to <html> before first paint; client-side navigation never does), so it
 * cannot replay when someone moves between sections or pages.
 *
 * While the class `intro-pending` / `intro-running` is on <html>, everything that would start the hero
 * (its entrance timeline, its looping animations) waits for INTRO_DONE_EVENT via whenIntroDone().
 */
export const INTRO_DONE_EVENT = "portfolio:intro-done";

export const introActive = () =>
  typeof document !== "undefined" && /\bintro-(pending|running)\b/.test(document.documentElement.className);

let ran = false;
/** True once the intro has run in this page load: the navbar has then already been revealed by it. */
export const introRan = () => ran;
export const markIntroRan = () => {
  ran = true;
};

/** Runs `start` now, or once the intro has finished. Returns a function that cancels the wait. */
export function whenIntroDone(start: () => void): () => void {
  if (!introActive()) {
    start();
    return () => {};
  }
  const on = () => {
    window.removeEventListener(INTRO_DONE_EVENT, on);
    start();
  };
  window.addEventListener(INTRO_DONE_EVENT, on);
  return () => window.removeEventListener(INTRO_DONE_EVENT, on);
}
