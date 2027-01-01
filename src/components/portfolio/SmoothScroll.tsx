import { useEffect } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

let active: import("lenis").default | null = null;
/** Pause or resume page scrolling (used by the Let's Talk overlay). */
export const setScrollPaused = (paused: boolean) =>
  paused ? active?.stop() : active?.start();

/** Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function SmoothScroll() {
  useEffect(() => {
    const { gsap, ScrollTrigger } = getGsap();
    let lenis: import("lenis").default | null = null;
    let tick: ((t: number) => void) | null = null;
    let cancelled = false;

    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!a) return;
      const id = a.getAttribute("href")!;
      const el = id === "#top" ? document.body : document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.4 });
      else
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      history.replaceState(null, "", id);
    };
    document.addEventListener("click", onAnchor);

    if (!prefersReducedMotion()) {
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        active = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        tick = (t) => lenis?.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      });
    }

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      cancelled = true;
      document.removeEventListener("click", onAnchor);
      window.removeEventListener("load", refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      if (active === lenis) active = null;
    };
  }, []);

  return null;
}
