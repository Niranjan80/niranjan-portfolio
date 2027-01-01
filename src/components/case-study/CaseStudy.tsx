import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Block, CaseStudyData, Shot } from "./types";
import "./case-study.css";

/* ---------- small building blocks ---------- */

/** Splits text into masked words (or characters) so GSAP can slide them up. */
function Split({
  text,
  as: Tag = "h2",
  chars = false,
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  chars?: boolean;
  className?: string;
}) {
  const parts = chars ? text.split("") : text.split(" ");
  return (
    <Tag className={`cs-split ${className}`} aria-label={text}>
      {parts.map((w, i) => (
        <span key={i} className="cs-w" aria-hidden="true">
          <span className="cs-wi">{w}</span>
          {!chars && " "}
        </span>
      ))}
    </Tag>
  );
}

function Img({
  shot,
  className = "",
  parallax = false,
  speed,
}: {
  shot: Shot;
  className?: string;
  parallax?: boolean;
  speed?: number;
}) {
  return (
    <figure className={`cs-img ${className}`} data-speed={speed}>
      <div className="cs-img-in">
        <img
          src={shot.src}
          alt={shot.alt}
          loading="lazy"
          decoding="async"
          data-parallax={parallax ? "" : undefined}
        />
      </div>
    </figure>
  );
}

/** Button that leans toward the pointer. */
function Magnetic({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (
      !el ||
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: (e.clientX - r.left - r.width / 2) * 0.3,
      y: (e.clientY - r.top - r.height / 2) * 0.4,
      duration: 0.5,
      ease: "power3.out",
    });
  };
  const leave = () =>
    gsap.to(ref.current, {
      x: 0,
      y: 0,
      duration: 0.9,
      ease: "elastic.out(1,0.4)",
    });
  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`cs-btn ${className}`}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <span>{children}</span>
    </a>
  );
}

const Head = ({ title, lead }: { title: string; lead: string }) => (
  <>
    <Split text={title} />
    <p className="cs-lead" data-fade>
      {lead}
    </p>
  </>
);

/* ---------- blocks ---------- */

function Section({ block }: { block: Block }) {
  const dark = "dark" in block && block.dark ? " cs-dark" : "";
  switch (block.type) {
    case "intro":
      return (
        <section className="cs-section">
          <div className="cs-wrap cs-split2">
            <Split as="p" text={block.quote} className="cs-quote" />
            <div>
              <Head title={block.title} lead={block.lead} />
              {block.body && <p data-fade>{block.body}</p>}
            </div>
          </div>
        </section>
      );
    case "steps":
      return (
        <section className={`cs-section${dark}`}>
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <ol className="cs-steps">
              {block.steps.map((s) => (
                <li key={s.t}>
                  <b>{s.t}</b>
                  <span>{s.d}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );
    case "stack":
      return (
        <section className={`cs-section${dark}`}>
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <div className="cs-stack">
              {block.shots.map((s) => (
                <Img key={s.src} shot={s} className="cs-frame" />
              ))}
            </div>
            {block.caption && (
              <p className="cs-cap" data-fade>
                {block.caption}
              </p>
            )}
          </div>
        </section>
      );
    case "rail":
      return (
        <section className={`cs-rail${dark}`} data-rail>
          <div className="cs-rail-head cs-wrap">
            <Head title={block.title} lead={block.lead} />
          </div>
          <div className="cs-track" data-track>
            {block.shots.map((s) => (
              <figure key={s.src} className="cs-phone">
                <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
                {s.caption && <figcaption>{s.caption}</figcaption>}
              </figure>
            ))}
          </div>
          <div className="cs-rail-bar" aria-hidden="true">
            <i data-bar />
          </div>
        </section>
      );
    case "compare":
      return (
        <section className="cs-section">
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <div className="cs-compare">
              {block.items.map((it, i) => (
                <div key={it.label} data-speed={i ? 0.5 : -0.5}>
                  <figure className="cs-phone cs-phone--lg">
                    <img
                      src={it.shot.src}
                      alt={it.shot.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                  <h3>{it.label}</h3>
                  <p>{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case "pair":
      return (
        <section className="cs-section">
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <div className="cs-pair">
              <Img shot={block.wide} className="cs-frame" />
              <figure className="cs-phone">
                <img
                  src={block.phone.src}
                  alt={block.phone.alt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
            <p className="cs-cap" data-fade>
              {block.caption}
            </p>
          </div>
        </section>
      );
    case "language":
      return (
        <section className="cs-section cs-dark">
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <div className="cs-sw">
              {block.swatches.map((c) => (
                <div key={c.hex} style={{ background: c.hex, color: c.fg }}>
                  <span>{c.name}</span>
                  <small>{c.hex}</small>
                </div>
              ))}
            </div>
            {block.specimens.length > 0 && (
              <div className="cs-type">
                {block.specimens.map((t) => (
                  <div key={t.big}>
                    <div className={`cs-big${t.sans ? " cs-big--sans" : ""}`}>
                      {t.big}
                    </div>
                    <p>{t.text}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="cs-stack">
              {block.shots.map((s) => (
                <Img key={s.src} shot={s} className="cs-frame" />
              ))}
            </div>
          </div>
        </section>
      );
    case "triple":
      return (
        <section className="cs-section">
          <div className="cs-wrap">
            <Split text={block.title} />
            <div className="cs-triple">
              {block.items.map((i) => (
                <div key={i.t} data-fade>
                  <h3>{i.t}</h3>
                  <p>{i.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case "gallery":
      return (
        <section className={`cs-section${dark}`}>
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <div className="cs-gal">
              {block.shots.map((s, i) => (
                <Img key={s.src} shot={s} parallax speed={i % 2 ? 0.6 : -0.3} />
              ))}
            </div>
          </div>
        </section>
      );
    case "contribution":
      return (
        <section className="cs-section">
          <div className="cs-wrap">
            <Head title={block.title} lead={block.lead} />
            <ul className="cs-tags">
              {block.tags.map((t) => (
                <li key={t} data-fade>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
  }
}

/* ---------- page ---------- */

export function CaseStudy({ data }: { data: CaseStudyData }) {
  const root = useRef<HTMLDivElement>(null);
  const { hero } = data;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const q = <T extends Element>(s: string) => gsap.utils.toArray<T>(s, el);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero entrance: one orchestrated moment.
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(
          ".cs-hero .cs-wi",
          { yPercent: 115, duration: 1.5, stagger: 0.07 },
          0.1,
        )
        .from(
          ".cs-hero-bg",
          { scale: 1.18, duration: 2.6, ease: "power3.out" },
          0,
        )
        .from(
          ".cs-hero-fade",
          { y: 30, opacity: 0, duration: 1.1, stagger: 0.12 },
          0.7,
        )
        .from(
          ".cs-hero-phone",
          { yPercent: 40, opacity: 0, duration: 1.6, stagger: 0.18 },
          0.4,
        );

      // Hero parallax on scroll.
      gsap.to(".cs-hero-bg", {
        yPercent: 16,
        ease: "none",
        scrollTrigger: {
          trigger: ".cs-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(".cs-hero-copy", {
        yPercent: -12,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: {
          trigger: ".cs-hero",
          start: "center top",
          end: "bottom top",
          scrub: true,
        },
      });
      q(".cs-hero-phone").forEach((p, i) =>
        gsap.to(p, {
          y: i ? -150 : -70,
          ease: "none",
          scrollTrigger: {
            trigger: ".cs-hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }),
      );

      // Reading progress.
      gsap.to(".cs-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
      });

      // Headlines slide up word by word.
      q<HTMLElement>(".cs-split:not(.cs-hero .cs-split)").forEach((h) =>
        gsap.from(h.querySelectorAll(".cs-wi"), {
          yPercent: 118,
          rotate: 3,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: h, start: "top 88%" },
        }),
      );

      // Soft fades for copy.
      q("[data-fade]").forEach((f) =>
        gsap.from(f, {
          y: 36,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: f, start: "top 92%" },
        }),
      );

      // Screens open like a curtain as they arrive.
      q(".cs-img").forEach((f) =>
        gsap.fromTo(
          f,
          { clipPath: "inset(10% 6% 10% 6% round 18px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "power3.out",
            scrollTrigger: {
              trigger: f,
              start: "top 92%",
              end: "top 45%",
              scrub: 0.7,
            },
          },
        ),
      );
      q(".cs-img img[data-parallax]").forEach((i) =>
        gsap.fromTo(
          i,
          { scale: 1.2, yPercent: -7 },
          {
            scale: 1,
            yPercent: 7,
            ease: "none",
            scrollTrigger: { trigger: i, scrub: true },
          },
        ),
      );

      // Elements with their own scroll speed.
      q<HTMLElement>("[data-speed]").forEach((s) => {
        const v = parseFloat(s.dataset['speed'] || "0");
        if (v)
          gsap.fromTo(
            s,
            { y: v * 90 },
            {
              y: v * -90,
              ease: "none",
              scrollTrigger: {
                trigger: s,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
      });

      // Step lists draw their rules in.
      q(".cs-steps").forEach((ol) =>
        gsap.from(ol.querySelectorAll("li"), {
          opacity: 0,
          y: 40,
          "--rule": 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.14,
          scrollTrigger: { trigger: ol, start: "top 85%" },
        }),
      );
    });

    // Phone rails: pinned and scrubbed sideways on desktop, native swipe on small screens.
    mm.add(
      "(min-width: 861px) and (prefers-reduced-motion: no-preference)",
      () => {
        q<HTMLElement>("[data-rail]").forEach((rail) => {
          const track = rail.querySelector<HTMLElement>("[data-track]")!;
          const bar = rail.querySelector("[data-bar]");
          const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
          const st = {
            trigger: rail,
            pin: true,
            start: "top top",
            end: () => `+=${dist()}`,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          };
          gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: st });
          if (bar)
            gsap.fromTo(
              bar,
              { scaleX: 0 },
              { scaleX: 1, ease: "none", scrollTrigger: st },
            );
        });
      },
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div ref={root} className="cs" data-cs-theme={data.theme}>
      <div className="cs-progress" aria-hidden="true" />
      <Link to="/work" className="cs-back">
        Back to projects
      </Link>

      <header className="cs-hero">
        {hero.bg && (
          <div
            className="cs-hero-bg"
            style={{ backgroundImage: `url(${hero.bg})` }}
          />
        )}
        {hero.phones && (
          <div className="cs-hero-phones" aria-hidden={false}>
            {hero.phones.map((p) => (
              <img
                key={p.src}
                className="cs-hero-phone"
                src={p.src}
                alt={p.alt}
              />
            ))}
          </div>
        )}
        <div className="cs-wrap cs-hero-copy">
          <h1
            className="cs-title"
            aria-label={`${hero.title} ${hero.suffix ?? ""}`}
          >
            <Split
              as="span"
              text={hero.title}
              chars
              className="cs-title-main"
            />
            {hero.suffix && (
              <Split
                as="span"
                text={hero.suffix}
                chars
                className="cs-title-suffix"
              />
            )}
          </h1>
          <p className="cs-hero-intro cs-hero-fade">{hero.intro}</p>
          <dl className="cs-meta cs-hero-fade">
            {hero.meta.map((m) => (
              <div key={m.k}>
                <dt>{m.k}</dt>
                <dd>{m.v}</dd>
              </div>
            ))}
          </dl>
          {hero.figma && (
            <div className="cs-hero-fade">
              <Magnetic href={hero.figma}>Open the Figma file</Magnetic>
            </div>
          )}
        </div>
      </header>

      <main>
        {data.blocks.map((b, i) => (
          <Section key={i} block={b} />
        ))}
      </main>

      <footer className="cs-next cs-dark">
        <div className="cs-wrap">
          <p>Next project</p>
          <Link
            to="/case-studies/$slug"
            params={{ slug: data.next.slug }}
            className="cs-next-link"
          >
            <span>{data.next.name}</span>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path
                d="M8 24h30M26 12l12 12-12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </Link>
        </div>
      </footer>
    </div>
  );
}
