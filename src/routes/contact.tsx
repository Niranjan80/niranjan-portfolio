import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/portfolio/Contact";
import { Nav } from "@/components/portfolio/Nav";
import { SmoothScroll } from "@/components/portfolio/SmoothScroll";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Let's talk — Niranjan Jagtap" },
      { name: "description", content: "Got a project, an idea, or just want to say hi? Get in touch with Niranjan Jagtap." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="pf">
      <SmoothScroll />
      <Nav home={false} />
      <main>
        <Contact />
      </main>
    </div>
  );
}
