export type Shot = { src: string; alt: string; caption?: string | undefined };
export type Meta = { k: string; v: string };

export type Block =
  | { type: "intro"; quote: string; title: string; lead: string; body?: string }
  | {
      type: "steps";
      title: string;
      lead: string;
      steps: { t: string; d: string }[];
      dark?: boolean;
    }
  | {
      type: "stack";
      title: string;
      lead: string;
      shots: Shot[];
      caption?: string | undefined;
      dark?: boolean;
    }
  | { type: "rail"; title: string; lead: string; shots: Shot[]; dark?: boolean }
  | {
      type: "compare";
      title: string;
      lead: string;
      items: { shot: Shot; label: string; text: string }[];
    }
  | {
      type: "pair";
      title: string;
      lead: string;
      wide: Shot;
      phone: Shot;
      caption: string;
    }
  | {
      type: "language";
      title: string;
      lead: string;
      swatches: { name: string; hex: string; fg: string }[];
      specimens: { big: string; text: string; sans?: boolean }[];
      shots: Shot[];
    }
  | { type: "triple"; title: string; items: { t: string; d: string }[] }
  | {
      type: "gallery";
      title: string;
      lead: string;
      shots: Shot[];
      dark?: boolean;
    }
  | { type: "contribution"; title: string; lead: string; tags: string[] };

export type CaseStudyData = {
  slug: string;
  theme: "zzz" | "crox";
  seo: { title: string; description: string };
  fonts: string;
  hero: {
    title: string;
    suffix?: string;
    intro: string;
    meta: Meta[];
    figma?: string;
    bg?: string;
    phones?: Shot[];
  };
  blocks: Block[];
  next: { slug: string; name: string };
};
