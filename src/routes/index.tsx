import { createFileRoute } from "@tanstack/react-router";
import { SmoothScroll } from "@/components/portfolio/SmoothScroll";
import { Intro } from "@/components/portfolio/Intro";
import { Nav } from "@/components/portfolio/Nav";
import { Hero } from "@/components/portfolio/Hero";
import { About } from "@/components/portfolio/About";
import { Work } from "@/components/portfolio/Work";
import { Process } from "@/components/portfolio/Process";
import { ContactFooter } from "@/components/portfolio/ContactFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Niranjan Jagtap — UI/UX Designer & Frontend Developer" },
      {
        name: "description",
        content:
          "Portfolio of Niranjan Jagtap: thoughtful design, solid development and digital experiences made with intent.",
      },
      { property: "og:title", content: "Niranjan Jagtap — Your website deserves better." },
      {
        property: "og:description",
        content: "UI/UX designer who builds. Selected work, process and a way to say hi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="pf">
      <SmoothScroll />
      <Intro />
      <Nav />
      <main>
        <Hero />
        <About />
        <Work />
        <Process />
      </main>
      <ContactFooter />
    </div>
  );
}
