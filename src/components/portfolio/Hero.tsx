import { useEffect, useId, useRef } from "react";
import { ArrowDownRight } from "lucide-react";
import heroArt from "@/assets/hero-arch.webp";
import heroBall from "@/assets/hero-ball-red.webp";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { introRan, whenIntroDone } from "@/lib/intro";
import { Magnetic } from "./Magnetic";

// 8-point star, slightly irregular so it feels cut by hand
const STAR = Array.from({ length: 16 }, (_, i) => {
  const a = (Math.PI / 8) * i - Math.PI / 2;
  const r = i % 2 === 0 ? 48 - (i % 4) * 1.5 : 17;
  return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
}).join(" ");

/*
 * Illustration geometry, in the 1097 x 666 coordinate space of hero-arch.webp.
 * The artwork is one flat image, so the ball, the head and the stairs are separated with
 * clip-paths and drawn as their own layers. The base layer has all three cut out.
 */
const ART_W = 1097;
const ART_H = 666;
const HEAD_PATH =
  "M358 389 C342 325 374 302 420 310 L478 309 Q504 307 494 328 L462 351 L471 384 L459 390 Q459 420 429 428 Q390 430 369 410 Z";
const BALL_PATH = "M203 545 A102 102 0 1 0 -1 545 A102 102 0 1 0 203 545 Z";
// Stairs: a box around the four steps (clear of the arch on the left and the ground line below)
const STAIRS_CUT = "M779 425 H1008 V649 H779 Z";
const BASE_PATH = `M0 0 H${ART_W} V${ART_H} H0 Z ${HEAD_PATH} ${BALL_PATH} ${STAIRS_CUT}`;
// hero-ball-red.webp: a 204 x 204 crop of the red ball, laid at this spot in the artwork
const BALL_IMG = { x: 0, y: 443, d: 204 };
const BALL_R = 101.5; // ball radius — drives rolling rotation (arc length = radius x angle)
const BALL_HOME_RIGHT = 203; // right edge of the resting ball
const BALL_LEFT = -1; // left edge of the resting ball
const IMPACT_DX = 12; // ball's centre travel from rest at the moment it touches the arch (arch edge x≈215)
const NECK = "416 420"; // pivot for the head
// Typing: the forearm + fist resting on the laptop (the clip is a little generous above the arm,
// where the artwork is transparent). It pivots about the elbow, so the fist moves most.
const HAND_PATH =
  "M434 506 L455 503 L476 503 L493 512 L504 526 L501 531 L480 535 L455 544 L444 553 L434 557 Z";
const ELBOW = "432 536"; // pivot for the hand
const CONTACT = { x: 215, y: 545 }; // where ball meets arch
const GROUND_Y = 656; // centre of the hand-inked ground line

// Short radiating strokes for the impact spark (angles fan out up and to the left)
const SPARKS = [200, 228, 256, 284, 312].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return { x1: Math.cos(a) * 20, y1: Math.sin(a) * 20, x2: Math.cos(a) * 62, y2: Math.sin(a) * 62 };
});

/*
 * Escalator. The four steps of the artwork are re-drawn as plain ink blocks. Every block glides
 * one slot up and to the right (into the slot of the step above it) while a new block rises out of
 * the ground at the bottom and the top block slides under the landing. After one full cycle the
 * picture is identical to the artwork, so the loop never jumps.
 * Slots (left edges / tops) are measured from the artwork; the extra ones sit outside the clip.
 */
const STEP_X = [738, 783, 828, 883, 948, 1002, 1056]; // left edge of slot -1 … 5
const STEP_TOP = [681, 620, 559, 497, 436, 375]; // top edge of slot -1 … 4
const STEP_CLIP = { x: 783, y: 436, w: 219, h: 222 }; // the visible staircase (landing at y 436)
const STEP_FLOOR = 658; // blocks run down into the ground line
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Block i (-1 … 3) at phase t (0 … 1) */
function stepRect(i: number, t: number) {
  const xl = lerp(STEP_X[i + 1], STEP_X[i + 2], t);
  const xr = lerp(STEP_X[i + 2], STEP_X[i + 3], t);
  const top = lerp(STEP_TOP[i + 1], STEP_TOP[i + 2], t);
  // the block that is still rising out of the ground starts below the floor line: it has no height yet
  // (a negative <rect> height is invalid SVG and floods the console), so clamp at 0
  return { x: xl - 0.4, y: top, width: xr - xl + 0.8, height: Math.max(0, STEP_FLOOR - top) };
}
// The ball in hero-arch.webp (centre / diameter, as fractions of the 1097 x 666 artwork).
// The red disc that grows into the About section sits exactly on top of it once the ball has settled.
const BALL = { cx: 101.5 / ART_W, cy: 545.5 / ART_H, d: 204 / ART_W };

const STEP_IDS = [-1, 0, 1, 2, 3];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const uid = useId();
  const baseId = `${uid}-base`;
  const headId = `${uid}-head`;
  const handId = `${uid}-hand`;
  const stairsId = `${uid}-stairs`;
  const groundId = `${uid}-ground`;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = getGsap();
    const reduce = prefersReducedMotion();
    // When the intro has just run it has already revealed the navbar (and landed the logo in it),
    // so the hero must leave the navbar alone instead of fading it in a second time.
    const nav = introRan() ? null : document.querySelector(".nav");
    const navs = nav ? [nav] : [];

    // The hero's entrance (and its loops) start only once the intro has handed over.
    let ctx: ReturnType<typeof gsap.context> | undefined;
    const build = () => {
      ctx = gsap.context(() => {
      const q = <T extends Element>(sel: string) => el.querySelector<T>(sel)!;
      const scene = q<SVGGElement>(".hero__scene");
      const head = q<SVGGElement>(".hero__head");
      const nod = q<SVGGElement>(".hero__nod");
      const hand = q<SVGGElement>(".hero__hand");
      const ball = q<SVGGElement>(".hero__roll");
      const squash = q<SVGGElement>(".hero__ball-squash");
      const spin = q<SVGGElement>(".hero__ball-spin");
      const spark = q<SVGGElement>(".hero__spark");
      const ground = q<SVGPathElement>(".hero__ground");
      const groundFade = q<SVGLinearGradientElement>(".hero__ground-fade");
      const steps = Array.from(el.querySelectorAll<SVGRectElement>(".hero__step"));
      const ribbon = el.querySelector<SVGPathElement>(".ribbon--hero-top path");

      /** Place the escalator blocks for phase t (0 … 1) */
      const setStairs = (t: number) => {
        steps.forEach((r, k) => {
          const g = stepRect(STEP_IDS[k], t);
          r.setAttribute("x", g.x.toFixed(2));
          r.setAttribute("y", g.y.toFixed(2));
          r.setAttribute("width", g.width.toFixed(2));
          r.setAttribute("height", g.height.toFixed(2));
        });
      };

      if (reduce) {
        // Static scene: everything visible, nothing moving, ball at rest next to the arch
        setStairs(0);
        gsap.set([".hero__art", ".hero__sub", ".hero__ctas", ".hero__title .mask > span", ...navs], {
          opacity: 1,
          y: 0,
          yPercent: 0,
          animation: "none",
        });
        return;
      }

      gsap.set(["[data-hero]", ...navs], { animation: "none" });
      // The CSS hides each headline line with translateY(105%). Declare that start state to GSAP
      // explicitly (y: 0 + yPercent: 105); otherwise it caches the CSS offset as pixels and the
      // line never lands back on its baseline.
      gsap.set(".hero__title .mask > span", { animation: "none", y: 0, yPercent: 105 });

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (ribbon) {
        const len = ribbon.getTotalLength();
        tl.fromTo(
          ribbon,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.6, ease: "power3.inOut" },
          0,
        );
      }
      (nav ? tl.fromTo(nav, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 1 }, 0.1) : tl)
        .fromTo(".hero__title .mask > span", { yPercent: 105 }, { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0.2)
        .fromTo([".hero__sub", ".hero__ctas"], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.75)
        // The artwork fades in with the ball already waiting at its starting spot
        .fromTo(".hero__art", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.out" }, 0.7)
        .from(".hero__star", { scale: 0, rotate: -120, duration: 1.2, ease: "back.out(1.6)" }, 1.45)
        .from(".hero__cursor", { x: 40, y: 30, opacity: 0, duration: 1 }, 1.6);

      /* ---------- Idle loops (each owns its own element, so nothing fights) ---------- */
      gsap.to(".hero__star", { rotate: "+=360", duration: 26, repeat: -1, ease: "none", delay: 2.7 });
      gsap.to(".hero__cursor", { x: -10, y: 8, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2.7 });
      gsap.to(".hero__cursor .clicks", { opacity: 0.15, duration: 0.8, yoyo: true, repeat: -1, ease: "sine.inOut" });

      // Head: a slow side-to-side shake (outer group) …
      gsap.fromTo(
        head,
        { rotation: -1.6, svgOrigin: NECK },
        { rotation: 2, svgOrigin: NECK, duration: 1.7, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 0.9 },
      );
      // … with an occasional small nod (inner group, so the two never share a transform)
      gsap.set(nod, { svgOrigin: NECK });
      gsap.to(nod, {
        keyframes: [
          { y: 2.5, rotation: 2.5, duration: 0.35, ease: "sine.inOut" },
          { y: 0, rotation: 0, duration: 0.5, ease: "sine.inOut" },
        ],
        repeat: -1,
        repeatDelay: 3.2,
        delay: 5,
      });

      // Typing: short bursts of small taps (fist presses down, springs back up), then a pause.
      // Pivoting about the elbow keeps the join with the arm still while the fist moves ~2 units.
      gsap.set(hand, { svgOrigin: ELBOW });
      const typing = gsap.timeline({ repeat: -1, delay: 1.6 });
      const taps: [number, number][] = [
        [1.7, 0.5], [0.4, 0.3], [2.1, 0.7], [-0.7, 0.2], [1.4, 0.5], [0.6, 0.3], [2.0, 0.6], [-0.4, 0.2],
        [1.5, 0.5], [0.8, 0.3], [-0.9, 0.3], [1.9, 0.7],
      ];
      [taps.slice(0, 7), taps.slice(7)].forEach((burst, b) => {
        burst.forEach(([rot, y]) => {
          typing
            .to(hand, { rotation: rot, y, duration: 0.07, ease: "power1.out" })
            .to(hand, { rotation: 0, y: 0, duration: 0.1, ease: "power1.in" });
        });
        typing.to({}, { duration: b === 0 ? 0.9 : 1.6 }); // pause between bursts
      });

      // Escalator: one slot per cycle, forever. Eases up to speed so it does not start abruptly.
      const stairs = { t: 0 };
      const belt = gsap.to(stairs, {
        t: 1,
        duration: 2.6,
        ease: "none",
        repeat: -1,
        onUpdate: () => setStairs(stairs.t),
      });
      belt.timeScale(0);
      gsap.to(belt, { timeScale: 1, duration: 2.5, ease: "power2.inOut", delay: 1.2 });

      /* ---------- The story: ball starts just past the sub-line, rolls to the arch ---------- */
      const svg = q<SVGSVGElement>(".hero__illustration");
      const rect = svg.getBoundingClientRect();
      const scale = rect.width / ART_W || 1;
      const restLeft = rect.left + BALL_LEFT * scale; // screen x of the resting ball's left edge

      // Where does the sub-line end? The ball waits a few spaces after it. When the artwork is
      // stacked below the text (phones, portrait) there is no free space beside the text, so the
      // ball simply starts a fixed distance from the arch instead.
      const sub = q<HTMLElement>(".hero__sub");
      const range = document.createRange();
      range.selectNodeContents(sub);
      const subRight = range.getBoundingClientRect().right;
      const gap = Math.min(Math.max(window.innerWidth * 0.04, 28), 80);
      const beside = restLeft - (subRight + gap) > 160 * scale;
      const wanted = beside ? (restLeft - (subRight + gap)) / scale : 360;
      const run = Math.min(Math.max(wanted, 260), 1400); // travel from the start spot to rest, in artwork units
      const rollIn = Math.min(Math.max(run / 650, 1.2), 2.2);

      // A stretch of ground for the ball to roll on, fading out to the left
      const x0 = -run + BALL_LEFT - 70;
      ground.setAttribute("d", `M${x0} ${GROUND_Y} H120`);
      groundFade.setAttribute("x1", String(x0));
      groundFade.setAttribute("x2", String(x0 + 220));
      gsap.set(ground, { opacity: 1 });

      const pos = { x: -run };
      const DEG = 180 / Math.PI / BALL_R; // degrees of rotation per unit of travel
      const setX = gsap.quickSetter(ball, "x");
      const setSpin = gsap.quickSetter(spin, "rotation");
      gsap.set(spin, { svgOrigin: "101 545" }); // ball centre
      gsap.set(squash, { svgOrigin: `${BALL_HOME_RIGHT} 647` }); // wall-side, ground level: squashes into the arch without sinking
      gsap.set(spark, { svgOrigin: `${CONTACT.x} ${CONTACT.y}`, opacity: 0 });
      // rolling without slipping: rotation always follows travel, so it reverses on the rebound by itself
      const sync = () => {
        setX(pos.x);
        setSpin(pos.x * DEG);
      };
      sync();

      const story = gsap.timeline({ paused: true });
      story
        // 1. Gather speed — accelerating ease, so it reads as momentum
        .to(pos, { x: IMPACT_DX, duration: rollIn, ease: "power2.in", onUpdate: sync })
        // 2. Impact: squash against the arch face …
        .addLabel("hit")
        .to(squash, { scaleX: 0.8, scaleY: 1.12, duration: 0.07, ease: "power2.out" }, "hit")
        .to(squash, { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.35)" }, "hit+=0.07")
        // … the ball rebounds with a hop …
        .to(pos, { x: -78, duration: 0.6, ease: "power2.out", onUpdate: sync }, "hit")
        .to(ball, { y: -44, duration: 0.28, ease: "power2.out" }, "hit")
        .to(ball, { y: 0, duration: 0.32, ease: "power2.in" }, "hit+=0.28")
        // … and rolls gently back to its resting spot with one small bounce
        .to(pos, { x: 0, duration: 0.9, ease: "power1.inOut", onUpdate: sync }, "hit+=0.62")
        .to(ball, { y: -9, duration: 0.14, ease: "power2.out" }, "hit+=0.95")
        .to(ball, { y: 0, duration: 0.18, ease: "power2.in" }, "hit+=1.09")
        // 3. Everything else reacts, staggered so it isn't all at once
        .fromTo(
          spark,
          { opacity: 1, scale: 0.5 },
          { opacity: 0, scale: 1.3, duration: 0.55, ease: "power2.out", immediateRender: false },
          "hit",
        )
        .to(scene, { keyframes: { x: [0, 3, -2.4, 1.4, -0.7, 0], easeEach: "sine.inOut" }, duration: 0.5 }, "hit")
        .to(nod, { rotation: -5, y: 1.5, duration: 0.12, ease: "power2.out" }, "hit+=0.08")
        .to(nod, { rotation: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" }, "hit+=0.2")
        .to(".hero__star", { scale: 1.28, duration: 0.15, ease: "power2.out" }, "hit+=0.12")
        .to(".hero__star", { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.35)" }, "hit+=0.27")
        .to(".hero__cursor", { scale: 0.84, duration: 0.09, ease: "power2.out" }, "hit+=0.55")
        .to(".hero__cursor", { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }, "hit+=0.64");

      // The ball waits at its start spot while the headline and artwork arrive, then rolls.
      gsap.delayedCall(2.0, () => story.play());

      /* ---------- Hero -> About: the red ball swells until it floods the screen ---------- */
      // Scrubbed (no pinning): scroll 0 -> end of hero. The disc reaches full cover at 72% of that
      // range and holds; About turns red while it is covered (see About.tsx), then the disc is hidden.
      // As soon as scrolling starts, the rolling SVG ball hands over to the flat disc + speckled crop
      // sitting at the ball's resting spot (CSS: .is-flood).
      const frame = el.querySelector<HTMLElement>(".hero__img");
      const disc = el.querySelector<HTMLElement>(".hero__disc");
      const speckle = el.querySelector<HTMLElement>(".hero__speckle");
      if (frame && disc) {
        // Scale at which the disc covers the whole viewport at the moment the hero leaves the screen
        // (its centre is highest then, so this is the worst case for every earlier scroll position).
        const coverScale = () => {
          const r = frame.getBoundingClientRect();
          const sy = window.scrollY;
          const heroEnd = el.getBoundingClientRect().bottom + sy;
          const cx = r.left + r.width * BALL.cx;
          const cy = r.top + sy + r.height * BALL.cy - heroEnd;
          const vw = document.documentElement.clientWidth;
          const vh = window.innerHeight;
          const far = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
          return (far * 1.05) / ((r.width * BALL.d) / 2);
        };
        gsap
          .timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (self) => el.classList.toggle("is-flood", self.progress > 0.004),
            },
          })
          .to(speckle, { opacity: 0, ease: "none", duration: 0.03 }, 0)
          .to(disc, { scale: coverScale, ease: "power1.in", duration: 0.72 }, 0)
          .set(disc, { autoAlpha: 0 }, 1);
      }
      }, el);
    };
    const cancelWait = whenIntroDone(build);

    return () => {
      cancelWait();
      ctx?.revert();
      el.classList.remove("is-flood");
    };
  }, []);

  const rest = stepRect; // initial (static) geometry, identical to the artwork

  return (
    <section className="hero" id="top" ref={root} aria-labelledby="hero-title">
      <svg className="ribbon ribbon--hero-top" viewBox="0 0 640 260" aria-hidden="true">
        <path d="M-30 228 C 110 205, 210 140, 330 100 S 520 40, 610 -30" strokeWidth="68" />
      </svg>

      <div className="wrap hero__content">
        <h1 className="hero__title" id="hero-title">
          <span className="mask"><span>Your website</span></span>
          <span className="mask"><span>Deserves</span></span>
          <span className="mask"><span className="accent">Better.</span></span>
        </h1>
        <p className="hero__sub" data-hero>
          Thoughtful design. Solid development.
        </p>
        <div className="hero__ctas" data-hero>
          <Magnetic>
            <a className="btn" href="#work">
              VIEW MY WORK <ArrowDownRight size={16} strokeWidth={2.5} aria-hidden />
            </a>
          </Magnetic>
        </div>

        <div className="hero__art" data-hero>
          <div className="hero__img">
            <svg
              className="hero__illustration"
              viewBox={`0 0 ${ART_W} ${ART_H}`}
              role="img"
              aria-labelledby={`${uid}-title`}
            >
              <title id={`${uid}-title`}>
                Illustration of a person in a red cap working on a laptop inside a blue arch
              </title>
              <defs>
                <clipPath id={baseId}>
                  <path clipRule="evenodd" d={BASE_PATH} />
                </clipPath>
                <clipPath id={headId}>
                  <path d={HEAD_PATH} />
                </clipPath>
                <clipPath id={handId}>
                  <path d={HAND_PATH} />
                </clipPath>
                <clipPath id={stairsId}>
                  <rect x={STEP_CLIP.x} y={STEP_CLIP.y} width={STEP_CLIP.w} height={STEP_CLIP.h} />
                </clipPath>
                <linearGradient
                  className="hero__ground-fade"
                  id={groundId}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0" stopColor="#141a1a" stopOpacity="0" />
                  <stop offset="1" stopColor="#141a1a" stopOpacity="1" />
                </linearGradient>
              </defs>

              {/* Ground the ball rolls on before it reaches the artwork's own ground line */}
              <path className="hero__ground" d="M0 0" stroke={`url(#${groundId})`} />

              {/* Arch, person and ground (with the head, ball and stairs cut out) */}
              <g className="hero__scene">
                <image href={heroArt} width={ART_W} height={ART_H} clipPath={`url(#${baseId})`} />
                <g className="hero__head">
                  <g className="hero__nod">
                    <image href={heroArt} width={ART_W} height={ART_H} clipPath={`url(#${headId})`} />
                  </g>
                </g>

                {/* Typing hand: drawn over the same pixels, so it can tap without leaving a gap */}
                <g className="hero__hand">
                  <image href={heroArt} width={ART_W} height={ART_H} clipPath={`url(#${handId})`} />
                </g>

                {/* Stairs: ink blocks gliding up the staircase like an escalator */}
                <g clipPath={`url(#${stairsId})`}>
                  {STEP_IDS.map((i) => {
                    const g = rest(i, 0);
                    return (
                      <rect
                        className="hero__step"
                        key={i}
                        x={g.x}
                        y={g.y}
                        width={g.width}
                        height={g.height}
                      />
                    );
                  })}
                </g>
              </g>

              {/* Ball: translate → squash → spin, one transform per group */}
              <g className="hero__roll">
                <g className="hero__ball-squash">
                  <g className="hero__ball-spin">
                    {/* The artwork's own ball is blue; the red, speckled ball is a separate crop of it */}
                    <image href={heroBall} x={BALL_IMG.x} y={BALL_IMG.y} width={BALL_IMG.d} height={BALL_IMG.d} />
                  </g>
                </g>
              </g>

              {/* Impact spark where the ball meets the arch */}
              <g className="hero__spark" aria-hidden="true">
                <g transform={`translate(${CONTACT.x} ${CONTACT.y})`}>
                  {SPARKS.map((s, i) => (
                    <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />
                  ))}
                </g>
              </g>
            </svg>

            {/* Scroll hand-off: flat red disc (the part that scales) + speckled crop that fades out as it grows */}
            <span className="hero__disc" aria-hidden="true" />
            <img className="hero__speckle" src={heroBall} width={204} height={204} alt="" aria-hidden="true" />
          </div>
          <svg className="hero__star" viewBox="0 0 100 100" aria-hidden="true">
            <polygon points={STAR} fill="currentColor" />
          </svg>
          <svg className="hero__cursor" viewBox="0 0 80 80" aria-hidden="true">
            <g className="clicks" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
              <path d="M14 18 L6 10" />
              <path d="M26 12 L25 2" />
              <path d="M10 30 L1 30" />
              <path d="M36 16 L42 9" />
            </g>
            <path
              d="M20 22 L66 40 L46 47 L60 66 L52 72 L38 53 L26 66 Z"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
