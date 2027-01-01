import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ContactFooter } from "@/components/portfolio/ContactFooter";
import { CookieBox } from "@/components/portfolio/CookieBox";
import { PROJECTS, type Project } from "@/components/portfolio/content";
import { Nav } from "@/components/portfolio/Nav";
import { SmoothScroll } from "@/components/portfolio/SmoothScroll";
import { animateMotif, Artwork } from "@/components/portfolio/Work";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import "@/pages.css";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work — Niranjan Jagtap" },
      {
        name: "description",
        content: "Projects by Niranjan Jagtap: Crox, ZZZ Livings and Flydex.",
      },
    ],
  }),
  component: WorkPage,
});

const LOOK = {
  crox: { art: "circle", shot: "/case-studies/crox/home.jpg" },
  "zzz-livings": { art: "arch", shot: "/case-studies/zzz-living/m-home.jpg" },
  flydex: { art: "steps", shot: undefined },
} as const;

function Tile({ p }: { p: Project }) {
  const look = LOOK[p.slug as keyof typeof LOOK];
  const inner = (
    <>
      <span className="tile__field">
        <Artwork kind={look.art} />
        {look.shot && (
          <img
            className="tile__shot"
            src={look.shot}
            alt={`${p.name} app home screen`}
            loading="lazy"
          />
        )}
      </span>
      <span className="tile__pill">{p.name}</span>
      <span className="tile__cat">{p.category}</span>
    </>
  );
  return p.caseStudy ? (
    <Link
      className="tile"
      to="/case-studies/$slug"
      params={{ slug: p.caseStudy }}
    >
      {inner}
    </Link>
  ) : (
    <a className="tile" href={p.href} target="_blank" rel="noreferrer noopener">
      {inner}
    </a>
  );
}

function WorkPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const api = getGsap();
    const { gsap } = api;
    const ctx = gsap.context(() => {
      gsap.from(".brag__title span > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.09,
        ease: "expo.out",
      });
      gsap.utils
        .toArray<SVGSVGElement>(".motif[data-motif]")
        .forEach((s) => animateMotif(s, api));
      gsap.utils
        .toArray<HTMLElement>(".tile__pill")
        .forEach((el, i) =>
          gsap.to(el, {
            y: -12,
            rotate: i % 2 ? 3 : -3,
            duration: 2 + i * 0.3,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
          }),
        );
      gsap.from(".cbox", {
        xPercent: 110,
        rotate: 8,
        duration: 1.4,
        ease: "back.out(1.1)",
        scrollTrigger: { trigger: ".brag__cookie", start: "top 80%" },
      });
      gsap.to(".cbox__tail", {
        rotation: 9,
        svgOrigin: "1085 290",
        duration: 0.32,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
      gsap.to(".cbox__head", {
        rotation: -3,
        svgOrigin: "680 660",
        duration: 1.6,
        yoyo: true,
        repeat: -1,
        repeatDelay: 1.4,
        ease: "sine.inOut",
      });
      gsap.set(".cbox__lid", { scaleY: 0, transformOrigin: "50% 0%" });
      gsap.to(".cbox__lid", {
        scaleY: 1,
        duration: 0.09,
        yoyo: true,
        repeat: 1,
        ease: "none",
        onComplete() {
          this["restart"](true);
        },
        delay: 2.8,
      });
    }, root.current);
    return () => ctx.revert();
  }, []);

  return (
    <div className="pf brag" ref={root}>
      <SmoothScroll />
      <Nav home={false} />
      <main>
        <h1 className="brag__title" aria-label="A few projects to brag about">
          {["A few projects", "to brag about"].map((l) => (
            <span key={l} aria-hidden="true">
              <span>{l}</span>
            </span>
          ))}
        </h1>
        <div className="brag__grid">
          {PROJECTS.map((p) => (
            <Tile p={p} key={p.slug} />
          ))}
        </div>
        <div className="brag__cookie">
          <p>Cookie has inspected every one of these.</p>
          <CookieBox />
        </div>
      </main>
      <ContactFooter />
    </div>
  );
}
