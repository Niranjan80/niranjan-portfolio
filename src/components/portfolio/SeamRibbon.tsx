import { useEffect, useId, useRef } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

/*
 * The one curved ribbon that carries the page from Hero into About.
 * Technique: a single centre-line path. A thick stroke on it is the ribbon, and the
 * text sits on a <textPath> that follows the same line, so lettering bends with the band.
 * Loop: the text start offset slides by exactly one repeat of the phrase, so it never jumps.
 */
const PHRASE = "THINK CLEARLY. ✳︎ DESIGN INTENTIONALLY. ✳︎ BUILD BEAUTIFULLY. ✳︎ ";
const A11Y_PHRASE = "THINK CLEARLY. ✳ DESIGN INTENTIONALLY. ✳ BUILD BEAUTIFULLY. ✳";
const REPEATS = 3; // rendered up front; trimmed to what the path really needs once measured

// Rises from the lower left to a peak right of centre, then eases down to the right edge.
// Ends sit past the viewBox so the band always runs edge to edge.
const CURVE = "M-100 315 C180 174 464 116 713 91 C935 68 1167 75 1540 118";
const BAND = 154; // ribbon thickness (viewBox units)
const CAP = 48; // height of the capital letters (viewBox units) — measured from the font at runtime
const SPEED = 90; // text speed (viewBox units per second)

/** `start` is the ScrollTrigger position at which the ribbon draws in (default: as it enters the screen). */
export function SeamRibbon({ start = "top 88%" }: { start?: string } = {}) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId();
  const curveId = `${uid}-curve`;
  const maskId = `${uid}-mask`;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap, ScrollTrigger } = getGsap();
    const reduce = prefersReducedMotion();

    const band = el.querySelector<SVGPathElement>(".seam__band")!;
    const maskPath = el.querySelector<SVGPathElement>(".seam__mask")!;
    const textGroup = el.querySelector<SVGGElement>(".seam__text")!;
    const label = el.querySelector<SVGTextElement>(".seam__label")!;
    const tp = el.querySelector<SVGTextPathElement>("textPath")!;
    const units = Array.from(el.querySelectorAll<SVGTSpanElement>("tspan"));

    let cancelled = false;
    let cleanup = () => {};

    /** Size the lettering from the real font's cap height, centre it on the curve, trim copies. */
    const fit = () => {
      const family = getComputedStyle(label).fontFamily;
      const ctx2d = document.createElement("canvas").getContext("2d");
      if (ctx2d) {
        ctx2d.font = `100px ${family}`;
        const ratio = ctx2d.measureText("H").actualBoundingBoxAscent / 100;
        if (ratio > 0.2 && ratio < 1.5) {
          label.style.fontSize = `${CAP / ratio}px`;
          label.setAttribute("dy", String(CAP / 2)); // baseline sits half a cap below the curve
        }
      }
      const one = units[0]?.getComputedTextLength() || tp.getComputedTextLength() / REPEATS;
      const need = Math.max(2, Math.ceil(band.getTotalLength() / (one || 1)) + 1);
      units.forEach((u, i) => {
        u.style.display = i < need ? "" : "none"; // fewer glyphs to lay out every frame
      });
      return one;
    };

    const setup = () => {
      const one = fit();

      if (reduce) {
        // Static ribbon: fully drawn, text in place
        textGroup.removeAttribute("mask");
        el.classList.add("is-ready");
        return () => {};
      }

      let loop: gsap.core.Tween | null = null;
      const ctx = gsap.context(() => {
        // Undrawn until the visitor scrolls to it
        const len = band.getTotalLength();
        gsap.set([band, maskPath], { strokeDasharray: len, strokeDashoffset: len });
        el.classList.add("is-ready");

        // Entrance: runs once, then the ScrollTrigger removes itself
        gsap.to([band, maskPath], {
          strokeDashoffset: 0,
          duration: 1.8,
          ease: "power3.inOut", // same easing as the hero's diagonal ribbon
          scrollTrigger: { trigger: el, start, once: true },
          onComplete: () => {
            textGroup.removeAttribute("mask"); // mask only needed while drawing
            gsap.set(band, { strokeDasharray: "none" });
          },
        });

        // Seamless loop: eases up to speed instead of starting abruptly
        if (one) {
          loop = gsap.to(tp, {
            attr: { startOffset: -one },
            duration: one / SPEED,
            ease: "none",
            repeat: -1,
            paused: true,
          });
          loop.timeScale(0);
          ScrollTrigger.create({
            trigger: el,
            start,
            once: true,
            onEnter: () => {
              loop?.play();
              gsap.to(loop, { timeScale: 1, duration: 2.4, ease: "power2.inOut", delay: 0.6 });
            },
          });
          // Only run while the ribbon is near the viewport
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom+=200",
            end: "bottom top-=200",
            onToggle: (self) => {
              if (loop && loop.timeScale() > 0) loop.paused(!self.isActive);
            },
          });
        }
      }, el);

      return () => {
        loop?.kill();
        ctx.revert();
      };
    };

    // Wait for the display font so the measurements (and therefore the lettering size) are right
    const family = getComputedStyle(label).fontFamily;
    const ready = document.fonts
      ? Promise.all([document.fonts.ready, document.fonts.load(`100px ${family}`, PHRASE)]).catch(
          () => undefined,
        )
      : Promise.resolve();
    ready.then(() => {
      if (!cancelled) cleanup = setup();
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [start]);

  return (
    <div className="seam" ref={root}>
      <svg
        className="seam__svg"
        viewBox="0 -20 1440 410"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={A11Y_PHRASE}
      >
        <defs>
          <path id={curveId} d={CURVE} fill="none" />
          <mask id={maskId} maskUnits="userSpaceOnUse" x="-200" y="-120" width="1840" height="640">
            <path
              className="seam__mask"
              d={CURVE}
              stroke="#fff"
              strokeWidth={BAND + 70}
              fill="none"
              strokeLinecap="round"
            />
          </mask>
        </defs>
        <path
          className="seam__band"
          d={CURVE}
          strokeWidth={BAND}
          fill="none"
          strokeLinecap="round"
        />
        <g className="seam__text" mask={`url(#${maskId})`}>
          <text className="seam__label" dy="0.35em" aria-hidden="true">
            <textPath href={`#${curveId}`} startOffset="0">
              {Array.from({ length: REPEATS }, (_, i) => (
                <tspan key={i}>{PHRASE}</tspan>
              ))}
            </textPath>
          </text>
        </g>
      </svg>
    </div>
  );
}
