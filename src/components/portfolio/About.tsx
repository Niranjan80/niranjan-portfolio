import "@/story.css";
import { AboutStory } from "./AboutStory";
import { useEffect, useRef, type CSSProperties } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { SeamRibbon } from "./SeamRibbon";

const STATEMENT =
  "I design and build thoughtful digital experiences that turn bold ideas into simple, functional, and memorable products.";

/*
 * Each character gets its own fixed tilt between -2° and +2°. It is a pure function of the
 * character's position (integer hash, no Math.random), so it is identical on the server and the
 * client, on every render, and whichever way the visitor scrolls.
 */
const TILT_MAX = 2;
const tiltFor = (n: number) => {
  let h = Math.imul(n + 1, 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  return +(((h % 1000) / 999) * 2 * TILT_MAX - TILT_MAX).toFixed(2);
};

/*
 * Splitting the sentence into one span per letter can make a browser shape each letter on its own,
 * which drops the font's kerning (between neighbouring letters and across the spaces), so words come
 * out a little wider than in the original paragraph and a line can even wrap differently.
 * This lays the sentence out once as plain text and once as the split letters, both on a single line,
 * and reads where every letter sits in each. The tiny difference between neighbouring letters is
 * given back as --k (margin before the letter, in em, so it scales with the font size). The split
 * paragraph then occupies the same space as the plain one. Where the browser already keeps the
 * kerning, every value is 0 and nothing changes.
 */
function matchUnsplitKerning(root: HTMLElement) {
  const statement = root.querySelector<HTMLElement>(".about__statement");
  if (!statement) return false;
  const chars = Array.from(statement.querySelectorAll<HTMLElement>(".ch"));
  if (!chars.length) return false;
  chars.forEach((c) => c.style.removeProperty("--k"));

  const size = parseFloat(getComputedStyle(statement).fontSize) || 16;
  const wrap = statement.style.whiteSpace;
  statement.style.whiteSpace = "nowrap"; // measure on one line, so line breaks cannot get in the way

  // the same sentence as plain text, laid out with the same font
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none";
  probe.textContent = STATEMENT;
  statement.appendChild(probe);

  const node = probe.firstChild as Text;
  const range = document.createRange();
  const plainX: number[] = [];
  const splitX: number[] = [];
  let offset = 0;
  let k = 0;
  STATEMENT.split(" ").forEach((word) => {
    for (const _ of Array.from(word)) {
      const c = chars[k++];
      if (!c) continue;
      const len = c.textContent?.length ?? 1;
      range.setStart(node, offset);
      range.setEnd(node, offset + len);
      plainX.push(range.getBoundingClientRect().left);
      splitX.push(c.getBoundingClientRect().left);
      offset += len;
    }
    offset += 1; // the space
  });
  probe.remove();
  statement.style.whiteSpace = wrap;

  let changed = false;
  let prev = 0;
  plainX.forEach((x, j) => {
    const char = chars[j];
    const splitXStart = splitX[j];
    const plainXStart = plainX[0];
    const splitXStartBase = splitX[0];
    if (
      !char ||
      splitXStart === undefined ||
      plainXStart === undefined ||
      splitXStartBase === undefined
    )
      return;
    const delta = x - plainXStart - (splitXStart - splitXStartBase); // how far this letter sits left of where the plain text puts it
    const step = delta - prev;
    prev = delta;
    if (Math.abs(step) < 0.01) return;
    char.style.setProperty("--k", (step / size).toFixed(4));
    changed = true;
  });
  return changed;
}

/** `standalone` drops the hand-off from the homepage Hero, for use on /about. */
export function About({ standalone = false }: { standalone?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = prefersReducedMotion();

    // Keep the paragraph's spacing identical to the unsplit text (needs the real font loaded)
    let cancelled = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts
      .then(() => {
        if (cancelled) return;
        if (matchUnsplitKerning(el) && !reduce)
          getGsap().ScrollTrigger.refresh();
      })
      .catch(() => undefined);

    if (reduce) {
      // No scroll animation, no pin: the statement is simply shown fully lit (see the CSS reduced-motion block)
      return () => {
        cancelled = true;
      };
    }
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      if (!standalone) {
        // Hero -> About hand-off (the red ball itself is animated in Hero.tsx).
        // The hero's disc covers the whole screen by the time About's top edge reaches 20% of the
        // viewport, so About can switch from ivory to red right here without any visible change.
        gsap.set(el, { backgroundColor: "var(--c-ivory)" });
        gsap.to(el, {
          backgroundColor: "var(--c-red)",
          duration: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 20%",
            toggleActions: "play none none reverse",
          },
        });
        // About's content stays hidden under the disc, then eases in as the hero scrolls away.
        // (Opacity on the wrapper, lift on the children: a transform on the wrapper would break the pin below.)
        gsap.fromTo(
          ".about__inner",
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            // quick fade, finished (on phones too) within a few pixels of the moment the pin starts
            scrollTrigger: {
              trigger: el,
              start: "top 20%",
              end: "top 12%",
              scrub: 0.4,
            },
          },
        );
      }
      // The lift finishes well before the pin begins, so the pinned block never creeps while it is frozen.
      gsap.fromTo(
        ".about__stage > *",
        { y: 36 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".about__stage",
            start: "top 85%",
            end: "top 55%",
            scrub: 0.6,
          },
        },
      );

      // Two26-style character-by-character wave, driven by one scrubbed timeline, while the
      // label + statement are pinned in the middle of the screen.
      // Every character runs two phases:
      //   rise: ghost → blue  (--u 0→1)  while it lifts: scale up, tilts, soft glow
      //   fall: blue → ivory  (--d 0→1)  while scale, tilt and glow settle back to nothing
      // CSS derives the lift amount as --a = --u − --d (0 → 1 → 0) and draws the lifted glyph on
      // an overlay, so the text itself never moves. Scrolling back up reverses every step.
      const stage = el.querySelector<HTMLElement>(".about__stage")!;
      const chars = gsap.utils.toArray<HTMLElement>(".about__statement .ch");
      const SPREAD = 82; // character i starts at (i / total) * SPREAD …
      const RISE = 2.6; // … lifts into blue over RISE …
      const FALL = 6; // … and settles over FALL, so neighbours overlap as a flowing wave
      const HOLD = 3; // a short rest at the end, so the last letters are fully settled before the screen unfreezes
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          // Frozen once the label + statement sit in the middle of the screen (or from just under the nav
          // when they are taller than that) …
          start: () =>
            stage.offsetHeight > window.innerHeight * 0.78
              ? "top 14%"
              : "center 54%",
          // … and released after a scroll distance proportional to the screen height
          end: () => "+=" + Math.round(Math.max(window.innerHeight * 1.3, 640)),
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          scrub: window.innerWidth < 992 ? 0.6 : 0.8,
        },
      });
      chars.forEach((ch, i) => {
        const at = (i / chars.length) * SPREAD;
        tl.to(ch, { "--u": 1, duration: RISE, ease: "power2.out" }, at);
        tl.to(
          ch,
          { "--d": 1, duration: FALL, ease: "power1.inOut" },
          at + RISE,
        );
      });
      tl.to({}, { duration: HOLD }, SPREAD + RISE + FALL);

      gsap.from(".about__foot > *", {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "expo.out",
        scrollTrigger: { trigger: ".about__foot", start: "top 85%" },
      });
    }, el);

    return () => {
      cancelled = true;
      ctx.revert();
      el.querySelectorAll<HTMLElement>(".about__statement .ch").forEach((c) => {
        c.style.removeProperty("--u");
        c.style.removeProperty("--d");
        c.style.removeProperty("--k");
      });
    };
  }, [standalone]);

  return (
    <section
      className="about"
      id="about"
      ref={root}
      aria-labelledby="about-label"
    >
      {/* The curved band between Hero and About: it draws in over the red once the ball has flooded the screen */}
      {!standalone && <SeamRibbon start="top 22%" />}
      <div className="wrap about__inner">
        <div className="about__stage">
          <p className="label" id="about-label">
            01 / A bit about me
          </p>
          <p className="about__statement">
            {/* The sentence stays real text for screen readers; the split copy below is visual only */}
            <span className="sr-only">{STATEMENT}</span>
            <span aria-hidden="true">
              {STATEMENT.split(" ").map((word, i) => (
                <span key={i}>
                  <span className="w">
                    {Array.from(word).map((ch, j) => (
                      <span
                        className="ch"
                        key={j}
                        data-c={ch}
                        style={{ "--r": tiltFor(i * 31 + j) } as CSSProperties}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>{" "}
                </span>
              ))}
            </span>
          </p>
        </div>
        <div className="about__foot">
          <p>
            I enjoy exploring ideas, understanding problems and turning them
            into digital experiences that feel as good as they work.
          </p>
          <p>
            From the first sketch to the final interaction, I care about making
            every detail count.
          </p>
        </div>
        <p className="about__tag label">
          <i aria-hidden="true" /> Designer by thinking. Developer by building.{" "}
          <i aria-hidden="true" />
        </p>
      </div>
      <AboutStory />
    </section>
  );
}
