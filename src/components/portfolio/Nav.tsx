import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { getGsap } from "@/lib/gsap";
import { Magnetic } from "./Magnetic";

/**
 * `home` is true on the home page (links scroll to its sections); on other pages the links go back
 * to the home page's sections instead.
 */
export function Nav({ home = true }: { home?: boolean }) {
  const bar = useRef<HTMLElement>(null);

  // Once the footer reaches the top of the screen the bar slides away, so it never floats over the
  // footer, and it STAYS away down to the very bottom of the page. It returns only when the visitor
  // scrolls back up above the footer. (No `end`/onToggle: those would bring it back at page end.)
  useEffect(() => {
    const el = bar.current;
    const footer = document.querySelector<HTMLElement>(".footer");
    if (!el || !footer) return;
    const { ScrollTrigger } = getGsap();
    const st = ScrollTrigger.create({
      trigger: footer,
      start: "top 110px",
      refreshPriority: -1, // measure after the pinned About section has added its spacing
      onEnter: () => el.classList.add("is-away"),
      onLeaveBack: () => el.classList.remove("is-away"),
      onRefresh: (self) =>
        el.classList.toggle("is-away", self.scroll() >= self.start),
    });
    return () => {
      st.kill();
      el.classList.remove("is-away");
    };
  }, []);

  return (
    <header className="nav" data-hero={home ? "" : undefined}>
      <div className="wrap">
        <nav className="nav__bar" aria-label="Primary" ref={bar}>
          <div className="nav__side nav__side--left">
            <Link className="nav__link" to="/work" data-text="WORK">
              <span>WORK</span>
            </Link>
            <Link className="nav__link" to="/about" data-text="ABOUT">
              <span>ABOUT</span>
            </Link>
          </div>

          <span className="nav__divider" aria-hidden="true" />

          <a
            className="brand"
            href={home ? "#top" : "/"}
            aria-label={
              home ? "Niranjan Jagtap — back to top" : "Niranjan Jagtap — home"
            }
          >
            {/* Devanagari wordmark (Sadhana) as an image; the Latin name slides in on hover */}
            <img
              className="brand__deva"
              src="/images/niranjan-jagtap-cv-sadhana-corrected.png"
              width={622}
              height={97}
              alt=""
              aria-hidden="true"
              decoding="async"
            />
            <span className="brand__latin" aria-hidden="true">
              NIRANJAN JAGTAP
            </span>
          </a>

          <span className="nav__divider" aria-hidden="true" />

          <div className="nav__side nav__side--right">
            <Magnetic>
              <Link className="btn btn--sm" to="/contact">
                LET'S TALK{" "}
                <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden />
              </Link>
            </Magnetic>
          </div>
        </nav>
      </div>
    </header>
  );
}
