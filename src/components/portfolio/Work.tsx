import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { PROJECTS } from "./content";

type Variant = "a" | "b" | "c";
type Tone = "blue" | "ink" | "red";
type Art = "circle" | "arch" | "steps";

// Each project gets its own composition. Names/categories come from content.ts only;
// this table is purely presentational. Unknown slugs fall back to the order below.
type Look = { variant: Variant; tone: Tone; art: Art };
const LOOKS: Record<string, Look> = {
  crox: { variant: "a", tone: "blue", art: "circle" },
  "zzz-livings": { variant: "b", tone: "ink", art: "arch" },
  flydex: { variant: "c", tone: "red", art: "steps" },
};
const DEFAULT_LOOK: Look = { variant: "a", tone: "blue", art: "circle" };
const FALLBACK: Look[] = [
  DEFAULT_LOOK,
  { variant: "b", tone: "ink", art: "arch" },
  { variant: "c", tone: "red", art: "steps" },
];

/**
 * Abstract brand artwork (arch / ball / steps — the same shapes as the hero illustration).
 * It stands in for project imagery until a real `image` is set in content.ts, and is
 * deliberately not a mock-up of any project. The viewBox matches each frame's aspect ratio.
 *
 * Every motif is alive: the balls are separate groups (outer = position, .ball__sq = squash about
 * the contact point, .ball__rot = rolling spin) that Work.tsx moves with GSAP — see animateMotif().
 * The markup below is also the still picture shown with reduced motion.
 */
/* ---- "Bath time" scene (blue card) ------------------------------------------------------------
   Pure functions of one looping phase p (0 → 1 over 8 s), so the markup above is also the still
   picture, and the loop has no seam: every wave and bubble repeats a whole number of times in p. */
const WY = 430; // the water's resting surface
const DISC = { x: 450, y: 282, r: 150 };
type Hit = { x: number; tau: number } | null;
const TAU2 = Math.PI * 2;

/** Height of the surface at x: two travelling swells, plus the ring wave a falling drop sends out */
function surfaceY(x: number, p: number, hit: Hit, offset = 0, swell = 1) {
  let y =
    WY +
    offset +
    swell *
      (9 * Math.sin(x * 0.012 - TAU2 * 2 * p) +
        5 * Math.sin(x * 0.031 + TAU2 * 3 * p + 1));
  if (hit && hit.tau >= 0 && hit.tau < 2.8) {
    const d = Math.abs(x - hit.x);
    const front = 235 * hit.tau;
    const reach = Math.min(1, Math.max(0, (front + 40 - d) / 70)); // only where the ring has arrived
    y +=
      15 *
      Math.exp(-1.5 * hit.tau) *
      Math.exp(-d / 280) *
      Math.sin((d - front) / 24) *
      reach;
    y += 16 * Math.exp(-hit.tau * 6) * Math.exp(-((d / 46) ** 2)); // the dent where it lands
  }
  return y;
}
function line(fn: (x: number) => number) {
  let d = "";
  for (let x = -60; x <= 860; x += 10)
    d += `${d ? "L" : "M"}${x} ${fn(x).toFixed(1)} `;
  return d;
}
const frontD = (p: number, hit: Hit = null) => line((x) => surfaceY(x, p, hit));
const backD = (p: number) =>
  line(
    (x) =>
      WY -
      28 +
      7 * Math.sin(x * 0.017 - TAU2 * 2 * p + 2) +
      4 * Math.sin(x * 0.04 + TAU2 * p),
  );
const bodyD = (p: number, hit: Hit = null) =>
  `${frontD(p, hit)}L860 720 L-60 720Z`;

const BUBBLES = [
  { x: 120, r: 14, f: 0.0, top: 150 },
  { x: 232, r: 9, f: 0.5, top: 205 },
  { x: 332, r: 18, f: 0.25, top: 130 },
  { x: 578, r: 12, f: 0.75, top: 175 },
  { x: 664, r: 20, f: 0.12, top: 150 },
  { x: 736, r: 10, f: 0.62, top: 220 },
];
/** One bubble: rises from under the surface, sways, swells a little, then pops as a quick ring */
function bubbleAt(i: number, p: number) {
  const b = BUBBLES[i]!;
  const q = (2 * p + b.f) % 1;
  const start = WY + 70;
  const pop = Math.max(0, (q - 0.86) / 0.14);
  return {
    x: b.x + 16 * Math.sin(TAU2 * (2 * q + i / 3)),
    y: start - q * (start - b.top),
    r: b.r * (0.8 + 0.3 * q) * (1 + 0.9 * pop),
    op: Math.max(0, Math.min(q / 0.07, 1 - pop)) * 0.95,
  };
}
// splash droplets: launch velocity (px/s) and size
const SPLASH = [
  { vx: -150, vy: -290, r: 7, red: true },
  { vx: -95, vy: -350, r: 5, red: false },
  { vx: -40, vy: -400, r: 8, red: true },
  { vx: 30, vy: -380, r: 6, red: false },
  { vx: 90, vy: -340, r: 5, red: true },
  { vx: 150, vy: -285, r: 7, red: false },
  { vx: 0, vy: -250, r: 4, red: false },
];

function Ball({
  r,
  cx,
  cy,
  tone,
  mark,
}: {
  r: number;
  cx: number;
  cy: number;
  tone: "m-ivory" | "m-red";
  mark: string;
}) {
  // The small dimple is what makes the rolling visible: a plain circle would look the same turned
  const [dx, dy, dr] = mark.split(" ").map(Number);
  return (
    <g className="ball" data-r={r} transform={`translate(${cx} ${cy})`}>
      <g className="ball__sq">
        <g className="ball__rot">
          <circle className={tone} r={r} />
          <circle
            className={tone === "m-ivory" ? "m-mark" : "m-ivory"}
            cx={dx}
            cy={dy}
            r={dr}
          />
        </g>
      </g>
    </g>
  );
}

export function Artwork({ kind }: { kind: Art }) {
  // "meet" scaling: the artwork is never cropped, whatever the frame's shape (desktop, tablet, phone).
  // It is also drawn inside a safe zone (y 14-82%) so the parallax drift never touches the frame edge,
  // and the arrow button sits clear in the bottom-right.
  if (kind === "circle") {
    // "Bath time": a bubble-moon bobbing on a tide, a red drip that falls in and sends ripples out,
    // and little bubbles rising and popping. Everything below is moved by animateMotif("water").
    return (
      <svg
        className="motif"
        data-motif="water"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path className="w-back" d={backD(0)} />
        <g className="w-disc" transform={`translate(${DISC.x} ${DISC.y})`}>
          <circle className="m-ivory" r={DISC.r} />
          <path className="w-shine" d="M-92 -50 A104 104 0 0 1 -14 -108" />
        </g>
        <path className="w-body" d={bodyD(0)} />
        <path className="w-front" d={frontD(0)} />
        <ellipse
          className="w-ring w-ring--a"
          cx="200"
          cy={WY}
          rx="0"
          ry="0"
          opacity="0"
        />
        <ellipse
          className="w-ring w-ring--b"
          cx="200"
          cy={WY}
          rx="0"
          ry="0"
          opacity="0"
        />
        <g className="w-splash" aria-hidden="true">
          {SPLASH.map((d, i) => (
            <circle
              className={d.red ? "m-red" : "m-ivory"}
              r={d.r}
              cx="200"
              cy={WY}
              opacity="0"
              key={i}
            />
          ))}
        </g>
        <path
          className="m-red w-drop"
          opacity="0"
          d="M0 -26 C9 -8 15 3 15 12 A15 15 0 0 1 -15 12 C-15 3 -9 -8 0 -26Z"
          transform="translate(200 -200)"
        />
        {BUBBLES.map((bb, i) => {
          const q = bubbleAt(i, 0);
          return (
            <circle
              className="w-bubble"
              key={i}
              cx={q.x}
              cy={q.y}
              r={q.r}
              opacity={q.op}
            />
          );
        })}
        <path
          className="m-ivory w-spark"
          d="M0 -17 L4 -4 L17 0 L4 4 L0 17 L-4 4 L-17 0 L-4 -4Z"
          transform="translate(652 168)"
        />
      </svg>
    );
  }
  if (kind === "arch") {
    return (
      <svg
        className="motif"
        data-motif="arch"
        viewBox="0 0 1000 800"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path className="m-ivory" d="M330 640V430A170 170 0 0 1 670 430V640Z" />
        <path className="m-ink" d="M405 640V440A95 95 0 0 1 595 440V640Z" />
        <line className="m-line" x1="160" y1="640" x2="840" y2="640" />
        <Ball r={62} cx={500} cy={578} tone="m-red" mark="30 -14 11" />
      </svg>
    );
  }
  return (
    <svg
      className="motif"
      data-motif="steps"
      viewBox="0 0 1050 450"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <rect className="m-ink" x="323" y="320" width="34" height="40" />
      <rect className="m-ink" x="520" y="310" width="100" height="50" />
      <rect className="m-ink" x="620" y="260" width="100" height="100" />
      <rect className="m-ink" x="720" y="210" width="100" height="150" />
      <rect className="m-ink" x="820" y="160" width="100" height="200" />
      <line className="m-line" x1="120" y1="360" x2="930" y2="360" />
      <ellipse
        className="ball__shadow ball__shadow--c"
        cx="250"
        cy="360"
        rx="46"
        ry="6"
        opacity="0.25"
      />
      <Ball r={56} cx={250} cy={304} tone="m-ivory" mark="30 -14 11" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------
   Motif animation
   --------------------------------------------------------------------------------------------- */
const DEG = 180 / Math.PI;
type Pose = {
  x: number;
  y: number;
  sx: number;
  sy: number;
  rot: number;
  op: number;
};
const newPose = (x: number, y: number): Pose => ({
  x,
  y,
  sx: 1,
  sy: 1,
  rot: 0,
  op: 1,
});

/** Writes a pose onto a ball group: position, squash about the contact point, spin. */
function drawBall(ball: SVGGElement, p: Pose) {
  const r = Number(ball.dataset.r);
  const sq = ball.firstElementChild as SVGGElement;
  const rot = sq.firstElementChild as SVGGElement;
  ball.setAttribute(
    "transform",
    `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`,
  );
  sq.setAttribute(
    "transform",
    `translate(0 ${r}) scale(${p.sx.toFixed(4)} ${p.sy.toFixed(4)}) translate(0 ${-r})`,
  );
  rot.setAttribute("transform", `rotate(${p.rot.toFixed(2)})`);
  ball.setAttribute("opacity", String(p.op));
}

type GsapApi = ReturnType<typeof getGsap>;

export function animateMotif(
  svg: SVGSVGElement,
  { gsap, ScrollTrigger }: GsapApi,
) {
  const kind = svg.dataset.motif;
  const balls = Array.from(svg.querySelectorAll<SVGGElement>(".ball"));
  let tl: gsap.core.Animation | undefined;

  if (kind === "water") {
    /* Blue card, 8 s loop: the bubble-moon bobs on the tide; every 4 s a red drip swells, falls,
       lands (the surface dents, rings spread, droplets leap) and the swells carry on; little
       bubbles rise through the water and pop; a glint twinkles. */
    const q = <T extends Element>(sel: string) => svg.querySelector<T>(sel)!;
    const back = q<SVGPathElement>(".w-back");
    const body = q<SVGPathElement>(".w-body");
    const front = q<SVGPathElement>(".w-front");
    const disc = q<SVGGElement>(".w-disc");
    const drop = q<SVGPathElement>(".w-drop");
    const spark = q<SVGPathElement>(".w-spark");
    const ringA = q<SVGEllipseElement>(".w-ring--a");
    const ringB = q<SVGEllipseElement>(".w-ring--b");
    const splash = Array.from(
      svg.querySelectorAll<SVGCircleElement>(".w-splash circle"),
    );
    const bubbles = Array.from(
      svg.querySelectorAll<SVGCircleElement>(".w-bubble"),
    );
    const CYCLE = 4; // seconds between drips
    const DROP_X = [190, 640];
    const phase = { p: 0 };
    const ring = (el: SVGEllipseElement, xi: number, t: number) => {
      if (t <= 0 || t > 1.9) return el.setAttribute("opacity", "0");
      const rx = 240 * t;
      el.setAttribute("cx", String(xi));
      el.setAttribute("rx", rx.toFixed(1));
      el.setAttribute("ry", (rx * 0.13).toFixed(1));
      el.setAttribute("opacity", ((1 - t / 1.9) * 0.9).toFixed(2));
    };
    const frame = () => {
      const p = phase.p;
      const sec = p * 8;
      const idx = Math.floor(sec / CYCLE) % 2;
      const s = sec - Math.floor(sec / CYCLE) * CYCLE; // seconds into this drip's cycle
      const xi = DROP_X[idx]!;
      const hit: Hit = s >= 1.05 ? { x: xi, tau: s - 1.05 } : null;
      // the previous drip's rings are still travelling when the next cycle begins
      const prevTau = s + (CYCLE - 1.05);
      const prev: Hit =
        !hit && prevTau < 2.8 ? { x: DROP_X[1 - idx]!, tau: prevTau } : null;
      const wave = hit ?? prev;
      front.setAttribute("d", frontD(p, wave));
      body.setAttribute("d", bodyD(p, wave));
      back.setAttribute("d", backD(p));
      // bubble-moon: a slow bob and a gentle tilt, so the shine slides
      disc.setAttribute(
        "transform",
        `translate(${DISC.x} ${(DISC.y + 12 * Math.sin(TAU2 * 2 * p + 0.5)).toFixed(1)}) rotate(${(3 * Math.sin(TAU2 * p)).toFixed(2)})`,
      );
      // the drip: a bead swelling at the top, then a stretched fall
      if (s < 1.05) {
        const grow = Math.min(1, s / 0.45);
        const u = Math.max(0, (s - 0.45) / 0.6);
        const y = 78 + (WY - 90) * u * u;
        const sc = 0.15 + 0.85 * grow;
        drop.setAttribute(
          "transform",
          `translate(${xi} ${y.toFixed(1)}) scale(${(sc * (1 - 0.1 * u)).toFixed(3)} ${(sc * (1 + 0.4 * u)).toFixed(3)})`,
        );
        drop.setAttribute("opacity", "1");
      } else drop.setAttribute("opacity", "0");
      // rings + splash, timed from the moment of impact
      const t = s - 1.05;
      ring(ringA, xi, t);
      ring(ringB, xi, t - 0.24);
      splash.forEach((c, i) => {
        const d = SPLASH[i]!;
        const tt = t - 0.02 * i;
        if (tt < 0 || tt > 0.9) return c.setAttribute("opacity", "0");
        c.setAttribute("cx", (xi + d.vx * tt).toFixed(1));
        c.setAttribute("cy", (WY + d.vy * tt + 0.5 * 760 * tt * tt).toFixed(1));
        c.setAttribute("opacity", String(Math.min(1, (0.9 - tt) / 0.25)));
      });
      bubbles.forEach((c, i) => {
        const b = bubbleAt(i, p);
        c.setAttribute("cx", b.x.toFixed(1));
        c.setAttribute("cy", b.y.toFixed(1));
        c.setAttribute("r", b.r.toFixed(1));
        c.setAttribute("opacity", b.op.toFixed(2));
      });
      // glint: grows, turns and fades, twice per loop
      const g = (p * 2) % 1;
      const gs = Math.sin(Math.PI * Math.min(1, g * 1.4));
      spark.setAttribute(
        "transform",
        `translate(652 168) rotate(${(g * 90).toFixed(1)}) scale(${(0.15 + 0.95 * Math.max(0, gs)).toFixed(3)})`,
      );
    };
    tl = gsap.to(phase, {
      p: 1,
      duration: 8,
      ease: "none",
      repeat: -1,
      paused: true,
      onUpdate: frame,
    });
  } else if (kind === "arch") {
    /* Ink card: the ball bounces in the doorway with decaying hops, rolls out in front of the arch
       (nearer: bigger and lower), turns round, and rolls back in, shrinking into the doorway. */
    const ball = balls[0]!;
    const R = 62;
    const st = { x: 500, h: 0, f: 0, sx: 1, sy: 1, spin: 0 };
    const frame = () => {
      const s = 1 + 0.26 * st.f; // near = bigger
      const contact = 640 + 34 * st.f; // … and lower on the page
      drawBall(ball, {
        x: st.x,
        y: contact - R - st.h,
        sx: s * st.sx,
        sy: s * st.sy,
        rot: st.spin,
        op: 1,
      });
    };
    const land = (tl2: gsap.core.Timeline, at: number) => {
      tl2.to(
        st,
        { sx: 1.16, sy: 0.82, duration: 0.07, ease: "power2.out" },
        at,
      );
      tl2.to(
        st,
        { sx: 1, sy: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" },
        at + 0.07,
      );
    };
    const t = gsap.timeline({ repeat: -1, paused: true, onUpdate: frame });
    t.set(st, { x: 500, h: 0, f: 0, sx: 1, sy: 1, spin: 0 });
    // three bounces on the spot, each lower than the last
    let at = 0.5;
    [150, 90, 45].forEach((h, i) => {
      const d = 0.34 + h / 520;
      t.to(st, { h, duration: d, ease: "power2.out" }, at);
      t.to(st, { h: 0, duration: d, ease: "power2.in" }, at + d);
      land(t, at + 2 * d);
      at += 2 * d + (i === 2 ? 0.55 : 0.18);
    });
    // roll out to the right, coming forward
    const roll = (
      x1: number,
      f1: number,
      dur: number,
      ease: string,
      when: number,
    ) => {
      const x0 = x1; // (target; the spin below is derived from travel)
      t.to(st, { x: x0, f: f1, duration: dur, ease }, when);
    };
    roll(790, 1, 1.5, "power2.inOut", at);
    t.to(
      st,
      { spin: ((790 - 500) / R) * DEG, duration: 1.5, ease: "power2.inOut" },
      at,
    );
    at += 1.5;
    // a little celebratory hop, out in front
    t.to(st, { h: 70, duration: 0.3, ease: "power2.out" }, at + 0.1);
    t.to(st, { h: 0, duration: 0.3, ease: "power2.in" }, at + 0.4);
    land(t, at + 0.7);
    at += 1.35;
    // roll all the way back across the front
    roll(215, 1, 2.2, "power1.inOut", at);
    t.to(
      st,
      { spin: ((215 - 500) / R) * DEG, duration: 2.2, ease: "power1.inOut" },
      at,
    );
    at += 2.2;
    // and in through the door, receding as it goes
    roll(500, 0, 1.5, "power2.out", at);
    t.to(st, { spin: 0, duration: 1.5, ease: "power2.out" }, at);
    at += 1.5;
    t.to({}, { duration: 0.3 }, at); // a beat of stillness before it starts again
    tl = t;
  } else if (kind === "steps") {
    /* Red card: a "Bouncy" run. The ball drops in, bounces up to speed, clears the hurdle, climbs
       the steps one hop at a time, does a few happy bounces on top, then bounds off the end. */
    const ball = balls[0]!;
    const shadow = svg.querySelector<SVGEllipseElement>(".ball__shadow--c")!;
    const R = 56;
    const GROUND = 360;
    const rest = (floor: number) => floor - R; // ball-centre y when standing on `floor`
    const st = newPose(150, -80);
    const frame = () => {
      st.rot = (st.x / R) * DEG;
      drawBall(ball, st);
      // shadow sits on whatever the ball is above, and fades as it rises
      const floor =
        st.x < 520
          ? GROUND
          : st.x < 620
            ? 310
            : st.x < 720
              ? 260
              : st.x < 820
                ? 210
                : st.x < 920
                  ? 160
                  : GROUND;
      const air = Math.max(0, floor - R - st.y);
      shadow.setAttribute("cx", st.x.toFixed(1));
      shadow.setAttribute("cy", String(floor));
      shadow.setAttribute("rx", String(Math.max(14, 46 - air / 6)));
      shadow.setAttribute(
        "opacity",
        st.y < -30 || st.x > 925 ? "0" : String(Math.max(0, 0.32 - air / 260)),
      );
    };
    const t = gsap.timeline({ repeat: -1, paused: true, onUpdate: frame });
    let at = 0;
    t.set(st, { x: 150, y: -80, sx: 1, sy: 1, op: 1 });
    // drop in from above
    t.to(st, { y: rest(GROUND), duration: 0.55, ease: "power2.in" }, at);
    const squashAt = (when: number) => {
      t.to(st, { sx: 1.18, sy: 0.8, duration: 0.07, ease: "power2.out" }, when);
      t.to(
        st,
        { sx: 1, sy: 1, duration: 0.38, ease: "elastic.out(1, 0.4)" },
        when + 0.07,
      );
    };
    squashAt((at += 0.55));
    let x = 150;
    let y = rest(GROUND);
    /** One hop to (x1, floor1); h = how far above the higher of the two ends it peaks */
    const hop = (x1: number, floor1: number, h: number, dur: number) => {
      const y1 = rest(floor1);
      const top = Math.min(y, y1) - h;
      t.to(st, { x: x1, duration: dur, ease: "none" }, at);
      t.to(st, { y: top, duration: dur * 0.5, ease: "power2.out" }, at);
      t.to(
        st,
        { y: y1, duration: dur * 0.5, ease: "power2.in" },
        at + dur * 0.5,
      );
      at += dur;
      squashAt(at);
      at += 0.1;
      x = x1;
      y = y1;
    };
    hop(168, GROUND, 62, 0.62); // two warm-up bounces
    hop(190, GROUND, 30, 0.44);
    hop(262, GROUND, 40, 0.5); // run-up
    hop(436, GROUND, 120, 0.92); // over the hurdle
    hop(452, GROUND, 24, 0.36);
    hop(570, 310, 100, 0.66); // up the steps
    hop(670, 260, 70, 0.56); // each hop a little lower: the top step is close to the card's edge
    hop(770, 210, 58, 0.54);
    hop(870, 160, 42, 0.5);
    hop(872, 160, 30, 0.46); // victory bounces on top
    hop(874, 160, 16, 0.34);
    // bound off the end, falling away
    t.to(st, { x: 1000, duration: 0.9, ease: "none" }, at);
    t.to(st, { y: 150, duration: 0.3, ease: "power2.out" }, at);
    t.to(st, { y: 470, duration: 0.6, ease: "power2.in" }, at + 0.3);
    t.to(st, { op: 0, duration: 0.2 }, at + 0.7);
    at += 1.4;
    t.to({}, { duration: 0.2 }, at);
    tl = t;
  }

  if (!tl) return;
  frameOnce(tl);
  // Only run while the card is on screen
  const anim = tl;
  ScrollTrigger.create({
    trigger: svg,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => anim.paused(!self.isActive),
  });
}

/** Render the very first frame immediately so the picture starts where the timeline starts */
function frameOnce(tl: gsap.core.Animation) {
  tl.time(0.0001).pause();
}

export function Work() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      gsap.from(".work__label", {
        y: 20,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".work__head", start: "top 82%" },
      });
      gsap.from(".work__title .mask > span", {
        yPercent: 105,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".work__head", start: "top 82%" },
      });

      // The thumbnails move: balls rolling, hopping and drifting near and far
      const api = getGsap();
      gsap.utils
        .toArray<SVGSVGElement>(".motif[data-motif]")
        .forEach((svg) => animateMotif(svg, api));

      gsap.utils.toArray<HTMLElement>(".project").forEach((project) => {
        const media = project.querySelector<HTMLElement>(".project__media");
        const inner = project.querySelector<HTMLElement>(".project__inner");
        if (!media || !inner) return;

        // Entrance: frame wipes up from its base, name lines rise, details follow
        gsap
          .timeline({
            scrollTrigger: { trigger: project, start: "top 78%" },
            defaults: { ease: "expo.out" },
          })
          .fromTo(
            media,
            { clipPath: "inset(100% 0% 0% 0% round 20px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 20px)",
              duration: 1.4,
              ease: "expo.inOut",
              clearProps: "clipPath",
            },
            0,
          )
          .from(inner, { scale: 1.25, duration: 1.8 }, 0)
          .from(
            project.querySelectorAll(".project__name .mask > span"),
            { yPercent: 105, duration: 1.2 },
            0.15,
          )
          .from(
            project.querySelectorAll(".project__num, .project__meta > *"),
            { y: 20, opacity: 0, duration: 1, stagger: 0.08 },
            0.35,
          );

        // Light parallax: the artwork / image drifts inside its frame while you scroll past
        gsap.fromTo(
          inner,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: "none",
            scrollTrigger: {
              trigger: media,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="work" id="work" ref={root} aria-labelledby="work-title">
      <div className="wrap">
        <header className="work__head">
          <p className="label work__label">Projects</p>
          <h2 className="work__title" id="work-title">
            <span className="mask">
              <span>Selected</span>
            </span>
            <span className="mask">
              <span>work</span>
            </span>
          </h2>
        </header>

        <ul className="work__list" role="list">
          {PROJECTS.map((p, i) => {
            const look =
              LOOKS[p.slug] ?? FALLBACK[i % FALLBACK.length] ?? DEFAULT_LOOK;
            const num = String(i + 1).padStart(2, "0");
            return (
              <li
                className={`project project--${look.variant}`}
                data-tone={look.tone}
                key={p.slug}
              >
                {/* Opens the project in the Notion workspace (a new tab, so the portfolio stays open) */}
                {p.caseStudy ? (
                  <Link
                    className="project__link"
                    to="/case-studies/$slug"
                    params={{ slug: p.caseStudy }}
                    aria-label={`View case study: ${p.name}`}
                  >
                    <div className="project__head">
                      <span className="project__num">
                        {num}{" "}
                        <span>
                          / {String(PROJECTS.length).padStart(2, "0")}
                        </span>
                      </span>
                      <h3 className="project__name">
                        <span className="mask">
                          <span>{p.name}</span>
                        </span>
                      </h3>
                    </div>

                    <div className="project__media">
                      <div className="project__inner">
                        <div className="project__art">
                          {/* Set `image` in content.ts: it fills this frame and replaces the artwork */}
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={`${p.name} project preview`}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <Artwork kind={look.art} />
                          )}
                        </div>
                      </div>
                      <span className="project__arrow" aria-hidden="true">
                        <ArrowUpRight size={22} strokeWidth={2.5} />
                      </span>
                    </div>

                    <div className="project__meta">
                      <p className="project__cat">{p.category}</p>
                      <span className="project__cta">VIEW PROJECT ↗</span>
                    </div>
                  </Link>
                ) : (
                  <a
                    className="project__link"
                    href={p.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`View project: ${p.name}`}
                  >
                    <div className="project__head">
                      <span className="project__num">
                        {num}{" "}
                        <span>
                          / {String(PROJECTS.length).padStart(2, "0")}
                        </span>
                      </span>
                      <h3 className="project__name">
                        <span className="mask">
                          <span>{p.name}</span>
                        </span>
                      </h3>
                    </div>

                    <div className="project__media">
                      <div className="project__inner">
                        <div className="project__art">
                          {/* Set `image` in content.ts: it fills this frame and replaces the artwork */}
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={`${p.name} project preview`}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <Artwork kind={look.art} />
                          )}
                        </div>
                      </div>
                      <span className="project__arrow" aria-hidden="true">
                        <ArrowUpRight size={22} strokeWidth={2.5} />
                      </span>
                    </div>

                    <div className="project__meta">
                      <p className="project__cat">{p.category}</p>
                      <span className="project__cta">VIEW PROJECT ↗</span>
                    </div>
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <div className="work__end">
          <Link className="bigcta" to="/contact">
            Have something in mind?{" "}
            <span className="bigcta__hl">Let's talk ↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
