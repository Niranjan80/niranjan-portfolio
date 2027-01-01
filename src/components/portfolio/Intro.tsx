import { useCallback, useEffect, useId, useState } from "react";
import { getGsap } from "@/lib/gsap";
import { INTRO_DONE_EVENT, markIntroRan } from "@/lib/intro";
import { WORDMARK, type WordmarkPiece } from "./introWordmark";

/*
 * Signature intro: the Devanagari name is built from strokes, held as the centrepiece, then travels
 * into the navbar and becomes the logo.
 *
 *  1. Red guide lines sketch themselves at scattered positions (one per stroke of the lettering): a
 *     wobbling main line that speeds up and slows down like a hand, a thin "echo" line beside it and
 *     a small pencil tick where each stroke starts.
 *  2. The strokes gather themselves (a small pull-back), then travel to their places: some glide,
 *     some swoop along a curve, some land with a little bounce. Every one ends exactly at 0.
 *  3. Ink runs along each guide line and swells into the real letter shape.
 *  4. The two headline bars shoot across (a quick red leader, then the ink), and settle with a nudge.
 *  5. A short hold; the wordmark scales down and flies to the navbar logo's measured position.
 *  6. A 0.2 s cross-fade hands over to the real navbar <img>, which sits at exactly the same place.
 *
 * The shapes are traced from the actual PNG (see introWordmark.ts); the PNG itself is what the navbar
 * shows, so the logo you land on is the original asset.
 *
 * Page coordination lives in lib/intro.ts. Short version: an inline script in __root.tsx puts
 * `intro-pending` on <html> before first paint (covering the page and keeping the hero hidden),
 * this component swaps it for `intro-running`, and the Hero starts its own entrance only when the
 * intro dispatches INTRO_DONE_EVENT. Without JavaScript none of this applies; if anything stalls,
 * the inline script's timer lifts the cover after 9 s.
 */

const unit = (i: number, salt: number) => {
  // deterministic pseudo-random 0..1 (same on every run, no Math.random)
  let h = Math.imul(i * 7 + salt * 131 + 1, 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
};


/* ------------------------------------------------------------------------------------------------
 * Hand-drawn guide lines. The red lines are NOT the traced centre-lines themselves: each centre-line
 * is resampled, nudged sideways by a gentle, deterministic wobble (zero at both ends, so strokes still
 * start and end where the lettering does), given a small pen overshoot, and smoothed into curves.
 * The ink still grows along the exact traced centre-lines (the masks), so the lettering is untouched;
 * only the guide that "draws" it looks like a hand did it.
 * ---------------------------------------------------------------------------------------------- */
type Pt = [number, number];
const NUM = /-?\d*\.?\d+/g;
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

function parsePoly(d: string): Pt[] {
  const n = (d.match(NUM) ?? []).map(Number);
  const out: Pt[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i]!, n[i + 1]!]);
  return out;
}
function resample(pts: Pt[], step: number): { p: Pt; s: number }[] {
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const L = seg[seg.length - 1]!;
  const n = Math.max(3, Math.ceil(L / step) + 1);
  const out: { p: Pt; s: number }[] = [];
  let k = 1;
  for (let i = 0; i < n; i++) {
    const s = (L * i) / (n - 1);
    while (k < pts.length - 1 && seg[k]! < s) k++;
    const a = pts[k - 1]!;
    const b = pts[k]!;
    const span = seg[k]! - seg[k - 1]! || 1;
    const t = Math.min(1, Math.max(0, (s - seg[k - 1]!) / span));
    out.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s });
  }
  return out;
}
/** Catmull-Rom through the points, written as cubic Béziers (round, flowing, no corners) */
function smooth(pts: Pt[]): string {
  if (pts.length < 2) return "";
  let d = `M${f1(pts[0]![0])} ${f1(pts[0]![1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}
/** one wobbly version of a centre-line; `over` = how far the pen runs past each end; `bias` pushes it sideways */
function wobble(poly: Pt[], seed: number, amp: number, over: number, bias: number, from = 0, to = 1): string {
  const rs = resample(poly, 6);
  const L = rs[rs.length - 1]!.s || 1;
  const ph1 = unit(seed, 21) * 6.28;
  const ph2 = unit(seed, 22) * 6.28;
  const pts: Pt[] = rs
    .filter((r) => r.s / L >= from - 1e-6 && r.s / L <= to + 1e-6)
    .map((r, i, arr) => {
      const a = (arr[i - 1] ?? r).p;
      const b = (arr[i + 1] ?? r).p;
      const tx = b[0] - a[0];
      const ty = b[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl;
      const ny = tx / tl;
      const u = r.s / L;
      const taper = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.6);
      const w = amp * taper * (0.62 * Math.sin(r.s * 0.085 + ph1) + 0.38 * Math.sin(r.s * 0.23 + ph2)) + bias;
      return [r.p[0] + nx * w, r.p[1] + ny * w] as Pt;
    });
  if (pts.length >= 2 && over > 0) {
    const f = pts[0]!;
    const f2 = pts[1]!;
    const l = pts[pts.length - 1]!;
    const l2 = pts[pts.length - 2]!;
    const d1 = Math.hypot(f[0] - f2[0], f[1] - f2[1]) || 1;
    const d2 = Math.hypot(l[0] - l2[0], l[1] - l2[1]) || 1;
    pts.unshift([f[0] + ((f[0] - f2[0]) / d1) * over * 0.8, f[1] + ((f[1] - f2[1]) / d1) * over * 0.8]);
    pts.push([l[0] + ((l[0] - l2[0]) / d2) * over, l[1] + ((l[1] - l2[1]) / d2) * over]);
  }
  return smooth(pts);
}
const polyLen = (p: Pt[]) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) : 0), 0);

type Sketch = { main: string[]; echo: string[]; tick: string | null };
/** The guide lines of one stroke piece: hand-drawn mains, thin echoes and (sometimes) a start tick. */
function sketchOf(sk: string[], seed: number, band: boolean): Sketch {
  const main: string[] = [];
  const echo: string[] = [];
  let tick: string | null = null;
  sk.forEach((d, k) => {
    const poly = parsePoly(d);
    const L = polyLen(poly);
    if (L < 4) return; // fragments too small to draw
    const s = seed * 13 + k;
    const amp = band ? 0.9 : L < 16 ? 0.7 : 1.1 + unit(s, 23) * 0.7;
    main.push(wobble(poly, s, amp, band ? 9 : 1.8, 0));
    if (L >= 10) echo.push(wobble(poly, s + 50, amp * 1.35, 0, band ? 3.4 : 2.3 * (unit(s, 24) > 0.5 ? 1 : -1), 0.1, 0.86));
    if (!band && !tick && L >= 14 && unit(s, 25) > 0.4) {
      const [x, y] = poly[0]!;
      const q = poly[1]!;
      const a = Math.atan2(q[1] - y, q[0] - x) + Math.PI / 2 + (unit(s, 26) - 0.5) * 0.6;
      tick = `M${f1(x - Math.cos(a) * 3.6)} ${f1(y - Math.sin(a) * 3.6)} L${f1(x + Math.cos(a) * 3.6)} ${f1(y + Math.sin(a) * 3.6)}`;
    }
  });
  return { main, echo, tick };
}
const SKETCH: Sketch[] = WORDMARK.pieces.map((p, i) => (p.kind === "dot" ? { main: [], echo: [], tick: null } : sketchOf(p.sk, i, p.kind === "band")));

/** The wordmark as layered SVG: per piece a group that holds the ink (masked) and the red guide line. */
export function IntroMarkup({ uid }: { uid: string }) {
  const { w, h, pieces } = WORDMARK;
  const maskId = (i: number) => `${uid}-m${i}`;
  return (
    <svg className="intro__wm" viewBox={`0 0 ${w} ${h}`} focusable="false">
      <defs>
        {pieces.map((p, i) =>
          p.kind === "dot" ? null : (
            <mask id={maskId(i)} key={i} maskUnits="userSpaceOnUse" x="-80" y="-60" width={w + 160} height={h + 120}>
              {p.kind === "band" ? (
                <g stroke="#fff" fill="none" strokeWidth={p.sw}>
                  {p.sk.map((d, k) => (
                    <path className="mk" key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" />
                  ))}
                </g>
              ) : (
                <g className="mk" stroke="#fff" fill="none" strokeWidth={0} strokeLinecap="round" strokeLinejoin="round">
                  {p.sk.map((d, k) => (
                    <path className="mkp" key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" />
                  ))}
                </g>
              )}
            </mask>
          ),
        )}
      </defs>
      {pieces.map((p: WordmarkPiece, i) => (
        <g className="pc" data-kind={p.kind} key={i}>
          <path className="pc__ink" d={p.d} fillRule="evenodd" mask={p.kind === "dot" ? undefined : `url(#${maskId(i)})`} />
          {p.kind !== "dot" && (
            <g className="pc__line">
              {SKETCH[i]!.echo.map((d, k) => (
                <path className="ln ln--echo" key={`e${k}`} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" strokeWidth={0.9} opacity={0.8} />
              ))}
              {SKETCH[i]!.main.map((d, k) => (
                <path className="ln ln--main" key={`m${k}`} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" />
              ))}
              {SKETCH[i]!.tick && (
                <path className="ln ln--tick" d={SKETCH[i]!.tick!} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1.001" strokeWidth={1.6} />
              )}
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

function IntroStage({ onDone }: { onDone: () => void }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const doc = document.documentElement;
    const root = document.querySelector<HTMLElement>(".intro");
    const svg = root?.querySelector<SVGSVGElement>(".intro__wm");
    const bg = root?.querySelector<HTMLElement>(".intro__bg");
    if (!root || !svg || !bg) {
      doc.classList.remove("intro-pending", "intro-running");
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      onDone();
      return;
    }
    const { gsap, ScrollTrigger } = getGsap();
    const nav = document.querySelector<HTMLElement>(".nav");
    const brand = document.querySelector<HTMLImageElement>(".brand__deva");

    let finished = false;
    let detach = () => {}; // removes the key/click/resize listeners (set once the timeline exists)
    let failsafe: { kill: () => void } | null = null;
    doc.classList.add("intro-running");
    doc.classList.remove("intro-pending");
    markIntroRan();
    window.scrollTo(0, 0);

    const finish = () => {
      if (finished) return;
      finished = true;
      detach();
      failsafe?.kill();
      try {
        // Whatever state the tweens were in (finished, skipped, or cut short by the safety timer),
        // leave the page in the one correct end state: navbar fully visible with its own logo,
        // nothing of the intro left on screen or clickable.
        if (brand) gsap.set(brand, { clearProps: "opacity" }); // back to the stylesheet's value (1) …
        gsap.set(svg, { visibility: "hidden" });
        gsap.set(bg, { opacity: 0 });
        if (nav) gsap.set(nav, { opacity: 1, y: 0, animation: "none" });
        root.style.display = "none";
      } finally {
        doc.classList.remove("intro-running"); // … in the same frame the intro disappears
        onDone();
        // Tell the hero to start — but from a fresh task, NOT from inside this GSAP callback.
        // GSAP callbacks run "inside" the intro's context, and a context created there (the hero's)
        // becomes a child of it and is killed together with it. That is exactly what left the hero
        // hidden and the navbar half-faded after the intro.
        window.setTimeout(() => window.dispatchEvent(new Event(INTRO_DONE_EVENT)), 0);
      }
      try {
        ScrollTrigger.refresh();
      } catch {
        /* a refresh problem must never keep the hero from starting */
      }
    };

    const ctx = gsap.context(() => {
      const q = <T extends Element>(sel: string, from: ParentNode = root) => Array.from(from.querySelectorAll<T>(sel));
      const groups = q<SVGGElement>(".pc");
      const pieces = WORDMARK.pieces;
      if (nav) gsap.set(nav, { animation: "none", opacity: 0 });

      // ---- where the wordmark must land: the real navbar logo, measured now ------------------
      const target = brand?.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const canLand = !!target && target.width > 8 && target.height > 4;
      const rect = canLand ? target! : new DOMRect(vw / 2 - 100, 40, 200, (200 * WORDMARK.h) / WORDMARK.w);
      const startW = Math.min(vw * 0.86, 1180);
      const s0 = startW / rect.width;
      gsap.set(svg, {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        x: vw / 2 - (rect.left + rect.width / 2),
        y: vh / 2 - (rect.top + rect.height / 2) - vh * 0.015,
        scale: s0,
        transformOrigin: "50% 50%",
      });

      // ---- starting state: every stroke scattered, nothing inked yet --------------------------
      const spread = WORDMARK.w * 0.2;
      const letters: number[] = [];
      const scatter: Record<number, { x: number; y: number; r: number }> = {};
      groups.forEach((g, i) => {
        const p = pieces[i]!;
        if (p.kind === "dot") {
          gsap.set(g, { scale: 0, svgOrigin: `${p.cx} ${p.cy}` });
          return;
        }
        if (p.kind === "band") return;
        letters.push(i);
        const from = { x: (unit(i, 1) - 0.5) * 2 * spread, y: (unit(i, 2) - 0.5) * 2 * spread * 0.55, r: (unit(i, 3) - 0.5) * 70 };
        scatter[i] = from;
        gsap.set(g, { x: from.x, y: from.y, rotation: from.r, svgOrigin: `${p.cx} ${p.cy}` });
        // the ink starts as a thin trickle: it will run along the guide line, then swell
        const mkSet = root.querySelector<SVGGElement>(`#${uid}-m${i} .mk`);
        if (mkSet) gsap.set(mkSet, { strokeWidth: p.sw * 0.36 });
      });

      const tl = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: finish });
      /** tl.to, but quietly skipped when there is nothing to animate (not every stroke has an echo or a tick) */
      const add = (targets: Element | Element[], vars: gsap.TweenVars, at: number) => {
        if (Array.isArray(targets) ? targets.length : targets) tl.to(targets, vars, at);
      };
      const inkOf = (i: number) => groups[i]!.querySelector<SVGPathElement>(".pc__ink")!;
      const lines = (i: number, kind: "main" | "echo" | "tick") => q<SVGPathElement>(`.pc__line .ln--${kind}`, groups[i]!);
      const allLines = (i: number) => q<SVGPathElement>(".pc__line path", groups[i]!);
      const maskOf = (i: number) => root.querySelector<SVGGElement>(`#${uid}-m${i} .mk`);
      const maskPaths = (i: number) => q<SVGPathElement>(`#${uid}-m${i} .mkp`);

      // 1. The red guide lines are sketched, in a shuffled order. Each is drawn in two breaths — a quick
      //    start, then a slower, confident finish — and no two take exactly the same time. A thin echo
      //    line follows a beat behind, and a small pencil tick marks where the stroke began.
      const order = [...letters].sort((a, b) => unit(a, 9) - unit(b, 9));
      order.forEach((i, n) => {
        const t0 = n * 0.05 + unit(i, 10) * 0.04;
        const q1 = 0.45 + unit(i, 11) * 0.25; // how far the first breath gets
        const d1 = 0.17 + unit(i, 12) * 0.09;
        const d2 = 0.3 + unit(i, 13) * 0.12;
        add(lines(i, "tick"), { strokeDashoffset: 0, duration: 0.12, ease: "power1.out" }, Math.max(0, t0 - 0.02));
        add(lines(i, "main"), { strokeDashoffset: 1.001 * (1 - q1), duration: d1, ease: "sine.in" }, t0);
        add(lines(i, "main"), { strokeDashoffset: 0, duration: d2, ease: "power3.out" }, t0 + d1);
        add(lines(i, "echo"), { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, t0 + 0.14);
      });

      // 2 + 3. Strokes gather themselves, travel and settle (in reading order, so the name assembles from
      //    left to right); the ink then runs along each line and swells into the letter.
      letters.forEach((i, n) => {
        const g = groups[i]!;
        const from = scatter[i]!;
        const settle = 0.64 + n * 0.032 + (unit(i, 14) - 0.5) * 0.05;
        const kind = unit(i, 5); // three characters of arrival, so they don't all move the same way
        // a small pull-back first (anticipation) …
        tl.to(g, { x: from.x * 1.07, y: from.y * 1.07, rotation: from.r * 1.1, duration: 0.12, ease: "sine.out" }, settle - 0.12);
        // … then off. Every branch ends at exactly x 0, y 0, rotation 0.
        if (kind < 0.34) {
          // glide
          tl.to(g, { x: 0, y: 0, rotation: 0, duration: 0.95, ease: "power3.inOut" }, settle);
        } else if (kind < 0.67) {
          // swoop: x and y on different curves, so the stroke travels along an arc
          tl.to(g, { x: 0, duration: 0.9, ease: "power2.out" }, settle)
            .to(g, { y: 0, duration: 0.9, ease: "power3.inOut" }, settle)
            .to(g, { rotation: 0, duration: 0.9, ease: "power2.inOut" }, settle);
        } else {
          // lands with a little bounce (a slight overshoot that settles back)
          tl.to(g, { x: 0, y: 0, duration: 0.85, ease: "back.out(1.5)" }, settle).to(g, { rotation: 0, duration: 0.9, ease: "back.out(2.6)" }, settle);
        }
        // ink: runs along the centre-line first, then swells to the full letter width
        const bloom = 1.22 + n * 0.03 + (unit(i, 15) - 0.5) * 0.04;
        const mk = maskOf(i);
        add(maskPaths(i), { strokeDashoffset: 0, duration: 0.5, ease: "power2.inOut", stagger: 0.035 }, bloom);
        if (mk) tl.to(mk, { strokeWidth: pieces[i]!.sw, duration: 0.8, ease: "power2.out" }, bloom + 0.12);
        add(allLines(i), { opacity: 0, duration: 0.4, ease: "none" }, 1.5 + n * 0.03);
      });

      // the dot pops in with a little twist
      const dotIndex = pieces.findIndex((p) => p.kind === "dot");
      if (dotIndex >= 0) {
        gsap.set(groups[dotIndex]!, { rotation: -40 });
        tl.to(groups[dotIndex]!, { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.6)" }, 2.0);
      }

      // 4. The headline bars: a quick red leader shoots across, the ink follows with a confident sweep,
      //    and the bar settles with a small nudge. The second word's bar goes a beat later.
      let bandN = 0;
      pieces.forEach((p, i) => {
        if (p.kind !== "band") return;
        const t0 = 2.0 + bandN++ * 0.11;
        const mk = root.querySelector<SVGPathElement>(`#${uid}-m${i} .mk`);
        add(lines(i, "main"), { strokeDashoffset: 0, duration: 0.36, ease: "power4.out" }, t0);
        add(lines(i, "echo"), { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, t0 + 0.08);
        if (mk) tl.to(mk, { strokeDashoffset: 0, duration: 0.62, ease: "power3.inOut" }, t0 + 0.12);
        add(allLines(i), { opacity: 0, duration: 0.3, ease: "none" }, t0 + 0.62);
        tl.to(groups[i]!, { y: 1.8, duration: 0.1, ease: "power1.out" }, t0 + 0.64).to(groups[i]!, { y: 0, duration: 0.5, ease: "elastic.out(1, 0.45)" }, t0 + 0.74);
      });
      // masks are only for the build; drop them so the finished lettering is the full outline
      tl.add(() => groups.forEach((_, i) => inkOf(i).removeAttribute("mask")), 2.95);

      // the centrepiece: a small, deliberate swell and settle
      tl.to(svg, { scale: s0 * 1.03, duration: 0.4, ease: "sine.out" }, 2.8);
      tl.to(svg, { scale: s0, duration: 0.4, ease: "sine.inOut" }, 3.2);

      // 5: the flight into the navbar
      const fly = 3.6;
      tl.to(svg, { x: 0, y: 0, scale: 1, duration: 1.05, ease: "power3.inOut" }, fly);
      tl.to(bg, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, fly + 0.1);
      if (nav) tl.to(nav, { opacity: 1, duration: 0.6, ease: "power1.out" }, fly + 0.4);

      // 6: hand-over. The real logo is already in place under the wordmark; cross-fade in 0.2 s
      const land = fly + 0.9;
      if (brand && canLand) tl.to(brand, { opacity: 1, duration: 0.2, ease: "none" }, land);
      tl.to(svg, { opacity: 0, duration: 0.2, ease: "none" }, land);

      tl.timeScale(1.12); // whole sequence ≈ 4.2 s

      // ---- conveniences and safety ------------------------------------------------------------
      const speedUp = () => tl.timeScale(3); // any key or click: don't make anyone wait
      const skip = () => tl.progress(1); // the layout changed under the animation: finish cleanly
      root.addEventListener("pointerdown", speedUp);
      window.addEventListener("keydown", speedUp);
      window.addEventListener("resize", skip);
      detach = () => {
        root.removeEventListener("pointerdown", speedUp);
        window.removeEventListener("keydown", speedUp);
        window.removeEventListener("resize", skip);
      };
      failsafe = gsap.delayedCall(9, finish); // never leave the page covered
    }, root);

    return () => {
      // After a normal finish there is nothing left to undo: the timeline has completed and the
      // navbar's inline styles ARE the final state (reverting them would hide the navbar again).
      if (finished) return;
      // Unmounted early (React's dev double-mount, hot reload): undo everything and put the page back
      // to "pending" so the next run starts clean.
      detach();
      failsafe?.kill();
      ctx.revert();
      doc.classList.remove("intro-running");
      doc.classList.add("intro-pending");
      if (brand) gsap.set(brand, { clearProps: "opacity" });
      if (nav) gsap.set(nav, { clearProps: "opacity,animation" });
    };
  }, [onDone, uid]);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__bg" />
      <IntroMarkup uid={uid} />
    </div>
  );
}

export function Intro() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // only when the inline script in __root.tsx asked for it (full load of "/", motion allowed)
    if (document.documentElement.classList.contains("intro-pending")) setOn(true);
  }, []);
  const done = useCallback(() => setOn(false), []);
  return on ? <IntroStage onDone={done} /> : null;
}
