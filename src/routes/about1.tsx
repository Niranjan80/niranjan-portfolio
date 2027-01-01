import { useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/portfolio/About";
import { ContactFooter } from "@/components/portfolio/ContactFooter";
import { Nav } from "@/components/portfolio/Nav";
import { SmoothScroll } from "@/components/portfolio/SmoothScroll";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import understand from "@/assets/approach-understand.webp";
import design from "@/assets/approach-design.webp";
import build from "@/assets/approach-build.webp";
import "@/pages.css";

export const Route = createFileRoute("/about1")({
  head: () => ({
    meta: [
      { title: "About — Niranjan Jagtap" },
      {
        name: "description",
        content: "Niranjan Jagtap designs and builds digital experiences.",
      },
    ],
  }),
  component: AboutPage,
});

const LINES = [
  { text: "Designer by thinking.", cls: "" },
  { text: "Developer by building.", cls: "me__line--blue" },
];
const STAR =
  "M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z";

function AboutPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const curtain = el.querySelector<HTMLElement>(".me__curtain");
    if (prefersReducedMotion()) {
      curtain?.remove();
      return;
    }
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.set(".me__under path", { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      // 1. a red curtain says hello, then lifts away
      tl.from(".me__hello .c", {
        yPercent: 120,
        rotate: 14,
        duration: 0.8,
        stagger: 0.05,
      })
        .to(
          ".me__hello",
          { scale: 1.06, duration: 0.5, ease: "power1.inOut" },
          "-=0.2",
        )
        .to(
          curtain,
          { yPercent: -101, duration: 1, ease: "expo.inOut" },
          "+=0.05",
        )
        .set(curtain, { display: "none" })
        // 2. the headline lands letter by letter, each one with a little tilt
        .from(
          ".me__line .c",
          {
            yPercent: 115,
            rotate: () => gsap.utils.random(-14, 14),
            duration: 1.1,
            stagger: { each: 0.028, from: "start" },
          },
          "-=0.55",
        )
        // 3. the hand-drawn loop and underline draw themselves, the extras pop in
        .to(
          ".me__under path",
          { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" },
          "-=0.9",
        )
        .from(
          ".me__star, .me__plus",
          {
            scale: 0,
            rotate: -120,
            duration: 0.9,
            stagger: 0.12,
            ease: "back.out(2)",
          },
          "-=1.2",
        )
        .from(
          ".me__pill",
          {
            y: 40,
            opacity: 0,
            rotate: -12,
            duration: 0.9,
            ease: "back.out(1.7)",
          },
          "-=0.9",
        )
        .from(".me__scroll", { opacity: 0, y: -10, duration: 0.8 }, "-=0.3");

      // things keep gently alive
      gsap.to(".me__star", {
        rotate: "+=360",
        duration: 14,
        repeat: -1,
        ease: "none",
      });
      gsap.to(".me__pill", {
        y: -8,
        rotate: 2,
        duration: 2.2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: 3,
      });

      // the two lines drift apart as you scroll away
      const scrub = {
        trigger: ".me__hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      };
      gsap.to(".me__line:nth-child(1)", { xPercent: -7, scrollTrigger: scrub });
      gsap.to(".me__line:nth-child(2)", { xPercent: 7, scrollTrigger: scrub });

      // Understand / Design / Build: quiet parallax, a soft blob, an underline that draws
      gsap.utils.toArray<HTMLElement>(".me__plates li").forEach((li, i) => {
        const at = {
          trigger: li,
          start: "top 88%",
          toggleActions: "play none none none",
        };
        gsap.from(li.querySelector("img"), {
          opacity: 0,
          scale: 0.92,
          rotate: i % 2 ? 3 : -3,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: at,
        });
        gsap.fromTo(
          li.querySelector("img"),
          { y: 26 },
          {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: li,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
        gsap.fromTo(
          li.querySelector(".me__blob"),
          { scale: 0.55, rotate: 0 },
          {
            scale: 1.05,
            rotate: 40,
            ease: "none",
            scrollTrigger: {
              trigger: li,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
        gsap.from(li.querySelector("h2"), {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: at,
        });
        gsap.fromTo(
          li.querySelector(".me__ul path"),
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            delay: 0.3,
            ease: "power2.out",
            scrollTrigger: at,
          },
        );
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const chars = (t: string) =>
    t.split(" ").map((w, i) => (
      <span className="me__w" key={i}>
        {Array.from(w).map((c, j) => (
          <span className="mask" key={j}>
            <span className="c">{c}</span>
          </span>
        ))}{" "}
      </span>
    ));

  return (
    <div className="pf me" ref={root}>
      <SmoothScroll />
      <div className="me__curtain" aria-hidden="true">
        <p className="me__hello">
          {Array.from("HELLO.").map((c, i) => (
            <span className="mask" key={i}>
              <span className="c">{c}</span>
            </span>
          ))}
        </p>
      </div>
      <Nav home={false} />
      <main>
        <header className="me__hero">
          <p className="me__pill">Hi, I’m Niranjan</p>
          {[
            ["me__star", "8%", "22%", 34],
            ["me__star me__star--red", "86%", "70%", 26],
          ].map(([c, l, t, s]) => (
            <svg
              key={String(l)}
              className={String(c)}
              style={{ left: l, top: t, width: s, height: s }}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d={STAR} />
            </svg>
          ))}
          <svg className="me__plus" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2v20M2 12h20" />
          </svg>
          <h1
            className="me__title"
            aria-label="Designer by thinking. Developer by building."
          >
            {LINES.map((l) => (
              <span
                className={`me__line ${l.cls}`}
                key={l.text}
                aria-hidden="true"
              >
                {chars(l.text)}
                {l.cls && (
                  <svg
                    className="me__under"
                    viewBox="0 0 600 24"
                    preserveAspectRatio="none"
                  >
                    <path
                      pathLength={1}
                      d="M4 16C110 4 200 22 300 12S500 6 596 14"
                    />
                  </svg>
                )}
              </span>
            ))}
          </h1>
          <p className="me__scroll" aria-label="Scroll down">
            <i />
          </p>
        </header>
        <About standalone />
        <ul className="me__plates">
          {[
            ["01", "Understand", understand],
            ["02", "Design", design],
            ["03", "Build", build],
          ].map(([n, name, src]) => (
            <li key={name}>
              <i className="me__blob" aria-hidden="true" />
              <img src={src} alt="" loading="lazy" />
              <h2>
                <small>{n}</small> {name}
                <svg
                  className="me__ul"
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path pathLength={1} d="M2 8C50 2 110 11 198 4" />
                </svg>
              </h2>
            </li>
          ))}
        </ul>
      </main>
      <ContactFooter />
    </div>
  );
}
