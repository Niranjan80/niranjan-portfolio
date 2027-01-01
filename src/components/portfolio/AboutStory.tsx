import { useEffect, useRef } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

/** Chapters 02–04 of About, plus the closing line. */
export function AboutStory() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = getGsap();
    const reduced = prefersReducedMotion();

    // --- "make sense." gets circled by a pencil -------------------------------------------
    const ms = el.querySelector<HTMLElement>(".story__ms")!;
    const svg = ms.querySelector<SVGSVGElement>(".story__pen")!;
    const path = svg.querySelector<SVGPathElement>(".story__penpath")!;
    const pencil = svg.querySelector<SVGGElement>(".story__pencil")!;
    /** Draws a slightly wobbly, overshooting loop around the words, in the svg's own pixels. */
    const build = () => {
      const w = svg.clientWidth || 600;
      const h = svg.clientHeight || 200;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const pts: string[] = [];
      for (let i = 0; i <= 90; i++) {
        const t = i / 90;
        const a = Math.PI * 0.85 + t * Math.PI * 2.18;
        const k = 1 + 0.05 * t;
        pts.push(
          `${i ? "L" : "M"}${(w / 2 + Math.cos(a) * w * 0.47 * k).toFixed(1)} ${(h / 2 + Math.sin(a) * h * 0.44 * k).toFixed(1)}`,
        );
      }
      path.setAttribute("d", pts.join(""));
    };
    build();

    const at = (trigger: Element | string, extra = {}) => ({
      trigger,
      start: "top 82%",
      refreshPriority: -1,
      ...extra,
    });
    const ctx = gsap.context(() => {
      if (reduced) return; // the loop simply stays drawn
      const len0 = () => path.getTotalLength();
      gsap.set(path, { strokeDasharray: 1e5, strokeDashoffset: 1e5 });

      const p = { v: 0 };
      const play = () => {
        build();
        const len = len0();
        const start = path.getPointAtLength(0);
        const w = svg.clientWidth;
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.set(pencil, { x: w + 80, y: -60, opacity: 1 });
        gsap
          .timeline()
          .to(pencil, {
            x: start.x,
            y: start.y,
            duration: 0.6,
            ease: "power3.out",
          })
          .to(p, {
            v: 1,
            duration: 1.5,
            ease: "power1.inOut",
            onUpdate: () => {
              const L = p.v * len;
              const pt = path.getPointAtLength(L);
              gsap.set(pencil, { x: pt.x, y: pt.y });
              path.style.strokeDashoffset = String(len - L);
            },
          })
          .to(
            pencil,
            {
              x: "+=240",
              y: "-=150",
              rotate: 25,
              opacity: 0,
              duration: 0.6,
              ease: "power2.in",
            },
            "<0.1",
          );
      };
      gsap.to(
        {},
        {
          duration: 0,
          scrollTrigger: at(ms, {
            start: "top 75%",
            once: true,
            onEnter: play,
          }),
        },
      );

      // --- the rest ---------------------------------------------------------------------------
      gsap.utils.toArray<HTMLElement>(".story__sheet").forEach((s) => {
        gsap.from(s.querySelectorAll(".story__rise"), {
          y: 60,
          opacity: 0,
          duration: 1,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: at(s),
        });
      });
      gsap.from(".story__duo b", {
        xPercent: (i: number) => (i ? 45 : -45),
        ease: "none",
        scrollTrigger: at(".story__duo", {
          start: "top 95%",
          end: "top 40%",
          scrub: 0.6,
        }),
      });
      // whole journey: marker sweeps in, "one part" gets crossed out
      const j = ".story__journey";
      gsap.from(`${j} mark`, {
        backgroundSize: "0% 100%",
        duration: 1.1,
        ease: "power3.inOut",
        scrollTrigger: at(j, { start: "top 75%" }),
      });
      gsap.from(`${j} s`, {
        "--s": 0,
        duration: 0.7,
        delay: 0.9,
        ease: "power2.inOut",
        scrollTrigger: at(j, { start: "top 75%" }),
      });
      gsap.from(".story__note", {
        y: 90,
        rotate: 0,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "back.out(1.6)",
        scrollTrigger: at(".story__notes"),
      });
      gsap.from(".story__end span", {
        xPercent: (i: number) => (i % 2 ? 18 : -18),
        opacity: 0,
        stagger: 0.2,
        ease: "none",
        scrollTrigger: at(".story__end", {
          start: "top 90%",
          end: "top 45%",
          scrub: 0.6,
        }),
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div className="story" ref={root}>
      <section className="story__sheet story__sheet--ivory">
        <p className="label story__rise">02 / How I see things</p>
        <h2 className="story__sense">
          <span className="story__old story__rise">
            Good design isn’t just about making things look good.
          </span>
          <span className="story__new story__rise">
            It’s about making things
          </span>
          <span className="story__ms">
            <span className="story__msw">make sense.</span>
            <svg className="story__pen" aria-hidden="true">
              <path className="story__penpath" />
              <g className="story__pencil">
                <g transform="rotate(-42)">
                  <path
                    d="M0 0L34-9V9Z"
                    fill="#f3d9b1"
                    stroke="#111"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <path d="M0 0L11-3V3Z" fill="#111" />
                  <rect
                    x="34"
                    y="-9"
                    width="118"
                    height="18"
                    fill="#0242aa"
                    stroke="#111"
                    strokeWidth="3"
                  />
                  <rect
                    x="152"
                    y="-9"
                    width="12"
                    height="18"
                    fill="#f5f0e8"
                    stroke="#111"
                    strokeWidth="3"
                  />
                  <rect
                    x="164"
                    y="-9"
                    width="24"
                    height="18"
                    rx="6"
                    fill="#e02020"
                    stroke="#111"
                    strokeWidth="3"
                  />
                </g>
              </g>
            </svg>
          </span>
        </h2>
        <div className="story__cols">
          <p className="story__rise">
            I’m naturally curious about how things work, why people interact
            with them the way they do, and how even the smallest details can
            make an experience better.
          </p>
          <p className="story__rise">
            I like experimenting with ideas, trying different directions and
            figuring out what works best. Sometimes it’s a layout that needs
            another look; sometimes it’s an interaction that needs a little more
            thought. I enjoy that process of figuring things out and making them
            better.
          </p>
        </div>
      </section>

      <section className="story__sheet story__sheet--blue">
        <p className="label story__rise">03 / Where design meets development</p>
        <p className="story__duo" aria-hidden="true">
          <b>Design</b>
          <i>+</i>
          <b>{"<Code/>"}</b>
        </p>
        <h2 className="story__journey story__rise">
          I like being <mark>involved in the whole journey,</mark>
          <br />
          not just <s>one part</s> of it.
        </h2>
        <div className="story__cols">
          <p className="story__rise">
            For me, design and development go hand in hand. Designing an
            interface is one thing, but bringing it to life through code is
            where the experience really starts to take shape.
          </p>
          <p className="story__rise">
            I enjoy working with both sides of the process, from shaping the
            visual direction and thinking through interactions to building the
            details that make everything feel connected.
          </p>
          <p className="story__rise">
            It’s that combination of creativity and problem-solving that keeps
            me interested in what I do.
          </p>
        </div>
      </section>

      <section className="story__sheet story__sheet--ivory story__sheet--right">
        <p className="label story__rise">04 / The little things matter</p>
        <h2 className="story__big story__rise">
          Because the difference is often in the details.
        </h2>
        <ul className="story__notes">
          <li className="story__note">
            <span className="demo demo--slide" aria-hidden="true" />A thoughtful
            transition.
          </li>
          <li className="story__note">
            <span className="demo demo--place" aria-hidden="true" />A
            well-placed element.
          </li>
          <li className="story__note">
            <span className="demo demo--button" aria-hidden="true">
              Press me
            </span>
            A button that feels just right.
          </li>
        </ul>
        <div className="story__cols">
          <p className="story__rise">
            These might seem like small things, but they all contribute to how
            someone experiences a product.
          </p>
          <p className="story__rise">
            I enjoy exploring those details and finding ways to make digital
            experiences feel more natural, intuitive, and enjoyable.
          </p>
          <p className="story__rise">
            I’m still learning, experimenting, and discovering new ways to
            approach things. And honestly, that’s one of my favourite parts of
            this journey.
          </p>
        </div>
      </section>

      <p className="story__end">
        <span>Always curious.</span> <span>Always creating.</span>{" "}
        <span>Never done exploring.</span>
      </p>
    </div>
  );
}
