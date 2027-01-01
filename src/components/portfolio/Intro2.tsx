import { useCallback, useEffect, useId, useState } from "react";
import { getGsap } from "@/lib/gsap";
import { INTRO_DONE_EVENT, markIntroRan } from "@/lib/intro";
import { WORDMARK, type WordmarkPiece } from "./introWordmark";

/*
 * Signature intro: the Devanagari name is built from strokes, held as the centrepiece, then travels
 * into the navbar and becomes the logo.
 *
 *  1. Red guide lines draw themselves at scattered positions (one per stroke of the lettering).
 *  2. The strokes glide together and settle into place.
 *  3. Along each line the ink blooms into the real letter shape.
 *  4. The two headline bars shoot across, joining the letters into words.
 *  5. A short hold; the wordmark scales down and flies to the navbar logo's measured position.
 *  6. A 0.2 s cross-fade hands over to the real navbar <img>, which sits at exactly the same place.
 *
 * The shapes are traced from the actual PNG (see introWordmark.ts); the PNG itself is what the navbar
 * shows, so the logo you land on is the original asset.
 *
 * Page coordination lives in lib/intro.ts. Short version: an inline script in __root.tsx puts
 * `intro-pending` on <html> before first paint (covering the page and keeping the hero hidden),
 * this component swaps it for `intro-running`, and the Hero starts its own entrance only when the
 * intro dispatches INTRO_DONE_EVENT. Without JavaScript none of this applies; if anything stalls,
 * the inline script's timer lifts the cover after 9 s.
 */

const unit = (i: number, salt: number) => {
  // deterministic pseudo-random 0..1 (same on every run, no Math.random)
  let h = Math.imul(i * 7 + salt * 131 + 1, 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
};

/** The wordmark as layered SVG: per piece a group that holds the ink (masked) and the red guide line. */
export function IntroMarkup({ uid }: { uid: string }) {
  const { w, h, pieces } = WORDMARK;
  const maskId = (i: number) => `${uid}-m${i}`;
  return (
    <svg className="intro__wm" viewBox={`0 0 ${w} ${h}`} focusable="false">
      <defs>
        {pieces.map((p, i) =>
          p.kind === "dot" ? null : (
            <mask id={maskId(i)} key={i} maskUnits="userSpaceOnUse" x="-80" y="-60" width={w + 160} height={h + 120}>
              {p.kind === "band" ? (
                <g stroke="#fff" fill="none" strokeWidth={p.sw}>
                  {p.sk.map((d, k) => (
                    <path className="mk" key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" />
                  ))}
                </g>
              ) : (
                <g className="mk" stroke="#fff" fill="none" strokeWidth={0} strokeLinecap="round" strokeLinejoin="round">
                  {p.sk.map((d, k) => (
                    <path key={k} d={d} />
                  ))}
                </g>
              )}
            </mask>
          ),
        )}
      </defs>
      {pieces.map((p: WordmarkPiece, i) => (
        <g className="pc" data-kind={p.kind} key={i}>
          <path className="pc__ink" d={p.d} fillRule="evenodd" mask={p.kind === "dot" ? undefined : `url(#${maskId(i)})`} />
          {p.kind !== "dot" && (
            <g className="pc__line">
              {p.sk.map((d, k) => (
                <path key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" />
              ))}
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

function IntroStage({ onDone }: { onDone: () => void }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const doc = document.documentElement;
    const root = document.querySelector<HTMLElement>(".intro");
    const svg = root?.querySelector<SVGSVGElement>(".intro__wm");
    const bg = root?.querySelector<HTMLElement>(".intro__bg");
    if (!root || !svg || !bg) {
      doc.classList.remove("intro-pending", "intro-running");
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      onDone();
      return;
    }
    const { gsap, ScrollTrigger } = getGsap();
    const nav = document.querySelector<HTMLElement>(".nav");
    const brand = document.querySelector<HTMLImageElement>(".brand__deva");

    let finished = false;
    let detach = () => {}; // removes the key/click/resize listeners (set once the timeline exists)
    let failsafe: { kill: () => void } | null = null;
    doc.classList.add("intro-running");
    doc.classList.remove("intro-pending");
    markIntroRan();
    window.scrollTo(0, 0);

    const finish = () => {
      if (finished) return;
      finished = true;
      detach();
      failsafe?.kill();
      try {
        // Whatever state the tweens were in (finished, skipped, or cut short by the safety timer),
        // leave the page in the one correct end state: navbar fully visible with its own logo,
        // nothing of the intro left on screen or clickable.
        if (brand) gsap.set(brand, { clearProps: "opacity" }); // back to the stylesheet's value (1) …
        gsap.set(svg, { visibility: "hidden" });
        gsap.set(bg, { opacity: 0 });
        if (nav) gsap.set(nav, { opacity: 1, y: 0, animation: "none" });
        root.style.display = "none";
      } finally {
        doc.classList.remove("intro-running"); // … in the same frame the intro disappears
        onDone();
        // Tell the hero to start — but from a fresh task, NOT from inside this GSAP callback.
        // GSAP callbacks run "inside" the intro's context, and a context created there (the hero's)
        // becomes a child of it and is killed together with it. That is exactly what left the hero
        // hidden and the navbar half-faded after the intro.
        window.setTimeout(() => window.dispatchEvent(new Event(INTRO_DONE_EVENT)), 0);
      }
      try {
        ScrollTrigger.refresh();
      } catch {
        /* a refresh problem must never keep the hero from starting */
      }
    };

    const ctx = gsap.context(() => {
      const q = <T extends Element>(sel: string, from: ParentNode = root) => Array.from(from.querySelectorAll<T>(sel));
      const groups = q<SVGGElement>(".pc");
      const pieces = WORDMARK.pieces;
      if (nav) gsap.set(nav, { animation: "none", opacity: 0 });

      // ---- where the wordmark must land: the real navbar logo, measured now ------------------
      const target = brand?.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const canLand = !!target && target.width > 8 && target.height > 4;
      const rect = canLand ? target! : new DOMRect(vw / 2 - 100, 40, 200, (200 * WORDMARK.h) / WORDMARK.w);
      const startW = Math.min(vw * 0.86, 1180);
      const s0 = startW / rect.width;
      gsap.set(svg, {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        x: vw / 2 - (rect.left + rect.width / 2),
        y: vh / 2 - (rect.top + rect.height / 2) - vh * 0.015,
        scale: s0,
        transformOrigin: "50% 50%",
      });

      // ---- starting state: every stroke scattered, nothing inked yet --------------------------
      const spread = WORDMARK.w * 0.2;
      const letters: number[] = [];
      groups.forEach((g, i) => {
        const p = pieces[i]!;
        if (p.kind === "dot") {
          gsap.set(g, { scale: 0, svgOrigin: `${p.cx} ${p.cy}` });
          return;
        }
        if (p.kind === "band") return;
        letters.push(i);
        gsap.set(g, {
          x: (unit(i, 1) - 0.5) * 2 * spread,
          y: (unit(i, 2) - 0.5) * 2 * spread * 0.55,
          rotation: (unit(i, 3) - 0.5) * 70,
          svgOrigin: `${p.cx} ${p.cy}`,
        });
      });

      const tl = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: finish });
      const inkOf = (i: number) => groups[i]!.querySelector<SVGPathElement>(".pc__ink")!;
      const linesOf = (i: number) => q<SVGPathElement>(".pc__line path", groups[i]!);
      const maskOf = (i: number) => root.querySelector<SVGGElement>(`#${uid}-m${i} .mk`);

      // 1 + 2 + 3: lines draw, strokes travel and join, ink blooms (left to right)
      const order = [...letters].sort((a, b) => unit(a, 9) - unit(b, 9)); // appearance order is shuffled …
      order.forEach((i, n) => {
        tl.to(linesOf(i), { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, n * 0.05);
      });
      letters.forEach((i, n) => {
        // … but they settle and bloom in reading order, so the name assembles from left to right
        const settle = 0.62 + n * 0.032;
        tl.to(groups[i]!, { x: 0, y: 0, rotation: 0, duration: 0.95, ease: "power3.inOut" }, settle);
        const mk = maskOf(i);
        if (mk) tl.to(mk, { strokeWidth: pieces[i]!.sw, duration: 0.8, ease: "power2.out" }, 1.28 + n * 0.03);
        tl.to(linesOf(i), { opacity: 0, duration: 0.4, ease: "none" }, 1.5 + n * 0.03);
      });

      // the dot
      const dotIndex = pieces.findIndex((p) => p.kind === "dot");
      if (dotIndex >= 0) tl.to(groups[dotIndex]!, { scale: 1, duration: 0.55, ease: "back.out(2.6)" }, 2.0);

      // 4: the headline bars connect the letters into words (red line leads, ink follows)
      pieces.forEach((p, i) => {
        if (p.kind !== "band") return;
        const bar = linesOf(i);
        const mk = root.querySelector<SVGPathElement>(`#${uid}-m${i} .mk`);
        tl.to(bar, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 2.05);
        if (mk) tl.to(mk, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 2.1);
        tl.to(bar, { opacity: 0, duration: 0.35, ease: "none" }, 2.65);
      });
      // masks are only for the build; drop them so the finished lettering is the full outline
      tl.add(() => groups.forEach((_, i) => inkOf(i).removeAttribute("mask")), 2.85);

      // the centrepiece: a small, deliberate swell and settle
      tl.to(svg, { scale: s0 * 1.03, duration: 0.4, ease: "sine.out" }, 2.8);
      tl.to(svg, { scale: s0, duration: 0.4, ease: "sine.inOut" }, 3.2);

      // 5: the flight into the navbar
      const fly = 3.6;
      tl.to(svg, { x: 0, y: 0, scale: 1, duration: 1.05, ease: "power3.inOut" }, fly);
      tl.to(bg, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, fly + 0.1);
      if (nav) tl.to(nav, { opacity: 1, duration: 0.6, ease: "power1.out" }, fly + 0.4);

      // 6: hand-over. The real logo is already in place under the wordmark; cross-fade in 0.2 s
      const land = fly + 0.9;
      if (brand && canLand) tl.to(brand, { opacity: 1, duration: 0.2, ease: "none" }, land);
      tl.to(svg, { opacity: 0, duration: 0.2, ease: "none" }, land);

      tl.timeScale(1.12); // whole sequence ≈ 4.2 s

      // ---- conveniences and safety ------------------------------------------------------------
      const speedUp = () => tl.timeScale(3); // any key or click: don't make anyone wait
      const skip = () => tl.progress(1); // the layout changed under the animation: finish cleanly
      root.addEventListener("pointerdown", speedUp);
      window.addEventListener("keydown", speedUp);
      window.addEventListener("resize", skip);
      detach = () => {
        root.removeEventListener("pointerdown", speedUp);
        window.removeEventListener("keydown", speedUp);
        window.removeEventListener("resize", skip);
      };
      failsafe = gsap.delayedCall(9, finish); // never leave the page covered
    }, root);

    return () => {
      // After a normal finish there is nothing left to undo: the timeline has completed and the
      // navbar's inline styles ARE the final state (reverting them would hide the navbar again).
      if (finished) return;
      // Unmounted early (React's dev double-mount, hot reload): undo everything and put the page back
      // to "pending" so the next run starts clean.
      detach();
      failsafe?.kill();
      ctx.revert();
      doc.classList.remove("intro-running");
      doc.classList.add("intro-pending");
      if (brand) gsap.set(brand, { clearProps: "opacity" });
      if (nav) gsap.set(nav, { clearProps: "opacity,animation" });
    };
  }, [onDone, uid]);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__bg" />
      <IntroMarkup uid={uid} />
    </div>
  );
}

export function Intro() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // only when the inline script in __root.tsx asked for it (full load of "/", motion allowed)
    if (document.documentElement.classList.contains("intro-pending")) setOn(true);
  }, []);
  const done = useCallback(() => setOn(false), []);
  return on ? <IntroStage onDone={done} /> : null;
}
