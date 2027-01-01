import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import cookieImg from "@/assets/cookie.webp";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { EMAIL, PHONE, PHONE_HREF } from "./content";
import { Magnetic } from "./Magnetic";

/** The faint line-drawings behind the blue sections */
export function Doodles() {
  return (
    <svg
      className="blue__doodles"
      viewBox="0 0 1440 1600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <path d="M-40 260 C 180 120, 420 160, 470 330 C 520 500, 260 560, 220 430 C 180 300, 420 240, 640 320 S 980 520, 1140 420" />
      <path d="M1500 140 C 1300 60, 1160 160, 1220 280 C 1280 400, 1460 360, 1420 250" />
      <path d="M120 980 C 300 900, 520 1000, 600 880 C 660 790, 560 720, 500 790 C 440 860, 560 980, 760 960 S 1180 860, 1500 980" />
      <path d="M980 640 l 22 -60 l 22 60 l 60 22 l -60 22 l -22 60 l -22 -60 l -60 -22 Z" />
      <path d="M80 1400 C 260 1300, 420 1460, 640 1380 S 1000 1280, 1280 1440" />
    </svg>
  );
}

/** The "Let's talk" page: Cookie, the headline, the ways to reach me. Lives at /contact. */
export function Contact({ overlay = false }: { overlay?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!overlay) window.scrollTo(0, 0); // arriving from a button halfway down the home page
    if (prefersReducedMotion()) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      // background doodle lines draw themselves in
      el.querySelectorAll<SVGPathElement>(".blue__doodles path").forEach(
        (p, i) => {
          const len = p.getTotalLength();
          gsap.fromTo(
            p,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              duration: 2.6,
              delay: 0.2 + i * 0.15,
              ease: "power2.out",
            },
          );
        },
      );

      // the page is the whole story now, so it simply plays on arrival (no scroll trigger)
      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
      tl.from(".cookie", { y: 120, opacity: 0, rotate: -6, duration: 1.4 })
        .from(
          ".contact__title .mask > span",
          { yPercent: 105, duration: 1.2, stagger: 0.1 },
          0.1,
        )
        .from(
          ".contact__copy > *:not(h2)",
          { y: 24, opacity: 0, duration: 1, stagger: 0.08 },
          0.4,
        );

      el.querySelectorAll<SVGPathElement>(".cookie__accents path").forEach(
        (p, i) => {
          const len = p.getTotalLength();
          tl.fromTo(
            p,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.8, ease: "power2.out" },
            0.8 + i * 0.08,
          );
        },
      );

      // Cookie looks toward the cursor, very slightly
      if (window.matchMedia("(pointer: fine)").matches) {
        const img = el.querySelector(".cookie img");
        const rot = gsap.quickTo(img, "rotate", {
          duration: 1.2,
          ease: "power3.out",
        });
        const onMove = (e: PointerEvent) =>
          rot((e.clientX / window.innerWidth - 0.5) * 4);
        el.addEventListener("pointermove", onMove);
        return () => el.removeEventListener("pointermove", onMove);
      }
      return undefined;
    }, el);

    return () => ctx.revert();
  }, [overlay]);

  return (
    <div className="blue" ref={root}>
      <Doodles />

      <section
        className="wrap contact"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="contact__art">
          <figure className="cookie">
            <img
              src={cookieImg}
              width={790}
              height={1232}
              loading="lazy"
              decoding="async"
              alt="Illustration of Cookie, a cream and brown Shih Tzu with a pink hair tie, standing on his hind legs"
            />
            <svg
              className="cookie__accents"
              viewBox="0 0 136 120"
              aria-hidden="true"
            >
              <path className="acc-red" d="M30 14 L31 24 M25 19 L36 18" />
              <path
                className="acc-ivory"
                d="M18 34 C 14 30, 12 26, 14 22 M 22 30 C 20 26, 21 22, 24 20"
              />
              <path
                className="acc-red"
                d="M104 10 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 Z"
              />
              <g className="wag">
                <path
                  className="acc-ivory"
                  d="M112 80 C 116 78, 119 80, 121 83 M 113 88 C 118 87, 121 89, 124 92"
                />
              </g>
              <path
                className="acc-ivory"
                d="M20 113 C 45 110, 80 115, 120 111"
              />
            </svg>
            <span className="contact__shadow" aria-hidden="true" />
          </figure>
        </div>

        <div className="contact__copy">
          <h2 className="contact__title" id="contact-title">
            <span className="mask">
              <span>Let's</span>
            </span>
            <span className="mask">
              <span>
                Talk<span className="accent">.</span>
              </span>
            </span>
          </h2>
          <p className="contact__text">
            Got a project, an idea, or just want to say hi? I'd love to hear
            from you.
          </p>
          <div className="contact__ctas">
            <Magnetic>
              <a className="btn btn--pill" href={`mailto:${EMAIL}`}>
                LET'S CONNECT
                <span className="btn__bubble" aria-hidden="true">
                  <ArrowUpRight size={18} strokeWidth={2.5} />
                </span>
              </a>
            </Magnetic>
            <a className="tlink" href={PHONE_HREF}>
              CALL <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden />
            </a>
          </div>
          <div className="contact__mail">
            <p className="label">Drop me a line</p>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a className="contact__phone" href={PHONE_HREF}>
              {PHONE}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
