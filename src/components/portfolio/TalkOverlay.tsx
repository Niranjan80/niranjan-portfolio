import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";
import "@/pages.css";
import { Contact } from "./Contact";
import { setScrollPaused } from "./SmoothScroll";

/** Every plain click on a /contact link opens this dialog. New-tab clicks and direct visits use the page. */
export function TalkOverlay() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      if (
        !(e.target as Element).closest('a[href="/contact"]') ||
        location.pathname === "/contact"
      )
        return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    dialog?.showModal(); // native focus trap, Escape and focus return
    setScrollPaused(true);
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog?.close();
      setScrollPaused(false);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className="talk pf"
      aria-label="Let's talk"
      data-lenis-prevent
      onClose={() => setOpen(false)}
    >
      <button
        type="button"
        className="talk__close"
        onClick={() => setOpen(false)}
        autoFocus
      >
        Close <X size={18} aria-hidden />
      </button>
      <Contact overlay />
    </dialog>
  );
}
