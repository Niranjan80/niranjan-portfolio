import { useId, type ReactNode } from "react";
import { getGsap } from "@/lib/gsap";
import { BUILD, DESIGN, UNDERSTAND, type Piece } from "./approachArt";

/*
 * The three Approach illustrations as little animated stories.
 *
 * The original flat artwork was cut into the pieces that move (see approachArt.ts), and each piece
 * is drawn back at exactly its old position, so with nothing animated this is the same picture as
 * before (and that is what reduced-motion visitors see). Everything lives in one <svg> per story, in
 * the artwork's own pixel coordinates, so it scales with the picture and nothing needs measuring.
 *
 *   01 Understand  — a magnifier searches the target, settles on the bullseye, and the target answers.
 *   02 Design      — a pencil draws the guide line, fills the picture and writes the text lines; a
 *                    cursor flips the toggle and presses the button.
 *   03 Build       — the code types itself line by line, the </> closes, a browser window pops out of
 *                    the screen and its page comes to life; a cursor clicks the button.
 *
 * Each story has its own timeline, started by its own ScrollTrigger when its row is well inside the
 * screen, so they never play together. They play once; afterwards only a very small idle movement
 * continues, and only while the row is on screen.
 */

type Api = ReturnType<typeof getGsap>;

const INK = "#17191D";
const RED = "#E32323";

/** deterministic 0..1, so "organic" timing is the same on every visit (no Math.random) */
const unit = (i: number, salt = 0) => {
  let h = Math.imul(i * 7 + salt * 131 + 1, 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
};

const SPARKLE = "M0 -26 L8 -8 L26 0 L8 8 L0 26 L-8 8 L-26 0 L-8 -8 Z";

function Img({ p, className, opacity }: { p: Piece; className?: string; opacity?: number }) {
  return <image className={className} href={p.src} x={p.x} y={p.y} width={p.w} height={p.h} opacity={opacity} />;
}

/** A piece that is revealed by a growing clip rectangle (so a line "gets written" rather than fading) */
function Reveal({ id, name, p, dir = "x", children }: { id: string; name: string; p: Piece; dir?: "x" | "y"; children: ReactNode }) {
  return (
    <>
      <clipPath id={`${id}-${name}`}>
        <rect className="rv" data-k={name} data-dir={dir} x={p.x - 3} y={p.y - 3} width={p.w + 6} height={p.h + 6} />
      </clipPath>
      <g className={`pc pc--${name}`} clipPath={`url(#${id}-${name})`}>
        {children}
      </g>
    </>
  );
}

/* ---------------------------------------------------------------- markup */

function Understand() {
  const { w, h, base, center, magnifier } = UNDERSTAND;
  const [cx, cy] = center;
  return (
    <svg className="story story--understand" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Hand-drawn magnifying glass focusing on a target">
      <image href={base} width={w} height={h} />
      {/* the target answers: the bullseye swells, rings spread out */}
      <circle className="u-pulse" cx={cx} cy={cy} r="46" fill={RED} opacity="0" />
      <circle className="u-ripple" cx={cx} cy={cy} r="40" fill="none" stroke={RED} strokeWidth="7" opacity="0" />
      <circle className="u-ripple u-ripple--b" cx={cx} cy={cy} r="40" fill="none" stroke={RED} strokeWidth="5" opacity="0" />
      <g className="u-mag">
        <Img p={magnifier} />
      </g>
      {/* "found it": a spark and three quick rays, hand-drawn in red */}
      <g className="u-found" opacity="0">
        <path className="u-spark" d={SPARKLE} fill={RED} transform="translate(98 150)" />
        <g fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round">
          <path className="u-ray" d="M168 252 L118 238" />
          <path className="u-ray" d="M158 330 L102 332" />
          <path className="u-ray" d="M168 408 L116 426" />
        </g>
      </g>
    </svg>
  );
}

function Design({ uid }: { uid: string }) {
  const { w, h, base, pieces: p } = DESIGN;
  return (
    <svg className="story story--design" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Hand-drawn page layout with interface elements and a pencil">
      <image href={base} width={w} height={h} />
      <Reveal id={uid} name="redline" p={p.redline} dir="y">
        <Img p={p.redline} />
      </Reveal>
      <Reveal id={uid} name="image" p={p.image}>
        <Img p={p.image} />
      </Reveal>
      <Reveal id={uid} name="bar1" p={p.bar1}>
        <Img p={p.bar1} />
      </Reveal>
      <Reveal id={uid} name="bar2" p={p.bar2}>
        <Img p={p.bar2} />
      </Reveal>
      <Reveal id={uid} name="bar3" p={p.bar3}>
        <Img p={p.bar3} />
      </Reveal>
      <Reveal id={uid} name="bar4" p={p.bar4}>
        <Img p={p.bar4} />
      </Reveal>
      <g className="d-toggle">
        <Img p={p.toggle} />
      </g>
      <g className="d-button">
        <Img p={p.button} />
      </g>
      <g className="d-click" opacity="0" fill="none" stroke={RED} strokeWidth="6" strokeLinecap="round">
        <path d="M150 506 L134 490 M246 500 L246 478 M340 506 L356 490" />
      </g>
      <g className="d-cursor">
        <Img p={p.cursor} />
      </g>
      <g className="d-pencil">
        <Img p={p.pencil} />
      </g>
    </svg>
  );
}

function Build({ uid }: { uid: string }) {
  const { w, h, base, rows, pieces: p } = BUILD;
  const cur = DESIGN.pieces.cursor;
  const all = (nm: string) => p[nm]!;
  return (
    <svg className="story story--build" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Hand-drawn laptop showing code, with the finished page in a browser window beside it">
      <image href={base} width={w} height={h} />
      {rows.flat().map((nm) => (
        <Reveal id={uid} name={nm} p={all(nm)} key={nm}>
          <Img p={all(nm)} />
        </Reveal>
      ))}
      <rect className="b-caret" x="0" y="0" width="8" height="26" rx="3" fill={INK} opacity="0" />
      <g className="b-symL">
        <Img p={all("symL")} />
      </g>
      <g className="b-symR">
        <Img p={all("symR")} />
      </g>
      <Reveal id={uid} name="symSlash" p={all("symSlash")} dir="y">
        <Img p={all("symSlash")} />
      </Reveal>
      <g className="b-window">
        <Img p={all("window")} />
        <Reveal id={uid} name="wline1" p={all("wline1")}>
          <Img p={all("wline1")} />
        </Reveal>
        <Reveal id={uid} name="wline2" p={all("wline2")}>
          <Img p={all("wline2")} />
        </Reveal>
        <g className="b-wbtn">
          <Img p={all("wbtn")} />
        </g>
      </g>
      <g className="b-pop" opacity="0" fill="none" stroke={RED} strokeWidth="6" strokeLinecap="round">
        <path d="M722 168 L704 156 M730 232 L708 240 M850 180 L868 166 M858 250 L880 258" />
      </g>
      <g className="b-cursor" opacity="0">
        <image href={cur.src} x="0" y="0" width={cur.w * 0.8} height={cur.h * 0.8} />
      </g>
    </svg>
  );
}

export function ApproachArt({ kind }: { kind: "understand" | "design" | "build" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (kind === "understand") return <Understand />;
  if (kind === "design") return <Design uid={uid} />;
  return <Build uid={uid} />;
}

/* ------------------------------------------------------------ the stories */

/** Starts `tl` when `row` is well inside the screen; runs `idle` (if any) while the row is visible. */
function startOnScroll(api: Api, row: Element, tl: gsap.core.Timeline, idle?: () => gsap.core.Tween | gsap.core.Timeline | undefined) {
  const { ScrollTrigger } = api;
  tl.eventCallback("onComplete", () => {
    const loop = idle?.();
    if (!loop) return;
    ScrollTrigger.create({ trigger: row, start: "top bottom", end: "bottom top", onToggle: (self) => loop.paused(!self.isActive) });
  });
  ScrollTrigger.create({ trigger: row, start: "top 64%", once: true, onEnter: () => void tl.play() });
}

function setupUnderstand(svg: SVGSVGElement, row: Element, api: Api) {
  const { gsap } = api;
  const q = <T extends Element>(s: string) => svg.querySelector<T>(s)!;
  const mag = q<SVGGElement>(".u-mag");
  const pulse = q<SVGCircleElement>(".u-pulse");
  const ripples = Array.from(svg.querySelectorAll<SVGCircleElement>(".u-ripple"));
  const found = q<SVGGElement>(".u-found");
  const spark = q<SVGPathElement>(".u-spark");
  const rays = Array.from(svg.querySelectorAll<SVGPathElement>(".u-ray"));
  const [cx, cy] = UNDERSTAND.center;
  const lens = `${cx} ${cy}`; // turning the magnifier about the lens centre looks like a hand tilting it

  gsap.set(mag, { x: 330, y: 190, rotation: 14, svgOrigin: lens, opacity: 0 });
  gsap.set(rays, { strokeDasharray: 1, strokeDashoffset: 1, attr: { pathLength: 1 } });
  gsap.set(spark, { scale: 0, svgOrigin: "98 150" });

  const tl = gsap.timeline({ paused: true });
  // it arrives from the side and scans: top-left → bottom → top-right, slowing, speeding, hesitating
  tl.to(mag, { opacity: 1, duration: 0.25, ease: "none" }, 0)
    .to(mag, { x: 150, y: -110, rotation: -5, duration: 0.8, ease: "power3.out" }, 0)
    .to(mag, { x: -170, y: -45, rotation: -9, duration: 0.85, ease: "sine.inOut" }, 0.85)
    .to(mag, { x: -70, y: 150, rotation: 4, duration: 0.75, ease: "power2.inOut" }, 1.75)
    .to(mag, { x: 70, y: 60, rotation: 8, duration: 0.55, ease: "power1.inOut" }, 2.55)
    // a pause, a small "wait… there" back-step, then it drops onto the bullseye and overshoots a touch
    .to(mag, { x: 28, y: -22, rotation: 2, duration: 0.32, ease: "sine.out" }, 3.15)
    .to(mag, { x: 0, y: 0, rotation: 0, duration: 0.7, ease: "back.out(2.2)" }, 3.55);
  // found it: the bullseye swells, rings go out, a spark and three rays pop
  const at = 3.9;
  tl.fromTo(pulse, { opacity: 1, scale: 0.9, svgOrigin: lens }, { scale: 1.22, duration: 0.2, ease: "power2.out" }, at)
    .to(pulse, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.35)" }, at + 0.2)
    .to(pulse, { opacity: 0, duration: 0.3, ease: "none" }, at + 0.9);
  ripples.forEach((r, i) => {
    tl.fromTo(r, { opacity: 0.9, scale: 1, svgOrigin: lens }, { scale: 5.6 + i * 1.1, opacity: 0, duration: 1.1 + i * 0.15, ease: "power2.out" }, at + i * 0.18);
  });
  tl.set(found, { opacity: 1 }, at + 0.05)
    .to(spark, { scale: 1, duration: 0.5, ease: "back.out(3)" }, at + 0.1)
    .to(rays, { strokeDashoffset: 0, duration: 0.3, ease: "power2.out", stagger: 0.07 }, at + 0.05)
    .to(mag, { scale: 1.035, svgOrigin: lens, duration: 0.16, ease: "power2.out" }, at)
    .to(mag, { scale: 1, svgOrigin: lens, duration: 0.6, ease: "elastic.out(1, 0.4)" }, at + 0.16)
    .to(rays, { opacity: 0, duration: 0.5, ease: "none" }, at + 1.5)
    .to(spark, { rotation: 90, scale: 0.85, duration: 1.4, ease: "sine.inOut" }, at + 0.6);

  startOnScroll(api, row, tl, () =>
    // afterwards the magnifier just breathes, like a hand holding it steady
    gsap.to(mag, { y: -4, rotation: 0.8, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }),
  );
}

function setupDesign(svg: SVGSVGElement, row: Element, api: Api) {
  const { gsap } = api;
  const q = <T extends Element>(s: string) => svg.querySelector<T>(s)!;
  const rv = (n: string) => q<SVGRectElement>(`.rv[data-k="${n}"]`);
  const P = DESIGN.pieces;
  const pencil = q<SVGGElement>(".d-pencil");
  const cursor = q<SVGGElement>(".d-cursor");
  const button = q<SVGGElement>(".d-button");
  const toggle = q<SVGGElement>(".d-toggle");
  const click = q<SVGGElement>(".d-click");
  const TIP = [662, 342] as const; // where the pencil's point is in the finished picture
  const CTIP = [288, 548] as const; // and the cursor's
  const tgt = `${TIP[0]} ${TIP[1]}`;
  const bcx = P.button.x + P.button.w / 2;
  const bcy = P.button.y + P.button.h / 2;
  const tcx = P.toggle.x + P.toggle.w / 2;
  const tcy = P.toggle.y + P.toggle.h / 2;

  // everything starts unwritten
  gsap.set(rv("redline"), { attr: { height: 0 } });
  (["image", "bar1", "bar2", "bar3", "bar4"] as const).forEach((n) => gsap.set(rv(n), { attr: { width: 0 } }));
  gsap.set(button, { scale: 0, svgOrigin: `${bcx} ${bcy}` });
  gsap.set(toggle, { scale: 0, svgOrigin: `${tcx} ${tcy}` });
  gsap.set(cursor, { x: 300, y: 260, opacity: 0 });
  gsap.set(pencil, { x: 190, y: -70, rotation: 12, svgOrigin: tgt });

  const tl = gsap.timeline({ paused: true });
  const tip = (x: number, y: number, rot: number) => gsap.set(pencil, { x: x - TIP[0], y: y - TIP[1], rotation: rot });
  /** pencil tip follows a point that is driven by progress `t` (0..1) */
  const draw = (at: number, dur: number, ease: string, fn: (t: number) => [number, number, number]) => {
    const o = { t: 0 };
    tl.to(o, { t: 1, duration: dur, ease, onUpdate: () => tip(...fn(o.t)) }, at);
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const hop = (at: number, from: [number, number], to: [number, number], dur: number, lift = 34) => {
    const o = { t: 0 };
    tl.to(o, { t: 1, duration: dur, ease: "power2.inOut", onUpdate: () => tip(lerp(from[0], to[0], o.t), lerp(from[1], to[1], o.t) - Math.sin(Math.PI * o.t) * lift, lerp(-3, 4, o.t)) }, at);
  };

  // 1. the pencil arrives and rules the red guide line top to bottom
  tl.to(pencil, { x: 416 - TIP[0], y: 236 - TIP[1], rotation: -2, duration: 0.7, ease: "power3.out" }, 0);
  draw(0.7, 0.95, "power1.inOut", (t) => [lerp(416, 426, t) + Math.sin(t * 22) * 1.6, lerp(236, 735, t), -2 + Math.sin(t * 9) * 1.5]);
  tl.to(rv("redline"), { attr: { height: P.redline.h + 6 }, duration: 0.95, ease: "power1.inOut" }, 0.7);
  // 2. it hops back to the picture frame and scribbles the image in, left to right
  hop(1.75, [426, 735], [152, 330], 0.5, 90);
  const ix0 = P.image.x + 6;
  const ix1 = P.image.x + P.image.w - 6;
  draw(2.3, 0.95, "power1.inOut", (t) => [lerp(ix0, ix1, t), P.image.y + 30 + (Math.sin(t * 24) * 0.5 + 0.5) * (P.image.h - 60), 3 + Math.sin(t * 17) * 3]);
  tl.to(rv("image"), { attr: { width: P.image.w + 6 }, duration: 0.95, ease: "power1.inOut" }, 2.3);
  // 3. then it writes the four lines of text, one after the other, pausing between them
  let t0 = 3.4;
  let prev: [number, number] = [ix1, P.image.y + P.image.h / 2];
  (["bar1", "bar2", "bar3", "bar4"] as const).forEach((n, i) => {
    const b = P[n];
    const y = b.y + b.h / 2;
    const dur = 0.3 + (b.w / 176) * 0.28 + unit(i, 4) * 0.08;
    hop(t0, prev, [b.x + 4, y], 0.22, 26);
    draw(t0 + 0.22, dur, "power1.inOut", (t) => [lerp(b.x + 4, b.x + b.w - 2, t), y + Math.sin(t * 30) * 1.4, lerp(0, -3, t)]);
    tl.to(rv(n), { attr: { width: b.w + 6 }, duration: dur, ease: "power1.inOut" }, t0 + 0.22);
    prev = [b.x + b.w - 2, y];
    t0 += 0.22 + dur + 0.08;
  });
  // 4. the pencil lifts away to its resting place (a tiny settle at the end)
  tl.to(pencil, { x: 0, y: 0, rotation: 0, duration: 0.85, ease: "back.out(1.5)" }, t0 + 0.05);
  // the button and the toggle pop up while the last lines are being written
  tl.to(button, { scale: 1, duration: 0.55, ease: "back.out(2.4)" }, t0 - 0.5)
    .to(toggle, { scale: 1, duration: 0.55, ease: "back.out(2.4)" }, t0 - 0.3);
  // 5. the cursor comes in, flips the toggle, then sits on the button and presses it
  const c0 = t0 + 0.2;
  tl.set(cursor, { opacity: 1 }, c0)
    .fromTo(cursor, { x: 300, y: 260 }, { x: tcx - 4 - CTIP[0], y: tcy - 4 - CTIP[1], duration: 0.8, ease: "power3.out" }, c0)
    .to(cursor, { scale: 0.86, svgOrigin: `${CTIP[0]} ${CTIP[1]}`, duration: 0.09, ease: "power2.out" }, c0 + 0.85)
    .to(cursor, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, c0 + 0.94)
    .fromTo(toggle, { scaleX: 1 }, { scaleX: -1, duration: 0.55, ease: "elastic.out(1, 0.5)", svgOrigin: `${tcx} ${tcy}` }, c0 + 0.88)
    .to(cursor, { x: 0, y: 0, duration: 0.7, ease: "power2.inOut" }, c0 + 1.5)
    .to(button, { scaleY: 0.86, scaleX: 0.97, duration: 0.09, ease: "power2.out" }, c0 + 2.25)
    .to(cursor, { scale: 0.86, duration: 0.09, ease: "power2.out" }, c0 + 2.25)
    .to(button, { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }, c0 + 2.34)
    .to(cursor, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, c0 + 2.34)
    .fromTo(click, { opacity: 1, scale: 0.7, svgOrigin: `${bcx} ${bcy}` }, { scale: 1.25, opacity: 0, duration: 0.6, ease: "power2.out" }, c0 + 2.3);
  tl.timeScale(1.12);

  startOnScroll(api, row, tl);
}

function setupBuild(svg: SVGSVGElement, row: Element, api: Api) {
  const { gsap } = api;
  const q = <T extends Element>(s: string) => svg.querySelector<T>(s)!;
  const rv = (n: string) => q<SVGRectElement>(`.rv[data-k="${n}"]`);
  const P = BUILD.pieces;
  const caret = q<SVGRectElement>(".b-caret");
  const symL = q<SVGGElement>(".b-symL");
  const symR = q<SVGGElement>(".b-symR");
  const win = q<SVGGElement>(".b-window");
  const wbtn = q<SVGGElement>(".b-wbtn");
  const pop = q<SVGGElement>(".b-pop");
  const cursor = q<SVGGElement>(".b-cursor");
  const names = BUILD.rows.flat();
  const mid = (p: Piece) => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 });

  names.forEach((n) => gsap.set(rv(n), { attr: { width: 0 } }));
  gsap.set(rv("symSlash"), { attr: { height: 0 } });
  gsap.set(rv("wline1"), { attr: { width: 0 } });
  gsap.set(rv("wline2"), { attr: { width: 0 } });
  const symLc = mid(P.symL!);
  const symRc = mid(P.symR!);
  gsap.set(symL, { x: -34, opacity: 0, scale: 0.7, svgOrigin: `${symLc.x} ${symLc.y}` });
  gsap.set(symR, { x: 34, opacity: 0, scale: 0.7, svgOrigin: `${symRc.x} ${symRc.y}` });
  // the window waits inside the laptop's top-right corner and pops out of it
  const wo = `${P.window!.x + 24} ${P.window!.y + P.window!.h - 22}`;
  gsap.set(win, { scale: 0.08, rotation: -10, opacity: 0, svgOrigin: wo });
  const wb = mid(P.wbtn!);
  gsap.set(wbtn, { scale: 0, svgOrigin: `${wb.x} ${wb.y}` });
  const CT = [wb.x + 38, wb.y + 14] as const; // where the cursor's tip rests: on the red button
  gsap.set(cursor, { x: CT[0] + 150, y: CT[1] + 230, opacity: 0 });

  const tl = gsap.timeline({ paused: true });
  // 1. typing, line by line. A caret rides the end of whatever is being typed.
  let t = 0.15;
  const caretAt = (x: number, y: number) => gsap.set(caret, { x, y: y - 13 });
  tl.set(caret, { opacity: 1 }, t);
  BUILD.rows.forEach((row_, r) => {
    row_.forEach((n, j) => {
      const p = P[n]!;
      const speed = 640 + unit(r * 5 + j, 2) * 260; // units per second: not every line is typed at the same pace
      const dur = Math.max(0.22, p.w / speed);
      const y = p.y + p.h / 2;
      const o = { t: 0 };
      tl.to(rv(n), { attr: { width: p.w + 6 }, duration: dur, ease: "none" }, t);
      tl.to(o, { t: 1, duration: dur, ease: "none", onUpdate: () => caretAt(p.x + p.w * o.t + 5, y) }, t);
      t += dur + 0.06 + unit(r * 5 + j, 3) * 0.05; // a tiny thinking pause between pieces
    });
    t += 0.1;
  });
  tl.to(caret, { opacity: 0, duration: 0.12, ease: "none" }, t);
  // 2. the angle brackets slide in from either side, then the slash is struck down between them
  tl.to(symL, { x: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, t + 0.05)
    .to(symR, { x: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, t + 0.12)
    .to(rv("symSlash"), { attr: { height: P.symSlash!.h + 6 }, duration: 0.28, ease: "power3.in" }, t + 0.5);
  t += 1.0;
  // 3. "compile": the window pops out of the screen's corner and the page inside comes alive
  tl.to(win, { opacity: 1, duration: 0.12, ease: "none" }, t)
    .to(win, { scale: 1, rotation: 0, duration: 0.85, ease: "back.out(1.7)" }, t)
    .to(rv("wline1"), { attr: { width: P.wline1!.w + 6 }, duration: 0.45, ease: "power2.out" }, t + 0.7)
    .to(rv("wline2"), { attr: { width: P.wline2!.w + 6 }, duration: 0.38, ease: "power2.out" }, t + 0.95)
    .to(wbtn, { scale: 1, duration: 0.5, ease: "back.out(2.6)" }, t + 1.15);
  // 4. a cursor wanders in and clicks the red button: it squashes and a few rays fly off
  const c0 = t + 1.5;
  tl.set(cursor, { opacity: 1 }, c0)
    .fromTo(cursor, { x: CT[0] + 150, y: CT[1] + 230 }, { x: CT[0], y: CT[1], duration: 0.95, ease: "power3.out" }, c0)
    .to(cursor, { scale: 0.86, svgOrigin: `${CT[0]} ${CT[1]}`, duration: 0.09, ease: "power2.out" }, c0 + 1.05)
    .to(wbtn, { scaleY: 0.84, scaleX: 0.97, duration: 0.09, ease: "power2.out" }, c0 + 1.05)
    .to(wbtn, { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }, c0 + 1.14)
    .to(cursor, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, c0 + 1.14)
    .fromTo(pop, { opacity: 1, scale: 0.7, svgOrigin: `${wb.x} ${wb.y}` }, { scale: 1.3, opacity: 0, duration: 0.6, ease: "power2.out" }, c0 + 1.1);
  tl.timeScale(1.15);

  startOnScroll(api, row, tl, () =>
    // afterwards the finished page just floats a few pixels, like a live preview
    gsap.to(win, { y: -4, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 }),
  );
}

/** Builds the story for one Approach row (called inside the section's gsap.context, so it is cleaned up with it). */
export function setupStory(kind: "understand" | "design" | "build", row: Element, api: Api) {
  const svg = row.querySelector<SVGSVGElement>(".story");
  if (!svg) return;
  if (kind === "understand") setupUnderstand(svg, row, api);
  else if (kind === "design") setupDesign(svg, row, api);
  else setupBuild(svg, row, api);
}
