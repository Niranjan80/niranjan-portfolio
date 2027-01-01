import { createFileRoute, notFound } from "@tanstack/react-router";
import { Nav } from "../components/portfolio/Nav";
import { SmoothScroll } from "../components/portfolio/SmoothScroll";
import { CaseStudy } from "../components/case-study/CaseStudy";
import { caseStudies } from "../data";

export const Route = createFileRoute("/case-studies/$slug")({
  loader: ({ params }) => {
    const data = caseStudies[params.slug];
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.seo.title ?? "Case study" },
      { name: "description", content: loaderData?.seo.description ?? "" },
    ],
    links: loaderData ? [{ rel: "stylesheet", href: loaderData.fonts }] : [],
  }),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  return (
    <>
      <SmoothScroll />
      <div className="pf">
        <Nav key={data.slug} home={false} />
      </div>
      <CaseStudy key={data.slug} data={data} />
    </>
  );
}
