import { useEffect, useRef } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import understand from "@/assets/approach-understand.webp";
import design from "@/assets/approach-design.webp";
import build from "@/assets/approach-build.webp";

// Hand-inked red underline (generated with the same inking routine as the illustrations)
const UNDERLINE =
  "M7.9 13.1 L14.0 14.3 L20.1 16.5 L26.2 17.6 L32.2 17.4 L38.2 17.3 L44.2 17.1 L50.3 16.9 L56.3 16.7 L62.3 16.5 L68.3 16.2 L74.3 16.0 L80.4 15.7 L86.4 15.5 L92.2 15.3 L98.1 15.3 L104.2 15.3 L110.2 15.3 L116.3 15.3 L122.1 15.4 L128.1 15.8 L134.1 16.2 L140.2 16.5 L146.2 16.9 L152.2 17.2 L158.3 17.6 L164.3 17.9 L170.3 18.3 L176.3 18.7 L182.3 19.1 L188.4 19.4 L194.4 19.8 L200.4 20.2 L206.4 20.7 L212.4 21.1 L218.5 21.5 L224.5 21.9 L230.5 22.4 L236.5 22.8 L242.5 23.3 L248.5 23.7 L254.6 24.2 L261.1 24.6 L267.3 24.5 L273.3 24.5 L279.3 24.5 L285.4 24.4 L291.4 24.4 L297.5 24.2 L303.5 24.0 L309.5 23.7 L315.6 23.5 L321.6 23.3 L327.6 23.0 L333.7 22.8 L339.7 22.5 L345.7 22.3 L351.7 22.0 L357.8 21.7 L363.8 21.4 L369.8 21.1 L375.9 20.8 L381.9 20.5 L387.9 20.0 L393.2 19.7 L399.3 19.5 L405.3 19.3 L411.4 19.1 L417.4 18.7 L423.4 18.4 L429.5 18.0 L435.5 17.5 L441.6 17.0 L447.6 16.6 L453.6 16.7 L459.7 16.8 L465.7 16.9 L471.7 17.0 L477.7 17.1 L483.8 17.2 L489.8 17.3 L495.8 17.4 L501.9 17.1 L507.9 16.7 L511.9 15.8 L505.9 15.4 L499.9 14.6 L493.9 14.2 L487.9 14.0 L481.8 13.9 L475.8 13.7 L469.8 13.6 L463.7 13.5 L457.7 13.3 L451.7 13.2 L445.7 13.0 L439.7 12.2 L433.6 11.4 L427.6 10.7 L421.6 10.1 L415.6 9.4 L409.6 8.9 L403.6 8.3 L397.6 7.8 L391.5 7.3 L385.3 7.2 L379.3 7.3 L373.3 7.5 L367.3 7.7 L361.3 7.9 L355.3 8.1 L349.2 8.2 L343.2 8.4 L337.2 8.5 L331.2 8.7 L325.2 8.8 L319.1 8.9 L313.1 9.1 L307.1 9.2 L301.1 9.3 L295.1 9.4 L289.1 9.5 L283.0 9.7 L277.0 10.0 L271.0 10.2 L265.0 10.4 L259.3 10.6 L253.3 10.3 L247.3 10.1 L241.3 9.8 L235.3 9.5 L229.3 9.3 L223.2 9.0 L217.2 8.7 L211.2 8.4 L205.2 8.1 L199.2 7.7 L193.1 7.4 L187.1 7.1 L181.1 6.7 L175.1 6.3 L169.1 5.9 L163.1 5.5 L157.0 5.1 L151.0 4.7 L145.0 4.2 L139.0 3.8 L133.0 3.3 L127.0 2.9 L120.7 2.4 L114.3 2.2 L108.3 2.1 L102.3 2.0 L96.3 1.9 L90.0 1.8 L83.9 2.0 L77.9 2.2 L71.8 2.3 L65.8 2.5 L59.8 2.7 L53.8 3.0 L47.8 3.2 L41.7 3.4 L35.7 3.7 L29.7 3.9 L23.7 4.3 L17.7 6.5 L11.8 9.1Z";

const STEPS = [
  {
    num: "01",
    title: "Understand the problem.",
    desc: "First, understand the people, their needs and what actually needs solving.",
    img: understand,
    size: [1034, 624],
    alt: "Hand-drawn magnifying glass focusing on a target",
  },
  {
    num: "02",
    title: "Design with purpose.",
    desc: "Create a clear, thoughtful design where every detail has a reason.",
    img: design,
    size: [1068, 765],
    alt: "Hand-drawn page layout with interface elements and a pencil",
  },
  {
    num: "03",
    title: "Build it for real.",
    desc: "Turn the design into a responsive, functional website.",
    img: build,
    size: [1053, 705],
    alt: "Hand-drawn laptop showing code, with the finished page in a browser window beside it",
  },
] as const;

export function Process() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    // Reduced motion: no scroll effects at all, everything stays in its final, fully visible state
    if (!el || prefersReducedMotion()) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      // 1) Heading: reveals as the section enters (label, masked title lines, then the underline is inked in)
      gsap
        .timeline({ scrollTrigger: { trigger: ".process__head", start: "top 80%" }, defaults: { ease: "expo.out" } })
        .from(".process__label", { y: 20, opacity: 0, duration: 1 }, 0)
        .from(".process__title .mask > span", { yPercent: 105, duration: 1.2, stagger: 0.1 }, 0)
        .fromTo(
          ".process__uline",
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" },
          0.75,
        );

      // 2) Steps: everything is tied to scroll position (scrub), no stand-alone entrance animations.
      //    Each row starts dimmed, comes into focus as it rises through the viewport, and its
      //    illustration drifts gently against the scroll (parallax) the whole time it is on screen.
      const drift = () => (window.innerWidth < 861 ? 5 : 9); // % of the image height, kept small
      gsap.utils.toArray<HTMLElement>(".row").forEach((row) => {
        const text = row.querySelectorAll(".row__num, .row__title, .row__desc");
        const art = row.querySelector(".row__art img");
        const mover = row.querySelector(".row__drift");

        gsap.fromTo(
          text,
          { opacity: 0.16, y: 34 },
          { opacity: 1, y: 0, ease: "none", stagger: 0.08, scrollTrigger: { trigger: row, start: "top 84%", end: "top 46%", scrub: 0.6 } },
        );
        gsap.fromTo(
          art,
          { opacity: 0.12, scale: 0.95 },
          { opacity: 1, scale: 1, ease: "none", scrollTrigger: { trigger: row, start: "top 88%", end: "top 48%", scrub: 0.6 } },
        );
        gsap.fromTo(
          mover,
          { yPercent: () => drift() },
          {
            yPercent: () => -drift(),
            ease: "none",
            scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );
      });

      // 3) Closing statement: last, its two lines rise with the scroll (second line a beat later)
      gsap.fromTo(
        ".process__close .mask > span",
        { yPercent: 105 },
        {
          yPercent: 0,
          ease: "none",
          stagger: 0.35,
          scrollTrigger: { trigger: ".process__close", start: "top 92%", end: "top 55%", scrub: 0.6 },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="process" id="process" ref={root} aria-labelledby="process-title">
      <div className="wrap">
        <header className="process__head">
          <p className="label process__label">Approach</p>
          <h2 className="process__title" id="process-title">
            <span className="mask">
              <span>Made with</span>
            </span>
            <span className="process__word">
              <span className="mask">
                <span>intent.</span>
              </span>
              <svg className="process__uline" viewBox="0 0 520 28" preserveAspectRatio="none" aria-hidden="true">
                <path d={UNDERLINE} />
              </svg>
            </span>
          </h2>
        </header>

        <div className="process__rows">
          {STEPS.map((s, i) => (
            <article className={`row${i % 2 ? " row--flip" : ""}`} key={s.num}>
              <div className="row__text">
                <p className="row__num">{s.num} —</p>
                <h3 className="row__title">{s.title}</h3>
                <p className="row__desc">{s.desc}</p>
              </div>
              <div className="row__art">
                <div className="row__drift">
                  <img src={s.img} width={s.size[0]} height={s.size[1]} alt={s.alt} loading="lazy" decoding="async" />
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="process__close">
          <span className="mask">
            <span>Thoughtful by design.</span>
          </span>
          <span className="mask">
            <span className="accent">Built to work.</span>
          </span>
        </p>
      </div>
    </section>
  );
}
