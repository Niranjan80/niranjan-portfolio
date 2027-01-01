import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { Link } from "@tanstack/react-router";
import cookieSleep from "@/assets/cookie-sleep.webp";
import cookieZ1 from "@/assets/cookie-z1.webp";
import cookieZ2 from "@/assets/cookie-z2.webp";
import cookieZ3 from "@/assets/cookie-z3.webp";
import { Doodles } from "./Contact";
import { EMAIL, PHONE, PHONE_LINK, GMAIL_COMPOSE_URL } from "./content";
import { Magnetic } from "./Magnetic";

const WORD = "NIRANJAN".split("");

/*
 * Sleeping Cookie. The artwork (1448 x 1086) was cut into the dog and three separate Zs, each
 * placed back at its original spot, so the Zs can float on their own while Cookie breathes and
 * nuzzles. Coordinates below are in that original space; the ground, shadow and little marks around
 * him are drawn in the same space so everything scales together.
 */
const CK = {
  view: "0 0 1448 1050",
  dog: { x: 14, y: 339, w: 1434, h: 653 },
  z: [
    { src: cookieZ1, x: 679, y: 221, w: 114, h: 119 },
    { src: cookieZ2, x: 799, y: 151, w: 140, h: 139 },
    { src: cookieZ3, x: 937, y: 68, w: 172, h: 160 },
  ],
  neck: "1000 720", // pivot of the nuzzle
  floor: "720 992", // breathing grows up from the floor
};

/* the soft star behind the Zs (as before), the red sparkle + plus (as on the Let's Talk page) */
const STAR = "M940 14 L996 192 L1196 252 L996 312 L940 474 L884 312 L684 252 L884 192 Z";
const SPARKLE = "M330 110 l 14 36 l 36 14 l -36 14 l -14 36 l -14 -36 l -36 -14 l 36 -14 Z";
const PLUS = "M618 168 L620 224 M591 197 L647 194";
/* a loose hand-drawn line that leads the eye from the call to action over to Cookie (desktop only) */
const GUIDE =
  "M-330 700 C -250 560, -80 520, -30 620 C 20 720, -150 770, -190 680 C -240 570, -20 400, 250 330 C 340 296, 400 296, 440 316";
/* the hand-drawn ground he sleeps on: a loose line, wider than the dog, with a soft shadow above it */
const GROUND = "M-110 1024 C 240 1014, 700 1032, 1100 1020 S 1480 1022, 1560 1018";

export function ContactFooter() {
  const root = useRef<HTMLDivElement>(null);

  /*
   * The NIRANJAN wordmark is sized from the real font so the ink runs exactly from the left to the
   * right edge of the content (the same edges as the headline), with no clipping on either side, and
   * the box is trimmed to the capital letters. Re-run on resize and once the font has loaded.
   */
  useEffect(() => {
    const el = root.current;
    const box = el?.querySelector<HTMLElement>(".wordmark-box");
    const word = el?.querySelector<HTMLElement>(".wordmark");
    if (!box || !word) return;

    const fit = () => {
      const avail = box.clientWidth;
      if (!avail) return;
      const cs = getComputedStyle(word);
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
      const n = ctx.measureText("N");
      const ls = -4; // letter-spacing -0.04em at 100px
      const lb = -n.actualBoundingBoxLeft; // empty space before the ink of the first N
      const rb = n.width - n.actualBoundingBoxRight + ls; // and after the last N
      // natural width of the eight letters at 100px, from the real layout
      word.style.setProperty("--wm-fs", "100px");
      word.style.setProperty("--wm-ml", "0px");
      const natural = Array.from(word.children).reduce((w, c) => w + (c as HTMLElement).getBoundingClientRect().width, 0);
      const ink = natural - lb - rb;
      if (ink <= 0) return;
      const fs = (100 * avail) / ink;
      word.style.removeProperty("--wm-fs");
      box.style.setProperty("--wm-fs", `${fs.toFixed(2)}px`);
      word.style.setProperty("--wm-ml", `${(-lb * fs / 100).toFixed(2)}px`);
      // trim the line box to the capital height (font metrics at 100px, as em)
      const A = (n.fontBoundingBoxAscent ?? 0) / 100;
      const D = (n.fontBoundingBoxDescent ?? 0) / 100;
      const cap = n.actualBoundingBoxAscent / 100;
      if (A && cap) {
        const baseline = (1 - (A + D)) / 2 + A; // line-height: 1
        const pad = 0.03;
        box.style.setProperty("--wm-h", `${(cap + pad * 2).toFixed(4)}em`);
        word.style.setProperty("--wm-mt", `${(pad - (baseline - cap)).toFixed(4)}em`);
      }
    };

    let cancelled = false;
    fit();
    (document.fonts?.ready ?? Promise.resolve()).then(() => !cancelled && fit()).catch(() => undefined);
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      // still picture: Cookie asleep, Zs shown
      el.querySelectorAll(".ck-z").forEach((z) => z.setAttribute("opacity", "1"));
      return;
    }
    const { gsap, ScrollTrigger } = getGsap();

    const ctx = gsap.context(() => {
      // the loose lines draw in slowly as the footer arrives
      el.querySelectorAll<SVGPathElement>(".blue__doodles path, .ck-guide").forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "center center", scrub: 1 } },
        );
      });

      // The name's letters rise as the footer scrolls in; the closing message fades up
      gsap.from(".wordmark span", {
        yPercent: 100,
        ease: "none",
        stagger: 0.06,
        scrollTrigger: { trigger: ".footer", start: "top 85%", end: "bottom bottom", scrub: 0.6 },
      });
      gsap.from(".footer__top > :not(.footer__cookie)", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "expo.out",
        scrollTrigger: { trigger: ".footer", start: "top 80%" },
      });

      // Cookie sleeps: slow breaths, a head that nuzzles down into the paws, Zs drifting up
      const dog = el.querySelector<SVGGElement>(".ck-body");
      const head = el.querySelector<SVGGElement>(".ck-head");
      const zs = gsap.utils.toArray<SVGImageElement>(".ck-z");
      const shadow = el.querySelector<SVGEllipseElement>(".ck-shadow");
      const twinkle = gsap.utils.toArray<SVGPathElement>(".ck-sparkle, .ck-plus");
      if (dog && head && zs.length) {
        gsap.set(dog, { svgOrigin: CK.floor });
        gsap.set(head, { svgOrigin: CK.neck });
        const sleep = gsap.timeline({ paused: true });
        // breathing: the whole body swells and settles (one breath = 4.4 s)
        sleep.fromTo(dog, { scaleY: 1, scaleX: 1 }, { scaleY: 1.022, scaleX: 0.996, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
        // the shadow on the ground breathes with him
        if (shadow) sleep.fromTo(shadow, { scaleX: 1, opacity: 0.85 }, { scaleX: 1.025, opacity: 1, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 50%" }, 0);
        // snuggling: the head follows the breath, dipping toward the paws on the out-breath
        sleep.fromTo(head, { rotation: 0, y: 0 }, { rotation: -1.1, y: 3, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0.35);
        // every so often a deeper burrow, then a settle
        const burrow = gsap.timeline({ repeat: -1, repeatDelay: 5.5, delay: 3 });
        burrow
          .to(head, { x: -4, rotation: -1.9, y: 5, duration: 1.3, ease: "sine.inOut" })
          .to(head, { x: -4, duration: 1.2 })
          .to(head, { x: 0, rotation: 0, y: 0, duration: 1.8, ease: "sine.inOut" });
        // Zs: small, medium, large rise in turn, hang there, then fade away together
        const z = gsap.timeline({ repeat: -1 });
        zs.forEach((el2, i) => {
          z.fromTo(
            el2,
            { opacity: 0, y: 34, scale: 0.55, transformOrigin: "50% 100%" },
            { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.6)" },
            i * 0.7,
          );
          z.to(el2, { y: -10, duration: 2.6, ease: "sine.inOut" }, i * 0.7 + 0.9);
        });
        z.to(zs, { opacity: 0, y: "-=30", duration: 1, ease: "power1.in", stagger: 0.08 }, 3.9);
        z.to({}, { duration: 0.9 });
        sleep.add(z, 0);
        sleep.add(burrow, 0);
        // the red marks twinkle, softly and out of step with each other
        twinkle.forEach((t, i) =>
          sleep.fromTo(t, { scale: 0.86, transformOrigin: "50% 50%" }, { scale: 1.08, duration: 2.4 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0),
        );
        // only run while Cookie is on screen
        ScrollTrigger.create({
          trigger: ".footer__cookie",
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => sleep.paused(!self.isActive),
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div className="blue" ref={root}>
      <Doodles />

      <footer className="footer">
        <div className="wrap">
          <div className="footer__top">
            <div className="footer__main">
              <p className="footer__kicker">Okay, that's enough website.</p>
              <h2 className="footer__title">
                Have a good idea?
                <br />
                Let's make it real.
              </h2>
              <p className="footer__text">
                Have a project in mind, or just want to explore an idea? I'd love to hear what you're thinking.
              </p>
              <Magnetic>
                <Link className="btn" to="/contact">
                  LET'S TALK <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden />
                </Link>
              </Magnetic>
            </div>

            {/* <nav className="footer__socials" aria-label="Social">
              <a className="tlink" href={LINKEDIN_URL} target="_blank" rel="noreferrer">
                LINKEDIN <ArrowUpRight size={18} strokeWidth={2.5} aria-hidden />
              </a>
              <a className="tlink" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                INSTAGRAM <ArrowUpRight size={18} strokeWidth={2.5} aria-hidden />
              </a>
              <a className="tlink" href={`mailto:${EMAIL}`}>
                EMAIL <ArrowUpRight size={18} strokeWidth={2.5} aria-hidden />
              </a>
            </nav> */}


            <nav className="footer__socials" aria-label="Contact details">
              <a
                className="tlink"
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                EMAIL <ArrowUpRight size={18} strokeWidth={2.5} aria-hidden />
              </a>

              <a className="tlink" href={PHONE_LINK}>
                CALL <ArrowUpRight size={18} strokeWidth={2.5} aria-hidden />
              </a>
            </nav>


            <div className="footer__cookie" role="img" aria-label="Cookie, my dog, fast asleep">
              <svg viewBox={CK.view} aria-hidden="true">
                <defs>
                  {/* the head layer fades out toward the shoulder, so it blends into the body instead of ending on a hard line */}
                  <linearGradient id="ck-head-fade" gradientUnits="userSpaceOnUse" x1="900" y1="0" x2="1080" y2="0">
                    <stop offset="0" stopColor="#fff" />
                    <stop offset="1" stopColor="#000" />
                  </linearGradient>
                  <mask id="ck-head-mask" maskUnits="userSpaceOnUse" x="0" y="300" width="1448" height="700">
                    <rect x="0" y="300" width="1448" height="700" fill="url(#ck-head-fade)" />
                  </mask>
                </defs>
                <path className="ck-guide" d={GUIDE} />
                <path className="ck-star" d={STAR} transform="translate(-110 0)" />
                <ellipse className="ck-shadow" cx="730" cy="1000" rx="610" ry="24" />
                <path className="ck-ground" d={GROUND} />
                <g className="ck-body">
                  <image href={cookieSleep} x={CK.dog.x} y={CK.dog.y} width={CK.dog.w} height={CK.dog.h} />
                  <g className="ck-head">
                    <image href={cookieSleep} x={CK.dog.x} y={CK.dog.y} width={CK.dog.w} height={CK.dog.h} mask="url(#ck-head-mask)" />
                  </g>
                </g>
                {CK.z.map((z, i) => (
                  <image className="ck-z" key={i} href={z.src} x={z.x} y={z.y} width={z.w} height={z.h} opacity="0" />
                ))}
                <path className="ck-sparkle" d={SPARKLE} />
                <path className="ck-plus" d={PLUS} />
              </svg>
            </div>
          </div>

          <div className="footer__bar">
            <span>© 2026 NIRANJAN JAGTAP. ALL RIGHTS RESERVED.</span>
            <span>MADE WITH INTENT. BUILT WITH CARE.</span>
          </div>

          <div className="wordmark-box">
            <p className="wordmark" aria-hidden="true">
              {WORD.map((l, i) => (
                <span key={i}>{l}</span>
              ))}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
